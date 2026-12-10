import { Injectable, OnDestroy, signal } from '@angular/core';
import { FrameManifest, FrameSegment } from '../models/frame-manifest.model';

const DEFAULT_SEGMENTS: FrameSegment[] = [
  { id: 'coding', label: '01 / CODING', clipName: 'coding-videoslides', startFrame: 0, endFrame: 0 },
  { id: 'chip', label: '02 / SILICON', clipName: 'chip-videoslides', startFrame: 0, endFrame: 0 },
  {
    id: 'fusion',
    label: '03 / CONVERGENCE',
    clipName: 'codingpluschip_animationslides',
    startFrame: 0,
    endFrame: 0,
  },
];

@Injectable({
  providedIn: 'root',
})
export class FrameSequenceService implements OnDestroy {
  readonly preloadProgress = signal<number>(0);
  readonly isInitialReady = signal<boolean>(false);
  readonly totalFrames = signal<number>(0);
  readonly hasFrames = signal<boolean>(false);
  readonly segments = signal<FrameSegment[]>(DEFAULT_SEGMENTS);

  private frameUrls: string[] = [];
  private frames: Array<HTMLImageElement | null> = [];
  private destroyed = false;
  private backgroundQueueRunning = false;

  async initialize(): Promise<void> {
    try {
      const response = await fetch('assets/frames/manifest.json', { cache: 'no-cache' });
      if (!response.ok) {
        this.markFallbackReady();
        return;
      }

      const manifest = (await response.json()) as FrameManifest;
      if (!manifest?.frames?.length) {
        this.markFallbackReady();
        return;
      }

      this.frameUrls = manifest.frames;
      this.totalFrames.set(this.frameUrls.length);
      this.hasFrames.set(true);
      this.frames = new Array<HTMLImageElement | null>(this.frameUrls.length).fill(null);

      if (manifest.segments?.length) {
        this.segments.set(manifest.segments);
      } else {
        const third = Math.floor(this.frameUrls.length / 3);
        this.segments.set([
          {
            id: 'coding',
            label: '01 / CODING',
            clipName: 'coding-videoslides',
            startFrame: 0,
            endFrame: Math.max(0, third - 1),
          },
          {
            id: 'chip',
            label: '02 / SILICON',
            clipName: 'chip-videoslides',
            startFrame: third,
            endFrame: Math.max(third, third * 2 - 1),
          },
          {
            id: 'fusion',
            label: '03 / CONVERGENCE',
            clipName: 'codingpluschip_animationslides',
            startFrame: third * 2,
            endFrame: this.frameUrls.length - 1,
          },
        ]);
      }

      const initialTarget = Math.min(
        manifest.initialPreloadCount || 120,
        this.frameUrls.length,
      );

      await this.preloadBatch(0, initialTarget, (completed) => {
        const pct = Math.min(100, Math.round((completed / initialTarget) * 100));
        this.preloadProgress.set(pct);
      });

      if (this.destroyed) return;

      this.preloadProgress.set(100);
      this.isInitialReady.set(true);

      if (initialTarget < this.frameUrls.length) {
        void this.lazyLoadRemaining(initialTarget);
      }
    } catch {
      this.markFallbackReady();
    }
  }

  getFrame(index: number): HTMLImageElement | null {
    if (!this.frames.length) return null;
    const clamped = Math.max(0, Math.min(this.frames.length - 1, Math.round(index)));
    const exact = this.frames[clamped];
    if (exact && exact.complete && exact.naturalWidth > 0) {
      return exact;
    }

    // Nearest loaded frame fallback to prevent flicker during fast scrubs
    for (let offset = 1; offset <= 24; offset++) {
      const prev = clamped - offset;
      if (prev >= 0) {
        const img = this.frames[prev];
        if (img && img.complete && img.naturalWidth > 0) return img;
      }
      const next = clamped + offset;
      if (next < this.frames.length) {
        const img = this.frames[next];
        if (img && img.complete && img.naturalWidth > 0) return img;
      }
    }

    return this.frames[0] ?? null;
  }

  getSegmentForFrame(index: number): FrameSegment {
    const segs = this.segments();
    for (const seg of segs) {
      if (index >= seg.startFrame && index <= seg.endFrame) {
        return seg;
      }
    }
    return segs[0] ?? DEFAULT_SEGMENTS[0];
  }

  private markFallbackReady(): void {
    this.hasFrames.set(false);
    this.totalFrames.set(0);
    this.preloadProgress.set(100);
    this.isInitialReady.set(true);
  }

  private preloadBatch(
    start: number,
    end: number,
    onProgress?: (completedInBatch: number) => void,
  ): Promise<void> {
    const total = end - start;
    if (total <= 0) return Promise.resolve();

    let completed = 0;
    const concurrency = 8;
    let cursor = start;

    return new Promise((resolve) => {
      const next = () => {
        if (this.destroyed) {
          resolve();
          return;
        }
        while (cursor < end && active < concurrency) {
          const idx = cursor++;
          active++;
          this.loadSingleFrame(idx).finally(() => {
            active--;
            completed++;
            onProgress?.(completed);
            if (completed >= total) {
              resolve();
            } else {
              next();
            }
          });
        }
      };
      let active = 0;
      next();
    });
  }

  private async lazyLoadRemaining(startIndex: number): Promise<void> {
    if (this.backgroundQueueRunning || this.destroyed) return;
    this.backgroundQueueRunning = true;

    const batchSize = 12;
    for (let i = startIndex; i < this.frameUrls.length; i += batchSize) {
      if (this.destroyed) break;
      const end = Math.min(i + batchSize, this.frameUrls.length);
      await this.preloadBatch(i, end);
      await new Promise<void>((r) => setTimeout(r, 16));
    }

    this.backgroundQueueRunning = false;
  }

  private loadSingleFrame(index: number): Promise<void> {
    return new Promise((resolve) => {
      const url = this.frameUrls[index];
      if (!url) {
        resolve();
        return;
      }

      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (!this.destroyed) {
          this.frames[index] = img;
        }
        resolve();
      };
      img.onerror = () => {
        resolve();
      };
      img.src = url;
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.frames = [];
    this.frameUrls = [];
  }
}

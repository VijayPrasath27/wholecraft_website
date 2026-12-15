import { Injectable, OnDestroy, signal } from '@angular/core';
import { FrameManifest } from '../models/frame-manifest.model';

@Injectable({
  providedIn: 'root',
})
export class FrameSequenceService implements OnDestroy {
  readonly preloadProgress = signal<number>(0);
  readonly isInitialReady = signal<boolean>(false);
  readonly totalFrames = signal<number>(0);
  readonly hasFrames = signal<boolean>(false);
  readonly frameRevision = signal<number>(0);

  private frameUrls: string[] = [];
  private frames: Array<HTMLImageElement | null> = [];
  private destroyed = false;
  private readonly frameWindowRadius = 12;
  private readonly maxConcurrentLoads = 4;
  private currentWindowStart = 0;
  private currentWindowEnd = -1;
  private lastRequestedCenter = 0;
  private pendingFrames: number[] = [];
  private loadingFrames = new Set<number>();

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

      const initialTarget = Math.min(manifest.initialPreloadCount || 16, this.frameUrls.length, 16);

      await this.preloadBatch(0, initialTarget, (completed) => {
        const pct = Math.min(100, Math.round((completed / initialTarget) * 100));
        this.preloadProgress.set(pct);
      });

      if (this.destroyed) return;

      this.preloadProgress.set(100);
      this.isInitialReady.set(true);
      this.requestFrameWindow(0);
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

  requestFrameWindow(center: number): void {
    if (!this.isInitialReady() || !this.frameUrls.length || this.destroyed) return;

    const clampedCenter = Math.max(0, Math.min(this.frameUrls.length - 1, Math.round(center)));
    const direction = clampedCenter >= this.lastRequestedCenter ? 1 : -1;
    this.lastRequestedCenter = clampedCenter;
    this.currentWindowStart = Math.max(0, clampedCenter - this.frameWindowRadius);
    this.currentWindowEnd = Math.min(
      this.frameUrls.length - 1,
      clampedCenter + this.frameWindowRadius,
    );

    for (let index = 0; index < this.frames.length; index++) {
      if (index < this.currentWindowStart || index > this.currentWindowEnd) {
        this.frames[index] = null;
      }
    }

    this.pendingFrames = [];
    for (let distance = 0; distance <= this.frameWindowRadius; distance++) {
      const candidates =
        distance === 0
          ? [clampedCenter]
          : [clampedCenter + distance * direction, clampedCenter - distance * direction];
      for (const index of candidates) {
        if (
          index >= this.currentWindowStart &&
          index <= this.currentWindowEnd &&
          !this.frames[index] &&
          !this.loadingFrames.has(index)
        ) {
          this.pendingFrames.push(index);
        }
      }
    }

    this.pumpFrameQueue();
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

  private pumpFrameQueue(): void {
    while (
      !this.destroyed &&
      this.loadingFrames.size < this.maxConcurrentLoads &&
      this.pendingFrames.length
    ) {
      const index = this.pendingFrames.shift();
      if (
        index === undefined ||
        this.frames[index] ||
        this.loadingFrames.has(index) ||
        index < this.currentWindowStart ||
        index > this.currentWindowEnd
      ) {
        continue;
      }

      this.loadingFrames.add(index);
      void this.loadSingleFrame(index).finally(() => {
        this.loadingFrames.delete(index);
        this.pumpFrameQueue();
      });
    }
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
        if (
          !this.destroyed &&
          (this.currentWindowEnd < 0 ||
            (index >= this.currentWindowStart && index <= this.currentWindowEnd))
        ) {
          this.frames[index] = img;
          this.frameRevision.update((revision) => revision + 1);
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
    this.pendingFrames = [];
    this.loadingFrames.clear();
    this.frames = [];
    this.frameUrls = [];
  }
}

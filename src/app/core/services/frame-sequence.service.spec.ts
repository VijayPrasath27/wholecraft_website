import { afterEach, describe, expect, it, vi } from 'vitest';
import { FrameSequenceService } from './frame-sequence.service';

describe('FrameSequenceService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads frames for the active scroll window instead of the full sequence', async () => {
    const requestedFrames: string[] = [];
    const frames = Array.from({ length: 100 }, (_, index) => {
      const number = String(index + 1).padStart(4, '0');
      return `assets/frames/frame_${number}.jpg`;
    });

    class MockImage {
      complete = true;
      naturalWidth = 1920;
      naturalHeight = 1080;
      decoding = 'async';
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(url: string) {
        requestedFrames.push(url);
        this.onload?.();
      }
    }

    vi.stubGlobal('Image', MockImage);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            totalFrames: frames.length,
            initialPreloadCount: 16,
            fps: 30,
            frames,
          }),
        ),
      ),
    );

    const service = new FrameSequenceService();
    await service.initialize();

    expect(requestedFrames).toHaveLength(16);

    service.requestFrameWindow(50);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(requestedFrames).toHaveLength(41);
    expect(requestedFrames.slice(16).every((url) => {
      const number = Number(url.match(/_(\d+)\.jpg$/)?.[1]);
      return number >= 39 && number <= 63;
    })).toBe(true);

    service.ngOnDestroy();
  });
});

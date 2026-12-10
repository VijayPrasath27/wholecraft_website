export interface FrameSegment {
  id: string;
  label: string;
  clipName: string;
  startFrame: number;
  endFrame: number;
}

export interface FrameManifest {
  totalFrames: number;
  initialPreloadCount: number;
  fps: number;
  frames: string[];
  segments: FrameSegment[];
}

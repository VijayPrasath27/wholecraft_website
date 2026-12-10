import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const framesDir = path.join(rootDir, 'src', 'assets', 'frames');
const manifestPath = path.join(framesDir, 'manifest.json');

fs.mkdirSync(framesDir, { recursive: true });

const frameFiles = fs
  .readdirSync(framesDir)
  .filter((name) => /^frame_\d+\.(jpg|jpeg|webp|png)$/i.test(name))
  .sort((a, b) => {
    const numA = Number.parseInt(a.match(/\d+/)?.[0] ?? '0', 10);
    const numB = Number.parseInt(b.match(/\d+/)?.[0] ?? '0', 10);
    return numA - numB;
  });

const totalFrames = frameFiles.length;
const third = Math.floor(totalFrames / 3);

// Preserve exact segment boundaries if already computed by extract-frames.mjs and frame count matches
let existingSegments = null;
if (fs.existsSync(manifestPath)) {
  try {
    const prev = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (prev.totalFrames === totalFrames && Array.isArray(prev.segments) && prev.segments.length === 3) {
      existingSegments = prev.segments;
    }
  } catch {
    // Ignore malformed manifest
  }
}

const segments = existingSegments ?? [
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
    startFrame: totalFrames > 0 ? third : 0,
    endFrame: totalFrames > 0 ? Math.max(third, third * 2 - 1) : 0,
  },
  {
    id: 'fusion',
    label: '03 / CONVERGENCE',
    clipName: 'codingpluschip_animationslides',
    startFrame: totalFrames > 0 ? third * 2 : 0,
    endFrame: Math.max(0, totalFrames - 1),
  },
];

const manifest = {
  totalFrames,
  initialPreloadCount: 120,
  fps: 30,
  frames: frameFiles.map((file) => `assets/frames/${file}`),
  segments,
};

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`[wholecraft] Generated frame manifest: ${totalFrames} frames -> ${path.relative(rootDir, manifestPath)}`);

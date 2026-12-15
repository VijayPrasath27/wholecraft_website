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

const manifest = {
  totalFrames,
  initialPreloadCount: 16,
  fps: 30,
  frames: frameFiles.map((file) => `assets/frames/${file}`),
};

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`[wholecraft] Generated frame manifest: ${totalFrames} frames -> ${path.relative(rootDir, manifestPath)}`);

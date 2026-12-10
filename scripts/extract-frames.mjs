import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const framesDir = path.join(rootDir, 'src', 'assets', 'frames');
const manifestPath = path.join(framesDir, 'manifest.json');

const CLIPS = [
  { id: 'coding', label: '01 / CODING', baseName: 'coding-videoslides' },
  { id: 'chip', label: '02 / SILICON', baseName: 'chip-videoslides' },
  { id: 'fusion', label: '03 / CONVERGENCE', baseName: 'codingpluschip_animationslides' },
];

const VIDEO_EXTS = ['.mp4', '.mov', '.webm', '.mkv', '.m4v'];
const SEARCH_DIRS = [rootDir, path.join(rootDir, 'videos'), path.join(rootDir, 'src', 'assets', 'videos')];

function findClipFile(baseName) {
  for (const dir of SEARCH_DIRS) {
    if (!fs.existsSync(dir)) continue;
    for (const ext of VIDEO_EXTS) {
      const candidate = path.join(dir, `${baseName}${ext}`);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

fs.mkdirSync(framesDir, { recursive: true });

// Clear old extracted frames
for (const file of fs.readdirSync(framesDir)) {
  if (/^frame_\d+\.jpg$/i.test(file)) {
    fs.unlinkSync(path.join(framesDir, file));
  }
}

let frameOffset = 0;
const segments = [];
const allFrames = [];

for (const clip of CLIPS) {
  const videoPath = findClipFile(clip.baseName);
  if (!videoPath) {
    console.error(`[wholecraft] Missing video clip: ${clip.baseName} (checked root, videos/, src/assets/videos/)`);
    process.exit(1);
  }

  const tempDir = path.join(framesDir, `_tmp_${clip.id}`);
  fs.rmSync(tempDir, { recursive: true, force: true });
  fs.mkdirSync(tempDir, { recursive: true });

  console.log(`[wholecraft] Extracting ${path.basename(videoPath)}...`);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      videoPath,
      '-vf',
      "fps=30,scale='min(1920,iw)':-2",
      '-q:v',
      '3',
      path.join(tempDir, 'out_%04d.jpg'),
    ],
    { stdio: 'inherit' },
  );

  const extracted = fs
    .readdirSync(tempDir)
    .filter((f) => /^out_\d+\.jpg$/i.test(f))
    .sort();

  const startFrame = frameOffset;
  for (const file of extracted) {
    frameOffset += 1;
    const targetName = `frame_${String(frameOffset).padStart(4, '0')}.jpg`;
    fs.renameSync(path.join(tempDir, file), path.join(framesDir, targetName));
    allFrames.push(`assets/frames/${targetName}`);
  }
  const endFrame = Math.max(startFrame, frameOffset - 1);
  fs.rmSync(tempDir, { recursive: true, force: true });

  segments.push({
    id: clip.id,
    label: clip.label,
    clipName: clip.baseName,
    startFrame,
    endFrame,
  });
}

const manifest = {
  totalFrames: allFrames.length,
  initialPreloadCount: 120,
  fps: 30,
  frames: allFrames,
  segments,
};

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`[wholecraft] Merged ${allFrames.length} frames across 3 clips -> ${path.relative(rootDir, manifestPath)}`);

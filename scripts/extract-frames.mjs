import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const framesDir = path.join(rootDir, 'src', 'assets', 'frames');
const manifestPath = path.join(framesDir, 'manifest.json');

const CLIPS = ['coding-videoslides', 'chip-videoslides', 'codingpluschip_animationslides'];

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
const allFrames = [];

for (const baseName of CLIPS) {
  const videoPath = findClipFile(baseName);
  if (!videoPath) {
    console.error(`[wholecraft] Missing video clip: ${baseName} (checked root, videos/, src/assets/videos/)`);
    process.exit(1);
  }

  const tempDir = path.join(framesDir, `_tmp_${baseName}`);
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

  for (const file of extracted) {
    frameOffset += 1;
    const targetName = `frame_${String(frameOffset).padStart(4, '0')}.jpg`;
    fs.renameSync(path.join(tempDir, file), path.join(framesDir, targetName));
    allFrames.push(`assets/frames/${targetName}`);
  }
  fs.rmSync(tempDir, { recursive: true, force: true });
}

const manifest = {
  totalFrames: allFrames.length,
  initialPreloadCount: 16,
  fps: 30,
  frames: allFrames,
};

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`[wholecraft] Merged ${allFrames.length} frames across ${CLIPS.length} clips -> ${path.relative(rootDir, manifestPath)}`);

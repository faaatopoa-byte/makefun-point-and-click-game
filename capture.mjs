// capture.mjs — takes the four entry screenshots from the real game in a
// headless browser, using the ?shot= staging in game/src/shots.js, then
// converts each render to a JPEG inside the 256 KiB cap.
// Run: node capture.mjs

import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const CHROME = '/home/hatch/.cache/hyperframes/chrome/chrome-headless-shell/linux-152.0.7977.30/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT = 8137;
const SHOTS = [
  { name: '1-cover.jpg', query: '?shot=cover' },
  { name: '2-dialogue.jpg', query: '?shot=dialogue' },
  { name: '3-chime.jpg', query: '?shot=chime' },
  { name: '4-ending.jpg', query: '?shot=ending' },
];

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: here, stdio: 'pipe' });
await new Promise((resolve) => {
  server.stdout.on('data', () => resolve());
  setTimeout(resolve, 2500);
});

mkdirSync(join(here, 'screenshots'), { recursive: true });
mkdirSync('/tmp/cc-shots', { recursive: true });

for (const shot of SHOTS) {
  const png = `/tmp/cc-shots/${shot.name.replace('.jpg', '.png')}`;
  const url = `http://127.0.0.1:${PORT}/${shot.query}`;
  const chrome = spawnSync(CHROME, [
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--window-size=1280,720',
    '--virtual-time-budget=5000',
    `--screenshot=${png}`,
    url,
  ], { encoding: 'utf8', timeout: 60000 });
  if (chrome.status !== 0) {
    console.error(`chrome failed for ${shot.name}:`, chrome.stderr?.slice(-500));
    continue;
  }
  const jpg = join(here, 'screenshots', shot.name);
  let quality = 3;
  let size = Infinity;
  while (quality <= 12) {
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', String(quality), jpg]);
    size = statSync(jpg).size;
    if (size <= 262144) break;
    quality += 2;
  }
  console.log(`${shot.name}: ${size} bytes (q=${quality})`);
}

server.kill();

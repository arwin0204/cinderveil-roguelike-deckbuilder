// Take Cinderveil's screenshots: real renders of game/index.html in
// headless Chrome, posed by the game's own ?shot= states.
// Run: node serve.ts & node screenshots.mjs [chrome-binary]
// (ES modules need http; file:// would block them.)
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const chrome = process.argv[2] || 'chromium';
const shots = [
  ['1-combat.jpg', '?shot=combat&seed=7'],
  ['2-map.jpg', '?shot=map&seed=7'],
  ['3-reward.jpg', '?shot=reward&seed=7'],
  ['4-boss.jpg', '?shot=boss&seed=7'],
];
for (const [name, query] of shots) {
  execFileSync(chrome, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--window-size=1280,800', '--virtual-time-budget=3000',
    '--screenshot=' + join(here, 'screenshots', name),
    'http://localhost:8080/' + query,
  ], { stdio: 'inherit' });
  console.log('wrote screenshots/' + name);
}

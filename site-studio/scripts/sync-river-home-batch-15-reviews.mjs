import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(root, '..', '..');

const SLUGS = [
  'siyay-dusha-omsk',
  'dream-house-omsk',
  'domik-na-lugovoy-omsk',
  'ns-house-omsk',
  'shale-v-boru-omsk',
  'belyy-dom-surgut',
  'black-house86-surgut',
  'bort86-surgut',
  'gostevoy-dom-s-baney-surgut',
  'barnhaus-da-vmeste-nv',
  'kedrovyy-les-nv',
  'belaya-dacha-nv',
  'dream-house-nv',
  'domik-v-lesu-nv',
  'royal-house-surgut',
];

const py = spawnSync('python', [path.join(root, 'fill_draft_reviews.py'), '--batch-15'], {
  cwd: repoRoot,
  stdio: 'inherit',
  shell: true,
});
if (py.status !== 0) process.exit(py.status ?? 1);

const node = spawnSync(process.execPath, [path.join(root, 'apply-drafts-reviews.mjs'), ...SLUGS], {
  cwd: root,
  stdio: 'inherit',
});
process.exit(node.status ?? 0);
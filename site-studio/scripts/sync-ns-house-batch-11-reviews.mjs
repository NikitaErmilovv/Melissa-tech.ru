import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(root, '..', '..');

const SLUGS = [
  'avanta-sheregesh',
  'ski-view-sheregesh',
  'lovigesh-sheregesh',
  'snezhnaya-sova-sheregesh',
  'sherri-house-sheregesh',
  'welcome-sheregesh',
  'hay-gesh-sheregesh',
  'to-samoe-mesto-sheregesh',
  'snowhill-sheregesh',
  'mita-family-house-tyumen',
  'shum-eli-sheregesh',
];

const py = spawnSync('python', [path.join(root, 'fill_draft_reviews.py'), '--batch-11-ns-sh'], {
  cwd: repoRoot,
  stdio: 'inherit',
  shell: true,
});
if (py.status !== 0) process.exit(py.status ?? 1);

const node = spawnSync(process.execPath, [path.join(root, 'apply-drafts-reviews.mjs'), ...SLUGS], {
  cwd: path.join(root, '..'),
  stdio: 'inherit',
});
process.exit(node.status ?? 0);
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'start-previews-fixed.mjs');
const child = spawn(process.execPath, [script, ...SLUGS], {
  stdio: 'inherit',
  env: { ...process.env, PREVIEW_BASE: process.env.PREVIEW_BASE || '8300' },
});
child.on('exit', (code) => process.exit(code ?? 0));
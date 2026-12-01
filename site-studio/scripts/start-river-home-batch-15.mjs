import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'start-previews-fixed.mjs');
const child = spawn(process.execPath, [script, ...SLUGS], {
  stdio: 'inherit',
  env: { ...process.env, PREVIEW_BASE: process.env.PREVIEW_BASE || '8200' },
});
child.on('exit', (code) => process.exit(code ?? 0));
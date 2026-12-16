import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO_ROOT } from '../lib/repo.mjs';

const WORK = path.join(
  process.env.TEMP || process.env.TMP || 'C:\\Temp',
  'melissa-basicworker905-altai-export',
);

const SITES = [
  {
    source: 'На алтае',
    repoName: 'naaltaeong',
    remote: 'git@github.com:basicworker905-alt/naaltaeong.git',
  },
  {
    source: 'Podgornyj',
    repoName: 'podgornyi-gesthouse',
    remote: 'git@github.com:basicworker905-alt/podgornyi-gesthouse.git',
  },
];

const SKIP_DIRS = new Set(['node_modules', '.git', '__pycache__']);
/** Leftover template albums (Podgornyj uses Дом 1–3 folders only). */
const SKIP_PHOTO_PREFIXES = [
  'photoHouse/Баня',
  'photoHouse/Комнаты внутри дома',
  'photoHouse/Территория у дома',
];
const SKIP_FILES = new Set(['site.config.json', 'deploy-version.txt', 'deploy-push.bat']);

const GITIGNORE = `.env
.env.*
*.pyc
__pycache__/
.DS_Store
Thumbs.db
*.log
node_modules/
`;

const sshKey = path.join(process.env.USERPROFILE || '', '.ssh', 'id_ed25519_rita');
const sshExe =
  process.platform === 'win32' ? 'C:/Windows/System32/OpenSSH/ssh.exe' : 'ssh';

const gitEnv = { ...process.env };
gitEnv.GIT_SSH_COMMAND = `"${sshExe}" -i "${sshKey}" -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new`;

function shouldSkip(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  const parts = norm.split('/');
  if (parts.some((p) => SKIP_DIRS.has(p))) return true;
  if (SKIP_FILES.has(parts[parts.length - 1])) return true;
  if (SKIP_PHOTO_PREFIXES.some((p) => norm === p || norm.startsWith(`${p}/`))) return true;
  return false;
}

function copySite(src, dest) {
  if (fs.existsSync(dest)) {
    fs.rmSync(dest, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  fs.mkdirSync(dest, { recursive: true });

  function walk(relDir) {
    const abs = path.join(src, relDir);
    for (const ent of fs.readdirSync(abs, { withFileTypes: true })) {
      const rel = relDir ? `${relDir}/${ent.name}` : ent.name;
      if (shouldSkip(rel)) continue;
      const from = path.join(src, rel);
      const to = path.join(dest, rel);
      if (ent.isDirectory()) {
        fs.mkdirSync(to, { recursive: true });
        walk(rel);
      } else {
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(from, to);
      }
    }
  }
  walk('');
  fs.writeFileSync(path.join(dest, '.gitignore'), GITIGNORE, 'utf8');
}

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, stdio: 'inherit', shell: false, env: gitEnv });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed in ${cwd}`);
}

const only = new Set(process.argv.slice(2));
const list = only.size ? SITES.filter((s) => only.has(s.repoName)) : SITES;

for (const site of list) {
  const src = path.join(REPO_ROOT, site.source);
  if (!fs.existsSync(src)) throw new Error(`Нет папки: ${src}`);
  const dest = path.join(WORK, site.repoName);
  console.log('\n===', site.repoName, '<-', site.source, '===');
  copySite(src, dest);

  if (fs.existsSync(path.join(dest, '.git'))) fs.rmSync(path.join(dest, '.git'), { recursive: true, force: true });
  run('git', ['init', '-b', 'main'], dest);
  run('git', ['add', '-A'], dest);
  run('git', ['commit', '-m', `import:${site.source} from Melissa-tech.ru`], dest);
  run('git', ['remote', 'add', 'origin', site.remote], dest);
  run('git', ['push', '-u', 'origin', 'main', '--force'], dest);
  console.log('OK', site.remote);
}

console.log('\nDone', list.length);
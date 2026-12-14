import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, syncDraftToProd, prodDir, siteConfigPath } from '../lib/repo.mjs';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { NS_HOUSE_BATCH_11_REGIONS_SLUGS } from './seed-ns-house-batch-11-regions.mjs';

const SLUGS = NS_HOUSE_BATCH_11_REGIONS_SLUGS;

function bumpDeployVersion(filePath, slug) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const line = `deploy-trigger=${slug}-studio-${stamp}`;
  let body = '';
  if (fs.existsSync(filePath)) {
    body = fs.readFileSync(filePath, 'utf8');
    body = /^deploy-trigger=/m.test(body)
      ? body.replace(/^deploy-trigger=.*$/m, line)
      : `${body.trim()}\n${line}\n`;
  } else {
    body = `site=${slug}\nprod=https://melissa-tech.ru/${slug}/\ndeploy=git-push-timeweb-hook\n${line}\n`;
  }
  fs.writeFileSync(filePath, body, 'utf8');
}

for (const slug of SLUGS) {
  const cfgPath = siteConfigPath(slug);
  if (!fs.existsSync(cfgPath)) {
    console.error('skip (no draft)', slug);
    continue;
  }
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  applySiteConfig(cfg);
  writeSiteConfig(slug, cfg);
  syncDraftToProd(slug);
  bumpDeployVersion(path.join(prodDir(slug), 'deploy-version.txt'), slug);
  console.log('synced', slug);
}

bumpDeployVersion(path.join(REPO_ROOT, 'deploy-version.txt'), 'ns-house-batch-11-regions');
console.log('Done', SLUGS.length);
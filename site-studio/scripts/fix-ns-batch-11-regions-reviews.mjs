import fs from 'node:fs';
import path from 'node:path';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { siteConfigPath, siteDir, syncDraftToProd } from '../lib/repo.mjs';
import { NS_HOUSE_BATCH_11_REGIONS_SLUGS } from './seed-ns-house-batch-11-regions.mjs';

for (const slug of NS_HOUSE_BATCH_11_REGIONS_SLUGS) {
  const cfgPath = siteConfigPath(slug);
  if (!fs.existsSync(cfgPath)) continue;
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const revPath = path.join(siteDir(slug), 'data', 'reviews-2gis.json');
  if (fs.existsSync(revPath)) {
    const payload = JSON.parse(fs.readFileSync(revPath, 'utf8'));
    cfg.reviews = { meta: payload.meta, items: payload.reviews };
    cfg.stats = cfg.stats || {};
    cfg.stats.reviewsCount = String(payload.meta.ratingsCount ?? '');
    cfg.stats.rating = String(payload.meta.rating ?? '');
  }
  const eyebrow = cfg.brand?.eyebrowCity || '';
  const display = cfg.brand?.displayPlain || '';
  cfg.sync = cfg.sync || { lastPairs: [] };
  cfg.sync.lastPairs.push(
    ['в Садовод-1', ''],
    ['в Садовод-1.', '.'],
    ['>Садовод<', `>${eyebrow}<`],
    ['>Садовод</span>', `>${eyebrow}</span>`],
    [`— ${display} в Садовод-1.`, `— ${display}.`],
    ['Интерьер, баня и территория — Ns house в Садовод-1.', `Интерьер, баня и территория — ${display}.`],
  );
  applySiteConfig(cfg);
  fs.writeFileSync(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`, 'utf8');
  syncDraftToProd(slug);
  const n = cfg.reviews?.items?.length || 0;
  console.log('fixed', slug, 'reviews', n);
}
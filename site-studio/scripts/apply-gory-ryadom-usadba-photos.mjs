import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteConfigPath, siteDir, syncDraftToProd, prodDir } from '../lib/repo.mjs';

const slug = 'gory-ryadom-usadba';
const dir = siteDir(slug);
const v = '?v=gory-ryadom-usadba-photos-20261220';
const brandKino = 'ГОРЫ РЯДОМ';
const altBase = 'Горы рядом, усадьба';
const phoneTel = '+79139954739';
const phoneDisp = '+7 (913) 995-47-39';
const eyebrow = 'с. Чемал';

const assetsRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  '..',
  '.grok',
  'agent-host-daemon',
  'projects',
  'C-Users',
  'assets',
);

const BY_PHOTO = {
  1: 'image-43b17bd4-700b-4c69-9497-9188f0ae905d.jpg',
  2: 'image-7cd7d231-a61d-4457-8533-209b5e4437f1.jpg',
  3: 'image-8e67c98e-39d4-4582-a1bf-adcfa1551518.jpg',
  4: 'image-58b3bfc6-1163-47f8-8e56-e82d5e864880.jpg',
  5: 'image-04729dc3-2406-4338-80a4-ff6aa827cb02.jpg',
  6: 'image-0db03f33-1016-4527-8e8f-2ed7783ecdea.jpg',
  7: 'image-c0dbcb85-8a09-40dd-b24d-7b3ca59c6c5a.jpg',
  8: 'image-07901158-046e-40dc-8fd9-8da0fa09ce4d.jpg',
};

function src(n) {
  const p = path.join(assetsRoot, BY_PHOTO[n]);
  if (!fs.existsSync(p)) throw new Error(`Нет фото ${n}: ${p}`);
  return p;
}

const F = {
  dom: 'Дом',
  territory: 'Территория вокруг дома',
};

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });
for (const folder of Object.values(F)) fs.mkdirSync(path.join(photoRoot, folder), { recursive: true });

function copyAlbum(numbers, folder) {
  numbers.forEach((n, i) => {
    fs.copyFileSync(src(n), path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}.jpg`));
  });
}

fs.copyFileSync(src(1), path.join(photoRoot, 'hero-cover.jpg'));
copyAlbum([2, 3], F.dom);
copyAlbum([4, 5, 6, 7, 8], F.territory);

function img(rel, alt) {
  return { image: `${rel}${v}`, alt };
}
function pathsFromFolder(folder) {
  return fs
    .readdirSync(path.join(photoRoot, folder))
    .filter((n) => /\.(jpg|jpeg|png)$/i.test(n))
    .sort()
    .map((name) => ({ path: `photoHouse/${folder}/${name}`, alt: `${folder} — ${altBase}` }));
}

const cfg = JSON.parse(fs.readFileSync(siteConfigPath(slug), 'utf8'));
cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = {
  ...cfg.hero,
  imageAlt: `${altBase}, Республика Алтай, с. Чемал, улица Новосёлов, 7`,
};

cfg.albums = [
  ['dom', F.dom],
  ['territory', F.territory],
].map(([id, folder]) => ({
  id,
  manifestKey: folder,
  label: folder,
  folder: `photoHouse/${folder}`,
  files: pathsFromFolder(folder),
}));

cfg.carousels = cfg.albums.map((a) => ({ label: a.label, items: a.files.map((f) => img(f.path, f.alt)) }));

const servicesDir = path.join(dir, 'services');
fs.mkdirSync(servicesDir, { recursive: true });
for (const name of fs.readdirSync(servicesDir)) {
  if (name.endsWith('.html')) fs.unlinkSync(path.join(servicesDir, name));
}

function albumPage({ id, title, kicker, lead, folder }) {
  const names = fs
    .readdirSync(path.join(photoRoot, folder))
    .filter((n) => /\.(jpg|jpeg|png)$/i.test(n))
    .sort();
  const imgs = names
    .map((name) => {
      const rel = `../photoHouse/${folder}/${name}${v}`;
      return `    <a class="g g--media" href="${rel}"><img data-src="${rel}" alt="${title} — ${altBase}" loading="lazy" decoding="async"></a>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preload" href="../fonts/Kino1909.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../fonts/GreatVibes-Regular.woff2" as="font" type="font/woff2" crossorigin>
<meta name="robots" content="noindex, nofollow">
<title>${title} — ${altBase}</title>
<link rel="stylesheet" href="../styles.css?v=167">
</head>
<body class="page-sub">
<nav class="site-nav">
  <div class="logo"><a href="../index.html"><span class="brand-stack brand-stack--compact brand-stack--org-name"><span class="brand-stack__base">${brandKino}</span></span></a></div>
  <div class="links"><a href="../index.html#house-albums">Фото</a><a href="../index.html#booking">Бронь</a><a href="../index.html#reviews">Отзывы</a><a href="../index.html#contacts">Контакты</a></div>
  <div class="nav-actions"><a class="phone" href="tel:${phoneTel}">${phoneDisp}</a>
    <button class="nav-burger" type="button" aria-label="Открыть меню" aria-expanded="false"><span class="nav-burger-line"></span><span class="nav-burger-line"></span><span class="nav-burger-line"></span></button>
  </div>
  <div class="nav-mobile-menu"><a href="../index.html#house-albums">Фото</a><a href="../index.html#booking">Бронь</a><a href="../index.html#reviews">Отзывы</a><a href="../index.html#contacts">Контакты</a></div>
</nav>
<section class="subpage-hero subpage-hero--service">
  <div class="kicker">${kicker}</div>
  <h1><span class="title-kino-line">${title}</span></h1>
  <p>${lead}</p>
</section>
<section class="section section--album-gallery"><div class="gallery gallery--portfolio">
${imgs}
</div></section>
<section class="section section--album-crosslinks">
  <div data-album-more-slot data-album-current="${id}"></div>
  <div class="actions" style="margin-top:32px"><a class="button" href="../index.html#booking">ЗАБРОНИРОВАТЬ</a><a class="button dark" href="../contact.html">КОНТАКТЫ</a></div>
</section>
<script src="../nav.js?v=2"></script><script src="../gallery-load.js?v=1"></script><script src="../album-more.js?v=1"></script>
</body></html>`;
}

fs.writeFileSync(
  path.join(servicesDir, 'dom.html'),
  albumPage({ id: 'dom', title: 'Дом', kicker: 'Усадьба', lead: 'Фасад и терраса в Чемале.', folder: F.dom }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'territoriya.html'),
  albumPage({
    id: 'territory',
    title: 'Территория вокруг дома',
    kicker: 'Участок',
    lead: 'Двор, качели и вид на горы.',
    folder: F.territory,
  }),
  'utf8',
);

function firstInFolder(folder) {
  return fs
    .readdirSync(path.join(photoRoot, folder))
    .filter((n) => /\.(jpg|jpeg|png)$/i.test(n))
    .sort()[0];
}

const albumMeta = [
  { id: 'dom', href: 'dom.html', title: 'Дом', kicker: 'Усадьба', lead: 'Фасад', folder: F.dom },
  {
    id: 'territory',
    href: 'territoriya.html',
    title: 'Территория',
    kicker: 'Участок',
    lead: 'Вокруг дома',
    folder: F.territory,
  },
];
const albumsForJs = albumMeta.map((a) => ({
  ...a,
  preview: `../photoHouse/${a.folder}/${firstInFolder(a.folder)}${v}`,
}));

fs.writeFileSync(
  path.join(dir, 'album-more.js'),
  `(function () {
  var ALBUMS = ${JSON.stringify(albumsForJs, null, 2)};
  function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  document.querySelectorAll('[data-album-more-slot]').forEach(function (slot) {
    var current = slot.getAttribute('data-album-current');
    if (!current) return;
    var others = ALBUMS.filter(function (a) { return a.id !== current; });
    if (!others.length) return;
    var root = document.createElement('div'); root.className = 'album-more';
    var head = document.createElement('div'); head.className = 'album-more-head';
    head.innerHTML = '<div class="kicker">Ещё фото</div><h2 class="album-more-heading">Другие альбомы</h2>';
    root.appendChild(head);
    var grid = document.createElement('div'); grid.className = 'album-more-grid';
    others.forEach(function (album) {
      var a = document.createElement('a'); a.className = 'album-more-card'; a.href = album.href;
      a.setAttribute('aria-label', 'Открыть альбом: ' + album.title);
      a.innerHTML = '<span class="album-more-thumb" style="background-image:url(\\'' + escapeHtml(album.preview).replace(/'/g, '%27') + '\\')"></span><span class="album-more-meta"><span class="kicker">' + escapeHtml(album.kicker) + '</span><span class="album-more-title">' + escapeHtml(album.title) + '</span><span class="album-more-lead">' + escapeHtml(album.lead) + '</span></span>';
      grid.appendChild(a);
    });
    root.appendChild(grid); slot.appendChild(root);
  });
})();`,
  'utf8',
);

const carouselJson = (items) => JSON.stringify(items.map((it) => ({ image: it.image, alt: it.alt })));
const blocks = [
  {
    flip: '',
    href: 'services/dom.html',
    carousel: 0,
    kicker: 'Дом',
    titleLine: 'Усадьба',
    stackBase: 'в',
    stackScript: 'Чемале',
    text: 'Фасад, терраса и гостевой дом.',
    label: F.dom,
  },
  {
    flip: ' album-row--flip',
    href: 'services/territoriya.html',
    carousel: 1,
    kicker: 'Территория',
    titleLine: 'Вокруг',
    stackBase: 'дома',
    stackScript: 'и горы',
    text: 'Участок, качели и детская зона на фоне гор.',
    label: F.territory,
  },
];
const albumBlocks = blocks
  .map(
    (b) => `
    <article class="album-row${b.flip}" id="album-${b.carousel}">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="${b.flip ? 'left' : 'right'}" data-autoplay="false" data-label="${b.label}" data-href="${b.href}">
        <script type="application/json" class="depth-carousel__items">${carouselJson(cfg.carousels[b.carousel].items)}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">${b.kicker}</div>
        <h3 class="album-title"><span class="title-kino-line">${b.titleLine}</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">${b.stackBase}</span><span class="brand-stack__script">${b.stackScript}</span></span></h3>
        <p>${b.text}</p>
        <div class="actions"><a class="button" href="${b.href}">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>`,
  )
  .join('');

const counts = cfg.albums.map((a) => a.files.length);
let index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
index = index.replace(
  /<link rel="preload" as="image" href="[^"]+" fetchpriority="high">/,
  `<link rel="preload" as="image" href="photoHouse/hero-cover.jpg${v}" fetchpriority="high">`,
);
index = index.replace(
  /<div class="heroimg">[\s\S]*?<\/div>/,
  `<div class="heroimg"><img class="heroimg-photo" src="photoHouse/hero-cover.jpg${v}" alt="${cfg.hero.imageAlt}" width="1440" height="1920" fetchpriority="high" decoding="async"></div>`,
);
index = index.replace(
  /<p class="intro">[^<]*<\/p>/,
  '<p class="intro">Дом и территория на фоне гор — «Горы рядом, усадьба».</p>',
);
index = index.replace(
  /<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/,
  `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`,
);
fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

const servicesList = cfg.albums
  .map((a, i) => {
    const href = a.id === 'dom' ? 'dom.html' : 'territoriya.html';
    const lead = a.id === 'dom' ? 'Фасад и терраса.' : 'Двор, горы и зона отдыха.';
    return `    <a class="service-row" href="services/${href}" id="album-0${i + 1}"><div class="idx">0${i + 1}</div><div><h3>${a.label}</h3><div class="service-desc"><p class="service-lead">${lead}</p></div></div><div class="cost">${a.files.length} фото</div></a>`;
  })
  .join('\n');

const servicesHtml = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preload" href="fonts/Kino1909.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/GreatVibes-Regular.woff2" as="font" type="font/woff2" crossorigin>
<meta name="robots" content="noindex, nofollow">
<title>Альбомы — ${altBase}</title>
<link rel="stylesheet" href="styles.css?v=163">
</head>
<body class="page-sub">
<nav class="site-nav">
  <div class="logo"><a href="index.html"><span class="brand-stack brand-stack--compact brand-stack--org-name"><span class="brand-stack__base">${brandKino}</span></span></a></div>
  <div class="links"><a href="index.html#house-albums">Фото</a><a href="index.html#booking">Бронь</a><a href="index.html#reviews">Отзывы</a><a href="index.html#contacts">Контакты</a></div>
  <div class="nav-actions"><a class="phone" href="tel:${phoneTel}">${phoneDisp}</a>
    <button class="nav-burger" type="button" aria-label="Открыть меню" aria-expanded="false"><span class="nav-burger-line"></span><span class="nav-burger-line"></span><span class="nav-burger-line"></span></button>
  </div>
  <div class="nav-mobile-menu"><a href="index.html#house-albums">Фото</a><a href="index.html#booking">Бронь</a><a href="index.html#reviews">Отзывы</a><a href="index.html#contacts">Контакты</a></div>
</nav>
<section class="subpage-hero">
  <div class="kicker">01 /  Альбомы</div>
  <h1><span class="title-kino-line">${altBase}</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">${eyebrow}</span><span class="brand-stack__script">${eyebrow}</span></span></h1>
  <p>Дом и территория вокруг.</p>
</section>
<section class="section"><div class="service-list">
${servicesList}
  </div></section>
<script src="nav.js?v=2"></script>
</body></html>`;
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

for (const sub of ['contact.html', 'about.html']) {
  const p = path.join(dir, sub);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  if (sub === 'about.html') {
    html = html.replace(
      /<div class="photo-strip">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*(?=<\/section>)/,
      `<div class="photo-strip">
    <div class="photo big" style="background-image:url('photoHouse/${F.dom}/${firstInFolder(F.dom)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.territory}/${firstInFolder(F.territory)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.territory}/02.jpg${v}')"></div>
  </div>`,
    );
  }
  fs.writeFileSync(p, html, 'utf8');
}

cfg.sync = cfg.sync || { lastPairs: [], snapshot: {} };
cfg.sync.lastPairs.push(['?v=gory-ryadom-usadba-photos-20261219', v]);

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
syncDraftToProd(slug);
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
fs.writeFileSync(
  path.join(prodDir(slug), 'deploy-version.txt'),
  `site=${slug}\nprod=https://melissa-tech.ru/${slug}/\ndeploy-trigger=${slug}-photos-${stamp}\n`,
  'utf8',
);

console.log('OK', slug, counts);
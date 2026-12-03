import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'rubin-gesh-sheregesh';
const dir = siteDir(slug);
const v = '?v=rubin-gesh-photos-20261204';
const brandKino = 'RUBIN GESH';
const altBase = 'Rubin_gesh';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsCandidates = [
  path.resolve(__dirname, '..', '..', '..', '.grok', 'agent-host-daemon', 'projects', 'c-Users-Melissa-tech-ru', 'assets'),
  path.resolve(__dirname, '..', '..', '..', '.cursor', 'projects', 'c-Users-Melissa-tech-ru', 'assets'),
];
const assetsRoot = assetsCandidates.find((p) => fs.existsSync(p));
if (!assetsRoot) throw new Error('Не найдена папка assets с фотографиями');

const SOURCE_NAMES = [
  'image-d5864392-1124-4a24-96a5-811f2858d818.jpg',
  'image-efb89cf0-9b03-442b-a8ad-1c60e9791194.jpg',
  'image-a1ed65c5-8ddd-440e-9ce4-29d58365c073.jpg',
  'image-9cb73f0b-114d-453d-a2f2-8dbe73af5d7b.jpg',
  'image-feebd059-6ab2-443d-9485-4026628a295d.jpg',
  'image-087f365d-142e-4c1b-893e-081b42da42f8.jpg',
  'image-ef776d7a-9382-448f-a5a2-8aedbaeff96f.jpg',
  'image-d849826d-82b9-44e0-a89c-af546c641637.jpg',
  'image-13698315-bdc1-4933-b39f-4b6882df73fd.jpg',
  'image-53e69b05-73ed-4467-9e51-a1f7b39e97d3.jpg',
  'image-95418e10-65c7-45c0-8508-a0515c21172c.jpg',
  'image-3e0af948-c191-4ca9-a346-a367f946e4e4.jpg',
  'image-1f367cbb-0805-449b-b6a9-d275a77afe1a.jpg',
];
const SOURCES = SOURCE_NAMES.map((f) => path.join(assetsRoot, f));
for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  dom: 'Дом',
  rooms: 'Комнаты внутри дома',
};

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });
for (const folder of Object.values(F)) fs.mkdirSync(path.join(photoRoot, folder), { recursive: true });

function copyTo(src, dest) {
  fs.copyFileSync(src, dest);
}
copyTo(SOURCES[0], path.join(photoRoot, 'hero-cover.jpg'));

function copyAlbumOrdered(pairs, folder) {
  pairs.forEach(([idx, i]) => {
    const ext = path.extname(SOURCES[idx]).toLowerCase();
    const outExt = ext === '.png' ? '.png' : '.jpg';
    copyTo(SOURCES[idx], path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}${outExt}`));
  });
}

// Альбом «Дом»: фото 2, 1, 3 (индексы 1, 0, 2)
copyAlbumOrdered(
  [
    [1, 0],
    [0, 1],
    [2, 2],
  ],
  F.dom,
);
// Комнаты: фото 4–13
copyAlbumOrdered(
  [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((idx, i) => [idx, i]),
  F.rooms,
);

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
const phoneTel = cfg.nav?.phoneTel ?? '+79131382446';
const phoneDisp = cfg.nav?.phoneDisplay ?? '+7 (913) 138-24-46';

cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = {
  ...cfg.hero,
  imageAlt: `${altBase}, пгт Шерегеш, ул. Рябиновая, 29 и 29а`,
};

cfg.albums = [
  ['dom', F.dom],
  ['rooms', F.rooms],
].map(([id, folder]) => ({
  id,
  manifestKey: folder,
  label: folder,
  folder: `photoHouse/${folder}`,
  files: pathsFromFolder(folder),
}));

cfg.carousels = cfg.albums.map((a) => ({
  label: a.id === 'rooms' ? 'Комнаты' : 'Дом',
  items: a.files.map((f) => img(f.path, f.alt)),
}));

const servicesDir = path.join(dir, 'services');
if (fs.existsSync(servicesDir)) {
  for (const name of fs.readdirSync(servicesDir)) {
    if (name.endsWith('.html')) fs.unlinkSync(path.join(servicesDir, name));
  }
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
  <div class="links"><a href="../index.html#house-albums">Дом</a><a href="../index.html#booking">Бронь</a><a href="../index.html#reviews">Отзывы</a><a href="../index.html#contacts">Контакты</a></div>
  <div class="nav-actions"><a class="phone" href="tel:${phoneTel}">${phoneDisp}</a>
    <button class="nav-burger" type="button" aria-label="Открыть меню" aria-expanded="false"><span class="nav-burger-line"></span><span class="nav-burger-line"></span><span class="nav-burger-line"></span></button>
  </div>
  <div class="nav-mobile-menu"><a href="../index.html#house-albums">Дом</a><a href="../index.html#booking">Бронь</a><a href="../index.html#reviews">Отзывы</a><a href="../index.html#contacts">Контакты</a></div>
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

const pages = [
  { file: 'dom.html', id: 'dom', title: 'Дом', kicker: 'Снаружи', lead: 'Фасад, терраса и вид на лес.', folder: F.dom },
  {
    file: 'komnaty.html',
    id: 'rooms',
    title: 'Комнаты внутри дома',
    kicker: 'Интерьер',
    lead: 'Спальни, гостиная, кухня и санузел.',
    folder: F.rooms,
  },
];
for (const p of pages) {
  fs.writeFileSync(path.join(servicesDir, p.file), albumPage(p), 'utf8');
}

function firstInFolder(folder) {
  return fs
    .readdirSync(path.join(photoRoot, folder))
    .filter((n) => /\.(jpg|jpeg|png)$/i.test(n))
    .sort()[0];
}
function nthInFolder(folder, n) {
  return fs
    .readdirSync(path.join(photoRoot, folder))
    .filter((x) => /\.(jpg|jpeg|png)$/i.test(x))
    .sort()[n];
}

const albumMeta = [
  { id: 'dom', href: 'dom.html', title: 'Дом', kicker: 'Снаружи', lead: 'Терраса', folder: F.dom },
  { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', folder: F.rooms },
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
    titleLine: 'Дом',
    stackBase: 'на',
    stackScript: 'Рябиновой',
    text: 'Шерегеш, ул. Рябиновая, 29 и 29а — фасад и терраса.',
    label: 'Дом',
  },
  {
    flip: ' album-row--flip',
    href: 'services/komnaty.html',
    carousel: 1,
    kicker: 'Комнаты',
    titleLine: 'Внутри',
    stackBase: 'дома',
    stackScript: 'уют',
    text: 'Спальни, гостиная, кухня и санузел — всё для отдыха в горах.',
    label: 'Комнаты',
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
  '<p class="intro">Дом снаружи и интерьер — только ваши снимки Rubin_gesh в Шерегеше.</p>',
);
index = index.replace(
  /<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/,
  `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`,
);
fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

let servicesHtml = fs.readFileSync(path.join(dir, 'services.html'), 'utf8');
servicesHtml = servicesHtml.replace(
  /<section class="subpage-hero">[\s\S]*?<\/section>/,
  `<section class="subpage-hero">
  <div class="kicker">01 /  Альбомы</div>
  <h1><span class="title-kino-line">Rubin</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">gesh</span><span class="brand-stack__script">Шерегеш</span></span></h1>
  <p>Два альбома: дом и комнаты внутри.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<section class="section">\s*<div class="service-list">[\s\S]*?<\/section>/,
  `<section class="section">
  <div class="service-list">
    <a class="service-row" href="services/dom.html" id="album-01"><div class="idx">01</div><div><h3>Дом</h3><div class="service-desc"><p class="service-lead">Фасад и терраса.</p></div></div><div class="cost">${counts[0]} фото</div></a>
    <a class="service-row" href="services/komnaty.html" id="album-02"><div class="idx">02</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">${counts[1]} фото</div></a>
  </div>
</section>`,
);
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

const roomsSecond = nthInFolder(F.rooms, 1) ?? firstInFolder(F.rooms);
for (const sub of ['contact.html', 'about.html']) {
  const p = path.join(dir, sub);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  if (sub === 'about.html') {
    html = html.replace(
      /<div class="photo-strip">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/,
      `<div class="photo-strip">
    <div class="photo big" style="background-image:url('photoHouse/${F.dom}/${firstInFolder(F.dom)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.rooms}/${firstInFolder(F.rooms)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.rooms}/${roomsSecond}${v}')"></div>
  </div>
</section>`,
    );
  }
  fs.writeFileSync(p, html, 'utf8');
}

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
console.log('OK', slug, { dom: counts[0], rooms: counts[1] });
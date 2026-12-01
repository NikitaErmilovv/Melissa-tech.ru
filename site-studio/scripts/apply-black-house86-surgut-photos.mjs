import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'black-house86-surgut';
const dir = siteDir(slug);
const v = '?v=black-house-photos-20261201';
const brandKino = 'BLACK_HOUSE86';
const altBase = 'Black_House86';
const phoneTel = '+79227884588';
const phoneDisp = '+7 (922) 788-45-88';

const assetsRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  '..',
  '.cursor',
  'projects',
  'c-Users-Melissa-tech-ru',
  'assets',
);

const SOURCES = [
  'image-1f103dec-8b30-45b3-b184-ca6403773243.jpg',
  'image-9b10a2aa-f0e5-42d2-81fe-f1561f2d1b7a.jpg',
  'image-e9e41eb9-79e2-4310-bd4d-e00e0741645d.jpg',
  'image-a1d9eb3c-cd2d-4ca1-bcd8-caf288e56b4e.jpg',
  'image-a6ab29bd-3d77-4f73-8c44-b95cec54aa01.jpg',
  'image-b3e95794-c490-41e7-abf2-68f6e329a4fa.jpg',
  'image-d0d01766-9d27-4059-9a92-00dae5e7bdb6.jpg',
  'image-32cee939-9143-4379-babf-6f77769953b3.jpg',
  'image-a50c32a3-0ccb-4fe0-86ff-a04e10133675.jpg',
  'image-b4f05bbb-27e5-4310-941c-a77fc70419ea.jpg',
  'image-8a229389-f207-4c94-afbb-7687dbe9cd68.jpg',
  'image-42ffd1a3-1b56-47bc-9c1a-333e8f7dfb87.jpg',
  'image-111972a6-7c12-4082-ac41-3cb81df6da0c.jpg',
  'image-a2bf0940-fc8f-454e-8c28-35117640d46c.jpg',
].map((f) => path.join(assetsRoot, f));

for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  rooms: 'Комнаты внутри дома',
  sauna: 'Парная',
};

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });
for (const folder of Object.values(F)) {
  fs.mkdirSync(path.join(photoRoot, folder), { recursive: true });
}

function copyTo(src, dest) {
  fs.copyFileSync(src, dest);
}

copyTo(SOURCES[0], path.join(photoRoot, 'hero-cover.jpg'));

function copyAlbum(srcIndices, folder) {
  srcIndices.forEach((idx, i) => {
    const dest = path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}.jpg`);
    copyTo(SOURCES[idx], dest);
  });
}

copyAlbum([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], F.rooms);
copyAlbum([12, 13], F.sauna);

function img(rel, alt) {
  return { image: `${rel}${v}`, alt };
}
function pathsFromFolder(folder) {
  const dirPath = path.join(photoRoot, folder);
  const files = fs
    .readdirSync(dirPath)
    .filter((n) => /\.(jpg|jpeg|png)$/i.test(n))
    .sort();
  return files.map((name) => ({
    path: `photoHouse/${folder}/${name}`,
    alt: `${folder} — ${altBase}`,
  }));
}

const cfg = JSON.parse(fs.readFileSync(siteConfigPath(slug), 'utf8'));
cfg.brand = { ...cfg.brand, eyebrowCity: 'Сургут' };
cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = {
  ...cfg.hero,
  imageAlt: `${altBase}, Сургут`,
  paragraph:
    'Black_House86 — загородный дом в ДНТ «Алтай» для больших компаний: сауна, чан, до 20 гостей. Актуальные пакеты и цены — по телефону.',
};

cfg.albums = [
  {
    id: 'rooms',
    manifestKey: F.rooms,
    label: F.rooms,
    folder: `photoHouse/${F.rooms}`,
    files: pathsFromFolder(F.rooms),
  },
  {
    id: 'sauna',
    manifestKey: F.sauna,
    label: F.sauna,
    folder: `photoHouse/${F.sauna}`,
    files: pathsFromFolder(F.sauna),
  },
];

cfg.carousels = [
  { label: F.rooms, items: cfg.albums[0].files.map((f) => img(f.path, f.alt)) },
  { label: F.sauna, items: cfg.albums[1].files.map((f) => img(f.path, f.alt)) },
];

const servicesDir = path.join(dir, 'services');
if (fs.existsSync(servicesDir)) {
  for (const name of fs.readdirSync(servicesDir)) {
    if (name.endsWith('.html')) fs.unlinkSync(path.join(servicesDir, name));
  }
}

function albumPage({ id, title, kicker, lead, folder }) {
  const dirPath = path.join(photoRoot, folder);
  const names = fs
    .readdirSync(dirPath)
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
  <div class="nav-actions">
    <a class="phone" href="tel:${phoneTel}">${phoneDisp}</a>
    <button class="nav-burger" type="button" aria-label="Открыть меню" aria-expanded="false">
      <span class="nav-burger-line"></span>
      <span class="nav-burger-line"></span>
      <span class="nav-burger-line"></span>
    </button>
  </div>
  <div class="nav-mobile-menu">
    <a href="../index.html#house-albums">Фото</a>
    <a href="../index.html#booking">Бронь</a>
    <a href="../index.html#reviews">Отзывы</a>
    <a href="../index.html#contacts">Контакты</a>
  </div>
</nav>

<section class="subpage-hero subpage-hero--service">
  <div class="kicker">${kicker}</div>
  <h1><span class="title-kino-line">${title}</span></h1>
  <p>${lead}</p>
</section>

<section class="section section--album-gallery">
  <div class="gallery gallery--portfolio">
${imgs}
  </div>
</section>
<section class="section section--album-crosslinks">
  <div data-album-more-slot data-album-current="${id}"></div>
  <div class="actions" style="margin-top:32px">
    <a class="button" href="../index.html#booking">ЗАБРОНИРОВАТЬ</a>
    <a class="button dark" href="../contact.html">КОНТАКТЫ</a>
  </div>
</section>
<script src="../nav.js?v=2"></script>
<script src="../gallery-load.js?v=1"></script>
<script src="../album-more.js?v=1"></script>
</body>
</html>
`;
}

const roomCount = cfg.albums[0].files.length;
const saunaCount = cfg.albums[1].files.length;

fs.writeFileSync(
  path.join(servicesDir, 'komnaty.html'),
  albumPage({
    id: 'rooms',
    title: 'Комнаты внутри дома',
    kicker: 'Интерьер',
    lead: 'Гостиная, кухня, спальни, лестница и санузлы.',
    folder: F.rooms,
  }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'parnaya.html'),
  albumPage({
    id: 'sauna',
    title: 'Парная',
    kicker: 'Баня',
    lead: 'Деревянная парная и отдых у окна.',
    folder: F.sauna,
  }),
  'utf8',
);

const previewRoom = cfg.albums[0].files[0].path;
fs.writeFileSync(
  path.join(dir, 'album-more.js'),
  `(function () {
  var ALBUMS = [
    { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', preview: '../${previewRoom}${v}' },
    { id: 'sauna', href: 'parnaya.html', title: 'Парная', kicker: 'Баня', lead: 'Сауна', preview: '../photoHouse/${F.sauna}/01.jpg${v}' },
  ];
  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  document.querySelectorAll('[data-album-more-slot]').forEach(function (slot) {
    var current = slot.getAttribute('data-album-current');
    if (!current) return;
    var others = ALBUMS.filter(function (a) { return a.id !== current; });
    if (!others.length) return;
    var root = document.createElement('div');
    root.className = 'album-more';
    var head = document.createElement('div');
    head.className = 'album-more-head';
    head.innerHTML = '<div class="kicker">Ещё фото</div><h2 class="album-more-heading">Другие альбомы</h2>';
    root.appendChild(head);
    var grid = document.createElement('div');
    grid.className = 'album-more-grid';
    others.forEach(function (album) {
      var a = document.createElement('a');
      a.className = 'album-more-card';
      a.href = album.href;
      a.setAttribute('aria-label', 'Открыть альбом: ' + album.title);
      a.innerHTML =
        '<span class="album-more-thumb" style="background-image:url(\\'' + escapeHtml(album.preview).replace(/'/g, '%27') + '\\')"></span>' +
        '<span class="album-more-meta"><span class="kicker">' + escapeHtml(album.kicker) + '</span>' +
        '<span class="album-more-title">' + escapeHtml(album.title) + '</span>' +
        '<span class="album-more-lead">' + escapeHtml(album.lead) + '</span></span>';
      grid.appendChild(a);
    });
    root.appendChild(grid);
    slot.appendChild(root);
  });
})();`,
  'utf8',
);

const carouselJson = (items) => JSON.stringify(items.map((it) => ({ image: it.image, alt: it.alt })));

const albumBlocks = `
    <article class="album-row" id="album-rooms">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="right" data-autoplay="false" data-label="${F.rooms}" data-href="services/komnaty.html">
        <script type="application/json" class="depth-carousel__items">${carouselJson(cfg.carousels[0].items)}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">Комнаты</div>
        <h3 class="album-title"><span class="title-kino-line">Внутри</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">дома</span><span class="brand-stack__script">интерьер</span></span></h3>
        <p>Гостиная с панорамными окнами, кухня, спальни и санузлы.</p>
        <div class="actions"><a class="button" href="services/komnaty.html">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>
    <article class="album-row album-row--flip" id="album-sauna">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="left" data-autoplay="false" data-label="${F.sauna}" data-href="services/parnaya.html">
        <script type="application/json" class="depth-carousel__items">${carouselJson(cfg.carousels[1].items)}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">Парная</div>
        <h3 class="album-title"><span class="title-kino-line">Парная</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">и</span><span class="brand-stack__script">отдых</span></span></h3>
        <p>Деревянная сауна с видом на участок.</p>
        <div class="actions"><a class="button" href="services/parnaya.html">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>`;

let index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
index = index.replace(/<title>[^<]+<\/title>/, `<title>${altBase} — гостевой дом, Сургут</title>`);
index = index.replace(
  /<link rel="preload" as="image" href="[^"]+" fetchpriority="high">/,
  `<link rel="preload" as="image" href="photoHouse/hero-cover.jpg${v}" fetchpriority="high">`,
);
index = index.replace(/<a href="#house-albums">Дом<\/a>/g, '<a href="#house-albums">Фото</a>');
index = index.replace(
  /<div class="eyebrow hero-eyebrow-city">[^<]*<\/div>/,
  '<div class="eyebrow hero-eyebrow-city">Сургут</div>',
);
index = index.replace(
  /<div class="heroimg">[\s\S]*?<\/div>/,
  `<div class="heroimg"><img class="heroimg-photo" src="photoHouse/hero-cover.jpg${v}" alt="${cfg.hero.imageAlt}" width="1440" height="1920" fetchpriority="high" decoding="async"></div>`,
);
index = index.replace(
  /<p class="intro">[^<]*<\/p>/,
  '<p class="intro">Интерьер и парная — Black_House86 в Сургуте.</p>',
);
index = index.replace(
  /<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/,
  `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`,
);
fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

let servicesHtml = fs.readFileSync(path.join(dir, 'services.html'), 'utf8');
servicesHtml = servicesHtml.replace(/<title>[^<]+<\/title>/, `<title>Альбомы — ${altBase}</title>`);
servicesHtml = servicesHtml.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
servicesHtml = servicesHtml.replace(/tel:\+79227884588"[^>]*>[^<]+/g, `tel:${phoneTel}">${phoneDisp}`);
servicesHtml = servicesHtml.replace(
  /<section class="subpage-hero">[\s\S]*?<\/section>/,
  `<section class="subpage-hero">
  <div class="kicker">01 /  Альбомы</div>
  <h1><span class="title-kino-line">${altBase}</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">Загородный</span><span class="brand-stack__script">дом</span></span></h1>
  <p>Комнаты и парная.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<section class="section">\s*<div class="service-list">[\s\S]*?<\/section>/,
  `<section class="section">
  <div class="service-list">
    <a class="service-row" href="services/komnaty.html" id="album-01"><div class="idx">01</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">${roomCount} фото</div></a>
    <a class="service-row" href="services/parnaya.html" id="album-02"><div class="idx">02</div><div><h3>Парная</h3><div class="service-desc"><p class="service-lead">Сауна.</p></div></div><div class="cost">${saunaCount} фото</div></a>
  </div>
</section>`,
);
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

for (const sub of ['contact.html', 'about.html']) {
  const p = path.join(dir, sub);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  html = html.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
  fs.writeFileSync(p, html, 'utf8');
}

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
console.log('OK', slug, { rooms: roomCount, sauna: saunaCount, eyebrow: cfg.brand.eyebrowCity });
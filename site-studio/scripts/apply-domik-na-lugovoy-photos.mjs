import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'domik-na-lugovoy-omsk';
const dir = siteDir(slug);
const v = '?v=domik-lugovoy-photos-20261201';
const brandKino = 'ДОМИК НА ЛУГОВОЙ';
const altBase = 'Домик на Луговой';
const phoneTel = '+79040742432';
const phoneDisp = '+7 (904) 074-24-32';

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
  'image-973762b2-a8cd-463b-9bcb-07cbceccbcee.jpg',
  'image-7fedfc5e-bd03-42b2-8b1f-93e242dae499.jpg',
  'image-4d8d8341-649d-453e-ab81-f23c0cd6102a.jpg',
  'image-db05ee9c-343e-4744-9a75-1d26def66685.jpg',
  'image-062f51ab-efda-48b1-a80e-be6937b59100.jpg',
  'image-e581d718-a0ca-4440-85ea-83ba70d0d0bb.jpg',
  'image-44509fe4-4e9d-4614-b6f5-1cb969ec9c3d.jpg',
  'image-dd5397a2-5d4d-4b68-af02-baa290509b37.jpg',
  'image-7efd0c30-d092-4947-9581-de11b57b1b37.jpg',
  'image-f7e1fb94-7245-4ec4-a9c3-2ef0eb38d01f.jpg',
  'image-0be096de-3fa0-49d3-92c3-b06e5120e2c8.jpg',
].map((f) => path.join(assetsRoot, f));

for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  territory: 'Территория у дома',
  rooms: 'Комнаты внутри дома',
  banya: 'Баня',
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
    copyTo(SOURCES[idx], path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}.jpg`));
  });
}

copyAlbum([1, 2, 3, 4], F.territory);
copyAlbum([5, 6, 7, 8], F.rooms);
copyAlbum([9, 10], F.banya);

function img(rel, alt) {
  return { image: `${rel}${v}`, alt };
}
function paths(folder, n) {
  return Array.from({ length: n }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    const rel = `photoHouse/${folder}/${num}.jpg`;
    return { path: rel, alt: `${folder} — ${altBase}` };
  });
}

const cfg = JSON.parse(fs.readFileSync(siteConfigPath(slug), 'utf8'));
cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = { ...cfg.hero, imageAlt: `${altBase}, с. Пушкино, Луговая` };

cfg.albums = [
  {
    id: 'territory',
    manifestKey: F.territory,
    label: F.territory,
    folder: `photoHouse/${F.territory}`,
    files: paths(F.territory, 4),
  },
  {
    id: 'rooms',
    manifestKey: F.rooms,
    label: 'Комнаты',
    folder: `photoHouse/${F.rooms}`,
    files: paths(F.rooms, 4),
  },
  {
    id: 'banya',
    manifestKey: F.banya,
    label: F.banya,
    folder: `photoHouse/${F.banya}`,
    files: paths(F.banya, 2),
  },
];

cfg.carousels = [
  { label: F.territory, items: cfg.albums[0].files.map((f) => img(f.path, f.alt)) },
  { label: F.rooms, items: cfg.albums[1].files.map((f) => img(f.path, f.alt)) },
  { label: F.banya, items: cfg.albums[2].files.map((f) => img(f.path, f.alt)) },
];

const servicesDir = path.join(dir, 'services');
if (fs.existsSync(servicesDir)) {
  for (const name of fs.readdirSync(servicesDir)) {
    if (name.endsWith('.html')) fs.unlinkSync(path.join(servicesDir, name));
  }
}

function albumPage({ id, title, kicker, lead, folder, count }) {
  const imgs = Array.from({ length: count }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    const rel = `../photoHouse/${folder}/${num}.jpg${v}`;
    return `    <a class="g g--media" href="${rel}"><img data-src="${rel}" alt="${title} — ${altBase}" loading="lazy" decoding="async"></a>`;
  }).join('\n');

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

fs.writeFileSync(
  path.join(servicesDir, 'territoriya.html'),
  albumPage({
    id: 'territory',
    title: 'Территория у дома',
    kicker: 'На свежем воздухе',
    lead: 'Беседка, качели, чан и мангальная зона.',
    folder: F.territory,
    count: 4,
  }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'komnaty.html'),
  albumPage({
    id: 'rooms',
    title: 'Комнаты внутри дома',
    kicker: 'Интерьер',
    lead: 'Спальня, гостиная, кухня и санузел.',
    folder: F.rooms,
    count: 4,
  }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'banya.html'),
  albumPage({
    id: 'banya',
    title: 'Баня',
    kicker: 'Парная',
    lead: 'Банный комплекс на участке.',
    folder: F.banya,
    count: 2,
  }),
  'utf8',
);

fs.writeFileSync(
  path.join(dir, 'album-more.js'),
  `(function () {
  var ALBUMS = [
    { id: 'territory', href: 'territoriya.html', title: 'Территория', kicker: 'Двор', lead: 'Участок и отдых', preview: '../photoHouse/${F.territory}/01.jpg${v}' },
    { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', preview: '../photoHouse/${F.rooms}/01.jpg${v}' },
    { id: 'banya', href: 'banya.html', title: 'Баня', kicker: 'Парная', lead: 'Сауна', preview: '../photoHouse/${F.banya}/01.jpg${v}' },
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

const blocks = [
  {
    flip: '',
    label: F.territory,
    href: 'services/territoriya.html',
    carousel: 0,
    kicker: 'Территория',
    titleLine: 'Участок',
    stackBase: 'у',
    stackScript: 'дома',
    text: 'Качели, беседка, чан и мангальная зона на участке.',
  },
  {
    flip: ' album-row--flip',
    label: F.rooms,
    href: 'services/komnaty.html',
    carousel: 1,
    kicker: 'Комнаты',
    titleLine: 'Внутри',
    stackBase: 'дома',
    stackScript: 'уют',
    text: 'Светлый модульный дом: спальня, гостиная, кухня и ванная.',
  },
  {
    flip: '',
    label: F.banya,
    href: 'services/banya.html',
    carousel: 2,
    kicker: 'Баня',
    titleLine: 'Баня',
    stackBase: 'и',
    stackScript: 'парная',
    text: 'Отдельная баня для отдыха после прогулок.',
  },
];

const albumBlocks = blocks
  .map(
    (b) => `
    <article class="album-row${b.flip}">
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

let index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
index = index.replace(/<title>[^<]+<\/title>/, `<title>${altBase} — гостевой дом, с. Пушкино</title>`);
index = index.replace(
  /<link rel="preload" as="image" href="[^"]+" fetchpriority="high">/,
  `<link rel="preload" as="image" href="photoHouse/hero-cover.jpg${v}" fetchpriority="high">`,
);
index = index.replace(/<a href="#house-albums">Дом<\/a>/g, '<a href="#house-albums">Фото</a>');
index = index.replace(
  /<div class="heroimg">[\s\S]*?<\/div>/,
  `<div class="heroimg"><img class="heroimg-photo" src="photoHouse/hero-cover.jpg${v}" alt="${cfg.hero.imageAlt}" width="1440" height="1920" fetchpriority="high" decoding="async"></div>`,
);
index = index.replace(
  /<p class="intro">[^<]*<\/p>/,
  '<p class="intro">Территория, интерьер и баня — «Домик на Луговой» в с. Пушкино.</p>',
);
index = index.replace(
  /<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/,
  `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`,
);
fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

let servicesHtml = fs.readFileSync(path.join(dir, 'services.html'), 'utf8');
servicesHtml = servicesHtml.replace(/<title>[^<]+<\/title>/, `<title>Альбомы — ${altBase}</title>`);
servicesHtml = servicesHtml.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
servicesHtml = servicesHtml.replace(/tel:\+79834[^"]+"[^>]*>[^<]+/g, `tel:${phoneTel}">${phoneDisp}`);
servicesHtml = servicesHtml.replace(
  /<section class="subpage-hero">[\s\S]*?<\/section>/,
  `<section class="subpage-hero">
  <div class="kicker">01 /  Альбомы</div>
  <h1><span class="title-kino-line">${altBase}</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">Пушкино</span><span class="brand-stack__script">Луговая</span></span></h1>
  <p>Территория, комнаты и баня.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<div class="service-list">[\s\S]*?<\/div>/,
  `<div class="service-list">
    <a class="service-row" href="services/territoriya.html" id="album-01"><div class="idx">01</div><div><h3>Территория у дома</h3><div class="service-desc"><p class="service-lead">Двор и зона отдыха.</p></div></div><div class="cost">4 фото</div></a>
    <a class="service-row" href="services/komnaty.html" id="album-02"><div class="idx">02</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">4 фото</div></a>
    <a class="service-row" href="services/banya.html" id="album-03"><div class="idx">03</div><div><h3>Баня</h3><div class="service-desc"><p class="service-lead">Парная.</p></div></div><div class="cost">2 фото</div></a>
  </div>`,
);
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

for (const sub of ['contact.html', 'about.html']) {
  const p = path.join(dir, sub);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  html = html.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
  html = html.replace(/tel:\+79834[^"]+"[^>]*>[^<]+/g, `tel:${phoneTel}">${phoneDisp}`);
  fs.writeFileSync(p, html, 'utf8');
}

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
console.log('OK', slug, 'photos applied');
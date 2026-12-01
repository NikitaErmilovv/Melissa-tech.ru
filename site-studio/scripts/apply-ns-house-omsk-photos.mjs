import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'ns-house-omsk';
const dir = siteDir(slug);
const v = '?v=ns-house-photos-20261201';
const brandKino = 'NS HOUSE';
const altBase = 'Ns house';
const phoneTel = '+79136293900';
const phoneDisp = '+7 (913) 629-39-00';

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
  'image-900de987-1826-4c8c-9299-43b282690dc5.jpg',
  'image-0aef4473-0298-4090-86c2-f4ff683dd266.jpg',
  'image-eb9c3522-7674-4257-b117-9777e9ff32df.jpg',
  'image-eca062c3-705c-4468-9cf5-af0b35df2075.jpg',
  'image-ed2d1dc4-b85c-4c1b-b8d6-0ec9139d1fe2.png',
  'image-af3a9368-f801-41b3-ac45-3006e01bef58.jpg',
  'image-a69b3c28-bc50-402b-b877-9034b80c2cc3.jpg',
  'image-88fe8f9f-e0dd-4e72-81b2-cb57e441718a.jpg',
  'image-5e8b8b1d-d282-4243-b7e0-e0317a5144c5.jpg',
  'image-eb63c1e2-672b-4200-b502-28f07483d57d.jpg',
  'image-9e585c79-41ea-4e16-8e80-1b771884c38d.jpg',
  'image-8d454cd2-2c6b-4ec1-907e-df13f74e8411.jpg',
  'image-5cfc76e2-4856-4e69-8e29-3d2ed47f7e93.jpg',
  'image-798841a6-3c06-4b11-abaf-8aba93e7756b.jpg',
  'image-0254d193-2e48-4d5c-93c0-46bb068823df.jpg',
  'image-e72bd991-905e-476f-b341-b9477998f10e.jpg',
].map((f) => path.join(assetsRoot, f));

for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  rooms: 'Комнаты внутри дома',
  banya: 'Баня',
  territory: 'Территория у дома',
};

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });
for (const folder of Object.values(F)) {
  fs.mkdirSync(path.join(photoRoot, folder), { recursive: true });
}

function copyTo(src, dest) {
  fs.copyFileSync(src, dest);
  if (dest.endsWith('.jpg') && src.endsWith('.png')) {
    // already copied as .jpg path — ok
  }
}

const heroSrc = SOURCES[8];
copyTo(heroSrc, path.join(photoRoot, 'hero-cover.jpg'));

function copyAlbum(srcIndices, folder) {
  srcIndices.forEach((idx, i) => {
    const ext = path.extname(SOURCES[idx]);
    const dest = path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}${ext === '.png' ? '.png' : '.jpg'}`);
    copyTo(SOURCES[idx], dest);
  });
}

copyAlbum([1, 2, 3, 4, 5, 6, 7], F.rooms);
copyAlbum([9, 10, 11, 12], F.banya);
copyAlbum([13, 14, 15], F.territory);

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
cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = { ...cfg.hero, imageAlt: `${altBase}, Садовод-1, Омский район` };

cfg.albums = [
  {
    id: 'rooms',
    manifestKey: F.rooms,
    label: 'Комнаты',
    folder: `photoHouse/${F.rooms}`,
    files: pathsFromFolder(F.rooms),
  },
  {
    id: 'banya',
    manifestKey: F.banya,
    label: F.banya,
    folder: `photoHouse/${F.banya}`,
    files: pathsFromFolder(F.banya),
  },
  {
    id: 'territory',
    manifestKey: F.territory,
    label: F.territory,
    folder: `photoHouse/${F.territory}`,
    files: pathsFromFolder(F.territory),
  },
];

cfg.carousels = [
  { label: F.rooms, items: cfg.albums[0].files.map((f) => img(f.path, f.alt)) },
  { label: F.banya, items: cfg.albums[1].files.map((f) => img(f.path, f.alt)) },
  { label: F.territory, items: cfg.albums[2].files.map((f) => img(f.path, f.alt)) },
];

const servicesDir = path.join(dir, 'services');
if (fs.existsSync(servicesDir)) {
  for (const name of fs.readdirSync(servicesDir)) {
    if (name.endsWith('.html')) fs.unlinkSync(path.join(servicesDir, name));
  }
}

function albumPage({ id, title, kicker, lead, folder, count }) {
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
fs.writeFileSync(
  path.join(servicesDir, 'komnaty.html'),
  albumPage({
    id: 'rooms',
    title: 'Комнаты внутри дома',
    kicker: 'Интерьер',
    lead: 'Кухня, гостиная, спальня и санузел.',
    folder: F.rooms,
    count: roomCount,
  }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'banya.html'),
  albumPage({
    id: 'banya',
    title: 'Баня',
    kicker: 'Парная',
    lead: 'Сауна, комната отдыха и зона перед парилкой.',
    folder: F.banya,
    count: 4,
  }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'territoriya.html'),
  albumPage({
    id: 'territory',
    title: 'Территория у дома',
    kicker: 'Двор',
    lead: 'Беседка, бассейн и общий двор.',
    folder: F.territory,
    count: 3,
  }),
  'utf8',
);

const previewRoom = cfg.albums[0].files[0].path;
fs.writeFileSync(
  path.join(dir, 'album-more.js'),
  `(function () {
  var ALBUMS = [
    { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', preview: '../${previewRoom}${v}' },
    { id: 'banya', href: 'banya.html', title: 'Баня', kicker: 'Парная', lead: 'Сауна', preview: '../photoHouse/${F.banya}/01.jpg${v}' },
    { id: 'territory', href: 'territoriya.html', title: 'Территория', kicker: 'Двор', lead: 'Участок', preview: '../photoHouse/${F.territory}/01.jpg${v}' },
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
    label: F.rooms,
    href: 'services/komnaty.html',
    carousel: 0,
    kicker: 'Комнаты',
    titleLine: 'Внутри',
    stackBase: 'дома',
    stackScript: 'уют',
    text: 'Деревянный модульный дом: кухня, гостиная, спальни и ванная.',
  },
  {
    flip: ' album-row--flip',
    label: F.banya,
    href: 'services/banya.html',
    carousel: 1,
    kicker: 'Баня',
    titleLine: 'Баня',
    stackBase: 'и',
    stackScript: 'сауна',
    text: 'Отдельный банный блок с парной и зоной отдыха.',
  },
  {
    flip: '',
    label: F.territory,
    href: 'services/territoriya.html',
    carousel: 2,
    kicker: 'Территория',
    titleLine: 'Участок',
    stackBase: 'у',
    stackScript: 'дома',
    text: 'Беседка, бассейн и общая территория для компании.',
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
index = index.replace(/<title>[^<]+<\/title>/, `<title>${altBase} — гостевой дом, Омский район</title>`);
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
  '<p class="intro">Интерьер, баня и территория — Ns house в Садовод-1.</p>',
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
  <h1><span class="title-kino-line">Ns house</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">Садовод</span><span class="brand-stack__script">Омский район</span></span></h1>
  <p>Комнаты, баня и территория.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<div class="service-list">[\s\S]*?<\/div>/,
  `<div class="service-list">
    <a class="service-row" href="services/komnaty.html" id="album-01"><div class="idx">01</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">${roomCount} фото</div></a>
    <a class="service-row" href="services/banya.html" id="album-02"><div class="idx">02</div><div><h3>Баня</h3><div class="service-desc"><p class="service-lead">Сауна.</p></div></div><div class="cost">4 фото</div></a>
    <a class="service-row" href="services/territoriya.html" id="album-03"><div class="idx">03</div><div><h3>Территория у дома</h3><div class="service-desc"><p class="service-lead">Двор и бассейн.</p></div></div><div class="cost">3 фото</div></a>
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
console.log('OK', slug, 'photos applied', { rooms: roomCount });
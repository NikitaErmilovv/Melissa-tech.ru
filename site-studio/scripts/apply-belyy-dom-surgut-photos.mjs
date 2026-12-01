import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'belyy-dom-surgut';
const dir = siteDir(slug);
const v = '?v=belyy-dom-photos-20261201';
const brandKino = 'БЕЛЫЙ ДОМ';
const altBase = 'Белый дом';
const phoneTel = '+79224330706';
const phoneDisp = '+7 (922) 433-07-06';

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
  'image-f258f0e3-ce85-44f3-8934-627b5b60d17f.jpg',
  'image-11a258bc-45e4-4439-9bc9-243bcf377ae0.jpg',
  'image-84f0d5df-b76d-4ef1-a311-da0b5e4328a9.jpg',
  'image-22663a56-f2f6-4ed6-b36d-740f96e46b4d.jpg',
  'image-8a8f1230-b335-47b1-9d91-cedd86907219.jpg',
  'image-c936c0ba-8b02-464d-b9e8-d489a285c2ec.jpg',
  'image-3338ffbf-b845-4367-bbd0-352accf391a6.jpg',
  'image-01c36a0b-c601-45f2-a7f4-a2cea563a088.jpg',
  'image-b7470298-4b97-4e53-9aa3-859b0b9cfd3e.jpg',
  'image-c2e3a46b-e3eb-40c8-8ab6-2e21ec10c12f.jpg',
  'image-e95fe03d-298e-44a9-9066-6730c99e24e2.jpg',
  'image-5d2be390-7d46-40a0-8836-9b128a98daec.jpg',
  'image-04f7f888-325d-4b4a-9c58-c29d528a617f.jpg',
  'image-2721d36d-c665-46a6-b0cb-ff456b8491fb.png',
  'image-df636bfb-f502-406a-b4a9-7011c07bc346.png',
].map((f) => path.join(assetsRoot, f));

for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  rooms: 'Комнаты внутри дома',
  territory: 'Территория вокруг дома',
  banya: 'Чан и баня для наших гостей',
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
    const ext = path.extname(SOURCES[idx]).toLowerCase();
    const outExt = ext === '.png' ? '.png' : '.jpg';
    const dest = path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}${outExt}`);
    copyTo(SOURCES[idx], dest);
  });
}

copyAlbum([1, 2, 3, 4, 5, 6, 7], F.rooms);
copyAlbum([8, 9, 10, 11], F.territory);
copyAlbum([12, 13, 14], F.banya);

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
cfg.hero = {
  ...cfg.hero,
  imageAlt: `${altBase}, Сургут, Северная`,
};

cfg.albums = (
  [
    ['rooms', F.rooms],
    ['territory', F.territory],
    ['banya', F.banya],
  ]
).map(([id, folder]) => ({
  id,
  manifestKey: folder,
  label: folder,
  folder: `photoHouse/${folder}`,
  files: pathsFromFolder(folder),
}));

cfg.carousels = cfg.albums.map((a) => ({
  label: a.label,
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

const pages = [
  { file: 'komnaty.html', id: 'rooms', title: 'Комнаты внутри дома', kicker: 'Интерьер', lead: 'Гостиная, кухня и спальни.', folder: F.rooms },
  {
    file: 'territoriya.html',
    id: 'territory',
    title: 'Территория вокруг дома',
    kicker: 'Двор',
    lead: 'Терраса, вид на воду и отдых на свежем воздухе.',
    folder: F.territory,
  },
  {
    file: 'chan-i-banya.html',
    id: 'banya',
    title: 'Чан и баня для наших гостей',
    kicker: 'Баня',
    lead: 'Сауна и купель-чан.',
    folder: F.banya,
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

const albumMeta = [
  { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', folder: F.rooms },
  { id: 'territory', href: 'territoriya.html', title: 'Территория', kicker: 'Двор', lead: 'Участок', folder: F.territory },
  { id: 'banya', href: 'chan-i-banya.html', title: 'Чан и баня', kicker: 'Баня', lead: 'Сауна', folder: F.banya },
];

const albumsForJs = albumMeta.map((a) => ({
  id: a.id,
  href: a.href,
  title: a.title,
  kicker: a.kicker,
  lead: a.lead,
  preview: `../photoHouse/${a.folder}/${firstInFolder(a.folder)}${v}`,
}));

fs.writeFileSync(
  path.join(dir, 'album-more.js'),
  `(function () {
  var ALBUMS = ${JSON.stringify(albumsForJs, null, 2)};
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
  { flip: '', href: 'services/komnaty.html', carousel: 0, kicker: 'Комнаты', titleLine: 'Внутри', stackBase: 'дома', stackScript: 'уют', text: 'Светлые стены, кухня и общие зоны.', label: F.rooms },
  { flip: ' album-row--flip', href: 'services/territoriya.html', carousel: 1, kicker: 'Территория', titleLine: 'Вокруг', stackBase: 'дома', stackScript: 'двор', text: 'Терраса с видом на водоём и берёзы.', label: F.territory },
  { flip: '', href: 'services/chan-i-banya.html', carousel: 2, kicker: 'Баня', titleLine: 'Чан', stackBase: 'и', stackScript: 'парная', text: 'Купель-чан и деревянная сауна.', label: F.banya },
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
index = index.replace(/<title>[^<]+<\/title>/, `<title>${altBase} — гостевой дом, Сургут</title>`);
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
  '<p class="intro">Интерьер, территория и баня с чаном — «Белый дом» на Северной.</p>',
);
index = index.replace(
  /<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/,
  `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`,
);
fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

let servicesHtml = fs.readFileSync(path.join(dir, 'services.html'), 'utf8');
servicesHtml = servicesHtml.replace(/<title>[^<]+<\/title>/, `<title>Альбомы — ${altBase}</title>`);
servicesHtml = servicesHtml.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
servicesHtml = servicesHtml.replace(/tel:\+79[^"]+"[^>]*>[^<]+/g, `tel:${phoneTel}">${phoneDisp}`);
servicesHtml = servicesHtml.replace(
  /<section class="subpage-hero">[\s\S]*?<\/section>/,
  `<section class="subpage-hero">
  <div class="kicker">01 /  Альбомы</div>
  <h1><span class="title-kino-line">${altBase}</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">Северная</span><span class="brand-stack__script">Сургут</span></span></h1>
  <p>Комнаты, территория и баня.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<section class="section">\s*<div class="service-list">[\s\S]*?<\/section>/,
  `<section class="section">
  <div class="service-list">
    <a class="service-row" href="services/komnaty.html" id="album-01"><div class="idx">01</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">${counts[0]} фото</div></a>
    <a class="service-row" href="services/territoriya.html" id="album-02"><div class="idx">02</div><div><h3>Территория вокруг дома</h3><div class="service-desc"><p class="service-lead">Двор и терраса.</p></div></div><div class="cost">${counts[1]} фото</div></a>
    <a class="service-row" href="services/chan-i-banya.html" id="album-03"><div class="idx">03</div><div><h3>Чан и баня для наших гостей</h3><div class="service-desc"><p class="service-lead">Сауна и чан.</p></div></div><div class="cost">${counts[2]} фото</div></a>
  </div>
</section>`,
);
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

for (const sub of ['contact.html', 'about.html']) {
  const p = path.join(dir, sub);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  html = html.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
  if (sub === 'about.html') {
    html = html.replace(
      /<div class="photos">[\s\S]*?<\/div>/,
      `<div class="photos">
    <div class="photo big" style="background-image:url('photoHouse/${F.rooms}/${firstInFolder(F.rooms)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.territory}/${firstInFolder(F.territory)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.banya}/${firstInFolder(F.banya)}${v}')"></div>
  </div>`,
    );
  }
  fs.writeFileSync(p, html, 'utf8');
}

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
console.log('OK', slug, { rooms: counts[0], territory: counts[1], banya: counts[2] });
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'v-skazke-sheregesh';
const dir = siteDir(slug);
const v = '?v=v-skazke-photos-20261207';
const brandKino = 'В СКАЗКЕ';
const altBase = 'В сказке';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsCandidates = [
  path.resolve(__dirname, '..', '..', '..', '.cursor', 'projects', 'c-Users-Melissa-tech-ru', 'assets'),
  path.resolve(__dirname, '..', '..', '..', '.grok', 'agent-host-daemon', 'projects', 'c-Users-Melissa-tech-ru', 'assets'),
];
const assetsRoot = assetsCandidates.find((p) => fs.existsSync(p));
if (!assetsRoot) throw new Error('Не найдена папка assets с фотографиями');

const SOURCE_NAMES = [
  'image-5faf7e29-d446-486e-9164-bfcf66cab06b.jpg',
  'image-4683f24b-baaa-4699-8f50-f9344dbc8ee7.jpg',
  'image-6dd932cd-da52-4a50-84ba-0519ce6b9562.jpg',
  'image-67c2f7a1-8d2a-465f-b0f3-519ce635aee2.jpg',
  'image-29d23418-0796-4849-87e4-cb50fbf82648.jpg',
  'image-30187f6e-33df-4db0-9cf3-449f22f71f87.jpg',
  'image-1ddda673-b31f-4202-a75a-2f4cf3c55f0d.jpg',
  'image-9710f771-71be-4cfc-ad14-e2d05ac2be5a.jpg',
  'image-efd11b35-5a06-4abf-93c8-09d627320226.jpg',
  'image-50f97b30-5836-4f72-a32b-12dcf8b506ef.jpg',
  'image-267bc777-7529-42ab-abf1-e16fefbdb362.jpg',
  'image-1624b452-d6da-48e6-87e3-def0aff9058f.jpg',
  'image-3c946a3e-db8c-412d-b4fd-c468eee258b1.jpg',
];
const SOURCES = SOURCE_NAMES.map((f) => path.join(assetsRoot, f));
for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  dom: 'Дом',
  banya: 'Баня',
  rooms: 'Комнаты внутри дома',
  around: 'Вокруг домиков',
};

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });
for (const folder of Object.values(F)) fs.mkdirSync(path.join(photoRoot, folder), { recursive: true });

function copyTo(src, dest) {
  fs.copyFileSync(src, dest);
}
copyTo(SOURCES[0], path.join(photoRoot, 'hero-cover.jpg'));

function copyAlbumRange(sourceStartIdx, count, folder) {
  for (let i = 0; i < count; i++) {
    const src = SOURCES[sourceStartIdx + i];
    const ext = path.extname(src).toLowerCase();
    const outExt = ext === '.png' ? '.png' : '.jpg';
    copyTo(src, path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}${outExt}`));
  }
}

copyAlbumRange(1, 4, F.dom);
copyAlbumRange(5, 2, F.banya);
copyAlbumRange(7, 4, F.rooms);
copyAlbumRange(11, 2, F.around);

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
const phoneTel = cfg.nav?.phoneTel ?? '+79234651717';
const phoneDisp = cfg.nav?.phoneDisplay ?? '+7 (923) 465-17-17';

cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = {
  ...cfg.hero,
  imageAlt: `${altBase}, пгт Шерегеш, Ореховая улица, 94`,
};

const albumDefs = [
  ['dom', F.dom],
  ['banya', F.banya],
  ['rooms', F.rooms],
  ['around', F.around],
];

cfg.albums = albumDefs.map(([id, folder]) => ({
  id,
  manifestKey: folder,
  label: folder,
  folder: `photoHouse/${folder}`,
  files: pathsFromFolder(folder),
}));

const carouselLabels = {
  dom: 'Дом',
  banya: 'Баня',
  rooms: 'Комнаты',
  around: 'Вокруг',
};
cfg.carousels = cfg.albums.map((a) => ({
  label: carouselLabels[a.id] ?? a.label,
  items: a.files.map((f) => img(f.path, f.alt)),
}));

const servicesDir = path.join(dir, 'services');
if (fs.existsSync(servicesDir)) {
  for (const name of fs.readdirSync(servicesDir)) {
    if (name.endsWith('.html')) fs.unlinkSync(path.join(servicesDir, name));
  }
} else {
  fs.mkdirSync(servicesDir, { recursive: true });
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
  { file: 'dom.html', id: 'dom', title: 'Дом', kicker: 'Снаружи', lead: 'Коттеджи и террасы на Ореховой, 94.', folder: F.dom },
  { file: 'banya.html', id: 'banya', title: 'Баня', kicker: 'Отдых', lead: 'Баня-бочка и зона отдыха рядом с домами.', folder: F.banya },
  {
    file: 'komnaty.html',
    id: 'rooms',
    title: 'Комнаты внутри дома',
    kicker: 'Интерьер',
    lead: 'Гостиная, кухня и спальные зоны внутри.',
    folder: F.rooms,
  },
  {
    file: 'vokrug.html',
    id: 'around',
    title: 'Вокруг домиков',
    kicker: 'Территория',
    lead: 'Двор, качели, бассейн и вид на лес.',
    folder: F.around,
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
  { id: 'dom', href: 'dom.html', title: 'Дом', kicker: 'Снаружи', lead: 'Фасады', folder: F.dom },
  { id: 'banya', href: 'banya.html', title: 'Баня', kicker: 'Баня', lead: 'Сауна', folder: F.banya },
  { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', folder: F.rooms },
  { id: 'around', href: 'vokrug.html', title: 'Вокруг', kicker: 'Двор', lead: 'Территория', folder: F.around },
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
    stackScript: 'Ореховой',
    text: 'пгт Шерегеш, Ореховая, 94 — коттеджи снаружи и террасы.',
    label: 'Дом',
  },
  {
    flip: ' album-row--flip',
    href: 'services/banya.html',
    carousel: 1,
    kicker: 'Баня',
    titleLine: 'Баня',
    stackBase: 'и',
    stackScript: 'отдых',
    text: 'Баня-бочка и зона рядом с домами.',
    label: 'Баня',
  },
  {
    flip: '',
    href: 'services/komnaty.html',
    carousel: 2,
    kicker: 'Комнаты',
    titleLine: 'Внутри',
    stackBase: 'дома',
    stackScript: 'уют',
    text: 'Гостиная, кухня и спальни — всё для проживания.',
    label: 'Комнаты',
  },
  {
    flip: ' album-row--flip',
    href: 'services/vokrug.html',
    carousel: 3,
    kicker: 'Вокруг',
    titleLine: 'Вокруг',
    stackBase: 'домиков',
    stackScript: 'двор',
    text: 'Качели, бассейн и зона отдыха на участке.',
    label: 'Вокруг',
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
  '<p class="intro">Дом, баня, интерьеры и двор — только ваши снимки «В сказке» в Шерегеше.</p>',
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
  <h1><span class="title-kino-line">В</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">сказке</span><span class="brand-stack__script">Шерегеш</span></span></h1>
  <p>Четыре альбома: дом, баня, комнаты и территория.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<section class="section">\s*<div class="service-list">[\s\S]*?<\/section>/,
  `<section class="section">
  <div class="service-list">
    <a class="service-row" href="services/dom.html" id="album-01"><div class="idx">01</div><div><h3>Дом</h3><div class="service-desc"><p class="service-lead">Снаружи и террасы.</p></div></div><div class="cost">${counts[0]} фото</div></a>
    <a class="service-row" href="services/banya.html" id="album-02"><div class="idx">02</div><div><h3>Баня</h3><div class="service-desc"><p class="service-lead">Баня и отдых.</p></div></div><div class="cost">${counts[1]} фото</div></a>
    <a class="service-row" href="services/komnaty.html" id="album-03"><div class="idx">03</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">${counts[2]} фото</div></a>
    <a class="service-row" href="services/vokrug.html" id="album-04"><div class="idx">04</div><div><h3>Вокруг домиков</h3><div class="service-desc"><p class="service-lead">Двор и участок.</p></div></div><div class="cost">${counts[3]} фото</div></a>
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
    <div class="photo" style="background-image:url('photoHouse/${F.banya}/${firstInFolder(F.banya)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.rooms}/${roomsSecond}${v}')"></div>
  </div>
</section>`,
    );
  }
  fs.writeFileSync(p, html, 'utf8');
}

const manifest = {
  hero: `photoHouse/hero-cover.jpg${v}`,
  albums: Object.fromEntries(
    cfg.albums.map((a) => [a.manifestKey, a.files.map((f) => `${f.path}${v}`)]),
  ),
};
fs.mkdirSync(path.join(dir, 'data'), { recursive: true });
fs.writeFileSync(path.join(dir, 'data', 'gallery-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
console.log('OK', slug, { dom: counts[0], banya: counts[1], rooms: counts[2], around: counts[3] });
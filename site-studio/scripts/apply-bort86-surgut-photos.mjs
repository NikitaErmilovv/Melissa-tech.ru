import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'bort86-surgut';
const dir = siteDir(slug);
const v = '?v=bort86-photos-20261201';
const brandKino = 'БОРТ86';
const altBase = 'Борт86';
const phoneTel = '+79224452717';
const phoneDisp = '+7 (922) 445-27-17';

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
  'image-81434f48-ad17-4e3b-836e-70b468826fe3.jpg',
  'image-f9401ea1-b503-4cb6-bea8-d1e3a1815d8a.png',
  'image-970c1e8a-ab00-4e01-9623-5eb8385053c4.jpg',
  'image-5f3c3dc1-2a9d-4604-9dc1-d3f5ebf00c88.jpg',
  'image-9b2bdb2a-b76a-4926-adb6-311bfd19b159.jpg',
  'image-6110f427-d1d7-47c4-80c5-02fe9e55fbd0.jpg',
  'image-8fb10438-79f3-409a-a72d-11dcaea74224.jpg',
  'image-1a66a15a-daf4-4a85-9b22-e69e07000269.jpg',
  'image-c85cf550-a6ea-49e0-a63e-13fa05c832ef.jpg',
  'image-26ea0382-ef65-4456-b652-02689b2924cc.jpg',
  'image-2b341993-e65d-40f2-9317-1a360ed7c732.jpg',
  'image-32ca9619-892b-4d84-afd3-ee15f0ef7ed6.jpg',
].map((f) => path.join(assetsRoot, f));

for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  dom: 'Дом',
  rooms: 'Комнаты внутри дома',
  fire: 'Костровая зона',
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

copyAlbum([1, 2], F.dom);
copyAlbum([3, 4, 5], F.rooms);
copyAlbum([6, 7], F.fire);
copyAlbum([8, 9, 10, 11], F.banya);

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
  imageAlt: `${altBase}, Сургут, пос. Гвоздичка`,
};

cfg.albums = (
  [
    ['dom', F.dom],
    ['rooms', F.rooms],
    ['fire', F.fire],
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

const pages = [
  { file: 'dom.html', id: 'dom', title: 'Дом', kicker: 'Сруб', lead: 'Фасад, терраса и отдых у воды.', folder: F.dom },
  {
    file: 'komnaty.html',
    id: 'rooms',
    title: 'Комнаты внутри дома',
    kicker: 'Интерьер',
    lead: 'Столовая и зоны для праздников.',
    folder: F.rooms,
  },
  {
    file: 'kostrovaya-zona.html',
    id: 'fire',
    title: 'Костровая зона',
    kicker: 'Мангал',
    lead: 'Гриль, казан и готовка на свежем воздухе.',
    folder: F.fire,
  },
  {
    file: 'chan-i-banya.html',
    id: 'banya',
    title: 'Чан и баня для наших гостей',
    kicker: 'Баня',
    lead: 'Купель-чан, сауна и парная.',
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
  { id: 'dom', href: 'dom.html', title: 'Дом', kicker: 'Сруб', lead: 'Фасад', folder: F.dom },
  { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', folder: F.rooms },
  { id: 'fire', href: 'kostrovaya-zona.html', title: 'Костровая', kicker: 'Мангал', lead: 'Гриль', folder: F.fire },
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
  { flip: '', href: 'services/dom.html', carousel: 0, kicker: 'Дом', titleLine: 'Дом', stackBase: 'из', stackScript: 'бревна', text: 'Сруб, терраса и отдых у воды.', label: F.dom },
  { flip: ' album-row--flip', href: 'services/komnaty.html', carousel: 1, kicker: 'Комнаты', titleLine: 'Внутри', stackBase: 'дома', stackScript: 'интерьер', text: 'Столовая и зоны для праздников.', label: F.rooms },
  { flip: '', href: 'services/kostrovaya-zona.html', carousel: 2, kicker: 'Костровая', titleLine: 'Мангал', stackBase: 'и', stackScript: 'казан', text: 'Гриль, казан и готовка на дворе.', label: F.fire },
  { flip: ' album-row--flip', href: 'services/chan-i-banya.html', carousel: 3, kicker: 'Баня', titleLine: 'Чан', stackBase: 'и', stackScript: 'сауна', text: 'Купель-чан, парная и банные ритуалы.', label: F.banya },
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
  '<p class="intro">Дом, интерьер, костровая зона и баня с чаном — Борт86 в Гвоздичке.</p>',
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
  <h1><span class="title-kino-line">${altBase}</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">Гвоздичка</span><span class="brand-stack__script">Сургут</span></span></h1>
  <p>Дом, комнаты, костровая и баня.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<section class="section">\s*<div class="service-list">[\s\S]*?<\/section>/,
  `<section class="section">
  <div class="service-list">
    <a class="service-row" href="services/dom.html" id="album-01"><div class="idx">01</div><div><h3>Дом</h3><div class="service-desc"><p class="service-lead">Фасад и терраса.</p></div></div><div class="cost">${counts[0]} фото</div></a>
    <a class="service-row" href="services/komnaty.html" id="album-02"><div class="idx">02</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">${counts[1]} фото</div></a>
    <a class="service-row" href="services/kostrovaya-zona.html" id="album-03"><div class="idx">03</div><div><h3>Костровая зона</h3><div class="service-desc"><p class="service-lead">Мангал и казан.</p></div></div><div class="cost">${counts[2]} фото</div></a>
    <a class="service-row" href="services/chan-i-banya.html" id="album-04"><div class="idx">04</div><div><h3>Чан и баня для наших гостей</h3><div class="service-desc"><p class="service-lead">Сауна и чан.</p></div></div><div class="cost">${counts[3]} фото</div></a>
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
    <div class="photo big" style="background-image:url('photoHouse/${F.dom}/${firstInFolder(F.dom)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.rooms}/${firstInFolder(F.rooms)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.banya}/${firstInFolder(F.banya)}${v}')"></div>
  </div>`,
    );
  }
  fs.writeFileSync(p, html, 'utf8');
}

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
console.log('OK', slug, { dom: counts[0], rooms: counts[1], fire: counts[2], banya: counts[3] });
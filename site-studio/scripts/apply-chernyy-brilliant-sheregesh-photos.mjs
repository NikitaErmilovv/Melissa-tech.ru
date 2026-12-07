import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'chernyy-brilliant-sheregesh';
const dir = siteDir(slug);
const v = '?v=chernyy-brilliant-photos-20261207';
const brandKino = 'ЧЕРНЫЙ БРИЛЛИАНТ';
const altBase = 'Черный бриллиант';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsCandidates = [
  path.resolve(__dirname, '..', '..', '..', '.cursor', 'projects', 'c-Users-Melissa-tech-ru', 'assets'),
  path.resolve(__dirname, '..', '..', '..', '.grok', 'agent-host-daemon', 'projects', 'c-Users-Melissa-tech-ru', 'assets'),
];
const assetsRoot = assetsCandidates.find((p) => fs.existsSync(p));
if (!assetsRoot) throw new Error('Не найдена папка assets с фотографиями');

const SOURCE_NAMES = [
  'image-695daaff-f755-4d5d-be98-75f7ec29a146.jpg',
  'image-f49ef1fa-d1b6-4fe8-8719-f36a779b0f5a.jpg',
  'image-db2df0bb-1b62-4feb-bc9e-b139a78a67b6.jpg',
  'image-ee13cc92-e9cf-45db-9559-2deb2a8e947c.jpg',
  'image-0be22acd-98b2-4619-a530-1f703245b0ac.jpg',
  'image-eb3a81f6-138b-45b8-b27d-07200d849256.jpg',
  'image-91b1b5ea-1501-49ab-a78f-061000d2cf78.jpg',
  'image-c1bc4adc-c5b7-4e4b-bbaa-289b0a5c8ce1.jpg',
  'image-d9e3c9f5-99e8-453c-b528-149eb5105bb6.png',
  'image-d77401c8-c9ff-4bd7-990a-83b9ef847ad2.png',
  'image-654f928e-c724-452c-86f9-ca41985a038f.png',
  'image-dde678e7-63e5-478c-9bed-81634ce6c501.png',
  'image-2630ffd2-68d1-4781-847f-1a6388ca4947.jpg',
  'image-b1daa2d8-b365-4501-8b0e-17a9c7d0f8ce.jpg',
];
const SOURCES = SOURCE_NAMES.map((f) => path.join(assetsRoot, f));
for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  houses: 'Домики',
  rooms: 'Комнаты внутри домов',
  around: 'Вокруг дома',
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

copyAlbumRange(1, 4, F.houses);
copyAlbumRange(5, 7, F.rooms);
copyAlbumRange(12, 2, F.around);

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
const phoneTel = cfg.nav?.phoneTel ?? '+79089517790';
const phoneDisp = cfg.nav?.phoneDisplay ?? '+7 (908) 951-77-90';

cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = {
  ...cfg.hero,
  imageAlt: `${altBase}, пгт Шерегеш, Свободная улица, 60а`,
};

const albumDefs = [
  ['houses', F.houses],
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
  houses: 'Домики',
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
  {
    file: 'domiki.html',
    id: 'houses',
    title: 'Домики',
    kicker: 'Снаружи',
    lead: 'Два домика на Свободной, 60а — фасады и террасы.',
    folder: F.houses,
  },
  {
    file: 'komnaty.html',
    id: 'rooms',
    title: 'Комнаты внутри домов',
    kicker: 'Интерьер',
    lead: 'Гостиная, кухня, спальни и зона отдыха.',
    folder: F.rooms,
  },
  {
    file: 'vokrug.html',
    id: 'around',
    title: 'Вокруг дома',
    kicker: 'Территория',
    lead: 'Бассейн, террасы и вид на горы.',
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
  { id: 'houses', href: 'domiki.html', title: 'Домики', kicker: 'Снаружи', lead: 'Фасады', folder: F.houses },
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
    href: 'services/domiki.html',
    carousel: 0,
    kicker: 'Домики',
    titleLine: 'Домики',
    stackBase: 'на',
    stackScript: 'Свободной',
    text: 'пгт Шерегеш, Свободная, 60а — два домика с террасами и мангалом.',
    label: 'Домики',
  },
  {
    flip: ' album-row--flip',
    href: 'services/komnaty.html',
    carousel: 1,
    kicker: 'Комнаты',
    titleLine: 'Внутри',
    stackBase: 'домов',
    stackScript: 'уют',
    text: 'Гостиная, кухня, спальни — всё для отдыха в горах.',
    label: 'Комнаты',
  },
  {
    flip: '',
    href: 'services/vokrug.html',
    carousel: 2,
    kicker: 'Вокруг',
    titleLine: 'Вокруг',
    stackBase: 'дома',
    stackScript: 'двор',
    text: 'Бассейн, террасы и вид на склон.',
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
  '<p class="intro">Домики, интерьеры и двор — только ваши снимки «Черный бриллиант» в Шерегеше.</p>',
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
  <h1><span class="title-kino-line">Черный</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">бриллиант</span><span class="brand-stack__script">Шерегеш</span></span></h1>
  <p>Три альбома: домики, комнаты и территория.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<section class="section">\s*<div class="service-list">[\s\S]*?<\/section>/,
  `<section class="section">
  <div class="service-list">
    <a class="service-row" href="services/domiki.html" id="album-01"><div class="idx">01</div><div><h3>Домики</h3><div class="service-desc"><p class="service-lead">Снаружи и террасы.</p></div></div><div class="cost">${counts[0]} фото</div></a>
    <a class="service-row" href="services/komnaty.html" id="album-02"><div class="idx">02</div><div><h3>Комнаты внутри домов</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">${counts[1]} фото</div></a>
    <a class="service-row" href="services/vokrug.html" id="album-03"><div class="idx">03</div><div><h3>Вокруг дома</h3><div class="service-desc"><p class="service-lead">Двор и бассейн.</p></div></div><div class="cost">${counts[2]} фото</div></a>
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
    <div class="photo big" style="background-image:url('photoHouse/${F.houses}/${firstInFolder(F.houses)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.rooms}/${firstInFolder(F.rooms)}${v}')"></div>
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
console.log('OK', slug, { houses: counts[0], rooms: counts[1], around: counts[2] });
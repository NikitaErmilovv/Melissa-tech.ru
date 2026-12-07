import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'snegiri-sheregesh';
const dir = siteDir(slug);
const v = '?v=snegiri-photos-20261207';
const brandKino = 'СНЕГИРИ';
const altBase = 'Снегири';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsCandidates = [
  path.resolve(__dirname, '..', '..', '..', '.cursor', 'projects', 'c-Users-Melissa-tech-ru', 'assets'),
  path.resolve(__dirname, '..', '..', '..', '.grok', 'agent-host-daemon', 'projects', 'c-Users-Melissa-tech-ru', 'assets'),
];
const assetsRoot = assetsCandidates.find((p) => fs.existsSync(p));
if (!assetsRoot) throw new Error('Не найдена папка assets с фотографиями');

const SOURCE_NAMES = [
  'image-e0a7739c-48a9-4942-9914-f9ca922b8b4a.jpg',
  'image-09869b33-ce81-4d80-8e1e-7e0e20f7d4e8.jpg',
  'image-59e156b4-f728-4aad-9533-14d9e6a098fd.jpg',
  'image-61eb9256-cbee-4c61-9dea-6dcd20e857fd.jpg',
  'image-c3c1a5ce-5857-4871-96b7-0475e2320a9d.jpg',
  'image-94c761fc-d6c8-47f4-a152-0f2a4863fc65.jpg',
  'image-5c6785da-3d9d-4589-af59-c52fff78a54c.png',
  'image-5ec6e731-6ecd-4498-912a-a50456c20199.jpg',
  'image-e4d447b5-cbd4-460b-808e-01cead0735be.jpg',
  'image-5a74897e-9658-4a28-9485-9bb7d7df1307.jpg',
  'image-440c7061-01bd-470f-b690-839dbe3b2e6f.jpg',
  'image-c45e000d-77d9-47cd-8314-b79b517cbf47.jpg',
];
const SOURCES = SOURCE_NAMES.map((f) => path.join(assetsRoot, f));
for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  territory: 'Территория вокруг дома',
  rooms: 'Комнаты внутри дома',
  banya: 'Баня',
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

copyAlbumRange(1, 4, F.territory);
copyAlbumRange(5, 5, F.rooms);
copyAlbumRange(10, 2, F.banya);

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
const phoneTel = cfg.nav?.phoneTel ?? '+79132922452';
const phoneDisp = cfg.nav?.phoneDisplay ?? '+7 (913) 292-24-52';

cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = {
  ...cfg.hero,
  imageAlt: `${altBase}, пгт Шерегеш, Рябиновая улица, 130`,
};

const albumDefs = [
  ['territory', F.territory],
  ['rooms', F.rooms],
  ['banya', F.banya],
];

cfg.albums = albumDefs.map(([id, folder]) => ({
  id,
  manifestKey: folder,
  label: folder,
  folder: `photoHouse/${folder}`,
  files: pathsFromFolder(folder),
}));

const carouselLabels = {
  territory: 'Территория',
  rooms: 'Комнаты',
  banya: 'Баня',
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
    file: 'territoriya.html',
    id: 'territory',
    title: 'Территория вокруг дома',
    kicker: 'Участок',
    lead: 'Дома, бассейн и зона отдыха на Рябиновой, 130.',
    folder: F.territory,
  },
  {
    file: 'komnaty.html',
    id: 'rooms',
    title: 'Комнаты внутри дома',
    kicker: 'Интерьер',
    lead: 'Спальни, гостиная и кухня в деревянном доме.',
    folder: F.rooms,
  },
  { file: 'banya.html', id: 'banya', title: 'Баня', kicker: 'Баня', lead: 'Парная и обливное устройство.', folder: F.banya },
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
  {
    id: 'territory',
    href: 'territoriya.html',
    title: 'Территория',
    kicker: 'Вокруг',
    lead: 'Двор',
    folder: F.territory,
  },
  { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', folder: F.rooms },
  { id: 'banya', href: 'banya.html', title: 'Баня', kicker: 'Баня', lead: 'Парная', folder: F.banya },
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
    href: 'services/territoriya.html',
    carousel: 0,
    kicker: 'Территория',
    titleLine: 'Вокруг',
    stackBase: 'дома',
    stackScript: 'двор',
    text: 'пгт Шерегеш, Рябиновая, 130 — дома, бассейн и зона отдыха.',
    label: 'Территория',
  },
  {
    flip: ' album-row--flip',
    href: 'services/komnaty.html',
    carousel: 1,
    kicker: 'Комнаты',
    titleLine: 'Внутри',
    stackBase: 'дома',
    stackScript: 'уют',
    text: 'Спальни, гостиная и кухня — всё для проживания.',
    label: 'Комнаты',
  },
  {
    flip: '',
    href: 'services/banya.html',
    carousel: 2,
    kicker: 'Баня',
    titleLine: 'Баня',
    stackBase: 'и',
    stackScript: 'отдых',
    text: 'Парная и обливное устройство на участке.',
    label: 'Баня',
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
  '<p class="intro">Территория, интерьеры и баня — только ваши снимки «Снегири» в Шерегеше.</p>',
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
  <h1><span class="title-kino-line">Снегири</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">гостевые</span><span class="brand-stack__script">дома</span></span></h1>
  <p>Три альбома: территория, комнаты и баня.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<section class="section">\s*<div class="service-list">[\s\S]*?<\/section>/,
  `<section class="section">
  <div class="service-list">
    <a class="service-row" href="services/territoriya.html" id="album-01"><div class="idx">01</div><div><h3>Территория вокруг дома</h3><div class="service-desc"><p class="service-lead">Двор и бассейн.</p></div></div><div class="cost">${counts[0]} фото</div></a>
    <a class="service-row" href="services/komnaty.html" id="album-02"><div class="idx">02</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">${counts[1]} фото</div></a>
    <a class="service-row" href="services/banya.html" id="album-03"><div class="idx">03</div><div><h3>Баня</h3><div class="service-desc"><p class="service-lead">Парная.</p></div></div><div class="cost">${counts[2]} фото</div></a>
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
    <div class="photo big" style="background-image:url('photoHouse/${F.territory}/${firstInFolder(F.territory)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.rooms}/${firstInFolder(F.rooms)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.banya}/${firstInFolder(F.banya)}${v}')"></div>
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
console.log('OK', slug, { territory: counts[0], rooms: counts[1], banya: counts[2] });
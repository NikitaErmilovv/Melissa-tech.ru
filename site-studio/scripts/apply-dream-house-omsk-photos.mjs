import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'dream-house-omsk';
const dir = siteDir(slug);
const v = '?v=dream-house-omsk-photos-20261201';
const brandKino = 'DREAM HOUSE';
const altBase = 'Dream House';
const phoneTel = '+79131436423';
const phoneDisp = '+7 (913) 143-64-23';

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
  'image-03e5eb20-0294-4fc6-bd68-8546dbfd83bb.jpg',
  'image-59220601-e4f8-475b-97bb-ae5dc7f4d2e8.jpg',
  'image-730e9ed3-85fb-49cb-b611-c9a80ef697e9.jpg',
  'image-aadfbea9-08c8-43ad-8488-7d0280eaec5f.jpg',
  'image-25c3bd29-3830-400c-b5f7-047cd72a7981.jpg',
  'image-bddaa75e-838f-457e-a43c-1a6066f7e9c2.jpg',
  'image-82e05be2-0d8a-4169-83f5-d4373baf5570.jpg',
  'image-7c1f19fb-80b4-4f49-bc2a-97cb95ab9d51.jpg',
  'image-11892304-5e58-449b-97ab-3946940819ea.jpg',
  'image-071540e8-d1fa-426d-aa2d-53a0903c820d.jpg',
  'image-7dff173c-d595-46e4-8c6e-e6f83a27a661.jpg',
  'image-dd7e3cdb-235a-4329-87a1-390fc0e3c69c.jpg',
  'image-01a94041-6349-4991-8df7-2225f8e77fd6.jpg',
  'image-73deb25c-ff83-41ca-9038-94c093118829.jpg',
].map((f) => path.join(assetsRoot, f));

for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });

const F = {
  mangal: 'Мангальная зона',
  rooms: 'Комнаты внутри дома',
  banya: 'Баня',
  pool: 'Бассейн',
};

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

copyAlbum([1, 2], F.mangal);
copyAlbum([3, 4, 5, 6], F.rooms);
copyAlbum([7, 8, 9, 10], F.banya);
copyAlbum([11, 12, 13], F.pool);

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
cfg.brand = { ...cfg.brand, eyebrowCity: 'Омск' };
cfg.hero = {
  ...cfg.hero,
  imageAlt: `${altBase}, загородный дом, Омск`,
};
cfg.pricing = cfg.pricing || { dailyRub: null, dailyNote: 'стоимость и число гостей — уточняйте по телефону' };

cfg.albums = [
  {
    id: 'mangal',
    manifestKey: F.mangal,
    label: F.mangal,
    folder: `photoHouse/${F.mangal}`,
    files: paths(F.mangal, 2),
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
    files: paths(F.banya, 4),
  },
  {
    id: 'pool',
    manifestKey: F.pool,
    label: F.pool,
    folder: `photoHouse/${F.pool}`,
    files: paths(F.pool, 3),
  },
];

cfg.carousels = cfg.albums.map((a) => ({
  label: a.label === 'Комнаты' ? F.rooms : a.label,
  items: a.files.map((f) => img(f.path, f.alt)),
}));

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

const pages = [
  { file: 'mangal.html', id: 'mangal', title: 'Мангальная зона', kicker: 'Барбекю', lead: 'Беседка с мангалом и зоной для шашлыка.', folder: F.mangal, count: 2 },
  { file: 'komnaty.html', id: 'rooms', title: 'Комнаты внутри дома', kicker: 'Интерьер', lead: 'A-frame дом: гостиная, кухня, санузел и вид на участок.', folder: F.rooms, count: 4 },
  { file: 'banya.html', id: 'banya', title: 'Баня', kicker: 'Сауна', lead: 'Современная сауна с подсветкой и печью.', folder: F.banya, count: 4 },
  { file: 'basseyn.html', id: 'pool', title: 'Бассейн', kicker: 'Купание', lead: 'Открытый бассейн на участке. С 1 декабря горячий бассейн не работает — уточняйте при брони.', folder: F.pool, count: 3 },
];
for (const p of pages) {
  fs.writeFileSync(path.join(servicesDir, p.file), albumPage(p), 'utf8');
}

fs.writeFileSync(
  path.join(dir, 'album-more.js'),
  `(function () {
  var ALBUMS = [
    { id: 'mangal', href: 'mangal.html', title: 'Мангальная зона', kicker: 'Барбекю', lead: 'Мангал и беседка', preview: '../photoHouse/${F.mangal}/01.jpg${v}' },
    { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Интерьер', lead: 'Внутри дома', preview: '../photoHouse/${F.rooms}/01.jpg${v}' },
    { id: 'banya', href: 'banya.html', title: 'Баня', kicker: 'Сауна', lead: 'Парная', preview: '../photoHouse/${F.banya}/01.jpg${v}' },
    { id: 'pool', href: 'basseyn.html', title: 'Бассейн', kicker: 'Купание', lead: 'Бассейн', preview: '../photoHouse/${F.pool}/01.jpg${v}' },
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

const carouselJson = (items) =>
  JSON.stringify(items.map((it) => ({ image: it.image, alt: it.alt })));

const blocks = [
  {
    flip: '',
    label: F.mangal,
    href: 'services/mangal.html',
    carousel: 0,
    kicker: 'Мангал',
    titleLine: 'Мангальная',
    stackBase: 'зона',
    stackScript: 'отдыха',
    text: 'Беседка с мангалом, качелями и местом для компании.',
  },
  {
    flip: ' album-row--flip',
    label: F.rooms,
    href: 'services/komnaty.html',
    carousel: 1,
    kicker: 'Комнаты',
    titleLine: 'Внутри',
    stackBase: 'дома',
    stackScript: 'интерьер',
    text: 'Светлый A-frame: гостиная, кухня и современная отделка.',
  },
  {
    flip: '',
    label: F.banya,
    href: 'services/banya.html',
    carousel: 2,
    kicker: 'Баня',
    titleLine: 'Сауна',
    stackBase: 'и',
    stackScript: 'парная',
    text: 'Сауна с каменкой, световыми акцентами и зоной отдыха.',
  },
  {
    flip: ' album-row--flip',
    label: F.pool,
    href: 'services/basseyn.html',
    carousel: 3,
    kicker: 'Бассейн',
    titleLine: 'Бассейн',
    stackBase: 'на',
    stackScript: 'участке',
    text: 'Открытый бассейн; с 1 декабря горячий бассейн не работает.',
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
index = index.replace(/<title>[^<]+<\/title>/, `<title>${altBase} — гостевой дом, Омск</title>`);
index = index.replace(
  /<link rel="preload" as="image" href="[^"]+" fetchpriority="high">/,
  `<link rel="preload" as="image" href="photoHouse/hero-cover.jpg${v}" fetchpriority="high">`,
);
index = index.replace(/<div class="eyebrow hero-eyebrow-city">[^<]*<\/div>/, '<div class="eyebrow hero-eyebrow-city">Омск</div>');
index = index.replace(/<a href="#house-albums">Дом<\/a>/g, '<a href="#house-albums">Фото</a>');
index = index.replace(
  /<div class="heroimg">[\s\S]*?<\/div>/,
  `<div class="heroimg"><img class="heroimg-photo" src="photoHouse/hero-cover.jpg${v}" alt="${cfg.hero.imageAlt}" width="1440" height="1920" fetchpriority="high" decoding="async"></div>`,
);
index = index.replace(
  /<p class="intro">[^<]*<\/p>/,
  '<p class="intro">Мангальная зона, интерьер, сауна и бассейн — Dream House в Омске.</p>',
);
index = index.replace(
  /<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/,
  `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`,
);
index = index.replace(/Гостевой дом · д\. Омск · СНТ Строитель, Солнечная ул\., 14/g, `Dream House · ${cfg.contacts?.addressLine || 'Омск'}`);
fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

let servicesHtml = fs.readFileSync(path.join(dir, 'services.html'), 'utf8');
servicesHtml = servicesHtml.replace(/<title>[^<]+<\/title>/, `<title>Альбомы — ${altBase}</title>`);
servicesHtml = servicesHtml.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
servicesHtml = servicesHtml.replace(/tel:\+79834[^"]+"[^>]*>[^<]+/g, `tel:${phoneTel}">${phoneDisp}`);
servicesHtml = servicesHtml.replace(
  /<section class="subpage-hero">[\s\S]*?<\/section>/,
  `<section class="subpage-hero">
  <div class="kicker">01 /  Альбомы</div>
  <h1><span class="title-kino-line">Dream House</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">Омск</span><span class="brand-stack__script">загородный дом</span></span></h1>
  <p>Мангальная зона, комнаты, баня и бассейн.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<div class="service-list">[\s\S]*?<\/div>/,
  `<div class="service-list">
    <a class="service-row" href="services/mangal.html" id="album-01"><div class="idx">01</div><div><h3>Мангальная зона</h3><div class="service-desc"><p class="service-lead">Беседка и мангал.</p></div></div><div class="cost">2 фото</div></a>
    <a class="service-row" href="services/komnaty.html" id="album-02"><div class="idx">02</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер A-frame.</p></div></div><div class="cost">4 фото</div></a>
    <a class="service-row" href="services/banya.html" id="album-03"><div class="idx">03</div><div><h3>Баня</h3><div class="service-desc"><p class="service-lead">Сауна.</p></div></div><div class="cost">4 фото</div></a>
    <a class="service-row" href="services/basseyn.html" id="album-04"><div class="idx">04</div><div><h3>Бассейн</h3><div class="service-desc"><p class="service-lead">Бассейн на участке.</p></div></div><div class="cost">3 фото</div></a>
  </div>`,
);
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

for (const sub of ['contact.html', 'about.html']) {
  const p = path.join(dir, sub);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  html = html.replace(/<div class="eyebrow hero-eyebrow-city">[^<]*<\/div>/g, '<div class="eyebrow hero-eyebrow-city">Омск</div>');
  html = html.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
  html = html.replace(/tel:\+79834[^"]+"[^>]*>[^<]+/g, `tel:${phoneTel}">${phoneDisp}`);
  html = html.replace(/Гостевой дом · д\. Омск · СНТ Строитель, Солнечная ул\., 14/g, `Dream House · ${cfg.contacts?.addressLine || 'Омск'}`);
  fs.writeFileSync(p, html, 'utf8');
}

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
console.log('OK', slug, 'photos applied');
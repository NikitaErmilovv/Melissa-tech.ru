import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'siyay-dusha-omsk';
const dir = siteDir(slug);
const v = '?v=siyay-dusha-photos-20261201';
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
  'image-df7d8162-6871-4946-9a63-94442a03aede.jpg',
  'image-baf81aa2-3327-4fb1-8daa-b480109e9c56.jpg',
  'image-fe68db3a-650c-4992-8a82-f99e4588fb73.jpg',
  'image-6e5bfaa9-3131-46bc-a72f-e4f0c64029a1.jpg',
  'image-5b413fa2-cd52-4308-9c7c-53581ec20c5c.jpg',
  'image-c8711be9-69a2-4ee7-aa41-cbf3f85abf0b.jpg',
  'image-dab0177f-d9f5-40c0-b86e-a8523ac773a7.jpg',
  'image-ac14d259-4d77-422b-ac54-16608efba679.jpg',
  'image-68ed30f7-1b5d-4678-83db-5ec2d19077ec.jpg',
  'image-bcac73f8-e070-4053-aec8-abbdbc70ca14.jpg',
  'image-df4b021d-d1df-46e9-944a-f1e8766cc9fa.jpg',
  'image-ef6cd9df-a9f8-48b4-8d94-a31f61dc9b46.jpg',
  'image-0cb3f1a8-9b05-4af1-bd39-94f3e84d20ba.jpg',
  'image-904aa056-36b8-4b48-a1a6-61ac0a4f6bc8.jpg',
  'image-905e9c53-b73c-4532-91b8-c1d70db9731b.jpg',
].map((f) => path.join(assetsRoot, f));

for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });

const folders = {
  banya: path.join(photoRoot, 'Баня'),
  chan: path.join(photoRoot, 'Чан'),
  banket: path.join(photoRoot, 'Банкетный зал и комнаты'),
};
for (const f of Object.values(folders)) fs.mkdirSync(f, { recursive: true });

function copyTo(src, dest) {
  fs.copyFileSync(src, dest);
}

copyTo(SOURCES[0], path.join(photoRoot, 'hero-cover.jpg'));

const banyaOrder = [1, 6, 2, 3, 4, 5];
banyaOrder.forEach((srcIdx, i) => {
  copyTo(SOURCES[srcIdx], path.join(folders.banya, `${String(i + 1).padStart(2, '0')}.jpg`));
});
[7, 8, 9, 10].forEach((srcIdx, i) => {
  copyTo(SOURCES[srcIdx], path.join(folders.chan, `${String(i + 1).padStart(2, '0')}.jpg`));
});
[11, 12, 13, 14].forEach((srcIdx, i) => {
  copyTo(SOURCES[srcIdx], path.join(folders.banket, `${String(i + 1).padStart(2, '0')}.jpg`));
});

const altBase = 'Сияй Душа';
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
cfg.pricing = cfg.pricing || { dailyRub: null, dailyNote: 'стоимость и число гостей — уточняйте по телефону' };

cfg.albums = [
  {
    id: 'banya',
    manifestKey: 'Баня',
    label: 'Баня',
    folder: 'photoHouse/Баня',
    files: paths('Баня', 6),
  },
  {
    id: 'chan',
    manifestKey: 'Чан',
    label: 'Чан',
    folder: 'photoHouse/Чан',
    files: paths('Чан', 4),
  },
  {
    id: 'banket',
    manifestKey: 'Банкетный зал и комнаты',
    label: 'Банкетный зал и комнаты',
    folder: 'photoHouse/Банкетный зал и комнаты',
    files: paths('Банкетный зал и комнаты', 4),
  },
];

cfg.carousels = [
  { label: 'Баня', items: cfg.albums[0].files.map((f) => img(f.path, f.alt)) },
  { label: 'Чан', items: cfg.albums[1].files.map((f) => img(f.path, f.alt)) },
  { label: 'Банкетный зал и комнаты', items: cfg.albums[2].files.map((f) => img(f.path, f.alt)) },
];

cfg.hero = cfg.hero || {};
cfg.hero.imageAlt = `${altBase}, Омск, 13-я Рабочая`;

const servicesDir = path.join(dir, 'services');
for (const old of ['dom.html', 'komnaty.html', 'kupel-sauna.html', 'territoriya.html']) {
  const p = path.join(servicesDir, old);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

function albumPage({ id, title, kicker, scriptBase, lead, folder, count, flip }) {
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
  <div class="logo"><a href="../index.html"><span class="brand-stack brand-stack--compact brand-stack--org-name"><span class="brand-stack__base">СИЯЙ ДУША</span></span></a></div>
  <div class="links"><a href="../index.html#house-albums">Фото</a><a href="../index.html#booking">Бронь</a><a href="../index.html#reviews">Отзывы</a><a href="../index.html#contacts">Контакты</a></div>
  <div class="nav-actions">
    <a class="phone" href="tel:+79503316610">+7 (950) 331-66-10</a>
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
  path.join(servicesDir, 'banya.html'),
  albumPage({
    id: 'banya',
    title: 'Баня',
    kicker: 'Парная',
    lead: 'Русская баня на дровах, веники и зона отдыха после парилки.',
    folder: 'Баня',
    count: 6,
  }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'chan.html'),
  albumPage({
    id: 'chan',
    title: 'Чан',
    kicker: 'На дровах',
    lead: 'Уличный чан с подогревом — отдых после бани и для компании.',
    folder: 'Чан',
    count: 4,
  }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'banket-zal.html'),
  albumPage({
    id: 'banket',
    title: 'Банкетный зал и комнаты',
    kicker: 'Праздники',
    lead: 'Банкетный зал для свадеб и торжеств, ночлег после мероприятия.',
    folder: 'Банкетный зал и комнаты',
    count: 4,
  }),
  'utf8',
);

fs.writeFileSync(
  path.join(dir, 'album-more.js'),
  `(function () {
  var ALBUMS = [
    { id: 'banya', href: 'banya.html', title: 'Баня', kicker: 'Парная', lead: 'Баня на дровах', preview: '../photoHouse/Баня/01.jpg${v}' },
    { id: 'chan', href: 'chan.html', title: 'Чан', kicker: 'На дровах', lead: 'Горячий чан', preview: '../photoHouse/Чан/01.jpg${v}' },
    { id: 'banket', href: 'banket-zal.html', title: 'Банкетный зал', kicker: 'Торжества', lead: 'Зал и комнаты', preview: '../photoHouse/Банкетный зал и комнаты/01.jpg${v}' },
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
  JSON.stringify(items.map((it) => ({ image: it.image, alt: it.alt.replace(` — ${altBase}`, '') + ` — ${altBase}` })));

const albumBlocks = `
    <article class="album-row">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="right" data-autoplay="false" data-label="Баня" data-href="services/banya.html">
        <script type="application/json" class="depth-carousel__items">${carouselJson(cfg.carousels[0].items)}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">Баня</div>
        <h3 class="album-title"><span class="title-kino-line">Баня</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">на</span><span class="brand-stack__script">дровах</span></span></h3>
        <p>Русская баня, веники и парилка — основа отдыха в «Сияй Душа».</p>
        <div class="actions"><a class="button" href="services/banya.html">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>
    <article class="album-row album-row--flip">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="left" data-autoplay="false" data-label="Чан" data-href="services/chan.html">
        <script type="application/json" class="depth-carousel__items">${carouselJson(cfg.carousels[1].items)}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">Чан</div>
        <h3 class="album-title"><span class="title-kino-line">Чан</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">горячий</span><span class="brand-stack__script">отдых</span></span></h3>
        <p>Уличный чан с подогревом — после бани и для вечерних посиделок.</p>
        <div class="actions"><a class="button" href="services/chan.html">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>
    <article class="album-row">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="right" data-autoplay="false" data-label="Банкетный зал и комнаты" data-href="services/banket-zal.html">
        <script type="application/json" class="depth-carousel__items">${carouselJson(cfg.carousels[2].items)}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">Банкет</div>
        <h3 class="album-title"><span class="title-kino-line">Банкетный</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">зал</span><span class="brand-stack__script">и комнаты</span></span></h3>
        <p>Свадьбы и крупные компании: зал, сервировка и комнаты для гостей.</p>
        <div class="actions"><a class="button" href="services/banket-zal.html">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>`;

let index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
index = index.replace(/<title>[^<]+<\/title>/, '<title>Сияй Душа — гостевой дом, Омск</title>');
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
  '<p class="intro">Баня, чан и банкетный зал — фото площадки «Сияй Душа» в Омске.</p>',
);
index = index.replace(/<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/, `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`);

fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

let servicesHtml = fs.readFileSync(path.join(dir, 'services.html'), 'utf8');
servicesHtml = servicesHtml.replace(/<title>[^<]+<\/title>/, `<title>Альбомы — ${altBase}</title>`);
servicesHtml = servicesHtml.replace(/Дом/g, 'Фото');
servicesHtml = servicesHtml.replace(
  /<section class="subpage-hero">[\s\S]*?<\/section>/,
  `<section class="subpage-hero">
  <div class="kicker">01 /  Альбомы</div>
  <h1><span class="title-kino-line">Сияй Душа</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">Омск</span><span class="brand-stack__script">баня и чан</span></span></h1>
  <p>Альбомы: баня, чан и банкетный зал с комнатами.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<div class="service-list">[\s\S]*?<\/div>/,
  `<div class="service-list">
    <a class="service-row" href="services/banya.html" id="album-01"><div class="idx">01</div><div><h3>Баня</h3><div class="service-desc"><p class="service-lead">Русская баня на дровах.</p></div></div><div class="cost">6 фото</div></a>
    <a class="service-row" href="services/chan.html" id="album-02"><div class="idx">02</div><div><h3>Чан</h3><div class="service-desc"><p class="service-lead">Горячий чан на дровах.</p></div></div><div class="cost">4 фото</div></a>
    <a class="service-row" href="services/banket-zal.html" id="album-03"><div class="idx">03</div><div><h3>Банкетный зал и комнаты</h3><div class="service-desc"><p class="service-lead">Торжества и ночлег.</p></div></div><div class="cost">4 фото</div></a>
  </div>`,
);
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
console.log('OK', slug, 'photos applied');
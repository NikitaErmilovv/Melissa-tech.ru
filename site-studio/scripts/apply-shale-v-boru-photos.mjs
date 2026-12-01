import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'shale-v-boru-omsk';
const dir = siteDir(slug);
const v = '?v=shale-v-boru-photos-20261201';
const brandKino = 'ШАЛЕ В БОРУ';
const altBase = 'Шале в бору';
const phoneTel = '+79136001730';
const phoneDisp = '+7 (913) 600-17-30';

const ACCENT = '#6b9585';
const ACCENT_RGB = '107,149,133';
const ACCENT_HOVER = '#7da896';
const ACCENT_DEEP = '#557a6b';
const ACCENT_SVG = '%236b9585';

function horsePriceInner(compact) {
  const notesCls = compact ? 'shale-price-notes shale-price-notes--compact' : 'shale-price-notes';
  return `    <p class="shale-horse-price-lead">Конная прогулка — отдых в сосновом бору и знакомство с лошадьми для гостей «Шале в бору».</p>
    <dl class="shale-price-table">
      <div class="shale-price-row"><dt>Прогулка, 1 гость</dt><dd>3&nbsp;500&nbsp;₽&nbsp;/&nbsp;час</dd></div>
      <div class="shale-price-row"><dt>Прогулка, 2 гостя</dt><dd>4&nbsp;500&nbsp;₽&nbsp;/&nbsp;час</dd></div>
      <div class="shale-price-row"><dt>Прогулка, 3 гостя</dt><dd>5&nbsp;500&nbsp;₽&nbsp;/&nbsp;час</dd></div>
      <div class="shale-price-row"><dt>Фотограф на прогулке</dt><dd>2&nbsp;000&nbsp;₽</dd></div>
      <div class="shale-price-row"><dt>Лошадь для фотосессии</dt><dd>3&nbsp;000&nbsp;₽&nbsp;/&nbsp;час</dd></div>
      <div class="shale-price-row"><dt>Фотограф (фотосессия)</dt><dd>4&nbsp;000&nbsp;₽&nbsp;/&nbsp;час</dd></div>
    </dl>
    <ul class="${notesCls}">
      <li>Только по предварительной записи и предоплате.</li>
      <li>Только шаговая прогулка: ведёте лошадь сами, рядом инструктор.</li>
      <li>Допустимый вес гостя — до 80&nbsp;кг.</li>
    </ul>`;
}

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
  'image-c9bb7df3-affb-4d8e-987d-3975fe2b4ec8.jpg',
  'image-7b7bf5df-a8ac-42a4-adfa-b047273bae9e.jpg',
  'image-89eb6a11-1adc-4628-bfe1-0a59eac02062.jpg',
  'image-b4124ccd-13ba-47e2-9244-106299e88e05.jpg',
  'image-d0e32278-ea9e-43b2-8b6d-a0b8d6526b78.png',
  'image-8bc651c8-f051-4a35-a963-9f51020d9604.jpg',
  'image-de411d61-e0e6-446b-a75d-a82cd4c4e748.jpg',
  'image-1634f96d-d9ba-47db-b162-ec3ef5efadd1.jpg',
  'image-4e90a929-3fed-4aa4-bcaf-2ccd2acd4994.jpg',
  'image-cd71ef24-834c-40b6-89fa-55124f511343.jpg',
  'image-36c8978d-e5bf-4d3c-9cda-c922b4b460ac.jpg',
].map((f) => path.join(assetsRoot, f));

for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  horses: 'Конные прогулки',
  grounds: 'Домики и территория вокруг',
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

copyTo(SOURCES[1], path.join(photoRoot, F.horses, '01.jpg'));
copyTo(SOURCES[2], path.join(photoRoot, F.horses, '02.jpg'));
copyTo(SOURCES[3], path.join(photoRoot, F.horses, '03.jpg'));
copyTo(SOURCES[4], path.join(photoRoot, F.horses, 'prais.png'));

[5, 6, 7, 8, 9, 10].forEach((idx, i) => {
  copyTo(SOURCES[idx], path.join(photoRoot, F.grounds, `${String(i + 1).padStart(2, '0')}.jpg`));
});

function img(rel, alt) {
  return { image: `${rel}${v}`, alt };
}

const horseFiles = ['01.jpg', '02.jpg', '03.jpg'].map((name) => ({
  path: `photoHouse/${F.horses}/${name}`,
  alt: `Конные прогулки — ${altBase}`,
}));
const groundFiles = Array.from({ length: 6 }, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return { path: `photoHouse/${F.grounds}/${num}.jpg`, alt: `${F.grounds} — ${altBase}` };
});

const cfg = JSON.parse(fs.readFileSync(siteConfigPath(slug), 'utf8'));
cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = { ...cfg.hero, imageAlt: `${altBase}, дп. Чернолучинский` };

cfg.albums = [
  {
    id: 'horses',
    manifestKey: F.horses,
    label: 'Конные прогулки для наших гостей',
    folder: `photoHouse/${F.horses}`,
    files: horseFiles,
  },
  {
    id: 'grounds',
    manifestKey: F.grounds,
    label: F.grounds,
    folder: `photoHouse/${F.grounds}`,
    files: groundFiles,
  },
];

cfg.carousels = [
  { label: 'Конные прогулки для наших гостей', items: horseFiles.map((f) => img(f.path, f.alt)) },
  { label: F.grounds, items: groundFiles.map((f) => img(f.path, f.alt)) },
];

const servicesDir = path.join(dir, 'services');
if (fs.existsSync(servicesDir)) {
  for (const name of fs.readdirSync(servicesDir)) {
    if (name.endsWith('.html')) fs.unlinkSync(path.join(servicesDir, name));
  }
}

function albumPage({ id, title, kicker, lead, folder, names, extraHtml = '' }) {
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
<link rel="stylesheet" href="../styles.css?v=shale-boru-accent">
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
${extraHtml}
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

const priceSection = `
<section class="section section--shale-price">
  <div class="shale-price-wrap">
${horsePriceInner(false)}
  </div>
</section>`;

fs.writeFileSync(
  path.join(servicesDir, 'konnye-progulki.html'),
  albumPage({
    id: 'horses',
    title: 'Конные прогулки для наших гостей',
    kicker: 'В бору',
    lead: 'Прогулки верхом и фотосессии с лошадьми в сосновом бору.',
    folder: F.horses,
    names: ['01.jpg', '02.jpg', '03.jpg'],
    extraHtml: priceSection,
  }),
  'utf8',
);

fs.writeFileSync(
  path.join(servicesDir, 'domiki-i-territoriya.html'),
  albumPage({
    id: 'grounds',
    title: 'Домики и территория вокруг',
    kicker: 'Шале',
    lead: 'Фасад, терраса, интерьеры и вид с веранды.',
    folder: F.grounds,
    names: ['01.jpg', '02.jpg', '03.jpg', '04.jpg', '05.jpg', '06.jpg'],
  }),
  'utf8',
);

fs.writeFileSync(
  path.join(dir, 'album-more.js'),
  `(function () {
  var ALBUMS = [
    { id: 'horses', href: 'konnye-progulki.html', title: 'Конные прогулки', kicker: 'Лошади', lead: 'Цены и маршруты', preview: '../photoHouse/${F.horses}/01.jpg${v}' },
    { id: 'grounds', href: 'domiki-i-territoriya.html', title: 'Домики', kicker: 'Территория', lead: 'Шале и двор', preview: '../photoHouse/${F.grounds}/01.jpg${v}' },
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

const priceBlockHtml = `
        <div class="shale-price-inline">
${horsePriceInner(true)}
        </div>`;

const carouselJson = (items) => JSON.stringify(items.map((it) => ({ image: it.image, alt: it.alt })));

const albumBlocks = `
    <article class="album-row" id="album-horses">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="right" data-autoplay="false" data-label="Конные прогулки для наших гостей" data-href="services/konnye-progulki.html">
        <script type="application/json" class="depth-carousel__items">${carouselJson(cfg.carousels[0].items)}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">Конные прогулки</div>
        <h3 class="album-title"><span class="title-kino-line">Прогулки</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">для</span><span class="brand-stack__script">гостей</span></span></h3>
        <p>Верхом по сосновому бору: доверие к лошадям и свежий воздух.</p>
        ${priceBlockHtml}
        <div class="actions"><a class="button" href="services/konnye-progulki.html">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>
    <article class="album-row album-row--flip">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="left" data-autoplay="false" data-label="Домики и территория вокруг" data-href="services/domiki-i-territoriya.html">
        <script type="application/json" class="depth-carousel__items">${carouselJson(cfg.carousels[1].items)}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">Шале</div>
        <h3 class="album-title"><span class="title-kino-line">Домики</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">и</span><span class="brand-stack__script">территория</span></span></h3>
        <p>Фахверковый дом, террасы, интерьеры и виды вокруг.</p>
        <div class="actions"><a class="button" href="services/domiki-i-territoriya.html">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>`;

let index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
index = index.replace(/<title>[^<]+<\/title>/, `<title>${altBase} — гостевой дом, Омская область</title>`);
index = index.replace(
  /<link rel="preload" as="image" href="[^"]+" fetchpriority="high">/,
  `<link rel="preload" as="image" href="photoHouse/hero-cover.jpg${v}" fetchpriority="high">`,
);
index = index.replace(
  /<link rel="stylesheet" href="styles\.css[^"]*">/,
  '<link rel="stylesheet" href="styles.css?v=shale-boru-accent">',
);
index = index.replace(/<a href="#house-albums">Дом<\/a>/g, '<a href="#house-albums">Фото</a>');
index = index.replace(
  /<div class="heroimg">[\s\S]*?<\/div>/,
  `<div class="heroimg"><img class="heroimg-photo" src="photoHouse/hero-cover.jpg${v}" alt="${cfg.hero.imageAlt}" width="1440" height="1920" fetchpriority="high" decoding="async"></div>`,
);
index = index.replace(
  /<p class="intro">[^<]*<\/p>/,
  '<p class="intro">Конные прогулки с ценами и домики в бору — «Шале в бору».</p>',
);
index = index.replace(
  /<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/,
  `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`,
);
fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

const shaleExtras = `
/* Шале в бору — конные прогулки, прайс текстом */
.shale-price-inline{margin-top:20px;display:grid;gap:14px;max-width:420px}
.shale-price-wrap{max-width:560px;margin:0 auto;display:grid;gap:18px}
.shale-horse-price-lead{margin:0;font-size:14px;line-height:1.5;opacity:.9}
.shale-price-table{margin:0;padding:0;display:grid;gap:0;border:1px solid rgba(${ACCENT_RGB},.34);border-radius:8px;overflow:hidden;background:rgba(${ACCENT_RGB},.06)}
.shale-price-row{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:10px 14px;font-size:13px;line-height:1.35;border-bottom:1px solid rgba(${ACCENT_RGB},.2)}
.shale-price-row:last-child{border-bottom:0}
.shale-price-row dt{margin:0;font-weight:400;opacity:.88}
.shale-price-row dd{margin:0;color:var(--accent);font-weight:600;white-space:nowrap}
.shale-price-notes{margin:0;padding-left:1.1em;font-size:13px;line-height:1.5;opacity:.88}
.shale-price-notes--compact{font-size:12px}
`;

let css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');
css = css.replaceAll('251,237,163', ACCENT_RGB);
css = css.replaceAll('%23fbeda3', ACCENT_SVG);
css = css.replaceAll('62,82,73', ACCENT_RGB);
css = css.replace(
  /:root\{[\s\S]*?--accent-rgb:[^;]+;[\s\S]*?\}/,
  `:root{
  --accent:${ACCENT};
  --accent-soft:rgba(${ACCENT_RGB},.42);
  --accent-hover:${ACCENT_HOVER};
  --accent-deep:${ACCENT_DEEP};
  --accent-ink:#f5f7f6;
  --accent-rgb:${ACCENT_RGB};
}`,
);
if (/\/\* Шале в бору —/.test(css)) {
  css = css.replace(/\n\/\* Шале в бору —[\s\S]*$/, `\n${shaleExtras}`);
} else if (!css.includes('.shale-price-table')) {
  css += `\n${shaleExtras}`;
}
fs.writeFileSync(path.join(dir, 'styles.css'), css, 'utf8');

let servicesHtml = fs.readFileSync(path.join(dir, 'services.html'), 'utf8');
servicesHtml = servicesHtml.replace(/<title>[^<]+<\/title>/, `<title>Альбомы — ${altBase}</title>`);
servicesHtml = servicesHtml.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
servicesHtml = servicesHtml.replace(/tel:\+79834[^"]+"[^>]*>[^<]+/g, `tel:${phoneTel}">${phoneDisp}`);
servicesHtml = servicesHtml.replace(
  /<section class="subpage-hero">[\s\S]*?<\/section>/,
  `<section class="subpage-hero">
  <div class="kicker">01 /  Альбомы</div>
  <h1><span class="title-kino-line">${altBase}</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">Чернолучинский</span><span class="brand-stack__script">конный отдых</span></span></h1>
  <p>Конные прогулки и домики на территории.</p>
</section>`,
);
servicesHtml = servicesHtml.replace(
  /<div class="service-list">[\s\S]*?<\/div>/,
  `<div class="service-list">
    <a class="service-row" href="services/konnye-progulki.html" id="album-01"><div class="idx">01</div><div><h3>Конные прогулки для наших гостей</h3><div class="service-desc"><p class="service-lead">Цены и фото с лошадьми.</p></div></div><div class="cost">от 3500 ₽</div></a>
    <a class="service-row" href="services/domiki-i-territoriya.html" id="album-02"><div class="idx">02</div><div><h3>Домики и территория вокруг</h3><div class="service-desc"><p class="service-lead">Шале и двор.</p></div></div><div class="cost">6 фото</div></a>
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
console.log('OK', slug, 'photos + accent', ACCENT);
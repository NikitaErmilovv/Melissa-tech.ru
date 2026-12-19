import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteConfigPath, siteDir, syncDraftToProd, prodDir } from '../lib/repo.mjs';

const slug = 'osobaya-atmosfera';
const dir = siteDir(slug);
const v = '?v=osobaya-atmosfera-photos-20261220';
const brandKino = 'ОСОБАЯ АТМО';
const altBase = 'Особая АтмоSfera';
const phoneTel = '+79539122494';
const phoneDisp = '+7 (953) 912-24-94';
const eyebrow = 'Томск';

const assetsRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  '..',
  '.grok',
  'agent-host-daemon',
  'projects',
  'C-Users',
  'assets',
);

const BY_PHOTO = {
  1: 'image-8007c3a1-a441-447a-b19a-6f8b5a3e3fe3.jpg',
  2: 'image-b7749f57-3d9e-49ef-ad30-e380857c74f2.jpg',
  3: 'image-b4637ea7-6d0c-4fd3-ab48-ddba19a5740a.jpg',
  4: 'image-dd474565-bed3-4fe4-82e0-fb0710004e9f.jpg',
  5: 'image-a4a7e09b-b892-47f4-b92f-844581225570.jpg',
  6: 'image-dd2ace01-5969-4fcb-a188-1df4fa0dee7b.jpg',
  7: 'image-1bd4489f-a3e6-4a6c-a1ce-bd07ce1cb7cb.jpg',
  8: 'image-39f51ffc-1068-4781-b9a9-19ceb5786138.jpg',
  9: 'image-023f605b-1385-4c23-a0b4-d83c0cd16bdf.jpg',
  10: 'image-04499274-4c2b-408b-9d60-516b0fa15521.jpg',
  11: 'image-cf1bf4cc-7c1a-49e5-9780-148b660f7664.jpg',
};

function src(n) {
  const p = path.join(assetsRoot, BY_PHOTO[n]);
  if (!fs.existsSync(p)) throw new Error(`Нет фото ${n}: ${p}`);
  return p;
}

const F = {
  dom: 'Дом',
  rooms: 'Комнаты внутри дома',
  territory: 'Территория и мангальная зона',
};

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });
for (const folder of Object.values(F)) fs.mkdirSync(path.join(photoRoot, folder), { recursive: true });

function copyAlbum(numbers, folder) {
  numbers.forEach((n, i) => {
    fs.copyFileSync(src(n), path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}.jpg`));
  });
}

fs.copyFileSync(src(1), path.join(photoRoot, 'hero-cover.jpg'));
copyAlbum([2, 3], F.dom);
copyAlbum([4, 5, 6, 7, 8], F.rooms);
copyAlbum([9, 10, 11], F.territory);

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
cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = {
  ...cfg.hero,
  imageAlt: `${altBase}, Томск, Бригада 10, 192`,
};

cfg.albums = [
  ['dom', F.dom],
  ['rooms', F.rooms],
  ['territory', F.territory],
].map(([id, folder]) => ({
  id,
  manifestKey: folder,
  label: folder,
  folder: `photoHouse/${folder}`,
  files: pathsFromFolder(folder),
}));

cfg.carousels = cfg.albums.map((a) => ({ label: a.label, items: a.files.map((f) => img(f.path, f.alt)) }));

const servicesDir = path.join(dir, 'services');
fs.mkdirSync(servicesDir, { recursive: true });
for (const name of fs.readdirSync(servicesDir)) {
  if (name.endsWith('.html')) fs.unlinkSync(path.join(servicesDir, name));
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
  <div class="nav-actions"><a class="phone" href="tel:${phoneTel}">${phoneDisp}</a>
    <button class="nav-burger" type="button" aria-label="Открыть меню" aria-expanded="false"><span class="nav-burger-line"></span><span class="nav-burger-line"></span><span class="nav-burger-line"></span></button>
  </div>
  <div class="nav-mobile-menu"><a href="../index.html#house-albums">Фото</a><a href="../index.html#booking">Бронь</a><a href="../index.html#reviews">Отзывы</a><a href="../index.html#contacts">Контакты</a></div>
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

fs.writeFileSync(
  path.join(servicesDir, 'dom.html'),
  albumPage({ id: 'dom', title: 'Дом', kicker: 'Купол', lead: 'Геокупол на деревянной террасе.', folder: F.dom }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'komnaty.html'),
  albumPage({
    id: 'rooms',
    title: 'Внутри дома',
    kicker: 'Интерьер',
    lead: 'Обеденная зона и отдых внутри купола.',
    folder: F.rooms,
  }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'territoriya.html'),
  albumPage({
    id: 'territory',
    title: 'Территория и мангальная зона',
    kicker: 'Мангал',
    lead: 'Барбекю, мангал и зона готовки на улице.',
    folder: F.territory,
  }),
  'utf8',
);

function firstInFolder(folder) {
  return fs
    .readdirSync(path.join(photoRoot, folder))
    .filter((n) => /\.(jpg|jpeg|png)$/i.test(n))
    .sort()[0];
}

const albumMeta = [
  { id: 'dom', href: 'dom.html', title: 'Дом', kicker: 'Купол', lead: 'Снаружи', folder: F.dom },
  { id: 'rooms', href: 'komnaty.html', title: 'Внутри', kicker: 'Интерьер', lead: 'В доме', folder: F.rooms },
  { id: 'territory', href: 'territoriya.html', title: 'Мангал', kicker: 'Территория', lead: 'На участке', folder: F.territory },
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
    titleLine: 'Геокупол',
    stackBase: 'на',
    stackScript: 'террасе',
    text: 'Белый купол на деревянном настиле.',
    label: F.dom,
  },
  {
    flip: ' album-row--flip',
    href: 'services/komnaty.html',
    carousel: 1,
    kicker: 'Внутри',
    titleLine: 'Интерьер',
    stackBase: 'купола',
    stackScript: 'уют',
    text: 'Стол, лавки и освещение внутри.',
    label: F.rooms,
  },
  {
    flip: '',
    href: 'services/territoriya.html',
    carousel: 2,
    kicker: 'Мангал',
    titleLine: 'Территория',
    stackBase: 'и',
    stackScript: 'барбекю',
    text: 'Мангальная зона и готовка на огне.',
    label: F.territory,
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
  '<p class="intro">Купол, интерьер и мангальная зона — «Особая АтмоSfera».</p>',
);
index = index.replace(
  /<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/,
  `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`,
);
fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

const servicesList = cfg.albums
  .map((a, i) => {
    const href = a.id === 'dom' ? 'dom.html' : a.id === 'rooms' ? 'komnaty.html' : 'territoriya.html';
    const lead =
      a.id === 'dom' ? 'Геокупол снаружи.' : a.id === 'rooms' ? 'Интерьер купола.' : 'Мангал и барбекю.';
    return `    <a class="service-row" href="services/${href}" id="album-0${i + 1}"><div class="idx">0${i + 1}</div><div><h3>${a.label}</h3><div class="service-desc"><p class="service-lead">${lead}</p></div></div><div class="cost">${a.files.length} фото</div></a>`;
  })
  .join('\n');

const servicesHtml = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preload" href="fonts/Kino1909.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/GreatVibes-Regular.woff2" as="font" type="font/woff2" crossorigin>
<meta name="robots" content="noindex, nofollow">
<title>Альбомы — ${altBase}</title>
<link rel="stylesheet" href="styles.css?v=163">
</head>
<body class="page-sub">
<nav class="site-nav">
  <div class="logo"><a href="index.html"><span class="brand-stack brand-stack--compact brand-stack--org-name"><span class="brand-stack__base">${brandKino}</span></span></a></div>
  <div class="links"><a href="index.html#house-albums">Фото</a><a href="index.html#booking">Бронь</a><a href="index.html#reviews">Отзывы</a><a href="index.html#contacts">Контакты</a></div>
  <div class="nav-actions"><a class="phone" href="tel:${phoneTel}">${phoneDisp}</a>
    <button class="nav-burger" type="button" aria-label="Открыть меню" aria-expanded="false"><span class="nav-burger-line"></span><span class="nav-burger-line"></span><span class="nav-burger-line"></span></button>
  </div>
  <div class="nav-mobile-menu"><a href="index.html#house-albums">Фото</a><a href="index.html#booking">Бронь</a><a href="index.html#reviews">Отзывы</a><a href="index.html#contacts">Контакты</a></div>
</nav>
<section class="subpage-hero">
  <div class="kicker">01 /  Альбомы</div>
  <h1><span class="title-kino-line">${altBase}</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">${eyebrow}</span><span class="brand-stack__script">${eyebrow}</span></span></h1>
  <p>Дом, интерьер, мангальная зона.</p>
</section>
<section class="section"><div class="service-list">
${servicesList}
  </div></section>
<script src="nav.js?v=2"></script>
</body></html>`;
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

for (const sub of ['contact.html', 'about.html']) {
  const p = path.join(dir, sub);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  if (sub === 'about.html') {
    html = html.replace(
      /<div class="photo-strip">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*(?=<\/section>)/,
      `<div class="photo-strip">
    <div class="photo big" style="background-image:url('photoHouse/${F.dom}/${firstInFolder(F.dom)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.rooms}/${firstInFolder(F.rooms)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.territory}/${firstInFolder(F.territory)}${v}')"></div>
  </div>`,
    );
  }
  fs.writeFileSync(p, html, 'utf8');
}

cfg.sync = cfg.sync || { lastPairs: [], snapshot: {} };
cfg.sync.lastPairs.push(['?v=osobaya-atmosfera-photos-20261219', v]);

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
syncDraftToProd(slug);
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
fs.writeFileSync(
  path.join(prodDir(slug), 'deploy-version.txt'),
  `site=${slug}\nprod=https://melissa-tech.ru/${slug}/\ndeploy-trigger=${slug}-photos-${stamp}\n`,
  'utf8',
);

console.log('OK', slug, counts);
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const slug = 'kedrovyy-les-nv';
const dir = siteDir(slug);
const v = '?v=kedrovyy-les-photos-20261201';
const brandKino = 'КЕДРОВЫЙ ЛЕС';
const altBase = 'Кедровый лес';
const phoneTel = '+79195342087';
const phoneDisp = '+7 (919) 534-20-87';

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
  'image-d7d95ba2-b6f5-4ca8-b4ba-e607885e1553.jpg',
  'image-ef569791-8b82-47fe-98d4-8c614effcd7b.jpg',
  'image-b61b5246-5d30-4dce-9e7a-3dc85256205b.jpg',
  'image-9d4d60a9-e1ee-493d-929b-321ea641da7c.jpg',
  'image-f4cb7efd-dde8-4d48-9221-355a1ddd8a11.jpg',
  'image-e2b5b23f-37cf-4bc9-bb82-74e656f6c08c.jpg',
  'image-c08ec3dd-42e4-46e7-8cc8-10d33911e974.jpg',
  'image-2c26fd1a-989f-4d29-ba8a-a430771c5438.jpg',
  'image-1c7f1440-4e81-407d-ac2c-b66bf3c519d1.jpg',
  'image-a751da3e-8028-4b48-844d-27b69bc479ca.jpg',
].map((f) => path.join(assetsRoot, f));

for (const s of SOURCES) {
  if (!fs.existsSync(s)) throw new Error(`Нет файла: ${s}`);
}

const F = {
  rooms: 'Комнаты внутри дома',
  territory: 'Территория вокруг дома',
  chan: 'Чан для наших гостей',
};

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });
for (const folder of Object.values(F)) fs.mkdirSync(path.join(photoRoot, folder), { recursive: true });

function copyTo(src, dest) {
  fs.copyFileSync(src, dest);
}
copyTo(SOURCES[0], path.join(photoRoot, 'hero-cover.jpg'));

function copyAlbum(srcIndices, folder) {
  srcIndices.forEach((idx, i) => {
    const ext = path.extname(SOURCES[idx]).toLowerCase();
    const outExt = ext === '.png' ? '.png' : '.jpg';
    copyTo(SOURCES[idx], path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}${outExt}`));
  });
}

copyAlbum([1, 2, 3, 4, 5], F.rooms);
copyAlbum([6, 7, 8], F.territory);
copyAlbum([9], F.chan);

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
cfg.hero = { ...cfg.hero, imageAlt: `${altBase}, Нижневартовск, пос. Кедровый` };

cfg.albums = [
  ['rooms', F.rooms],
  ['territory', F.territory],
  ['chan', F.chan],
].map(([id, folder]) => ({
  id,
  manifestKey: folder,
  label: folder,
  folder: `photoHouse/${folder}`,
  files: pathsFromFolder(folder),
}));

cfg.carousels = cfg.albums.map((a) => ({ label: a.label, items: a.files.map((f) => img(f.path, f.alt)) }));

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
  path.join(servicesDir, 'komnaty.html'),
  albumPage({ id: 'rooms', title: 'Комнаты внутри дома', kicker: 'Интерьер', lead: 'Спальни, гостиная и зал.', folder: F.rooms }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'territoriya.html'),
  albumPage({ id: 'territory', title: 'Территория вокруг дома', kicker: 'Двор', lead: 'Терраса, беседка и отдых на участке.', folder: F.territory }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'chan-dlya-gostey.html'),
  albumPage({ id: 'chan', title: 'Чан для наших гостей', kicker: 'Чан', lead: 'Купель-чан на дровах.', folder: F.chan }),
  'utf8',
);

function firstInFolder(folder) {
  return fs
    .readdirSync(path.join(photoRoot, folder))
    .filter((n) => /\.(jpg|jpeg|png)$/i.test(n))
    .sort()[0];
}

const albumMeta = [
  { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', folder: F.rooms },
  { id: 'territory', href: 'territoriya.html', title: 'Территория', kicker: 'Двор', lead: 'Беседка', folder: F.territory },
  { id: 'chan', href: 'chan-dlya-gostey.html', title: 'Чан', kicker: 'Купель', lead: 'На дровах', folder: F.chan },
];
const albumsForJs = albumMeta.map((a) => ({ ...a, preview: `../photoHouse/${a.folder}/${firstInFolder(a.folder)}${v}` }));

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
  { flip: '', href: 'services/komnaty.html', carousel: 0, kicker: 'Комнаты', titleLine: 'Внутри', stackBase: 'дома', stackScript: 'уют', text: 'Гостиная, спальни и праздничная сервировка.', label: F.rooms },
  { flip: ' album-row--flip', href: 'services/territoriya.html', carousel: 1, kicker: 'Территория', titleLine: 'Вокруг', stackBase: 'дома', stackScript: 'двор', text: 'Терраса с гирляндами и вид на лес.', label: F.territory },
  { flip: '', href: 'services/chan-dlya-gostey.html', carousel: 2, kicker: 'Чан', titleLine: 'Купель', stackBase: 'для', stackScript: 'гостей', text: 'Чан на дровах с вениками и цитрусами.', label: F.chan },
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
index = index.replace(/<title>[^<]+<\/title>/, `<title>${altBase} — Нижневартовск</title>`);
index = index.replace(/<link rel="preload" as="image" href="[^"]+" fetchpriority="high">/, `<link rel="preload" as="image" href="photoHouse/hero-cover.jpg${v}" fetchpriority="high">`);
index = index.replace(/<a href="#house-albums">Дом<\/a>/g, '<a href="#house-albums">Фото</a>');
index = index.replace(/<div class="heroimg">[\s\S]*?<\/div>/, `<div class="heroimg"><img class="heroimg-photo" src="photoHouse/hero-cover.jpg${v}" alt="${cfg.hero.imageAlt}" width="1440" height="1920" fetchpriority="high" decoding="async"></div>`);
index = index.replace(/<p class="intro">[^<]*<\/p>/, '<p class="intro">Интерьер, терраса и чан — «Кедровый лес» в Кедровом.</p>');
index = index.replace(/<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/, `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`);
fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

let servicesHtml = fs.readFileSync(path.join(dir, 'services.html'), 'utf8');
servicesHtml = servicesHtml.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
servicesHtml = servicesHtml.replace(/tel:\+79[^"]+"[^>]*>[^<]+/g, `tel:${phoneTel}">${phoneDisp}`);
servicesHtml = servicesHtml.replace(
  /<section class="section">\s*<div class="service-list">[\s\S]*?<\/section>/,
  `<section class="section"><div class="service-list">
    <a class="service-row" href="services/komnaty.html" id="album-01"><div class="idx">01</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер.</p></div></div><div class="cost">${counts[0]} фото</div></a>
    <a class="service-row" href="services/territoriya.html" id="album-02"><div class="idx">02</div><div><h3>Территория вокруг дома</h3><div class="service-desc"><p class="service-lead">Терраса и двор.</p></div></div><div class="cost">${counts[1]} фото</div></a>
    <a class="service-row" href="services/chan-dlya-gostey.html" id="album-03"><div class="idx">03</div><div><h3>Чан для наших гостей</h3><div class="service-desc"><p class="service-lead">Купель-чан.</p></div></div><div class="cost">${counts[2]} фото</div></a>
  </div></section>`,
);
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

for (const sub of ['contact.html', 'about.html']) {
  const p = path.join(dir, sub);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  html = html.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
  if (sub === 'about.html') {
    html = html.replace(
      /<div class="photo-strip">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*(?=<\/section>)/,
      `<div class="photo-strip">
    <div class="photo big" style="background-image:url('photoHouse/${F.rooms}/${firstInFolder(F.rooms)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.territory}/${firstInFolder(F.territory)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.chan}/${firstInFolder(F.chan)}${v}')"></div>
  </div>`,
    );
  }
  fs.writeFileSync(p, html, 'utf8');
}

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
console.log('OK', slug, counts);
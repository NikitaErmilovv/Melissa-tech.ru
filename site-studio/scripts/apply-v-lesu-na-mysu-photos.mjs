import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { siteConfigPath, siteDir, syncDraftToProd, prodDir } from '../lib/repo.mjs';

const slug = 'v-lesu-na-mysu';
const dir = siteDir(slug);
const v = '?v=v-lesu-na-mysu-photos-20261220';
const brandKino = 'В ЛЕСУ НА МЫСУ';
const altBase = 'В лесу на мысу';
const phoneTel = '+79283191465';
const phoneDisp = '+7 (928) 319-14-65';
const eyebrow = 'Малые поляны';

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

/** Нумерация фото как у заказчика (1 = hero, 2–10 интерьер, 11–12 дом, 13–15 территория). */
const BY_PHOTO = {
  1: 'image-7a1ae55a-e813-45ea-80c6-f5bd9036be35.jpg',
  2: 'image-106c13d3-b16d-44e3-804c-858b0bca33fd.jpg',
  3: 'image-a3ad5fe8-d49e-46ea-ba7d-901a20515f66.jpg',
  4: 'image-9502307d-62c6-4543-9a8d-30ea79ebca33.jpg',
  5: 'image-58d477d7-ea19-4e4e-a643-384187aac8c4.jpg',
  6: 'image-815217d9-c2ed-4b7f-a412-0b5cde5398cb.jpg',
  7: 'image-326c04d8-c86c-4f88-ac79-9f20fba868b0.jpg',
  8: 'image-f6f59197-4df0-4f91-8d44-462a983cd991.jpg',
  9: 'image-5068858a-6777-4091-b531-7bb4ca39479e.jpg',
  10: 'image-ff5ed737-094f-4c1f-885e-a9f34f1afc3d.jpg',
  11: 'image-fbe05d79-2aff-4054-ad52-6a0aec2c7222.jpg',
  12: 'image-3ac0f784-8db6-4639-acdf-00af44d266b8.jpg',
  13: 'image-e1462c6e-e251-4d9b-81f0-0fc4ed0cc20e.jpg',
  14: 'image-130a2499-269d-4774-8a64-1c436d2a314e.jpg',
  15: 'image-c8c2e75a-b854-4785-a7ed-fc38e48e0fd6.jpg',
};

function src(n) {
  const p = path.join(assetsRoot, BY_PHOTO[n]);
  if (!fs.existsSync(p)) throw new Error(`Нет фото ${n}: ${p}`);
  return p;
}

const F = {
  dom: 'Дом',
  rooms: 'Комнаты внутри дома',
  territory: 'Территория у дома',
};

const photoRoot = path.join(dir, 'photoHouse');
if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
fs.mkdirSync(photoRoot, { recursive: true });
for (const folder of Object.values(F)) fs.mkdirSync(path.join(photoRoot, folder), { recursive: true });

function copyAlbum(numbers, folder) {
  numbers.forEach((n, i) => {
    const dest = path.join(photoRoot, folder, `${String(i + 1).padStart(2, '0')}.jpg`);
    fs.copyFileSync(src(n), dest);
  });
}

fs.copyFileSync(src(1), path.join(photoRoot, 'hero-cover.jpg'));
copyAlbum([2, 3, 4, 5, 6, 7, 8, 9, 10], F.rooms);
copyAlbum([11, 12], F.dom);
copyAlbum([13, 14, 15], F.territory);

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
cfg.brand = { ...cfg.brand, eyebrowCity: eyebrow };
cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
cfg.hero = {
  paragraph:
    '«В лесу на мысу» на Малых полянах. Напишите даты и число гостей — подтвердим бронь по одному из номеров или в мессенджере.',
  imageAlt: `${altBase}, Новосибирская область, ДНТ Малые поляны, 4`,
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
  albumPage({ id: 'dom', title: 'Дом', kicker: 'Фасад', lead: 'Деревянный дом на участке в лесу.', folder: F.dom }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'komnaty.html'),
  albumPage({
    id: 'rooms',
    title: 'Комнаты внутри дома',
    kicker: 'Интерьер',
    lead: 'Кухня, гостиная, спальни и ванная.',
    folder: F.rooms,
  }),
  'utf8',
);
fs.writeFileSync(
  path.join(servicesDir, 'territoriya.html'),
  albumPage({
    id: 'territory',
    title: 'Территория у дома',
    kicker: 'Участок',
    lead: 'Двор, терраса и зона отдыха на природе.',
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
  { id: 'dom', href: 'dom.html', title: 'Дом', kicker: 'Фасад', lead: 'Снаружи', folder: F.dom },
  { id: 'rooms', href: 'komnaty.html', title: 'Комнаты', kicker: 'Внутри', lead: 'Интерьер', folder: F.rooms },
  { id: 'territory', href: 'territoriya.html', title: 'Территория', kicker: 'Двор', lead: 'Участок', folder: F.territory },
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
    titleLine: 'Деревянный',
    stackBase: 'дом',
    stackScript: 'в лесу',
    text: 'Фасад, терраса и вид на участок.',
    label: F.dom,
  },
  {
    flip: ' album-row--flip',
    href: 'services/komnaty.html',
    carousel: 1,
    kicker: 'Комнаты',
    titleLine: 'Внутри',
    stackBase: 'дома',
    stackScript: 'уют',
    text: 'Кухня, гостиная, спальни и ванная.',
    label: F.rooms,
  },
  {
    flip: '',
    href: 'services/territoriya.html',
    carousel: 2,
    kicker: 'Территория',
    titleLine: 'Участок',
    stackBase: 'вокруг',
    stackScript: 'дома',
    text: 'Двор, мангальная зона и отдых на природе.',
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
index = index.replace(/<div class="eyebrow hero-eyebrow-city">[^<]*<\/div>/, `<div class="eyebrow hero-eyebrow-city">${eyebrow}</div>`);
index = index.replace(
  /<p>«В лесу на мысу»[^<]*<\/p>/,
  `<p>${cfg.hero.paragraph}</p>`,
);
index = index.replace(
  /<p class="intro">[^<]*<\/p>/,
  '<p class="intro">Дом, интерьер и участок — «В лесу на мысу».</p>',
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
      a.id === 'dom'
        ? 'Фасад и терраса.'
        : a.id === 'rooms'
          ? 'Кухня, гостиная и спальни.'
          : 'Двор и отдых на природе.';
    return `    <a class="service-row" href="services/${href}" id="album-0${i + 1}"><div class="idx">0${i + 1}</div><div><h3>${a.label}</h3><div class="service-desc"><p class="service-lead">${lead}</p></div></div><div class="cost">${a.files.length} фото</div></a>`;
  })
  .join('\n');

let servicesHtml = `<!doctype html>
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
  <p>Дом, интерьер и территория.</p>
</section>
<section class="section"><div class="service-list">
${servicesList}
  </div></section>
</body></html>`;
fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');

for (const sub of ['contact.html', 'about.html']) {
  const p = path.join(dir, sub);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  html = html.replace(/ДНТ Малые поляны/g, eyebrow);
  if (sub === 'about.html') {
    const domFiles = fs.readdirSync(path.join(photoRoot, F.dom)).sort();
    html = html.replace(
      /<div class="photo-strip">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*(?=<\/section>)/,
      `<div class="photo-strip">
    <div class="photo big" style="background-image:url('photoHouse/${F.dom}/${domFiles[0]}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.rooms}/${firstInFolder(F.rooms)}${v}')"></div>
    <div class="photo" style="background-image:url('photoHouse/${F.territory}/${firstInFolder(F.territory)}${v}')"></div>
  </div>`,
    );
  }
  fs.writeFileSync(p, html, 'utf8');
}

cfg.sync = cfg.sync || { lastPairs: [], snapshot: {} };
cfg.sync.lastPairs.push(
  ['ДНТ Малые поляны', eyebrow],
  ['?v=v-lesu-na-mysu-photos-20261219', v],
  [
    '«В лесу на мысу» в ДНТ Малые поляны. Напишите даты и число гостей — подтвердим бронь по одному из номеров или в мессенджере.',
    cfg.hero.paragraph,
  ],
);

applySiteConfig(cfg);
writeSiteConfig(slug, cfg);
syncDraftToProd(slug);
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
const deployPath = path.join(prodDir(slug), 'deploy-version.txt');
fs.writeFileSync(deployPath, `site=${slug}\nprod=https://melissa-tech.ru/${slug}/\ndeploy-trigger=${slug}-photos-${stamp}\n`, 'utf8');

console.log('OK', slug, counts);
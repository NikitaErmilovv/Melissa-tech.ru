import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { prodDir, siteConfigPath, siteDir } from '../lib/repo.mjs';

const PHOTO_ROOT = 'C:\\Users\\Никита\\Work\\08.12.2026';
const STAMP = '20261208';
const ORDER = ['dom', 'rooms', 'territory', 'banya', 'jacuzzi'];

const PROJECTS = [
  { source: 'Аванта', slug: 'avanta-sheregesh' },
  { source: 'Ski view', slug: 'ski-view-sheregesh' },
  { source: 'LoviGesh', slug: 'lovigesh-sheregesh' },
  { source: 'Снежная сова', slug: 'snezhnaya-sova-sheregesh' },
  { source: 'Sherri house', slug: 'sherri-house-sheregesh' },
  { source: 'Welcome', slug: 'welcome-sheregesh' },
  { source: 'Хай, Геш', slug: 'hay-gesh-sheregesh' },
  { source: 'To samoe mesto', slug: 'to-samoe-mesto-sheregesh' },
  { source: 'Snowhill', slug: 'snowhill-sheregesh' },
  { source: 'Mita_family_house', slug: 'mita-family-house-tyumen' },
  { source: 'Shum.Eli', slug: 'shum-eli-sheregesh' },
  { source: 'Sun Village', slug: 'sun-village-tyumen', prodOnly: true },
];

const DEST_FOLDER = {
  dom: 'Дом',
  rooms: 'Комнаты внутри дома',
  territory: 'Территория у дома',
  banya: 'Баня',
  jacuzzi: 'Джакузи',
};

const ALBUM_META = {
  dom: {
    id: 'dom',
    href: 'services/dom.html',
    file: 'dom.html',
    title: 'Дом',
    kicker: 'Дом',
    label: 'Дом',
    lead: 'Экстерьер и общий вид.',
    rowKicker: 'Дом',
    titleLine: 'Дом',
    stackBase: 'снаружи',
    stackScript: 'и двор',
    text: 'Фасад, подъезд и размещение на участке.',
  },
  rooms: {
    id: 'rooms',
    href: 'services/komnaty.html',
    file: 'komnaty.html',
    title: 'Комнаты внутри дома',
    kicker: 'Интерьер',
    label: 'Комнаты внутри дома',
    lead: 'Спальни, гостиная и кухня.',
    rowKicker: 'Комнаты',
    titleLine: 'Внутри',
    stackBase: 'дома',
    stackScript: 'уют',
    text: 'Интерьер для отдыха и ночёвок.',
  },
  territory: {
    id: 'territory',
    href: 'services/territoriya.html',
    file: 'territoriya.html',
    title: 'Территория у дома',
    kicker: 'Двор',
    label: 'Территория у дома',
    lead: 'Участок и окружение.',
    rowKicker: 'Территория',
    titleLine: 'Участок',
    stackBase: 'у',
    stackScript: 'дома',
    text: 'Двор, виды и зона отдыха на свежем воздухе.',
  },
  banya: {
    id: 'banya',
    href: 'services/banya.html',
    file: 'banya.html',
    title: 'Баня',
    kicker: 'Парная',
    label: 'Баня',
    lead: 'Баня и зона отдыха.',
    rowKicker: 'Баня',
    titleLine: 'Баня',
    stackBase: 'и',
    stackScript: 'парная',
    text: 'Банный блок для отдыха после катания.',
  },
  jacuzzi: {
    id: 'jacuzzi',
    href: 'services/dzhakuzi.html',
    file: 'dzhakuzi.html',
    title: 'Джакузи',
    kicker: 'Отдых',
    label: 'Джакузи',
    lead: 'Джакузи и релакс.',
    rowKicker: 'Джакузи',
    titleLine: 'Джакузи',
    stackBase: 'и',
    stackScript: 'релакс',
    text: 'Зона отдыха с джакузи.',
  },
};

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .trim();
}

function classifyFolder(name) {
  const n = norm(name);
  if (n.includes('первого фрейма') || n.includes('первый фрейм')) return 'hero';
  if (n === 'дом') return 'dom';
  if (n.includes('комнат')) return 'rooms';
  if (n.includes('территор')) return 'territory';
  if (n.includes('бан')) return 'banya';
  if (n.includes('джакуз')) return 'jacuzzi';
  return null;
}

function listImages(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, 'ru', { numeric: true }));
}

function copyNumbered(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const files = listImages(srcDir);
  files.forEach((name, i) => {
    const ext = path.extname(name).toLowerCase();
    const out = `${String(i + 1).padStart(2, '0')}${ext === '.png' ? '.png' : ext === '.webp' ? '.webp' : '.jpg'}`;
    fs.copyFileSync(path.join(srcDir, name), path.join(destDir, out));
  });
  return files.length;
}

function readContactsJs(dir) {
  const text = fs.readFileSync(path.join(dir, 'contacts-config.js'), 'utf8');
  const m = (re) => {
    const x = text.match(re);
    return x ? x[1] : '';
  };
  return {
    phoneTel: m(/href="tel:([^"]+)"/) || m(/tel:\s*["']([^"']+)["']/) || '',
    phoneDisp: m(/class="phone" href="tel:[^"]+">([^<]+)</) || '',
    gisFirm: m(/gisFirm:\s*["']([^"']+)["']/),
  };
}

function siteRoot(slug, prodOnly) {
  return prodOnly ? prodDir(slug) : siteDir(slug);
}

function loadCfg(slug, dir, prodOnly) {
  const cfgPath = prodOnly ? null : siteConfigPath(slug);
  if (cfgPath && fs.existsSync(cfgPath)) {
    return JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  }
  const brandLine = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').match(/brand-stack__base">([^<]+)</);
  const display = brandLine?.[1] || slug;
  return {
    slug,
    brand: { kino: display, navStack: display, displayPlain: display },
    hero: { imageAlt: display },
    nav: { phoneTel: '', phoneDisplay: '' },
    messengers: {},
    contacts: {},
    stats: {},
    gallery: {},
    albums: [],
    carousels: [],
    reviews: { meta: {}, items: [] },
  };
}

function img(rel, alt, v) {
  return { image: `${rel}${v}`, alt };
}

function applyProject({ source, slug, prodOnly }) {
  const srcRoot = path.join(PHOTO_ROOT, source);
  if (!fs.existsSync(srcRoot)) throw new Error(`Нет папки: ${srcRoot}`);
  const dir = siteRoot(slug, prodOnly);
  const v = `?v=${slug}-photos-${STAMP}`;
  const cfg = loadCfg(slug, dir, prodOnly);
  const altBase = cfg.brand?.displayPlain || cfg.brand?.kino || slug;
  const brandKino = cfg.brand?.kino || cfg.brand?.navStack || altBase;
  const contactsJs = readContactsJs(dir);
  const phoneTel = cfg.nav?.phoneTel || contactsJs.phoneTel;
  let phoneDisp = cfg.nav?.phoneDisplay || contactsJs.phoneDisp;
  const nav2gis = !phoneTel && contactsJs.gisFirm;

  const buckets = { hero: null, dom: null, rooms: null, territory: null, banya: null, jacuzzi: null };
  for (const ent of fs.readdirSync(srcRoot, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    const kind = classifyFolder(ent.name);
    if (!kind) continue;
    if (kind === 'hero') buckets.hero = path.join(srcRoot, ent.name);
    else buckets[kind] = path.join(srcRoot, ent.name);
  }

  const photoRoot = path.join(dir, 'photoHouse');
  if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
  fs.mkdirSync(photoRoot, { recursive: true });

  if (!buckets.hero) throw new Error(`${slug}: нет «Фото для первого фрейма»`);
  const heroFiles = listImages(buckets.hero);
  if (!heroFiles.length) throw new Error(`${slug}: пустой hero`);
  fs.copyFileSync(path.join(buckets.hero, heroFiles[0]), path.join(photoRoot, 'hero-cover.jpg'));

  const active = [];
  for (const key of ORDER) {
    const src = buckets[key];
    if (!src) continue;
    const n = listImages(src).length;
    if (!n) continue;
    const folder = DEST_FOLDER[key];
    copyNumbered(src, path.join(photoRoot, folder));
    active.push(key);
  }

  if (!active.length) throw new Error(`${slug}: нет альбомов`);

  function pathsFrom(key) {
    const folder = DEST_FOLDER[key];
    return listImages(path.join(photoRoot, folder)).map((name) => ({
      path: `photoHouse/${folder}/${name}`,
      alt: `${ALBUM_META[key].title} — ${altBase}`,
    }));
  }

  cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
  cfg.albums = active.map((key) => {
    const m = ALBUM_META[key];
    const folder = DEST_FOLDER[key];
    return {
      id: m.id,
      manifestKey: folder,
      label: m.label,
      folder: `photoHouse/${folder}`,
      files: pathsFrom(key),
    };
  });
  cfg.carousels = cfg.albums.map((a) => ({
    label: a.label,
    items: a.files.map((f) => img(f.path, f.alt, v)),
  }));

  const servicesDir = path.join(dir, 'services');
  if (fs.existsSync(servicesDir)) {
    for (const name of fs.readdirSync(servicesDir)) {
      if (name.endsWith('.html')) fs.unlinkSync(path.join(servicesDir, name));
    }
  } else fs.mkdirSync(servicesDir, { recursive: true });

  const phoneNav = nav2gis
    ? `<a class="phone" href="${contactsJs.gisFirm}" target="_blank" rel="noopener noreferrer">2ГИС</a>`
    : `<a class="phone" href="tel:${phoneTel}">${phoneDisp}</a>`;

  function albumPage(albumKey) {
    const m = ALBUM_META[albumKey];
    const folder = DEST_FOLDER[albumKey];
    const names = listImages(path.join(photoRoot, folder));
    const imgs = names
      .map((name) => {
        const rel = `../photoHouse/${folder}/${name}${v}`;
        return `    <a class="g g--media" href="${rel}"><img data-src="${rel}" alt="${m.title} — ${altBase}" loading="lazy" decoding="async"></a>`;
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
<title>${m.title} — ${altBase}</title>
<link rel="stylesheet" href="../styles.css?v=167">
</head>
<body class="page-sub">
<nav class="site-nav">
  <div class="logo"><a href="../index.html"><span class="brand-stack brand-stack--compact brand-stack--org-name"><span class="brand-stack__base">${brandKino}</span></span></a></div>
  <div class="links"><a href="../index.html#house-albums">Фото</a><a href="../index.html#booking">Бронь</a><a href="../index.html#reviews">Отзывы</a><a href="../index.html#contacts">Контакты</a></div>
  <div class="nav-actions">
    ${phoneNav}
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
  <div class="kicker">${m.kicker}</div>
  <h1><span class="title-kino-line">${m.title}</span></h1>
  <p>${m.lead}</p>
</section>
<section class="section section--album-gallery">
  <div class="gallery gallery--portfolio">
${imgs}
  </div>
</section>
<section class="section section--album-crosslinks">
  <div data-album-more-slot data-album-current="${m.id}"></div>
  <div class="actions" style="margin-top:32px">
    <a class="button" href="../index.html#booking">ЗАБРОНИРОВАТЬ</a>
    <a class="button dark" href="../contact.html">КОНТАКТЫ</a>
  </div>
</section>
<script src="../nav.js?v=2"></script>
<script src="../gallery-load.js?v=1"></script>
<script src="../album-more.js?v=1"></script>
</body>
</html>`;
  }

  for (const key of active) {
    fs.writeFileSync(path.join(servicesDir, ALBUM_META[key].file), albumPage(key), 'utf8');
  }

  const albumMoreEntries = cfg.albums.map((a) => {
    const key = active.find((k) => ALBUM_META[k].id === a.id);
    const m = ALBUM_META[key];
    return `    { id: '${m.id}', href: '${m.file}', title: '${m.rowKicker}', kicker: '${m.kicker}', lead: '${m.lead.split('.')[0]}', preview: '../${a.files[0].path}${v}' }`;
  });
  fs.writeFileSync(
    path.join(dir, 'album-more.js'),
    `(function () {
  var ALBUMS = [
${albumMoreEntries.join(',\n')}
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
      a.href = 'services/' + album.href;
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
  const albumBlocks = active
    .map((key, i) => {
      const m = ALBUM_META[key];
      const flip = i % 2 === 1 ? ' album-row--flip' : '';
      const items = cfg.carousels[i].items;
      return `
    <article class="album-row${flip}">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="${flip ? 'left' : 'right'}" data-autoplay="false" data-label="${m.label}" data-href="${m.href}">
        <script type="application/json" class="depth-carousel__items">${carouselJson(items)}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">${m.rowKicker}</div>
        <h3 class="album-title"><span class="title-kino-line">${m.titleLine}</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">${m.stackBase}</span><span class="brand-stack__script">${m.stackScript}</span></span></h3>
        <p>${m.text}</p>
        <div class="actions"><a class="button" href="${m.href}">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>`;
    })
    .join('');

  const introParts = active.map((k) => ALBUM_META[k].rowKicker.toLowerCase()).join(', ');
  let index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  index = index.replace(
    /<link rel="preload" as="image" href="[^"]+" fetchpriority="high">/,
    `<link rel="preload" as="image" href="photoHouse/hero-cover.jpg${v}" fetchpriority="high">`,
  );
  index = index.replace(
    /<div class="heroimg">[\s\S]*?<\/div>/,
    `<div class="heroimg"><img class="heroimg-photo" src="photoHouse/hero-cover.jpg${v}" alt="${cfg.hero?.imageAlt || altBase}" width="1440" height="1920" fetchpriority="high" decoding="async"></div>`,
  );
  index = index.replace(/<p class="intro">[^<]*<\/p>/, `<p class="intro">${introParts} — ${altBase}.</p>`);
  index = index.replace(
    /<div class="album-list">[\s\S]*?<\/div>\s*<\/section>\s*<section class="section" id="reviews">/,
    `<div class="album-list">${albumBlocks}\n  </div>\n</section>\n\n<section class="section" id="reviews">`,
  );
  if (nav2gis) {
    index = index.replace(/<a class="phone" href="[^"]*">[^<]*<\/a>/g, phoneNav);
  }
  fs.writeFileSync(path.join(dir, 'index.html'), index, 'utf8');

  if (fs.existsSync(path.join(dir, 'services.html'))) {
    const rows = cfg.albums
      .map((a, i) => {
        const key = active[i];
        const m = ALBUM_META[key];
        const n = a.files.length;
        return `    <a class="service-row" href="services/${m.file}" id="album-${String(i + 1).padStart(2, '0')}"><div class="idx">${String(i + 1).padStart(2, '0')}</div><div><h3>${m.title}</h3><div class="service-desc"><p class="service-lead">${m.lead}</p></div></div><div class="cost">${n} фото</div></a>`;
      })
      .join('\n');
    let servicesHtml = fs.readFileSync(path.join(dir, 'services.html'), 'utf8');
    servicesHtml = servicesHtml.replace(
      /<div class="service-list">[\s\S]*?<\/div>/,
      `<div class="service-list">\n${rows}\n  </div>`,
    );
    servicesHtml = servicesHtml.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
    fs.writeFileSync(path.join(dir, 'services.html'), servicesHtml, 'utf8');
  }

  for (const sub of ['contact.html', 'about.html']) {
    const p = path.join(dir, sub);
    if (!fs.existsSync(p)) continue;
    let html = fs.readFileSync(p, 'utf8');
    html = html.replace(/<a href="index.html#house-albums">Дом<\/a>/g, '<a href="index.html#house-albums">Фото</a>');
    if (nav2gis) html = html.replace(/<a class="phone" href="[^"]*">[^<]*<\/a>/g, phoneNav);
    fs.writeFileSync(p, html, 'utf8');
  }

  if (!prodOnly) {
    applySiteConfig(cfg);
    writeSiteConfig(slug, cfg);
  } else {
    fs.mkdirSync(path.join(dir, 'data'), { recursive: true });
    const manifest = { hero: `photoHouse/hero-cover.jpg${v}` };
    for (const a of cfg.albums) manifest[a.manifestKey] = a.files.map((f) => `${f.path}${v}`);
    fs.writeFileSync(path.join(dir, 'data', 'gallery-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    const dv = path.join(dir, 'deploy-version.txt');
    const line = `deploy-trigger=${slug}-photos-${STAMP}T120000Z`;
    let body = fs.existsSync(dv) ? fs.readFileSync(dv, 'utf8') : `site=${slug}\n`;
    body = /^deploy-trigger=/m.test(body) ? body.replace(/^deploy-trigger=.*$/m, line) : `${body.trim()}\n${line}\n`;
    fs.writeFileSync(dv, body, 'utf8');
  }

  console.log('OK', slug, active.join('+'), `hero+${cfg.albums.reduce((s, a) => s + a.files.length, 0)}`);
}

for (const p of PROJECTS) applyProject(p);
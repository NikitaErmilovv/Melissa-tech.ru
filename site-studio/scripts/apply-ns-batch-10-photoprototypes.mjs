import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { writeSiteConfig } from '../lib/import-site.mjs';
import { prodDir, siteConfigPath, siteDir } from '../lib/repo.mjs';

const PHOTO_ROOT = 'C:\\Users\\Никита\\Desktop\\фотопрототипы';
const STAMP = '20261214';

const PROJECTS = [
  { source: 'На Кедровой', slug: 'na-kedrovoy-sheregesh' },
  { source: 'Family shale', slug: 'family-shale-krasnoyarsk' },
  { source: 'Юрты Шало', slug: 'yurty-shalo-krasnoyarsk' },
  { source: 'Гармония', slug: 'garmoniya-barnaul' },
  { source: 'Белая ворона', slug: 'belaya-vorona-barnaul' },
  { source: 'Dro.Dom', slug: 'dro-dom-krasnoyarsk' },
  { source: 'Запасной Аэродром', slug: 'zapasnoy-aerodrom-ekb' },
  { source: 'Хвоя', slug: 'hvoya-glemping-krasnoyarsk' },
  { source: 'Семейный очаг', slug: 'semeynyy-ochag-krasnoyarsk' },
  { source: 'Липа', slug: 'lipa-dom-otdyha-perm' },
];

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .trim();
}

function isHeroFolder(name) {
  const n = norm(name);
  return n.includes('первого фрейма') || n.includes('первый фрейм');
}

function albumTitleFromFolder(name) {
  const t = String(name)
    .replace(/^блок\s+и\s+альбом\s+/i, '')
    .trim();
  if (!t) return name.trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function albumSortKey(title) {
  const n = norm(title);
  const exterior =
    (n.includes('дом') || n.includes('усадьб') || n === 'юрта' || (n.includes('юрт') && !n.includes('внутри'))) &&
    !n.includes('внутри') &&
    !n.includes('комнат') &&
    !n.includes('территор');
  if (exterior) return 0;
  if (n.includes('внутри') || n.includes('комнат')) return 1;
  if (n.includes('бан') || n.includes('купел') || n.includes('чан') || n.includes('парн')) return 2;
  if (n.includes('территор')) return 3;
  return 4;
}

function slugify(name) {
  const map = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'g',
    д: 'd',
    е: 'e',
    ё: 'e',
    ж: 'zh',
    з: 'z',
    и: 'i',
    й: 'y',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ф: 'f',
    х: 'h',
    ц: 'ts',
    ч: 'ch',
    ш: 'sh',
    щ: 'sch',
    ъ: '',
    ы: 'y',
    ь: '',
    э: 'e',
    ю: 'yu',
    я: 'ya',
  };
  let s = norm(name);
  s = [...s].map((ch) => map[ch] ?? ch).join('');
  s = s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return (s || 'album').slice(0, 48);
}

function albumMeta(title, idx) {
  const words = title.split(/\s+/).filter(Boolean);
  const rowKicker = words[0] || 'Альбом';
  const titleLine = words.slice(0, 2).join(' ') || title;
  const stackBase = words[2] || 'и';
  const stackScript = words[3] || 'фото';
  const file = `${slugify(title)}.html`;
  return {
    id: `a${idx}`,
    title,
    label: title,
    kicker: rowKicker,
    lead: `${title}.`,
    rowKicker,
    titleLine,
    stackBase,
    stackScript,
    text: `Фотографии: ${title}.`,
    file,
    href: `services/${file}`,
  };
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
  const p = path.join(dir, 'contacts-config.js');
  if (!fs.existsSync(p)) return { phoneTel: '', phoneDisp: '', gisFirm: '' };
  const text = fs.readFileSync(p, 'utf8');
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

function loadCfg(slug, dir) {
  const cfgPath = siteConfigPath(slug);
  if (fs.existsSync(cfgPath)) {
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

function applyToDir({ slug, dir, srcRoot, syncConfig }) {
  const v = `?v=${slug}-photos-${STAMP}`;
  const cfg = loadCfg(slug, dir);
  const altBase = cfg.brand?.displayPlain || cfg.brand?.kino || slug;
  const brandKino = cfg.brand?.kino || cfg.brand?.navStack || altBase;
  const contactsJs = readContactsJs(dir);
  const phoneTel = cfg.nav?.phoneTel || contactsJs.phoneTel;
  const phoneDisp = cfg.nav?.phoneDisplay || contactsJs.phoneDisp;
  const nav2gis = !phoneTel && contactsJs.gisFirm;

  let heroDir = null;
  const albumDirs = [];
  for (const ent of fs.readdirSync(srcRoot, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    const full = path.join(srcRoot, ent.name);
    if (isHeroFolder(ent.name)) heroDir = full;
    else if (/^блок\s+и\s+альбом/i.test(ent.name) || norm(ent.name).startsWith('блок и альбом')) {
      const title = albumTitleFromFolder(ent.name);
      albumDirs.push({ title, src: full, sort: albumSortKey(title) });
    } else if (!isHeroFolder(ent.name)) {
      const title = albumTitleFromFolder(ent.name);
      if (listImages(full).length) albumDirs.push({ title, src: full, sort: albumSortKey(title) });
    }
  }
  albumDirs.sort((a, b) => a.sort - b.sort || a.title.localeCompare(b.title, 'ru'));

  const photoRoot = path.join(dir, 'photoHouse');
  if (fs.existsSync(photoRoot)) fs.rmSync(photoRoot, { recursive: true, force: true });
  fs.mkdirSync(photoRoot, { recursive: true });

  if (!heroDir) throw new Error(`${slug}: нет папки hero`);
  const heroFiles = listImages(heroDir);
  if (!heroFiles.length) throw new Error(`${slug}: пустой hero`);
  fs.copyFileSync(path.join(heroDir, heroFiles[0]), path.join(photoRoot, 'hero-cover.jpg'));

  const active = [];
  for (let i = 0; i < albumDirs.length; i++) {
    const { title, src } = albumDirs[i];
    const n = listImages(src).length;
    if (!n) continue;
    const meta = albumMeta(title, i + 1);
    const folder = title;
    copyNumbered(src, path.join(photoRoot, folder));
    active.push({ ...meta, folder });
  }
  if (!active.length) throw new Error(`${slug}: нет альбомов`);

  function pathsFrom(album) {
    return listImages(path.join(photoRoot, album.folder)).map((name) => ({
      path: `photoHouse/${album.folder}/${name}`,
      alt: `${album.title} — ${altBase}`,
    }));
  }

  cfg.gallery = { hero: 'photoHouse/hero-cover.jpg', cacheQuery: v };
  cfg.albums = active.map((a) => ({
    id: a.id,
    manifestKey: a.folder,
    label: a.label,
    folder: `photoHouse/${a.folder}`,
    files: pathsFrom(a),
  }));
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

  function albumPage(album) {
    const names = listImages(path.join(photoRoot, album.folder));
    const imgs = names
      .map((name) => {
        const rel = `../photoHouse/${album.folder}/${name}${v}`;
        return `    <a class="g g--media" href="${rel}"><img data-src="${rel}" alt="${album.title} — ${altBase}" loading="lazy" decoding="async"></a>`;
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
<title>${album.title} — ${altBase}</title>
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
  <div class="kicker">${album.kicker}</div>
  <h1><span class="title-kino-line">${album.title}</span></h1>
  <p>${album.lead}</p>
</section>
<section class="section section--album-gallery">
  <div class="gallery gallery--portfolio">
${imgs}
  </div>
</section>
<section class="section section--album-crosslinks">
  <div data-album-more-slot data-album-current="${album.id}"></div>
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

  for (const a of active) {
    fs.writeFileSync(path.join(servicesDir, a.file), albumPage(a), 'utf8');
  }

  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const albumMoreEntries = cfg.albums.map((a, i) => {
    const m = active[i];
    return `    { id: '${m.id}', href: '${m.file}', title: '${esc(m.rowKicker)}', kicker: '${esc(m.kicker)}', lead: '${esc(m.lead.split('.')[0])}', preview: '../${a.files[0].path}${v}' }`;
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
  const albumBlocks = active
    .map((m, i) => {
      const flip = i % 2 === 1 ? ' album-row--flip' : '';
      const items = cfg.carousels[i].items;
      return `
    <article class="album-row${flip}" id="album-${String(i).padStart(2, '0')}">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="${flip ? 'left' : 'right'}" data-autoplay="false" data-label="${m.label.replace(/"/g, '&quot;')}" data-href="${m.href}">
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

  const introParts = active.map((a) => a.rowKicker.toLowerCase()).join(', ');
  let index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  index = index.replace(
    /<link rel="preload" as="image" href="[^"]+" fetchpriority="high">/,
    `<link rel="preload" as="image" href="photoHouse/hero-cover.jpg${v}" fetchpriority="high">`,
  );
  index = index.replace(
    /<div class="heroimg">[\s\S]*?<\/div>/,
    `<div class="heroimg"><img class="heroimg-photo" src="photoHouse/hero-cover.jpg${v}" alt="${cfg.hero?.imageAlt || altBase}" width="1440" height="1920" fetchpriority="high" decoding="async"></div>`,
  );
  if (index.includes('class="intro"')) {
    index = index.replace(/<p class="intro">[^<]*<\/p>/, `<p class="intro">${introParts} — ${altBase}.</p>`);
  }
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
        const m = active[i];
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

  fs.mkdirSync(path.join(dir, 'data'), { recursive: true });
  const manifest = { hero: `photoHouse/hero-cover.jpg${v}` };
  for (const a of cfg.albums) manifest[a.manifestKey] = a.files.map((f) => `${f.path}${v}`);
  fs.writeFileSync(path.join(dir, 'data', 'gallery-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  const dv = path.join(dir, 'deploy-version.txt');
  const line = `deploy-trigger=${slug}-photos-${STAMP}T120000Z`;
  let body = fs.existsSync(dv) ? fs.readFileSync(dv, 'utf8') : `site=${slug}\n`;
  body = /^deploy-trigger=/m.test(body) ? body.replace(/^deploy-trigger=.*$/m, line) : `${body.trim()}\n${line}\n`;
  fs.writeFileSync(dv, body, 'utf8');

  if (syncConfig) {
    applySiteConfig(cfg);
    writeSiteConfig(slug, cfg);
  }

  const total = 1 + cfg.albums.reduce((s, a) => s + a.files.length, 0);
  console.log('OK', slug, dir.endsWith(slug) ? 'prod' : 'workspace', active.length, 'albums', total, 'files');
}

export function applyProject({ source, slug, photoRoot = PHOTO_ROOT }) {
  const srcRoot = path.join(photoRoot, source);
  if (!fs.existsSync(srcRoot)) throw new Error(`Нет папки: ${srcRoot}`);
  const roots = [];
  const p = prodDir(slug);
  const w = siteDir(slug);
  if (fs.existsSync(p)) roots.push({ dir: p, syncConfig: false });
  if (fs.existsSync(w)) roots.push({ dir: w, syncConfig: true });
  if (!roots.length) throw new Error(`Нет сайта: ${slug}`);
  for (const r of roots) {
    applyToDir({ slug, srcRoot, ...r });
  }
}

const PROTO_11_ROOT = 'C:\\Users\\Никита\\Desktop\\прототипы11';
const PROTO_11_MAP = {
  'shale-1-rubtsovsk': 'Шале №1',
  'pod-nebom-usadba': 'Под небом',
  'gostevoy-dom-berdsk': 'Гостевой дом с баней',
  'novye-sosedi': 'Новые соседи',
  'lesnoy-uyut': 'Лесной уют',
  'kedrdom': 'КедрДом',
  'katunskaya-usadba': 'Катунская',
};
/** Skip prototypes-only deploy for these slugs (no desktop pack). */
const PROTO_11_SKIP = new Set([
  'dzhem-cherri',
  'lazurnaya-usadba',
  'buharest-usadba',
  'svezhiy-vozduh',
]);

const args = process.argv.slice(2);
if (args[0] === '--prototypes-11') {
  const slugs = args.slice(1).length
    ? args.slice(1).filter((s) => !PROTO_11_SKIP.has(s))
    : Object.keys(PROTO_11_MAP).filter((s) => !PROTO_11_SKIP.has(s));
  for (const slug of slugs) {
    const source = PROTO_11_MAP[slug];
    if (!source) throw new Error(`unknown slug: ${slug}`);
    applyProject({ source, slug, photoRoot: PROTO_11_ROOT });
  }
} else if (!args.length) {
  for (const p of PROJECTS) applyProject(p);
} else {
  console.error('Usage: node apply-ns-batch-10-photoprototypes.mjs [--prototypes-11 [slug ...]]');
  process.exit(1);
}
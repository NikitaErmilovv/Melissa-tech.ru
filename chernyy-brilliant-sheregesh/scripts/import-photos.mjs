import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = "C:\\Users\\Никита\\Desktop\\черный бриллиант";
const V = "chernyy-brilliant-photos-20261210";

const ALBUMS = [
  {
    id: "gray",
    slug: "gray-house",
    srcDir: "GRAY HOUSE",
    title: "Серый барнхаус",
    kicker: "Gray House",
    lead: "Панорамные окна и вид на горы",
    carouselLead: "Дизайнерский барнхаус с панорамными окнами — вид на Зелёную, Мустаг и кедровый лес.",
  },
  {
    id: "brown",
    slug: "brown-house",
    srcDir: "BROWN HOUSE",
    title: "Коричневый барнхаус",
    kicker: "Brown House",
    lead: "Уют и терраса с мангалом",
    carouselLead: "Второй барнхаус комплекса — такая же продуманная планировка и терраса 15 м².",
  },
  {
    id: "territory",
    slug: "territoriya",
    srcDir: "Территория",
    title: "Территория",
    kicker: "Вокруг",
    lead: "Парковка и беседки",
    carouselLead: "Большая парковка, беседка с мангалом, чан и камин Горкун на террасе.",
  },
];

function listWebp(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.webp$/i.test(f))
    .sort((a, b) => {
      const na = parseInt(a.match(/\((\d+)\)/)?.[1] || "0", 10);
      const nb = parseInt(b.match(/\((\d+)\)/)?.[1] || "0", 10);
      if (na !== nb) return na - nb;
      if (a === "i.webp" && b !== "i.webp") return -1;
      if (b === "i.webp" && a !== "i.webp") return 1;
      return a.localeCompare(b, "ru");
    });
}

function importAlbum(album) {
  const srcDir = path.join(SRC, album.srcDir);
  const destDir = path.join(ROOT, "photoHouse", album.slug);
  fs.mkdirSync(destDir, { recursive: true });
  const files = listWebp(srcDir);
  const paths = [];
  files.forEach((name, i) => {
    const num = String(i + 1).padStart(2, "0");
    const destName = `${num}.webp`;
    fs.copyFileSync(path.join(srcDir, name), path.join(destDir, destName));
    paths.push(`photoHouse/${album.slug}/${destName}`);
  });
  return paths;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
}

function galleryHtml(rel, images, alt) {
  return images
    .map(
      (p) =>
        `    <a class="g g--media" href="${rel}${p}?${V}"><img data-src="${rel}${p}?${V}" alt="${esc(alt)}" loading="lazy" decoding="async"></a>`,
    )
    .join("\n");
}

function buildServicePage(album, images) {
  const rel = "../";
  const heroImg = images[0] || "";
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preload" href="${rel}fonts/Kino1909.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${rel}fonts/GreatVibes-Regular.woff2" as="font" type="font/woff2" crossorigin>
<meta name="robots" content="noindex, nofollow">
<title>${esc(album.title)} — Черный бриллиант</title>
<link rel="stylesheet" href="${rel}styles.css?v=chernyy-brilliant-content-20261210">
</head>
<body class="page-sub">
<nav class="site-nav">
  <div class="logo"><a href="${rel}index.html"><span class="brand-stack brand-stack--compact brand-stack--org-name"><span class="brand-stack__base">ЧЕРНЫЙ БРИЛЛИАНТ</span></span></a></div>
  <div class="links"><a href="${rel}index.html#about">О доме</a><a href="${rel}index.html#house-albums">Фото</a><a href="${rel}index.html#booking">Бронь</a><a href="${rel}index.html#reviews">Отзывы</a><a href="${rel}index.html#contacts">Контакты</a></div>
  <div class="nav-actions"><a class="phone" href="tel:+79089517790">+7 (908) 951-77-90</a>
    <button class="nav-burger" type="button" aria-label="Открыть меню" aria-expanded="false"><span class="nav-burger-line"></span><span class="nav-burger-line"></span><span class="nav-burger-line"></span></button>
  </div>
  <div class="nav-mobile-menu"><a href="${rel}index.html#about">О доме</a><a href="${rel}index.html#house-albums">Фото</a><a href="${rel}index.html#booking">Бронь</a><a href="${rel}index.html#reviews">Отзывы</a><a href="${rel}index.html#contacts">Контакты</a></div>
</nav>
<section class="subpage-hero subpage-hero--service"${heroImg ? ` style="background-image:linear-gradient(180deg,rgba(8,8,6,.55),rgba(8,8,6,.88)),url('${rel}${heroImg}?${V}')"` : ""}>
  <div class="kicker">${esc(album.kicker)}</div>
  <h1><span class="title-kino-line">${esc(album.title)}</span></h1>
  <p>${esc(album.carouselLead)}</p>
</section>
<section class="section section--album-gallery"><div class="gallery gallery--portfolio">
${galleryHtml(rel, images, album.title + " — Черный бриллиант")}
</div></section>
<section class="section section--album-crosslinks">
  <div data-album-more-slot data-album-current="${album.id}"></div>
  <div class="actions" style="margin-top:32px"><a class="button" href="${rel}index.html#booking">ЗАБРОНИРОВАТЬ</a><a class="button dark" href="${rel}index.html#contacts">КОНТАКТЫ</a></div>
</section>
<script src="${rel}nav.js?v=2"></script><script src="${rel}gallery-load.js?v=1"></script><script src="${rel}album-more.js?v=chernyy-brilliant-photos-20261210"></script>
</body></html>
`;
}

const heroSrc = path.join(SRC, "Фото для первого фрейма", "i.webp");
const heroDest = path.join(ROOT, "photoHouse", "hero-cover.webp");
if (fs.existsSync(heroSrc)) {
  fs.copyFileSync(heroSrc, heroDest);
  console.log("hero:", heroDest);
} else {
  console.warn("no hero source");
}

const manifest = { v: V, hero: `photoHouse/hero-cover.webp` };
const imported = [];

for (const album of ALBUMS) {
  const images = importAlbum(album);
  manifest[album.slug] = images;
  imported.push({ ...album, images });
  fs.writeFileSync(
    path.join(ROOT, "services", `${album.slug}.html`),
    buildServicePage(album, images),
    "utf8",
  );
  console.log(album.slug, images.length);
}

fs.writeFileSync(
  path.join(ROOT, "data", "gallery-manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
  "utf8",
);

const albumMore = `(function () {
  var ALBUMS = ${JSON.stringify(
    imported.map((a) => ({
      id: a.id,
      href: `${a.slug}.html`,
      title: a.title,
      kicker: a.kicker,
      lead: a.lead,
      folder: a.slug,
      preview: `../photoHouse/${a.slug}/01.webp?${V}`,
    })),
    null,
    2,
  )};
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
})();
`;

fs.writeFileSync(path.join(ROOT, "album-more.js"), albumMore, "utf8");

const carouselItems = (images, alt, limit = 6) =>
  images.slice(0, limit).map((img) => ({
    image: `${img}?${V}`,
    alt,
  }));

const carouselJson = imported.map((a, idx) => ({
  album: a,
  tilt: idx % 2 === 0 ? "right" : "left",
  items: carouselItems(a.images, `${a.title} — Черный бриллиант`),
}));

fs.writeFileSync(
  path.join(ROOT, "data", "carousel-data.json"),
  JSON.stringify({ v: V, carousels: carouselJson }, null, 2),
  "utf8",
);

console.log("done", V);
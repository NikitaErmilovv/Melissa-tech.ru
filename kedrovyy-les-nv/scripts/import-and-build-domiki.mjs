import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_ROOT = "C:\\Users\\Никита\\Desktop\\Кедровый лес";
const V = "kedrovyy-les-photos-20261210";
const PHONES = { nikita: "+79195342087", mom: "+79526992413" };

/** @type {import('./houses-types.mjs').HouseDef[]} */
const HOUSES = [
  {
    id: "bilyard",
    slug: "dom-s-bilyardom",
    srcFolder: "Дом с бильярдом",
    title: "Дом с бильярдом",
    navShort: "С бильярдом",
    guests: "до 10 гостей",
    priceFrom: "от 9 000 ₽",
    priceNote: "за сутки · баня и чан по запросу",
    phone: PHONES.nikita,
    phoneDisplay: "+7 (919) 534-20-87",
    ownerLabel: "Никита",
    lead: "Просторный дом с бильярдной, баней и чаном — для компании друзей и семейного отдыха.",
    highlights: ["Бильярдная", "Баня и чан", "Большая гостиная"],
    order: 1,
  },
  {
    id: "u-lesa",
    slug: "dom-u-lesa",
    srcFolder: "Дом у леса",
    title: "Дом у леса",
    navShort: "У леса",
    guests: "до 8 гостей",
    priceFrom: "от 7 000 ₽",
    priceNote: "за сутки",
    phone: PHONES.mom,
    phoneDisplay: "+7 (952) 699-24-13",
    ownerLabel: "Елена",
    lead: "Уютный дом в окружении кедров: тишина, баня, чан и атмосферные фотозоны.",
    highlights: ["Лес рядом", "Баня и чан", "Фотозоны"],
    order: 2,
  },
  {
    id: "u-ozera",
    slug: "dom-u-ozera",
    srcFolder: "Дом у озера",
    title: "Дом у озера",
    navShort: "У озера",
    guests: "до 12 гостей",
    priceFrom: "от 8 500 ₽",
    priceNote: "за сутки · летом сапы у воды",
    phone: PHONES.mom,
    phoneDisplay: "+7 (952) 699-24-13",
    ownerLabel: "Елена",
    lead: "Дом у воды: релакс у озера, летом аренда сапов, зимой рядом горки и каток.",
    highlights: ["Вид на озеро", "Сапы летом", "Баня и чан"],
    order: 3,
  },
  {
    id: "kupel",
    slug: "dom-s-kupelyu",
    srcFolder: "Дом с купелью",
    title: "Дом с купелью",
    navShort: "С купелью",
    guests: "до 6 гостей",
    priceFrom: "от 7 500 ₽",
    priceNote: "за сутки",
    phone: PHONES.nikita,
    phoneDisplay: "+7 (919) 534-20-87",
    ownerLabel: "Никита",
    lead: "Компактный формат для пары или небольшой компании — купель, баня и уютный интерьер.",
    highlights: ["Купель", "Романтичный формат", "Баня"],
    order: 4,
  },
  {
    id: "drakon",
    slug: "dom-drakon",
    srcFolder: "Дом дракон",
    title: "Дом «Дракон»",
    navShort: "Дракон",
    guests: "до 14 гостей",
    priceFrom: "от 10 000 ₽",
    priceNote: "за сутки · большое волейбольное поле",
    phone: PHONES.mom,
    phoneDisplay: "+7 (952) 699-24-13",
    ownerLabel: "Елена",
    lead: "Большой дом с характером: простор для компании, поле для волейбола и яркий декор.",
    highlights: ["До 14 гостей", "Волейбольное поле", "Баня и чан"],
    order: 5,
  },
];

const BANQUET = {
  id: "banket",
  slug: "banketnyy-zal",
  title: "Банкетный зал",
  navShort: "Банкетный зал",
  guests: "до 40 гостей",
  priceFrom: "от 15 000 ₽",
  priceNote: "мероприятие · уточняйте программу",
  phone: PHONES.mom,
  phoneDisplay: "+7 (952) 699-24-13",
  ownerLabel: "Елена",
  lead: "Площадка для свадеб, девичников, мальчишников и праздников — декор и фотозоны на участке.",
  highlights: ["Свадьбы и праздники", "Фотозоны", "Большая посадка"],
  order: 6,
  /** copy from these slugs after import */
  photoBorrowFrom: ["dom-s-bilyardom", "dom-u-ozera", "dom-u-lesa"],
  photoBorrowCount: 8,
};

function listImages(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !f.endsWith(".crdownload"))
    .sort((a, b) => a.localeCompare(b, "ru"));
}

function copyHousePhotos(house) {
  const srcDir = path.join(SRC_ROOT, house.srcFolder);
  const destDir = path.join(ROOT, "photoHouse", "domiki", house.slug);
  fs.mkdirSync(destDir, { recursive: true });
  const files = listImages(srcDir);
  if (!files.length) {
    console.warn("no images:", house.srcFolder);
    return { all: [], inside: [], outside: [] };
  }
  const all = [];
  files.forEach((name, i) => {
    const num = String(i + 1).padStart(2, "0");
    const ext = path.extname(name).toLowerCase() === ".png" ? ".jpg" : path.extname(name).toLowerCase();
    const outName = `${num}${ext === ".jpeg" ? ".jpg" : ext}`;
    const dest = path.join(destDir, outName);
    fs.copyFileSync(path.join(srcDir, name), dest);
    all.push(`photoHouse/domiki/${house.slug}/${outName}`);
  });
  return {
    all,
    hero: all[0],
  };
}

function buildBanquetPhotos(borrowed) {
  const destDir = path.join(ROOT, "photoHouse", "domiki", BANQUET.slug);
  fs.mkdirSync(destDir, { recursive: true });
  const picked = [];
  for (const slug of BANQUET.photoBorrowFrom) {
    const dir = path.join(ROOT, "photoHouse", "domiki", slug);
    for (const f of listImages(dir).slice(0, 3)) {
      picked.push(path.join(dir, f));
    }
  }
  const unique = [...new Set(picked)].slice(0, BANQUET.photoBorrowCount);
  const all = [];
  unique.forEach((srcPath, i) => {
    const num = String(i + 1).padStart(2, "0");
    const dest = path.join(destDir, `${num}.jpg`);
    fs.copyFileSync(srcPath, dest);
    all.push(`photoHouse/domiki/${BANQUET.slug}/${num}.jpg`);
  });
  return { all, hero: all[0] || "" };
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
}

function guestMax(guests) {
  const m = String(guests || "").match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 14;
}

function bookingBlock(house, { isMain = false, kicker = "04 /  Бронь" } = {}) {
  const maxG = isMain ? 14 : guestMax(house.guests);
  const tel = house.phone;
  const telDisplay = house.phoneDisplay;
  const owner = house.ownerLabel;
  const houseField = isMain
    ? `<label class="span-2"><span>Домик</span>
        <select name="house" required></select>
      </label>`
    : `<input type="hidden" name="house" value="${esc(house.slug)}">`;
  const formAttrs = isMain
    ? `id="booking-form" data-max-guests="${maxG}"`
    : `id="booking-form" data-booking-house="${esc(house.slug)}" data-max-guests="${maxG}"`;
  const copyLead = isMain
    ? `<p>«Кедровый лес», Нижневартовск, пос. Кедровый. Выберите домик, даты и число гостей — заявку отправите в WhatsApp или Telegram на телефон ответственного за дом.</p>`
    : `<p>${esc(house.title)} · ${esc(house.guests)}. Укажите даты — заявку отправите в WhatsApp или Telegram на номер ${esc(owner)}.</p>`;
  const rates = isMain
    ? `<div class="booking-rate">
          <span>Проживание</span>
          <b>от 7 000 ₽</b>
          <small>точная цена зависит от домика и дат</small>
        </div>`
    : `<div class="booking-rate">
          <span>Проживание</span>
          <b>${esc(house.priceFrom)}</b>
          <small>${esc(house.priceNote)}</small>
        </div>`;
  return `<section class="section" id="booking">
  <div class="booking-grid">
    <div class="booking-copy">
      <div class="kicker">${kicker}</div>
      <h2><span class="title-kino-line">Выбрать</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">Даты</span><span class="brand-stack__script">и гостей</span></span></h2>
      ${copyLead}
      <div class="booking-rates">${rates}</div>
    </div>
    <form class="booking-form" ${formAttrs}>
      ${houseField}
      <label class="span-2"><span>Имя</span>
        <input name="name" type="text" autocomplete="name" required placeholder="Как к вам обращаться">
      </label>
      <label class="span-2"><span>Телефон</span>
        <input name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+7 (___) ___-__-__">
      </label>
      <label><span>Заезд</span>
        <input name="arrive" type="date" required>
      </label>
      <label><span>Выезд</span>
        <input name="depart" type="date" required>
      </label>
      <label class="span-2"><span>Гостей</span>
        <input name="guests" type="number" min="1" max="${maxG}" value="2" required>
      </label>
      <label class="span-2"><span>Комментарий</span>
        <textarea name="comment" placeholder="Поздний заезд, дети, баня и чан — что важно учесть"></textarea>
      </label>
      <div class="span-2 booking-actions">
        <button class="button" type="submit">ОТПРАВИТЬ ЗАЯВКУ</button>
        <a class="button dark" href="tel:${tel}">ПОЗВОНИТЬ</a>
      </div>
      <div class="span-2 booking-send" id="booking-send" hidden>
        <p class="booking-send-label">Куда отправить</p>
        <div class="booking-send-links">
          <a class="button" id="booking-send-wa" href="#" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a class="button dark" id="booking-send-tg" href="#" target="_blank" rel="noopener noreferrer">Telegram</a>
        </div>
        <p class="booking-send-note">Сообщение уйдёт на ${telDisplay} (${esc(owner)}).</p>
      </div>
      <p class="booking-error span-2" id="booking-error" role="status"></p>
    </form>
  </div>
</section>`;
}

function galleryBlock(images, title, altBase) {
  if (!images.length) return "";
  const alt = altBase || "Кедровый лес";
  const items = images
    .map(
      (rel) =>
        `    <a class="g g--media" href="../${rel}?${V}"><img data-src="../${rel}?${V}" alt="${esc(alt)}" loading="lazy" decoding="async"></a>`,
    )
    .join("\n");
  const titleHtml = title
    ? `  <h2 class="album-gallery-title">${esc(title)}</h2>\n`
    : "";
  return `<section class="section section--album-gallery album-gallery-block">
${titleHtml}  <div class="gallery gallery--portfolio">
${items}
  </div>
</section>`;
}

function buildHousePage(house, photoSets) {
  const rel = `../`;
  const hero = photoSets.hero || photoSets.all[0];
  const galleryImages =
    photoSets.all.length > 1 ? photoSets.all.slice(1) : photoSets.all;
  const album = galleryBlock(galleryImages, "", house.title);
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preload" href="${rel}fonts/Kino1909.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${rel}fonts/GreatVibes-Regular.woff2" as="font" type="font/woff2" crossorigin>
<meta name="robots" content="noindex, nofollow">
<title>${esc(house.title)} — Кедровый лес</title>
<link rel="stylesheet" href="${rel}styles.css?v=kedrovyy-les-domiki-20261210">
</head>
<body class="page-sub">
<nav class="site-nav">
  <div class="logo"><a href="${rel}index.html"><span class="brand-stack brand-stack--compact brand-stack--org-name"><span class="brand-stack__base">КЕДРОВЫЙ ЛЕС</span></span></a></div>
  <div class="links"><a href="${rel}index.html#domiki">Домики</a><a href="#booking">Бронь</a><a href="${rel}index.html#reviews">Отзывы</a><a href="${rel}index.html#contacts">Контакты</a></div>
  <div class="nav-actions"><a class="phone" href="tel:${house.phone}">${house.phoneDisplay}</a>
    <button class="nav-burger" type="button" aria-label="Открыть меню" aria-expanded="false"><span class="nav-burger-line"></span><span class="nav-burger-line"></span><span class="nav-burger-line"></span></button>
  </div>
  <div class="nav-mobile-menu"><a href="${rel}index.html#domiki">Домики</a><a href="#booking">Бронь</a><a href="${rel}index.html#reviews">Отзывы</a><a href="${rel}index.html#contacts">Контакты</a></div>
</nav>
<section class="subpage-hero subpage-hero--house">
  <img class="subpage-hero-photo" src="${rel}${hero}?${V}" alt="${esc(house.title)}" width="1600" height="900" fetchpriority="high" decoding="async">
  <div class="subpage-hero--house-scrim" aria-hidden="true"></div>
  <div class="subpage-hero--house-inner">
    <div class="kicker">Кедровый лес</div>
    <h1 class="page-title-solid"><span class="title-kino-line">${esc(house.title)}</span></h1>
    <p class="subpage-hero-lead">${esc(house.lead)}</p>
    <div class="house-meta">
      <div class="house-meta-item"><span>Гости</span><b>${esc(house.guests)}</b></div>
      <div class="house-meta-item"><span>Проживание</span><b>${esc(house.priceFrom)}</b><small>${esc(house.priceNote)}</small></div>
    </div>
    <div class="actions house-hero-actions">
      <a class="button" href="#booking">ЗАБРОНИРОВАТЬ</a>
      <a class="button dark" href="${rel}index.html#domiki">Все домики</a>
    </div>
    <p class="subpage-hero-meta">Бронь: ${esc(house.ownerLabel)} · <a href="tel:${house.phone}">${house.phoneDisplay}</a></p>
  </div>
</section>
${album}
${bookingBlock(house, { isMain: false })}
<section class="section section--album-crosslinks">
  <div class="actions"><a class="button" href="#booking">ЗАБРОНИРОВАТЬ</a><a class="button dark" href="${rel}index.html#contacts">Контакты</a></div>
</section>
<script src="${rel}contacts-config.js"></script>
<script src="${rel}houses-data.js"></script>
<script src="${rel}booking.js"></script>
<script src="${rel}nav.js?v=2"></script>
<script src="${rel}gallery-load.js?v=1"></script>
</body></html>
`;
}

const domikiDir = path.join(ROOT, "domiki");
fs.mkdirSync(domikiDir, { recursive: true });

if (process.argv.includes("--html-only")) {
  const manifestPath = path.join(ROOT, "data", "domiki-manifest.json");
  if (!fs.existsSync(manifestPath)) {
    console.error("no manifest");
    process.exit(1);
  }
  const saved = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  for (const house of saved.houses) {
    fs.writeFileSync(
      path.join(domikiDir, `${house.slug}.html`),
      buildHousePage(house, house),
      "utf8",
    );
    console.log("html", house.slug);
  }
  if (saved.banquet) {
    fs.writeFileSync(
      path.join(domikiDir, `${saved.banquet.slug}.html`),
      buildHousePage(saved.banquet, saved.banquet),
      "utf8",
    );
    console.log("html", saved.banquet.slug);
  }
  process.exit(0);
}

const manifest = { v: V, houses: [] };

for (const house of HOUSES) {
  const photoSets = copyHousePhotos(house);
  manifest.houses.push({ ...house, ...photoSets });
  fs.writeFileSync(path.join(domikiDir, `${house.slug}.html`), buildHousePage(house, photoSets), "utf8");
  console.log("built", house.slug, photoSets.all.length);
}

const banquetPhotos = buildBanquetPhotos();
manifest.banquet = { ...BANQUET, ...banquetPhotos };
fs.writeFileSync(path.join(domikiDir, `${BANQUET.slug}.html`), buildHousePage(BANQUET, banquetPhotos), "utf8");

fs.writeFileSync(path.join(ROOT, "data", "domiki-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
fs.writeFileSync(
  path.join(ROOT, "houses-data.js"),
  `window.KEDROVYY_LES_DOMIKI = ${JSON.stringify(manifest, null, 2)};\n`,
  "utf8",
);
console.log("done");
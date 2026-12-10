import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "domiki-manifest.json"), "utf8"));
const V = manifest.v;

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function carouselJson(images, alt, max = 6) {
  return JSON.stringify(
    images.slice(0, max).map((rel) => ({ image: `${rel}?${V}`, alt })),
  );
}

const allHouses = [...manifest.houses].sort((a, b) => a.order - b.order);

const rows = allHouses
  .map((h, i) => {
    const flip = i % 2 === 1 ? " album-row--flip" : "";
    const imgs = h.all?.length ? h.all : [];
    const carousel = carouselJson(imgs, `${h.title} — Кедровый лес`);
    return `    <article class="album-row${flip}" id="dom-${h.id}">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="${i % 2 ? "left" : "right"}" data-autoplay="false" data-label="${esc(h.title)}" data-href="domiki/${h.slug}.html">
        <script type="application/json" class="depth-carousel__items">${carousel}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">${esc(h.navShort)}</div>
        <h3 class="album-title"><span class="title-kino-line">${esc(h.title)}</span></h3>
        <p>${esc(h.lead)}</p>
        <div class="house-card-price"><b>${esc(h.priceFrom)}</b><span>${esc(h.guests)}</span><small>${esc(h.priceNote)}</small></div>
        <p class="house-card-phone">Бронь · ${esc(h.ownerLabel)}: <a href="tel:${h.phone}">${esc(h.phoneDisplay)}</a></p>
        <div class="actions">
          <a class="button" href="tel:${h.phone}">ЗАБРОНИРОВАТЬ</a>
          <a class="button dark" href="domiki/${h.slug}.html">ПОДРОБНЕЕ</a>
        </div>
      </div>
    </article>`;
  })
  .join("\n");

const eventImgs = (manifest.banquet?.all || []).slice(0, 2);
const eventGallery = eventImgs
  .map(
    (rel) =>
      `<a class="g g--media events-shot" href="${rel}?${V}"><img src="${rel}?${V}" alt="Праздники — Кедровый лес" loading="lazy" decoding="async"></a>`,
  )
  .join("\n");

let index = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

const newNav = `<div class="links"><a href="#domiki">Домики</a><a href="#reviews">Отзывы</a><a href="#contacts">Контакты</a></div>`;
index = index.replace(/<div class="links">[\s\S]*?<\/div>\s*<div class="nav-actions">/, `${newNav}\n  <div class="nav-actions">`);
index = index.replace(/<div class="nav-mobile-menu">[\s\S]*?<\/div>\s*<\/nav>/, `<div class="nav-mobile-menu">
    <a href="#domiki">Домики</a>
    <a href="#reviews">Отзывы</a>
    <a href="#contacts">Контакты</a>
  </div>
</nav>`);

index = index.replace(
  /<p>«Кедровый лес»[\s\S]*?<\/p>\s*<div class="actions">/,
  `<p>Отдых и релакс на природе в пос. Кедровый: несколько домов — для пары, семьи или большой компании. В каждом доме баня, чан и спальные места.</p>
      <div class="actions">`,
);

index = index.replace(
  /<section class="section" id="house-albums">[\s\S]*?<\/section>\s*<section class="section" id="reviews">/,
  `<section class="section" id="about">
  <div class="section-head">
    <div><div class="kicker">01 /  О комплексе</div><h2><span class="title-kino-line">Кедровый</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">лес</span><span class="brand-stack__script">для вас</span></span></h2></div>
    <p class="intro">Разные форматы отдыха на одной территории: уютные домики, большие площадки и банкетный зал. В каждом доме — баня, чан и спальные места; на участках декор и фотозоны.</p>
  </div>
</section>

<section class="section section--events" id="events">
  <div class="section-head">
    <div><div class="kicker">Мероприятия</div><h2><span class="title-kino-line">Свадьбы</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">и</span><span class="brand-stack__script">праздники</span></span></h2></div>
    <p class="intro">Банкетный зал и большие дома подходят для свадеб, девичников, мальчишников и корпоративов. На каждом участке — свой декор и фотозоны.</p>
  </div>
  <div class="events-gallery">${eventGallery}</div>
  <div class="actions" style="margin-top:24px"><a class="button" href="domiki/banketnyy-zal.html">БАНКЕТНЫЙ ЗАЛ</a></div>
</section>

<section class="section section--season" id="season">
  <div class="section-head">
    <div><div class="kicker">Сезон</div><h2><span class="title-kino-line">Зима</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">и</span><span class="brand-stack__script">лето</span></span></h2></div>
  </div>
  <div class="season-grid">
    <article class="season-card"><h3>Зима</h3><p>Горки и каток рядом с комплексом — активный отдых и фото на снегу, после — баня и чан в доме.</p></article>
    <article class="season-card"><h3>Лето</h3><p>Аренда сапов у озера (дом у озера), бассейн у дома с купелью, волейбольное поле у дома «Дракон».</p></article>
  </div>
</section>

<section class="section" id="domiki">
  <div class="section-head">
    <div><div class="kicker">02 /  Домики</div><h2><span class="title-kino-line">Выберите</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">свой</span><span class="brand-stack__script">дом</span></span></h2></div>
    <p class="intro">Пять домов и банкетный зал — цены и бронь на странице каждого объекта.</p>
  </div>
  <div class="album-list">
${rows}
  </div>
</section>

<section class="section" id="reviews">`,
);

index = index.replace(
  /<section class="section" id="reviews">[\s\S]*?<div class="kicker">02 \/  Отзывы<\/div>/,
  `<section class="section" id="reviews">
  <div class="section-head">
    <div><div class="kicker">03 /  Отзывы</div>`,
);

index = index.replace(/<section class="section" id="booking">[\s\S]*?<\/section>\s*<div class="site-bottom">/, `<div class="site-bottom">`);

index = index.replace(
  /<span class="kicker">04 \/  Локация<\/span>/,
  `<span class="kicker">04 /  Локация</span>`,
);

index = index.replace(
  /<div class="address-map-phones">[\s\S]*?<\/div>/,
  `<div class="address-map-phones">
              <a href="tel:+79195342087" class="address-map-phone">+7 (919) 534-20-87</a>
              <a href="tel:+79526992413" class="address-map-phone">+7 (952) 699-24-13</a>
            </div>
            <p class="address-map-muted-sm">Дома Никиты — первый номер; дома Елены и банкет — второй</p>`,
);

index = index.replace(
  /<link rel="stylesheet" href="styles\.css\?v=[^"]+"/,
  `<link rel="preload" as="image" href="photoHouse/hero-cover.jpg?v=${V}" fetchpriority="high">\n<link rel="stylesheet" href="styles.css?v=kedrovyy-les-domiki-20261210"`,
);

index = index.replace(/booking\.js[^"]*/, "");
index = index.replace(/<script src=""><\/script>\n?/, "");

fs.writeFileSync(path.join(ROOT, "index.html"), index, "utf8");
console.log("index.html updated");
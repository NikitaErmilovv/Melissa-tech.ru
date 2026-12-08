import fs from 'node:fs';
import path from 'node:path';
import { importSiteConfig, writeSiteConfig } from '../lib/import-site.mjs';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { prodDir, siteConfigPath, siteDir } from '../lib/repo.mjs';

const SOURCE = 'ns-house-omsk';

function digits10(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.length === 11 && d.startsWith('8')) return `7${d.slice(1)}`;
  if (d.length === 11 && d.startsWith('7')) return d;
  if (d.length === 10) return `7${d}`;
  return d;
}

function toTel(raw) {
  const d = digits10(raw);
  return d ? `+${d}` : '';
}

function toWa(raw) {
  return digits10(raw);
}

function phoneDisplay(tel) {
  const d = String(tel).replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('7')) {
    return `+7 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9, 11)}`;
  }
  return tel;
}

function bookingIntro(display, addressLine) {
  return `«${display}», ${addressLine}. Укажите даты и гостей — заявку отправите в WhatsApp или Telegram.`;
}

function walkHtmlFiles(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, name.name);
    if (name.isDirectory()) {
      if (name.name === 'node_modules' || name.name === 'vendor') continue;
      out.push(...walkHtmlFiles(full));
    } else if (name.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function patchNavPhoneTo2gis(dir, gisUrl) {
  const re = /<a class="phone" href="[^"]*">[^<]*<\/a>/g;
  const tag = `<a class="phone" href="${gisUrl}" target="_blank" rel="noopener noreferrer">2ГИС</a>`;
  for (const file of walkHtmlFiles(dir)) {
    let html = fs.readFileSync(file, 'utf8');
    if (!html.includes('class="phone"')) continue;
    const next = html.replace(re, tag);
    if (next !== html) fs.writeFileSync(file, next, 'utf8');
  }
}

function ensureClone(slug) {
  const target = siteDir(slug);
  if (fs.existsSync(target)) return;
  let src = siteDir(SOURCE);
  if (!fs.existsSync(src)) src = prodDir(SOURCE);
  if (!fs.existsSync(src)) throw new Error(`Нет эталона ${SOURCE}`);
  fs.cpSync(src, target, {
    recursive: true,
    filter: (srcPath) => {
      const base = path.basename(srcPath);
      if (base === 'site.config.json') return false;
      if (srcPath.includes(`${path.sep}node_modules${path.sep}`)) return false;
      return true;
    },
  });
}

const OLD_BOOKING =
  '«Ns house», Омская область, Садовод-1, 10-я аллея, 1310/1. Укажите даты и гостей — заявку отправите в WhatsApp или Telegram.';

const ORGS = [
  {
    slug: 'avanta-sheregesh',
    firmId: '70000001066713530',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001066713530',
    mapLat: 52.9442,
    mapLon: 87.9895,
    brand: { kino: 'АВАНТА', navStack: 'АВАНТА', displayPlain: 'Аванта', eyebrowCity: 'Шерегеш' },
    phone: '79112979114',
    addressLine: 'пгт Шерегеш',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      '«Аванта» в Шерегеше — гостевой дом для отдыха у горы. Напишите даты и число гостей — ответим в мессенджере или по телефону.',
  },
  {
    slug: 'ski-view-sheregesh',
    firmId: '70000001119649777',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001119649777',
    mapLat: 52.945113,
    mapLon: 87.994432,
    brand: { kino: 'SKI VIEW', navStack: 'SKI VIEW', displayPlain: 'Ski view', eyebrowCity: 'Шерегеш' },
    phone: '',
    nav2gisOnly: true,
    addressLine: 'пгт Шерегеш',
    hoursLine: 'Телефон в 2ГИС не указан · напишите через заявку или мессенджер после связи',
    heroParagraph:
      'Ski view в Шерегеше — размещение с видом на склон. Актуальные контакты и маршрут — в 2ГИС; в заявке укажите даты и гостей.',
  },
  {
    slug: 'lovigesh-sheregesh',
    firmId: '70000001098630016',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001098630016',
    mapLat: 52.9438,
    mapLon: 87.9865,
    brand: { kino: 'LOVIGESH', navStack: 'LOVIGESH', displayPlain: 'LoviGesh', eyebrowCity: 'Шерегеш' },
    phone: '79132906652',
    addressLine: 'пгт Шерегеш',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      'LoviGesh в Шерегеше — гостевой дом для зимнего и летнего отдыха. Бронирование по телефону или заявке в WhatsApp / Telegram.',
  },
  {
    slug: 'snezhnaya-sova-sheregesh',
    firmId: '70000001081903240',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001081903240',
    mapLat: 52.9455,
    mapLon: 87.9812,
    brand: { kino: 'СНЕЖНАЯ СОВА', navStack: 'СНЕЖНАЯ СОВА', displayPlain: 'Снежная сова', eyebrowCity: 'Шерегеш' },
    phone: '79069830057',
    addressLine: 'пгт Шерегеш',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      '«Снежная сова» в Шерегеше — уютный гостевой дом. Укажите в заявке даты, число гостей и пожелания — перезвоним или ответим в мессенджере.',
  },
  {
    slug: 'sherri-house-sheregesh',
    firmId: '70000001057484315',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001057484315',
    mapLat: 52.9428,
    mapLon: 87.9921,
    brand: { kino: 'SHERRI HOUSE', navStack: 'SHERRI HOUSE', displayPlain: 'Sherri house', eyebrowCity: 'Шерегеш' },
    phone: '79234750444',
    addressLine: 'пгт Шерегеш',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      'Sherri house в Шерегеше — дом для отдыха компанией и семьёй. Бронь по телефону или через форму на сайте.',
  },
  {
    slug: 'welcome-sheregesh',
    firmId: '70000001033500384',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001033500384',
    mapLat: 52.9402,
    mapLon: 87.9755,
    brand: { kino: 'WELCOME', navStack: 'WELCOME', displayPlain: 'Welcome', eyebrowCity: 'Шерегеш' },
    phone: '79039089966',
    phones: [
      { phone: '79039089966', label: 'Бронирование' },
      { phone: '79039416633', label: 'Доп. номер' },
    ],
    addressLine: 'пгт Шерегеш, ул. Строителей, 39',
    hoursLine: 'По предварительной записи · два контактных номера',
    heroParagraph:
      'Welcome на ул. Строителей, 39 в Шерегеше — гостевой дом. Позвоните на любой из номеров или оставьте заявку с датами и составом гостей.',
  },
  {
    slug: 'hay-gesh-sheregesh',
    firmId: '70000001110716629',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001110716629',
    mapLat: 52.93959,
    mapLon: 87.968937,
    brand: { kino: 'ХАЙ, ГЕШ', navStack: 'ХАЙ, ГЕШ', displayPlain: 'Хай, Геш', eyebrowCity: 'Шерегеш' },
    phone: '',
    nav2gisOnly: true,
    addressLine: 'пгт Шерегеш',
    hoursLine: 'Телефон в 2ГИС не указан · уточняйте бронь в 2ГИС',
    heroParagraph:
      '«Хай, Геш» в Шерегеше — гостевой дом у курорта. Контакты и маршрут на карте 2ГИС; в заявке можно указать желаемые даты.',
  },
  {
    slug: 'to-samoe-mesto-sheregesh',
    firmId: '70000001067937419',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001067937419',
    mapLat: 52.9461,
    mapLon: 87.9844,
    brand: { kino: 'TO SAMOE MESTO', navStack: 'TO SAMOE MESTO', displayPlain: 'To samoe mesto', eyebrowCity: 'Шерегеш' },
    phone: '79050778747',
    phones: [
      { phone: '79050778747', label: 'Бронирование' },
      { phone: '79511754488', label: 'Доп. номер' },
    ],
    addressLine: 'пгт Шерегеш',
    hoursLine: 'По предварительной записи · два номера для связи',
    heroParagraph:
      'To samoe mesto в Шерегеше — своё место для отдыха в горах. Два телефона для брони; в заявке укажите даты и число гостей.',
  },
  {
    slug: 'snowhill-sheregesh',
    firmId: '70000001079900056',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001079900056',
    mapLat: 52.9417,
    mapLon: 87.9968,
    brand: { kino: 'SNOWHILL', navStack: 'SNOWHILL', displayPlain: 'Snowhill', eyebrowCity: 'Шерегеш' },
    phone: '79911160167',
    addressLine: 'пгт Шерегеш',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      'Snowhill в Шерегеше — гостевой дом для катания и отдыха. Бронирование по телефону или в WhatsApp / Telegram через форму.',
  },
  {
    slug: 'mita-family-house-tyumen',
    firmId: '70000001090343466',
    gisFirm: 'https://2gis.ru/tyumen/firm/70000001090343466',
    mapLat: 57.152,
    mapLon: 65.527,
    brand: {
      kino: 'MITA FAMILY HOUSE',
      navStack: 'MITA FAMILY HOUSE',
      displayPlain: 'Mita_family_house',
      eyebrowCity: 'Тюмень',
    },
    phone: '79199457905',
    addressLine: 'Тюмень',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      'Mita_family_house в Тюмени — гостевой дом для семьи и компании. Напишите даты и число гостей — свяжемся для подтверждения брони.',
  },
  {
    slug: 'shum-eli-sheregesh',
    firmId: '70000001109610603',
    gisFirm:
      'https://2gis.ru/sheregesh/firm/70000001109610603',
    mapLat: 52.943937,
    mapLon: 87.999089,
    brand: { kino: 'SHUM.ELI', navStack: 'SHUM.ELI', displayPlain: 'Shum.Eli', eyebrowCity: 'Шерегеш' },
    phone: '79236141814',
    addressLine: 'пгт Шерегеш',
    hoursLine: 'По предварительной записи · также на Яндекс Картах',
    heroParagraph:
      'Shum.Eli в Шерегеше — гостевой дом (на Яндекс Картах; точка также в 2ГИС). Бронь по телефону или заявке на сайте.',
  },
];

function buildPhones(org, tel) {
  if (org.phones?.length) {
    return org.phones.map((p) => {
      const t = toTel(p.phone);
      return { label: p.label || 'Бронирование', name: '', tel: t, display: phoneDisplay(t) };
    });
  }
  if (!tel) return [];
  return [{ label: 'Бронирование', name: '', tel, display: phoneDisplay(tel) }];
}

for (const org of ORGS) {
  ensureClone(org.slug);
  const cfg = importSiteConfig(org.slug);
  const tel = toTel(org.phone);
  const display = org.brand.displayPlain;
  const phones = buildPhones(org, tel);
  const phoneLine = phones.map((p) => p.display).join(' и ');
  const primaryTel = phones[0]?.tel || '';

  cfg.slug = org.slug;
  cfg.templateId = 'river-home';
  cfg.brand = { ...cfg.brand, ...org.brand };
  cfg.seo = { title: `${display} — гостевой дом`, titleAuto: false };
  cfg.contacts = {
    ...cfg.contacts,
    addressLine: org.addressLine,
    hoursLine: org.hoursLine,
    mapLat: org.mapLat,
    mapLon: org.mapLon,
    gisFirm: org.gisFirm,
    firmId: org.firmId,
    email: '',
    phones,
  };
  cfg.nav = {
    phoneTel: org.nav2gisOnly ? '' : primaryTel,
    phoneDisplay: org.nav2gisOnly ? '' : phoneDisplay(primaryTel),
  };
  cfg.messengers = {
    wa: org.nav2gisOnly ? '' : toWa(org.phone || org.phones?.[0]?.phone),
    tg: org.nav2gisOnly ? '' : tel || toTel(org.phones?.[0]?.phone),
    defaultMessage: `Здравствуйте! Хочу забронировать ${display}.`,
    messageAuto: false,
  };
  cfg.hero = { paragraph: org.heroParagraph, imageAlt: `${display}, ${org.addressLine}` };
  cfg.stats = { mode: 'по записи', reviewsCount: '0', rating: '5' };
  cfg.gallery = { ...cfg.gallery, hero: 'photoHouse/hero-cover.jpg', cacheQuery: `?v=${org.slug}-studio` };
  cfg.reviews = {
    meta: {
      source: '2GIS snapshot (pending)',
      firmId: org.firmId,
      snapshotAt: new Date().toISOString().slice(0, 10),
      rating: 5,
      ratingsCount: 0,
      carouselCount: 0,
    },
    items: [],
  };
  cfg.studio = { managed: true, createdAt: new Date().toISOString(), fromTemplate: `clone:${SOURCE}` };

  const q = cfg.gallery.cacheQuery;
  for (const album of cfg.albums || []) {
    for (const f of album.files || []) {
      f.alt = `${album.label || 'Фото'} — ${display}`;
      if (f.path && !String(f.path).includes(org.slug)) {
        f.path = String(f.path).replace(/\?v=[^"\\]*/g, '');
        if (!String(f.path).includes('?')) f.path += q;
      }
    }
  }
  for (const block of cfg.carousels || []) {
    for (const it of block.items || []) {
      it.alt = `${block.label} — ${display}`;
      if (it.image && !String(it.image).includes(org.slug)) {
        it.image = String(it.image).replace(/\?v=[^"\\]*/g, '');
        if (!String(it.image).includes('?')) it.image += q;
      }
    }
  }

  cfg.sync = cfg.sync || { lastPairs: [], snapshot: {} };
  cfg.sync.lastPairs = [
    ...(cfg.sync.lastPairs || []),
    [OLD_BOOKING, bookingIntro(display, org.addressLine)],
    ['Здравствуйте! Хочу забронировать Ns house.', cfg.messengers.defaultMessage],
    ['Ns house', display],
    ['NS HOUSE', org.brand.kino],
    ['Омский район', org.brand.eyebrowCity],
    ['Омская область, Садовод-1, 10-я аллея, 1310/1', org.addressLine],
    ['+7 (913) 629-39-00', phoneLine || '2ГИС'],
    ['+79136293900', primaryTel || ''],
    ['https://2gis.ru/omsk/firm/70000001094594963', org.gisFirm],
    ['nshouseomsk@yandex.ru', ''],
    ['Круглосуточно · бронь по телефону', org.hoursLine],
    ['Сообщение уйдёт на +7 (913) 629-39-00 — номер из 2ГИС.', phoneLine ? `Сообщение уйдёт на ${phoneLine} — номер из 2ГИС.` : 'Контакты для мессенджеров уточняйте в 2ГИС.'],
    ['Ждём вас: Омская область, Садовод-1, 10-я аллея, 1310/1. Адрес и маршрут — в 2ГИС.', `Ждём вас: ${org.addressLine}. Адрес и маршрут — в 2ГИС.`],
  ];

  applySiteConfig(cfg);
  if (org.nav2gisOnly) patchNavPhoneTo2gis(siteDir(org.slug), org.gisFirm);
  writeSiteConfig(org.slug, cfg);
  console.log('OK', org.slug);
}

console.log('Done', ORGS.length);
import fs from 'node:fs';
import path from 'node:path';
import { importSiteConfig, writeSiteConfig } from '../lib/import-site.mjs';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { prodDir, siteDir } from '../lib/repo.mjs';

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

/** firmId, coords, phones from 2GIS catalog (2026-12-13). */
const ORGS = [
  {
    slug: 'na-kedrovoy-sheregesh',
    firmId: '70000001059293796',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001059293796',
    mapLat: 52.940653,
    mapLon: 87.988822,
    brand: { kino: 'НА КЕДРОВОЙ', navStack: 'НА КЕДРОВОЙ', displayPlain: 'На Кедровой', eyebrowCity: 'Шерегеш' },
    phone: '79130674979',
    addressLine: 'пгт Шерегеш, Кедровая улица, 43',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      '«На Кедровой» в Шерегеше — усадьба для отдыха у курорта. Укажите даты и число гостей — ответим в мессенджере или по телефону.',
  },
  {
    slug: 'family-shale-krasnoyarsk',
    firmId: '70000001068257707',
    gisFirm: 'https://2gis.ru/krasnoyarsk/firm/70000001068257707',
    mapLat: 56.103623,
    mapLon: 92.726418,
    brand: { kino: 'FAMILY SHALE', navStack: 'FAMILY SHALE', displayPlain: 'Family shale', eyebrowCity: 'Красноярский край' },
    phone: '79082000756',
    addressLine: 'Красноярский край, Калиновая улица, 5',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      'Family shale — гостевой дом для спокойного отдыха. Бронирование по телефону или заявке в WhatsApp / Telegram.',
  },
  {
    slug: 'yurty-shalo-krasnoyarsk',
    firmId: '70000001082623274',
    gisFirm: 'https://2gis.ru/krasnoyarsk/firm/70000001082623274',
    mapLat: 55.714237,
    mapLon: 93.721099,
    brand: { kino: 'ЮРТЫ ШАЛО', navStack: 'ЮРТЫ ШАЛО', displayPlain: 'Юрты Шало', eyebrowCity: 'Красноярский край' },
    phone: '79233199561',
    addressLine: 'Красноярский край · маршрут и адрес в 2ГИС',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      '«Юрты Шало» — размещение в юртах. Уточните адрес и свободные даты в 2ГИС или оставьте заявку на сайте.',
  },
  {
    slug: 'garmoniya-barnaul',
    firmId: '70000001052309429',
    gisFirm: 'https://2gis.ru/barnaul/firm/70000001052309429',
    mapLat: 53.353423,
    mapLon: 83.543573,
    brand: { kino: 'ГАРМОНИЯ', navStack: 'ГАРМОНИЯ', displayPlain: 'Гармония', eyebrowCity: 'Барнаул' },
    phone: '79836030521',
    addressLine: 'Барнаул, Кленовая улица, 108',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      '«Гармония» — усадьба и гостевой дом в Барнауле. Напишите даты и состав гостей — подтвердим бронь.',
  },
  {
    slug: 'belaya-vorona-barnaul',
    firmId: '70000001056734074',
    gisFirm: 'https://2gis.ru/barnaul/firm/70000001056734074',
    mapLat: 53.324583,
    mapLon: 83.689165,
    brand: { kino: 'БЕЛАЯ ВОРОНА', navStack: 'БЕЛАЯ ВОРОНА', displayPlain: 'Белая ворона', eyebrowCity: 'Барнаул' },
    phones: [
      { phone: '79132101608', label: 'Бронирование' },
      { phone: '73852601608', label: 'Городской' },
    ],
    phone: '79132101608',
    addressLine: 'Барнаул, Власихинская улица, 67а к2',
    hoursLine: 'По предварительной записи · два номера для связи',
    heroParagraph:
      '«Белая ворона» — городская усадьба в Барнауле. Позвоните или оставьте заявку с датами и числом гостей.',
  },
  {
    slug: 'dro-dom-krasnoyarsk',
    firmId: '70000001082865049',
    gisFirm: 'https://2gis.ru/krasnoyarsk/firm/70000001082865049',
    mapLat: 56.094154,
    mapLon: 92.749589,
    brand: { kino: 'DRO.DOM', navStack: 'DRO.DOM', displayPlain: 'Dro.Dom', eyebrowCity: 'Красноярск' },
    phone: '79130414296',
    addressLine: 'Красноярск, Московская улица, 105',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      'Dro.Dom — гостевой дом в Красноярске. Бронь по телефону или через форму на сайте.',
  },
  {
    slug: 'zapasnoy-aerodrom-ekb',
    firmId: '70000001113256496',
    gisFirm: 'https://2gis.ru/ekaterinburg/firm/70000001113256496',
    mapLat: 56.687177,
    mapLon: 60.470957,
    brand: { kino: 'ЗАПАСНОЙ АЭРОДРОМ', navStack: 'ЗАПАСНОЙ АЭРОДРОМ', displayPlain: 'Запасной Аэродром', eyebrowCity: 'Екатеринбург' },
    phone: '79504414952',
    addressLine: 'Екатеринбург, Полевской тракт, 23/71ж/2',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      '«Запасной Аэродром» — площадка для отдыха и мероприятий. Укажите даты в заявке — свяжемся для брони.',
  },
  {
    slug: 'hvoya-glemping-krasnoyarsk',
    firmId: '70000001104972038',
    gisFirm: 'https://2gis.ru/krasnoyarsk/firm/70000001104972038',
    mapLat: 56.276869,
    mapLon: 92.586647,
    brand: { kino: 'ХВОЯ', navStack: 'ХВОЯ', displayPlain: 'Хвоя', eyebrowCity: 'Красноярский край' },
    phone: '79135366592',
    addressLine: 'Красноярский край, Цветочная улица, 17',
    hoursLine: 'По предварительной записи · глэмпинг',
    heroParagraph:
      '«Хвоя» — глэмпинг на природе. Напишите желаемые даты и число гостей — ответим в мессенджере.',
  },
  {
    slug: 'semeynyy-ochag-krasnoyarsk',
    firmId: '70000001104993613',
    gisFirm: 'https://2gis.ru/krasnoyarsk/firm/70000001104993613',
    mapLat: 56.029744,
    mapLon: 92.724111,
    brand: { kino: 'СЕМЕЙНЫЙ ОЧАГ', navStack: 'СЕМЕЙНЫЙ ОЧАГ', displayPlain: 'Семейный очаг', eyebrowCity: 'Красноярск' },
    phone: '79232809981',
    addressLine: 'Красноярск, Елены Стасовой улица, 56а/138',
    hoursLine: 'По предварительной записи · бронь по телефону',
    heroParagraph:
      '«Семейный очаг» — гостевой дом для семьи и компании. Бронирование по телефону или заявке на сайте.',
  },
  {
    slug: 'lipa-dom-otdyha-perm',
    firmId: '70000001081040629',
    gisFirm: 'https://2gis.ru/perm/firm/70000001081040629',
    mapLat: 57.893541,
    mapLon: 56.363897,
    brand: { kino: 'ЛИПА', navStack: 'ЛИПА', displayPlain: 'Липа', eyebrowCity: 'Пермский край' },
    phone: '79125857164',
    addressLine: 'Пермский край, 10-я линия, 30',
    hoursLine: 'По предварительной записи · дом отдыха',
    heroParagraph:
      '«Липа» — дом отдыха для выходных и праздников. Укажите даты и гостей — перезвоним или ответим в мессенджере.',
  },
];

export const NS_HOUSE_BATCH_11_REGIONS_SLUGS = ORGS.map((o) => o.slug);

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
    ['Ns house', display],
    ['NS HOUSE', org.brand.navStack],
  ];

  applySiteConfig(cfg);
  if (org.nav2gisOnly) patchNavPhoneTo2gis(siteDir(org.slug), org.gisFirm);
  writeSiteConfig(org.slug, cfg);
  console.log('OK', org.slug);
}

console.log('Done', ORGS.length);
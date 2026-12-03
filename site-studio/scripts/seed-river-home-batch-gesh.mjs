import fs from 'node:fs';
import path from 'node:path';
import { importSiteConfig, writeSiteConfig } from '../lib/import-site.mjs';
import { applySiteConfig } from '../lib/apply-river-home.mjs';
import { siteDir, siteConfigPath } from '../lib/repo.mjs';

const SOURCE = 'dom-otdyha-tyumen-grush';

function digits10(phone) {
  const d = String(phone).replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('8')) return `7${d.slice(1)}`;
  if (d.length === 11 && d.startsWith('7')) return d;
  if (d.length === 10) return `7${d}`;
  return d;
}

function toTel(raw) {
  const d = digits10(raw);
  return d ? `+${d}` : raw;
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

const ORGS = [
  {
    slug: 'kedrovaya-banka-surgut',
    firmId: '70000001112476801',
    gisFirm: 'https://2gis.ru/surgut/firm/70000001112476801',
    mapLat: 61.370244,
    mapLon: 73.747414,
    brand: { kino: 'КЕДРОВАЯ БАНЬКА', navStack: 'КЕДРОВАЯ БАНЬКА', displayPlain: 'Кедровая банька', eyebrowCity: 'Сургут' },
    phone: '89227988086',
    phones: [
      { phone: '89227988086', label: 'Бронирование' },
      { phone: '89825327266', label: 'Доп. номер' },
    ],
    addressLine: 'Сургут, 1-я улица, 29',
    hoursLine: 'По предварительной записи · бронь по телефону',
    stats: { mode: 'по записи', reviewsCount: '10', rating: '5' },
    heroParagraph: '«Кедровая банька» в Сургуте — гостевой дом с баней. Два контактных номера; в заявке укажите даты, число гостей и удобный телефон.',
  },
  {
    slug: 'pravilnaya-dacha-tyumen',
    firmId: '70000001095471718',
    gisFirm: 'https://2gis.ru/tyumen/firm/70000001095471718',
    mapLat: 57.27275,
    mapLon: 65.533286,
    brand: { kino: 'ПРАВИЛЬНАЯ ДАЧА', navStack: 'ПРАВИЛЬНАЯ ДАЧА', displayPlain: 'Правильная дача', eyebrowCity: 'Тюмень' },
    phone: '89129245277',
    addressLine: 'Тюмень, 12-я Западная, 2536',
    hoursLine: 'По предварительной записи · бронь по телефону',
    stats: { mode: 'по записи', reviewsCount: '33', rating: '5' },
    heroParagraph: '«Правильная дача» в Тюмени на 12-й Западной — загородный дом для отдыха компанией. Даты и стоимость уточняйте по телефону или в заявке.',
  },
  {
    slug: 'serebryanyy-istochnik-artybash',
    firmId: '70000001081141514',
    gisFirm: 'https://2gis.ru/gornoaltaysk/firm/70000001081141514',
    mapLat: 51.79547,
    mapLon: 87.26057,
    brand: { kino: 'СЕРЕБРЯНЫЙ ИСТОЧНИК', navStack: 'СЕРЕБРЯНЫЙ ИСТОЧНИК', displayPlain: 'Серебряный источник', eyebrowCity: 'с. Артыбаш' },
    phone: '89147703282',
    addressLine: 'с. Артыбаш, Телецкое озеро, Серебряная улица, 6',
    hoursLine: 'По предварительной записи · бронь по телефону',
    stats: { mode: 'по записи', reviewsCount: '70', rating: '4.9' },
    heroParagraph: '«Серебряный источник» в с. Артыбаш на Телецком озере — гостевой дом на Серебряной, 6. Напишите даты и число гостей — перезвоним и подтвердим бронь.',
  },
  {
    slug: 'rubin-gesh-sheregesh',
    firmId: '70000001063829697',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001063829697',
    mapLat: 52.946904,
    mapLon: 87.987432,
    brand: { kino: 'RUBIN GESH', navStack: 'RUBIN GESH', displayPlain: 'Rubin_gesh', eyebrowCity: 'Шерегеш' },
    phone: '89131382446',
    addressLine: 'пгт Шерегеш, ул. Рябиновая, 29 и 29а',
    hoursLine: 'По предварительной записи · два дома на Рябиновой',
    stats: { mode: 'по записи', reviewsCount: '9', rating: '5' },
    heroParagraph: 'Rubin_gesh в Шерегеше — два дома на ул. Рябиновой, 29 и 29а. В заявке напишите, какой дом смотрите, даты и число гостей.',
  },
  {
    slug: 'v-skazke-sheregesh',
    firmId: '70000001090697720',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001090697720',
    mapLat: 52.951135,
    mapLon: 88.002563,
    brand: { kino: 'В СКАЗКЕ', navStack: 'В СКАЗКЕ', displayPlain: 'В сказке', eyebrowCity: 'Шерегеш' },
    phone: '89234651717',
    addressLine: 'пгт Шерегеш, Ореховая улица, 94',
    hoursLine: 'По предварительной записи · бронь по телефону',
    stats: { mode: 'по записи', reviewsCount: '6', rating: '5' },
    heroParagraph: '«В сказке» в Шерегеше на Ореховой, 94 — аренда коттеджа. Укажите даты и состав компании, заявку отправите в WhatsApp или Telegram.',
  },
  {
    slug: 'chernyy-brilliant-sheregesh',
    firmId: '70000001082768073',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001082768073',
    mapLat: 52.947883,
    mapLon: 87.978044,
    brand: { kino: 'ЧЕРНЫЙ БРИЛЛИАНТ', navStack: 'ЧЕРНЫЙ БРИЛЛИАНТ', displayPlain: 'Черный бриллиант', eyebrowCity: 'Шерегеш' },
    phone: '89089517790',
    phones: [
      { phone: '89089517790', label: 'Бронирование' },
      { phone: '89515921494', label: 'Доп. номер' },
    ],
    addressLine: 'пгт Шерегеш, Свободная улица, 60а',
    hoursLine: 'По предварительной записи · бронь по телефону',
    stats: { mode: 'по записи', reviewsCount: '7', rating: '4.8' },
    heroParagraph: '«Черный бриллиант» в Шерегеше на Свободной, 60а. Два телефона для брони; в сообщении укажите даты и число гостей.',
  },
  {
    slug: 'sherlock-home-sheregesh',
    firmId: '70000001056735351',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001056735351',
    mapLat: 52.951574,
    mapLon: 87.980855,
    brand: { kino: 'SHERLOCK HOME', navStack: 'SHERLOCK HOME', displayPlain: 'Sherlock home', eyebrowCity: 'Шерегеш' },
    phone: '89133024887',
    addressLine: 'пгт Шерегеш, Хвойная улица, 14',
    hoursLine: 'По предварительной записи · бронь по телефону',
    stats: { mode: 'по записи', reviewsCount: '32', rating: '4.8' },
    heroParagraph: 'Sherlock home в Шерегеше на Хвойной, 14 — гостевой дом. Напишите даты заезда и сколько вас будет — подтвердим наличие.',
  },
  {
    slug: 'sasha-gesh-sheregesh',
    firmId: '70000001065959635',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001065959635',
    mapLat: 52.943743,
    mapLon: 87.986309,
    brand: { kino: 'SASHA GESH', navStack: 'SASHA GESH', displayPlain: 'Sasha gesh', eyebrowCity: 'Шерегеш' },
    phone: '89537601224',
    addressLine: 'пгт Шерегеш, ул. Шахтёров, 28 и ул. Рябиновая, 53',
    hoursLine: 'По предварительной записи · два адреса',
    stats: { mode: 'по записи', reviewsCount: '135', rating: '4.7' },
    heroParagraph: 'Sasha gesh в Шерегеше — дома на ул. Шахтёров, 28 и ул. Рябиновой, 53. В заявке напишите, какой адрес смотрите, даты и число гостей.',
  },
  {
    slug: 'medzhik-taym-barnaul',
    firmId: '70000001083772191',
    gisFirm: 'https://2gis.ru/barnaul/firm/70000001083772191',
    mapLat: 53.328368,
    mapLon: 83.779671,
    brand: { kino: 'МЕДЖИК ТАЙМ', navStack: 'МЕДЖИК ТАЙМ', displayPlain: 'Меджик Тайм', eyebrowCity: 'Барнаул' },
    phone: '89836083011',
    addressLine: 'Барнаул, переулок Радищева, 15',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '39', rating: '4.8' },
    heroParagraph:
      '«Меджик Тайм» в Барнауле на переулке Радищева, 15 — гостевой дом для отдыха и мероприятий. Укажите даты и число гостей в заявке, перезвоним и подтвердим бронь.',
  },
  {
    slug: 'snegiri-sheregesh',
    firmId: '70000001082848752',
    gisFirm: 'https://2gis.ru/sheregesh/firm/70000001082848752',
    mapLat: 52.944564,
    mapLon: 87.996455,
    brand: { kino: 'СНЕГИРИ', navStack: 'СНЕГИРИ', displayPlain: 'Снегири', eyebrowCity: 'Шерегеш' },
    phone: '89132922452',
    addressLine: 'пгт Шерегеш, Рябиновая улица, 130',
    hoursLine: 'По предварительной записи · бронь по телефону',
    stats: { mode: 'по записи', reviewsCount: '11', rating: '4.9' },
    heroParagraph: '«Снегири» в Шерегеше на Рябиновой, 130. Бронь по телефону или заявкой: укажите даты и состав компании.',
  },
];

function ensureClone(slug) {
  const target = siteDir(slug);
  if (fs.existsSync(target)) return;
  const src = siteDir(SOURCE);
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
  '«Дом отдыха», Тюмень, Грушевая 84.9. Укажите даты и гостей — заявку отправите в WhatsApp или Telegram.';
const OLD_PRICE = '12 000 ₽';
const OLD_PRICE_NOTE = 'за сутки · до 6 гостей в базовой цене, доп. гости по согласованию';
const NEW_PRICE = 'По запросу';
const NEW_PRICE_NOTE = 'стоимость и число гостей — уточняйте по телефону';

function buildPhones(org, tel) {
  if (org.phones?.length) {
    return org.phones.map((p) => {
      const t = toTel(p.phone);
      return { label: p.label || 'Бронирование', name: '', tel: t, display: phoneDisplay(t) };
    });
  }
  return [{ label: 'Бронирование', name: '', tel, display: phoneDisplay(tel) }];
}

for (const org of ORGS) {
  ensureClone(org.slug);
  const cfg = importSiteConfig(org.slug);
  const tel = toTel(org.phone);
  const display = org.brand.displayPlain;
  const phones = buildPhones(org, tel);
  const phoneLine = phones.map((p) => p.display).join(' и ');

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
  cfg.nav = { phoneTel: tel, phoneDisplay: phoneDisplay(tel) };
  cfg.messengers = {
    wa: toWa(org.phone),
    tg: tel,
    defaultMessage: `Здравствуйте! Хочу забронировать ${display}.`,
    messageAuto: false,
  };
  cfg.hero = { paragraph: org.heroParagraph, imageAlt: `${display}, ${org.addressLine}` };
  cfg.stats = org.stats;
  cfg.gallery = { ...cfg.gallery, hero: 'photoHouse/hero-cover.jpg', cacheQuery: `?v=${org.slug}-studio` };
  const prevCfgPath = siteConfigPath(org.slug);
  const prevReviews =
    fs.existsSync(prevCfgPath) && JSON.parse(fs.readFileSync(prevCfgPath, 'utf8')).reviews?.items?.length
      ? JSON.parse(fs.readFileSync(prevCfgPath, 'utf8')).reviews
      : null;
  cfg.reviews = prevReviews || {
    meta: {
      source: '2GIS snapshot (static, placeholder)',
      firmId: org.firmId,
      snapshotAt: new Date().toISOString().slice(0, 10),
      rating: Number(org.stats.rating),
      ratingsCount: Number(org.stats.reviewsCount),
      carouselCount: 0,
    },
    items: [],
  };
  cfg.studio = { managed: true, createdAt: new Date().toISOString(), fromTemplate: `clone:${SOURCE}` };
  cfg.pricing = { dailyRub: null, dailyNote: NEW_PRICE_NOTE };

  const q = cfg.gallery.cacheQuery;
  for (const album of cfg.albums || []) {
    for (const f of album.files || []) {
      f.alt = `${album.label || 'Фото'} — ${display}`;
      if (f.path && !f.path.includes(org.slug)) {
        f.path = f.path.replace(/\?v=[^"\\]*/g, '');
        if (!f.path.includes('?')) f.path += q;
      }
    }
  }
  for (const block of cfg.carousels || []) {
    for (const it of block.items || []) {
      it.alt = `${block.label} — ${display}`;
      if (it.image && !String(it.image).includes(org.slug)) {
        it.image = it.image.replace(/\?v=[^"\\]*/g, '');
        if (!String(it.image).includes('?')) it.image += q;
      }
    }
  }

  cfg.sync = cfg.sync || { lastPairs: [], snapshot: {} };
  cfg.sync.lastPairs = [
    ...(cfg.sync.lastPairs || []),
    [OLD_BOOKING, bookingIntro(display, org.addressLine)],
    [OLD_PRICE, NEW_PRICE],
    [OLD_PRICE_NOTE, NEW_PRICE_NOTE],
    ['Сообщение уйдёт на +7 (982) 914-32-47 — номер из 2ГИС.', `Сообщение уйдёт на ${phoneLine} — номер из 2ГИС.`],
    ['Ждём вас: Тюмень, Грушевая улица, 85 (СНТ Березняки).', `Ждём вас: ${org.addressLine}.`],
    ['Дом отдыха', display],
    ['ДОМ ОТДЫХА', org.brand.kino],
    ['Тюмень · Березняки', org.brand.eyebrowCity],
  ];

  applySiteConfig(cfg);
  writeSiteConfig(org.slug, cfg);
  console.log('OK', org.slug);
}

console.log('Done', ORGS.length);

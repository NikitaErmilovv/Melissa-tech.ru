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

/** @type {Array<{
 *   slug: string;
 *   firmId: string;
 *   gisFirm: string;
 *   mapLat: number;
 *   mapLon: number;
 *   brand: object;
 *   phone: string;
 *   phoneExtra?: string;
 *   phones?: Array<{ phone: string; label?: string }>;
 *   addressLine: string;
 *   hoursLine: string;
 *   stats: { mode: string; reviewsCount: string; rating: string };
 *   heroParagraph: string;
 *   email?: string;
 * }>} */
const ORGS = [
  {
    slug: 'siyay-dusha-omsk',
    firmId: '70000001083767271',
    gisFirm: 'https://2gis.ru/omsk/firm/70000001083767271',
    mapLat: 54.939439,
    mapLon: 73.418242,
    brand: {
      kino: 'СИЯЙ ДУША',
      navStack: 'СИЯЙ ДУША',
      displayPlain: 'Сияй Душа',
      eyebrowCity: 'Омск',
    },
    phone: '89503316610',
    addressLine: 'Омск, 13-я Рабочая улица, 8Б (Октябрьский округ)',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '121', rating: '4.8' },
    heroParagraph:
      '«Сияй Душа» в Омске — загородный дом и банный комплекс для отдыха, праздников и больших компаний. Часто проводят свадьбы и торжества: напишите даты, число гостей и формат мероприятия — подскажем по площадке, рассадке и доп. услугам. Бронирование круглосуточно.',
  },
  {
    slug: 'dream-house-omsk',
    firmId: '70000001118510711',
    gisFirm: 'https://2gis.ru/omsk/firm/70000001118510711',
    mapLat: 55.048987,
    mapLon: 73.285227,
    brand: {
      kino: 'DREAM HOUSE',
      navStack: 'DREAM HOUSE',
      displayPlain: 'Dream House',
      eyebrowCity: 'Омск · СНТ Строитель',
    },
    phone: '89131436423',
    addressLine: 'Омск, СНТ Строитель, 878 (Советский округ)',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '14', rating: '5' },
    heroParagraph:
      'Dream House — большой загородный дом в СНТ «Строитель» для компаний и семейного отдыха. Уточняйте вместимость и цены по телефону. С 1 декабря горячий бассейн не работает — спросите про альтернативы в бронировании.',
  },
  {
    slug: 'domik-na-lugovoy-omsk',
    firmId: '70000001119156780',
    gisFirm: 'https://2gis.ru/omsk/firm/70000001119156780',
    mapLat: 55.091037,
    mapLon: 73.484638,
    brand: {
      kino: 'ДОМИК НА ЛУГОВОЙ',
      navStack: 'ДОМИК НА ЛУГОВОЙ',
      displayPlain: 'Домик на Луговой',
      eyebrowCity: 'с. Пушкино',
    },
    phone: '89040742432',
    addressLine: 'Омская область, с. Пушкино, Луговая улица, 1',
    hoursLine: 'Круглосуточно · по предварительной записи',
    stats: { mode: '24–7', reviewsCount: '7', rating: '5' },
    heroParagraph:
      'Уютный «Домик на Луговой» в с. Пушкино — аренда коттеджа для выходных и мероприятий. Онлайн-бронь через Rently; на сайте можно оставить заявку в WhatsApp или Telegram. Стоимость и даты — по согласованию с хозяевами.',
  },
  {
    slug: 'ns-house-omsk',
    firmId: '70000001094594963',
    gisFirm: 'https://2gis.ru/omsk/firm/70000001094594963',
    mapLat: 55.036142,
    mapLon: 73.348461,
    brand: {
      kino: 'NS HOUSE',
      navStack: 'NS HOUSE',
      displayPlain: 'Ns house',
      eyebrowCity: 'Омский район',
    },
    phone: '89136293900',
    email: 'nshouseomsk@yandex.ru',
    addressLine: 'Омская область, Садовод-1, 10-я аллея, 1310/1',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '108', rating: '5' },
    heroParagraph:
      'Гостевой дом Ns house в Садовод-1 — спокойный загородный отдых в Омском районе. Круглосуточное бронирование по телефону или в мессенджерах.',
  },
  {
    slug: 'shale-v-boru-omsk',
    firmId: '70000001105429679',
    gisFirm: 'https://2gis.ru/omsk/firm/70000001105429679',
    mapLat: 55.248032,
    mapLon: 73.036601,
    brand: {
      kino: 'ШАЛЕ В БОРУ',
      navStack: 'ШАЛЕ В БОРУ',
      displayPlain: 'Шале в бору',
      eyebrowCity: 'дп. Чернолучинский',
    },
    phone: '89136001730',
    addressLine: 'Омская область, дп. Чернолучинский, Южная улица, 4',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '19', rating: '5' },
    heroParagraph:
      '«Шале в бору» в дп. Чернолучинский — коттедж в бору для отдыха компанией и семьёй. Бронирование круглосуточно.',
  },
  {
    slug: 'belyy-dom-surgut',
    firmId: '70000001081210180',
    gisFirm: 'https://2gis.ru/surgut/firm/70000001081210180',
    mapLat: 61.302317,
    mapLon: 73.466223,
    brand: {
      kino: 'БЕЛЫЙ ДОМ',
      navStack: 'БЕЛЫЙ ДОМ',
      displayPlain: 'Белый дом',
      eyebrowCity: 'Сургут',
    },
    phone: '89224330706',
    addressLine: 'Сургут, Север-1, Северная улица, 1',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '248', rating: '5' },
    heroParagraph:
      '«Белый дом» в Сургуте на Северной, 1 — двухэтажный коттедж для отдыха и мероприятий. Уточняйте акции и свободные даты при бронировании.',
  },
  {
    slug: 'black-house86-surgut',
    firmId: '70000001102893247',
    gisFirm: 'https://2gis.ru/surgut/firm/70000001102893247',
    mapLat: 61.241539,
    mapLon: 73.392149,
    brand: {
      kino: 'BLACK_HOUSE86',
      navStack: 'BLACK_HOUSE86',
      displayPlain: 'Black_House86',
      eyebrowCity: 'Сургут · ДНТ Алтай',
    },
    phone: '89227884588',
    addressLine: 'Сургут, ДНТ Алтай, 239',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '44', rating: '4.9' },
    heroParagraph:
      'Black_House86 — загородный дом в ДНТ «Алтай» для больших компаний: сауна, чан, до 20 гостей. Актуальные пакеты и цены — по телефону.',
  },
  {
    slug: 'bort86-surgut',
    firmId: '70000001095361292',
    gisFirm: 'https://2gis.ru/surgut/firm/70000001095361292',
    mapLat: 61.34235,
    mapLon: 73.329251,
    brand: {
      kino: 'БОРТ86',
      navStack: 'БОРТ86',
      displayPlain: 'Борт86',
      eyebrowCity: 'Сургут · Гвоздичка',
    },
    phone: '89224452717',
    addressLine: 'Сургут, пос. Гвоздичка, 1-я улица, 86',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '88', rating: '5' },
    heroParagraph:
      'Гостевой дом «Борт86» в Гвоздичке — дом, баня и чан для отдыха в Сургуте. Пакеты «дом + баня» уточняйте при бронировании.',
  },
  {
    slug: 'gostevoy-dom-s-baney-surgut',
    firmId: '70000001100838390',
    gisFirm: 'https://2gis.ru/surgut/firm/70000001100838390/tab/info',
    mapLat: 61.328225,
    mapLon: 73.362471,
    brand: {
      kino: 'ГОСТЕВОЙ ДОМ',
      navStack: 'ГОСТЕВОЙ ДОМ',
      displayPlain: 'Гостевой дом с баней',
      eyebrowCity: 'Сургут · Чернореченский',
    },
    phone: '89825888999',
    phones: [
      { phone: '89825888999', label: 'Бронирование' },
      { phone: '89870211999', label: 'Бронирование' },
    ],
    addressLine: 'Сургут, пос. Чернореченский, Сиреневая улица, 543',
    hoursLine: 'Круглосуточно · по предварительному звонку',
    stats: { mode: '24–7', reviewsCount: '32', rating: '4.9' },
    heroParagraph:
      'Гостевой дом с баней в Чернореченском — загородный отдых в Сургуте. Звоните на любой из номеров бронирования, укажите даты и число гостей.',
  },
  {
    slug: 'barnhaus-da-vmeste-nv',
    firmId: '70000001116073322',
    gisFirm: 'https://2gis.ru/nizhnevartovsk/firm/70000001116073322',
    mapLat: 60.947692,
    mapLon: 76.672771,
    brand: {
      kino: 'ДАВАЙ ВМЕСТЕ',
      navStack: 'ДАВАЙ ВМЕСТЕ',
      displayPlain: 'Барнхаус Давай Вместе',
      eyebrowCity: 'Нижневартовск',
    },
    phone: '89825375504',
    addressLine: 'Нижневартовск, пос. Подземник, Снежная улица, 148',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '45', rating: '5' },
    heroParagraph:
      'Барнхаус «Давай Вместе» — гостевой дом с семейной баней и чаном на дровах в Нижневартовске. Бронь круглосуточно.',
  },
  {
    slug: 'kedrovyy-les-nv',
    firmId: '70000001095113503',
    gisFirm: 'https://2gis.ru/nizhnevartovsk/firm/70000001095113503',
    mapLat: 60.980945,
    mapLon: 76.608575,
    brand: {
      kino: 'КЕДРОВЫЙ ЛЕС',
      navStack: 'КЕДРОВЫЙ ЛЕС',
      displayPlain: 'Кедровый лес',
      eyebrowCity: 'Нижневартовск',
    },
    phone: '89195342087',
    phones: [
      { phone: '89195342087', label: 'Бронирование' },
      { phone: '89526992413', label: 'Бронирование' },
    ],
    addressLine: 'Нижневартовск, пос. Кедровый, Чудесная улица, 3',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '101', rating: '4.9' },
    heroParagraph:
      '«Кедровый лес» — дома отдыха с баней и чаном в Нижневартовске. Два номера для связи: выберите удобный при отправке заявки.',
  },
  {
    slug: 'belaya-dacha-nv',
    firmId: '70000001083955380',
    gisFirm: 'https://2gis.ru/nizhnevartovsk/firm/70000001083955380',
    mapLat: 60.977088,
    mapLon: 76.476011,
    brand: {
      kino: 'БЕЛАЯ ДАЧА',
      navStack: 'БЕЛАЯ ДАЧА',
      displayPlain: 'Белая Дача',
      eyebrowCity: 'Нижневартовск',
    },
    phone: '89825251394',
    addressLine: 'Нижневартовск, пос. Хозяюшка, 1-я улица, 3',
    hoursLine: 'Круглосуточно · по предварительной записи',
    stats: { mode: '24–7', reviewsCount: '68', rating: '4.8' },
    heroParagraph:
      '«Белая Дача» в Нижневартовске — загородный коттедж для отдыха и мероприятий. Запись по телефону или через заявку на сайте.',
  },
  {
    slug: 'dream-house-nv',
    firmId: '70000001096524369',
    gisFirm: 'https://2gis.ru/nizhnevartovsk/firm/70000001096524369/tab/info',
    mapLat: 60.968196,
    mapLon: 76.811184,
    brand: {
      kino: 'DREAM HOUSE',
      navStack: 'DREAM HOUSE',
      displayPlain: 'Dream House',
      eyebrowCity: 'Нижневартовск',
    },
    phone: '89322537999',
    addressLine: 'Нижневартовск, пос. Восход, Центральная улица, 245',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '99', rating: '4.8' },
    heroParagraph:
      'Dream House в Нижневартовске (пос. Восход) — двухэтажный гостевой дом для компаний и семей. Не путать с одноимённым объектом в Омске: бронируйте по номеру с карточки 2ГИС.',
  },
  {
    slug: 'domik-v-lesu-nv',
    firmId: '70000001112612543',
    gisFirm: 'https://2gis.ru/nizhnevartovsk/firm/70000001112612543',
    mapLat: 60.911068,
    mapLon: 76.704855,
    brand: {
      kino: 'ДОМИК В ЛЕСУ',
      navStack: 'ДОМИК В ЛЕСУ',
      displayPlain: 'Домик в лесу',
      eyebrowCity: 'Нижневартовск · Семь Я',
    },
    phone: '89531692788',
    phones: [
      { phone: '89531692788', label: 'Бронирование' },
      { phone: '89825090525', label: 'Бронирование' },
    ],
    addressLine: 'Нижневартовск, СО «Семь Я», 59',
    hoursLine: 'Круглосуточно · бронь по телефону',
    stats: { mode: '24–7', reviewsCount: '16', rating: '5' },
    heroParagraph:
      '«Домик в лесу» в СО «Семь Я» — уединённый коттедж в Нижневартовске. Два контактных номера; укажите удобный в заявке.',
  },
  {
    slug: 'royal-house-surgut',
    firmId: '70000001086865373',
    gisFirm: 'https://2gis.ru/surgut/firm/70000001086865373',
    mapLat: 61.334867,
    mapLon: 73.388498,
    brand: {
      kino: 'ROYAL HOUSE',
      navStack: 'ROYAL HOUSE',
      displayPlain: 'Royal house',
      eyebrowCity: 'Сургут',
    },
    phone: '89224448607',
    addressLine: 'Сургут, пос. Авиатор-34, 4-я улица, 2а',
    hoursLine: 'Ежедневно 10:00–23:00 · по предварительной записи',
    stats: { mode: '10:00–23:00', reviewsCount: '73', rating: '4.8' },
    heroParagraph:
      'Royal house в пос. Авиатор-34 — трёхэтажный коттедж в Сургуте. Приём гостей ежедневно с 10:00 до 23:00, бронь по записи.',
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
      return {
        label: p.label || 'Бронирование',
        name: '',
        tel: t,
        display: phoneDisplay(t),
      };
    });
  }
  if (org.phoneExtra) {
    const t2 = toTel(org.phoneExtra);
    return [
      { label: 'Доп. номер', name: '', tel: t2, display: phoneDisplay(t2) },
      { label: 'Бронирование', name: '', tel, display: phoneDisplay(tel) },
    ];
  }
  return [{ label: 'Бронирование', name: '', tel, display: phoneDisplay(tel) }];
}

for (const org of ORGS) {
  ensureClone(org.slug);
  let cfg = importSiteConfig(org.slug);
  const tel = toTel(org.phone);
  const display = org.brand.displayPlain;
  const heroAlt = `${display}, ${org.addressLine.split(',').slice(0, 2).join(',').trim()}`;

  cfg.slug = org.slug;
  cfg.templateId = 'river-home';
  cfg.brand = { ...cfg.brand, ...org.brand };
  cfg.seo = {
    title: `${display} — гостевой дом`,
    titleAuto: false,
  };
  cfg.contacts = {
    ...cfg.contacts,
    addressLine: org.addressLine,
    hoursLine: org.hoursLine,
    mapLat: org.mapLat,
    mapLon: org.mapLon,
    gisFirm: org.gisFirm,
    firmId: org.firmId,
    email: org.email || '',
    phones: buildPhones(org, tel),
  };
  cfg.nav = { phoneTel: tel, phoneDisplay: phoneDisplay(tel) };
  cfg.messengers = {
    wa: toWa(org.phone),
    tg: tel,
    defaultMessage: `Здравствуйте! Хочу забронировать ${display}.`,
    messageAuto: false,
  };
  cfg.hero = { paragraph: org.heroParagraph, imageAlt: heroAlt };
  cfg.stats = org.stats;
  cfg.gallery = {
    ...cfg.gallery,
    hero: 'photoHouse/hero-cover.jpg',
    cacheQuery: `?v=${org.slug}-studio`,
  };
  const prevCfgPath = siteConfigPath(org.slug);
  const prevReviews =
    fs.existsSync(prevCfgPath) &&
    JSON.parse(fs.readFileSync(prevCfgPath, 'utf8')).reviews?.items?.length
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
  cfg.studio = {
    managed: true,
    createdAt: new Date().toISOString(),
    fromTemplate: `clone:${SOURCE}`,
  };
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

  const intro = bookingIntro(display, org.addressLine);
  const sendNote = `Сообщение уйдёт на ${phoneDisplay(tel)} — номер из 2ГИС.`;
  cfg.sync = cfg.sync || { lastPairs: [], snapshot: {} };
  cfg.sync.lastPairs = [
    ...(cfg.sync.lastPairs || []),
    [OLD_BOOKING, intro],
    [OLD_PRICE, NEW_PRICE],
    [OLD_PRICE_NOTE, NEW_PRICE_NOTE],
    [
      'Сообщение уйдёт на +7 (982) 914-32-47 — номер из 2ГИС.',
      sendNote,
    ],
    ['Ждём вас: Тюмень, Грушевая улица, 85 (СНТ Березняки).', `Ждём вас: ${org.addressLine}.`],
    ['Дом отдыха', display],
    ['ДОМ ОТДЫХА', org.brand.kino],
    ['Тюмень · Березняки', org.brand.eyebrowCity],
  ];

  applySiteConfig(cfg);
  writeSiteConfig(org.slug, cfg);
  console.log('OK', org.slug);
}

console.log('Done', ORGS.length, 'drafts');
export const RIVER_HOME_BATCH_15_SLUGS = ORGS.map((o) => o.slug);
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
      if (srcPath.includes(`${path.sep}.git${path.sep}`)) return false;
      return true;
    },
  });
}

const OLD_BOOKING =
  '«Ns house», Омская область, Садовод-1, 10-я аллея, 1310/1. Укажите даты и гостей — заявку отправите в WhatsApp или Telegram.';
const OLD_HERO =
  'Гостевой дом Ns house в Садовод-1 — спокойный загородный отдых в Омском районе. Круглосуточное бронирование по телефону или в мессенджерах.';
const OLD_INTRO = 'Интерьер, баня и территория — Ns house в Садовод-1.';
const OLD_ABOUT =
  'Адрес: Омская область, Садовод-1, 10-я аллея, 1310/1. Два этажа, до 6 гостей, мангал на территории. Бронирование от суток.';
const OLD_FAQ =
  'Аренда от 1 суток, до 6 гостей. Стоимость уточняйте по телефону при бронировании.';
const OLD_CONTACT_LEAD = 'д. Омский район · ежедневно, по предварительной записи';

/** firmId, coords, phones, hours from 2GIS Catalog API (2026-12-17). */
const ORGS = [
  {
    slug: 'shale-1-rubtsovsk',
    firmId: '70000001082649404',
    citySlug: 'rubtsovsk',
    mapLat: 51.558885,
    mapLon: 81.249595,
    brand: { kino: 'ШАЛЕ №1', navStack: 'ШАЛЕ №1', displayPlain: 'Шале №1', eyebrowCity: 'Рубцовск' },
    phone: '79130905777',
    addressLine: 'Рубцовск, Алтайская улица, 170',
    hoursLine: 'Круглосуточно',
    mode: '24–7',
    heroParagraph:
      '«Шале №1» в Рубцовске, на Алтайской улице. Напишите даты и число гостей — подтвердим бронь по телефону или в мессенджере.',
  },
  {
    slug: 'pod-nebom-usadba',
    firmId: '70000001089832706',
    citySlug: 'biysk',
    mapLat: 51.986711,
    mapLon: 84.589144,
    brand: { kino: 'ПОД НЕБОМ', navStack: 'ПОД НЕБОМ', displayPlain: 'Под небом, усадьба', eyebrowCity: 'Солоновка' },
    phone: '79132543968',
    addressLine: 'с. Солоновка, улица Бобровая заимка, 2д',
    hoursLine: 'Ежедневно 08:00–21:00',
    mode: '08–21',
    heroParagraph:
      'Усадьба «Под небом» в селе Солоновка. Укажите даты и гостей — ответим в мессенджере или по телефону.',
  },
  {
    slug: 'gostevoy-dom-berdsk',
    firmId: '70000001093346395',
    citySlug: 'berdsk',
    mapLat: 54.787222,
    mapLon: 83.040507,
    brand: { kino: 'ГОСТЕВОЙ ДОМ', navStack: 'ГОСТЕВОЙ ДОМ', displayPlain: 'Гостевой дом с баней', eyebrowCity: 'Бердск' },
    phone: '79139223599',
    addressLine: 'Бердск, Морская улица, 42/4',
    hoursLine: 'Ежедневно 11:00–23:00',
    mode: '11–23',
    heroParagraph:
      'Гостевой дом с баней в Бердске, Морская улица. Бронирование по телефону или заявке на сайте.',
  },
  {
    slug: 'novye-sosedi',
    firmId: '70000001093968013',
    citySlug: 'novosibirsk',
    mapLat: 54.643567,
    mapLon: 83.983375,
    brand: { kino: 'НОВЫЕ СОСЕДИ', navStack: 'НОВЫЕ СОСЕДИ', displayPlain: 'Новые соседи', eyebrowCity: 'Новососедово' },
    phones: [
      { phone: '79134505530', label: 'Бронирование' },
      { phone: '79831212437', label: 'Второй номер' },
    ],
    phone: '79134505530',
    addressLine: 'д. Новососедово, Центральная улица, 31',
    hoursLine: 'Круглосуточно · по предварительной записи',
    mode: '24–7',
    heroParagraph:
      '«Новые соседи» — гостевой дом в деревне Новососедово. Два номера для связи, заявка уходит в WhatsApp или Telegram.',
  },
  {
    slug: 'lesnoy-uyut',
    firmId: '70000001097633586',
    citySlug: 'novosibirsk',
    mapLat: 54.649961,
    mapLon: 82.850053,
    brand: { kino: 'ЛЕСНОЙ УЮТ', navStack: 'ЛЕСНОЙ УЮТ', displayPlain: 'Лесной уют', eyebrowCity: 'Искитимский район' },
    phone: '79833155715',
    addressLine: 'Новосибирская область, Искитимский район',
    hoursLine: 'Круглосуточно',
    mode: '24–7',
    heroParagraph:
      '«Лесной уют» в Искитимском районе. Точный маршрут — в 2ГИС, бронь по телефону или через заявку.',
  },
  {
    slug: 'kedrdom',
    firmId: '70000001109777288',
    citySlug: 'novosibirsk',
    mapLat: 54.749047,
    mapLon: 82.540154,
    brand: { kino: 'КЕДРДОМ', navStack: 'КЕДРДОМ', displayPlain: 'КедрДом', eyebrowCity: 'Ярково' },
    phone: '79137174618',
    addressLine: 'с. Ярково, Луговая улица, 45',
    hoursLine: 'Ежедневно 09:00–21:00 · по предварительному звонку',
    mode: '09–21',
    heroParagraph:
      '«КедрДом» в селе Ярково, Луговая улица. Напишите даты и состав гостей — перезвоним.',
  },
  {
    slug: 'dzhem-cherri',
    firmId: '70000001113261122',
    citySlug: 'novosibirsk',
    mapLat: 55.044021,
    mapLon: 83.022255,
    brand: { kino: 'ДЖЕМ ЧЕРРИ', navStack: 'ДЖЕМ ЧЕРРИ', displayPlain: 'Джем Черри', eyebrowCity: 'Новосибирск' },
    phone: '79963790795',
    addressLine: 'Новосибирск, улица Рылеева, 110',
    hoursLine: 'Круглосуточно',
    mode: '24–7',
    heroParagraph:
      '«Джем Черри» — гостевой дом в Новосибирске на улице Рылеева. Укажите даты в заявке — подтвердим бронь.',
  },
  {
    slug: 'katunskaya-usadba',
    firmId: '70000001023736001',
    citySlug: 'gornoaltaysk',
    mapLat: 51.405921,
    mapLon: 85.999059,
    brand: { kino: 'КАТУНСКАЯ', navStack: 'КАТУНСКАЯ', displayPlain: 'Катунская, усадьба', eyebrowCity: 'Чемал' },
    phone: '79236620033',
    addressLine: 'с. Чемал, Катунская улица, 14',
    hoursLine: 'Круглосуточно · по предварительному звонку',
    mode: '24–7',
    heroParagraph:
      'Усадьба «Катунская» в селе Чемал. Бронь по телефону или в мессенджере — напишите даты и число гостей.',
  },
  {
    slug: 'lazurnaya-usadba',
    firmId: '70000001032769437',
    citySlug: 'gornoaltaysk',
    mapLat: 51.421339,
    mapLon: 85.984444,
    brand: { kino: 'ЛАЗУРНАЯ', navStack: 'ЛАЗУРНАЯ', displayPlain: 'Лазурная, усадьба', eyebrowCity: 'Чемал' },
    phones: [
      { phone: '79236659638', label: 'Бронирование' },
      { phone: '79236659538', label: 'Второй номер' },
    ],
    phone: '79236659638',
    addressLine: 'с. Чемал, Лазурная улица, 22',
    hoursLine: 'Круглосуточно',
    mode: '24–7',
    heroParagraph:
      'Усадьба «Лазурная» в Чемале. Два номера для связи — оставьте заявку с датами и числом гостей.',
  },
  {
    slug: 'buharest-usadba',
    firmId: '70000001053172155',
    citySlug: 'gornoaltaysk',
    mapLat: 51.489913,
    mapLon: 85.974043,
    brand: { kino: 'БУХАРЕСТ', navStack: 'БУХАРЕСТ', displayPlain: 'Бухарест, усадьба', eyebrowCity: 'Анос' },
    phones: [
      { phone: '79132402126', label: 'Бронирование' },
      { phone: '79236456613', label: 'Второй номер' },
    ],
    phone: '79132402126',
    addressLine: 'с. Анос, Клубничная улица, 11',
    hoursLine: 'Ежедневно 10:00–22:00',
    mode: '10–22',
    heroParagraph:
      'Усадьба «Бухарест» в селе Анос. Напишите даты — подтвердим размещение по телефону или в мессенджере.',
  },
  {
    slug: 'svezhiy-vozduh',
    firmId: '70000001086895705',
    citySlug: 'perm',
    mapLat: 57.894616,
    mapLon: 55.776872,
    brand: { kino: 'СВЕЖИЙ ВОЗДУХ', navStack: 'СВЕЖИЙ ВОЗДУХ', displayPlain: 'Свежий воздух', eyebrowCity: 'Пермский край' },
    phones: [
      { phone: '79519449592', label: 'Бронирование' },
      { phone: '79824722003', label: 'Второй номер' },
    ],
    phone: '79519449592',
    addressLine: 'д. Большакино, коттеджный посёлок Свежий Воздух, 1',
    hoursLine: 'Ежедневно 10:00–22:00 · по предварительной записи',
    mode: '10–22',
    heroParagraph:
      '«Свежий воздух» в коттеджном посёлке у деревни Большакино. Бронь по одному из двух номеров или через форму на сайте.',
  },
];

export const NS_HOUSE_BATCH_11_ORGS_SLUGS = ORGS.map((o) => o.slug);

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

function patchPlainFiles(dir, org) {
  const serverPath = path.join(dir, 'server.py');
  if (fs.existsSync(serverPath)) {
    let py = fs.readFileSync(serverPath, 'utf8');
    py = py.replace(/FIRM_URL = "[^"]+"/, `FIRM_URL = "${org.gisFirm}"`);
    fs.writeFileSync(serverPath, py, 'utf8');
  }
  const readme = `# ${org.brand.displayPlain}

Гостевой дом. Данные с [2ГИС](${org.gisFirm}).

Адрес: ${org.addressLine}.

Локально: \`python -m http.server\` в папке сайта.
`;
  fs.writeFileSync(path.join(dir, 'README.md'), readme, 'utf8');
}

for (const org of ORGS) {
  org.gisFirm = `https://2gis.ru/${org.citySlug}/firm/${org.firmId}`;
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
    phoneTel: primaryTel,
    phoneDisplay: phoneDisplay(primaryTel),
  };
  cfg.messengers = {
    wa: toWa(org.phone || org.phones?.[0]?.phone),
    tg: tel || toTel(org.phones?.[0]?.phone),
    defaultMessage: `Здравствуйте! Хочу забронировать ${display}.`,
    messageAuto: false,
  };
  cfg.hero = { paragraph: org.heroParagraph, imageAlt: `${display}, ${org.addressLine}` };
  cfg.stats = { mode: org.mode, reviewsCount: '0', rating: '5' };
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
    ['Ns house, Садовод-1, Омский район', `${display}, ${org.addressLine}`],
    [OLD_HERO, org.heroParagraph],
    [OLD_INTRO, `Интерьер, баня и территория — ${display}.`],
    [OLD_ABOUT, `Адрес: ${org.addressLine}. Бронирование по телефону или через заявку на сайте.`],
    [OLD_FAQ, 'Стоимость и условия аренды уточняйте по телефону при бронировании.'],
    [OLD_CONTACT_LEAD, `${org.brand.eyebrowCity} · ${org.hoursLine}`],
    [OLD_BOOKING, bookingIntro(display, org.addressLine)],
    ['Здравствуйте! Хочу забронировать Ns house.', cfg.messengers.defaultMessage],
    ['<p>Круглосуточно</p>', `<p>${org.hoursLine}</p>`],
    ['Омская область, Садовод-1, 10-я аллея, 1310/1', org.addressLine],
    ['Садовод', org.brand.eyebrowCity],
    ['Ns house', display],
    ['NS HOUSE', org.brand.kino],
    ['Омский район', org.brand.eyebrowCity],
    ['+7 (913) 629-39-00', phoneLine || '2ГИС'],
    ['+79136293900', primaryTel || ''],
    ['https://2gis.ru/omsk/firm/70000001094594963', org.gisFirm],
    ['nshouseomsk@yandex.ru', ''],
    ['Круглосуточно · бронь по телефону', org.hoursLine],
    ['Сообщение уйдёт на +7 (913) 629-39-00 — номер из 2ГИС.', phoneLine ? `Сообщение уйдёт на ${phoneLine} — номер из 2ГИС.` : 'Контакты для мессенджеров уточняйте в 2ГИС.'],
    ['Ждём вас: Омская область, Садовод-1, 10-я аллея, 1310/1. Адрес и маршрут — в 2ГИС.', `Ждём вас: ${org.addressLine}. Адрес и маршрут — в 2ГИС.`],
  ];

  applySiteConfig(cfg);
  writeSiteConfig(org.slug, cfg);
  patchPlainFiles(siteDir(org.slug), org);
  console.log('OK', org.slug);
}

console.log('Done', ORGS.length);

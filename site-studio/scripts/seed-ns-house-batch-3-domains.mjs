import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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

/** 2GIS Catalog API + карточки (2026-12-19). Адреса — как в 2ГИС (не автопрефикс «г. Новосибирск»). */
const ORGS = [
  {
    slug: 'gory-ryadom-usadba',
    firmId: '70000001089294914',
    citySlug: 'gornoaltaysk',
    mapLat: 51.382853,
    mapLon: 86.019826,
    brand: {
      kino: 'ГОРЫ РЯДОМ',
      navStack: 'ГОРЫ РЯДОМ',
      displayPlain: 'Горы рядом, усадьба',
      eyebrowCity: 'с. Чемал',
    },
    phones: [
      { phone: '79139954739', label: 'Бронирование' },
      { phone: '79835493820', label: 'Второй номер' },
    ],
    phone: '79139954739',
    addressLine: 'Республика Алтай, Чемальский район, с. Чемал, улица Новосёлов, 7',
    hoursLine: 'Круглосуточно',
    mode: '24–7',
    statsReviews: '23',
    heroParagraph:
      'Усадьба «Горы рядом» в селе Чемал. Укажите даты и гостей — ответим по телефону или в мессенджере.',
  },
  {
    slug: 'v-lesu-na-mysu',
    firmId: '70000001089261742',
    citySlug: 'novosibirsk',
    mapLat: 55.248049,
    mapLon: 82.993426,
    brand: {
      kino: 'В ЛЕСУ НА МЫСУ',
      navStack: 'В ЛЕСУ НА МЫСУ',
      displayPlain: 'В лесу на мысу',
      eyebrowCity: 'ДНТ Малые поляны',
    },
    phones: [
      { phone: '79283191465', label: 'Бронирование' },
      { phone: '79034978698', label: 'Второй номер' },
    ],
    phone: '79283191465',
    addressLine: 'Новосибирская область, Новосибирский район, ДНТ Малые поляны, 4',
    hoursLine: 'Круглосуточно',
    mode: '24–7',
    statsReviews: '45',
    heroParagraph:
      '«В лесу на мысу» в ДНТ Малые поляны. Напишите даты и число гостей — подтвердим бронь по одному из номеров или в мессенджере.',
  },
  {
    slug: 'osobaya-atmosfera',
    firmId: '70000001098165278',
    citySlug: 'tomsk',
    mapLat: 56.457677,
    mapLon: 85.043426,
    brand: {
      kino: 'ОСОБАЯ АТМО',
      navStack: 'ОСОБАЯ АТМО',
      displayPlain: 'Особая АтмоSfera',
      eyebrowCity: 'Томск',
    },
    phone: '79539122494',
    addressLine: 'Томск, Кедр, Кировский район, Бригада 10, 192',
    hoursLine: 'Круглосуточно',
    mode: '24–7',
    statsReviews: '47',
    heroParagraph:
      '«Особая АтмоSfera» в Томске. Заявку на бронирование можно отправить с сайта — ответим в мессенджере или по телефону.',
  },
];

export const NS_HOUSE_BATCH_3_DOMAINS_SLUGS = ORGS.map((o) => o.slug);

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

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (!isMain) {
  // publish-скрипт импортирует только NS_HOUSE_BATCH_3_DOMAINS_SLUGS
} else for (const org of ORGS) {
  org.gisFirm = `https://2gis.ru/${org.citySlug}/firm/${org.firmId}`;
  ensureClone(org.slug);
  const cfg = importSiteConfig(org.slug);
  const tel = toTel(org.phone);
  const display = org.brand.displayPlain;
  const phones = buildPhones(org, tel);
  const phoneLine = phones.map((p) => p.display).join(' и ');
  const primaryTel = phones[0]?.tel || '';
  const cacheTag = `${org.slug}-photos-20261219`;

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
  cfg.stats = { mode: org.mode, reviewsCount: org.statsReviews || '0', rating: '5' };
  cfg.gallery = { ...cfg.gallery, hero: 'photoHouse/hero-cover.jpg', cacheQuery: `?v=${cacheTag}` };
  cfg.reviews = {
    meta: {
      source: '2GIS snapshot (pending)',
      firmId: org.firmId,
      snapshotAt: new Date().toISOString().slice(0, 10),
      rating: 5,
      ratingsCount: Number(org.statsReviews) || 0,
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
        f.path = String(f.path).replace(/\?v=[^"'\\]*/g, '');
        if (!String(f.path).includes('?')) f.path += q;
      }
    }
  }
  for (const block of cfg.carousels || []) {
    for (const it of block.items || []) {
      it.alt = `${block.label} — ${display}`;
      if (it.image && !String(it.image).includes(org.slug)) {
        it.image = String(it.image).replace(/\?v=[^"'\\]*/g, '');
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
    [
      'Сообщение уйдёт на +7 (913) 629-39-00 — номер из 2ГИС.',
      phoneLine
        ? `Сообщение уйдёт на ${phones[0].display}${phones[1] ? ` или ${phones[1].display}` : ''} — номера из 2ГИС.`
        : 'Контакты для мессенджеров уточняйте в 2ГИС.',
    ],
    [
      'Ждём вас: Омская область, Садовод-1, 10-я аллея, 1310/1. Адрес и маршрут — в 2ГИС.',
      `Ждём вас: ${org.addressLine}. Адрес и маршрут — в 2ГИС.`,
    ],
    ['?v=ns-house-photos-20261201', q],
  ];

  applySiteConfig(cfg);
  writeSiteConfig(org.slug, cfg);
  patchPlainFiles(siteDir(org.slug), org);
  console.log('OK', org.slug);
}

if (isMain) console.log('Done', ORGS.length);
import fs from 'node:fs';
import path from 'node:path';
import { siteConfigPath } from '../lib/repo.mjs';

const sites = [
  ['kedrovaya-banka-surgut', 'Кедровая банька', '79227988086', '+79227988086', '+7 (922) 798-80-86', 'Сургут, 1-я улица, 29'],
  ['pravilnaya-dacha-tyumen', 'Правильная дача', '79129245277', '+79129245277', '+7 (912) 924-52-77', 'Тюмень, 12-я Западная, 2536'],
  ['serebryanyy-istochnik-artybash', 'Серебряный источник', '79147703282', '+79147703282', '+7 (914) 770-32-82', 'с. Артыбаш, Телецкое озеро, Серебряная улица, 6'],
  ['rubin-gesh-sheregesh', 'Rubin_gesh', '79131382446', '+79131382446', '+7 (913) 138-24-46', 'пгт Шерегеш, ул. Рябиновая, 29 и 29а'],
  ['v-skazke-sheregesh', 'В сказке', '79234651717', '+79234651717', '+7 (923) 465-17-17', 'пгт Шерегеш, Ореховая улица, 94'],
  ['chernyy-brilliant-sheregesh', 'Черный бриллиант', '79089517790', '+79089517790', '+7 (908) 951-77-90', 'пгт Шерегеш, Свободная улица, 60а'],
  ['sherlock-home-sheregesh', 'Sherlock home', '79133024887', '+79133024887', '+7 (913) 302-48-87', 'пгт Шерегеш, Хвойная улица, 14'],
  ['sasha-gesh-sheregesh', 'Sasha gesh', '79537601224', '+79537601224', '+7 (953) 760-12-24', 'пгт Шерегеш, ул. Шахтёров, 28 и ул. Рябиновая, 53'],
  ['snegiri-sheregesh', 'Снегири', '79132922452', '+79132922452', '+7 (913) 292-24-52', 'пгт Шерегеш, Рябиновая улица, 130'],
  ['medzhik-taym-barnaul', 'Меджик Тайм', '79836083011', '+79836083011', '+7 (983) 608-30-11', 'Барнаул, переулок Радищева, 15'],
];

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (name === 'photoHouse' || name === 'fonts') continue;
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

const root = path.resolve(import.meta.dirname, '..', 'workspace');
const oldAbout = 'Гостевой дом в д. Сургут, Солнечная ул., 14. Два этажа, до 6 гостей, мангал на территории. Бронирование от суток.';

for (const [slug, display, wa, tel, disp, address] of sites) {
  for (const file of walk(path.join(root, slug))) {
    let html = fs.readFileSync(file, 'utf8');
    const before = html;
    html = html.replaceAll('д. Сургут, Солнечная ул., 14', address);
    html = html.replaceAll(oldAbout, `${display} — ${address}. Даты и стоимость уточняйте по телефону.`);
    html = html.replaceAll('https://wa.me/79829143247', `https://wa.me/${wa}`);
    html = html.replaceAll('tel:+79834.9044.9116', `tel:${tel}`);
    html = html.replaceAll('+7 (983) 4.904-4.91-16', disp);
    html = html.replaceAll('<p>Круглосуточно</p>', '<p>По предварительной записи</p>');
    html = html.replaceAll('— River home', `— ${display}`);
    html = html.replaceAll('<span class="brand-stack__script">у реки</span>', `<span class="brand-stack__script">${display}</span>`);
    if (html !== before) fs.writeFileSync(file, html);
  }
  console.log('patched', slug);
}

const slugs = sites.map((s) => s[0]);
for (const slug of slugs) {
  const cfg = JSON.parse(fs.readFileSync(siteConfigPath(slug), 'utf8'));
  const { reviewsCount, rating, mode } = cfg.stats || {};
  for (const file of walk(path.join(root, slug))) {
    let html = fs.readFileSync(file, 'utf8');
    const before = html;
    if (reviewsCount != null) {
      html = html.replace(/id="stat-reviews">[^<]+/g, `id="stat-reviews">${reviewsCount}`);
    }
    if (rating != null) {
      html = html.replace(/id="stat-rating">[^<]+/g, `id="stat-rating">${rating}`);
    }
    if (mode != null) {
      html = html.replace(
        /(<div class="stat"><span>режим<\/span><b>)[^<]+(<\/b>)/g,
        `$1${mode}$2`,
      );
    }
    if (html !== before) fs.writeFileSync(file, html);
  }
}

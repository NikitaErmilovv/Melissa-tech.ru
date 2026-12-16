#!/usr/bin/env python3
"""Replace Sosnovy Bor demo data with 2GIS org data in «На алтае» / Podgornyj copies."""
from __future__ import annotations

import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]

TEXT_EXTS = {".html", ".js", ".json", ".md", ".txt", ".css", ".bat", ".py"}
SKIP_DIRS = {"photoHouse", "fonts", "vendor", ".git", "__pycache__"}
SKIP_FILES = {
    "rebrand-fictional-guest-house.py",
    "apply-fictional-demo-data.py",
    "apply-altai-guest-house-rebrand.py",
}

ORGS = {
    "na-altae": {
        "root": REPO / "На алтае",
        "html_comment": "na-altae",
        "kino": "НА АЛТАЕ",
        "name": "На Алтае",
        "name_quoted": "«На Алтае»",
        "address": "Республика Алтай, с. Онгудай, ул. Верх-Катунская, 16",
        "hero_city": "Онгудай",
        "stack_base": "Верх-Катунская",
        "stack_script": "Онгудай",
        "region_line": "Республика Алтай · Онгудай",
        "hours": "Круглосуточно",
        "hours_line": "Круглосуточно · бронь по телефону",
        "phone_tel": "+79136925072",
        "phone_disp": "+7 (913) 692-50-72",
        "phone_wa": "79136925072",
        "map_lat": 50.742453,
        "map_lon": 86.112526,
        "gis": "https://2gis.ru/gornoaltaysk/firm/70000001074995382",
        "firm_id": "70000001074995382",
        "photo_v": "na-altae-photos-20261216",
        "slug": "na-altae",
        "deploy": "na-altae-2gis-20261216\n",
        "reviews_count": 43,
        "hero_p": (
            "Гостевой дом «На Алтае» в с. Онгудай — аренда коттеджей и гостевых домов. "
            "Круглосуточное бронирование по телефону или в мессенджерах."
        ),
        "intro_p": "Интерьер, баня и территория — «На Алтае» в с. Онгудай.",
        "about_p": (
            "Адрес: Республика Алтай, с. Онгудай, ул. Верх-Катунская, 16. "
            "Номера для гостей, баня и зона отдыха на территории. Бронирование от суток."
        ),
        "contact_sub": "Республика Алтай · Онгудай · круглосуточно",
        "booking_intro": (
            "«На Алтае», Республика Алтай, с. Онгудай, ул. Верх-Катунская, 16. "
            "Укажите даты и гостей — заявку отправите в WhatsApp или Telegram."
        ),
        "default_message": "Здравствуйте! Хочу забронировать «На Алтае».",
        "server_port": 8171,
        "district_in": "Онгудае",
    },
    "podgornyj": {
        "root": REPO / "Podgornyj",
        "html_comment": "podgornyj",
        "kino": "PODGORNYJ",
        "name": "Podgornyj",
        "name_quoted": "«Podgornyj»",
        "address": "Республика Алтай, с. Манжерок, ул. Подгорная, 30",
        "hero_city": "Манжерок",
        "stack_base": "Подгорная",
        "stack_script": "Манжерок",
        "region_line": "Республика Алтай · Манжерок",
        "hours": "Круглосуточно",
        "hours_line": "Круглосуточно · бронь по телефону",
        "phone_tel": "+79625827484",
        "phone_disp": "+7 (962) 582-74-84",
        "phone_wa": "79625827484",
        "map_lat": 51.835703,
        "map_lon": 85.778917,
        "gis": "https://2gis.ru/gornoaltaysk/firm/70000001062599039",
        "firm_id": "70000001062599039",
        "photo_v": "podgornyj-photos-20261216",
        "slug": "podgornyj",
        "deploy": "podgornyj-2gis-20261216\n",
        "reviews_count": 59,
        "hero_p": (
            "Guest house Podgornyj в с. Манжерок — спокойный отдых в Республике Алтай. "
            "Круглосуточное бронирование по телефону или в мессенджерах."
        ),
        "intro_p": "Интерьер, баня и территория — Podgornyj в с. Манжерок.",
        "about_p": (
            "Адрес: Республика Алтай, с. Манжерок, ул. Подгорная, 30. "
            "Домики для гостей, мангальная зона и парковка. Бронирование от суток."
        ),
        "contact_sub": "Республика Алтай · Манжерок · круглосуточно",
        "booking_intro": (
            "«Podgornyj», Республика Алтай, с. Манжерок, ул. Подгорная, 30. "
            "Укажите даты и гостей — заявку отправите в WhatsApp или Telegram."
        ),
        "default_message": "Здравствуйте! Хочу забронировать Podgornyj.",
        "server_port": 8172,
        "district_in": "Манжероке",
    },
}


def map_img(lat: float, lon: float, size: str) -> str:
    return (
        f"https://static.maps.2gis.com/1.0?s={size}&amp;c={lat},{lon}"
        f"&amp;z=16&amp;pt={lat},{lon}~k:p"
    )


def build_subs(o: dict) -> list[tuple[str, str]]:
    old_addr = "Кировская область, пос. Сосновый, ул. Берёзовая, 7"
    wait = f"Ждём вас: {old_addr}. Адрес и маршрут — в 2ГИС."
    footer_tail = ", пос. Сосновый, ул. Берёзовая, 7, пос. Сосновый, ул. Берёзовая, 7"
    map_alt = f"Карта 2ГИС — {old_addr}"
    map_d = map_img(o["map_lat"], o["map_lon"], "880x450")
    map_m = map_img(o["map_lat"], o["map_lon"], "720x720")

    subs = [
        ("<!-- sosnoviy-bor -->", f"<!-- {o['html_comment']} -->"),
        ("СОСНОВЫЙ БОР", o["kino"]),
        ("Сосновый бор", o["name"]),
        ("«Сосновый бор»", o["name_quoted"]),
        (old_addr, o["address"]),
        ("Яранский район", o["hero_city"]),
        (
            '<span class="brand-stack__base">Берёзовая</span><span class="brand-stack__script">Яранский район</span>',
            f'<span class="brand-stack__base">{o["stack_base"]}</span>'
            f'<span class="brand-stack__script">{o["stack_script"]}</span>',
        ),
        ("+79001002030", o["phone_tel"]),
        ("+7 (900) 100-20-30", o["phone_disp"]),
        ("79001002030", o["phone_wa"]),
        ("sosnoviy-bor-photos-20261215", o["photo_v"]),
        (
            "Гостевой дом «Сосновый бор» в пос. Сосновый — спокойный загородный отдых в Яранском районе. "
            "Круглосуточное бронирование по телефону или в мессенджерах.",
            o["hero_p"],
        ),
        ("Интерьер, баня и территория — Сосновый бор в пос. Сосновый.", o["intro_p"]),
        (
            "Адрес: Кировская область, пос. Сосновый, ул. Берёзовая, 7. "
            "Два этажа, до 6 гостей, мангал на территории. Бронирование от суток.",
            o["about_p"],
        ),
        ("Яранский район · ежедневно, по предварительной записи", o["contact_sub"]),
        (
            "«Сосновый бор», Кировская область, пос. Сосновый, ул. Берёзовая, 7. "
            "Укажите даты и гостей — заявку отправите в WhatsApp или Telegram.",
            o["booking_intro"],
        ),
        (wait, f"Ждём вас: {o['address']}. Адрес и маршрут — в 2ГИС."),
        (map_alt, f"Карта 2ГИС — {o['address']}"),
        ("58.603600,49.668000", f"{o['map_lat']},{o['map_lon']}"),
        ("https://2gis.ru/kirov/firm/70000001987654321", o["gis"]),
        ("70000001987654321", o["firm_id"]),
        (
            f"Сообщение уйдёт на +7 (900) 100-20-30 — номер из 2ГИС.",
            f"Сообщение уйдёт на {o['phone_disp']} — номер из 2ГИС.",
        ),
        (
            f"<title>Сосновый бор — гостевой дом, Яранский район</title>",
            f"<title>{o['name']} — гостевой дом, {o['hero_city']}</title>",
        ),
        (footer_tail, ""),
        ("<span class=\"brand-stack__base\">Берёзовая</span>", f'<span class="brand-stack__base">{o["stack_base"]}</span>'),
        ("пос. Сосновый", f"с. {o['hero_city']}"),
        ("Яранском районе", o.get("district_in", "Республике Алтай")),
        (
            f"Гостевой дом {o['name_quoted']} в с. {o['hero_city']} — спокойный загородный отдых в {o.get('district_in', 'Республике Алтай')}. "
            "Круглосуточное бронирование по телефону или в мессенджерах.",
            o["hero_p"],
        ),
        (
            f"Интерьер, баня и территория — {o['name']} в с. {o['hero_city']}.",
            o["intro_p"],
        ),
        (
            f"Сосновый бор, пос. Сосновый, Яранский район",
            f"{o['name']}, {o['hero_city']}, Республика Алтай",
        ),
        ("https://wa.me/79829143247", f"https://wa.me/{o['phone_wa']}"),
        ("sosnoviy.bor@yandex.ru", ""),
        ("© 2026 СОСНОВЫЙ БОР", f"© 2026 {o['kino']}"),
    ]
    # map img src replacements (unique sizes)
    for size in ("880x450", "720x720"):
        old = map_img(58.603600, 49.668000, size)
        new = map_img(o["map_lat"], o["map_lon"], size)
        subs.append((old, new))
    subs.append(
        (
            "Здравствуйте! Хочу забронировать «Сосновый бор».",
            o["default_message"],
        )
    )
    return subs


def write_contacts(root: Path, o: dict) -> None:
    js = f"""window.STUDIO_MESSENGERS = {{
  wa: "{o["phone_wa"]}",
  tg: "{o["phone_tel"]}",
  defaultMessage: "{o["default_message"]}",
}};

window.STUDIO_CONTACTS = {{
  addressLine: "{o["address"]}",
  hoursLine: "{o["hours_line"]}",
  mapLat: {o["map_lat"]},
  mapLon: {o["map_lon"]},
  gisFirm: "{o["gis"]}",
  email: "",
  phones: [
  {{
    "label": "Бронирование",
    "name": "",
    "tel": "{o["phone_tel"]}",
    "display": "{o["phone_disp"]}"
  }}
],
}};
"""
    (root / "contacts-config.js").write_text(js, encoding="utf-8")


def write_reviews(root: Path, o: dict) -> None:
    payload = {
        "meta": {
            "source": "2GIS snapshot (pending)",
            "firmId": o["firm_id"],
            "slug": o["slug"],
            "snapshotAt": "2026-12-16",
            "rating": 5,
            "ratingsCount": o["reviews_count"],
            "carouselCount": 0,
        },
        "reviews": [],
    }
    js = (
        "// Static snapshot from 2GIS — do not fetch at runtime\n"
        "window.RIVER_HOME_SITE_REVIEWS = "
        + json.dumps(payload, ensure_ascii=False, indent=2)
        + ";\n"
    )
    (root / "reviews-data.js").write_text(js, encoding="utf-8")
    (root / "data" / "reviews-2gis.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    short = {**payload, "reviews": []}
    (root / "data" / "reviews.json").write_text(
        json.dumps(short, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def patch_server(root: Path, o: dict) -> None:
    path = root / "server.py"
    text = path.read_text(encoding="utf-8")
    text = text.replace(
        'FIRM_URL = "https://2gis.ru/kirov/firm/70000001987654321"',
        f'FIRM_URL = "{o["gis"]}"',
    )
    import re

    text = re.sub(r"^PORT = \d+", f"PORT = {o['server_port']}", text, flags=re.M)
    path.write_text(text, encoding="utf-8")


def walk(root: Path, subs: list[tuple[str, str]], o: dict) -> None:
    for path in root.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in TEXT_EXTS:
            continue
        if path.name in SKIP_FILES:
            continue
        if any(p in SKIP_DIRS for p in path.parts):
            continue
        if path.name == "contacts-config.js":
            continue
        if path.name in ("reviews-data.js", "server.py"):
            continue
        raw = path.read_text(encoding="utf-8")
        out = raw
        for old, new in subs:
            if old:
                out = out.replace(old, new)
        if '<b id="stat-reviews">42</b>' in out:
            out = out.replace(
                '<b id="stat-reviews">42</b>',
                f'<b id="stat-reviews">{o["reviews_count"]}</b>',
            )
        if "Круглосуточно" not in out and "contact-panel-card" in out and path.suffix == ".html":
            pass
        if out != raw:
            path.write_text(out, encoding="utf-8")


def readme(root: Path, o: dict) -> None:
    (root / "README.md").write_text(
        f"""# {o["name"]}

Копия шаблона «образец» (Сосновый бор). Данные из 2ГИС: {o["gis"]}

Локально: `python server.py` → http://127.0.0.1:{o["server_port"]}/
""",
        encoding="utf-8",
    )


def apply(key: str) -> None:
    o = ORGS[key]
    root = o["root"]
    if not root.is_dir():
        raise SystemExit(f"Missing {root}")
    subs = build_subs(o)
    walk(root, subs, o)
    write_contacts(root, o)
    write_reviews(root, o)
    patch_server(root, o)
    readme(root, o)
    (root / "deploy-version.txt").write_text(o["deploy"], encoding="utf-8")
    print("OK", root.name)


def main() -> None:
    keys = sys.argv[1:] or list(ORGS)
    for key in keys:
        if key not in ORGS:
            raise SystemExit(f"Unknown org {key}")
        apply(key)


if __name__ == "__main__":
    main()
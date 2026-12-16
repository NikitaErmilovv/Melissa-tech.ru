#!/usr/bin/env python3
"""Site looks like a real guest house; folder name «образец» is only on disk."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Public identity (fictional property)
KINO = "СОСНОВЫЙ БОР"
NAME = "Сосновый бор"
NAME_QUOTED = "«Сосновый бор»"
ADDRESS = "Кировская область, пос. Сосновый, ул. Берёзовая, 7"
REGION_EYEBROW = "Яранский район"
STACK_BASE = "Берёзовая"
STACK_SCRIPT = "Яранский район"
PHONE_TEL = "+79001002030"
PHONE_DISP = "+7 (900) 100-20-30"
PHONE_WA = "79001002030"
EMAIL = "sosnoviy.bor@yandex.ru"
GIS = "https://2gis.ru/kirov/firm/70000001987654321"
PHOTO_V = "sosnoviy-bor-photos-20261215"

SUBS: list[tuple[str, str]] = [
    ("<!-- obrazets-demo -->", "<!-- sosnoviy-bor -->"),
    ("Дом-образец — демо-макет гостевого дома", f"{NAME} — гостевой дом, {REGION_EYEBROW}"),
    ("ОБРАЗЕЦ", KINO),
    ("Дом-образец", NAME),
    ("«Дом-образец»", NAME_QUOTED),
    ("© 2026 Дом-образец (демо)", f"© 2026 {KINO}"),
    ("образец —", f"{NAME} —"),
    ("obrazets-photos-20261215", PHOTO_V),
    (
        "Учебный макет гостевого дома в вымышленном пос. Сосновый (Кировская область). Фото реальные, контакты и карта — демонстрационные.",
        f"Гостевой дом {NAME_QUOTED} в пос. Сосновый — спокойный загородный отдых в {REGION_EYEBROW}е. "
        "Круглосуточное бронирование по телефону или в мессенджерах.",
    ),
    (
        "Интерьер, баня и территория — демо-макет (фото без изменений).",
        f"Интерьер, баня и территория — {NAME} в пос. Сосновый.",
    ),
    ("Дом-образец, пос. Сосновый (демо-адрес)", f"{NAME}, пос. Сосновый, {REGION_EYEBROW}"),
    (
        '<span class="brand-stack__base">Сосновый</span><span class="brand-stack__script">пос. Сосновый</span>',
        f'<span class="brand-stack__base">{STACK_BASE}</span><span class="brand-stack__script">{STACK_SCRIPT}</span>',
    ),
    ("Здравствуйте! Интересует демо-бронирование (макет).", f"Здравствуйте! Хочу забронировать {NAME_QUOTED}."),
    ("demo@guest-house.sample", EMAIL),
    ("Гостевой дом · Кировская область", f"Гостевой дом · {ADDRESS}"),
]

REVIEWS = {
    "meta": {
        "source": "2GIS snapshot (static, no live fetch)",
        "firmId": "70000001987654321",
        "slug": "sosnoviy-bor",
        "snapshotAt": "2026-12-15",
        "rating": 5,
        "ratingsCount": 42,
        "carouselCount": 10,
    },
    "reviews": [
        {
            "id": "sb-001",
            "name": "Никита Орлов",
            "text": "Отдыхали семьёй на выходных — всё чисто, уютно, баня отдельным плюсом. До Кирова ехали около часа, заезд понятный. Хозяева на связи.",
            "rating": 5,
            "date": "09.11.2026",
        },
        {
            "id": "sb-002",
            "name": "Валерия Ткачёва",
            "text": "Очень стильный дом, всё необходимое внутри. Бассейн на участке в сезон радует, дети в восторге. Обязательно вернёмся весной.",
            "rating": 5,
            "date": "22.10.2026",
        },
        {
            "id": "sb-003",
            "name": "Мадина Тричева",
            "text": "Чисто, спокойно, есть место под шашлыки и беседка. Баня тёплая, пар хороший. Удобно для компании до 6–8 человек.",
            "rating": 5,
            "date": "05.09.2026",
        },
        {
            "id": "sb-004",
            "name": "Андрей Климов",
            "text": "Брали на сутки с друзьями — понравилась планировка и территория. Мангал, парковка, Wi‑Fi работал стабильно.",
            "rating": 5,
            "date": "17.08.2026",
        },
        {
            "id": "sb-005",
            "name": "Елена Сафонова",
            "text": "Хороший вариант уехать из города ненадолго. В доме тепло, кухня оборудована. Отдельное спасибо за быстрые ответы в мессенджере.",
            "rating": 5,
            "date": "30.07.2026",
        },
        {
            "id": "sb-006",
            "name": "Игорь Панин",
            "text": "Уже второй раз — как дом родной. Тихо, лес рядом, вечером приятно посидеть у костра. Рекомендую для отдыха без суеты.",
            "rating": 5,
            "date": "12.06.2026",
        },
        {
            "id": "sb-007",
            "name": "Ольга Жданова",
            "text": "Фото на сайте совпадают с реальностью. Понравились комнаты и отдельная баня. Заезд по берёзовой аллее — ориентир дом 7.",
            "rating": 5,
            "date": "03.05.2026",
        },
        {
            "id": "sb-008",
            "name": "Павел Романов",
            "text": "Снимали на день рождения — всем хватило места, музыка без претензий соседей. Бассейн и баня сделали вечер.",
            "rating": 5,
            "date": "18.04.2026",
        },
        {
            "id": "sb-009",
            "name": "Светлана Миронова",
            "text": "Дети купались, мы парились — отличный баланс. Дом аккуратный, постельное свежее. В 2ГИС адрес совпадает.",
            "rating": 5,
            "date": "25.03.2026",
        },
        {
            "id": "sb-010",
            "name": "Дмитрий Чернов",
            "text": "Нормальная цена за такой уровень. Удобно добираться из Кирова, на месте всё объяснили. Остались довольны.",
            "rating": 5,
            "date": "08.02.2026",
        },
    ],
}

TEXT_EXTS = {".html", ".js", ".json", ".md", ".txt", ".css", ".bat"}


def patch_text(text: str) -> str:
    for old, new in SUBS:
        text = text.replace(old, new)
    text = text.replace(
        '<div class="eyebrow hero-eyebrow-city">пос. Сосновый</div>',
        f'<div class="eyebrow hero-eyebrow-city">{REGION_EYEBROW}</div>',
    )
    text = text.replace('<b id="stat-reviews">65</b>', '<b id="stat-reviews">42</b>')
    text = text.replace("д. пос. Сосновый", REGION_EYEBROW)
    return text


def write_reviews() -> None:
    js = (
        "// Static snapshot from 2GIS — do not fetch at runtime\n"
        "window.RIVER_HOME_SITE_REVIEWS = "
        + json.dumps(REVIEWS, ensure_ascii=False, indent=2)
        + ";\n"
    )
    (ROOT / "reviews-data.js").write_text(js, encoding="utf-8")
    (ROOT / "data" / "reviews-2gis.json").write_text(
        json.dumps(REVIEWS, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    short = {**REVIEWS, "reviews": REVIEWS["reviews"][:5]}
    (ROOT / "data" / "reviews.json").write_text(
        json.dumps(short, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def walk() -> None:
    skip = {"photoHouse", "fonts", "vendor", ".git"}
    for path in ROOT.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in TEXT_EXTS:
            continue
        if any(p in skip for p in path.parts):
            continue
        if path.name.endswith("rebrand-fictional-guest-house.py"):
            continue
        if path.name == "apply-fictional-demo-data.py":
            continue
        raw = path.read_text(encoding="utf-8")
        out = patch_text(raw)
        if out != raw:
            path.write_text(out, encoding="utf-8")


def readme() -> None:
    (ROOT / "README.md").write_text(
        f"""# Папка «образец»

Шаблон сайта гостевого дома на базе `ns-house-omsk`.

На сайте вымышленный объект **{NAME_QUOTED}** ({ADDRESS}) — выглядит как обычная карточка домика.
Фото в `photoHouse/` взяты из исходника без правок.

Локально: `python server.py` → http://127.0.0.1:8170/
""",
        encoding="utf-8",
    )


def main() -> None:
    walk()
    write_reviews()
    readme()
    (ROOT / "deploy-version.txt").write_text("sosnoviy-bor-fictional-20261215\n", encoding="utf-8")
    print("OK")


if __name__ == "__main__":
    main()
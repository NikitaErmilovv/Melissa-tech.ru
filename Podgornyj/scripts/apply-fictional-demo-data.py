#!/usr/bin/env python3
"""One-off: replace real client data with fictional demo content (photos unchanged)."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

REPLACEMENTS: list[tuple[str, str]] = [
    ("<!-- river-home-terentievo -->", "<!-- obrazets-demo -->"),
    ("NS HOUSE", "ОБРАЗЕЦ"),
    ("Ns house", "Дом-образец"),
    ("«Ns house»", "«Дом-образец»"),
    ("Омская область, Садовод-1, 10-я аллея, 1310/1", "Кировская область, пос. Сосновый, ул. Берёзовая, 7"),
    ("Омский район", "пос. Сосновый"),
    ("Садовод", "Сосновый"),
    ("д. Омский район", "пос. Сосновый"),
    ("+79136293900", "+79001002030"),
    ("+7 (913) 629-39-00", "+7 (900) 100-20-30"),
    ("79136293900", "79001002030"),
    ("nshouseomsk@yandex.ru", "demo@guest-house.sample"),
    (
        "https://2gis.ru/omsk/firm/70000001094594963",
        "https://2gis.ru/kirov/firm/70000001987654321",
    ),
    ("55.036142,73.348461", "58.603600,49.668000"),
    ("ns-house-photos-20261201", "obrazets-photos-20261215"),
    ("© 2026 NS HOUSE", "© 2026 Дом-образец (демо)"),
    ("© 2026 ОБРАЗЕЦ", "© 2026 Дом-образец (демо)"),
    (
        "Гостевой дом Ns house в Садовод-1 — спокойный загородный отдых в Омском районе.",
        "Учебный макет гостевого дома в вымышленном посёлке Сосновый — только демонстрация верстки.",
    ),
    (
        "Гостевой дом Ns house в Садовод-1",
        "Дом-образец в пос. Сосновый",
    ),
    (
        "Интерьер, баня и территория — Ns house в Садовод-1.",
        "Интерьер, баня и территория — демо-макет (фото оригинальные, данные вымышленные).",
    ),
]

TEXT_EXTS = {".html", ".js", ".json", ".md", ".py", ".txt", ".css", ".bat"}

FICTIONAL_REVIEWS = {
    "meta": {
        "source": "Fictional demo snapshot (not 2GIS)",
        "firmId": "70000001987654321",
        "slug": "obrazets",
        "snapshotAt": "2026-12-15",
        "rating": 4.9,
        "ratingsCount": 12,
        "carouselCount": 6,
    },
    "reviews": [
        {
            "id": "demo-001",
            "name": "Анна Демова",
            "text": "Тестовый отзыв для макета: уютно, чисто, хорошая баня. Адрес и контакты на сайте вымышленные.",
            "rating": 5,
            "date": "01.12.2026",
        },
        {
            "id": "demo-002",
            "name": "Пётр Примеров",
            "text": "Демонстрационная страница — фотографии настоящие, название и карта придуманы для образца.",
            "rating": 5,
            "date": "15.11.2026",
        },
        {
            "id": "demo-003",
            "name": "Мария Шаблонова",
            "text": "Удобная планировка, приятная территория. Используйте этот сайт как шаблон под своего клиента.",
            "rating": 5,
            "date": "03.10.2026",
        },
        {
            "id": "demo-004",
            "name": "Игорь Макетов",
            "text": "Всё понравилось в демо-режиме. Телефон +7 (900) 100-20-30 не принимает звонки.",
            "rating": 5,
            "date": "20.09.2026",
        },
        {
            "id": "demo-005",
            "name": "Елена Образцова",
            "text": "Спокойное место, хороший отдых компанией. Отзыв сгенерирован для витрины Melissa-tech.",
            "rating": 4,
            "date": "05.08.2026",
        },
        {
            "id": "demo-006",
            "name": "Олег Вымышленный",
            "text": "Рекомендую смотреть альбомы и структуру блоков — контент легко заменить в студии.",
            "rating": 5,
            "date": "12.07.2026",
        },
    ],
}


def apply_replacements(text: str) -> str:
    for old, new in REPLACEMENTS:
        text = text.replace(old, new)
    # leftover brand fixes after NS HOUSE -> ОБРАЗЕЦ
    text = text.replace(
        "Здравствуйте! Хочу забронировать Дом-образец.",
        "Здравствуйте! Интересует демо-бронирование (макет).",
    )
    text = re.sub(
        r"<title>Дом-образец — гостевой дом, [^<]+</title>",
        "<title>Дом-образец — демо-макет гостевого дома</title>",
        text,
    )
    return text


def patch_server_py() -> None:
    path = ROOT / "server.py"
    text = path.read_text(encoding="utf-8")
    text = text.replace("PORT = 8152", "PORT = 8170")
    text = text.replace(
        'FIRM_URL = "https://2gis.ru/krasnoyarsk/firm/70000001100637525"',
        'FIRM_URL = "https://2gis.ru/kirov/firm/70000001987654321"',
    )
    path.write_text(text, encoding="utf-8")


def patch_contacts_config() -> None:
    path = ROOT / "contacts-config.js"
    text = path.read_text(encoding="utf-8")
    text = apply_replacements(text)
    text = text.replace("55.036142", "58.603600").replace("73.348461", "49.668000")
    path.write_text(text, encoding="utf-8")


def write_reviews() -> None:
    reviews_js = (
        "// Fictional demo reviews — not from 2GIS\n"
        "window.RIVER_HOME_SITE_REVIEWS = "
        + json.dumps(FICTIONAL_REVIEWS, ensure_ascii=False, indent=2)
        + ";\n"
    )
    (ROOT / "reviews-data.js").write_text(reviews_js, encoding="utf-8")
    (ROOT / "data" / "reviews-2gis.json").write_text(
        json.dumps(FICTIONAL_REVIEWS, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    simple = {
        "meta": {
            **FICTIONAL_REVIEWS["meta"],
            "source": "Fictional demo (gallery template)",
        },
        "reviews": FICTIONAL_REVIEWS["reviews"][:4],
    }
    (ROOT / "data" / "reviews.json").write_text(
        json.dumps(simple, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def walk_text_files() -> None:
    skip_dirs = {"scripts", "photoHouse", "fonts", "vendor", ".git"}
    for path in ROOT.rglob("*"):
        if not path.is_file():
            continue
        if any(part in skip_dirs for part in path.parts):
            if path.parent.name == "scripts" and path.name != "apply-fictional-demo-data.py":
                continue
        if path.suffix.lower() not in TEXT_EXTS:
            continue
        if path.name == "apply-fictional-demo-data.py":
            continue
        raw = path.read_text(encoding="utf-8")
        updated = apply_replacements(raw)
        if updated != raw:
            path.write_text(updated, encoding="utf-8")


def write_readme() -> None:
    (ROOT / "README.md").write_text(
        """# Образец (демо-макет)

Копия шаблона на базе `ns-house-omsk`. **Все тексты, контакты, адрес и ссылки 2ГИС вымышленные.**
Фотографии в `photoHouse/` — те же файлы, что в исходнике (для демонстрации вёрстки).

Локально: `python server.py` → http://127.0.0.1:8170/

Демо-адрес: Кировская область, пос. Сосновый, ул. Берёзовая, 7  
2ГИС (фиктивная карточка): https://2gis.ru/kirov/firm/70000001987654321  
Телефон: +7 (900) 100-20-30 (не используется)
""",
        encoding="utf-8",
    )


def main() -> None:
    walk_text_files()
    patch_contacts_config()
    patch_server_py()
    write_reviews()
    write_readme()
    (ROOT / "deploy-version.txt").write_text("obrazets-demo-20261215\n", encoding="utf-8")
    print("Done:", ROOT)


if __name__ == "__main__":
    main()
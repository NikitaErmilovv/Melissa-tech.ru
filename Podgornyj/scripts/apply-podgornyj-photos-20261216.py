#!/usr/bin/env python3
"""28 photos → hero + 3 house albums for Podgornyj."""
from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = Path(r"C:\Users\Никита\.grok\agent-host-daemon\projects\C-Users\assets")
V = "podgornyj-photos-20261216-v2"
BRAND = "Podgornyj"

SOURCES = [
    "image-8739fa22-d36e-49a6-b869-5973c0a99440.jpg",
    "image-3636818b-56db-46f5-a31a-44393d714af7.jpg",
    "image-adde4168-020e-4921-9e49-46d68f726002.jpg",
    "image-203fdc23-6f8e-4ce6-97ba-9d45c2ef8ae2.jpg",
    "image-f4de730f-b60c-4378-a437-9d9ed923bd90.jpg",
    "image-20bc4b83-a60f-4331-b893-cb17a1e7e5df.jpg",
    "image-cf6a1614-3fe7-43b7-9ff8-eae9107d7b26.jpg",
    "image-52dd822d-1f5a-401c-8f1c-1789710c2445.jpg",
    "image-8a1e7633-c468-4ee9-a99c-02de99666c9e.png",
    "image-e435a64b-882f-4965-bd0f-9385e94b3c13.jpg",
    "image-7065920b-0582-41dd-bb19-ac15a9a2a123.jpg",
    "image-ec4e74bc-79fb-4c38-8331-e61c288f95a2.jpg",
    "image-f6817a43-caa3-47f6-8cb2-0fa8eb9ef134.jpg",
    "image-9967c288-2792-4284-aa81-45bc6f19d99f.jpg",
    "image-27274e6d-83af-4ca5-bc02-591fd95a98bf.jpg",
    "image-3e8b7041-fb15-43fe-80f2-898e399e5fa7.jpg",
    "image-9d1b2bf5-f7b8-4cd0-b675-c43c92d346ff.png",
    "image-9f836262-dbe8-4a6a-8d6e-1845354d7633.jpg",
    "image-b030e212-8e61-476f-a562-d5f98dbbfbff.jpg",
    "image-5bdbcf9d-9cec-4485-98bd-a26e4d141536.jpg",
    "image-23b844ef-8e9b-4fd9-b855-cdca6d13bb75.jpg",
    "image-81b171c8-a6b6-4444-b09f-ccaf99d7f880.jpg",
    "image-3f7070ab-ed97-445f-8688-4e00f7b736cf.jpg",
    "image-1d317e2d-b36e-46e3-bf37-2ce3873a66fa.jpg",
    "image-bcfdf603-61f8-4f3d-bfa1-e073bebe6d1f.jpg",
    "image-63267b05-900a-453d-914c-a80939d11cd8.jpg",
    "image-797c0627-a7d7-4481-9653-93d2213d07b6.jpg",
    "image-82703b9b-a92d-4237-a8a2-43f702bc9963.jpg",
]

FOLDERS = {
    "dom120": "Дом 1 — 120 кв.м.",
    "dom80": "Дом 2 — 80 кв.м.",
    "dom60": "Дом 3 — 60 кв.м.",
}

ALBUMS = [
    {
        "key": "dom120",
        "href": "services/dom-120.html",
        "slug": "dom-120",
        "label": "Дом 1 — 120 кв.м.",
        "kicker": "Дом 1",
        "kino": "120",
        "base": "кв.м.",
        "script": "большой дом",
        "lead": "Просторный дом для семьи и компании — интерьер, спальни и общие зоны.",
        "hero_kicker": "120 кв.м.",
        "hero_title_kino": "Дом 1",
        "hero_p": "Большой дом 120 кв.м. — гостиная, спальни, кухня и терраса.",
        "photo_slots": list(range(1, 10)),
    },
    {
        "key": "dom80",
        "href": "services/dom-80.html",
        "slug": "dom-80",
        "label": "Дом 2 — 80 кв.м.",
        "kicker": "Дом 2",
        "kino": "80",
        "base": "кв.м.",
        "script": "средний дом",
        "lead": "Дом 80 кв.м. — комфорт для отдыха с близкими.",
        "hero_kicker": "80 кв.м.",
        "hero_title_kino": "Дом 2",
        "hero_p": "Дом 80 кв.м. — уютные комнаты и всё необходимое для проживания.",
        "photo_slots": list(range(10, 18)),
    },
    {
        "key": "dom60",
        "href": "services/dom-60.html",
        "slug": "dom-60",
        "label": "Дом 3 — 60 кв.м.",
        "kicker": "Дом 3",
        "kino": "60",
        "base": "кв.м.",
        "script": "компактный",
        "lead": "Компактный дом 60 кв.м. — уютный вариант для пары или небольшой компании.",
        "hero_kicker": "60 кв.м.",
        "hero_title_kino": "Дом 3",
        "hero_p": "Дом 60 кв.м. — спальня, гостиная и веранда с видом на сад.",
        "photo_slots": [22, 18, 19, 20, 21, 23, 24, 25, 26, 27],
    },
]


def ext_for(path: Path) -> str:
    return ".png" if path.suffix.lower() == ".png" else ".jpg"


def copy_album(slot_indices: list[int], folder: Path) -> list[str]:
    folder.mkdir(parents=True, exist_ok=True)
    names: list[str] = []
    for i, slot in enumerate(slot_indices, start=1):
        src = ASSETS / SOURCES[slot]
        if not src.is_file():
            raise FileNotFoundError(src)
        name = f"{i:02d}{ext_for(src)}"
        shutil.copy2(src, folder / name)
        names.append(name)
        for old in folder.glob(f"{i:02d}.*"):
            if old.name != name:
                old.unlink(missing_ok=True)
    for old in folder.iterdir():
        m = re.match(r"^(\d+)\.", old.name)
        if m and int(m.group(1)) > len(slot_indices):
            old.unlink(missing_ok=True)
    return names


def carousel_items(folder: str, names: list[str], alt: str) -> list[dict]:
    return [
        {"image": f"photoHouse/{folder}/{n}?v={V}", "alt": f"{alt} — {BRAND}"}
        for n in names
    ]


def patch_carousel(html: str, label: str, items: list[dict]) -> str:
    pat = (
        rf'(<div class="depth-carousel"[^>]*data-label="{re.escape(label)}"[^>]*>\s*'
        rf'<script type="application/json" class="depth-carousel__items">)(\[.*?\])(</script>)'
    )
    return re.sub(
        pat,
        lambda m: m.group(1) + json.dumps(items, ensure_ascii=False) + m.group(3),
        html,
        count=1,
        flags=re.S,
    )


def write_album_page(album: dict, names: list[str]) -> None:
    folder = FOLDERS[album["key"]]
    gallery = []
    for n in names:
        src = f"../photoHouse/{folder}/{n}?v={V}"
        gallery.append(
            f'    <a class="g g--media" href="{src}"><img data-src="{src}" alt="{album["label"]} — {BRAND}" loading="lazy" decoding="async"></a>'
        )
    gallery_html = "\n".join(gallery) + "\n"
    html = f"""<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preload" href="../fonts/Kino1909.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../fonts/GreatVibes-Regular.woff2" as="font" type="font/woff2" crossorigin>
<meta name="robots" content="noindex, nofollow">
<title>{album["label"]} — {BRAND}</title>
<link rel="stylesheet" href="../styles.css?v=167">
</head>
<body class="page-sub">
<nav class="site-nav">
  <div class="logo"><a href="../index.html"><span class="brand-stack brand-stack--compact brand-stack--org-name"><span class="brand-stack__base">PODGORNYJ</span></span></a></div>
  <div class="links"><a href="../index.html#house-albums">Фото</a><a href="../index.html#booking">Бронь</a><a href="../index.html#reviews">Отзывы</a><a href="../index.html#contacts">Контакты</a></div>
  <div class="nav-actions">
    <a class="phone" href="tel:+79625827484">+7 (962) 582-74-84</a>
    <button class="nav-burger" type="button" aria-label="Открыть меню" aria-expanded="false">
      <span class="nav-burger-line"></span>
      <span class="nav-burger-line"></span>
      <span class="nav-burger-line"></span>
    </button>
  </div>
  <div class="nav-mobile-menu">
    <a href="../index.html#house-albums">Фото</a>
    <a href="../index.html#booking">Бронь</a>
    <a href="../index.html#reviews">Отзывы</a>
    <a href="../index.html#contacts">Контакты</a>
  </div>
</nav>

<section class="subpage-hero subpage-hero--service">
  <div class="kicker">{album["hero_kicker"]}</div>
  <h1><span class="title-kino-line">{album["hero_title_kino"]}</span><span class="brand-stack brand-stack--section brand-stack--page-hero"><span class="brand-stack__base">{album["base"]}</span><span class="brand-stack__script">{album["script"]}</span></span></h1>
  <p>{album["hero_p"]}</p>
</section>

<section class="section section--album-gallery">
  <div class="gallery gallery--portfolio">
{gallery_html}  </div>
</section>
<section class="section section--album-crosslinks">
  <div data-album-more-slot data-album-current="{album["slug"]}"></div>
  <div class="actions" style="margin-top:32px">
    <a class="button" href="../index.html#booking">ЗАБРОНИРОВАТЬ</a>
    <a class="button dark" href="../contact.html">КОНТАКТЫ</a>
  </div>
</section>
<script src="../nav.js?v=2"></script>
<script src="../gallery-load.js?v=1"></script>
<script src="../album-more.js?v=1"></script>
</body>
</html>
"""
    (ROOT / "services" / f"{album['slug'].replace('dom-', 'dom-')}.html").write_text(html, encoding="utf-8")
    out = ROOT / "services" / Path(album["href"]).name
    out.write_text(html, encoding="utf-8")


def rebuild_index(album_data: list[tuple[dict, list[str]]]) -> None:
    rows = []
    for n, (album, names) in enumerate(album_data):
        flip = ' album-row--flip' if n % 2 == 1 else ""
        tilt = "left" if n % 2 == 1 else "right"
        folder = FOLDERS[album["key"]]
        items = json.dumps(carousel_items(folder, names, album["label"]), ensure_ascii=False)
        rows.append(
            f"""    <article class="album-row{flip}">
      <div class="depth-carousel" data-depth-carousel data-tilt-direction="{tilt}" data-autoplay="false" data-label="{album["label"]}" data-href="{album["href"]}">
        <script type="application/json" class="depth-carousel__items">{items}</script>
      </div>
      <div class="album-copy">
        <div class="kicker">{album["kicker"]}</div>
        <h3 class="album-title"><span class="title-kino-line">{album["kino"]}</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">{album["base"]}</span><span class="brand-stack__script">{album["script"]}</span></span></h3>
        <p>{album["lead"]}</p>
        <div class="actions"><a class="button" href="{album["href"]}">СМОТРЕТЬ АЛЬБОМ</a></div>
      </div>
    </article>"""
        )
    block = "\n".join(rows)
    idx = (ROOT / "index.html").read_text(encoding="utf-8")
    idx = re.sub(
        r'<p class="intro">Интерьер, баня и территория — Podgornyj в с\. Манжерок\.</p>',
        '<p class="intro">Три гостевых домика на усадьбе Podgornyj в с. Манжерок — 120, 80 и 60 кв.м.</p>',
        idx,
    )
    idx = re.sub(
        r'<div class="album-list">.*?</div>\s*</section>\s*\n<section class="section" id="reviews">',
        f'<div class="album-list">\n{block}\n  </div>\n</section>\n\n<section class="section" id="reviews">',
        idx,
        count=1,
        flags=re.S,
    )
    idx = re.sub(r"podgornyj-photos-20261216(-v2)?", V, idx)
    idx = re.sub(
        r'hero-cover\.jpg\?v=[^"]+',
        f"hero-cover.jpg?v={V}",
        idx,
    )
    (ROOT / "index.html").write_text(idx, encoding="utf-8")


def write_services_index(counts: dict[str, int]) -> None:
    rows = []
    for i, album in enumerate(ALBUMS, start=1):
        c = counts[album["key"]]
        rows.append(
            f'    <a class="service-row" href="{album["href"]}" id="album-{i:02d}"><div class="idx">{i:02d}</div><div><h3>{album["label"]}</h3><div class="service-desc"><p class="service-lead">{album["lead"]}</p></div></div><div class="cost">{c} фото</div></a>'
        )
    svc = (ROOT / "services.html").read_text(encoding="utf-8")
    svc = re.sub(
        r'<section class="section">\s*<div class="service-list">.*?</section>',
        "<section class=\"section\">\n  <div class=\"service-list\">\n"
        + "\n".join(rows)
        + "\n  </div>\n</section>",
        svc,
        count=1,
        flags=re.S,
    )
    svc = re.sub(r"podgornyj-photos-20261216(-v2)?", V, svc)
    svc = svc.replace(
        "<p>Комнаты, баня и территория.</p>",
        "<p>Три домика: 120, 80 и 60 кв.м.</p>",
    )
    (ROOT / "services.html").write_text(svc, encoding="utf-8")


def write_album_more(previews: dict[str, str]) -> None:
    lines = []
    for album in ALBUMS:
        prev = previews[album["key"]]
        lines.append(
            f"    {{ id: '{album['slug']}', href: '{Path(album['href']).name}', title: '{album['kicker']}', kicker: '{album['base']}', lead: '{album['script']}', preview: '{prev}' }},"
        )
    js = f"""(function () {{
  var ALBUMS = [
{chr(10).join(lines)}
  ];
"""
    rest = (ROOT / "album-more.js").read_text(encoding="utf-8")
    rest = re.sub(r"^\(function \(\) \{\s*var ALBUMS = \[.*?\];\s*", js, rest, count=1, flags=re.S)
    rest = re.sub(r"podgornyj-photos-20261216(-v2)?", V, rest)
    (ROOT / "album-more.js").write_text(rest, encoding="utf-8")


def main() -> None:
    shutil.copy2(ASSETS / SOURCES[0], ROOT / "photoHouse" / "hero-cover.jpg")
    counts: dict[str, int] = {}
    previews: dict[str, str] = {}
    album_data: list[tuple[dict, list[str]]] = []
    manifest: dict = {"hero": f"photoHouse/hero-cover.jpg?v={V}"}

    for album in ALBUMS:
        folder = ROOT / "photoHouse" / FOLDERS[album["key"]]
        names = copy_album(album["photo_slots"], folder)
        counts[album["key"]] = len(names)
        previews[album["key"]] = f"../photoHouse/{FOLDERS[album['key']]}/{names[0]}?v={V}"
        manifest[FOLDERS[album["key"]]] = [
            f"photoHouse/{FOLDERS[album['key']]}/{n}" for n in names
        ]
        write_album_page(album, names)
        album_data.append((album, names))

    (ROOT / "data" / "gallery-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    rebuild_index(album_data)
    write_services_index(counts)
    write_album_more(previews)
    (ROOT / "deploy-version.txt").write_text("podgornyj-photos-20261216-v2\n", encoding="utf-8")
    print("OK", sum(counts.values()) + 1, "images", counts)


if __name__ == "__main__":
    main()
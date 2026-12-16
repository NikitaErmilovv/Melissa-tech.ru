#!/usr/bin/env python3
"""Install 20 Avito/2GIS photos for «На алтае» + sync gallery HTML."""
from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = Path(r"C:\Users\Никита\.grok\agent-host-daemon\projects\C-Users\assets")
V = "na-altae-photos-20261216-v2"
ALT_BRAND = "На Алтае"

SOURCES = [
    "image-7b63dccb-5e96-4f5c-bd77-1c259ce60e5b.jpg",
    "image-504e8254-3986-4dcb-bae5-69d63b3fd7ed.jpg",
    "image-76cbe346-c7fa-4fb5-a28c-48929727b95c.jpg",
    "image-55c58039-c8fa-4252-9fe8-4d8c603d5fd4.jpg",
    "image-99839911-5947-4c5d-b755-15a383e71359.jpg",
    "image-52e7e0ad-1f08-4efa-a146-353d9e187e88.png",
    "image-bc04bcbc-0ed1-4c11-a188-cadb4433d8a3.png",
    "image-7af3e1ef-f138-4eab-82f9-666232a5819b.png",
    "image-531efa59-9f98-45c9-82b8-9cc392462196.jpg",
    "image-f081dc6a-7ac6-44b4-bf08-1ef3de4e7edb.png",
    "image-a7332b8e-6040-473b-877f-39bf2b51c073.jpg",
    "image-030ac147-736e-4c3e-857c-aa9241527556.jpg",
    "image-79dffcdd-7387-4bfd-9bce-96a465865ba1.png",
    "image-c7260322-490d-4571-ae26-480c103ba8b2.png",
    "image-f702af54-40d7-4b2f-ab4f-fe7dcf1de8aa.jpg",
    "image-04f5005b-d255-467a-98ee-f11599ca5c33.png",
    "image-8101123a-9165-4202-96ea-17985cc6d69b.jpg",
    "image-3f07fa95-2f93-4493-b85c-1026f6998644.jpg",
    "image-662c2847-fd52-4b4d-8679-5bdfd3c833c0.jpg",
    "image-117dac1e-318a-494b-93f9-9d4a61648a7a.png",
]

ROOM = ROOT / "photoHouse" / "Комнаты внутри дома"
TERR = ROOT / "photoHouse" / "Территория у дома"
BANYA = ROOT / "photoHouse" / "Баня"


def ext_for(path: Path) -> str:
    return ".png" if path.suffix.lower() == ".png" else ".jpg"


def copy_batch(src_files: list[str], dest_dir: Path, count: int) -> list[str]:
    dest_dir.mkdir(parents=True, exist_ok=True)
    names: list[str] = []
    for i, src_name in enumerate(src_files[:count], start=1):
        src = ASSETS / src_name
        if not src.is_file():
            raise FileNotFoundError(src)
        ext = ext_for(src)
        name = f"{i:02d}{ext}"
        shutil.copy2(src, dest_dir / name)
        names.append(name)
        for old in dest_dir.glob(f"{i:02d}.*"):
            if old.name != name:
                old.unlink(missing_ok=True)
    for old in dest_dir.iterdir():
        m = re.match(r"^(\d+)\.", old.name)
        if m and int(m.group(1)) > count:
            old.unlink(missing_ok=True)
    return names


def carousel_items(folder: str, names: list[str], alt: str) -> list[dict[str, str]]:
    return [
        {"image": f"photoHouse/{folder}/{n}?v={V}", "alt": f"{alt} — {ALT_BRAND}"}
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


def gallery_block(folder: str, prefix: str, names: list[str], alt: str) -> str:
    lines = []
    for n in names:
        src = f"{prefix}photoHouse/{folder}/{n}?v={V}"
        lines.append(
            f'    <a class="g g--media" href="{src}"><img data-src="{src}" alt="{alt} — {ALT_BRAND}" loading="lazy" decoding="async"></a>'
        )
    return "\n".join(lines) + "\n"


def patch_service(rel: str, folder: str, names: list[str], alt: str) -> None:
    path = ROOT / rel
    text = path.read_text(encoding="utf-8")
    prefix = "../" if rel.startswith("services/") else ""
    block = gallery_block(folder, prefix, names, alt)
    text = re.sub(
        r"<section class=\"section section--album-gallery\"><div class=\"gallery gallery--portfolio\">.*?</div></section>",
        f'<section class="section section--album-gallery"><div class="gallery gallery--portfolio">\n{block}</div></section>',
        text,
        count=1,
        flags=re.S,
    )
    path.write_text(text, encoding="utf-8")


def bump_cache(text: str) -> str:
    return re.sub(r"na-altae-photos-20261216(-v2)?", V, text)


def main() -> None:
    hero_src = ASSETS / SOURCES[0]
    shutil.copy2(hero_src, ROOT / "photoHouse" / "hero-cover.jpg")

    room_names = copy_batch(SOURCES[1:9], ROOM, 8)
    terr_names = copy_batch(SOURCES[9:16], TERR, 7)
    banya_names = copy_batch(SOURCES[16:20], BANYA, 4)

    manifest = {
        "hero": f"photoHouse/hero-cover.jpg?v={V}",
        "Комнаты внутри дома": [f"photoHouse/Комнаты внутри дома/{n}" for n in room_names],
        "Территория у дома": [f"photoHouse/Территория у дома/{n}" for n in terr_names],
        "Мангал, беседки и баня": [f"photoHouse/Баня/{n}" for n in banya_names],
    }
    (ROOT / "data" / "gallery-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    idx = (ROOT / "index.html").read_text(encoding="utf-8")
    idx = bump_cache(idx)
    idx = patch_carousel(idx, "Комнаты внутри дома", carousel_items("Комнаты внутри дома", room_names, "Комнаты внутри дома"))
    idx = patch_carousel(idx, "Территория у дома", carousel_items("Территория у дома", terr_names, "Территория у дома"))
    idx = patch_carousel(idx, "Баня", carousel_items("Баня", banya_names, "Мангал, беседки и баня"))
    idx = idx.replace('<div class="kicker">Баня</div>', '<div class="kicker">Отдых</div>')
    idx = idx.replace(
        '<h3 class="album-title"><span class="title-kino-line">Баня</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">и</span><span class="brand-stack__script">сауна</span></span></h3>',
        '<h3 class="album-title"><span class="title-kino-line">Мангал</span><span class="brand-stack brand-stack--section"><span class="brand-stack__base">беседки</span><span class="brand-stack__script">и баня</span></span></h3>',
    )
    idx = idx.replace(
        "<p>Отдельный банный блок с парной и зоной отдыха.</p>",
        "<p>Мангальная зона, беседки и баня для наших гостей.</p>",
    )
    (ROOT / "index.html").write_text(idx, encoding="utf-8")

    patch_service("services/komnaty.html", "Комнаты внутри дома", room_names, "Комнаты внутри дома")
    patch_service("services/territoriya.html", "Территория у дома", terr_names, "Территория у дома")
    patch_service("services/banya.html", "Баня", banya_names, "Мангал, беседки и баня")

    banya = (ROOT / "services/banya.html").read_text(encoding="utf-8")
    banya = banya.replace("<title>Баня — На Алтае</title>", "<title>Мангал, беседки и баня — На Алтае</title>")
    banya = banya.replace('<div class="kicker">Парная</div>', '<div class="kicker">Для гостей</div>')
    banya = banya.replace(
        "<h1><span class=\"title-kino-line\">Баня</span></h1>",
        "<h1><span class=\"title-kino-line\">Мангал</span><span class=\"brand-stack brand-stack--section brand-stack--page-hero\"><span class=\"brand-stack__base\">беседки</span><span class=\"brand-stack__script\">и баня</span></span></h1>",
    )
    banya = banya.replace("<p>Сауна, комната отдыха и зона перед парилкой.</p>", "<p>Мангальная зона, беседки и баня для наших гостей.</p>")
    (ROOT / "services/banya.html").write_text(banya, encoding="utf-8")

    for path in [
        ROOT / "album-more.js",
        ROOT / "services.html",
        ROOT / "about.html",
        ROOT / "contact.html",
    ]:
        if path.is_file():
            path.write_text(bump_cache(path.read_text(encoding="utf-8")), encoding="utf-8")

    am = ROOT / "album-more.js"
    am.write_text(
        am.read_text(encoding="utf-8")
        .replace("title: 'Баня', kicker: 'Парная', lead: 'Сауна'", "title: 'Мангал и баня', kicker: 'Двор', lead: 'Беседки'"),
        encoding="utf-8",
    )
    svc = (ROOT / "services.html").read_text(encoding="utf-8")
    svc = re.sub(
        r"<section class=\"section\">\s*<div class=\"service-list\">.*?</section>",
        """<section class="section">
  <div class="service-list">
    <a class="service-row" href="services/komnaty.html" id="album-01"><div class="idx">01</div><div><h3>Комнаты внутри дома</h3><div class="service-desc"><p class="service-lead">Интерьер и удобства в номерах.</p></div></div><div class="cost">8 фото</div></a>
    <a class="service-row" href="services/territoriya.html" id="album-02"><div class="idx">02</div><div><h3>Территория у дома</h3><div class="service-desc"><p class="service-lead">Двор, вид на горы и подъезд.</p></div></div><div class="cost">7 фото</div></a>
    <a class="service-row" href="services/banya.html" id="album-03"><div class="idx">03</div><div><h3>Мангал, беседки и баня</h3><div class="service-desc"><p class="service-lead">Зона отдыха для гостей.</p></div></div><div class="cost">4 фото</div></a>
  </div>
</section>""",
        svc,
        count=1,
        flags=re.S,
    )
    svc = svc.replace("<p>Комнаты, баня и территория.</p>", "<p>Комнаты, территория, мангал, беседки и баня.</p>")
    (ROOT / "services.html").write_text(bump_cache(svc), encoding="utf-8")

    coord = "50.742426,86.112504"
    for rel in ROOT.rglob("*"):
        if rel.is_file() and rel.suffix.lower() in {".html", ".js"} and "photoHouse" not in rel.parts:
            t = rel.read_text(encoding="utf-8")
            n = t.replace("50.742453,86.112526", coord)
            if "mapLat" in t:
                n = re.sub(r"mapLat:\s*50\.742453", "mapLat: 50.742426", n)
                n = re.sub(r"mapLon:\s*86\.112526", "mapLon: 86.112504", n)
            if n != t:
                rel.write_text(n, encoding="utf-8")

    print("OK photos", len(SOURCES), "v", V)


if __name__ == "__main__":
    main()
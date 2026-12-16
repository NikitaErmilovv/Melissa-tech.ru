from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
V = "na-altae-photos-20261216-v2"
ALT = "На Алтае"


def list_names(folder: str) -> list[str]:
    d = ROOT / "photoHouse" / folder
    return sorted(f.name for f in d.iterdir() if f.is_file())


def gallery_block(folder: str, names: list[str], alt: str) -> str:
    lines = []
    for n in names:
        src = f"../photoHouse/{folder}/{n}?v={V}"
        lines.append(
            f'    <a class="g g--media" href="{src}"><img data-src="{src}" alt="{alt} — {ALT}" loading="lazy" decoding="async"></a>'
        )
    return "\n".join(lines) + "\n"


for rel, folder, alt in [
    ("services/komnaty.html", "Комнаты внутри дома", "Комнаты внутри дома"),
    ("services/territoriya.html", "Территория у дома", "Территория у дома"),
    ("services/banya.html", "Баня", "Мангал, беседки и баня"),
]:
    names = list_names(folder)
    path = ROOT / rel
    text = path.read_text(encoding="utf-8")
    block = gallery_block(folder, names, alt)
    text2, n = re.subn(
        r'<section class="section section--album-gallery">\s*<div class="gallery gallery--portfolio">.*?</div>\s*</section>',
        f'<section class="section section--album-gallery"><div class="gallery gallery--portfolio">\n{block}</div></section>',
        text,
        count=1,
        flags=re.S,
    )
    if not n:
        raise SystemExit(f"no match {rel}")
    path.write_text(text2, encoding="utf-8")
    print(rel, len(names))
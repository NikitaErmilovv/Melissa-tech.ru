from pathlib import Path

root = Path(__file__).resolve().parents[1]
subs = [
    ("© 2026 На Алтае (демо)", "© 2026 НА АЛТАЕ"),
    ("На Алтае, с. Онгудай (демо-адрес)", "На Алтае, с. Онгудай, Онгудай"),
    ("в Онгудайе", "в Онгудае"),
    (
        '<div class="eyebrow hero-eyebrow-city">с. Онгудай</div>',
        '<div class="eyebrow hero-eyebrow-city">Онгудай</div>',
    ),
]
for p in root.rglob("*"):
    if p.suffix.lower() not in {".html", ".js"}:
        continue
    if "photoHouse" in p.parts or "scripts" in p.parts:
        continue
    t = p.read_text(encoding="utf-8")
    o = t
    for a, b in subs:
        t = t.replace(a, b)
    if t != o:
        p.write_text(t, encoding="utf-8")
print("done")
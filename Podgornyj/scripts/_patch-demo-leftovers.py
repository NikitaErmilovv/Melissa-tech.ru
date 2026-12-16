from pathlib import Path

root = Path(__file__).resolve().parents[1]
subs = [
    ("© 2026 Podgornyj (демо)", "© 2026 PODGORNYJ"),
    ("Podgornyj, с. Манжерок (демо-адрес)", "Podgornyj, с. Манжерок, Манжерок"),
    ("в Манжероке", "в Манжероке"),
    (
        '<div class="eyebrow hero-eyebrow-city">с. Манжерок</div>',
        '<div class="eyebrow hero-eyebrow-city">Манжерок</div>',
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
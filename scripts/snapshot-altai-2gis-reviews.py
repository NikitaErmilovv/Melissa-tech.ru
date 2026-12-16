#!/usr/bin/env python3
"""One-shot 2GIS reviews into «На алтае» and Podgornyj (static snapshot)."""
from __future__ import annotations

import json
import re
import sys
from datetime import date
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / "scripts"))

from fetch_2gis_catalog_branch import fetch_branch_catalog  # noqa: E402
from fetch_2gis_reviews import fetch_branch_reviews  # noqa: E402

LIMIT = 12
CITY = "gornoaltaysk"

SITES = [
    {
        "root": REPO / "На алтае",
        "slug": "na-altae",
        "firm_id": "70000001074995382",
    },
    {
        "root": REPO / "Podgornyj",
        "slug": "podgornyj",
        "firm_id": "70000001062599039",
    },
]


def slug_prefix(slug: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", slug.lower())[:24].strip("-")


def write_payload(root: Path, payload: dict) -> None:
    js = (
        "// Static snapshot from 2GIS — do not fetch at runtime\n"
        "window.RIVER_HOME_SITE_REVIEWS = "
        + json.dumps(payload, ensure_ascii=False, indent=2)
        + ";\n"
    )
    (root / "reviews-data.js").write_text(js, encoding="utf-8")
    data = root / "data"
    data.mkdir(parents=True, exist_ok=True)
    (data / "reviews-2gis.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    short = {**payload, "reviews": payload["reviews"][:5]}
    (data / "reviews.json").write_text(
        json.dumps(short, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def patch_stats_html(root: Path, ratings_count: int, rating: float | int) -> None:
    rating_s = str(int(rating)) if float(rating) == int(rating) else str(rating)
    for html in root.rglob("*.html"):
        raw = html.read_text(encoding="utf-8")
        out = raw
        out = re.sub(
            r'(<b id="stat-reviews">)\d+(</b>)',
            rf"\g<1>{ratings_count}\g<2>",
            out,
        )
        out = re.sub(
            r'(<b id="stat-rating">)[^<]+(</b>)',
            rf"\g<1>{rating_s}\g<2>",
            out,
        )
        if out != raw:
            html.write_text(out, encoding="utf-8")


def snapshot_site(site: dict) -> None:
    root = site["root"]
    firm_id = site["firm_id"]
    prefix = slug_prefix(site["slug"])
    cat = fetch_branch_catalog(firm_id, city_slug=CITY)
    rating = float(cat.get("rating") or 5)
    ratings_count = int(cat.get("review_count") or 0)
    raw = fetch_branch_reviews(firm_id, limit=LIMIT)
    items = []
    for r in raw:
        rid = str(r.get("id") or "").strip()
        safe = re.sub(r"[^a-zA-Z0-9_-]", "", rid)[:20] or str(len(items))
        items.append(
            {
                "id": f"{prefix}-{safe}",
                "name": str(r.get("name") or "Гость").strip(),
                "text": str(r.get("text") or "").strip(),
                "rating": int(r.get("rating") or 5),
                "date": str(r.get("date") or ""),
            }
        )
    meta_rating = int(rating) if rating == int(rating) else round(rating, 1)
    payload = {
        "meta": {
            "source": "2GIS snapshot (static, no live fetch)",
            "firmId": firm_id,
            "slug": site["slug"],
            "snapshotAt": date.today().isoformat(),
            "rating": meta_rating,
            "ratingsCount": ratings_count,
            "carouselCount": len(items),
        },
        "reviews": items,
    }
    write_payload(root, payload)
    patch_stats_html(root, ratings_count, meta_rating)
    print(
        f"OK {root.name}: firm={firm_id} carousel={len(items)} "
        f"meta={ratings_count}@{meta_rating}"
    )


def main() -> int:
    for site in SITES:
        if not site["root"].is_dir():
            raise SystemExit(f"Missing {site['root']}")
        snapshot_site(site)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
"""One-shot 2GIS review snapshot into site-studio workspace drafts (static only)."""

from __future__ import annotations

import json
import re
import sys
from datetime import date
from pathlib import Path

STUDIO = Path(__file__).resolve().parents[1]
REPO = STUDIO.parent
sys.path.insert(0, str(REPO / "scripts"))

from fetch_2gis_catalog_branch import fetch_branch_catalog  # noqa: E402
from fetch_2gis_reviews import fetch_branch_reviews  # noqa: E402

WORKSPACE = STUDIO / "workspace"
DEFAULT_SLUGS = [
    "nashe-mesto-tyumen",
    "molly-house-tyumen",
    "tishiny-hochu-tyumen",
    "abazhur-tyumen",
    "dom-uyuta-365-tyumen",
    "dom-vyhodnogo-dnya",
    "sun-village-tyumen",
]
NS_HOUSE_BATCH_11_REGIONS = [
    "na-kedrovoy-sheregesh",
    "family-shale-krasnoyarsk",
    "yurty-shalo-krasnoyarsk",
    "garmoniya-barnaul",
    "belaya-vorona-barnaul",
    "dro-dom-krasnoyarsk",
    "zapasnoy-aerodrom-ekb",
    "hvoya-glemping-krasnoyarsk",
    "semeynyy-ochag-krasnoyarsk",
    "lipa-dom-otdyha-perm",
]
NS_HOUSE_BATCH_11_SH = [
    "avanta-sheregesh",
    "ski-view-sheregesh",
    "lovigesh-sheregesh",
    "snezhnaya-sova-sheregesh",
    "sherri-house-sheregesh",
    "welcome-sheregesh",
    "hay-gesh-sheregesh",
    "to-samoe-mesto-sheregesh",
    "snowhill-sheregesh",
    "mita-family-house-tyumen",
    "shum-eli-sheregesh",
]
RIVER_HOME_BATCH_15 = [
    "siyay-dusha-omsk",
    "dream-house-omsk",
    "domik-na-lugovoy-omsk",
    "ns-house-omsk",
    "shale-v-boru-omsk",
    "belyy-dom-surgut",
    "black-house86-surgut",
    "bort86-surgut",
    "gostevoy-dom-s-baney-surgut",
    "barnhaus-da-vmeste-nv",
    "kedrovyy-les-nv",
    "belaya-dacha-nv",
    "dream-house-nv",
    "domik-v-lesu-nv",
    "royal-house-surgut",
]
LIMIT = 12


def slug_to_prefix(slug: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", slug.lower())[:24].strip("-")


def load_cfg(slug: str) -> dict:
    p = WORKSPACE / slug / "site.config.json"
    if not p.is_file():
        raise FileNotFoundError(p)
    return json.loads(p.read_text(encoding="utf-8"))


def save_cfg(slug: str, cfg: dict) -> None:
    p = WORKSPACE / slug / "site.config.json"
    p.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def city_slug_from_gis(gis: str) -> str:
    m = re.search(r"2gis\.ru/([a-z0-9_-]+)/", str(gis or ""))
    return m.group(1) if m else "omsk"


def firm_id_from(cfg: dict, slug: str) -> str:
    fid = str(cfg.get("contacts", {}).get("firmId") or "").strip()
    gis = str(cfg.get("contacts", {}).get("gisFirm") or "")
    if not fid:
        m = re.search(r"/(?:firm|branches)/(\d+)", gis)
        fid = m.group(1) if m else ""
    if not fid:
        raise RuntimeError(f"{slug}: no firmId in site.config.json")
    return fid


def main() -> int:
    if len(sys.argv) > 1 and sys.argv[1] == "--batch-15":
        slugs = RIVER_HOME_BATCH_15
    elif len(sys.argv) > 1 and sys.argv[1] == "--batch-11-ns-regions":
        slugs = NS_HOUSE_BATCH_11_REGIONS
    elif len(sys.argv) > 1 and sys.argv[1] == "--batch-11-ns-sh":
        slugs = NS_HOUSE_BATCH_11_SH
    else:
        slugs = sys.argv[1:] or DEFAULT_SLUGS
    snapshot_at = date.today().isoformat()
    report = []

    for slug in slugs:
        cfg = load_cfg(slug)
        firm_id = firm_id_from(cfg, slug)
        city_slug = city_slug_from_gis(cfg.get("contacts", {}).get("gisFirm"))
        prefix = slug_to_prefix(slug)

        try:
            cat = fetch_branch_catalog(firm_id, city_slug=city_slug)
        except RuntimeError:
            review_firm = str(cfg.get("reviews", {}).get("meta", {}).get("reviewBranchId") or "").strip()
            if review_firm and review_firm != firm_id:
                firm_id = review_firm
                cat = fetch_branch_catalog(firm_id, city_slug=city_slug)
            else:
                report.append({"slug": slug, "error": f"catalog miss for {firm_id}"})
                print(f"SKIP {slug}: catalog branch {firm_id} not found", file=sys.stderr)
                continue
        rating = float(cat.get("rating") or cfg.get("stats", {}).get("rating") or 5)
        ratings_count = int(
            cat.get("review_count")
            or cfg.get("stats", {}).get("reviewsCount")
            or 0
        )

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

        payload = {
            "meta": {
                "source": "2GIS snapshot (static, no live fetch)",
                "firmId": firm_id,
                "slug": slug,
                "snapshotAt": snapshot_at,
                "rating": round(rating, 1) if rating != int(rating) else int(rating),
                "ratingsCount": ratings_count,
                "carouselCount": len(items),
            },
            "reviews": items,
        }

        data_dir = WORKSPACE / slug / "data"
        data_dir.mkdir(parents=True, exist_ok=True)
        (data_dir / "reviews-2gis.json").write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

        cfg["reviews"] = {"meta": payload["meta"], "items": items}
        cfg.setdefault("stats", {})
        cfg["stats"]["rating"] = str(payload["meta"]["rating"])
        cfg["stats"]["reviewsCount"] = str(ratings_count)
        save_cfg(slug, cfg)

        report.append(
            {
                "slug": slug,
                "firmId": firm_id,
                "fetched": len(items),
                "ratingsCount": ratings_count,
                "rating": payload["meta"]["rating"],
            }
        )
        print(f"OK {slug}: firm={firm_id} reviews={len(items)} meta={ratings_count}@{rating}")

    (STUDIO / "scripts" / "last-reviews-snapshot.json").write_text(
        json.dumps({"at": snapshot_at, "sites": report}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
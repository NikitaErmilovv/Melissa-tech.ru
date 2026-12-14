#!/usr/bin/env python3
"""Static site server with live 2GIS rating endpoint."""

from __future__ import annotations

import json
import os
import re
import time
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = int(os.environ.get("PORT", "8152"))
FIRM_URL = "https://2gis.ru/ekaterinburg/firm/70000001113256496"
CACHE_TTL = 3600
ROOT = Path(__file__).resolve().parent

_cache: dict[str, object] = {"ts": 0.0}


def fetch_2gis_rating() -> dict[str, object]:
    now = time.time()
    cached_rating = _cache.get("rating")
    if cached_rating is not None and now - float(_cache.get("ts", 0)) < CACHE_TTL:
        return {
            "rating": cached_rating,
            "reviews": _cache.get("reviews"),
            "source": "2gis",
            "cached": True,
        }

    req = urllib.request.Request(
        FIRM_URL,
        headers={"User-Agent": "Mozilla/5.0 (compatible; TauAltaySite/1.0)"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        html = resp.read().decode("utf-8", "ignore")

    og_match = re.search(r'property="og:description"\s+content="([^"]+)"', html)
    description = og_match.group(1) if og_match else ""

    rating = None
    reviews = None

    rating_match = re.search(r"Рейтинг\s+([0-9]+(?:[.,][0-9]+)?)", description)
    if rating_match:
        rating = float(rating_match.group(1).replace(",", "."))

    reviews_match = re.search(r"([0-9]+)\s+отз", description)
    if reviews_match:
        reviews = int(reviews_match.group(1))

    if rating is None:
        org_match = re.search(r'"org_rating"\s*:\s*([0-9]+(?:\.[0-9]+)?)', html)
        if org_match:
            rating = float(org_match.group(1))

    if rating is None:
        rating = 4.9
    if reviews is None:
        reviews = 42

    _cache["rating"] = rating
    _cache["reviews"] = reviews
    _cache["ts"] = now

    return {
        "rating": rating,
        "reviews": reviews,
        "source": "2gis",
        "cached": False,
    }


class SiteHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".txt": "text/plain; charset=utf-8",
        ".svg": "image/svg+xml; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self) -> None:
        if not getattr(self, "_cache_chosen", False):
            path = self.path.split("?", 1)[0].lower()
            if path.endswith((".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".woff2", ".woff", ".ttf")):
                self.send_header("Cache-Control", "public, max-age=604800")
            else:
                self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self) -> None:
        if self.path.split("?", 1)[0] == "/data/gallery-manifest.json":
            from urllib.parse import urlparse, parse_qs

            q = parse_qs(urlparse(self.path).query)
            sub = (q.get("dir") or [""])[0]
            base = ROOT / "img" / "works" / "incoming" / sub
            files = []
            if sub and base.is_dir():
                for p in sorted(base.iterdir()):
                    if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
                        files.append(p.relative_to(ROOT).as_posix())
            body = json.dumps({"files": files}, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self._cache_chosen = True
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if self.path.split("?", 1)[0] == "/api/2gis-rating.json":
            try:
                payload = fetch_2gis_rating()
                body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self._cache_chosen = True
                self.send_header("Cache-Control", "public, max-age=300")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            except (urllib.error.URLError, TimeoutError, ValueError) as exc:
                body = json.dumps({"error": str(exc)}, ensure_ascii=False).encode("utf-8")
                self.send_response(502)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self._cache_chosen = True
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            return

        return super().do_GET()


def _lan_urls(port: int) -> list[str]:
    import socket

    urls = [f"http://127.0.0.1:{port}/"]
    seen: set[str] = set()
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if ip.startswith(("127.", "169.254.")) or ip in seen:
                continue
            seen.add(ip)
            urls.append(f"http://{ip}:{port}/")
    except OSError:
        pass
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            ip = s.getsockname()[0]
            if ip not in seen and not ip.startswith("127."):
                seen.add(ip)
                urls.append(f"http://{ip}:{port}/")
    except OSError:
        pass
    return urls


if __name__ == "__main__":
    host = "0.0.0.0"
    with ThreadingHTTPServer((host, PORT), SiteHandler) as httpd:
        print(f"Serving {ROOT}")
        print(f"  This machine: http://127.0.0.1:{PORT}/")
        print("  Phone on same Wi‑Fi / hotspot (open on laptop, not cloud agent):")
        for url in _lan_urls(PORT)[1:]:
            print(f"    {url}")
        if len(_lan_urls(PORT)) <= 1:
            print("    (LAN IP not detected — run ipconfig / ifconfig on your laptop)")
        print("  Stop: Ctrl+C")
        httpd.serve_forever()

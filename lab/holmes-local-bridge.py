#!/usr/bin/env python3
"""Private, zero-cost H0lmes bridge. Run in a dedicated public-repo clone."""
import json
import mimetypes
import pathlib
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlencode, urlsplit
from urllib.request import Request, urlopen

ROOT = pathlib.Path(__file__).resolve().parents[1]
HOST = "127.0.0.1:8890"
ORIGINS = {"http://" + HOST, "https://boleary1599-wq.github.io"}
UPSTREAM = "http://127.0.0.1:8888/search"
SLOTS = threading.BoundedSemaphore(2)

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        # No query/recording history in server logs.
        pass

    def allowed(self):
        return self.headers.get("Host") == HOST and self.headers.get("Origin") in ORIGINS | {None}

    def send_payload(self, code, payload, content_type="application/json", cors=False):
        self.send_response(code)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        if cors and self.headers.get("Origin") in ORIGINS:
            self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
            self.send_header("Vary", "Origin")
        self.end_headers()
        self.wfile.write(payload)

    def do_OPTIONS(self):
        if not self.allowed() or self.headers.get("Origin") not in ORIGINS or urlsplit(self.path).path != "/api/search":
            self.send_payload(403, b'{}')
            return
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
        self.send_header("Access-Control-Allow-Methods", "GET")
        self.send_header("Access-Control-Allow-Headers", "X-Lifted-Search")
        if self.headers.get("Access-Control-Request-Private-Network") == "true":
            self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Vary", "Origin")
        self.end_headers()

    def do_GET(self):
        if not self.allowed():
            self.send_payload(403, b'{}')
            return
        path = urlsplit(self.path)
        if path.path == "/api/search":
            if self.headers.get("X-Lifted-Search") != "1":
                self.send_payload(403, b'{}', cors=True)
                return
            q = parse_qs(path.query).get("q", [""])[0].strip()
            if not q or len(q) > 400:
                self.send_payload(400, b'{}', cors=True)
                return
            if not SLOTS.acquire(blocking=False):
                self.send_payload(429, b'{}', cors=True)
                return
            try:
                # Explicitly exclude previously denied Google. No paid services,
                # no arbitrary URL/proxy, no credentials or music retrieval.
                params = urlencode({"q": q, "format": "json", "engines": "bing,duckduckgo", "language": "en"})
                with urlopen(Request(UPSTREAM + "?" + params, headers={"Accept": "application/json"}), timeout=9) as response:
                    data = json.loads(response.read(2_000_001))
                rows = data.get("results")
                if not isinstance(rows, list):
                    raise ValueError("Invalid upstream response")
                results = [{k: r.get(k, "") for k in ("url", "title", "content")} for r in rows[:20] if isinstance(r, dict)]
                engines = sorted({e for r in rows if isinstance(r, dict) for e in r.get("engines", []) if isinstance(e, str)})
                payload = json.dumps({"results": results, "engines": engines, "unresponsive_engines": data.get("unresponsive_engines", [])}).encode()
                self.send_payload(200, payload, cors=True)
            except (OSError, ValueError, TypeError):
                self.send_payload(502, b'{"error":"Local SearXNG unavailable"}', cors=True)
            finally:
                SLOTS.release()
            return
        # Serve only non-hidden static web assets from this dedicated clone.
        parts = pathlib.PurePosixPath(unquote(path.path)).parts
        if any(p.startswith(".") for p in parts):
            self.send_payload(404, b'{}')
            return
        file = (ROOT / unquote(path.path).lstrip("/")).resolve()
        if path.path == "/":
            file = ROOT / "index.html"
        if not file.is_relative_to(ROOT) or not file.is_file() or file.suffix.lower() not in {".html",".js",".mjs",".css",".json",".webp",".png",".jpg",".jpeg",".svg",".ico",".woff",".woff2",".wav",".mp3",".abc"}:
            self.send_payload(404, b'{}')
            return
        self.send_payload(200, file.read_bytes(), mimetypes.guess_type(file)[0] or "application/octet-stream")

if __name__ == "__main__":
    print("Private H0lmes: http://" + HOST, flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8890), Handler).serve_forever()

import hmac
import json
import os
import secrets
import threading
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlsplit

from ..core.english import translate_page
from ..core.store import MAX_BYTES, Conflict
from ..publish.github import Problem
from .api import Missing
from .bridge import Closed

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOLDERS = ("editor", "vendor")
EDITOR = os.path.join(ROOT, "editor")
PAGES = {}
TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
         ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml",
         ".png": "image/png", ".geoapp": "application/zip", ".json": "application/json; charset=utf-8",
         ".txt": "text/plain; charset=utf-8"}
JSON = "application/json; charset=utf-8"
PUBLISH_GET = ("github", "yayin", "yayindurum", "taslak")
PUBLISH_POST = ("github", "githubcik", "yayinla", "yayinkaldir", "taslak", "paylas", "paylaskaldir", "yedekayar",
                "yedekle")


def page(path, language):
    with open(path, "rb") as f:
        data = f.read()
    if language != "en" or os.path.dirname(path) != EDITOR or os.path.splitext(path)[1] not in (".js", ".html"):
        return data
    key = path, os.path.getmtime(path)
    if key not in PAGES:
        if "words" not in PAGES:
            with open(os.path.join(EDITOR, "en.json"), encoding="utf-8") as f:
                PAGES["words"] = json.load(f)
        PAGES[key] = translate_page(data.decode("utf-8"), PAGES["words"]).encode("utf-8")
    return PAGES[key]


class _Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 64
    block_on_close = False
    allow_reuse_address = False

    def handle_error(self, request, client_address):
        pass


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "GeoRehber"
    sys_version = ""
    timeout = 60

    def log_message(self, *args):
        pass

    def _send(self, code, body=b"", kind=JSON):
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(body)

    def _fail(self, code, text):
        self.close_connection = True
        self._send(code, self.server.api.say(text).encode("utf-8"), "text/plain; charset=utf-8")

    def _local(self):
        host = self.headers.get("Host", "")
        origin = self.headers.get("Origin")
        own = f"127.0.0.1:{self.server.server_port}"
        return host == own and origin in (None, "http://" + own)

    def do_GET(self):
        self._handle(None)

    def do_POST(self):
        try:
            n = int(self.headers.get("Content-Length", ""))
        except ValueError:
            return self._fail(411, "Content-Length")
        if not 0 <= n <= MAX_BYTES:
            return self._fail(413, "Dosya çok büyük")
        if not self._local():
            return self._fail(403, "Erişim yok")
        self._handle(self.rfile.read(n))

    def _handle(self, body):
        url = urlsplit(self.path)
        parts = [unquote(p) for p in url.path.split("/") if p]
        q = {k: v[0] for k, v in parse_qs(url.query).items()}
        if not self._local():
            return self._fail(403, "Erişim yok")
        if not parts or parts[0] != "api":
            return self._static(parts) if body is None else self._fail(405, "")
        key = self.headers.get("X-Anahtar") or q.get("k", "")
        if not hmac.compare_digest(key.encode("utf-8"), self.server.token.encode("utf-8")):
            return self._fail(403, "Oturum anahtarı geçersiz")
        try:
            answer = self._api(parts[1:], q, body)
        except Missing:
            self._fail(404, "Projede bulunamadı")
        except Conflict as e:
            self._fail(409, str(e))
        except Problem as e:
            self._fail(400, str(e))
        except Closed:
            self._fail(503, "QGIS kapanıyor")
        except PermissionError:
            self._fail(500, "Klasöre yazma izni yok ya da dosya başka programda açık")
        except Exception as e:
            traceback.print_exc()
            self._fail(500, f"{type(e).__name__}: {e}")
        else:
            if answer is None:
                self._fail(404, "Bulunamadı")
            else:
                self._send(200, *answer)

    def _api(self, p, q, body):
        api = self.server.api
        name = p[0] if p else ""
        if body is not None:
            if name == "kaydet":
                return (api.save(q.get("ad", ""), body, q.get("uzerine") == "1", q.get("klasor", "")),)
            if name == "sil":
                return (api.trash(q.get("yol", "")),)
            if name == "klasoryeni":
                return (api.make_folder(q.get("yol", ""), q.get("ad", "")),)
            if name == "kurtar":
                return (api.recover(body),)
            if name == "dil":
                return (api.set_language(q.get("d", "")),)
            if name == "tazele":
                return (api.refresh(),)
            if name in PUBLISH_POST:
                return (api.publish_post(name, q, body),)
            if name == "widget":
                return (api.save_widget(q.get("id", ""), body),)
            if name == "widgetsil":
                return (api.delete_widget(q.get("id", "")),)
            return None
        if name == "surum":
            return (b'{"surum":%d}' % api.version,)
        if name == "proje":
            return (api.project(),)
        if name == "katman" and len(p) == 2:
            return (api.layer(p[1], q.get("sade", "")),)
        if name == "harita" and len(p) == 2:
            return (api.map(p[1]),)
        if name == "kucuk" and len(p) == 2:
            return api.thumbnail(p[1]), "image/png"
        if name == "resim" and len(p) == 3:
            return api.image(p[1], p[2])[0], "image/png"
        if name == "uygulamalar":
            return (api.apps(),)
        if name == "uygulama":
            return api.app(q.get("yol", "")), "application/zip"
        if name == "klasorler":
            return (api.folders(q.get("yol", "")),)
        if name in PUBLISH_GET:
            answer = api.publish_get(name, q)
            return None if answer is None else (answer,)
        if name == "widgetlar":
            return (api.widgets(),)
        if name == "kurtar":
            return (api.recover(),)
        return None

    def _static(self, parts):
        parts = parts or ["editor", "index.html"]
        path = os.path.normpath(os.path.join(ROOT, *parts))
        kind = TYPES.get(os.path.splitext(path)[1])
        inside = any(path.startswith(os.path.join(ROOT, f) + os.sep) for f in FOLDERS)
        if not inside or kind is None or not os.path.isfile(path):
            return self._fail(404, "Bulunamadı")
        self._send(200, page(path, self.server.api.language), kind)


class LocalServer:
    def __init__(self, api, port=0):
        self.server = _Server(("127.0.0.1", port), Handler)
        self.server.api = api
        self.server.token = secrets.token_urlsafe(24)
        self.thread = threading.Thread(target=self.server.serve_forever, kwargs={"poll_interval": 0.2}, daemon=True)
        self.thread.start()

    @property
    def url(self):
        return f"http://127.0.0.1:{self.server.server_port}/?k={self.server.token}"

    def close(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(2)

import io
import json
import os
import sys
import tempfile
import threading
import zipfile
from http.server import ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [ROOT, os.path.join(ROOT, "tests")]
os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")

from qgis.core import QgsApplication

app = QgsApplication([], True)
app.initQgis()

import fake_github
from georehber_web_app.core import store
from georehber_web_app.publish import account, service
from georehber_web_app.publish.github import Problem
from georehber_web_app.server.bridge import Bridge

kept = {}
account.load_token = lambda: kept.get("k", "")
account.save_token = lambda token: kept.update(k=token) is None
account.drop_token = kept.clear
web = ThreadingHTTPServer(("127.0.0.1", 0), fake_github.Web)
web.fake = fake = fake_github.Fake()
threading.Thread(target=web.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{web.server_port}"
GOOD = "github_pat_deneme0123456789abcdef"
bridge = Bridge()
bad = []


def check(name, ok):
    print(("tamam  " if ok else "HATA   ") + name, flush=True)
    if not ok:
        bad.append(name)


def fails(work, part):
    try:
        work()
    except Problem as e:
        return part in str(e)
    return False


def pack(**files):
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        for k, v in files.items():
            z.writestr(k.replace("__", "/").replace("_dot_", "."), v)
    return out.getvalue()


def make(folder):
    p = service.Publisher(bridge, folder, os.path.join(folder, "widgetlar"))
    p.base = BASE
    return p


def widget(key, name):
    return json.dumps({"geowidget": 1, "id": key, "ad": name, "widget": {}}).encode()


def scenario():
    a = make(tempfile.mkdtemp())
    check("hesap yokken durum", a.status()["bagli"] is False)
    check("hesap yokken yayın durur", fails(lambda: a.publish("a1b2", "x", pack(index_dot_html="1")), "bağla"))
    check("yanlış anahtar", fails(lambda: a.connect("github_pat_yanlis0123456789abc"), "geçersiz"))
    check("biçimsiz anahtar", fails(lambda: a.connect("merhaba"), "benzemiyor"))
    check("bağlanma", a.connect(GOOD)["ad"] == "Kisi")
    with open(os.path.join(a.folder, "hesap.json"), encoding="utf-8") as f:
        check("anahtar dosyaya yazılmaz", GOOD not in f.read())
    r = a.publish("a1b2", "nufus", pack(index_dot_html="bir", veri__a_dot_json="{}"))
    check("yayın", r["hazir"] and r["acik"] and "/nufus/" in r["adres"])
    check("depo herkese açık", fake.repos[("Kisi", "nufus")]["private"] is False)
    check("yalnız site dosyaları", set(fake.files("Kisi", "nufus")) == {"index.html", "veri/a.json", service.MARK})
    n = len(fake.log)
    r = a.publish("a1b2", "nufus", pack(index_dot_html="iki", veri__a_dot_json="{}"))
    sent = [x for x in fake.log[n:] if x == ("POST", "/repos/Kisi/nufus/git/blobs")]
    check("güncellemede yalnız değişen gider", r["degisen"] == 1 and len(sent) == 1)
    n = len(fake.commits)
    r = a.publish("a1b2", "nufus", pack(index_dot_html="iki", veri__a_dot_json="{}"))
    check("değişmeyince yeni kayıt yok", r["degisen"] == 0 and len(fake.commits) == n)
    a.publish("a1b2", "nufus", pack(index_dot_html="iki"))
    check("eski dosya silinir", "veri/a.json" not in fake.files("Kisi", "nufus"))
    check("başka uygulamanın deposu", fails(lambda: a.publish("c3d4", "nufus", pack(index_dot_html="x")), "başka bir uygulama"))
    fake.repos[("Kisi", "tezim")] = r2 = {"private": False, "head": None, "pages": None}
    r2["head"] = fake.commit(r2, {"tez.docx": fake.put(b"tez")}, "x")
    check("dolu depoya dokunulmaz", fails(lambda: a.publish("c3d4", "tezim", pack(index_dot_html="x")), "başka dosyalar")
          and set(fake.files("Kisi", "tezim")) == {"tez.docx"})
    check("depo adı", fails(lambda: a.publish("c3d4", "şehir", pack(index_dot_html="x")), "Depo adında"))
    for name in ("../x.js", "veri/../../x", "/x"):
        check("zip dışına çıkma " + name, fails(lambda: service.read_zip(pack(**{"index_dot_html": "x", name: "1"})), "okunamadı"))
    a.unpublish("a1b2")
    x = fake.repos[("Kisi", "nufus")]
    check("yayından kaldırma", x["private"] and x["pages"] is None and a.info("a1b2")["acik"] is False)
    a.publish("a1b2", "nufus", pack(index_dot_html="üç"))
    check("yeniden yayın", x["private"] is False and x["pages"] is not None)
    b = make(tempfile.mkdtemp())
    check("yedek kapalıyken eşitleme yok", fails(b.sync, "kapalı"))
    b.connect(GOOD)
    b.backup_on(True)
    a.backup_on(True)
    store.save_widget(a.widgets, "kaaa", widget("kaaa", "Bir"))
    r = a.sync()
    check("yedek gizli depoda", r["giden"] == 1 and fake.repos[("Kisi", service.BACKUP)]["private"] is True)
    check("öbür bilgisayara iner", b.sync()["gelen"] == 1 and len(store.list_widgets(b.widgets)) == 1)
    store.save_widget(b.widgets, "kaaa", widget("kaaa", "İki"))
    check("değişen gider", b.sync()["giden"] == 1)
    check("değişen gelir", a.sync()["gelen"] == 1 and store.list_widgets(a.widgets)[0]["ad"] == "İki")
    store.save_widget(a.widgets, "kaaa", widget("kaaa", "A"))
    store.save_widget(b.widgets, "kaaa", widget("kaaa", "B"))
    a.sync()
    r = b.sync()
    check("çakışma sorulur", [c["id"] for c in r["catisma"]] == ["kaaa"] and store.list_widgets(b.widgets)[0]["ad"] == "B")
    b.sync({"kaaa": "uzak"})
    check("seçilen taraf kalır", store.list_widgets(b.widgets)[0]["ad"] == "A")
    store.delete_widget(a.widgets, "kaaa")
    a.sync()
    check("silinen öbüründe ayrılır", b.sync()["silinen"] == 1 and not store.list_widgets(b.widgets)
          and os.listdir(os.path.join(b.widgets, "silinen")))
    store.save_widget(a.widgets, "kbbb", widget("kbbb", "C"))
    a.sync()
    del fake.repos[("Kisi", service.BACKUP)]
    r = a.sync()
    check("depo silinirse yerel kalır", r["giden"] == 1 and len(store.list_widgets(a.widgets)) == 1)
    url = a.share("kbbb", widget("kbbb", "C"))["adres"]
    check("widget paylaşımı", url.endswith("/kbbb.geowidget") and "kbbb.geowidget" in fake.files("Kisi", service.SHARED))
    a.unshare("kbbb")
    check("paylaşımı kapatma", "kbbb.geowidget" not in fake.files("Kisi", service.SHARED)
          and not a.status()["paylasilan"])
    a.disconnect()
    check("hesabı ayırma", not kept and a.status()["bagli"] is False)
    a.connect("github_pat_izinsiz0123456789abc")
    check("izinsiz anahtar", fails(lambda: a.publish("e5f6", "yeni", pack(index_dot_html="x")), "izni"))
    a.base = "http://127.0.0.1:9"
    check("internet yok", fails(lambda: a.publish("e5f6", "yeni", pack(index_dot_html="x")), "ulaşılamadı"))


def main():
    try:
        scenario()
    except Exception as e:
        import traceback
        traceback.print_exc()
        bad.append(str(e))
    app.exit()


threading.Thread(target=main, daemon=True).start()
app.exec()
print("SONUÇ:", "HATALI " + ", ".join(bad) if bad else "HEPSİ TAMAM", flush=True)
os._exit(bool(bad))

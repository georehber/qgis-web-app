import json
import os
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [ROOT, os.path.join(ROOT, "tests")]

from qgis.core import QgsApplication, QgsProject
from qgis.gui import QgsMapCanvas

app = QgsApplication([], True)
app.initQgis()

import sample_project
from georehber_web_app import common
from georehber_web_app.server.api import Api
from georehber_web_app.server.bridge import Bridge
from georehber_web_app.server.http import LocalServer

chosen = {"dil": "tr"}
common.ui_language = lambda: chosen["dil"]
common.set_ui_language = lambda language: chosen.update(dil=language)
failures = []


def check(cond, label):
    print(("OK   " if cond else "HATA ") + label, flush=True)
    if not cond:
        failures.append(label)


folder = tempfile.mkdtemp()
sample_project.build(folder, True)
project = QgsProject.instance()
before = {x.id(): x.styleManager().currentStyle() for x in project.mapLayers().values()}
dirty = project.isDirty()
canvas = QgsMapCanvas()
canvas.setDestinationCrs(project.crs())
bridge = Bridge()
api = Api(bridge, canvas, os.path.join(folder, "k", "kurtar.json"))
server = LocalServer(api)
base, token = server.url.split("/?k=")


def get(path, headers=None, data=None, raw=False):
    req = urllib.request.Request(base + path, data=data, headers={"X-Anahtar": token, **(headers or {})})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            body = r.read()
            return r.status, body if raw else json.loads(body)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8")


def run(work):
    box = {}

    def go():
        try:
            box["v"] = work()
        except Exception as e:
            box["e"] = e

    t = threading.Thread(target=go)
    t.start()
    while t.is_alive():
        app.processEvents()
        time.sleep(0.002)
    if "e" in box:
        raise box["e"]
    return box["v"]


code, p = run(lambda: get("/api/proje"))
check(code == 200 and len(p["haritalar"]) >= 5, "harita listesi: " + ", ".join(m["ad"] for m in p["haritalar"].values()))
maps = {m["ad"]: k for k, m in p["haritalar"].items()}
src = {v["ad"]: k for k, v in p["katmanlar"].items()}
check(p["katmanlar"][src["İller"]]["alan"]["ad"]["ad"] == "il" and "fid" not in p["katmanlar"][src["İller"]]["alan"],
      "görünen alan ve gizli alan")
print("    ", {k: v["tip"] for k, v in p["katmanlar"][src["Merkezler"]]["alan"].items()})
t0 = time.time()
code, il = run(lambda: get("/api/katman/" + src["İller"] + "?sade=yok"))
check(code == 200 and len(il["kayit"]) == 81 and all(g for g in il["g"]), f"81 il okundu, {time.time() - t0:.1f} sn")
code, ince = run(lambda: get("/api/katman/" + src["İller"] + "?sade=orta"))
check(ince["nokta"][1] < il["nokta"][1] and [r["id"] for r in ince["kayit"]] == [r["id"] for r in il["kayit"]],
      f"sadeleştirme {il['nokta'][1]} -> {ince['nokta'][1]} nokta")
code, mk = run(lambda: get("/api/katman/" + src["Merkezler"]))
b = mk["kayit"][0]["c"]
check(25 < b[0] < 45 and 35 < b[1] < 43 and mk["kayit"][0]["tarih"] == "2025-12-31", f"3857 -> 4326 çevrimi {b}")
styles = {}
for name, key in maps.items():
    t0 = time.time()
    code, styles[name] = run(lambda: get("/api/harita/" + key))
    ls = styles[name]["katmanlar"] if code == 200 else styles[name]
    check(code == 200, f"harita: {name} {time.time() - t0:.1f} sn " + (
        "; ".join(f"{x['ad']}:{x['tur']}:{len(x.get('siniflar', []))}" for x in ls) if code == 200 else str(ls)))
one = styles["Türkiye nüfusu"]["katmanlar"][0]
check(len(one["siniflar"]) == 5 and len(one["sinif"]) == 81 and None not in one["sinif"], "aralıklı çizim, her ilin sınıfı")
check(one["etiketler"] and "İstanbul" in one["etiket"] and one["siniflar"][0]["parca"][0]["renk"] == "rgba(219,231,245,1)",
      "etiket ve renk")
dot = {x["ad"]: x for x in styles["Nüfus daireleri"]["katmanlar"]}
check([x["ad"] for x in styles["Nüfus daireleri"]["katmanlar"]][0] == "Merkezler", "katman sırası üstten alta")
check(len(dot["İller"]["siniflar"]) == 1 and not dot["İller"]["etiketler"], "haritaya özel stil (düz)")
check(max(dot["Merkezler"]["boy"]) > 3 * min(dot["Merkezler"]["boy"]), "ifadeyle değişen daire boyu")
check([c["ad"] for c in dot["Hatlar"]["siniflar"]] == ["Ana hat", "İkincil hat"] and set(dot["Hatlar"]["sinif"]) == {0, 1}
      and "kesik" in dot["Hatlar"]["siniflar"][1]["parca"][0], "kurallı çizgi ve kesik çizgi")
rs = {x["ad"]: x for x in styles["Yükseklik ve merkezler"]["katmanlar"]}
check(rs["Yükseklik"]["tur"] == "resim" and abs(rs["Yükseklik"]["kose"][0] - 26) < 0.2, f"raster görüntüsü {rs['Yükseklik']['kose']}")
kat = rs["Merkezler"]
check(len(kat["siniflar"]) == 2 and None in kat["sinif"] and kat["siniflar"][0]["parca"][0]["t"] == "ikon",
      "kategorili simge, kapatılan kategori çizilmez")
code, img = run(lambda: get(f"/api/resim/{maps['Yükseklik ve merkezler']}/{rs['Yükseklik']['id']}", raw=True))
check(code == 200 and img[:4] == b"\x89PNG", "raster PNG")
osm = {x["ad"]: x for x in styles["İzmir ilçeleri"]["katmanlar"]}["OpenStreetMap"]
check(osm["url"] == "https://tile.openstreetmap.org/{z}/{x}/{y}.png", "karo adresi")
code, img = run(lambda: get("/api/kucuk/" + maps["Türkiye nüfusu"], raw=True))
check(code == 200 and img[:4] == b"\x89PNG" and len(img) > 5000, "küçük resim")

check(get("/api/proje", {"X-Anahtar": "yanlis"})[0] == 403, "yanlış anahtar reddedilir")
check(get("/api/proje", {"Host": "kotu.example"})[0] == 403, "yabancı adres reddedilir")
check(get("/api/kaydet?ad=x", {"Origin": "http://kotu.example"}, b"x")[0] == 403, "yabancı sayfadan yazma reddedilir")
check(get("/editor/../metadata.txt")[0] == 404 and get("/editor/..%5C..%5Cplugin.py")[0] == 404, "klasör dışına çıkılamaz")
check(run(lambda: get("/api/katman/yok"))[0] == 404, "olmayan katman")
import io
import zipfile


def zipped(app_id):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("app.json", json.dumps({"id": app_id, "ad": "Deneme", "sayfalar": [{}]}))
    return buf.getvalue()


check(run(lambda: get("/api/kaydet?ad=Deneme", data=zipped("a")))[1]["klasor"] == os.path.normpath(folder)
      and os.path.exists(os.path.join(folder, "Deneme.geoapp")), "projenin yanına kaydeder")
check(run(lambda: get("/api/kaydet?ad=Deneme", data=zipped("b")))[0] == 409, "başka uygulamanın üstüne sormadan yazmaz")
check(len(run(lambda: get("/api/uygulamalar"))[1]) == 1, "kayıtlı uygulama listesi")
had = api.recovery
api.recovery = os.path.join(folder, "profil", "kurtar.json")
check(get("/api/widgetlar") == (200, []), "widget kitaplığı boş başlar")
one = json.dumps({"geowidget": 1, "id": "kaaa1", "ad": "Çizelge"}).encode("utf-8")
check(get("/api/widget?id=kaaa1", data=one)[0] == 200 and get("/api/widgetlar")[1][0]["ad"] == "Çizelge", "kendi widget'ını saklar")
check(get("/api/widget?id=../kotu", data=one)[0] == 500 and get("/api/widget?id=kbbb2", data=b"[1]")[0] == 500
      and len(get("/api/widgetlar")[1]) == 1, "hatalı widget saklanmaz")
check(get("/api/widget?id=kaaa1", {"X-Anahtar": "yanlis"}, one)[0] == 403, "anahtarsız widget yazılmaz")
check(get("/api/widgetsil?id=kaaa1", data=b"")[0] == 200 and get("/api/widgetlar")[1] == [], "widget silinir")
api.recovery = had
v = get("/api/surum")[1]["surum"]
layer = next(x for x in project.mapLayers().values() if x.name() == "İller")
layer.triggerRepaint()
layer.setOpacity(0.5)
layer.emitStyleChanged()
app.processEvents()
check(get("/api/surum")[1]["surum"] > v, "QGIS'te stil değişince sürüm artar")
code, again = run(lambda: get("/api/harita/" + maps["Şu anki görünüm"]))
check(code == 200, "değişiklikten sonra yeniden okunur")
check({x.id(): x.styleManager().currentStyle() for x in project.mapLayers().values()} == before, "projedeki stiller değişmedi")
print("     proje değişti mi:", dirty, "->", project.isDirty())
code, _ = run(lambda: get("/api/dil?d=en", data=b""))
p = run(lambda: get("/api/proje"))[1]
check(code == 200 and "Current view" in [x["ad"] for x in p["haritalar"].values()], "dil İngilizceye geçer")
check('lang="en"' in get("/", raw=True)[1].decode("utf-8") and "Kayıtlı uygulamalar" not in
      get("/editor/duzenleyici.js", raw=True)[1].decode("utf-8"), "düzenleme ekranı İngilizce gelir")
check(run(lambda: get("/api/katman/yok"))[1] == "Not found in the project", "hata iletisi İngilizce gelir")
check(run(lambda: get("/api/dil?d=xx", data=b""))[0] == 404, "bilinmeyen dil kabul edilmez")
run(lambda: get("/api/dil?d=tr", data=b""))
check('lang="tr"' in get("/", raw=True)[1].decode("utf-8"), "dil Türkçeye döner")
t0 = time.time()
bridge.close()
server.close()
api.close()
check(time.time() - t0 < 2, "sunucu kapanır")
print("\nSONUÇ:", "HATA " + str(failures) if failures else "HEPSİ TAMAM")
sys.stdout.flush()
os._exit(1 if failures else 0)

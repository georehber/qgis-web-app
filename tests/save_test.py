import io
import json
import os
import sys
import tempfile
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

from georehber_web_app.core import store

bad = 0


def check(ok, text):
    global bad
    bad += not ok
    print("tamam " if ok else "YANLIŞ", text)


def fails(kind, work):
    try:
        work()
    except kind:
        return True
    return False


def zipped(key, name="Ad"):
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        z.writestr("app.json", json.dumps({"id": key, "ad": name, "sayfalar": [{}]}))
    return out.getvalue()


base = tempfile.mkdtemp()
one, two, known = os.path.join(base, "bir"), os.path.join(base, "iki şehir"), os.path.join(base, "p", "kayitlar.json")
store.save_app(one, "Nüfus", zipped("a"))
path = os.path.join(two, store.save_app(two, "Nüfus", zipped("b", "Başka")))
store.note_known(known, path)
store.note_known(known, os.path.join(one, "Nüfus.geoapp"))
found = store.list_apps(one, store.read_known(known))
check(len(found) == 2 and {x["klasor"] for x in found} == {one, two}, "iki klasördeki kayıtlar birer kez listelenir")
check(fails(store.Conflict, lambda: store.save_app(two, "Nüfus", zipped("c"))), "başka uygulamanın üstüne sormadan yazmaz")
check(store.save_app(two, "Nüfus", zipped("c"), True) == "Nüfus.geoapp", "istenince üstüne yazar")
os.unlink(path)
check(len(store.list_apps(one, store.read_known(known))) == 1, "yerinde olmayan dosya listelenmez")
store.note_known(known, path, False)
check(store.read_known(known) == [os.path.join(one, "Nüfus.geoapp")], "silinen kayıt listeden çıkar")
check(fails(ValueError, lambda: store.app_path(os.path.join(one, "x.txt"))) and fails(ValueError, lambda: store.app_path("x.geoapp")),
      "geoapp olmayan ve kısa yol reddedilir")
store.make_folder(one, "Yeni klasör?")
check(store.list_folders(one) == ["Yeni klasör"], "yeni klasör açılır, dosyalar listeye girmez")
with open(known, "w") as f:
    f.write("bozuk")
check(store.read_known(known) == [], "bozuk kayıt listesi boş sayılır")
print("SONUÇ:", "HEPSİ TAMAM" if not bad else f"{bad} YANLIŞ")

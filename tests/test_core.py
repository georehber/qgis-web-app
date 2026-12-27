import copy
import json
import os
import re
import sys
import zipfile

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "georehber_web_app"))

from core import english, names, store, topology


def square(x, y, n=20, wave=0.0):
    e = 1.0
    side = []
    for i in range(n):
        side.append([x + e * i / n, y])
    for i in range(n):
        side.append([x + e, y + e * i / n])
    for i in range(n):
        side.append([x + e - e * i / n, y + e])
    for i in range(n):
        side.append([x, y + e - e * i / n])
    out = [[round(px + wave * ((round(py * 40) % 3) - 1), 6), round(py + wave * ((round(px * 40) % 3) - 1), 6)]
           for px, py in side]
    return {"type": "Polygon", "coordinates": [out + [out[0]]]}


def edges(g):
    r = [tuple(p) for p in g["coordinates"][0]]
    return {frozenset(e) for e in zip(r, r[1:])}


def test_slug_and_unique():
    assert names.slug("Nüfus 2025 (kişi)") == "nufus_2025_kisi"
    assert names.unique(["ad", "id", "Ad", "Değer", "deger", "", "!"]) == ["ad_2", "id_2", "ad_3", "deger", "deger_2",
                                                                            "alan", "alan_2"]


def test_safe_file():
    assert names.safe_file('a/b:c*"?') == "a b c"
    assert names.safe_file("..") == "uygulama"
    assert names.safe_file("CON") == "_CON"
    assert "/" not in names.safe_file("../../x") and "\\" not in names.safe_file("..\\x")


def test_neighbours_stay_joined():
    a, b = square(0, 0, wave=0.01), square(1, 0, wave=0.01)
    shared = len(edges(a) & edges(b))
    assert shared >= 18
    before, after = topology.simplify([a, b], 0.03)
    assert after < before / 3
    assert edges(a) & edges(b)
    left = sorted(p for p in map(tuple, a["coordinates"][0]) if p[0] > 0.95 and 0.05 < p[1] < 0.95)
    right = sorted(p for p in map(tuple, b["coordinates"][0]) if p[0] < 1.05 and 0.05 < p[1] < 0.95)
    assert sorted(set(left)) == sorted(set(right))


def test_reverse_direction_and_start_do_not_matter():
    a, b = square(0, 0, wave=0.01), square(0, 0, wave=0.01)
    r = b["coordinates"][0][:-1][::-1]
    r = r[7:] + r[:7]
    b["coordinates"][0] = r + [r[0]]
    topology.simplify([a, b], 0.03)
    assert edges(a) == edges(b)


def test_zero_tolerance_keeps_points():
    a = square(0, 0)
    n = len(a["coordinates"][0])
    topology.simplify([a], 0, 6)
    assert len(a["coordinates"][0]) == n


def test_small_ring_survives_and_empty_is_ignored():
    a = square(0, 0, 3)
    topology.simplify([a, None], 50)
    r = a["coordinates"][0]
    assert len(r) == 4 and r[0] == r[-1] and len(set(map(tuple, r))) == 3
    dot = {"type": "Polygon", "coordinates": [[[0, 0], [0, 0], [0, 0], [0, 0]]]}
    topology.simplify([dot], 0.1)
    assert dot["coordinates"] == []


def test_lines_keep_ends():
    g = {"type": "LineString", "coordinates": [[0, 0], [1, 0.001], [2, 0], [3, 1]]}
    topology.simplify([g], 0.1)
    assert g["coordinates"][0] == [0, 0] and g["coordinates"][-1] == [3, 1] and len(g["coordinates"]) == 3


def make(app):
    import io
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w") as z:
        z.writestr("app.json", json.dumps(app))
    return b.getvalue()


def test_store(tmp_path):
    folder = str(tmp_path / "x")
    one = {"id": "a1", "ad": "Bir", "sayfalar": [{}]}
    assert store.save_app(folder, "Bir", make(one)) == "Bir.geoapp"
    store.save_app(folder, "Bir", make(one))
    other = copy.deepcopy(one)
    other["id"] = "a2"
    with pytest.raises(store.Conflict):
        store.save_app(folder, "Bir", make(other))
    store.save_app(folder, "Bir", make(other), force=True)
    assert [x["id"] for x in store.list_apps(folder)] == ["a2"]
    (tmp_path / "x" / "bozuk.geoapp").write_bytes(b"zip degil")
    assert len(store.list_apps(folder)) == 1
    with pytest.raises(Exception):
        store.save_app(folder, "Y", b"zip degil")
    assert not [f for f in os.listdir(folder) if f.endswith(".tmp")]
    assert os.path.dirname(store.path_for(folder, "..\\..\\kaçak")) == folder


def editor_files():
    folder = os.path.join(sys.path[0], "editor")
    out = {}
    for name in os.listdir(folder):
        if name.endswith((".js", ".html")):
            with open(os.path.join(folder, name), encoding="utf-8") as f:
                out[name] = f.read()
    with open(os.path.join(folder, "en.json"), encoding="utf-8") as f:
        return out, json.load(f)


def test_dictionary_matches_the_editor():
    files, words = editor_files()
    everything = "".join(files.values())
    assert [k for k in words["parca"] if k not in everything] == []
    assert [k for k in words["yazi"] if f'"{k}"' not in everything] == []
    page = english.translate_page(files["index.html"], words)
    assert '<html lang="en">' in page


def test_editor_has_no_turkish_left():
    files, words = editor_files()
    for name, text in files.items():
        left = re.findall(r'"[^"\n]*[çğışöüÇĞİŞÖÜ][^"\n]*"', english.translate_page(text, words))
        left = [x for x in left if re.fullmatch(r'"[A-ZÇĞİŞÖÜa-zçğışöü\', ]{3,}"', x)]
        assert left in ([], ['"Türkçe"'], ['"Süzgeç"'] * len(left)), (name, left)


def test_messages_in_english():
    assert english.english("Bulunamadı") == "Not found"
    assert english.english("harita adlı depo bu hesaba ait değil.") == "The repository harita does not belong to this account."
    assert english.english("Dosyalar gönderiliyor (3/9)") == "Sending files (3/9)"
    assert english.english("başka bir yazı") == "başka bir yazı"

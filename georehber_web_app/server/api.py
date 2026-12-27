import json
import os
import threading
from collections import defaultdict

from qgis.core import QgsMapLayer, QgsProject, QgsVectorLayer
from qgis.PyQt import sip
from qgis.PyQt.QtCore import QDir, QFile, QObject, QStandardPaths, Qt, pyqtSlot

from .. import common
from ..core import store, topology
from ..core.english import english
from ..publish.service import Publisher
from ..qgis_io import layers as reader
from ..qgis_io import project as pro

LEVELS = {"yok": 0, "ince": 20000, "orta": 8000, "kaba": 3000}
AUTO_POINTS = 20000


class Missing(Exception):
    pass


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode("utf-8")


def _count(g):
    if not g or "coordinates" not in g:
        return 0
    todo, n = [g["coordinates"]], 0
    while todo:
        x = todo.pop()
        if x and isinstance(x[0], (int, float)):
            n += 1
        else:
            todo.extend(x)
    return n


class Watcher(QObject):
    def __init__(self, changed, parent=None):
        super().__init__(parent)
        self.changed = changed
        self.known = set()
        p = QgsProject.instance()
        for signal in (p.readProject, p.cleared, p.crsChanged, p.layerTreeRoot().visibilityChanged,
                       p.layerTreeRoot().layerOrderChanged, p.fileNameChanged):
            self._link(signal, self._project)
        self._link(p.mapThemeCollectionChanged, self._themes)
        self._link(p.layersAdded, self._added)
        self._link(p.layersRemoved, self._removed)
        self._link(p.mapThemeCollection().mapThemesChanged, self._project)
        self._watch()

    def _link(self, signal, slot):
        try:
            signal.connect(slot, Qt.ConnectionType.UniqueConnection)
        except TypeError:
            pass

    def _watch(self):
        for key, x in QgsProject.instance().mapLayers().items():
            if key in self.known:
                continue
            self.known.add(key)
            self._link(x.styleChanged, self._project)
            self._link(x.nameChanged, self._project)
            self._link(x.dataChanged, self._data)
            if isinstance(x, QgsVectorLayer):
                self._link(x.layerModified, self._data)
                self._link(x.subsetStringChanged, self._data)
                self._link(x.updatedFields, self._data)

    @pyqtSlot()
    def _project(self):
        self.changed(None)

    @pyqtSlot()
    def _themes(self):
        self._link(QgsProject.instance().mapThemeCollection().mapThemesChanged, self._project)
        self.changed(None)

    @pyqtSlot()
    def _added(self):
        self._watch()
        self.changed(None)

    @pyqtSlot()
    def _removed(self):
        self.known &= set(QgsProject.instance().mapLayers())
        self.changed(None)

    @pyqtSlot()
    def _data(self):
        x = self.sender()
        self.changed(pro.layer_key(x) if isinstance(x, QgsMapLayer) else "*")

    def close(self):
        if not sip.isdeleted(self):
            sip.delete(self)


class Api:
    def __init__(self, bridge, canvas=None, recovery=None, language_changed=None):
        self.language = common.ui_language()
        self.language_changed = language_changed
        self.bridge = bridge
        self.canvas = canvas
        self.recovery = recovery
        self.version = 1
        self.data_version = defaultdict(int)
        self.raw = {}
        self.ready = {}
        self.styles = {}
        self.images = {}
        self.guard = threading.Lock()
        self.locks = defaultdict(threading.Lock)
        self.watcher = Watcher(self.changed)
        self.publisher = Publisher(bridge, os.path.dirname(recovery) if recovery else None, self._widget_folder(),
                                   self.say)

    def say(self, text):
        return english(text) if self.language == "en" else text

    def set_language(self, language):
        if language not in ("tr", "en"):
            raise Missing(language)

        def work():
            common.set_ui_language(language)
            if self.language_changed is not None:
                self.language_changed()
        self.bridge.ask(work)
        self.language = language
        self.changed("*")
        return b"{}"

    def close(self):
        self.publisher.close()
        self.watcher.close()

    def changed(self, key):
        with self.guard:
            self.version += 1
            self.styles.clear()
            self.images.clear()
            for k in list(self.raw):
                if key in (k, "*"):
                    self.raw.pop(k, None)
                    self.data_version[k] += 1
            for k in list(self.ready):
                if key in (k[0], "*"):
                    self.ready.pop(k, None)

    def lock(self, *key):
        with self.guard:
            return self.locks[key]

    def project(self):
        out = self.bridge.ask(lambda: pro.describe(QgsProject.instance(), self.canvas))
        out["surum"] = self.version
        out["klasor"] = out["klasor"] or self.fallback()
        return dump(out)

    def fallback(self):
        docs = QStandardPaths.writableLocation(QStandardPaths.StandardLocation.DocumentsLocation)
        return os.path.join(os.path.normpath(docs), "GeoRehber Web")

    def folder(self):
        return self.bridge.ask(lambda: pro.project_folder(QgsProject.instance())) or self.fallback()

    def _raw(self, key):
        with self.lock("raw", key):
            if key in self.raw:
                return self.raw[key]
            before = self.data_version[key]

            def work():
                layer = pro.vector_layers(QgsProject.instance()).get(key)
                if layer is None:
                    raise Missing(key)
                return reader.read_features(layer, QgsProject.instance())

            data = self.bridge.ask(work)
            data["nokta"] = sum(_count(g) for g in data["g"])
            data["g"] = json.dumps(data["g"], separators=(",", ":"))
            if self.data_version[key] == before:
                self.raw[key] = data
            return data

    def layer(self, key, level=""):
        raw = self._raw(key)
        if level not in LEVELS:
            level = "ince" if raw["nokta"] > AUTO_POINTS else "yok"
        with self.lock("ready", key, level):
            if (key, level) in self.ready:
                return self.ready[key, level]
            geoms = json.loads(raw["g"])
            boxes = [r["b"] for r in raw["kayit"] if r.get("b")]
            after = raw["nokta"]
            if boxes:
                span = max(max(b[2] for b in boxes) - min(b[0] for b in boxes),
                           max(b[3] for b in boxes) - min(b[1] for b in boxes))
                tol = span / LEVELS[level] if LEVELS[level] else 0
                for g in geoms:
                    topology.round_points(g, 6)
                topology.simplify(geoms, tol, 5 if tol else 6)
                after = sum(_count(g) for g in geoms)
            out = dump({"kayit": raw["kayit"], "g": geoms, "toplam": raw["toplam"], "kayip": raw["kayip"],
                        "nokta": [raw["nokta"], after], "sade": level})
            if self.raw.get(key) is raw:
                self.ready[key, level] = out
            return out

    def _theme(self, key):
        found = pro.maps(QgsProject.instance()).get(key)
        if found is None:
            raise Missing(key)
        return found[0]

    def map(self, key):
        with self.lock("map", key):
            if key in self.styles:
                return self.styles[key]
            before = self.version

            def plan():
                p = QgsProject.instance()
                found, styles = pro.map_layers(p, self._theme(key))
                out = []
                for x in found:
                    row = {"id": pro.layer_key(x), "ad": x.name(), "olcek": pro.scale_range(x), "kaynak": pro.credit(x)}
                    if isinstance(x, QgsVectorLayer):
                        if not x.isSpatial():
                            continue
                        row["tur"] = "vektor"
                    elif pro.is_tiles(x):
                        row.update(pro.tiles(x), tur="karo", opaklik=round(x.opacity(), 3))
                    else:
                        row["tur"] = "resim"
                    out.append(row)
                return out

            rows = self.bridge.ask(plan)
            for row in rows:
                if row["tur"] == "vektor":
                    fids = self._raw(row["id"])["fids"]
                    row.update(self.bridge.ask(lambda i=row["id"]: self._style(key, i, fids)))
                elif row["tur"] == "resim":
                    row["kose"] = self.image(key, row["id"])[1]
            out = dump({"katmanlar": rows})
            if self.version == before:
                self.styles[key] = out
            return out

    def _style(self, key, layer_id, fids):
        p = QgsProject.instance()
        layer = pro.vector_layers(p).get(layer_id)
        if layer is None:
            raise Missing(layer_id)
        _, styles = pro.map_layers(p, self._theme(key))
        return reader.read_style(layer, pro.styled_copy(layer, styles.get(layer.id())), p, fids)

    def thumbnail(self, key):
        with self.lock("thumb", key):
            if ("t", key) not in self.images:
                before = self.version
                data = self.bridge.ask(lambda: pro.thumbnail(QgsProject.instance(), self._theme(key), self.canvas))
                if self.version != before:
                    return data
                self.images["t", key] = data
            return self.images["t", key]

    def image(self, key, layer_id):
        with self.lock("image", key, layer_id):
            if (key, layer_id) not in self.images:
                before = self.version
                data = self.bridge.ask(lambda: pro.raster_image(QgsProject.instance(), self._theme(key), layer_id))
                if self.version != before:
                    return data
                self.images[key, layer_id] = data
            return self.images[key, layer_id]

    def apps(self):
        return dump(store.list_apps(self.folder(), store.read_known(self._known()) if self.recovery else ()))

    def _known(self):
        return os.path.join(os.path.dirname(self.recovery), "kayitlar.json")

    def _place(self, kind):
        return os.path.normpath(QStandardPaths.writableLocation(getattr(QStandardPaths.StandardLocation, kind)))

    def folders(self, path=""):
        folder = os.path.normpath(path) if path else self.folder()
        if not os.path.isabs(folder):
            raise Missing(path)
        there = os.path.isdir(folder)
        if path and not there:
            raise Missing(path)
        last = store.read_known(self._known())[:1] if self.recovery else []
        project = self.bridge.ask(lambda: pro.project_folder(QgsProject.instance()))
        quick = [("QGIS projesinin yanı", project), ("Son kullanılan", os.path.dirname(last[0]) if last else ""),
                 ("Masaüstü", self._place("DesktopLocation")), ("Belgeler", self._place("DocumentsLocation")),
                 ("GeoRehber Web", self.fallback())]
        quick += [(os.path.normpath(d.absolutePath()), os.path.normpath(d.absolutePath())) for d in QDir.drives()]
        up = os.path.dirname(folder)
        return dump({"yol": folder, "ust": up if up != folder else "", "alt": store.list_folders(folder) if there else [],
                     "hizli": [{"ad": self.say(a), "yol": y} for a, y in quick if y]})

    def make_folder(self, path, name):
        if not os.path.isabs(path) or not name.strip():
            raise Missing(path)
        return self.folders(store.make_folder(os.path.normpath(path), name))

    def trash(self, path):
        path = store.app_path(path)
        if not os.path.isfile(path):
            raise Missing(path)
        store.read_app(path)
        done = self.bridge.ask(lambda: QFile.moveToTrash(path))
        if not (done[0] if isinstance(done, tuple) else done):
            raise PermissionError(path)
        if self.recovery:
            store.note_known(self._known(), path, False)
        return b"{}"

    def app(self, path):
        path = store.app_path(path)
        if not os.path.isfile(path):
            raise Missing(path)
        with open(path, "rb") as f:
            return f.read()

    def save(self, name, data, force, folder=""):
        folder = os.path.normpath(folder) if folder else self.folder()
        if not os.path.isabs(folder):
            raise Missing(folder)
        name = store.save_app(folder, name, data, force)
        path = os.path.join(folder, name)
        if self.recovery:
            store.note_known(self._known(), path)
        return dump({"dosya": name, "klasor": folder, "yol": path})

    def recover(self, data=None):
        if data is None:
            if not self.recovery or not os.path.isfile(self.recovery):
                return b"null"
            with open(self.recovery, "rb") as f:
                return f.read() or b"null"
        if self.recovery:
            os.makedirs(os.path.dirname(self.recovery), exist_ok=True)
            if data in (b"", b"null"):
                if os.path.exists(self.recovery):
                    os.unlink(self.recovery)
            else:
                json.loads(data.decode("utf-8"))
                store.write_file(self.recovery, data)
        return b"{}"

    def _widget_folder(self):
        return os.path.join(os.path.dirname(self.recovery), "widgetlar") if self.recovery else None

    def widgets(self):
        return dump(store.list_widgets(self._widget_folder()))

    def save_widget(self, key, data):
        store.save_widget(self._widget_folder(), key, data)
        return b"{}"

    def delete_widget(self, key):
        store.delete_widget(self._widget_folder(), key)
        return b"{}"

    def refresh(self):
        self.changed("*")
        return b"{}"

    def publish_get(self, name, q):
        pub = self.publisher
        if name == "github":
            return dump(pub.status(q.get("hizli") == "1"))
        if name == "yayin":
            return dump(pub.info(q.get("id", "")))
        if name == "yayindurum":
            return dump(pub.state)
        return pub.draft(q.get("id", ""))

    def publish_post(self, name, q, body):
        pub = self.publisher
        key = q.get("id", "")
        if name == "github":
            return dump(pub.connect(body.decode("utf-8", "replace")))
        if name == "githubcik":
            pub.disconnect()
            return b"{}"
        if name == "yayinla":
            return dump(pub.publish(key, q.get("depo", ""), body))
        if name == "yayinkaldir":
            return dump(pub.unpublish(key))
        if name == "taslak":
            return pub.draft(key, body)
        if name == "paylas":
            return dump(pub.share(key, body))
        if name == "paylaskaldir":
            return dump(pub.unshare(key))
        if name == "yedekayar":
            return dump(pub.backup_on(q.get("acik") == "1"))
        return dump(pub.sync({key: q["sec"]} if q.get("sec") in ("yerel", "uzak") else None))

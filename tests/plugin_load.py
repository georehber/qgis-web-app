import os
import sys
import tempfile
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else ROOT)
os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")

from qgis.core import QgsApplication, QgsMapThemeCollection, QgsProject, QgsVectorLayer
from qgis.gui import QgsMapCanvas, QgsMessageBar
from qgis.PyQt.QtWidgets import QMainWindow, QMenu, QToolBar

app = QgsApplication([], True)
app.initQgis()


class Iface:
    def __init__(self):
        self.window = QMainWindow()
        self.canvas = QgsMapCanvas()
        self.bar = QgsMessageBar()
        self.menu = QMenu("Web", self.window)
        self.window.menuBar().addMenu(self.menu)

    def mainWindow(self):
        return self.window

    def mapCanvas(self):
        return self.canvas

    def messageBar(self):
        return self.bar

    def webMenu(self):
        return self.menu

    def helpMenu(self):
        return None

    def pluginMenu(self):
        return self.menu

    def addToolBar(self, name):
        bar = name if isinstance(name, QToolBar) else QToolBar(name, self.window)
        self.window.addToolBar(bar)
        return bar

    def firstRightStandardMenu(self):
        return self.menu


import georehber_web_app
from georehber_web_app import plugin as module
from georehber_web_app.qgis_io.project import vector_layers as module_layers

print("KLASOR", os.path.dirname(georehber_web_app.__file__))
opened = []
module.QDesktopServices.openUrl = staticmethod(lambda u: opened.append(u.toString()) or True)
iface = Iface()
for turn in range(2):
    p = georehber_web_app.classFactory(iface)
    p.initGui()
    p.action.trigger()
    p.action.trigger()
    assert opened[-1] == opened[-2]
    base = opened[-1].split("?")[0]
    page = urllib.request.urlopen(opened[-1], timeout=10).read().decode()
    assert "duzenleyici.js" in page
    p.unload()
    app.processEvents()
    try:
        urllib.request.urlopen(base, timeout=2)
        raise SystemExit("server still open")
    except OSError:
        pass

project = QgsProject.instance()


def memory_layers(n):
    out = [QgsVectorLayer("Point?crs=EPSG:4326&field=ad:string", "k%d" % i, "memory") for i in range(n)]
    project.addMapLayers(out)
    return [x.id() for x in out]


for turn in range(5):
    memory_layers(5)
    p = georehber_web_app.classFactory(iface)
    p.initGui()
    p.action.trigger()
    seen = p.api.version
    gone = memory_layers(30)
    assert p.api.version > seen
    project.removeMapLayers(gone)
    kept = project.mapLayer(memory_layers(1)[0])
    app.processEvents()
    for change in (lambda: kept.setName("yeni"), kept.triggerRepaint, kept.emitStyleChanged,
                   lambda: kept.setSubsetString("")):
        change()
    seen = p.api.version
    kept.setName("ad%d" % turn)
    assert p.api.version == seen + 1, (seen, p.api.version)
    key = [k for k, v in module_layers(project).items() if v.id() == kept.id()][0]
    data = p.api.data_version[key]
    p.api.raw[key] = {}
    kept.dataChanged.emit()
    assert p.api.data_version[key] == data + 1 and key not in p.api.raw
    project.clear()
    app.processEvents()
    api = p.api
    p.unload()
    seen = api.version
    memory_layers(2)
    project.clear()
    assert api.version == seen
    app.processEvents()

with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
    for i in range(20):
        with open(os.path.join(folder, "k%d.geojson" % i), "w") as f:
            f.write('{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"ad":1},'
                    '"geometry":{"type":"Point","coordinates":[35,36]}}]}')
    path = os.path.join(folder, "proje.qgz")
    project.addMapLayers([QgsVectorLayer(os.path.join(folder, "k%d.geojson" % i), "k%d" % i, "ogr") for i in range(20)])
    project.write(path)
    for turn in range(4):
        p = georehber_web_app.classFactory(iface)
        p.initGui()
        p.action.trigger()
        project.read(path)
        seen = p.api.version
        project.mapThemeCollection().insert("tema", QgsMapThemeCollection.MapThemeRecord())
        assert p.api.version > seen
        layer = next(iter(project.mapLayers().values()))
        seen = p.api.version
        layer.setName("ad%d" % turn)
        assert p.api.version == seen + 1, (seen, p.api.version)
        project.clear()
        p.unload()
        app.processEvents()
print("HEPSI TAMAM")

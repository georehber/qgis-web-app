import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else ROOT)
os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")

from qgis.core import QgsApplication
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
print("HEPSI TAMAM")

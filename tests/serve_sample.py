import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [ROOT, os.path.join(ROOT, "tests")]
os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")

from qgis.core import QgsApplication, QgsProject
from qgis.gui import QgsMapCanvas
from qgis.PyQt.QtCore import QTimer

app = QgsApplication([], True)
app.initQgis()

import sample_project
from georehber_web_app import common
from georehber_web_app.server.api import Api
from georehber_web_app.server.bridge import Bridge
from georehber_web_app.server.http import LocalServer

folder = sys.argv[1]
chosen = {"dil": os.environ.get("DIL", "tr")}
common.ui_language = lambda: chosen["dil"]
common.set_ui_language = lambda language: chosen.update(dil=language)
os.makedirs(folder, exist_ok=True)
if os.environ.get("ORNEK") == "hatay":
    sys.path.append(os.path.join(ROOT, "ornekler", "hatay"))
    import proje
    proje.build(folder)
else:
    sample_project.build(folder)
canvas = QgsMapCanvas()
canvas.setDestinationCrs(QgsProject.instance().crs())
canvas.resize(900, 600)
canvas.zoomToFeatureExtent(next(iter(QgsProject.instance().mapLayers().values())).extent())
bridge = Bridge()
if len(sys.argv) > 2:
    from georehber_web_app.publish import account
    kept = {}
    account.load_token = lambda: kept.get("k", "")
    account.save_token = lambda token: kept.update(k=token) is None
    account.drop_token = kept.clear
api = Api(bridge, canvas, os.path.join(folder, "k", "kurtar.json"))
if len(sys.argv) > 2:
    api.publisher.base = sys.argv[2]
server = LocalServer(api, int(os.environ.get("KAPI", 8795)))
server.server.token = "deneme"


def watch():
    flag = os.path.join(folder, "stil")
    if os.path.exists(flag):
        os.unlink(flag)
        layer = QgsProject.instance().mapLayersByName("İzmir ilçeleri")[0]
        layer.setName("İzmir ilçe yoğunluğu")


t = QTimer()
t.timeout.connect(watch)
t.start(500)
print("HAZIR", server.url, os.getpid(), flush=True)
app.exec()

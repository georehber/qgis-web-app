import os

from qgis.core import Qgis, QgsApplication
from qgis.PyQt.QtCore import QUrl
from qgis.PyQt.QtGui import QDesktopServices
from qgis.PyQt.QtWidgets import QAction

from . import common
from .common import tr


class WebAppPlugin:
    def __init__(self, iface):
        self.iface = iface
        self.action = None
        self.bridge = None
        self.api = None
        self.server = None

    def initGui(self):
        self.action = QAction(common.icon(), tr("Web uygulaması hazırla"), self.iface.mainWindow())
        self.action.setObjectName("GeoRehberWebAppAction")
        self.action.triggered.connect(self.open)
        common.add_action(self.iface, self.action)

    def unload(self):
        self.stop()
        if self.action is not None:
            common.remove_action(self.iface, self.action)
            self.action.deleteLater()
            self.action = None

    def rename(self):
        if self.action is not None:
            self.action.setText(tr("Web uygulaması hazırla"))

    def start(self):
        if self.server is not None:
            return self.server.url
        from .server.api import Api
        from .server.bridge import Bridge
        from .server.http import LocalServer
        recovery = os.path.join(QgsApplication.qgisSettingsDirPath(), "georehber_web_app", "kurtar.json")
        self.bridge = Bridge()
        self.api = Api(self.bridge, self.iface.mapCanvas(), recovery, self.rename)
        try:
            self.server = LocalServer(self.api)
        except OSError:
            self.stop()
            raise
        return self.server.url

    def stop(self):
        if self.bridge is not None:
            self.bridge.close()
        if self.server is not None:
            self.server.close()
        if self.api is not None:
            self.api.close()
        if self.bridge is not None:
            self.bridge.deleteLater()
        self.bridge = self.api = self.server = None

    def open(self):
        bar = self.iface.messageBar()
        try:
            url = self.start()
        except OSError as e:
            bar.pushMessage("GeoRehber", tr("Düzenleme ekranı açılamadı: {}").format(e), Qgis.MessageLevel.Critical)
            return
        if QDesktopServices.openUrl(QUrl(url)):
            bar.pushMessage("GeoRehber", tr("Düzenleme ekranı tarayıcıda açıldı."), Qgis.MessageLevel.Info, 4)
        else:
            QgsApplication.clipboard().setText(url)
            bar.pushMessage("GeoRehber", tr("Tarayıcı açılamadı. Adres panoya kopyalandı."), Qgis.MessageLevel.Warning)

from qgis.core import QgsApplication, QgsNetworkAccessManager
from qgis.PyQt.QtCore import QByteArray, QUrl
from qgis.PyQt.QtNetwork import QNetworkRequest

KEY = "georehber_web_app/github"
TIMEOUT = 120000


def load_token():
    auth = QgsApplication.authManager()
    if auth.isDisabled() or not auth.existsAuthSetting(KEY):
        return ""
    return auth.authSetting(KEY, "", True) or ""


def save_token(token):
    auth = QgsApplication.authManager()
    return not auth.isDisabled() and bool(auth.storeAuthSetting(KEY, token, True))


def drop_token():
    auth = QgsApplication.authManager()
    if not auth.isDisabled() and auth.existsAuthSetting(KEY):
        auth.removeAuthSetting(KEY)


class Sender:
    def __init__(self, bridge):
        self.bridge = bridge

    def __call__(self, method, url, headers, data):
        return self.bridge.ask(lambda: self._run(method, url, headers, data))

    def _run(self, method, url, headers, data):
        request = QNetworkRequest(QUrl(url))
        for name, value in headers.items():
            request.setRawHeader(name.encode("ascii"), value.encode("utf-8"))
        request.setAttribute(QNetworkRequest.Attribute.RedirectPolicyAttribute,
                             QNetworkRequest.RedirectPolicy.ManualRedirectPolicy)
        request.setAttribute(QNetworkRequest.Attribute.CacheLoadControlAttribute,
                             QNetworkRequest.CacheLoadControl.AlwaysNetwork)
        request.setAttribute(QNetworkRequest.Attribute.CacheSaveControlAttribute, False)
        request.setTransferTimeout(TIMEOUT)
        reply = QgsNetworkAccessManager.instance().sendCustomRequest(
            request, QByteArray(method.encode("ascii")), QByteArray(data or b""))
        try:
            while not reply.isFinished():
                yield "wait"
            status = reply.attribute(QNetworkRequest.Attribute.HttpStatusCodeAttribute)
            return int(status or 0), bytes(reply.readAll())
        finally:
            if not reply.isFinished():
                reply.abort()
            reply.deleteLater()

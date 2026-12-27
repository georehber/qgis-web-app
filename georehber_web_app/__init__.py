def classFactory(iface):
    from .plugin import WebAppPlugin
    return WebAppPlugin(iface)

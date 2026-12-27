import hashlib
import os
import re
from urllib.parse import parse_qs, unquote

from qgis.core import (Qgis, QgsCoordinateReferenceSystem, QgsCoordinateTransform, QgsCsException, QgsMapLayerStyle,
                       QgsMapRendererParallelJob, QgsMapSettings, QgsProject, QgsRasterLayer, QgsRectangle,
                       QgsVectorLayer)
from qgis.PyQt.QtCore import QSize
from qgis.PyQt.QtGui import QColor

from ..common import tr
from .layers import WGS84, fields_of
from .symbols import png

CURRENT = "simdi"
WAIT = "wait"
MERCATOR = "EPSG:3857"
MAX_IMAGE = 2048
GEOMETRY = {Qgis.GeometryType.Point: "Nokta", Qgis.GeometryType.Line: "Çizgi", Qgis.GeometryType.Polygon: "Poligon"}


def layer_key(layer):
    return re.sub(r"\W", "_", layer.id(), flags=re.ASCII)


def theme_key(name):
    return "t" + hashlib.sha256(name.encode("utf-8")).hexdigest()[:10]


def vector_layers(project):
    return {layer_key(x): x for x in project.mapLayers().values() if isinstance(x, QgsVectorLayer) and x.isValid()}


def maps(project):
    themes = project.mapThemeCollection()
    out = {CURRENT: (None, tr("Şu anki görünüm"))}
    for name in themes.mapThemes():
        out[theme_key(name)] = (name, name)
    return out


def map_layers(project, theme):
    if theme is None:
        root = project.layerTreeRoot()
        shown = set(x.id() for x in root.checkedLayers())
        found = [x for x in root.layerOrder() if x.id() in shown]
        styles = {}
    else:
        themes = project.mapThemeCollection()
        found = themes.mapThemeVisibleLayers(theme)
        styles = themes.mapThemeStyleOverrides(theme)
    return [x for x in found if x is not None and x.isValid()], styles


def styled_copy(layer, xml):
    if not xml:
        return layer
    copy = layer.clone()
    QgsMapLayerStyle(xml).writeToLayer(copy)
    return copy


def to_wgs(project, rect, crs):
    if rect.isNull() or rect.isEmpty() and rect.width() == 0 and rect.height() == 0 and rect.xMinimum() == 0:
        return None
    try:
        r = QgsCoordinateTransform(crs, QgsCoordinateReferenceSystem(WGS84), project).transformBoundingBox(rect)
    except QgsCsException:
        return None
    if not r.isFinite():
        return None
    r = r.intersect(QgsRectangle(-180, -85, 180, 85))
    return None if r.isNull() else r


def is_tiles(layer):
    return isinstance(layer, QgsRasterLayer) and layer.providerType() == "wms" and "type=xyz" in layer.source()


def tiles(layer):
    q = parse_qs(layer.source())
    url = unquote(q.get("url", [""])[0])
    return {"url": url, "enk": int(float(q.get("zmin", ["0"])[0])), "enb": int(float(q.get("zmax", ["19"])[0]))}


def map_extent(project, layers, canvas=None):
    if canvas is not None:
        box = to_wgs(project, canvas.extent(), canvas.mapSettings().destinationCrs())
        if box is not None:
            return box
    total = None
    for layer in layers:
        if is_tiles(layer) or not layer.crs().isValid() or layer.extent().isNull():
            continue
        box = to_wgs(project, layer.extent(), layer.crs())
        if box is not None:
            total = QgsRectangle(box) if total is None else total
            total.combineExtentWith(box)
    return total or QgsRectangle(25.5, 35.7, 45, 42.3)


def credit(layer):
    meta = layer.metadata().rights()
    source = layer.serverProperties() if hasattr(layer, "serverProperties") else None
    read = getattr(source, "attribution", None) or getattr(layer, "attribution", None)
    text = read() if read else ""
    return re.sub(r"<[^>]*>", "", text or ", ".join(meta)).strip()


def describe(project, canvas=None):
    layers = {}
    for key, x in vector_layers(project).items():
        alan, _ = fields_of(x)
        layers[key] = {"ad": x.name(), "geo": GEOMETRY.get(x.geometryType(), "Tablo") if x.isSpatial() else "Tablo",
                       "alan": alan, "adet": x.featureCount(), "crs": x.crs().isValid() or not x.isSpatial(),
                       "kaynak": credit(x)}
    result = {}
    for key, (theme, name) in maps(project).items():
        found, _ = map_layers(project, theme)
        if not found:
            continue
        ls = []
        for x in found:
            kind = "vektor" if isinstance(x, QgsVectorLayer) else "karo" if is_tiles(x) else "resim"
            if kind == "vektor" and not x.isSpatial():
                continue
            ls.append({"id": layer_key(x), "ad": x.name(), "tur": kind})
        box = map_extent(project, found, canvas if theme is None else None)
        result[key] = {"ad": name, "katmanlar": ls,
                       "sinir": [box.xMinimum(), box.yMinimum(), box.xMaximum(), box.yMaximum()]}
    return {"ad": project.title() or project.baseName() or tr("Adsız proje"), "haritalar": result, "katmanlar": layers,
            "klasor": project_folder(project), "kayitli": bool(project.fileName())}


def project_folder(project):
    return os.path.normpath(project.absolutePath()) if project.fileName() else ""


def scale_range(layer):
    return [layer.minimumScale(), layer.maximumScale()] if layer.hasScaleBasedVisibility() else None


def render(project, layers, styles, rect, width, height, background=None):
    ms = QgsMapSettings()
    ms.setLayers(layers)
    ms.setLayerStyleOverrides(styles)
    ms.setDestinationCrs(QgsCoordinateReferenceSystem(MERCATOR))
    ms.setTransformContext(project.transformContext())
    ms.setPathResolver(project.pathResolver())
    ms.setExtent(rect)
    ms.setOutputSize(QSize(width, height))
    ms.setBackgroundColor(background or QColor(0, 0, 0, 0))
    job = QgsMapRendererParallelJob(ms)
    job.start()
    waited = 0
    while job.isActive():
        waited += 1
        if waited > 600:
            job.cancelWithoutBlocking()
            break
        yield WAIT
    while job.isActive():
        yield WAIT
    image = job.renderedImage()
    return image, ms.visibleExtent()


def _mercator(project, box):
    ct = QgsCoordinateTransform(QgsCoordinateReferenceSystem(WGS84), QgsCoordinateReferenceSystem(MERCATOR), project)
    return ct.transformBoundingBox(box)


def thumbnail(project, theme, canvas=None):
    layers, styles = map_layers(project, theme)
    box = _mercator(project, map_extent(project, layers, canvas if theme is None else None))
    box.scale(1.06)
    image, _ = yield from render(project, layers, styles, box, 480, 300, project.backgroundColor())
    return png(image)


def raster_image(project, theme, key, canvas=None):
    layers, styles = map_layers(project, theme)
    layer = next(x for x in layers if layer_key(x) == key)
    box = map_extent(project, layers, None)
    own = to_wgs(project, layer.extent(), layer.crs())
    if own is not None:
        cut = own.intersect(box)
        box = own if cut.isNull() or cut.isEmpty() else cut
    rect = _mercator(project, box)
    k = MAX_IMAGE / max(rect.width(), rect.height())
    image, seen = yield from render(project, [layer], styles, rect, max(1, round(rect.width() * k)),
                                    max(1, round(rect.height() * k)))
    r = to_wgs(project, seen, QgsCoordinateReferenceSystem(MERCATOR))
    return png(image), [r.xMinimum(), r.yMinimum(), r.xMaximum(), r.yMaximum()]


def current_project():
    return QgsProject.instance()

import base64

from qgis.core import (Qgis, QgsLineSymbolLayer, QgsMarkerSymbol, QgsProperty, QgsRenderContext, QgsSymbolLayer,
                       QgsSymbolLayerUtils, QgsUnitTypes)
from qgis.PyQt.QtCore import QBuffer, QIODevice, QPointF, QSize, Qt
from qgis.PyQt.QtGui import QColor, QImage, QPainter

PX = {"MM": 96 / 25.4, "Point": 96 / 72, "Pixel": 1.0, "Inch": 96.0}
DASH = {Qt.PenStyle.DashLine: [4, 2], Qt.PenStyle.DotLine: [1, 2], Qt.PenStyle.DashDotLine: [4, 2, 1, 2],
        Qt.PenStyle.DashDotDotLine: [4, 2, 1, 2, 1, 2]}
SIZE = QgsSymbolLayer.Property.PropertySize
FILL = QgsSymbolLayer.Property.PropertyFillColor
WIDTH = QgsSymbolLayer.Property.PropertyStrokeWidth


def size(value, unit, metric=1.0):
    name = QgsUnitTypes.encodeUnit(unit)
    if name in PX:
        return round(value * PX[name], 2)
    if name == "RenderMetersInMapUnits":
        return {"m": value}
    if name == "MapUnit":
        return {"m": value * metric}
    return round(value * PX["MM"], 2)


def color(c, opacity=1.0):
    return f"rgba({c.red()},{c.green()},{c.blue()},{round(c.alphaF() * opacity, 3):g})"


def png(image):
    buf = QBuffer()
    buf.open(QIODevice.OpenModeFlag.WriteOnly)
    image.save(buf, "PNG")
    return bytes(buf.data())


def data_url(image):
    return "data:image/png;base64," + base64.b64encode(png(image)).decode("ascii")


def legend_image(symbol):
    n = 22
    if isinstance(symbol, QgsMarkerSymbol):
        n = int(min(56, max(22, symbol.size() * PX["MM"] + 6)))
    pix = QgsSymbolLayerUtils.symbolPreviewPixmap(symbol, QSize(n, n if n > 22 else 16), 1)
    return data_url(pix.toImage())


def marker_image(symbol):
    ratio = 2
    ctx = QgsRenderContext()
    ctx.setScaleFactor(ratio * PX["MM"])
    ctx.setFlag(Qgis.RenderContextFlag.Antialiasing, True)
    symbol = symbol.clone()
    symbol.startRender(ctx)
    side = int(min(512, max(8, symbol.size(ctx) * 1.7 + 8)))
    image = QImage(side, side, QImage.Format.Format_ARGB32_Premultiplied)
    image.fill(0)
    painter = QPainter(image)
    painter.setRenderHint(QPainter.RenderHint.Antialiasing)
    ctx.setPainter(painter)
    symbol.renderPoint(QPointF(side / 2, side / 2), None, ctx)
    symbol.stopRender(ctx)
    painter.end()
    return data_url(image)


def _line(sl, opacity, metric):
    kind = sl.layerType()
    if kind != "SimpleLine":
        width = sl.width() if hasattr(sl, "width") else 0.3
        return {"t": "line", "renk": color(sl.color(), opacity), "gen": size(width or 0.3, sl.outputUnit(), metric)}, kind
    if sl.penStyle() == Qt.PenStyle.NoPen:
        return None, None
    out = {"t": "line", "renk": color(sl.color(), opacity), "gen": size(sl.width(), sl.widthUnit(), metric)}
    if out["gen"] == 0:
        out["gen"] = 1
    if sl.useCustomDashPattern():
        w = size(sl.width(), sl.widthUnit(), metric)
        if isinstance(w, (int, float)) and w > 0:
            out["kesik"] = [round(size(v, sl.customDashPatternUnit(), 1) / w, 2) for v in sl.customDashVector()
                            if isinstance(size(v, sl.customDashPatternUnit(), 1), (int, float))]
    elif sl.penStyle() in DASH:
        out["kesik"] = DASH[sl.penStyle()]
    return out, None


def _fill(sl, opacity, metric):
    kind = sl.layerType()
    if kind != "SimpleFill":
        if isinstance(sl, QgsLineSymbolLayer):
            one, note = _line(sl, opacity, metric)
            return ([one] if one else []), note
        sub = sl.subSymbol()
        base = sub.color() if sub is not None and kind != "GradientFill" else sl.color()
        soft = 1.0 if kind == "GradientFill" else 0.5
        return [{"t": "fill", "renk": color(base, opacity * soft)}], kind
    out, note = [], None
    if sl.brushStyle() != Qt.BrushStyle.NoBrush:
        plain = sl.brushStyle() == Qt.BrushStyle.SolidPattern
        note = None if plain else "SimpleFill"
        if sl.fillColor().alpha():
            out.append({"t": "fill", "renk": color(sl.fillColor(), opacity * (1 if plain else 0.4))})
    if sl.strokeStyle() != Qt.PenStyle.NoPen and sl.strokeColor().alpha():
        line = {"t": "line", "renk": color(sl.strokeColor(), opacity),
                "gen": size(sl.strokeWidth(), sl.strokeWidthUnit(), metric) or 1}
        if sl.strokeStyle() in DASH:
            line["kesik"] = DASH[sl.strokeStyle()]
        out.append(line)
    return out, note


def _circle(symbol, metric):
    if symbol.symbolLayerCount() != 1:
        return None
    sl = symbol.symbolLayer(0)
    if sl.layerType() != "SimpleMarker":
        return None
    if sl.shape() != Qgis.MarkerShape.Circle:
        return None
    d = size(sl.size(), sl.sizeUnit(), metric)
    if not isinstance(d, (int, float)) or sl.offset().x() or sl.offset().y():
        return None
    out = {"t": "circle", "boy": d, "renk": color(sl.fillColor(), symbol.opacity()), "gen": 0,
           "cizgi": "rgba(0,0,0,0)"}
    if sl.strokeStyle() != Qt.PenStyle.NoPen:
        w = size(sl.strokeWidth(), sl.strokeWidthUnit(), metric)
        out["gen"] = w if isinstance(w, (int, float)) and w else 0.6
        out["cizgi"] = color(sl.strokeColor(), symbol.opacity())
    return out


def pieces(symbol, geometry, metric=1.0):
    if geometry == Qgis.GeometryType.Point:
        one = _circle(symbol, metric)
        if one:
            return [one], None
        return [{"t": "ikon", "resim": marker_image(symbol), "boy": round(symbol.size() * PX["MM"], 2) or 1}], None
    out, notes = [], []
    for i in range(symbol.symbolLayerCount()):
        sl = symbol.symbolLayer(i)
        if not sl.enabled():
            continue
        if geometry == Qgis.GeometryType.Line:
            one, note = _line(sl, symbol.opacity(), metric)
            if note and out:
                notes.append(note)
                continue
            out += [one] if one else []
        else:
            many, note = _fill(sl, symbol.opacity(), metric)
            out += many
        if note:
            notes.append(note)
    return out, (notes[0] if notes else None)


def dynamic(symbol, geometry):
    if symbol is None or symbol.symbolLayerCount() == 0:
        return None
    sl = symbol.symbolLayer(0)
    props = sl.dataDefinedProperties()
    out = {}
    sizing = WIDTH if geometry == Qgis.GeometryType.Line else SIZE
    if geometry != Qgis.GeometryType.Polygon and props.isActive(sizing):
        name = "widthUnit" if sizing == WIDTH else "sizeUnit"
        unit = getattr(sl, name, sl.outputUnit)()
        k = size(1.0, unit)
        out["boy"] = (QgsProperty(props.property(sizing)), k if isinstance(k, (int, float)) else PX["MM"])
    if props.isActive(FILL):
        out["renk"] = (QgsProperty(props.property(FILL)), symbol.opacity())
    return out or None


def evaluate(rule, ctx):
    out = {}
    if "boy" in rule:
        prop, k = rule["boy"]
        value, ok = prop.valueAsDouble(ctx, -1.0)
        if ok and value >= 0:
            out["boy"] = round(value * k, 2)
    if "renk" in rule:
        prop, opacity = rule["renk"]
        value, ok = prop.valueAsColor(ctx, QColor())
        if ok and value.isValid():
            out["renk"] = color(value, opacity)
    return out

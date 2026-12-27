import json
import math

from qgis.core import (Qgis, QgsApplication, QgsCoordinateReferenceSystem, QgsCoordinateTransform, QgsCsException,
                       QgsExpression, QgsExpressionContext, QgsExpressionContextUtils, QgsFeatureRequest, QgsGeometry,
                       QgsRenderContext, QgsRuleBasedRenderer, QgsSymbol, QgsVariantUtils, QgsWkbTypes)
from qgis.PyQt.QtCore import QDate, QDateTime, QTime

from ..common import tr
from ..core.names import unique
from . import symbols
from .labels import LabelReader

LIMIT = 20000
STEP = 40
WGS84 = "EPSG:4326"
FORMATTED = {"ValueMap", "ValueRelation", "RelationReference"}


def fields_of(layer):
    names, setups = [], []
    for i, f in enumerate(layer.fields()):
        setup = layer.editorWidgetSetup(i)
        if setup.type() != "Hidden":
            names.append(i)
            setups.append(setup)
    title = QgsExpression(layer.displayExpression() or "")
    merged = None
    label = "Ad"
    if title.isField():
        wanted = next(iter(title.referencedColumns()), None)
        for i in names:
            if layer.fields()[i].name() == wanted:
                label = layer.attributeDisplayName(i)
                merged = i if not layer.fields()[i].isNumeric() else None
    pairs = [(i, s) for i, s in zip(names, setups) if i != merged]
    keys = unique(layer.fields()[i].name() for i, _ in pairs)
    out = {"ad": {"ad": label, "tip": "metin"}}
    reads = []
    for key, (i, setup) in zip(keys, pairs):
        f = layer.fields()[i]
        coded = setup.type() in FORMATTED
        kind = "metin" if coded else "sayi" if f.isNumeric() else "tarih" if f.isDateOrTime() else "metin"
        out[key] = {"ad": layer.attributeDisplayName(i), "tip": kind}
        reads.append((key, i, setup if coded else None))
    return out, reads


def plain(value):
    if value is None or QgsVariantUtils.isNull(value):
        return None
    if isinstance(value, bool):
        return tr("Evet") if value else tr("Hayır")
    if isinstance(value, float):
        return round(value, 6) if math.isfinite(value) else None
    if isinstance(value, (int, str)):
        return value
    if isinstance(value, QDateTime):
        return value.toString("yyyy-MM-dd HH:mm")
    if isinstance(value, QDate):
        return value.toString("yyyy-MM-dd")
    if isinstance(value, QTime):
        return value.toString("HH:mm")
    if isinstance(value, (list, tuple)):
        return ", ".join(str(plain(v)) for v in value)
    if isinstance(value, dict):
        return json.dumps(value, ensure_ascii=False, default=str)
    return None if type(value).__name__ == "QByteArray" else str(value)


def expression_context(layer):
    ctx = QgsExpressionContext(QgsExpressionContextUtils.globalProjectLayerScopes(layer))
    ctx.setFields(layer.fields())
    return ctx


def _geometry(feature, transform):
    if not feature.hasGeometry():
        return None, None, None
    g = QgsGeometry(feature.geometry())
    if g.isEmpty():
        return None, None, None
    if QgsWkbTypes.isCurvedType(g.wkbType()):
        g = QgsGeometry(g.constGet().segmentize())
    g.transform(transform)
    box = g.boundingBox()
    if not all(map(math.isfinite, (box.xMinimum(), box.yMinimum(), box.xMaximum(), box.yMaximum()))):
        return None, None, None
    if g.type() == Qgis.GeometryType.Polygon:
        mid = g.pointOnSurface()
        if mid.isNull():
            mid = g.centroid()
    elif g.type() == Qgis.GeometryType.Line:
        mid = g.interpolate(g.length() / 2)
        if mid.isNull():
            mid = g.centroid()
    else:
        mid = g.centroid() if not g.isMultipart() else QgsGeometry.fromPointXY(g.asMultiPoint()[0])
    p = mid.asPoint()
    return (json.loads(g.asJson(7)), [round(box.xMinimum(), 6), round(box.yMinimum(), 6), round(box.xMaximum(), 6),
                                      round(box.yMaximum(), 6)], [round(p.x(), 6), round(p.y(), 6)])


def _request(layer):
    return QgsFeatureRequest().setLimit(LIMIT)


def read_features(layer, project):
    alan, reads = fields_of(layer)
    spatial = layer.isSpatial() and layer.crs().isValid()
    transform = QgsCoordinateTransform(layer.crs(), QgsCoordinateReferenceSystem(WGS84), project) if spatial else None
    ctx = expression_context(layer)
    title = QgsExpression(layer.displayExpression() or "")
    title.prepare(ctx)
    registry = QgsApplication.fieldFormatterRegistry()
    formats = {i: (registry.fieldFormatter(s.type()), s.config()) for _, i, s in reads if s is not None}
    caches = {i: f.createCache(layer, i, c) for i, (f, c) in formats.items()}
    unnamed = tr("Kayıt {}")
    records, geoms, fids, lost = [], [], [], 0
    for n, f in enumerate(layer.getFeatures(_request(layer))):
        ctx.setFeature(f)
        name = plain(title.evaluate(ctx)) if title.isValid() else None
        row = {"id": n, "ad": str(name) if name not in (None, "") else unnamed.format(f.id())}
        for key, i, setup in reads:
            value = f.attribute(i)
            if setup is not None and not QgsVariantUtils.isNull(value):
                fmt, config = formats[i]
                value = fmt.representValue(layer, i, config, caches[i], value)
            row[key] = plain(value)
        g = None
        if spatial:
            try:
                g, row["b"], row["c"] = _geometry(f, transform)
            except (QgsCsException, ValueError, IndexError):
                row["b"] = row["c"] = None
                lost += 1
        records.append(row)
        geoms.append(g)
        fids.append(f.id())
        if n % STEP == STEP - 1:
            yield
    total = max(layer.featureCount(), len(records))
    return {"kayit": records, "g": geoms, "fids": fids, "toplam": total, "kayip": lost}


def _effective(renderer):
    seen = 0
    while renderer is not None and renderer.embeddedRenderer() is not None and seen < 4:
        renderer = renderer.embeddedRenderer()
        seen += 1
    return renderer, seen > 0


def read_style(layer, styled, project, fids):
    geometry = styled.geometryType()
    original = styled.renderer()
    kind = original.type() if original is not None else ""
    renderer, wrapped = _effective(original)
    renderer = renderer.clone() if renderer is not None else None
    notes = [kind] if wrapped else []
    items = []
    if renderer is not None and kind != "nullSymbol":
        items = [it for it in renderer.legendSymbolItems() if it.symbol() is not None]
        items = [it for it in items if not it.isCheckable() or renderer.legendSymbolItemChecked(it.ruleKey())]
    single = None
    if not items and kind != "nullSymbol" and renderer is not None:
        if not renderer.legendSymbolItems():
            single = QgsSymbol.defaultSymbol(geometry)
            notes.append(kind)
    metric = 1.0
    if project.crs().isValid() and project.crs().isGeographic():
        metric = 111320.0
    classes, rules, index = [], [], {}
    symbols_in = [("", styled.name(), single)] if single is not None else [
        (it.ruleKey(), it.label() or styled.name(), it.symbol().clone()) for it in items]
    for i, (key, label, symbol) in enumerate(symbols_in):
        parts, note = symbols.pieces(symbol, geometry, metric)
        if note:
            notes.append(note)
        index[key] = i
        rules.append(symbols.dynamic(symbol, geometry))
        one = {"ad": label, "simge": symbols.legend_image(symbol), "parca": parts}
        rule = renderer.rootRule().findRuleByKey(key) if isinstance(renderer, QgsRuleBasedRenderer) else None
        if rule is not None and rule.dependsOnScale():
            one["olcek"] = [rule.minimumScale(), rule.maximumScale()]
        classes.append(one)
    ctx = QgsRenderContext()
    ctx.setScaleFactor(symbols.PX["MM"])
    ctx.setRendererScale(0)
    expr = expression_context(layer)
    ctx.setExpressionContext(expr)
    labels = LabelReader(styled, expr)
    where = {fid: n for n, fid in enumerate(fids)}
    n = len(fids)
    found, sizes, colors, texts, which = [None] * n, [None] * n, [None] * n, [None] * n, [None] * n
    many = False
    if items:
        renderer.startRender(ctx, layer.fields())
    try:
        for step, f in enumerate(layer.getFeatures(_request(layer))):
            at = where.get(f.id())
            if at is None:
                continue
            expr = ctx.expressionContext()
            expr.setFeature(f)
            if single is not None:
                hits = [0]
            else:
                hits = sorted(index[k] for k in renderer.legendKeysForFeature(f, ctx) if k in index) if items else []
            if hits:
                many = many or len(hits) > 1
                found[at] = hits
                rule = rules[hits[0]]
                if rule:
                    v = symbols.evaluate(rule, expr)
                    sizes[at], colors[at] = v.get("boy"), v.get("renk")
            if labels.rules and (hits or kind == "nullSymbol"):
                t = labels.text(expr)
                if t:
                    which[at], texts[at] = t
            if step % STEP == STEP - 1:
                yield
    finally:
        if items:
            renderer.stopRender(ctx)
    out = {"siniflar": classes, "sinif": [h if many else h[0] if h else None for h in found], "coklu": many,
           "etiketler": labels.configs(), "opaklik": round(styled.opacity(), 3), "not": sorted(set(filter(None, notes)))}
    if any(v is not None for v in sizes):
        out["boy"] = sizes
    if any(v is not None for v in colors):
        out["renk"] = colors
    if labels.rules:
        out["etiket"], out["etiketNo"] = texts, which
    return out

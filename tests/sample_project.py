import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(ROOT), "qgis-turkey-population"))

from osgeo import gdal, osr
from qgis.core import (Qgis, QgsCategorizedSymbolRenderer, QgsCoordinateReferenceSystem, QgsEditorWidgetSetup, QgsFeature,
                       QgsFillSymbol, QgsGeometry, QgsGraduatedSymbolRenderer, QgsLineSymbol, QgsMapThemeCollection,
                       QgsMarkerSymbol, QgsPalLayerSettings, QgsPointXY, QgsProject, QgsProperty, QgsRasterLayer,
                       QgsRectangle, QgsReferencedRectangle, QgsRendererCategory, QgsRendererRange,
                       QgsRuleBasedRenderer, QgsSymbolLayer, QgsTextBufferSettings, QgsTextFormat, QgsVectorFileWriter,
                       QgsVectorLayer, QgsVectorLayerSimpleLabeling)
from qgis.PyQt.QtGui import QColor, QFont


def fill(color, line="#ffffff", width=0.2):
    return QgsFillSymbol.createSimple({"color": color, "outline_color": line, "outline_width": str(width)})


def graduated(field, stops, colors, suffix=""):
    ranges = []
    for a, b, c in zip(stops, stops[1:], colors):
        name = f"{a:,.0f} - {b:,.0f}".replace(",", ".") + suffix
        ranges.append(QgsRendererRange(a, b, fill(c), name))
    return QgsGraduatedSymbolRenderer(field, ranges)


def label(layer, field, expression=False, color="#1a2230", size=8):
    s = QgsPalLayerSettings()
    s.fieldName, s.isExpression = field, expression
    f = QgsTextFormat()
    f.setFont(QFont("Segoe UI"))
    f.setSize(size)
    f.setColor(QColor(color))
    b = QgsTextBufferSettings()
    b.setEnabled(True)
    b.setSize(0.7)
    b.setColor(QColor("#ffffff"))
    f.setBuffer(b)
    s.setFormat(f)
    layer.setLabeling(QgsVectorLayerSimpleLabeling(s))
    layer.setLabelsEnabled(True)


def to_file(layer, gpkg, name):
    o = QgsVectorFileWriter.SaveVectorOptions()
    o.driverName, o.layerName = "GPKG", name
    if os.path.exists(gpkg):
        o.actionOnExistingFile = QgsVectorFileWriter.ActionOnExistingFile.CreateOrOverwriteLayer
    err = QgsVectorFileWriter.writeAsVectorFormatV3(layer, gpkg, QgsProject.instance().transformContext(), o)
    assert err[0] == QgsVectorFileWriter.WriterError.NoError, err
    out = QgsVectorLayer(f"{gpkg}|layername={name}", layer.name(), "ogr")
    assert out.isValid()
    return out


def regions(data, shapes, units, province, district, name):
    from georehber_turkey_population.regions import build_layer
    from georehber_turkey_population.service import build_new_layer, columns_for, match_layer
    years = sorted(data.years())
    layer = build_layer(data, shapes, units)
    m = match_layer(layer, data, years[-1], province, district, with_area=True, compare=years[-2])
    return build_new_layer(layer, columns_for(m, years[-1], True, True), name)


def build(folder, lines=False):
    from georehber_turkey_population.boundaries import Boundaries
    from georehber_turkey_population.core.population import PopulationData
    from georehber_turkey_population.plugin import DATA_PATH, SHAPES_PATH

    project = QgsProject.instance()
    project.clear()
    project.setCrs(QgsCoordinateReferenceSystem("EPSG:3857"))
    data, shapes = PopulationData.from_file(DATA_PATH), Boundaries.from_file(SHAPES_PATH)
    gpkg = os.path.join(folder, "ornek.gpkg")
    all_units = [(p.name, "") for p in data.provinces.values()]
    izmir = data.find_province("İzmir")
    il = to_file(regions(data, shapes, all_units, "il", None, "İller"), gpkg, "iller")
    ilce = to_file(regions(data, shapes, [(izmir.name, d.name) for d in izmir.districts.values()], "il", "ilce",
                           "İzmir ilçeleri"), gpkg, "izmir")
    names = [f.name() for f in il.fields()]
    pop = next(n for n in names if n.startswith("nufus"))
    dens = next(n for n in names if n.startswith("yog"))
    il.setDisplayExpression('"il"')
    ilce.setDisplayExpression('"ilce"')
    for x in (il, ilce):
        x.setFieldAlias(x.fields().indexOf(pop), "Nüfus")
        x.setFieldAlias(x.fields().indexOf(dens), "Kişi/km²")
        x.setEditorWidgetSetup(x.fields().indexOf("fid"), QgsEditorWidgetSetup("Hidden", {}))
    il.setRenderer(graduated(pop, [0, 250000, 500000, 1000000, 3000000, 20000000],
                             ["#dbe7f5", "#aecbea", "#74a5d8", "#3a78bb", "#12488a"]))
    label(il, "il")
    ilce.setRenderer(graduated(dens, [0, 75, 200, 1000, 5000, 60000],
                               ["#ece3f1", "#cdb4dc", "#a67fc0", "#7c4d9d", "#502674"]))
    label(ilce, "ilce")

    mem = QgsVectorLayer("Point?crs=EPSG:3857&field=ad:string&field=nufus:integer&field=tur:string&field=tarih:date",
                         "Merkezler", "memory")
    line = QgsVectorLayer("LineString?crs=EPSG:4326&field=ad:string&field=sinif:integer", "Hatlar", "memory")
    rows, geo = [], []
    centers = {}
    for f in il.getFeatures():
        p = f.geometry().pointOnSurface().asPoint()
        centers[f["il"]] = p
        n = QgsFeature(mem.fields())
        n.setAttributes([f["il"], f[pop], "büyük" if f[pop] > 2000000 else "orta" if f[pop] > 700000 else "küçük",
                         "2025-12-31"])
        n.setGeometry(QgsGeometry.fromPointXY(QgsPointXY(p.x() * 111319.49079, math.log(
            math.tan(math.pi / 4 + math.radians(p.y()) / 2)) * 6378137)))
        rows.append(n)
    mem.dataProvider().addFeatures(rows)
    for i, (a, b) in enumerate([("İstanbul", "Ankara"), ("Ankara", "Sivas"), ("İzmir", "Ankara"), ("Ankara", "Konya"),
                                ("Konya", "Adana")]):
        n = QgsFeature(line.fields())
        n.setAttributes([f"{a} - {b}", 1 + i % 2])
        n.setGeometry(QgsGeometry.fromPolylineXY([centers[a], centers[b]]))
        geo.append(n)
    line.dataProvider().addFeatures(geo)
    mem, line = to_file(mem, gpkg, "merkez"), to_file(line, gpkg, "hat")
    for x in (mem, line):
        x.setDisplayExpression('"ad"')
        x.setEditorWidgetSetup(x.fields().indexOf("fid"), QgsEditorWidgetSetup("Hidden", {}))

    bubble = QgsMarkerSymbol.createSimple({"name": "circle", "color": "196,80,27,170", "outline_color": "#ffffff",
                                           "size": "4"})
    bubble.setDataDefinedSize(QgsProperty.fromExpression('sqrt("nufus") / 260'))
    from qgis.core import QgsSingleSymbolRenderer
    mem.setRenderer(QgsSingleSymbolRenderer(bubble))
    il_style = il.renderer().clone()

    dem = os.path.join(folder, "yukseklik.tif")
    ds = gdal.GetDriverByName("GTiff").Create(dem, 220, 90, 1, gdal.GDT_Float32)
    ds.SetGeoTransform([26, 19 / 220, 0, 42, 0, -6 / 90])
    sr = osr.SpatialReference()
    sr.ImportFromEPSG(4326)
    ds.SetProjection(sr.ExportToWkt())
    import numpy as np
    yy, xx = np.mgrid[0:90, 0:220]
    ds.GetRasterBand(1).WriteArray((np.sin(xx / 14) * np.cos(yy / 9) * 900 + xx * 9).astype("float32"))
    ds = None
    raster = QgsRasterLayer(dem, "Yükseklik")
    osm = QgsRasterLayer("type=xyz&url=https://tile.openstreetmap.org/%7Bz%7D/%7Bx%7D/%7By%7D.png&zmax=19&zmin=0",
                         "OpenStreetMap", "wms")
    shown = (il, ilce, line, mem, raster, osm) if lines else (il, ilce, mem, raster, osm)
    for x in (osm, raster, il, ilce, line, mem) if lines else (osm, raster, il, ilce, mem):
        project.addMapLayer(x)
    root, themes = project.layerTreeRoot(), project.mapThemeCollection()

    def theme(name, layers):
        for x in shown:
            root.findLayer(x.id()).setItemVisibilityChecked(x in layers)
        for x in layers:
            x.styleManager().renameStyle(x.styleManager().currentStyle(), x.styleManager().currentStyle())
        themes.insert(name, QgsMapThemeCollection.createThemeFromCurrentState(root, model))

    from qgis.core import QgsLayerTreeModel
    model = QgsLayerTreeModel(root)
    theme("Türkiye nüfusu", [il])
    theme("İzmir ilçeleri", [ilce, osm])
    il.styleManager().addStyleFromLayer("düz")
    il.styleManager().setCurrentStyle("düz")
    il.setRenderer(QgsSingleSymbolRenderer(fill("#eceff3", "#b9c2ce", 0.26)))
    il.setLabelsEnabled(False)
    rules = QgsRuleBasedRenderer(QgsLineSymbol.createSimple({"color": "#444444"}))
    r0 = rules.rootRule()
    r0.children()[0].setFilterExpression('"sinif" = 1')
    r0.children()[0].setLabel("Ana hat")
    r0.children()[0].setSymbol(QgsLineSymbol.createSimple({"color": "#1d7566", "width": "0.9"}))
    extra = r0.children()[0].clone()
    extra.setFilterExpression('"sinif" = 2')
    extra.setLabel("İkincil hat")
    extra.setSymbol(QgsLineSymbol.createSimple({"color": "#1d7566", "width": "0.5", "line_style": "dash"}))
    r0.appendChild(extra)
    line.setRenderer(rules)
    theme("Nüfus daireleri", [il, line, mem] if lines else [il, mem])
    mem.styleManager().addStyleFromLayer("tür")
    mem.styleManager().setCurrentStyle("tür")
    mem.setRenderer(QgsCategorizedSymbolRenderer("tur", [
        QgsRendererCategory("büyük", QgsMarkerSymbol.createSimple({"name": "star", "color": "#b3261e", "size": "5"}),
                            "2 milyon üstü"),
        QgsRendererCategory("orta", QgsMarkerSymbol.createSimple({"name": "square", "color": "#c98a1b", "size": "3.4"}),
                            "700 bin - 2 milyon"),
        QgsRendererCategory("küçük", QgsMarkerSymbol.createSimple({"name": "circle", "color": "#5a6678", "size": "2"}),
                            "700 bin altı", False)]))
    label(mem, "ad", size=9)
    theme("Yükseklik ve merkezler", [raster, mem])
    il.styleManager().setCurrentStyle("varsayılan" if "varsayılan" in il.styleManager().styles() else il.styleManager().styles()[0])
    project.setTitle("Türkiye nüfusu 2025")
    path = os.path.join(folder, "ornek.qgz")
    assert project.write(path)
    return path


if __name__ == "__main__":
    from qgis.core import QgsApplication
    os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
    app = QgsApplication([], True)
    app.initQgis()
    print(build(sys.argv[1]))
    sys.stdout.flush()
    os._exit(0)

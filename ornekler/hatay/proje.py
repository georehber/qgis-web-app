import json
import os
import sys

from qgis.core import (QgsCategorizedSymbolRenderer, QgsCoordinateReferenceSystem, QgsFeature, QgsField, QgsFields,
                       QgsGeometry, QgsLayerTreeModel, QgsLineSymbol, QgsMapThemeCollection, QgsMarkerSymbol, QgsPointXY,
                       QgsProject, QgsRendererCategory, QgsSimpleLineSymbolLayer, QgsVectorLayer)
from qgis.PyQt.QtCore import QMetaType

import sample_project

DURUM = {"acik": "Ziyarete açık", "onarim": "Onarımda", "yikik": "Yıkık", "bilgi": "Gitmeden önce sorun"}
TEMA = {"Kültürel Miras": "#b4471f", "İnanç Turizmi": "#5b3f8c", "Doğa ve Gezi": "#1f7a4d"}
VERI = os.environ.get("HATAY_VERI", "")


def table(kind, name, fields):
    layer = QgsVectorLayer(f"{kind}?crs=EPSG:4326", name, "memory")
    out = QgsFields()
    for key, sort in fields:
        out.append(QgsField(key, sort))
    layer.dataProvider().addAttributes(out)
    layer.updateFields()
    return layer


def fill(layer, rows):
    ready = []
    for values, geometry in rows:
        f = QgsFeature(layer.fields())
        f.setAttributes(values)
        f.setGeometry(geometry)
        ready.append(f)
    assert layer.dataProvider().addFeatures(ready)[0]


def build(folder):
    with open(os.path.join(VERI, "rehber.json"), encoding="utf-8") as f:
        guide = json.load(f)
    with open(os.path.join(VERI, "turizm.geojson"), encoding="utf-8") as f:
        points = json.load(f)["features"]
    project = QgsProject.instance()
    project.clear()
    project.setCrs(QgsCoordinateReferenceSystem("EPSG:4326"))
    text, number, real = QMetaType.Type.QString, QMetaType.Type.Int, QMetaType.Type.Double
    places = table("Point", "Gezi noktaları", [("ad", text), ("tema", text), ("ilce", text), ("ozet", text), ("anlatim", text),
                                       ("durum", text), ("durum_notu", text), ("foto", text), ("foto_notu", text)])
    rows = []
    for p in points:
        a = p["properties"]
        g = guide["yerler"].get(str(a["id"]), {})
        photo, state = g.get("foto"), g.get("durum") or {}
        credit = photo and ", ".join(str(x) for x in ("Fotoğraf: " + photo["sahip"], photo["lisans"], photo.get("yil"),
                                                       photo.get("not")) if x)
        rows.append(([a["ad"], a["tema"], a["ilce"], g.get("ozet"), g.get("metin"), DURUM.get(state.get("tur")),
                      state.get("metin"), photo and photo["url"].replace("{w}", "960"), credit],
                     QgsGeometry.fromPointXY(QgsPointXY(*p["geometry"]["coordinates"]))))
    fill(places, rows)
    routes = table("LineString", "Rotalar", [("ad", text), ("ozet", text), ("ulasim", text), ("km", real), ("dakika", number),
                                     ("durak", number), ("ipucu", text)])
    fill(routes, [([r["ad"], r["ozet"], "Yürüyerek" if r["ulasim"] == "yaya" else "Arabayla", r["km"], r["dk"],
                    len(r["duraklar"]), r["ipucu"]],
                   QgsGeometry.fromPolylineXY([QgsPointXY(*c) for c in r["cizgi"]])) for r in guide["rotalar"]])
    gpkg = os.path.join(folder, "hatay.gpkg")
    places, routes = sample_project.to_file(places, gpkg, "yerler"), sample_project.to_file(routes, gpkg, "rotalar")
    for layer, names in ((places, ["Ad", "Tür", "İlçe", "Özet", "Anlatım", "Durum", "Durum notu", "Fotoğraf", "Fotoğraf notu"]),
                         (routes, ["Rota", "Özet", "Ulaşım", "Uzunluk (km)", "Süre (dakika)", "Durak sayısı", "İpucu"])):
        layer.setDisplayExpression('"ad"')
        shown = [i for i, f in enumerate(layer.fields()) if f.name() != "fid"]
        for i, name in zip(shown, names):
            layer.setFieldAlias(i, name)
        from qgis.core import QgsEditorWidgetSetup
        layer.setEditorWidgetSetup(layer.fields().indexOf("fid"), QgsEditorWidgetSetup("Hidden", {}))
    places.setRenderer(QgsCategorizedSymbolRenderer("tema", [QgsRendererCategory(k, QgsMarkerSymbol.createSimple(
        {"name": "circle", "color": c, "outline_color": "#ffffff", "outline_width": "0.7", "size": "4.6"}), k)
        for k, c in TEMA.items()]))

    def road(color, width):
        s = QgsLineSymbol.createSimple({"color": "#ffffff", "width": str(width + 1), "capstyle": "round", "joinstyle": "round"})
        s.appendSymbolLayer(QgsSimpleLineSymbolLayer.create({"line_color": color, "line_width": str(width),
                                                             "capstyle": "round", "joinstyle": "round"}))
        return s
    routes.setRenderer(QgsCategorizedSymbolRenderer("ulasim", [
        QgsRendererCategory("Yürüyerek", road("#d9822b", 1.1), "Yürüyerek"),
        QgsRendererCategory("Arabayla", road("#0f6e84", 1.1), "Arabayla")]))
    project.addMapLayers([places, routes], False)
    root = project.layerTreeRoot()
    root.addLayer(places)
    root.addLayer(routes)
    model = QgsLayerTreeModel(root)
    for name, shown in (("Gezi haritası", (places, routes)), ("Gezilecek yerler", (places,)), ("Yürüyüş ve araba rotaları", (routes,))):
        for x in (places, routes):
            root.findLayer(x.id()).setItemVisibilityChecked(x in shown)
        project.mapThemeCollection().insert(name, QgsMapThemeCollection.createThemeFromCurrentState(root, model))
    root.findLayer(places.id()).setItemVisibilityChecked(True)
    project.setTitle("Hatay Gezi Rehberi")
    path = os.path.join(folder, "hatay.qgz")
    assert project.write(path)
    return path

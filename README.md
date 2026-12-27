# GeoRehber Web Uygulaması (GeoRehber Web App)

QGIS projesindeki haritalardan sürükle bırak ile web sitesi ve web uygulaması hazırlayan eklenti.

![Gezi sitesi](docs/site.jpg)

Eklentideki "Gezi sitesi" şablonu bu siteyi açar. Yazıları değişir, widget'ları başka katmanlara bağlanır.

Örnek site: [Hatay Gezi Rehberi](https://georehber.github.io/hatay-gezi-rehberi/). QGIS projesinden bu eklentiyle hazırlandı.

## Özellikler

- Kayıtlı harita temaları, vektör katmanların renkleri, simgeleri, etiketleri ve öznitelikleri okunur. Raster katmanlar resim olarak, XYZ altlıklar olduğu gibi gelir.
- 33 widget: harita, lejant, katman listesi, arama, filtre, grafik, tablo, liste, gösterge, metin, görsel slaytı, gömülü sayfa, yol tarifi ve diğerleri.
- Birden çok sayfa, menü, ortak üst ve alt bölüm.
- Bilgisayar, tablet ve telefon için ayrı yerleşim.
- Pop-up on iki hazır tasarımdan seçilir. Pop-up ve widget'lar istenirse kodla da düzenlenir.
- On üç şablon.
- Kendi widget'ların saklanır, bütün projelerde kullanılır, dosya ya da kod olarak paylaşılır.
- Yayınla düğmesi sayfayı kullanıcının kendi GitHub hesabında, GitHub Pages ile açar. Hesap bağlanmazsa aynı sayfa ZIP olarak indirilir.
- Uygulama `.geoapp` dosyası olarak seçilen klasöre kaydedilir.
- Düzenleme ekranı Türkçe ve İngilizcedir. Dil ana ekrandan seçilir, yayınlanan sayfanın düğmeleri de o dilde olur.

QGIS projesi değiştirilmez. Düzenleme ekranı yalnızca bu bilgisayardan açılır, veriler GeoRehber'e gönderilmez. Altlık haritalar ve yol verisi OpenFreeMap'ten gelir, internet ister.

![Harita sayfası](docs/harita.jpg)

![Düzenleme ekranı](docs/duzenleme.jpg)

## Kurulum

- QGIS içinden: Eklentiler > Eklentileri Yönet ve Kur > "GeoRehber" araması.
- ZIP ile: [Releases](https://github.com/georehber/qgis-web-app/releases) sayfasındaki ZIP dosyası, Eklentiler > Eklentileri Yönet ve Kur > ZIP'ten Kur.

Gereksinim: QGIS 3.34 veya üstü, QGIS 4.x. Ek Python paketi gerekmez.

## Kullanım

1. QGIS'te Katmanlar panelindeki göz simgesinden harita temaları kaydedilir.
2. GeoRehber > Web uygulaması hazırla. Düzenleme ekranı tarayıcıda açılır.
3. Şablon seçilir, widget'lar sürüklenir, uygulama kaydedilir.
4. Yayınla düğmesine basılır. İlk seferde GitHub anahtarı istenir, anahtar QGIS'in şifreli deposunda durur.

Düzenleme ekranı QGIS açık kaldığı sürece çalışır. Yayınlanan sayfa QGIS istemez.

## Sınırlar

- Bir katmandan en çok 20.000 kayıt okunur, fazlası varsa ekranda yazar.

## Geliştirme

```
sh tests/js_check.sh
python-qgis.bat tests\qgis_reader.py
python scripts/build_zip.py
```

`tests/sample_project.py` örnek veriyi yan klasördeki `qgis-turkey-population` deposundan okur.

## Lisans

GPL-2.0-or-later. Bkz. [LICENSE](LICENSE).

- MapLibre GL JS kendi lisansıyla `vendor/maplibre` klasöründedir.
- Gezi sitesi örneğindeki rotalar OpenStreetMap verisinden üretilmiştir, © OpenStreetMap katkıcıları, ODbL.
- Örnekteki fotoğraflar pakette yoktur, Wikimedia Commons'tan açılır. Sahipleri ve lisansları sitenin "Fotoğraf sahipleri" bölümünde yazar. Bu sayfadaki görsellerde: Harbiye Şelaleleri, Ahmet KAYNARPUNAR, CC BY-SA 3.0; St. Pierre Kilisesi, Carole Raddato, CC BY-SA 2.0.

## English

Example site built with the plugin: [Hatay travel guide](https://georehber.github.io/hatay-gezi-rehberi/) (in Turkish).

QGIS plugin that builds multi-page web sites and map apps from the map themes of a QGIS project by dragging widgets: maps, charts, tables, lists, filters, directions, embeds and more. Separate layouts for desktop, tablet and phone, ready templates, visual or code editing of pop-ups. Apps are published to GitHub Pages with the user's own account or saved as a ZIP. The editor opens in the browser in English or Turkish; the language is chosen on the home screen and also applies to the published page. The sample travel site is in Turkish. QGIS 3.34+ and 4.x, no extra dependencies.

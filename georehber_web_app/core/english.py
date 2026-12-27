import re

STRINGS = {
    "Web uygulaması hazırla": "Build a web app",
    "Düzenleme ekranı tarayıcıda açıldı.": "The editor is open in the browser.",
    "Düzenleme ekranı açılamadı: {}": "The editor could not be opened: {}",
    "Tarayıcı açılamadı. Adres panoya kopyalandı.": "The browser could not be opened. The address was copied to the clipboard.",
    "Şu anki görünüm": "Current view",
    "Adsız proje": "Untitled project",
    "Evet": "Yes",
    "Hayır": "No",
    "Kayıt {}": "Record {}",
    "QGIS projesinin yanı": "Next to the QGIS project",
    "Son kullanılan": "Last used",
    "Masaüstü": "Desktop",
    "Belgeler": "Documents",
    "Dosya çok büyük": "The file is too large",
    "Erişim yok": "No access",
    "Oturum anahtarı geçersiz": "The session key is not valid",
    "Projede bulunamadı": "Not found in the project",
    "QGIS kapanıyor": "QGIS is closing",
    "Klasöre yazma izni yok ya da dosya başka programda açık":
        "No permission to write to the folder, or the file is open in another program",
    "Bulunamadı": "Not found",
    "GitHub'a ulaşılamadı. İnternet bağlantısını denetle.": "GitHub could not be reached. Check the internet connection.",
    "GitHub anahtarı geçersiz ya da süresi dolmuş. Hesabı yeniden bağla.":
        "The GitHub key is not valid or has expired. Connect the account again.",
    "GitHub çok sık istek yapıldığını bildirdi. Birkaç dakika sonra yeniden dene.":
        "GitHub reported too many requests. Try again in a few minutes.",
    "GitHub anahtarının izni yetmiyor. Contents, Pages ve Administration izinleri yazma olmalı.":
        "The GitHub key does not have enough permissions. Contents, Pages and Administration must be set to write.",
    "GitHub şu anda yanıt vermiyor. Biraz sonra yeniden dene.": "GitHub is not responding right now. Try again shortly.",
    "GitHub isteği kabul etmedi ({}): {}": "GitHub did not accept the request ({}): {}",
    "Depoda çok fazla dosya var.": "The repository has too many files.",
    "{} çok büyük ({} MB). Katmanın ayrıntısını azalt.": "{} is too large ({} MB). Reduce the detail of the layer.",
    "Depo bu sırada başka yerden değişti. Yeniden dene.": "The repository changed somewhere else meanwhile. Try again.",
    "Uygulama kimliği geçersiz.": "The app id is not valid.",
    "Depo adında yalnızca İngilizce harf, rakam, nokta ve tire olabilir.":
        "The repository name can only contain English letters, digits, dots and hyphens.",
    "Yayın dosyaları okunamadı.": "The files to publish could not be read.",
    "Site 900 MB'tan büyük. Katmanların ayrıntısını azalt.": "The site is larger than 900 MB. Reduce the detail of the layers.",
    "Eklentinin kayıt klasörü bulunamadı.": "The storage folder of the plugin was not found.",
    "Önce GitHub hesabını bağla.": "Connect a GitHub account first.",
    "GitHub'a gönderim sürüyor, bitmesini bekle.": "Files are being sent to GitHub, wait until it finishes.",
    "Bu bir GitHub anahtarına benzemiyor. Anahtar github_pat_ ya da ghp_ ile başlar.":
        "This does not look like a GitHub key. The key starts with github_pat_ or ghp_.",
    "{} adlı depo bu hesaba ait değil.": "The repository {} does not belong to this account.",
    "{} adlı depoda başka dosyalar var. Üzerine yazmamak için durduruldu, başka bir ad seç.":
        "The repository {} contains other files. Stopped so they are not overwritten, choose another name.",
    "{} adlı depo başka bir uygulamaya ait. Başka bir ad seç.": "The repository {} belongs to another app. Choose another name.",
    "{} adlı depo gizli. GitHub'da görünürlüğünü değiştir ya da başka bir ad seç.":
        "The repository {} is private. Change its visibility on GitHub or choose another name.",
    "{} adlı depo herkese açık. GitHub'da görünürlüğünü değiştir ya da başka bir ad seç.":
        "The repository {} is public. Change its visibility on GitHub or choose another name.",
    "Dosyalar gitti ama GitHub Pages sayfayı açamadı. {}": "The files were sent but GitHub Pages could not open the page. {}",
    "Bu uygulama bu bilgisayardan yayınlanmamış.": "This app was not published from this computer.",
    "Uygulama {} hesabında yayında. O hesabı bağla.": "The app is published on the account {}. Connect that account.",
    "{} adlı depo bu uygulamaya ait görünmüyor, değiştirilmedi.":
        "The repository {} does not seem to belong to this app, it was not changed.",
    "Widget okunamadı.": "The widget could not be read.",
    "GitHub yedeği kapalı.": "The GitHub backup is off.",
    "Depo açılıyor": "Creating the repository",
    "GitHub'a bağlanılıyor": "Connecting to GitHub",
    "Dosyalar gönderiliyor ({}/{})": "Sending files ({}/{})",
    "GitHub Pages açılıyor": "Turning on GitHub Pages",
    "Sayfanın açılması bekleniyor": "Waiting for the page to open",
    "Widget'lar yedekleniyor": "Backing up widgets",
    "QGIS web uygulaması": "QGIS web app",
    "Paylaşılan harita widget'ları": "Shared map widgets",
    "Kendi widget'larımın yedeği": "Backup of my widgets",
}
PATTERNS = [(re.compile("(.*)".join(re.escape(p) for p in k.split("{}")), re.S), v)
            for k, v in STRINGS.items() if "{}" in k]


def english(text):
    if text in STRINGS:
        return STRINGS[text]
    for pattern, answer in PATTERNS:
        m = pattern.fullmatch(text)
        if m:
            return answer.format(*m.groups())
    return text


def translate_page(source, words):
    for old, new in words["parca"].items():
        source = source.replace(old, new)
    for old, new in words["yazi"].items():
        source = source.replace(f'"{old}"', f'"{new}"')
    return source

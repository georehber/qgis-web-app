async function hatayKur(){
  const yr=Object.keys(KATMAN).find(k=>KATMAN[k].ad==="Gezi noktaları"),rt=Object.keys(KATMAN).find(k=>KATMAN[k].ad==="Rotalar"),m=Object.keys(HARITA).find(k=>HARITA[k].ad==="Gezi haritası");
  KATMAN[yr].kayit;while(KATMAN[yr].is)await KATMAN[yr].is;const K=KATMAN[yr]._k,bul=ad=>K.find(r=>r.ad===ad),foto=ad=>({adres:bul(ad).foto,yazi:`${ad}. ${bul(ad).foto_notu}`});
  const a=yeniApp("Hatay Gezi Rehberi");a.aciklama="Hatay'da gezilecek 55 yer ve 19 rota, tek haritada.";
  geziSitesi(a,m,{
    baslik:"Hatay'ı adım adım gez",giris:"Kayaya oyulmuş kiliseler, Roma tünelleri, şelaleler ve sakin koylar. 55 yer ve 19 rota tek haritada.",
    fotolar:["Harbiye Şelaleleri","St. Pierre Kilisesi","Titus Tüneli","Bakras Kalesi","Haydarlar Gölü"].map(foto),
    kat:"tema",yer:"ilce",ozet:"ozet",durum:"durum",grup:"ulasim",sutunlar:["ad","ulasim","km","dakika","durak"],
    sayilar:["Gezilecek yer","İlçe","Hazır rota","Toplam yol (km)"],
    tur:"Neyi görmek istersin?",turler:[["Kültürel miras","Antik kentler, kaleler, müzeler ve tarihi çarşı. Haritada 25 yer var.","bina",bul("İssos Harabeleri").foto,"Kültürel Miras"],["İnanç yapıları","Cami, kilise ve manastırlar. Birkaçı aynı sokakta. Haritada 16 yer var.","yildiz",bul("Habib-i Neccar Camii").foto,"İnanç Turizmi"],["Doğa","Şelaleler, göller, kanyon ve plajlar. Haritada 14 yer var.","agac",bul("Musa Ağacı").foto,"Doğa ve Gezi"]],
    galeri:"Fotoğraflarla Hatay",galeriAlt:"Bir fotoğrafa bas, harita o yere gitsin.",haritaBas:"55 yer tek haritada",haritaAlt:"Bir noktaya bas, fotoğrafı ve bilgisi açılsın.",
    soz:"Aynı günde bir Roma tünelinden geçip Akdeniz kıyısında gün batımına yetişebilirsin.",
    gommeBas:"Hangi ilçede kaç yer var?",gommeAlt:"Bir çubuğa basınca harita o ilçeye gider.",
    sorular:[["Depremden sonra nereler açık?","Habib-i Neccar Camii, Antakya Protestan Kilisesi ve Kanuni Sultan Süleyman Camii gibi bazı yapılar onarılıp yeniden açıldı. Her yerin son bilinen durumu haritadaki kartında yazar. Harita sayfasında Filtre'den Durum'a göre de ayırabilirsin. Yine de yola çıkmadan sor."],["Arabasız gezilir mi?","Eski Antakya, Payas ve İskenderun merkez rotaları yürüyerek gezilir. Kıyı, kale ve göl rotaları için araba gerekir."],["Bir günüm var, nereden başlayayım?","Eski Antakya yürüyüşü 2,8 km. Yürüyüşten sonra Samandağ kıyısına inip Titus Tüneli'ni görebilirsin."],["Yol tarifi alabilir miyim?","Harita sayfasında bir yere bas, sonra Yol tarifi sekmesini aç. Yürüyerek ya da arabayla yolu çizilir."]],
    rotaBas:"19 hazır rota",rotaSatir:"{ulasim}, {km|sayi} km, {dakika|sayi} dakika",rotaAlt:"Bir rota seç, yolu ve ipucu açılsın.",grafik1:"En uzun rotalar (km)",grafik2:"Nasıl gezilir?",altlikBas:"Gündüz ve gece",
    planBas:"Gezini planla",planAlt:"Zamanına uyan rotayı bul, yola çıkmadan havaya ve yola bak.",bulBas:"Ne kadar zamanın var?",bulAlt:"Seç, uyan rotalar listede ve haritada kalsın.",bulKosul:[{alan:"dakika",baslik:"Yolda geçen süre (dakika)"},{alan:"ulasim",baslik:"Nasıl gidilecek?"}],sayac:"Baharın ilk gününe kalan süre",tarih:"2027-03-21T00:00",yillik:true,
    kartlar:[["Hava durumu","Hatay'ın ilçe ilçe tahmini Meteoroloji'de.","damla","https://www.mgm.gov.tr/tahmin/il-ve-ilceler.aspx?il=Hatay"],["Yol durumu","Kapalı ve çalışma olan yolları Karayolları'ndan öğren.","araba","https://www.kgm.gov.tr/"],["Yerlerin hikayeleri","Hatay Kent Rehberi'nde her yerin ayrı sayfası var.","sayfa","https://georehber.github.io/hatay-kent-rehberi/"]],
    ipucuBas:"Rota ipuçları",
    ipuclari:[["Eski Antakya","Çarşı ve sokak lezzetleri için aç gel. Yer yer onarım çalışması olduğundan rahat ayakkabı giy."],["Samandağ kıyısı","Titus Tüneli için el feneri al. Gün batımına Çevlik kıyısında yetiş."],["Amanos kaleleri","Tam gün ayır. Bakras Kalesi'nin son bölümü yokuş yukarı yürünür."],["Göller","Yol uzundur, yakıtını ve suyunu önceden al. Kuşlar için dürbün iyi olur."]],
    yerimleri:[["Antakya merkez",36.162,36.203,13],["Samandağ kıyısı",35.965,36.095,11.3],["İskenderun",36.17,36.585,12.3],["Payas ve Dörtyol",36.215,36.79,11.6]].map(([ad,x,y,z])=>({ad,m:[x,y],z,w:800,h:600})),
    kaynaklar:[["Yerler ve rotalar","Yerlerin ve rotaların bilgisi GeoRehber Hatay Kent Rehberi'nden."],["Harita","Altlık harita OpenFreeMap'ten, yollar OpenStreetMap katkıcılarından."],["Bu site nasıl yapıldı?","QGIS projesindeki haritalardan, GeoRehber Web Uygulaması eklentisinin hazır widget'larıyla kuruldu."],["Fotoğraf sahipleri","Fotoğraflar Wikimedia Commons'tan.\n"+K.filter(r=>r.foto).map(r=>`- ${r.ad}: ${r.foto_notu.replace("Fotoğraf: ","")}`).join("\n")]],
    popup:kodYaz([{tur:"gorsel",adres:"{foto}"},{tur:"ust",stil:"simge",baslik:"{ad}",alt:"{tema}, {ilce}"},{tur:"metin",metin:"{anlatim}"},{tur:"eylem",...BLOK.eylem.yeni(yr)},{tur:"alanlar",satir:kisaAlan(yr,["durum","durum_notu","foto_notu"])}]),
    popup2:kodYaz([{tur:"ust",stil:"simge",baslik:"{ad}",alt:"{ulasim}"},{tur:"metin",metin:"{ozet}"},{tur:"alanlar",satir:kisaAlan(rt,["km","dakika","durak"])},{tur:"metin",metin:"İpucu: {ipucu}"}]),
    alt:"**{uygulama}**\nQGIS'te GeoRehber Web Uygulaması eklentisiyle hazırlandı."
  });
  return a;
}

const W={
harita:{ad:"Harita",grup:"Harita",boy:[640,420],ayar:{harita:null},form:HARITA_FORM,ciz:haritaCiz},
katman:{ad:"Katman listesi",grup:"Harita",boy:[270,220],ayar:{},form:KATMAN_FORM,ciz:katmanCiz},
lejant:{ad:"Lejant",grup:"Harita",boy:[220,200],ayar:{},form:LEJANT_FORM,ciz:lejantCiz},
arama:{ad:"Arama",grup:"Harita",boy:[300,44],ayar:{kaynak:null},form:ARAMA_FORM,ciz:aramaCiz},
suzgec:{ad:"Filtre",grup:"Veri",boy:[300,320],ayar:{kaynak:null,kosul:[],birles:"ve"},form:SUZGEC_FORM,ciz:suzgecCiz},
gosterge:{ad:"Gösterge",grup:"Veri",boy:[260,104],ayar:{kaynak:null,islem:"toplam"},form:GOSTERGE_FORM,ciz:gostergeCiz},
grafik:{ad:"Grafik",grup:"Veri",boy:[400,320],ayar:{kaynak:null,adet:10,cizim:"cubuk"},form:GRAFIK_FORM,ciz:grafikCiz},
tablo:{ad:"Tablo",grup:"Veri",boy:[560,280],ayar:{kaynak:null,alanlar:[],araclar:["ara","sutun","csv"]},form:TABLO_FORM,ciz:tabloCiz},
liste:{ad:"Liste",grup:"Veri",boy:[300,420],ayar:{kaynak:null,alt:null,sirala:"ad"},form:LISTE_FORM,ciz:listeCiz},
bilgi:{ad:"Öznitelik bilgisi",grup:"Veri",boy:[300,240],ayar:{kaynak:null,alanlar:[]},form:BILGI_FORM,ciz:bilgiCiz},
metin:{ad:"Metin",grup:"Sayfa",boy:[320,80],ayar:{metin:"Metin yaz",boyut:16,kaynak:null},form:METIN_FORM,ciz:metinCiz},
gorsel:{ad:"Görsel",grup:"Sayfa",boy:[320,220],ayar:{kaynak:null},form:GORSEL_FORM,ciz:gorselCiz},
dugme:{ad:"Düğme",grup:"Sayfa",boy:[160,40],ayar:{yazi:"Düğme",kaynak:null},form:DUGME_FORM,ciz:dugmeCiz},
menu:{ad:"Menü",grup:"Sayfa",boy:[640,48],ayar:{},form:MENU_FORM,ciz:menuCiz},
cubuk:{ad:"Widget çubuğu",grup:"Sayfa",boy:[52,152],ayar:{icerik:["katman","lejant","suzgec"]},form:CUBUK_FORM,ciz:cubukCiz},
ozel:{ad:"Kendi widget'ım",grup:"Kod",boy:[320,200],ayar:{kaynak:null},form:[],kod:src=>OZEL_SABLON.siralama[1](src),ciz:ozelCiz}
};
Object.assign(W,{
yanpanel:{ad:"Yan panel",grup:"Kap",boy:[320,560],ayar:{ogeler:[]},form:YANPANEL_FORM,ciz:yanpanelCiz,kap:kapIci},
sekme:{ad:"Sekmeler",grup:"Kap",boy:[420,360],ayar:{ogeler:[]},form:SEKME_FORM,ciz:sekmeCiz,kap:kapIci},
bolum:{ad:"Açılır bölümler",grup:"Kap",boy:[320,420],ayar:{ogeler:[]},form:BOLUM_FORM,ciz:bolumCiz,kap:kapIci},
gomme:{ad:"Web sayfası göm",grup:"Sayfa",boy:[480,300],ayar:{adres:""},form:GOMME_FORM,ciz:gommeCiz},
kart:{ad:"Bağlantı kartı",grup:"Sayfa",boy:[260,190],ayar:{baslik:"Başlık",metin:"Kısa açıklama",simge:"harita"},form:KART_FORM,ciz:kartCiz},
slayt:{ad:"Görsel slaytı",grup:"Sayfa",boy:[480,300],ayar:{resimler:[]},form:SLAYT_FORM,ciz:slaytCiz},
ayrac:{ad:"Ayraç çizgi",grup:"Sayfa",boy:[400,20],ayar:{},form:AYRAC_FORM,ciz:ayracCiz},
sayac:{ad:"Geri sayım",grup:"Sayfa",boy:[320,110],ayar:{},form:SAYAC_FORM,ciz:sayacCiz},
paylas:{ad:"Paylaş",grup:"Sayfa",boy:[200,48],ayar:{},form:PAYLAS_FORM,ciz:paylasCiz},
yazdir:{ad:"Harita çıktısı",grup:"Harita",boy:[320,48],ayar:{},form:YAZDIR_FORM,ciz:yazdirCiz},
zaman:{ad:"Zaman kaydırıcısı",grup:"Harita",boy:[420,104],ayar:{kaynak:null},form:ZAMAN_FORM,ciz:zamanCiz},
yerimi:{ad:"Yer imleri",grup:"Harita",boy:[260,220],ayar:{},form:YERIMI_FORM,ciz:yerimiCiz},
karsilastir:{ad:"Harita karşılaştırma",grup:"Harita",boy:[640,420],ayar:{},form:KARSILASTIR_FORM,ciz:karsilastirCiz},
koordinat:{ad:"Koordinat ve ölçek",grup:"Harita",boy:[330,36],ayar:{},form:KOORDINAT_FORM,ciz:koordinatCiz},
rota:{ad:"Yol tarifi",grup:"Analiz",boy:[320,460],ayar:{kaynak:null},form:ROTA_FORM,ciz:rotaCiz},
yakinimda:{ad:"Yakınımda ne var",grup:"Analiz",boy:[320,400],ayar:{kaynak:null},form:YAKINIMDA_FORM,ciz:yakinimdaCiz},
puanla:{ad:"En uygun yerler",grup:"Analiz",boy:[320,420],ayar:{kaynak:null},form:PUANLA_FORM,ciz:puanlaCiz}
});
W.cubuk.kap=CUBUKTA;
const YALIN=["metin","harita","gorsel","dugme","menu","ayrac"];
const uzerStil=(e,w)=>{const u=w.gor.uzer||{},S=e.style;for(const k of["yuksel","buyut","cizgi","parlak"])e.classList.toggle("u-"+k,u.efekt===k);for(const[k,v]of[["renk",u.renk],["zemin",u.zemin],["kenar",u.kenar]]){e.classList.toggle("u-"+k,!!v);v?S.setProperty("--u"+k,v):S.removeProperty("--u"+k);}e.classList.toggle("uz1",!!(u.efekt||u.renk||u.zemin||u.kenar));};
for(const k in W)W[k].tur=k;
const OZEL_SABLON={
siralama:["Sıralama",src=>({
  json:'{\n  "ad": "Sıralama",\n  "ayarlar": [\n    { "k": "alan", "t": "alan", "ad": "Sıralanacak alan" },\n    { "k": "adet", "t": "sayi", "ad": "Kayıt sayısı", "v": 5 },\n    { "k": "baslik", "t": "metin", "ad": "Başlık", "v": "Sıralama" }\n  ]\n}',
  html:'<h4 id="baslik"></h4>\n<ol id="liste"></ol>',
  css:'h4 { margin: 0 0 8px; }\nol { margin: 0; padding-left: 22px; }\nli { padding: 3px 0; cursor: pointer; }\nli:hover, li.sec { color: var(--ana); font-weight: 600; }',
  js:'const alan = geo.ayar.alan;\n\ngeo.veri((kayitlar, secili) => {\n  document.querySelector("#baslik").textContent = geo.ayar.baslik;\n  const liste = document.querySelector("#liste");\n  liste.replaceChildren(...kayitlar\n    .sort((a, b) => b[alan] - a[alan])\n    .slice(0, geo.ayar.adet)\n    .map(k => {\n      const satir = document.createElement("li");\n      satir.textContent = `${k.ad}: ${geo.sayi(k[alan])}`;\n      satir.className = secili.includes(k.id) ? "sec" : "";\n      satir.onclick = () => geo.sec(k.id);\n      return satir;\n    }));\n});'})],
kartlar:["Kart galerisi",src=>({
  json:JSON.stringify({ad:"Kart galerisi",ayarlar:[{k:"alan",t:"alan",ad:"Karttaki değer",v:ilkSayi(src)||"ad"},{k:"adet",t:"sayi",ad:"Kart sayısı",v:6},{k:"renk",t:"renk",ad:"Seçili kart rengi",v:""}]},null,2),
  html:'<div id="kartlar"></div>',
  css:'#kartlar { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 8px; }\nbutton { font: inherit; color: inherit; text-align: left; background: none; border: 1px solid var(--cizgi); border-radius: 8px; padding: 10px 12px; cursor: pointer; }\nbutton.sec { border-color: var(--secili, var(--ana)); box-shadow: 0 0 0 1px var(--secili, var(--ana)); }\nb { display: block; font-size: 18px; }',
  js:'if (geo.ayar.renk) document.documentElement.style.setProperty("--secili", geo.ayar.renk);\n\ngeo.veri((kayitlar, secili) => {\n  document.querySelector("#kartlar").replaceChildren(...kayitlar.slice(0, geo.ayar.adet).map(k => {\n    const d = document.createElement("button");\n    const deger = document.createElement("b");\n    deger.textContent = typeof k[geo.ayar.alan] === "number" ? geo.sayi(k[geo.ayar.alan]) : k[geo.ayar.alan];\n    d.append(k.ad, deger);\n    d.className = secili.includes(k.id) ? "sec" : "";\n    d.onclick = () => { geo.sec(k.id); geo.yakinla(k.id); };\n    return d;\n  }));\n});'})],
ozet:["Seçim özeti",src=>({
  json:JSON.stringify({ad:"Seçim özeti",ayarlar:[{k:"alan",t:"alan",ad:"Toplanacak alan",v:ilkSayi(src)||"ad"}]},null,2),
  html:'<p id="yazi"></p>\n<button id="yakin">Seçilenlere yakınlaş</button>',
  css:'p { margin: 0 0 10px; font-size: 16px; }\nbutton { font: inherit; font-weight: 600; color: var(--ana); background: none; border: 1px solid var(--ana); border-radius: 8px; padding: 7px 14px; cursor: pointer; }',
  js:'const alan = geo.alanlar.find(a => a.k === geo.ayar.alan);\nlet secilenler = [];\n\ngeo.veri((kayitlar, secili) => {\n  secilenler = secili;\n  const l = secili.length ? kayitlar.filter(k => secili.includes(k.id)) : kayitlar;\n  const t = l.reduce((a, k) => a + (Number(k[alan.k]) || 0), 0);\n  document.querySelector("#yazi").textContent = `${secili.length ? "Seçilen" : "Toplam"} ${l.length} kayıt, ${alan.ad}: ${geo.sayi(t)}`;\n  document.querySelector("#yakin").hidden = !secili.length;\n});\n\ndocument.querySelector("#yakin").onclick = () => geo.yakinla(secilenler);'})],
bos:["Boş",()=>({json:'{\n  "ad": "Widget",\n  "ayarlar": []\n}',html:"<p>Merhaba</p>",css:"p { margin: 0; }",js:""})]
};
const KOD_ORNEK={
grafik:w=>({json:JSON.stringify({ad:"Grafik",ayarlar:[{k:"baslik",t:"metin",ad:"Başlık",v:w.ayar.baslik||alanlar(w.ayar.kaynak)[w.ayar.alan]?.ad||"Grafik"},{k:"alan",t:"alan",ad:"Değer",v:w.ayar.alan||"ad"},{k:"adet",t:"sayi",ad:"Çubuk sayısı",v:w.ayar.adet||10}]},null,2),html:'<h4 id="baslik"></h4>\n<div id="grafik"></div>',css:".satir { display: grid; grid-template-columns: 100px 1fr auto; gap: 10px; align-items: center; padding: 4px 0; cursor: pointer; }\n.cubuk { height: 14px; background: var(--ana); border-radius: 0 4px 4px 0; }\n.sec { font-weight: 700; }\nh4 { margin: 0 0 8px; }",js:'geo.veri((kayitlar, secili) => {\n  const alan = geo.ayar.alan;\n  const l = kayitlar.filter(k => typeof k[alan] === "number").sort((a, b) => b[alan] - a[alan]).slice(0, geo.ayar.adet);\n  const enb = Math.max(...l.map(k => Math.abs(k[alan])), 1);\n  document.querySelector("#baslik").textContent = geo.ayar.baslik;\n  document.querySelector("#grafik").replaceChildren(...l.map(k => {\n    const satir = document.createElement("div");\n    satir.className = secili.includes(k.id) ? "satir sec" : "satir";\n    const ad = document.createElement("span"), cubuk = document.createElement("div"), deger = document.createElement("span");\n    ad.textContent = k.ad;\n    cubuk.className = "cubuk";\n    cubuk.style.width = Math.abs(k[alan]) / enb * 100 + "%";\n    deger.textContent = geo.sayi(k[alan]);\n    satir.append(ad, cubuk, deger);\n    satir.onclick = () => geo.sec(k.id);\n    return satir;\n  }));\n});'}),
tablo:w=>({json:'{\n  "ad": "Tablo",\n  "ayarlar": []\n}',html:'<table>\n  <thead><tr id="baslik"></tr></thead>\n  <tbody id="govde"></tbody>\n</table>',css:"body { margin: 0; }\ntable { border-collapse: collapse; width: 100%; font-size: 13px; }\nth, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid var(--cizgi); }\nth { position: sticky; top: 0; background: var(--yuzey); }\ntr.sec { font-weight: 700; color: var(--ana); }",js:`const alanlar = ${JSON.stringify(w.ayar.alanlar?.length?w.ayar.alanlar:["ad"])};\nconst hucre = (tur, yazi) => {\n  const e = document.createElement(tur);\n  e.textContent = typeof yazi === "number" ? geo.sayi(yazi) : yazi ?? "";\n  return e;\n};\n\ndocument.querySelector("#baslik").append(...alanlar.map(a => hucre("th", geo.alanlar.find(x => x.k === a)?.ad || a)));\n\ngeo.veri((kayitlar, secili) => {\n  document.querySelector("#govde").replaceChildren(...kayitlar.map(k => {\n    const satir = document.createElement("tr");\n    satir.className = secili.includes(k.id) ? "sec" : "";\n    satir.append(...alanlar.map(a => hucre("td", k[a])));\n    satir.onclick = () => geo.sec(k.id);\n    return satir;\n  }));\n});`}),
bilgi:w=>({json:'{\n  "ad": "Öznitelik bilgisi",\n  "ayarlar": []\n}',html:'<h4 id="ad"></h4>\n<dl id="liste"></dl>',css:"h4 { margin: 0 0 8px; }\ndl { display: grid; grid-template-columns: auto 1fr; gap: 6px 16px; margin: 0; }\ndd { margin: 0; text-align: right; font-weight: 600; }",js:`const alanlar = ${JSON.stringify(w.ayar.alanlar||[])};\n\ngeo.veri((kayitlar, secili) => {\n  const k = kayitlar.find(k => k.id === secili[0]);\n  document.querySelector("#ad").textContent = k ? k.ad : "Bir kayıt seç";\n  document.querySelector("#liste").replaceChildren(...(k ? alanlar : []).flatMap(a => {\n    const dt = document.createElement("dt"), dd = document.createElement("dd");\n    dt.textContent = geo.alanlar.find(x => x.k === a)?.ad || a;\n    dd.textContent = typeof k[a] === "number" ? geo.sayi(k[a]) : k[a] ?? "yok";\n    return [dt, dd];\n  }));\n});`}),
suzgec:w=>{const al=w.ayar.kosul?.[0]?.alan||"ad",s=tip(w.ayar.kaynak,al)==="sayi",json=JSON.stringify({ad:"Filtre",ayarlar:[{k:"baslik",t:"metin",ad:"Başlık",v:w.ayar.etiket||w.ayar.kosul?.[0]?.baslik||alanlar(w.ayar.kaynak)[al]?.ad||al}]},null,2);return s?{json,html:'<h4 id="baslik"></h4>\n<label>En az <input id="enaz" type="number"></label>\n<label>En çok <input id="encok" type="number"></label>\n<button id="temizle">Temizle</button>',css:"h4 { margin: 0 0 10px; }\nlabel { display: block; margin-bottom: 8px; }\ninput { width: 100%; font: inherit; padding: 7px 9px; border: 1px solid var(--cizgi); border-radius: 8px; }\nbutton { font: inherit; color: var(--ana); background: none; border: 0; padding: 4px 0; cursor: pointer; }",js:`const alan = ${JSON.stringify(al)};\nconst enaz = document.querySelector("#enaz");\nconst encok = document.querySelector("#encok");\ndocument.querySelector("#baslik").textContent = geo.ayar.baslik;\n\nfunction uygula() {\n  geo.suz({ [alan]: {\n    enk: enaz.value === "" ? null : Number(enaz.value),\n    enb: encok.value === "" ? null : Number(encok.value)\n  } });\n}\n\nenaz.oninput = uygula;\nencok.oninput = uygula;\ndocument.querySelector("#temizle").onclick = () => {\n  enaz.value = encok.value = "";\n  geo.suz(null);\n};\n\ngeo.veri(kayitlar => {\n  const d = kayitlar.map(k => k[alan]).filter(x => typeof x === "number");\n  if (!d.length) return;\n  enaz.placeholder = geo.sayi(Math.min(...d));\n  encok.placeholder = geo.sayi(Math.max(...d));\n});`}:{json,html:'<h4 id="baslik"></h4>\n<div id="secenek"></div>',css:"h4 { margin: 0 0 10px; }\n#secenek { display: flex; flex-wrap: wrap; gap: 6px; }\nbutton { font: inherit; color: inherit; background: none; border: 1px solid var(--cizgi); border-radius: 99px; padding: 5px 12px; cursor: pointer; }\nbutton.sec { color: var(--ana); border-color: var(--ana); font-weight: 600; }",js:`const alan = ${JSON.stringify(al)};\nlet secilen = [];\ndocument.querySelector("#baslik").textContent = geo.ayar.baslik;\n\ngeo.veri(function ciz(kayitlar) {\n  const degerler = [...new Set(kayitlar.map(k => k[alan]))].sort();\n  document.querySelector("#secenek").replaceChildren(...degerler.map(d => {\n    const b = document.createElement("button");\n    b.textContent = d ?? "Boş";\n    b.className = secilen.includes(d) ? "sec" : "";\n    b.onclick = () => {\n      secilen = secilen.includes(d) ? secilen.filter(x => x !== d) : [...secilen, d];\n      geo.suz(secilen.length ? { [alan]: { sec: secilen } } : null);\n      ciz(kayitlar);\n    };\n    return b;\n  }));\n});`};},
gosterge:w=>({json:JSON.stringify({ad:"Gösterge",ayarlar:[{k:"etiket",t:"metin",ad:"Başlık",v:w.ayar.etiket||"Toplam"},{k:"birim",t:"metin",ad:"Birim",v:w.ayar.birim||""}]},null,2),html:'<span id="etiket"></span>\n<strong><b id="deger"></b> <em id="birim"></em></strong>',css:"span { display: block; opacity: .72; font-size: 13px; }\nstrong { font-size: 26px; }\nem { font-size: 13px; font-style: normal; font-weight: 400; opacity: .72; }",js:`geo.veri(kayitlar => {\n  const degerler = kayitlar.map(k => k.${w.ayar.alan||"id"}).filter(d => typeof d === "number");\n  const sonuc = ${{toplam:"degerler.reduce((a, b) => a + b, 0)",ortalama:"degerler.reduce((a, b) => a + b, 0) / degerler.length",farkli:`new Set(kayitlar.map(k => k.${w.ayar.alan||"id"})).size`,sapma:"Math.sqrt(degerler.reduce((t, d) => t + (d - degerler.reduce((a, b) => a + b, 0) / degerler.length) ** 2, 0) / (degerler.length - 1))",enb:"Math.max(...degerler)",enk:"Math.min(...degerler)",adet:"kayitlar.length",ortanca:"(degerler.sort((a, b) => a - b)[Math.floor((degerler.length - 1) / 2)] + degerler[Math.floor(degerler.length / 2)]) / 2"}[w.ayar.islem||"toplam"]};\n  document.querySelector("#etiket").textContent = geo.ayar.etiket;\n  document.querySelector("#deger").textContent = Number.isFinite(sonuc) ? geo.sayi(sonuc) : "yok";\n  document.querySelector("#birim").textContent = geo.ayar.birim;\n});`}),
metin:w=>({json:'{\n  "ad": "Metin",\n  "ayarlar": []\n}',html:zenginYazi(w.ayar.metin||""),css:`p { margin: 0; font-size: ${w.ayar.boyut||16}px; font-weight: ${w.ayar.kalin?700:400}; }`,js:""}),
liste:w=>({json:'{\n  "ad": "Liste",\n  "ayarlar": []\n}',html:'<div id="liste"></div>',css:"button { display: block; width: 100%; text-align: left; font: inherit; color: inherit; background: none; border: 0; border-bottom: 1px solid var(--cizgi); padding: 9px 4px; cursor: pointer; }\nbutton.sec { color: var(--ana); font-weight: 700; }",js:`const alan = ${JSON.stringify(ilkSayi(w.ayar.kaynak)||"ad")};\n`+'geo.veri((kayitlar, secili) => {\n  document.querySelector("#liste").replaceChildren(...kayitlar\n    .sort((a, b) => a.ad.localeCompare(b.ad, "tr"))\n    .map(k => {\n      const d = document.createElement("button");\n      d.textContent = `${k.ad} (${geo.sayi(k[alan])})`;\n      d.className = secili.includes(k.id) ? "sec" : "";\n      d.onclick = () => geo.sec(k.id);\n      return d;\n    }));\n});'})
};
const CERCEVE=`const js=document.currentScript.dataset.js,bas=JSON.parse(document.currentScript.dataset.ayar);
let f=null,son=null,hata=false;const yolla=m=>parent.postMessage({geo:1,...m},"*");
const de=(m,s)=>{hata=true;yolla({t:"hata",m:String(m).replace(/^Uncaught /,"").replace(/Failed to execute 'append' on '\\w+': /,""),s});};
addEventListener("error",e=>de(e.message,e.lineno));addEventListener("unhandledrejection",e=>de(e.reason));
window.geo={ayar:bas.ayar,alanlar:bas.alanlar,tema:bas.tema,sayfalar:bas.sayfalar,veri(g){f=g;if(son)f(kop(son.k),son.s);},sec(id,ekle){yolla({t:"sec",id,ekle:!!ekle});},yakinla(id){yolla({t:"yakin",id});},sayfa(ad){yolla({t:"sayfa",ad});},suz(kos){yolla({t:"suz",kos});},filtre(kos){yolla({t:"suz",kos});},sayi:(n,o)=>Number(n).toLocaleString("tr-TR",{maximumFractionDigits:o??2})};
const kop=k=>k.map(r=>({...r}));
addEventListener("message",e=>{if(e.source!==parent||e.data?.t!=="veri")return;son=e.data;if(f)f(kop(son.k),son.s);if(!hata)yolla({t:"hazir"});});
const s=document.createElement("script");s.textContent=js+"\\n//# sourceURL=widget.js";document.body.append(s);yolla({t:"basla"});`;
function ozelAyar(w){try{const j=JSON.parse(w.kod.json||"{}");return Object.fromEntries((Array.isArray(j.ayarlar)?j.ayarlar:[]).map(a=>[a.k,w.ayar[a.k]??a.v??(a.t==="alan"?ilkSayi(w.ayar.kaynak)||"ad":a.t==="sec"?[].concat(a.o?.[0]??"")[0]:a.v)]));}catch{return{};}}
const ozelForm=w=>{try{const j=JSON.parse(w.kod.json||"{}");return(Array.isArray(j.ayarlar)?j.ayarlar:[]).filter(a=>a&&a.k&&a.ad&&["metin","uzun","sayi","ac","sec","renk","alan","alanlar"].includes(a.t)&&(a.t!=="sec"||Array.isArray(a.o)));}catch{return[];}};
const KAPALIAG=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; form-action 'none'">`;
function ozelCiz(el,w,ctx){
  const t=ctx.app.tema,src=kok1(w.ayar.kaynak),at=n=>{if(n){n.f.remove();removeEventListener("message",n.al);}};
  at(el._yeni);el._yeni=null;
  const css=`:root{--ana:${t.ana};--metin:${t.metin};--cizgi:${t.cizgi};--yuzey:${t.yuzey}}html{color:var(--metin);font:14px/1.45 "${t.yazi}",sans-serif}body{margin:12px;overflow:auto}*{box-sizing:border-box}`;
  const f=h("iframe",{sandbox:"allow-scripts",title:w.ad,class:el._on?"yeni":""}),n={f};
  f.srcdoc=`<!doctype html><meta charset="utf-8">${w.ag===false?KAPALIAG:""}<style>${css}</style><style>${(w.kod.css||"").replace(/<\/style/gi,"<\\/style")}</style><body>${w.kod.html||""}<script data-js="${esc(w.kod.js||"")}" data-ayar="${esc(JSON.stringify({ayar:ozelAyar(w),tema:{ana:t.ana,zemin:t.zemin,yuzey:t.yuzey,metin:t.metin,cizgi:t.cizgi},alanlar:Object.entries(alanlar(src)).filter(([k])=>!veriAl(ctx.app,src).gizli.includes(k)).map(([k,x])=>({k,ad:alanAdi(ctx.app,src,k),tip:x.tip})),sayfalar:ctx.app.sayfalar.filter(s=>!s.gizli).map(s=>s.ad)}))}">${CERCEVE}<\/script>`;
  n.gonder=()=>f.contentWindow?.postMessage({t:"veri",k:kayitW(ctx,w).map(({b,c,...r})=>r),s:ctx.rt.sec[src]||[]},"*");
  n.al=e=>{
    if(!f.contentWindow||e.source!==f.contentWindow||!e.data?.geo)return;const m=e.data;
    if(m.t==="basla"){if(ctx.rt.suz[w.id]){delete ctx.rt.suz[w.id];bildir(ctx);}n.gonder();}
    if(m.t==="suz"&&KATMAN[src]){
      const kos={};for(const[x,q]of Object.entries(m.kos&&typeof m.kos==="object"?m.kos:{})){if(!alanlar(src)[x]||!q)continue;if(Array.isArray(q.sec)){if(q.sec.length)kos[x]={sec:q.sec.map(y=>bosMu(y)?null:y)};}else if(q.enk!=null||q.enb!=null)kos[x]={enk:q.enk??null,enb:q.enb??null,tarih:tip(src,x)==="tarih"};}
      if(JSON.stringify(kos)!==JSON.stringify(ctx.rt.suz[w.id]?.kos||{})){suzKoy(ctx,w.id,src,kos);bildir(ctx);}
    }
    if(m.t==="hazir"){if(el._yeni===n){at(el._on);el._on=n;el._yeni=null;f.className="";}ctx.kodHata?.(w.id,null);}
    if(m.t==="hata"){ctx.kodHata?.(w.id,{m:String(m.m).slice(0,300),s:Number(m.s)||null});if(el._yeni===n){at(n);el._yeni=null;}}
    const idl=()=>{const l=new Set([].concat(m.id??[]));return(KATMAN[src]?.kayit||[]).filter(r=>l.has(r.id)).map(r=>r.id);};
    if(m.t==="sec"&&KATMAN[src]){const l=idl();if(l.length||m.id==null||Array.isArray(m.id))sec(ctx,w,src,l.length?l:null,m.ekle);}
    if(m.t==="yakin"){const l=idl(),hr=hedefHarita(ctx,w.ayar);if(l.length&&hr)ctx.rt.harita[hr.id]?.git(src,l);}
    if(m.t==="sayfa"){const s=ctx.app.sayfalar.find(x=>x.ad===m.ad||x.id===m.ad);if(s)ctx.sayfaAc?.(s.id);}
  };
  if(el._on)el._yeni=n;else el._on=n;
  addEventListener("message",n.al);el._guncel=()=>el._on?.gonder();el._sil=()=>{at(el._yeni);at(el._on);el._yeni=el._on=null;};el.append(f);
}
const karis=(a,b,o)=>"#"+[16,8,0].map(k=>Math.round((parseInt(a.slice(1),16)>>k&255)*(1-o)+(parseInt(b.slice(1),16)>>k&255)*o).toString(16).padStart(2,"0")).join("");
const yaziRengi=c=>acikmi(c)?"#10151d":"#ffffff";
const doluPalet=t=>{const m=yaziRengi(t.ana);return{ana:karis(t.ana,m,.78),yuzey:t.ana,metin:m,cizgi:karis(t.ana,m,.26)};};
const DESEN={
kart:{ad:"Yumuşak kart",gor:{zemin:"yuzey",kenar:false,golge:"orta",kose:18}},
ust:{ad:"Üst çizgili",gor:{zemin:"yuzey",kenar:false,golge:"az",kose:4,ustcizgi:true}},
ton:{ad:"Açık ton",gor:{zemin:"yuzey",kenar:false,golge:"",kose:16},palet:t=>({ana:t.ana,yuzey:karis(t.yuzey,t.ana,.1),metin:t.metin,cizgi:karis(t.yuzey,t.ana,.26)})},
dolu:{ad:"Dolu renk",gor:{zemin:"yuzey",kenar:false,golge:"",kose:16},palet:doluPalet},
gecis:{ad:"Geçişli",gor:{zemin:"yuzey",kenar:false,golge:"orta",kose:18,gecis:true},palet:doluPalet},
kontur:{ad:"Eş yükselti",gor:{zemin:"yuzey",kenar:false,golge:"orta",kose:18,gecis:true,kontur:true},palet:doluPalet},
gece:{ad:"Gece",gor:{zemin:"yuzey",kenar:false,golge:"orta",kose:16},palet:()=>({ana:"#6fd3c4",yuzey:"#0e1624",metin:"#edf3fb",cizgi:"#2a384c"})},
cam:{ad:"Buzlu cam",gor:{zemin:"yuzey",kenar:true,golge:"orta",kose:20,cam:true}},
cerceve:{ad:"Kalın çerçeve",gor:{zemin:"yuzey",kenar:true,kenarKal:2,kenarRenk:"var(--ana)",golge:"",kose:12}},
defter:{ad:"Defter",gor:{zemin:"yuzey",kenar:true,kenarKal:4,kenarStil:"double",kenarRenk:"#c9a27a",golge:"",kose:2,yazi:"Georgia"},palet:()=>({ana:"#8f3324",yuzey:"#fbf4e4",metin:"#2b241d",cizgi:"#e0d0b2"})},
bos:{ad:"Zeminsiz",gor:{zemin:"yok",kenar:false,golge:""}}
};
function gorAl(g,t){const d=DESEN[g.desen],p=d?.palet||g.palet?{...d?.palet?.(t),...g.palet}:null;if(p&&g.palet?.yuzey&&!g.palet.cizgi)p.cizgi=karis(p.yuzey,p.metin||t.metin,.17);return{...d?.gor,...g,palet:p};}
function kutuStil(e,w,r,boy,app){
  const d={left:"",right:"",top:"",bottom:"",width:"",height:""},px=n=>n+"px";
  const yz=(n,t)=>+(n/t*100).toFixed(4)+"%";
  if(r.ax==="oran"){d.left=yz(r.x,boy.dw);d.width=yz(r.w,boy.dw);}else if(r.ax==="doldur"){d.left=px(r.x);d.right=px(boy.dw-r.x-r.w);}else if(r.ax==="sag"){d.right=px(boy.dw-r.x-r.w);d.width=px(r.w);}else if(r.ax==="orta"){d.left=`calc(50% + ${r.x+r.w/2-boy.dw/2}px - ${r.w/2}px)`;d.width=px(r.w);}else{d.left=px(r.x);d.width=px(r.w);}
  if(r.ay==="oran"){d.top=yz(r.y,boy.dh);d.height=yz(r.h,boy.dh);}else if(r.ay==="doldur"){d.top=px(r.y);d.bottom=px(boy.dh-r.y-r.h);}else if(r.ay==="alt"){d.bottom=px(boy.dh-r.y-r.h);d.height=px(r.h);}else{d.top=px(r.y);d.height=px(r.h);}
  Object.assign(e.style,d);uzerStil(e,w);
  const g=gorAl(w.gor,app.tema),P=g.palet,yalin=YALIN.includes(w.tur),z=g.zemin??(yalin||app._blg?"yok":"yuzey"),dolu=w.tur==="harita"&&r.ax==="doldur"&&r.x===0,kn=g.kenar??(z==="yuzey"||w.tur==="harita"&&!dolu),kl=kn?g.kenarKal??1:0,ks=g.kose??(w.tur==="menu"&&!kn||dolu?0:app.tema.kose),gl=g.golge===true?"orta":g.golge===false?"":g.golge??(z==="yuzey"?"az":"");
  e.style.background=z==="yok"?"transparent":z==="yuzey"?"var(--yuzey)":z==="ana"?"var(--ana)":z;
  for(const k of["ana","yuzey","metin","cizgi"])if(P?.[k])e.style.setProperty("--"+k,P[k]);else e.style.removeProperty("--"+k);
  if(P?.ana)e.style.setProperty("--ustana",yaziRengi(P.ana));else e.style.removeProperty("--ustana");
  e.classList.toggle("plt",!!P);e.style.colorScheme=P?.yuzey?acikmi(P.yuzey)?"light":"dark":"";e.style.fontFamily=g.yazi?`"${g.yazi}",system-ui,sans-serif`:"";
  const cam=g.cam&&z==="yuzey";if(cam)e.style.background="color-mix(in srgb,var(--yuzey) 70%,transparent)";e.style.backdropFilter=cam?"blur(16px) saturate(1.5)":"";
  if(g.gecis&&z==="yuzey"){const y=P?.yuzey||app.tema.yuzey;e.style.background=`${g.kontur?DAG+" center/cover,":""}linear-gradient(135deg,${karis(y,"#ffffff",.1)},${y} 45%,${karis(y,"#000000",.28)})`;}
  e.style.color=g.renk||(z==="ana"?"var(--ustana)":P?"var(--metin)":"");
  e.style.borderRadius=px(ks);e.style.setProperty("--ick",px(Math.max(0,ks-kl)));
  e.style.boxShadow=gl==="az"?"var(--g1)":gl==="orta"?"var(--g2)":gl==="cok"?"var(--g3)":"";
  e.style.border=kl?`${kl}px ${g.kenarStil||"solid"} ${g.kenarRenk||"var(--cizgi)"}`:"0";if(g.vurgu)e.style.borderLeft=`4px solid ${g.vurguRenk||"var(--ana)"}`;if(g.ustcizgi)e.style.borderTop="4px solid var(--ana)";
  e.style.padding=px(g.bosluk??0);e.style.opacity=g.opak!=null&&g.opak<100?g.opak/100:"";
}
const acikmi=c=>{const n=parseInt(c.slice(1),16),f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4;};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)>.32;};
function temaStil(e,t){for(const k of["ana","zemin","yuzey","metin","cizgi","su"])e.style.setProperty("--"+k,t[k]);e.style.colorScheme=acikmi(t.zemin)?"light":"dark";e.style.setProperty("--ustana",acikmi(t.ana)?"#10151d":"#fff");e.style.setProperty("--yazi",`"${t.yazi}",system-ui,sans-serif`);}
function sayfaCiz(kok,ctx){
  const s=ctx.sayfa,app1=ctx.app,ek=ctx.ekran,E=EKRAN[ek],W1=ctx.boy[0],ub=bolgeAl(app1,"ust",s),ab=bolgeAl(app1,"alt",s),uh=ub?duzen(ub,ek,app1).h:0,ah=ab?duzen(ab,ek,app1).h:0,d=duzen(s,ek,app1),Eb=E.h-uh-ah,kay=d.h>Eb+1,Hb=kay?Math.max(d.h,ctx.boy[1]-uh-ah):ctx.boy[1]-uh-ah,H1=uh+Hb+ah,boy={dw:E.w,dh:kay?d.h:Eb};
  kok.classList.add("sahne");temaStil(kok,app1.tema);kok.style.width=W1+"px";kok.style.height=(ctx.canli?ctx.boy[1]:H1)+"px";kok._uh=uh;kok._ah=ah;
  let k=kok._k,u,ic,ue,ae;
  if(!k){ic=h("div",{class:"ici"});k=h("div",{class:"kay"},ic);u=h("div",{class:"ustk"});ue=h("header",{class:"blg ust"});ae=h("footer",{class:"blg alt"});kok.append(k,u);Object.assign(kok,{_k:k,_u:u,_ic:ic,_ue:ue,_ae:ae});}
  ({_u:u,_ic:ic,_ue:ue,_ae:ae}=kok);
  const us=ub&&ub.sabit!==false,as=ab&&ab.sabit!==false,yerles=(e,b,sb,once,y)=>{if(!b){e.remove();return;}const p=sb?kok:k;if(e.parentNode!==p)once&&!sb?p.prepend(e):p.append(e);e.classList.toggle("sbt",sb);e.style.height=y+"px";const g=b.gor||{},z=g.zemin||"yuzey";e.style.background=z==="yok"?"transparent":z==="yuzey"?"var(--yuzey)":z==="ana"?"var(--ana)":z;e.style.color=g.renk||(z==="ana"?"var(--ustana)":"");e.classList.toggle("czg",g.cizgi!==false);e.classList.toggle("glg",!!g.golge);};
  yerles(ue,ub,us,true,uh);yerles(ae,ab,as,false,ah);
  k.style.top=us?uh+"px":"0";k.style.bottom=as?ah+"px":"0";u.style.top=uh+"px";u.style.bottom=ah+"px";
  k.style.overflowY=ctx.canli&&kay?"auto":"hidden";ic.style.height=Hb+"px";
  const dug=kok._dug??={},v=new Set(),atik=suzTemizle(ctx),hr=Object.values(s.oge).filter(o=>o.tur==="harita").map(o=>o.id+o.ayar.harita);
  const ds=JSON.stringify([app1.tema,app1.veri,app1.popup,app1.popstil,app1.ad,app1.sayfalar.map(x=>[x.id,x.ad,x.gizli]),ek,ctx.canli,s.id,VS]);
  const bas=(b,yer,by,kap)=>Object.entries(yer).forEach(([id,r],i)=>{
    const w=b.oge[id];if(!w)return;v.add(id);
    const mp=["metin","gorsel","menu","gomme","kart","slayt","ayrac","sayac"].includes(w.tur)?0:hr,an=w.tur==="harita"?haritaImza(w,ctx):JSON.stringify([w.tur,w.ayar,w.eylem,w.kod,w.ag,mp,r.yazi,W[w.tur].kap?[r.w,r.h]:0,w.gor.desen,w.gor.palet?.yuzey])+ds,ana=!b.bolge&&r.sabit&&ctx.canli?u:kap;let e=dug[id];
    if(!e||e._tur!==w.tur){if(e){sokul(e);e.remove();delete ctx.rt.suz[id];}e=dug[id]=h("section",{class:"wk t-"+w.tur,"data-w":id},h("div",{class:"wi"}));e._tur=w.tur;}
    if(e.parentNode!==ana)ana.append(e);e._r=r;
    e.style.zIndex=w.tur==="harita"&&r.w>E.w*.65?0:i+1;kutuStil(e,w,r,by,b.bolge?{tema:app1.tema,_blg:true}:app1);e.setAttribute("aria-label",w.ad);const c=e.firstChild;
    if(e._an!==an){e._an=an;if(w.tur!=="ozel"){c._sil?.();c._sil=null;c.replaceChildren();c._guncel=null;c._n=0;c._im=null;c._gorunur=null;c._yerles=null;}c._w=w;try{W[w.tur].ciz(c,w,ctx);if(w.tur==="harita")c._guncel?.();}catch(q){console.error(q);c._guncel=null;c.replaceChildren(bosluk("uyari","Bu widget çizilemedi: "+q.message));}}else if(w.tur==="harita")c._guncel?.();
  });
  bas(s,d.yer,boy,ic);if(ub)bas(ub,duzen(ub,ek,app1).yer,{dw:E.w,dh:uh},ue);if(ab)bas(ab,duzen(ab,ek,app1).yer,{dw:E.w,dh:ah},ae);
  for(const e of Object.values(dug))e.firstChild._yerles?.();
  for(const id in dug)if(!v.has(id)){sokul(dug[id]);dug[id].remove();delete dug[id];}
  ctx.rt.dinle.delete(kok._f);kok._f=()=>Object.values(dug).forEach(e=>e.firstChild._guncel?.());ctx.rt.dinle.add(kok._f);
  ctx.rt.oynat.delete(kok._o);kok._o=()=>Object.values(dug).forEach(e=>{const c=e.firstChild,g=c._gorunur;if(c._w?.ayar.gorunur||(typeof g==="function"?g():g))c._guncel?.();});ctx.rt.oynat.add(kok._o);if(atik)kok._f();
  return{kay,H1,uh,ah,Hb,sabit:[us,as]};
}

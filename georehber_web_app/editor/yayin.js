const GH={d:null,son:null};
const KODLAR=["cekirdek","veri","ortak","popup","harita","suzgec","grafik","veriwidget","sayfawidget","sayfaek","haritaek","yol","analiz","kapwidget","widgetlar","site"];
const ghPost=async(y,b="")=>(await api(y,{method:"POST",body:b})).json();
const anahtarAdres=()=>"https://github.com/settings/personal-access-tokens/new?"+new URLSearchParams({name:"QGIS web uygulama",description:"QGIS'ten hazırlanan sayfaları yayınlar",expires_in:"366",administration:"write",contents:"write",pages:"write"});
const depoAdi=s=>duzYazi(s).replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"harita-uygulamasi";
const bayt=b=>b>1048576?tr(b/1048576,1)+" MB":tr(Math.max(1,Math.round(b/1024)))+" KB";
const qgisBak=()=>h("div",{class:"qbk",role:"status"},ikon("kilit",22),h("div",{},h("b",{},"Şimdi QGIS penceresine bak"),h("span",{},"QGIS ana parola soruyorsa orada yaz ve Ok'a bas. Pencere tarayıcının arkasında kalmış olabilir. Bu GitHub şifren değildir, ilk kez soruyorsa parolayı sen belirlersin.")));
const uyar=(...x)=>h("p",{class:"uy"},ikon("uyari",16),h("span",{},...x));
async function kopyala(t,n){try{await navigator.clipboard.writeText(t);bildirim(n||"Kopyalandı");}catch{bildirim("Kopyalanamadı, elle seç");}}
const resimAc=y=>new Promise((v,r)=>{const i=new Image();i.onload=()=>v(i);i.onerror=()=>r(Error("Görsel açılamadı"));i.src=y;});
async function sekmeResmi(a,boy=96){
  const c=h("canvas",{width:boy,height:boy}),x=c.getContext("2d");
  if(a.simge){const i=await resimAc(a.simge),o=Math.min(boy/i.naturalWidth,boy/i.naturalHeight),w=i.naturalWidth*o,y=i.naturalHeight*o;x.drawImage(i,(boy-w)/2,(boy-y)/2,w,y);}
  else{x.fillStyle=a.tema.ana;x.beginPath();x.roundRect(0,0,boy,boy,boy*.2);x.fill();x.fillStyle=yaziRengi(a.tema.ana);x.font=`700 ${boy*.66}px system-ui,sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText([...String(a.ad||"").trim()][0]?.toLocaleUpperCase("tr")||"W",boy/2,boy*.54);}
  return c;
}
async function siteKur(app1){
  const al=async y=>{const r=await fetch(y);if(!r.ok)throw Error(y+" okunamadı");return new Uint8Array(await r.arrayBuffer());},yz=b=>new TextDecoder().decode(b);
  const s=await siteVeri(app1),js=await Promise.all(KODLAR.map(k=>al(`/editor/${k}.js`))),css=await Promise.all(["/vendor/maplibre/maplibre-gl.css","/editor/site.css","/editor/widget.css"].map(al)),m=await Promise.all(["maplibre-gl.mjs","maplibre-gl-worker.mjs","LICENSE.txt"].map(async f=>["maplibre/"+f,await al("/vendor/maplibre/"+f)]));
  const d=[["uygulama.js",js.map(yz).join("\n")],["uygulama.css",css.map(yz).join("\n")],...m,["simge.png",new Uint8Array(await (await new Promise(async(v,r)=>{try{(await sekmeResmi(app1)).toBlob(v,"image/png");}catch(e){r(e);}})).arrayBuffer())],...s.dosya];
  const e=new TextEncoder(),iz=new Uint8Array(await crypto.subtle.digest("SHA-256",await new Blob(d.flatMap(([a,i])=>[e.encode(a),i])).arrayBuffer())),v=[...iz.slice(0,6)].map(x=>x.toString(16).padStart(2,"0")).join(""),ac=esc(app1.aciklama||"");
  const say=`<!doctype html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${esc(app1.ad)}</title>\n${ac?`<meta name="description" content="${ac}">\n`:""}<meta property="og:title" content="${esc(app1.ad)}">\n<meta property="og:type" content="website">\n${ac?`<meta property="og:description" content="${ac}">\n`:""}<meta name="theme-color" content="${esc(app1.tema.ana)}">\n<link rel="icon" type="image/png" href="simge.png?v=${v}">\n<link rel="stylesheet" href="uygulama.css?v=${v}">\n</head>\n<body>\n<div id="kok"></div>\n<script>window.GEOSITE="${v}";</script>\n<script src="uygulama.js?v=${v}"></script>\n<script type="module">import * as m from "./maplibre/maplibre-gl.mjs";window.maplibregl=m;siteBasla();</script>\n<noscript>Bu sayfa için JavaScript gerekir.</noscript>\n</body>\n</html>\n`;
  const dosya=[["index.html",say],[".nojekyll",""],...d];return{...s,dosya,v,zip:zipYaz(dosya)};
}
async function tazeOku(){await api("tazele",{method:"POST",body:""});await projeOku();if(app){veriHazirla(app);D.son=JSON.stringify(app);sahne=null;hepsi();}}
function hesapForm(son,neden){
  const g=h("input",{type:"password",placeholder:"github_pat_ ile başlar",autocomplete:"off",spellcheck:"false"}),ht=h("p",{class:"uy",hidden:true,role:"alert"}),qb=qgisBak(),b=h("button",{class:"b ana1"},"Bağla");qb.hidden=true;
  return h("form",{class:"ghf",onsubmit:async e=>{e.preventDefault();ht.hidden=true;qb.hidden=false;b.disabled=true;b.textContent="Bağlanıyor";qb.scrollIntoView({block:"nearest"});const v=g.value;g.value="";try{const d=await ghPost("github",v);GH.d=d;son(d);}catch(x){ht.replaceChildren(ikon("uyari",16),x.message);ht.hidden=false;qb.hidden=true;b.disabled=false;b.textContent="Bağla";}}},
    h("p",{},neden||"Sayfa senin GitHub hesabında yayınlanır. Arada başka bir sunucu yoktur, QGIS doğrudan GitHub ile konuşur."),
    h("ol",{class:"adm"},h("li",{},h("b",{},"Anahtar sayfasını aç."),h("span",{},"İzinler hazır seçilmiş gelir. GitHub hesabın yoksa önce hesap açman gerekir."),h("a",{class:"b",href:anahtarAdres(),target:"_blank",rel:"noopener noreferrer"},ikon("yayin",16),"GitHub'da anahtar oluştur")),
      h("li",{},h("b",{},"\"All repositories\" seçeneğini işaretle."),h("span",{},"Yeni sayfa için depo açılabilmesi buna bağlı. Sonra en alttaki yeşil düğmeye bas.")),
      h("li",{},h("b",{},"Çıkan anahtarı buraya yapıştır."),h("label",{},h("span",{class:"gz"},"GitHub anahtarı"),g)),h("li",{},h("b",{},"Bağla düğmesine bas, sonra QGIS penceresine bak."),h("span",{},"QGIS anahtarı şifreli saklamak için ana parola sorabilir."))),qb,ht,
    h("div",{class:"dz"},b),h("p",{class:"ac"},"Anahtar bu bilgisayarda QGIS'in şifreli deposunda durur, uygulama dosyana yazılmaz."));
}
const hesapSatir=(d,yeni)=>h("div",{class:"ghs"},ikon("kisi",18),h("span",{},"GitHub: ",h("b",{},d.ad),!d.saklandi&&h("small",{},"QGIS kapanınca yeniden bağlanman gerekir")),h("button",{class:"b",onclick:async()=>{try{await ghPost("githubcik");GH.d=null;bildirim("GitHub hesabı ayrıldı");yeni();}catch(e){bildirim(e.message);}}},"Hesabı ayır"));
function yuklemeEkrani(adres){
  const AD=["GitHub'a bağlanıyor","Dosyalar gönderiliyor","Sayfa yayına hazırlanıyor"],SIN=[0,.1,.72,1.01],l=AD.map(a=>{const s=h("small",{});return{s,e:h("li",{},h("i",{},ikon("onay",15)),h("span",{},a),s)};}),
    yz=h("b",{class:"yky"},"%0"),c=h("i",{}),bar=h("div",{class:"ilr",role:"progressbar","aria-valuemin":"0","aria-valuemax":"100","aria-label":"Yayınlanıyor"},c),nt=h("p",{class:"ac"});
  let en=0;
  const guncel=v=>{en=Math.max(en,v.oran||0);const k=SIN.findLastIndex(x=>en>=x),y=Math.round(en*100),m=/\((\d+)\/(\d+)\)/.exec(v.yazi||"");
    l.forEach((x,i)=>{x.e.className=i<k?"bit":i===k?"sim":"";if(i!==1||k!==1)x.s.textContent="";});if(k===1&&m)l[1].s.textContent=m[1]+" / "+m[2];
    yz.textContent="%"+y;c.style.width=y+"%";bar.setAttribute("aria-valuenow",y);nt.textContent=k===2?"Bu bölüm GitHub tarafında yapılır, birkaç dakika sürebilir.":"Bu pencere açık kalsın, QGIS'i kapatma.";};
  guncel({oran:0});
  return{guncel,el:h("div",{class:"ykl"},h("div",{class:"ykb"},h("span",{class:"yks"},ikon("yayin",26)),h("div",{},h("h3",{},"Siten yayınlanıyor"),h("small",{},adres)),yz),bar,h("ol",{},l.map(x=>x.e)),nt)};
}
async function yayinla(){
  const ic=h("div",{class:"frm yyp"}),p=pencere("Yayınla",ic,"yynp"),bek=t=>ic.replaceChildren(h("div",{class:"ghb"},h("i",{class:"don"}),h("p",{},t))),hata=(m,f)=>ic.replaceChildren(uyar(m),h("div",{class:"dz"},h("button",{class:"b",onclick:p.kapat},"Kapat"),h("button",{class:"b ana1",onclick:f},"Yeniden dene")));
  let s,bilgi;
  const ac_=async()=>{
    try{bek("Haritalar QGIS'ten okunuyor");await tazeOku();s=await siteKur(app);bilgi=await apiJson("yayin?id="+app.id);bek("GitHub hesabına bakılıyor");const z=setTimeout(()=>ic.append(qgisBak()),2500);try{GH.d=await apiJson("github");}finally{clearTimeout(z);}ciz();}catch(e){hata(e.message,ac_);}
  };
  const indirBt=()=>h("button",{class:"b",onclick:()=>{indir(s.zip,depoAdi(app.ad)+"-site.zip");bildirim("Site dosyaları indirildi");}},ikon("indir",16),"Dosyaları indir");
  const ozet=()=>{
    const top=s.dosya.filter(([a])=>a.startsWith("veri/")).reduce((t,[,i])=>t+(typeof i==="string"?new Blob([i]).size:i.length),0);
    return h("div",{class:"yyo"},h("h3",{},"Herkese açık olacak veriler"),s.ozet.length?h("table",{class:"yt"},h("thead",{},h("tr",{},h("th",{},"Katman"),h("th",{},"Alanlar"),h("th",{class:"r"},"Boyut"))),h("tbody",{},s.ozet.map(k=>h("tr",{},h("td",{},h("b",{},k.ad),h("br",{}),h("small",{},tr(k.adet)+" kayıt"+(k.yer?", konumlu":""))),h("td",{},k.alanlar.join(", "),k.gizli.length>0&&h("em",{},"Gizli: "+k.gizli.join(", "))),h("td",{class:"r"},bayt(k.boy)))))):h("p",{class:"ac"},"Bu uygulama katman kaydı kullanmıyor."),h("p",{class:"ac"},`Veri toplamı ${bayt(top)}. Kullanılmayan katmanlar ve alanlar gönderilmez.`),s.uyari.map(u=>uyar(u)));
  };
  const ciz=()=>{
    const d=GH.d;
    if(!d.bagli){ic.replaceChildren(...[d.hata&&uyar(d.hata),hesapForm(ciz),h("details",{},h("summary",{},"GitHub kullanmadan yayınla"),h("p",{class:"ac"},"Dosyaları indirip kendi sunucuna koyabilirsin. Dosyalara çift tıklayınca harita açılmaz, bir web sunucusu gerekir."),indirBt()),ozet()].filter(Boolean));return;}
    const acik=bilgi?.acik&&bilgi.sahip.toLowerCase()===d.ad.toLowerCase(),g=h("input",{value:bilgi?.depo||depoAdi(app.ad),disabled:!!acik,spellcheck:"false",maxlength:"100",oninput:()=>{on.textContent=adr();}}),adr=()=>`${d.ad.toLowerCase()}.github.io/${g.value.trim()}/`,on=h("small",{},adr());
    const gonder=async()=>{
      const ad=g.value.trim();if(!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(ad)){g.focus();return bildirim("Adreste yalnızca İngilizce harf, rakam, nokta ve tire olabilir");}
      const yk=yuklemeEkrani(acik?bilgi.adres:adr()),tasl=geoappYaz(app,false);ic.replaceChildren(yk.el);p.d.classList.add("mesgul");
      const z=setInterval(async()=>{try{const v=await apiJson("yayindurum");if(v.yazi)yk.guncel(v);}catch{}},700);
      try{const r=await(await api(`yayinla?id=${app.id}&depo=${encodeURIComponent(ad)}`,{method:"POST",body:s.zip})).json();await api("taslak?id="+app.id,{method:"POST",body:tasl});bilgi=r;bitti(r);}catch(e){hata(e.message,async()=>{bilgi=await apiJson("yayin?id="+app.id).catch(()=>bilgi);ciz();});}finally{clearInterval(z);p.d.classList.remove("mesgul");}
    };
    ic.replaceChildren(...[hesapSatir(d,ac_),acik?h("div",{class:"yyd"},h("i",{class:"nk"}),h("div",{},h("b",{},"Yayında"),h("a",{href:bilgi.adres,target:"_blank",rel:"noopener"},bilgi.adres),h("small",{},"Son gönderim: "+new Date(bilgi.zaman).toLocaleString("tr-TR",{dateStyle:"medium",timeStyle:"short"})))):h("label",{},"Sayfanın adresi",g,on),
      acik?"":h("p",{class:"ac"},"GitHub'da bu adla herkese açık bir depo açılır ve sayfa kendiliğinden yayına girer. GitHub'da başka ayar yapman gerekmez."),ozet(),
      h("div",{class:"dz"},bilgi&&h("button",{class:"b",onclick:e=>menuAc(e,[["Yayındaki hale dön",geriDon,"Taslak son yayınlanan haline döner"],acik&&["Yayından kaldır",kaldir,"Sayfa kapanır, taslak kalır"]])},"Diğer",ikon("asagi",14)),indirBt(),h("button",{class:"b ana1",onclick:gonder},ikon("yayin",16),acik?"Güncelle":"Yayına al"))].filter(x=>x!==""));
  };
  const bitti=r=>ic.replaceChildren(h("div",{class:"yyb"},karekodCiz(r.adres),h("div",{},h("h3",{},r.hazir?r.degisen?"Sayfa yayında":"Sayfa zaten güncel":"Dosyalar gönderildi"),!r.hazir&&h("p",{},"GitHub sayfayı hâlâ hazırlıyor, birkaç dakika içinde açılır."),h("a",{href:r.adres,target:"_blank",rel:"noopener"},r.adres),h("div",{class:"dz bas"},h("a",{class:"b ana1",href:r.adres,target:"_blank",rel:"noopener"},ikon("goz",16),"Sayfayı aç"),h("button",{class:"b",onclick:()=>kopyala(r.adres,"Adres kopyalandı")},ikon("cogalt",16),"Adresi kopyala")))),h("p",{class:"ac"},"Haritada değişiklik yapınca yeniden Yayınla deyip güncelleyebilirsin, adres aynı kalır. Eski sayfayı açık tutanlar yeni hali birkaç dakika sonra görebilir."));
  const geriDon=async()=>{try{const r=await api("taslak?id="+app.id),a=await geoappOku(await r.arrayBuffer()),dos=D.yer;p.kapat();const e=D.son;ac(a,true);D.yer=dos;D.geri=[e];ustCiz();bildirim("Taslak yayındaki hale döndü, Ctrl+Z ile geri alabilirsin");}catch(e){bildirim("Yayındaki hal bu bilgisayarda bulunamadı");}};
  const kaldir=()=>{const q=pencere("Yayından kaldırılsın mı?",h("div",{class:"frm"},h("p",{},`${bilgi.adres} adresi kapanır ve ${bilgi.depo} deposu gizli yapılır. Dosyalar silinmez, istediğinde yeniden yayına alabilirsin.`),h("div",{class:"dz"},h("button",{class:"b",onclick:()=>q.kapat()},"Vazgeç"),h("button",{class:"b kir",onclick:async()=>{q.kapat();bek("Yayından kaldırılıyor");try{bilgi=await ghPost("yayinkaldir?id="+app.id);bildirim("Sayfa yayından kaldırıldı");ciz();}catch(e){hata(e.message,ciz);}}},"Yayından kaldır"))));};
  ac_();
}
async function hesapGerek(baslik,neden){
  const ic=h("div",{class:"frm"},h("div",{class:"ghb"},h("i",{class:"don"}),h("p",{},"GitHub hesabına bakılıyor"))),p=pencere(baslik,ic,"yynp");
  try{GH.d=await apiJson("github");}catch(e){ic.replaceChildren(uyar(e.message));return null;}
  if(!GH.d.bagli)await new Promise(ok=>ic.replaceChildren(...[GH.d.hata&&uyar(GH.d.hata),hesapForm(ok,neden)].filter(Boolean)));
  return{ic,p};
}
async function adresPaylas(p,q){
  const y=await hesapGerek("GitHub'da paylaş: "+p.ad,"Widget senin GitHub hesabında, herkese açık bir depoya konur. Arkadaşın yalnızca adresi kullanır.");if(!y)return;const{ic}=y;
  const ciz=()=>{const a=GH.d.paylasilan?.[p.id];
    const yap=(y2,b,m)=>async e=>{e.currentTarget.disabled=true;try{const r=await ghPost(y2,b);GH.d.paylasilan={...GH.d.paylasilan};if(r.adres)GH.d.paylasilan[p.id]=r.adres;else delete GH.d.paylasilan[p.id];bildirim(m);}catch(x){bildirim(x.message);}ciz();};
    ic.replaceChildren(...[hesapSatir(GH.d,()=>{y.p.kapat();}),a?h("label",{},"Arkadaşına göndereceğin adres",h("input",{readonly:true,value:a,onfocus:e=>e.target.select()})):h("p",{},"Widget'ın yazıları, görselleri, kodu ve ayarları herkese açık olur. Katman verilerin gönderilmez."),
      h("div",{class:"dz"},a&&h("button",{class:"b",onclick:yap("paylaskaldir?id="+p.id,"","Paylaşım kapandı")},"Paylaşımı kapat"),h("button",{class:"b"+(a?"":" ana1"),onclick:yap("paylas?id="+p.id,JSON.stringify(q,null,2),"Widget GitHub hesabına kondu")},a?"Son halini gönder":"Paylaş ve adres al"),a&&h("button",{class:"b ana1",onclick:()=>kopyala(a,"Adres kopyalandı")},"Adresi kopyala"))].filter(Boolean));};
  ciz();
}
let yedekZ=null;
function yedekSirala(s=4000){if(!GH.yedek)return;clearTimeout(yedekZ);yedekZ=setTimeout(async()=>{try{const r=await ghPost("yedekle");GH.son={t:Date.now(),r};if(r.gelen||r.silinen){await kendiAl();if(app&&D.sekme==="ekle")solCiz();}if(r.catisma.length)bildirim("Bir widget iki bilgisayarda da değişmiş. GitHub yedeği penceresinden seç.");}catch(e){GH.son={t:Date.now(),h:e.message};}},s);}
async function yedekBasla(){try{GH.yedek=(await apiJson("github?hizli=1")).yedek;yedekSirala(1500);}catch{}}
async function yedekPencere(){
  const y=await hesapGerek("Widget'ların GitHub yedeği","Kendi widget'larının bir kopyası senin GitHub hesabında, yalnızca senin görebildiğin gizli bir depoda durur.");if(!y)return;const{ic}=y;
  const esle=async(ek="")=>{ic.querySelectorAll("button").forEach(b=>b.disabled=true);try{const r=await ghPost("yedekle"+ek);GH.son={t:Date.now(),r};if(r.gelen||r.silinen)await kendiAl();}catch(e){GH.son={t:Date.now(),h:e.message};}ciz();if(app)solCiz();};
  const ciz=()=>{const a=GH.d.yedek,s=GH.son,r=s?.r;GH.yedek=a;
    ic.replaceChildren(...[hesapSatir(GH.d,()=>y.p.kapat()),h("p",{},a?"Yedek açık. Widget eklediğinde, değiştirdiğinde ya da sildiğinde gizli depon da güncellenir. Başka bilgisayarda aynı hesabı bağlayınca widget'ların oraya da gelir.":"Widget'ların zaten bu bilgisayarda, eklenti güncellemesinden etkilenmeyen bir klasörde duruyor. Yedeği açarsan bir kopyası da GitHub'da gizli depoda tutulur."),
      a&&s&&(s.h?uyar(s.h):h("p",{class:"ac"},`Son eşitleme ${new Date(s.t).toLocaleTimeString("tr-TR",{timeStyle:"short"})}: ${r.giden} gönderildi, ${r.gelen} alındı${r.silinen?`, ${r.silinen} kaldırıldı`:""}. Depo: ${r.depo}`)),
      ...(a&&r?.catisma||[]).map(c=>h("div",{class:"ctm"},h("p",{},h("b",{},c.ad)," iki tarafta da değişmiş. Hangisi kalsın?"),h("div",{class:"dz bas"},h("button",{class:"b",onclick:()=>esle(`?id=${c.id}&sec=yerel`)},c.yerel?"Bu bilgisayardaki":"Silinmiş kalsın"),h("button",{class:"b",onclick:()=>esle(`?id=${c.id}&sec=uzak`)},c.uzak?"GitHub'daki":"Silinmiş kalsın")))),
      h("div",{class:"dz"},h("button",{class:"b"+(a?"":" ana1"),onclick:async()=>{try{GH.d=await ghPost("yedekayar?acik="+(a?0:1));if(!a)return esle();bildirim("Yedek kapandı, GitHub'daki kopya duruyor");}catch(e){bildirim(e.message);}ciz();}},a?"Yedeği kapat":"Yedeği aç"),a&&h("button",{class:"b ana1",onclick:()=>esle()},ikon("yenile",16),"Şimdi eşitle"))].filter(Boolean));};
  ciz();
}

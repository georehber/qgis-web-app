const KATMAN={},HARITA={};
let PROJE={ad:"",klasor:"",surum:0},VS=0;
const SITE=window.GEOSITE||"",DIS={kat:{},har:{},res:{}};
const ANAHTAR=SITE?"":(()=>{const p=new URLSearchParams(location.search),k=p.get("k");if(k){try{sessionStorage.setItem("anahtar",k);}catch{}history.replaceState(null,"","/");return k;}try{return sessionStorage.getItem("anahtar")||"";}catch{return"";}})();
async function api(yol,s={}){
  if(SITE){const r=await fetch(`veri/${yol.split("?")[0]}.json?v=${SITE}`);if(!r.ok)throw Error("Veri okunamadı");return r;}
  let c;try{c=await fetch("/api/"+yol,{...s,headers:{"X-Anahtar":ANAHTAR}});}catch{baglantiDurum(false);throw Object.assign(Error("QGIS'e ulaşılamıyor. QGIS açık mı?"),{kod:0});}
  baglantiDurum(true);
  if(!c.ok)throw Object.assign(Error(await c.text()||"Hata "+c.status),{kod:c.status});
  return c;
}
const apiJson=async(y,s)=>(await api(y,s)).json();
const resimYolu=y=>SITE?`veri/${y}.png?v=${SITE}`:DIS.res[y]||`/api/${y}?k=${ANAHTAR}&s=${PROJE.surum}`;
const kok1=s=>s?String(s).split("/")[0]:"";
const katmanAl=s=>KATMAN[kok1(s)];
const alanlar=s=>katmanAl(s)?.alan||{ad:{ad:"Ad",tip:"metin"}};
const tip=(s,a)=>alanlar(s)[a]?.tip||"metin";
const sayilar=s=>{const e=Object.entries(alanlar(s)).filter(([k,x])=>x.tip==="sayi").map(x=>x[0]),kimlikMi=k=>/^(id_?\d*|fid|gid|objectid|ogc_fid|kod|plaka)$|_(id|kod)$/.test(k);return[...e.filter(k=>!kimlikMi(k)),...e.filter(kimlikMi)];};
const metinler=s=>Object.entries(alanlar(s)).filter(([k,x])=>k!=="ad"&&x.tip!=="sayi").map(x=>x[0]);
const ilkSayi=s=>sayilar(s)[0]||null;
const haritaKatman=id=>(HARITA[id]?.katmanlar||[]).map(k=>[k.id,k.ad]);
const vektorler=id=>(HARITA[id]?.katmanlar||[]).filter(k=>k.tur==="vektor"&&KATMAN[k.id]).map(k=>k.id);
const anaKatman=id=>vektorler(id)[0]||null;
let tzl;const tazele=()=>{VS++;clearTimeout(tzl);tzl=setTimeout(()=>window.yenidenCiz?.(),30);};
const sadeSec=s=>app?.veri?.[s]?.sade||"";
function yukle(k){
  const s=sadeSec(k.id);if(k.is)return k.is;if(k.dis){Object.assign(k,k.dis);return Promise.resolve();}
  return k.is=apiJson(`katman/${k.id}?sade=${s}`).then(v=>{k._k=v.kayit;k._g=v.g;k.nokta=v.nokta;k.toplam=v.toplam;k.kayip=v.kayip;k.sade=v.sade;k.hata=null;},e=>{k.hata=e.message;}).finally(()=>{k.v=(k.v||0)+1;k.is=null;tazele();});
}
const GEOAD={Nokta:"Nokta",Çizgi:"Çizgi",Poligon:"Poligon",Point:"Nokta",Line:"Çizgi",Polygon:"Poligon"};
function katmanKur(id,x){const k={...x,geo:GEOAD[x.geo]||x.geo,id,v:0,_k:null,_g:null,get kayit(){if(!k._k&&!k.hata&&!k.is)yukle(k);return k._k||[];}};return k;}
function haritaKur(id,x){const h={...x,id,v:0,_c:null,get cizim(){if(!h._c&&!h.hata&&!h.is)h.is=apiJson("harita/"+id).then(v=>{h._c=v.katmanlar;h.hata=null;},e=>{h.hata=e.message;}).finally(()=>{h.v++;h.is=null;tazele();});return h._c;}};return h;}
async function projeOku(){
  const p=await apiJson("proje");PROJE=p;
  for(const k in KATMAN)delete KATMAN[k];for(const k in HARITA)delete HARITA[k];
  for(const k in p.katmanlar)KATMAN[k]=katmanKur(k,p.katmanlar[k]);
  for(const k in p.haritalar)HARITA[k]=haritaKur(k,p.haritalar[k]);
  disBagla();VS++;
}
function disBagla(){for(const k in DIS.kat)KATMAN[k]??=DIS.kat[k];for(const k in DIS.har)HARITA[k]??=DIS.har[k];}
const okunuyor=s=>{const k=katmanAl(s);if(k&&!k._k&&!k.hata&&!k.is)void k.kayit;return!!k&&!k._k&&!k.hata;};
const veriDurum=(s,yok)=>!s?"Veri bağlı değil":!katmanAl(s)?"Bu katman QGIS projesinde yok":katmanAl(s).hata?katmanAl(s).hata:okunuyor(s)?window.SITE?"Yükleniyor":"QGIS'ten okunuyor":yok||"Kayıt yok";
const veriAl=(app,s)=>app.veri[kok1(s)]||{gizli:[],adlar:{},gorunum:[]};
function veriHazirla(a){
  a.veri??={};a.popup??={};for(const s in KATMAN)a.veri[s]??={gizli:[],adlar:{},gorunum:[]};
  for(const s of bolgeler(a))for(const w of Object.values(s.oge||{})){
    const y=w.ayar;if(!y)continue;
    if(w.tur==="suzgec"){if(!Array.isArray(y.kosul)){y.kosul=y.alan?[{alan:y.alan}]:[];delete y.alan;}if(w.ad==="Süzgeç")w.ad="Filtre";if(y.etiket==="Süzgeç")delete y.etiket;}
    if(w.tur==="cubuk"&&!Array.isArray(y.ogeler)){y.ogeler=(y.icerik||[]).filter(t=>W[t]).map(t=>cubukYeni(t,y.kaynak,y.hedef));delete y.icerik;delete y.kaynak;}
    if(w.tur==="harita"&&y.arac==="yok"){y.araclar=[];delete y.arac;}
    if(w.tur==="grafik"&&y.ters!=null){if(y.ters)y.duzen="kucuk";delete y.ters;}
  }
}
function cubukYeni(tur,kaynak,hedef){
  const ayar=varsayilan(tur,{...kopya(W[tur].ayar||{}),...("kaynak"in(W[tur].ayar||{})?{kaynak:kaynak||null}:{}),...(hedef?{hedef}:{})});
  return{id:kimlik("c"),tur,ad:W[tur].ad,ayar,...(W[tur].kod?{kod:W[tur].kod(ayar.kaynak)}:{}),eylem:hedef&&["grafik","tablo","liste"].includes(tur)?[{olay:"secim",yap:"yakinlas",hedef}]:[]};
}
function varsayilan(tur,a,src){
  if(tur==="cubuk"&&Array.isArray(a.icerik)){a.ogeler=a.icerik.filter(t=>W[t]).map(t=>cubukYeni(t,a.kaynak||src,a.hedef));delete a.icerik;delete a.kaynak;}
  if(tur==="karsilastir"){const l=Object.keys(HARITA);a.harita??=l[0];a.harita2??=l[1]||l[0];return a;}
  if(!("kaynak"in a))return a;
  const zor=!["metin","gorsel","dugme","kart","gomme","slayt"].includes(tur);
  if(zor)a.kaynak=a.kaynak||src||Object.keys(KATMAN)[0]||null;const s=a.kaynak,A=alanlar(s),n=sayilar(s),m=metinler(s);if(!katmanAl(s))return a;
  for(const k of["alan2","grup","bol","x","y","deger2","resimAlan","sagAlan"])if(a[k]&&!A[a[k]])delete a[k];
  for(const k of["ekler","araAlan"])if(Array.isArray(a[k]))a[k]=a[k].filter(x=>A[x]);
  if(tur==="suzgec"){a.kosul=(Array.isArray(a.kosul)?a.kosul:[]).filter(k=>A[k?.alan]);if(!a.kosul.length)a.kosul=[{alan:n[0]||m[0]||"ad"}];}
  if(["gosterge","grafik"].includes(tur)){if(!A[a.alan])a.alan=n[0]||"ad";if(!n.length&&a.islem!=="farkli")a.islem="adet";}
  if(tur==="grafik"){a.x??=n[0];a.y??=n[1]||n[0];a.grup??=m[0]||"ad";if(!n.length)a.kategori="grup";}
  if(Array.isArray(a.alanlar)){a.alanlar=a.alanlar.filter(x=>A[x]);if(!a.alanlar.length)a.alanlar=[...(tur==="tablo"?["ad"]:[]),...n.slice(0,4),...m.slice(0,n.length?1:4)];}
  if(tur==="liste"){if(a.alt==null||[...String(a.alt).matchAll(/\{(\w+)/g)].some(x=>!A[x[1]]))a.alt=n[0]?`{${n[0]}|sayi}`:m[0]?`{${m[0]}}`:"";if([...String(a.ust||"").matchAll(/\{(\w+)/g)].some(x=>!A[x[1]]))delete a.ust;if(!A[a.sirala])a.sirala="ad";}
  if(tur==="zaman"&&!A[a.alan]){const t=Object.keys(A).find(k=>A[k].tip==="tarih")||n.find(k=>/yil|year|tarih/i.test(k));if(t)a.alan=t;else delete a.alan;}
  for(const k of["sartAlan","tercihAlan"])if(a[k]&&!A[a[k]])delete a[k];
  if(tur==="puanla"){a.olcut=(a.olcut||[]).filter(o=>A[o.alan]);if(!a.olcut.length)a.olcut=n.slice(0,3).map(x=>({alan:x,yon:"yuksek",agirlik:50}));}
  return a;
}

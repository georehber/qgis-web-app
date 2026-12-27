const KENDI={l:[],okundu:false};
const KOD_BOY=5e6,KODANAHTAR=["html","css","js","json"];
const kendiAl=async()=>{try{KENDI.l=(await apiJson("widgetlar")).map(x=>{try{return paketDuz(x);}catch{return null;}}).filter(Boolean);KENDI.okundu=true;}catch(e){bildirim("Kendi widget'ların okunamadı: "+e.message);}if(app)solCiz();};
const paketAd=(s,n=80)=>String(s??"").replace(/[\x00-\x1f]+/g," ").trim().slice(0,n);
function widgetDuz(w,ic){
  if(!w||typeof w!=="object"||!W[w.tur])throw Error("Bu widget daha yeni bir sürümle hazırlanmış ya da tanınmıyor");
  const nes=x=>x&&typeof x==="object"&&!Array.isArray(x)?kopya(x):{},y={tur:w.tur,ad:paketAd(w.ad)||W[w.tur].ad,ayar:nes(w.ayar),gor:nes(w.gor),eylem:(Array.isArray(w.eylem)?w.eylem:[]).filter(e=>e&&typeof e==="object"&&OLAY[e.olay]).map(kopya)};
  if(w.tur==="ozel"){const k=nes(w.kod);y.kod=Object.fromEntries(KODANAHTAR.map(a=>[a,typeof k[a]==="string"?k[a]:""]));if(w.ag===false)y.ag=false;}
  if(ic&&(SIMGELER.includes(w.ikon)||W[w.ikon]))y.ikon=w.ikon;
  if(ic){for(const k of["w","h"])if(Number.isFinite(w[k]))y[k]=w[k];if(w.acik)y.acik=true;}
  if(W[w.tur].kap){if(ic)throw Error("Kapların içine kap konamaz");y.ayar.ogeler=(Array.isArray(y.ayar.ogeler)?y.ayar.ogeler:[]).filter(o=>W[w.tur].kap.includes(o?.tur)).map(o=>widgetDuz(o,true));}
  return y;
}
function paketDuz(p){
  if(!p||typeof p!=="object"||!p.widget)throw Error("Bu bir widget dosyası değil");if(!(p.geowidget>=1))throw Error("Bu bir widget dosyası değil");if(p.geowidget>1)throw Error("Widget daha yeni bir sürümle hazırlanmış, eklentiyi güncelle");
  const w=widgetDuz(p.widget),b=Array.isArray(p.boy)?p.boy:[],sy=(x,v)=>Number.isFinite(x)?Math.max(24,Math.min(2000,Math.round(x))):v;
  return{geowidget:1,id:/^[a-z0-9]{3,40}$/.test(p.id||"")?p.id:kimlik("k"),ad:paketAd(p.ad)||w.ad,aciklama:paketAd(p.aciklama,400),yapan:paketAd(p.yapan),ikon:SIMGELER.includes(p.ikon)?p.ikon:"",boy:[sy(b[0],W[w.tur].boy[0]),sy(b[1],W[w.tur].boy[1])],widget:w};
}
function bagsiz(w){
  const y=kopya(w),a=y.ayar;for(const k of["hedef","harita","harita2","gorunum","yolKaynak","engel"])delete a[k];if("kaynak"in a)a.kaynak=null;
  for(const k of["sekmeler","kaynaklar"])if(Array.isArray(a[k]))a[k].forEach(g=>{g.kaynak=null;});
  y.eylem=y.eylem.filter(e=>["baglanti","temizle"].includes(e.yap));if(a.ogeler)a.ogeler=a.ogeler.map(bagsiz);return y;
}
function bagla(w,kay,hr){
  const a=w.ayar;w.eylem=w.eylem.filter(e=>[].concat(e.hedef||[]).every(q=>tumOge(app).some(([x])=>x.id===q)||app.sayfalar.some(s=>s.id===q)));
  if("kaynak"in a&&!katmanAl(a.kaynak)&&(a.kaynak!==null||!["metin","gorsel","dugme","kart","gomme","slayt"].includes(w.tur)))a.kaynak=kay||null;
  if(a.yolKaynak&&!katmanAl(a.yolKaynak))delete a.yolKaynak;if(Array.isArray(a.engel))a.engel=a.engel.filter(g=>katmanAl(g?.kaynak));
  for(const k of["sekmeler","kaynaklar"])if(Array.isArray(a[k])){a[k]=a[k].filter(g=>g&&typeof g==="object");a[k].forEach(g=>{if(!katmanAl(g.kaynak))g.kaynak=kay||null;});}
  for(const k of["harita","harita2"])if(a[k]&&!HARITA[a[k]])delete a[k];if(w.tur==="harita")a.harita??=null;
  if(a.hedef&&!tumOge(app).some(([x])=>x.id===a.hedef))delete a.hedef;if(!a.hedef&&hr&&hedefliMi(w.tur))a.hedef=hr;
  if(w.tur==="ozel")for(const f of ozelForm(w)){const A=alanlar(a.kaynak),v=a[f.k]??f.v;if(f.t==="alan"&&!A[v])a[f.k]=ilkSayi(a.kaynak)||"ad";if(f.t==="alanlar"&&Array.isArray(v))a[f.k]=v.filter(x=>A[x]);}
  else varsayilan(w.tur,a,kay);
  if(a.ogeler)a.ogeler=a.ogeler.map(o=>({...bagla(o,kay,hr),id:kimlik("c")}));return w;
}
function kendiKur(p,kay,hr){const w=bagla(kopya(p.widget),kay,hr);w.id=kimlik();w.kutup=p.id;return w;}
const kendiYaz=async p=>{const q=paketDuz(p);await api("widget?id="+q.id,{method:"POST",body:JSON.stringify(q)});const i=KENDI.l.findIndex(x=>x.id===q.id);if(i>=0)KENDI.l[i]=q;else KENDI.l.push(q);if(app)solCiz();yedekSirala();return q;};
const cekirdekW=w=>{const y=kopya(w._o?{...w._o,gor:w._o.gor||{}}:w);for(const k of["id","asil","kutup","_o"])delete y[k];return y;};
function kendiForm(p,baslik,son){
  const ad=h("input",{value:p.ad,maxlength:80}),ac_=h("textarea",{rows:3,value:p.aciklama||"",maxlength:400,placeholder:"Ne işe yarar, hangi veri gerekir"}),yp=h("input",{value:p.yapan||"",maxlength:80,placeholder:"İsteğe bağlı"});let ik=p.ikon||"";const kt=h("div",{class:"al"}),ik1=()=>kt.replaceChildren(h("span",{},"Simge"),ikonSec(ik||p.widget.tur,k=>{ik=k||"";ik1();}));ik1();
  const d=pencere(baslik,h("form",{class:"frm",onsubmit:async e=>{e.preventDefault();if(!ad.value.trim())return ad.focus();try{const q=await kendiYaz({...p,ad:ad.value,aciklama:ac_.value,yapan:yp.value,ikon:ik});d.kapat();son(q);}catch(x){bildirim("Kaydedilemedi: "+x.message);}}},h("label",{},"Ad",ad),h("label",{},"Açıklama",ac_),h("label",{},"Hazırlayan",yp),kt,h("div",{class:"dz"},h("button",{type:"button",class:"b",onclick:()=>d.kapat()},"Vazgeç"),h("button",{class:"b ana1"},"Kaydet"))));ad.select();
}
function kendiSakla(w,r){
  const eski=KENDI.l.find(x=>x.id===(w._o||w).kutup),boy=r?[r.w,r.h]:eski?.boy||W[w.tur].boy,isaret=q=>{(w._o||w).kutup=q.id;isle();sagCiz();bildirim(q.ad+", Kendi widget'larım bölümüne kaydedildi");},yeni=()=>kendiForm({geowidget:1,id:kimlik("k"),ad:w.ad,boy,widget:cekirdekW(w)},"Kendi widget'larıma kaydet",isaret);
  if(!eski)return yeni();
  const p=pencere("Kendi widget'larıma kaydet",h("div",{class:"frm"},h("p",{},`Bu widget "${eski.ad}" adıyla kayıtlı.`),h("div",{class:"dz"},h("button",{class:"b",onclick:()=>{p.kapat();yeni();}},"Yeni widget olarak kaydet"),h("button",{class:"b ana1",onclick:async()=>{try{const q=await kendiYaz({...eski,boy,widget:cekirdekW(w)});p.kapat();isaret(q);}catch(x){bildirim("Kaydedilemedi: "+x.message);}}},"Kayıtlı olanı güncelle"))));
}
OZEL_SABLON.bos[1]=()=>({json:'{\n  "ad": "Yeni widget",\n  "ayarlar": [\n    { "k": "baslik", "t": "metin", "ad": "Başlık", "v": "Başlık" }\n  ]\n}',html:'<h4 id="baslik"></h4>\n<p id="yazi"></p>',css:"h4 { margin: 0 0 8px; }\np { margin: 0; }",js:'document.querySelector("#baslik").textContent = geo.ayar.baslik;\n\ngeo.veri((kayitlar, secili) => {\n  document.querySelector("#yazi").textContent = kayitlar.length + " kayıt";\n});'});
function kendiYeni(){
  let sec_="bos";const sb=Object.entries(OZEL_SABLON).map(([k,[ad,f]])=>[k,ad,f]).sort((a,b)=>(b[0]==="bos")-(a[0]==="bos")),ad=h("input",{placeholder:"Örneğin: İl kartı",maxlength:80}),kt=h("div",{class:"grp sar"}),ciz=()=>kt.replaceChildren(...sb.map(([k,a])=>h("button",{type:"button","aria-pressed":String(k===sec_),onclick:()=>{sec_=k;ciz();}},a)));ciz();
  const d=pencere("Yeni widget",h("form",{class:"frm",onsubmit:async e=>{e.preventDefault();const s=sb.find(x=>x[0]===sec_),kay=Object.keys(KATMAN)[0]||null,a=paketAd(ad.value)||"Yeni widget";try{const q=await kendiYaz({geowidget:1,id:kimlik("k"),ad:a,boy:W.ozel.boy,widget:{tur:"ozel",ad:a,ayar:{kaynak:null},gor:{},eylem:[],kod:s[2](kay)}});d.kapat();ekle("ozel",null,null,q);D.kod=true;D.kodSek="js";hepsi();bildirim(a+" sayfaya eklendi, kodu altta açık");}catch(x){bildirim("Kaydedilemedi: "+x.message);}}},h("label",{},"Ad",ad),h("div",{class:"al"},h("span",{},"Başlangıç"),kt),h("p",{class:"ac"},"Widget HTML, CSS ve JavaScript ile yazılır. Kodu değiştirdikten sonra sağ panelden kayıtlı olanı güncelleyebilirsin. İstediğin kadar widget kaydedilir."),h("div",{class:"dz"},h("button",{class:"b ana1"},"Oluştur"))));ad.focus();
}
const akis=async(b,f)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(f)).arrayBuffer());
async function paketKod(p){const u=await akis(new TextEncoder().encode(JSON.stringify(p)),new CompressionStream("deflate-raw"));let t="";for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode(...u.subarray(i,i+8192));return"gw1."+btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
async function kodPaket(s){
  const m=/gw1\.([\w-]+)/.exec(s.replace(/\s+/g,""));if(!m)throw Error("Paylaşım kodu bulunamadı. Kod gw1. ile başlar.");let u;
  try{u=Uint8Array.from(atob(m[1].replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));}catch{throw Error("Paylaşım kodu eksik kopyalanmış");}
  const o=new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(),par=[];let n=0;
  try{for(;;){const{done,value}=await o.read();if(done)break;n+=value.length;if(n>KOD_BOY)throw Error("buyuk");par.push(value);}return paketDuz(JSON.parse(await new Blob(par).text()));}catch(e){o.cancel().catch(()=>{});throw Error(e.message==="buyuk"?"Widget çok büyük":/widget|sürüm|kap|container|version/i.test(e.message)?e.message:"Paylaşım kodu eksik ya da bozuk");}
}
const paketYazi=t=>{let j;if(t.length>KOD_BOY)throw Error("Widget çok büyük");try{j=JSON.parse(t);}catch{throw Error("Bu bir widget dosyası değil");}return paketDuz(j);};
function kaynakAdres(s){const u=new URL(s);let m;if(u.protocol!=="https:")throw Error("Adres https:// ile başlamalı");if(u.hostname==="github.com"&&(m=/^\/([^/]+\/[^/]+)\/(?:blob|raw)\/(.+)$/.exec(u.pathname)))return`https://raw.githubusercontent.com/${m[1]}/${m[2]}`;if(u.hostname==="gist.github.com"&&(m=/^\/([^/]+\/[0-9a-f]+)/.exec(u.pathname)))return`https://gist.githubusercontent.com/${m[1]}/raw`;return u.href;}
async function yazidanPaket(s){
  s=s.trim();if(!s)throw Error("Önce kodu ya da adresi yapıştır");if(/gw1\./.test(s))return kodPaket(s);if(s[0]==="{")return paketYazi(s);
  if(!/^https?:\/\//i.test(s))throw Error("Bu bir paylaşım kodu ya da web adresi değil");let c;try{c=await fetch(kaynakAdres(s),{credentials:"omit",referrerPolicy:"no-referrer"});}catch(e){throw Error(/https/.test(e.message)?e.message:"Adrese ulaşılamadı. Dosyayı indirip dosya olarak ekle.");}
  if(!c.ok)throw Error("Adreste dosya bulunamadı ("+c.status+")");const t=await c.text();return/^\s*gw1\./.test(t)?kodPaket(t):paketYazi(t);
}
async function kendiPaylas(p){
  const q=paketDuz({...p,widget:bagsiz(p.widget)}),kod=await paketKod(q),uzun=kod.length>30000,ta=h("textarea",{class:"pkod",rows:4,readonly:true,value:uzun?"":kod,"aria-label":"Paylaşım kodu",onfocus:e=>e.target.select()});
  const d=pencere("Paylaş: "+p.ad,h("div",{class:"frm"},h("p",{},"Arkadaşın soldaki Ekle bölümünde \"Arkadaştan al\" düğmesine basıp kodu yapıştırır ya da dosyayı seçer."),uzun?h("p",{class:"uy"},ikon("uyari",16),"İçinde görsel ya da uzun kod olduğu için paylaşım kodu çok uzun. Dosya olarak gönder."):[h("label",{},"Paylaşım kodu",ta),h("button",{class:"b ana1",onclick:async()=>{try{await navigator.clipboard.writeText(kod);bildirim("Paylaşım kodu kopyalandı");}catch{ta.focus();bildirim("Kod seçildi, Ctrl+C ile kopyala");}}},ikon("cogalt",16),"Kodu kopyala")],
    h("button",{class:"b"+(uzun?" ana1":""),onclick:()=>indir(new Blob([JSON.stringify(q,null,2)],{type:"application/json"}),q.ad.replace(/[\\/:*?"<>|]+/g," ").trim()+".geowidget")},ikon("indir",16),"Dosya olarak indir"),...(kodAlan(p.widget).length?[h("p",{class:"uy"},ikon("uyari",16),"Kod şu alan adlarını doğrudan kullanıyor: "+[...new Set(kodAlan(p.widget))].join(", ")+". Arkadaşının katmanında bu alanlar yoksa widget çalışmaz. Alanı Ayarlar kısmına koyarsan arkadaşın kendi alanını seçer.")]:[]),h("button",{class:"b",onclick:()=>{d.kapat();adresPaylas(p,q);}},ikon("yayin",16),"Kendi GitHub hesabımda paylaş, adres al"),h("p",{class:"ac"},"Katman verilerin ve harita bağlantıların gönderilmez. Widget'ın yazıları, görselleri, kodu ve ayarları gider.")));
}
const disVar=w=>w.tur==="gomme"||(w.ayar.ogeler||[]).some(disVar);
const kodAlan=w=>[...(w.tur==="ozel"&&katmanAl(w.ayar.kaynak)?Object.keys(alanlar(w.ayar.kaynak)).filter(k=>k!=="ad"&&new RegExp(`["'\`.]${k}(?!\\w)`).test(w.kod.js)):[]),...(w.ayar.ogeler||[]).flatMap(kodAlan)];
const ozelVar=w=>w.tur==="ozel"||(w.ayar.ogeler||[]).some(ozelVar);
const agAyar=(w,v)=>{if(w.tur==="ozel"){if(v)delete w.ag;else w.ag=false;}(w.ayar.ogeler||[]).forEach(o=>agAyar(o,v));return w;};
function kendiAlPencere(){
  const ta=h("textarea",{class:"pkod",rows:4,placeholder:"gw1. ile başlayan kod ya da https:// ile başlayan adres","aria-label":"Paylaşım kodu ya da adres"}),ht=h("p",{class:"uy",hidden:true,role:"alert"}),on=h("div",{class:"frm ic0"}),dn=async f=>{ht.hidden=true;on.replaceChildren();try{goster(await f());}catch(e){ht.replaceChildren(ikon("uyari",16),e.message);ht.hidden=false;}};
  const goster=p=>{
    const t=h("input",{type:"checkbox"}),v=KENDI.l.find(x=>x.id===p.id),kodlar=[p.widget,...(p.widget.ayar.ogeler||[])].filter(w=>w.tur==="ozel");
    const al=async(koy_,yer_)=>{try{agAyar(p.widget,t.checked);if(!yer_&&v)p.id=kimlik("k");const q=await kendiYaz(p);d.kapat();if(koy_)ekle(q.widget.tur,null,null,q);bildirim(q.ad+" kendi widget'larına eklendi");}catch(e){bildirim("Kaydedilemedi: "+e.message);}};
    on.replaceChildren(h("div",{class:"kwo"},ikon(p.ikon||p.widget.tur,24),h("div",{},h("b",{},p.ad),h("small",{},W[p.widget.tur].ad+(p.yapan?", hazırlayan: "+p.yapan:"")))),...(p.aciklama?[h("p",{},p.aciklama)]:[]),
      ...(ozelVar(p.widget)?[h("p",{class:"uy"},ikon("uyari",16),"Bu widget başkasının yazdığı kodu çalıştırır ve bağladığın katmanın kayıtlarını görebilir. Yalnızca tanıdığın kişiden al."),h("details",{},h("summary",{},"Koduna bak"),...kodlar.flatMap(w=>["js","html","css"].filter(k=>w.kod[k]).map(k=>h("pre",{class:"hm"},w.kod[k])))),h("label",{class:"kl"},t,"İnternetten içerik almasına izin ver")]:[]),
      ...(disVar(p.widget)?[h("p",{class:"uy"},ikon("uyari",16),"Bu widget içinde dışarıdan bir site ya da gömme kodu açılır.")]:[]),h("div",{class:"dz"},v?h("button",{class:"b",onclick:()=>al(false,true)},"Kayıtlı olanın yerine koy"):h("button",{class:"b",onclick:()=>al(false)},"Yalnızca kaydet"),h("button",{class:"b ana1",onclick:()=>al(true)},v?"Ayrı kaydet ve sayfaya ekle":"Kaydet ve sayfaya ekle")));on.scrollIntoView({block:"nearest"});
  };
  const d=pencere("Arkadaştan widget al",h("div",{class:"frm"},h("label",{},"Paylaşım kodu ya da web adresi",ta),h("div",{class:"dz bas"},h("button",{class:"b ana1",onclick:()=>dn(()=>yazidanPaket(ta.value))},"Aç"),h("label",{class:"b dsy"},ikon("dosya",16),"Dosya seç",h("input",{type:"file",accept:".geowidget,.json","aria-label":"Widget dosyası",onchange:e=>{const f=e.target.files[0];e.target.value="";if(f)dn(async()=>{if(f.size>KOD_BOY)throw Error("Widget çok büyük");return paketYazi(await f.text());});}}))),ht,on));ta.focus();
}
function kendiKutu(q){
  const l=KENDI.l.filter(p=>(p.ad+" "+p.aciklama).toLocaleLowerCase("tr").includes(q)).sort((a,b)=>a.ad.localeCompare(b.ad,"tr"));if(q&&!l.length)return"";
  return h("section",{class:"wgr"},h("div",{class:"bs"},h("h3",{},"Kendi widget'larım")),l.length>0&&h("div",{class:"wks"},l.map(p=>h("div",{class:"wkk"},h("button",{class:"wks1",title:p.aciklama||p.ad,onpointerdown:e=>surukEkle(e,p.widget.tur,p),onkeydown:e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();ekle(p.widget.tur,null,null,p);}}},ikon(p.ikon||p.widget.tur,22),h("span",{},p.ad)),h("button",{class:"b ik1",title:p.ad+" işlemleri",onclick:e=>menuAc(e,[["Paylaş",()=>kendiPaylas(p)],["Ad ve açıklama",()=>kendiForm(p,"Widget bilgileri",()=>bildirim("Kaydedildi"))],["Kopyasını yap",()=>kendiYaz({...kopya(p),id:kimlik("k"),ad:p.ad+" kopya"}).catch(x=>bildirim(x.message))],["Sil",()=>kendiSil(p),"Sayfadakiler kalır"]])},ikon("nokta",15))))),
    !q&&!l.length&&h("p",{class:"ac"},"Yazdığın ya da ayarladığın widget'lar burada birikir, bütün projelerde kullanılır."),!q&&h("div",{class:"dik"},h("button",{class:"b tamb",onclick:kendiYeni},ikon("ozel",16),"Yeni widget yaz"),h("button",{class:"b tamb",onclick:kendiAlPencere},ikon("indir",16),"Arkadaştan al"),h("button",{class:"b tamb",onclick:yedekPencere},ikon("yayin",16),"GitHub yedeği")));
}
function kendiSil(p){const d=pencere("Widget silinsin mi?",h("div",{class:"frm"},h("p",{},`"${p.ad}" kendi widget'larından silinir. Bu geri alınamaz. Sayfalara eklenmiş olanlar kalır.`),h("div",{class:"dz"},h("button",{class:"b",onclick:()=>d.kapat()},"Vazgeç"),h("button",{class:"b ana1",onclick:async()=>{try{await api("widgetsil?id="+p.id,{method:"POST",body:""});KENDI.l=KENDI.l.filter(x=>x.id!==p.id);d.kapat();solCiz();yedekSirala();}catch(e){bildirim("Silinemedi: "+e.message);}}},"Sil"))));}

const kapali1=new Set();let tasinan=null;
const icSec=(w,oid)=>{if(D.secili!==w.id)sec1(w.id);cubukSec(w,oid);};
const kimlikTasi=(e,y)=>tumOge(app).forEach(([x])=>{for(let i=x.eylem.length;i--;){const v=x.eylem[i];if(![].concat(v.hedef||[]).includes(e))continue;if(v.yap==="git"||!y)x.eylem.splice(i,1);else v.hedef=y;}});
const ogeYok=(s,id)=>{delete s.oge[id];Object.values(s.duzen).forEach(d=>delete d.yer[id]);};
function icSil(w,oid){const l=w.ayar.ogeler,i=l.findIndex(o=>o.id===oid);if(i<0)return;const ad=l[i].ad;l.splice(i,1);kimlikTasi(w.id+"_"+oid,null);D.cbo=null;D.rt.duz=null;cubukTazele(w.id);isle();hepsi();bildirim((ad||"Öğe")+" silindi, Ctrl+Z ile geri al");}
const icPaket=(p,kay,hr)=>{const o=kendiKur(p,kay,hr);o.id=kimlik("c");return o;};
const kaplar=(s,tur)=>Object.values(s.oge).filter(k=>W[k.tur].kap?.includes(tur));
function iceAl(id,kap,sira){
  const s=sayfa(),w=s.oge[id];if(!w||w===kap)return;if(!W[kap.tur].kap?.includes(w.tur))return bildirim(`${W[w.tur].ad}, ${kap.ad} içine konamaz`);
  const o={id:kimlik("c"),tur:w.tur,ad:w.ad,ayar:w.ayar,eylem:w.eylem,gor:w.gor};for(const k of["kod","ag","kutup","asil"])if(w[k]!==undefined)o[k]=w[k];const l=kap.ayar.ogeler??=[];
  ogeYok(s,id);l.splice(sira??l.length,0,o);kimlikTasi(id,kap.id+"_"+o.id);D.secili=kap.id;D.cbo=null;cubukTazele(kap.id);isle();hepsi();icSec(kap,o.id);
}
function disaAl(kap,oid){
  const s=sayfa(),l=kap.ayar.ogeler,i=l.findIndex(o=>o.id===oid);if(i<0)return;const o=l.splice(i,1)[0],w={id:kimlik(),tur:o.tur,ad:o.ad,ayar:o.ayar,gor:o.gor||{},eylem:o.eylem||[]};for(const k of["kod","ag","kutup","asil"])if(o[k]!==undefined)w[k]=o[k];
  s.oge[w.id]=w;const E=EKRAN[D.ekran],d=duzen(s,D.ekran),r=d.yer[kap.id]||{x:0,y:0},g=Math.min(o.w||W[o.tur].boy[0],E.w-16),y=Math.min(o.h||W[o.tur].boy[1],d.h);
  d.yer[w.id]={x:Math.max(0,Math.min(r.x+24,E.w-g)),y:Math.max(0,Math.min(r.y+24,d.h-y)),w:g,h:y,ax:"sol",ay:"ust"};kimlikTasi(kap.id+"_"+oid,w.id);D.cbo=null;D.rt.duz=null;cubukTazele(kap.id);D.secili=w.id;isle();hepsi();
}
function icTasi(a,oid,b,sira){
  const l=a.ayar.ogeler,i=l.findIndex(o=>o.id===oid);if(i<0)return;const o=l[i];if(!W[b.tur].kap.includes(o.tur))return bildirim(`${W[o.tur].ad}, ${b.ad} içine konamaz`);
  const h_=b.ayar.ogeler??=[];let j=sira??h_.length;l.splice(i,1);if(a===b&&i<j)j--;h_.splice(j,0,o);if(a!==b)kimlikTasi(a.id+"_"+oid,b.id+"_"+oid);D.secili=b.id;D.cbo=null;cubukTazele(a.id);cubukTazele(b.id);isle();hepsi();icSec(b,oid);
}
function birak(e,kap,sira){e.preventDefault();e.stopPropagation();e.currentTarget.classList.remove("ust1","ust2");const t=tasinan;tasinan=null;if(!t)return;if(kap)return t.kap?icTasi(t.kap,t.id,kap,sira):iceAl(t.id,kap,sira);if(t.kap)disaAl(t.kap,t.id);}
const suruk1=(t,kap,sira,ic)=>({draggable:"true",ondragstart:e=>{e.stopPropagation();tasinan=t;e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","");},ondragend:()=>{tasinan=null;},ondragover:e=>{if(!tasinan||tasinan.id===t.id||!kap&&!tasinan.kap)return;e.preventDefault();e.stopPropagation();e.currentTarget.classList.add(ic?"ust1":"ust2");},ondragleave:e=>e.currentTarget.classList.remove("ust1","ust2"),ondrop:e=>birak(e,kap,sira)});
function ogeAgac(id,s,d){
  const w=s.oge[id],r=d.yer[id],kp=W[w.tur].kap,l=kp?w.ayar.ogeler||[]:[],ac_=!kapali1.has(id),hd=kaplar(s,w.tur).filter(k=>k!==w);
  const ust=h("div",{class:"sr"+(id===D.secili&&!D.cbo?" sec":""),...suruk1({id},kp?w:null,undefined,false)},kp?h("button",{class:"b ik1 agk"+(ac_?" ac1":""),title:ac_?"Daralt":"İçindekileri göster","aria-expanded":String(ac_),onclick:()=>{ac_?kapali1.add(id):kapali1.delete(id);solCiz();}},ikon("sagok",13)):null,ikon(w.tur,16),h("button",{class:"sra",onclick:()=>sec1(id)},w.ad,kp&&h("small",{}," "+l.length)),r.sabit&&ikon("igne",14),kp&&h("button",{class:"b ik1",title:w.ad+" içine widget ekle",onclick:e=>{const q=e.currentTarget.getBoundingClientRect();e.stopPropagation();sec1(id);kapali1.delete(id);cubugaEkle({stopPropagation(){},currentTarget:{getBoundingClientRect:()=>q}},w);}},ikon("ekle",15)),
    r.kilit&&h("button",{class:"b ik1",title:"Kilidi aç","aria-pressed":"true",onclick:()=>{r.kilit=false;isle();hepsi();}},ikon("kilit",15)),h("button",{class:"b ik1",title:w.ad+" işlemleri",onclick:e=>menuAc(e,[["Yeniden adlandır",()=>adSor("Öğe adı",w.ad,v=>{w.ad=v;})],[r.kilit?"Kilidi aç":"Kilitle",()=>{r.kilit=!r.kilit;isle();hepsi();}],["Öne al",()=>{delete d.yer[id];d.yer[id]=r;isle();sahne=null;hepsi();}],...hd.map(k=>[`İçine taşı: ${k.ad}`,()=>iceAl(id,k)]),["Kendi widget'larıma kaydet",()=>kendiSakla(w,r)],["Sil",()=>{sec1(id);silo();}]])},ikon("nokta",15)));
  if(!kp||!ac_)return[ust];
  return[ust,h("div",{class:"agc"},l.length?l.map((o,i)=>h("div",{class:"sr"+(id===D.secili&&D.cbo===o.id?" sec":""),...suruk1({id:o.id,kap:w},w,i,true)},ikon(o.ikon||o.tur,15),h("button",{class:"sra",onclick:()=>icSec(w,o.id)},o.ad||W[o.tur].ad),h("button",{class:"b ik1",title:(o.ad||W[o.tur].ad)+" işlemleri",onclick:e=>menuAc(e,[["Yeniden adlandır",()=>adSor("Öğe adı",o.ad,v=>{o.ad=v;cubukTazele(id);})],i>0&&["Yukarı al",()=>icTasi(w,o.id,w,i-1)],i<l.length-1&&["Aşağı al",()=>icTasi(w,o.id,w,i+2)],["Dışarı çıkar",()=>disaAl(w,o.id)],...kaplar(s,o.tur).filter(k=>k!==w).map(k=>[`İçine taşı: ${k.ad}`,()=>icTasi(w,o.id,k)]),["Kendi widget'larıma kaydet",()=>kendiSakla(cubukOge(w).find(x=>x._o.id===o.id))],["Sil",()=>icSil(w,o.id)]])},ikon("nokta",15)))):h("p",{class:"yok"},"İçi boş"))];
}

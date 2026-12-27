function crc(b){let c=~0;for(const x of b){c^=x;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xedb88320:0);}return~c>>>0;}
function zipYaz(dosya){
  const e=new TextEncoder(),par=[],dizin=[];let yer=0;
  const n=new Date(),saat=n.getHours()<<11|n.getMinutes()<<5|n.getSeconds()>>1,gun=n.getFullYear()-1980<<9|n.getMonth()+1<<5|n.getDate();
  for(const[ad,ic]of dosya){
    const a=e.encode(ad),d=typeof ic==="string"?e.encode(ic):ic,c=crc(d);
    const bas=(imza,ek)=>{const v=new DataView(new ArrayBuffer(ek?46:30));let o=0;const w2=x=>{v.setUint16(o,x,true);o+=2;},w4=x=>{v.setUint32(o,x,true);o+=4;};w4(imza);if(ek)w2(20);w2(20);w2(0x800);w2(0);w2(saat);w2(gun);w4(c);w4(d.length);w4(d.length);w2(a.length);w2(0);if(ek){w2(0);w2(0);w2(0);w4(0);w4(yer);}return new Uint8Array(v.buffer);};
    dizin.push(bas(0x02014b50,true),a);const b=bas(0x04034b50);par.push(b,a,d);yer+=b.length+a.length+d.length;
  }
  const boy=dizin.reduce((t,x)=>t+x.length,0),s=new DataView(new ArrayBuffer(22));
  s.setUint32(0,0x06054b50,true);s.setUint16(8,dosya.length,true);s.setUint16(10,dosya.length,true);s.setUint32(12,boy,true);s.setUint32(16,yer,true);
  return new Blob([...par,...dizin,new Uint8Array(s.buffer)],{type:"application/zip"});
}
async function zipOku(tampon){
  const v=new DataView(tampon),u=new Uint8Array(tampon),out={};let i=u.length-22;
  while(i>=0&&v.getUint32(i,true)!==0x06054b50)i--;
  if(i<0)throw Error("Bu dosya .geoapp değil ya da bozuk.");
  let p=v.getUint32(i+16,true);const td=new TextDecoder();
  for(let n=v.getUint16(i+10,true);n--;){
    if(v.getUint32(p,true)!==0x02014b50)throw Error("Dosya dizini bozuk.");
    const yon=v.getUint16(p+10,true),boy=v.getUint32(p+20,true),al=v.getUint16(p+28,true),yer=v.getUint32(p+42,true),ad=td.decode(u.subarray(p+46,p+46+al));
    const b=yer+30+v.getUint16(yer+26,true)+v.getUint16(yer+28,true);let d=u.slice(b,b+boy);
    if(yon===8)d=new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    out[ad]=d;p+=46+al+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  }
  return out;
}
const KODDOSYA={html:"widget.html",css:"widget.css",js:"widget.js",json:"widget.json"};
function geoappYaz(app,veri){
  const a=kopya(app),d=[];
  for(const s of bolgeler(a))for(const w of Object.values(s.oge)){
    if(w.kod){for(const k in KODDOSYA)d.push([`widgets/${w.id}/${KODDOSYA[k]}`,w.kod[k]||""]);w.kod=true;}
    const m=/^data:image\/(\w+)[^,]*;base64,(.*)$/.exec(w.ayar.resim||"");
    if(m){const ad=`images/${w.id}.${m[1]}`;d.push([ad,Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))]);w.ayar.resim=ad;}
  }
  if(veri)d.push(...veri.filter(([x])=>x!=="veri/uygulama.json"));
  return zipYaz([["app.json",JSON.stringify(a,null,2)],...d]);
}
async function geoappOku(tampon,hedef){
  const z=await zipOku(tampon),td=new TextDecoder();
  if(!z["app.json"])throw Error("Dosyada app.json yok.");
  const a=JSON.parse(td.decode(z["app.json"]));
  if(!(a.bicim>=1)||!Array.isArray(a.sayfalar)||!a.sayfalar.length)throw Error("app.json tanınmadı.");
  if(a.bicim>1)throw Error("Dosya daha yeni bir sürümle kaydedilmiş.");
  disYukle(z,hedef);
  for(const s of bolgeler(a))for(const w of Object.values(s.oge)){
    w.ayar??={};w.gor??={};w.eylem??=[];if(!W[w.tur])throw Error("Bilinmeyen widget: "+w.tur);
    if(w.kod===true){w.kod={};for(const k in KODDOSYA)w.kod[k]=td.decode(z[`widgets/${w.id}/${KODDOSYA[k]}`]||new Uint8Array());}
    const r=w.ayar?.resim;
    if(typeof r==="string"&&r.startsWith("images/")){const u=z[r]||new Uint8Array();let t="";for(const c of u)t+=String.fromCharCode(c);w.ayar.resim=`data:image/${r.split(".").pop()};base64,${btoa(t)}`;}
  }
  return a;
}
function kullanilan(app){
  const out={},ekle=(s,...a)=>{s=kok1(s);if(!s||!KATMAN[s])return;(out[s]??=new Set(["ad"]));a.flat().forEach(x=>x&&Object.hasOwn(alanlar(s),x)&&out[s].add(x));};
  const kodda=(s,t)=>Object.keys(alanlar(s)).filter(k=>new RegExp("(?<!\\w)"+k+"(?!\\w)").test(t));
  for(const[w]of tumOge(app,true)){
    if(W[w.tur].kap)continue;const a=w.ayar;for(const k of vektorler(a.harita2))ekle(k,kodda(k,popupKod(app,k)));
    for(const k of vektorler(a.harita))ekle(k,a.popup===false?[]:kodda(k,popupKod(app,k)),a.ipucuAlan);
    const l=kaynaklari(w),y=JSON.stringify([{...a,resim:null},w.eylem]),sbl=[...y.matchAll(/\{(?:\w+:)?(\w+)(?:\|\w+)?\}/g)].map(m=>m[1]);
    if(a.yolKaynak)ekle(a.yolKaynak,a.hizAlan,a.tekAlan,a.cezaAlan);for(const g of a.engel||[])ekle(g.kaynak);
    if(a.kaynak)ekle(a.kaynak,a.sartAlan,a.tercihAlan,(Array.isArray(a.olcut)?a.olcut:[]).map(o=>o.alan));
    if(a.kaynak)ekle(a.kaynak,a.alan,a.alan2,a.grup,a.bol,a.x,a.y,a.deger2,a.sirala,a.resimAlan,a.sagAlan,a.alanlar||[],a.ekler||[],a.araAlan||[],(a.kosul||[]).map(k=>k.alan));
    for(const g of[...(a.sekmeler||[]),...(a.kaynaklar||[])])ekle(g.kaynak,g.alanlar||[],g.araAlan||[],g.alt);
    for(const k of l)ekle(k,sbl);
    if(w.tur==="bilgi")for(const k of a.tum?tumOge(app,true).flatMap(([x])=>vektorler(x.ayar.harita)):[kok1(a.kaynak)])if(KATMAN[k])ekle(k,a.icerik==="popup"?kodda(k,popupKod(app,k)):k!==kok1(a.kaynak)?Object.keys(alanlar(k)).slice(0,12):[]);
    if(w.kod){ekle(a.kaynak,kodda(a.kaynak,(w.kod.js||"")+(w.kod.html||"")),...ozelForm(w).filter(f=>f.t==="alan").map(f=>a[f.k]??f.v));}
  }
  for(const s in out)for(const g of veriAl(app,s).gorunum)ekle(s,g.alan,g.sirala);
  return out;
}
const konumGerek=a=>new Set(tumOge(a,true).flatMap(([w])=>[...vektorler(w.ayar.harita),...vektorler(w.ayar.harita2),w.ayar.yolKaynak,...(w.ayar.engel||[]).map(g=>g.kaynak),...(["rota","yakinimda","puanla"].includes(w.tur)||w.ayar.gorunur||w.eylem?.some(e=>e.yap==="yakinlas")?kaynaklari(w):[])]).filter(Boolean).map(kok1));
function yayinVeri(app,src){
  const k=kullanilan(app)[src]||new Set(["ad"]),gz=veriAl(app,src).gizli,K=KATMAN[src],yer=konumGerek(app).has(src);
  return{kayit:K.kayit.map(r=>{const o={id:r.id};k.forEach(a=>{if(!gz.includes(a)||a==="ad")o[a]=r[a];});if(yer){if(r.b)o.b=r.b;if(r.c)o.c=r.c;}return o;}),g:yer?K._g||[]:[],toplam:K.toplam,kayip:0,nokta:K.nokta,sade:K.sade};
}
function yayinApp(app){
  const a=kopya(app),k=kullanilan(a);delete a.kilit;delete a.ornek;
  for(const x of["ust","alt"])if(a[x]&&!a[x].acik)delete a[x];
  const sil=w=>{for(const x of["asil","kutup"])delete w[x];(w.ayar.ogeler||[]).forEach(sil);};
  for(const s of bolgeler(a))for(const id in s.oge){if(!Object.values(s.duzen).some(d=>d.yer[id]))delete s.oge[id];else sil(s.oge[id]);}
  const k2=kullanilan(a),v={},p={},ps={};
  for(const s in k2){const e=veriAl(app,s);v[s]={gizli:[],adlar:Object.fromEntries(Object.entries(e.adlar||{}).filter(([x])=>k2[s].has(x)&&!e.gizli.includes(x))),gorunum:e.gorunum.filter(g=>!e.gizli.includes(g.alan)),...(e.sade?{sade:e.sade}:{})};if(a.popup[s]!=null||bolgeler(a).some(x=>Object.values(x.oge).some(w=>[...vektorler(w.ayar.harita),...vektorler(w.ayar.harita2)].includes(s)))){p[s]=popupKod(app,s);ps[s]=popupStil(app,s);}}
  a.veri=v;a.popup=p;a.popstil=ps;return a;
}
async function siteVeri(app1){
  const a=yayinApp(app1),k=kullanilan(a),dosya=[],har=new Set(tumOge(a,true).flatMap(([w])=>[w.ayar.harita,w.ayar.harita2]).filter(x=>HARITA[x]));
  for(const s in k){const K=KATMAN[s];K.kayit;while(K.is)await K.is;if(!K._k)throw Error(K.ad+": "+(K.hata||"okunamadı"));}
  const ham={...a,veri:Object.fromEntries(Object.keys(k).map(s=>[s,{...a.veri[s],gizli:veriAl(app1,s).gizli}]))},kat={},hrt={},ozet=[],uyari=[];
  for(const s in k){
    const K=KATMAN[s],v=yayinVeri(ham,s),gz=ham.veri[s].gizli,alan=Object.fromEntries(Object.entries(K.alan).filter(([x])=>k[s].has(x)&&(!gz.includes(x)||x==="ad"))),t=JSON.stringify(v);
    kat[s]={ad:K.ad,geo:K.geo,alan,adet:v.kayit.length,crs:K.crs,kaynak:K.kaynak};dosya.push([`veri/katman/${s}.json`,t]);
    ozet.push({ad:K.ad,adet:v.kayit.length,alanlar:Object.keys(alan).map(x=>alanAdi(app1,s,x)),gizli:[...k[s]].filter(x=>gz.includes(x)&&x!=="ad").map(x=>alanAdi(app1,s,x)),yer:v.g.length>0,boy:new Blob([t]).size});
  }
  for(const id of har){
    const H=HARITA[id];H.cizim;while(H.is)await H.is;if(!H._c)throw Error(H.ad+": "+(H.hata||"okunamadı"));
    hrt[id]={ad:H.ad,sinir:H.sinir,katmanlar:H.katmanlar};dosya.push([`veri/harita/${id}.json`,JSON.stringify({katmanlar:H._c})]);
    for(const L of H._c){
      if(L.tur==="resim"){const c=await fetch(resimYolu(`resim/${id}/${L.id}`));if(!c.ok)throw Error(L.ad+": görüntü okunamadı");dosya.push([`veri/resim/${id}/${L.id}.png`,new Uint8Array(await c.arrayBuffer())]);}
      if(L.tur==="karo"&&/[?&/](api_?key|key|token|access_token|apikey)=/i.test(L.url))uyari.push(`${L.ad} altlığının adresinde sana ait bir anahtar var, sayfayla birlikte herkese açık olur.`);
      if(L.tur==="vektor"&&L.etiket&&veriAl(app1,L.id).gizli.length)uyari.push(`${L.ad} katmanının haritadaki etiketleri de herkese açık olur. Gizlediğin bir alanı etikette kullanıyorsan QGIS'te kapat.`);
    }
  }
  dosya.push(["veri/proje.json",JSON.stringify({ad:app1.ad,haritalar:hrt,katmanlar:kat,klasor:"",surum:0})],["veri/uygulama.json",JSON.stringify(a)]);
  return{app:a,dosya,ozet,uyari:[...new Set(uyari)]};
}
function disYukle(z,hedef=DIS){
  const oku=y=>JSON.parse(new TextDecoder().decode(z["veri/"+y+".json"]));if(!z["veri/proje.json"])return;
  const p=oku("proje");for(const k in p.katmanlar){if(!z[`veri/katman/${k}.json`])continue;const v=oku("katman/"+k),d={_k:v.kayit,_g:v.g,nokta:v.nokta,toplam:v.toplam,kayip:v.kayip,sade:v.sade};hedef.kat[k]=Object.assign(katmanKur(k,p.katmanlar[k]),d,{dis:d});}
  for(const k in p.haritalar){if(!z[`veri/harita/${k}.json`])continue;const H=hedef.har[k]=haritaKur(k,p.haritalar[k]);H._c=oku("harita/"+k).katmanlar;for(const L of H._c)if(L.tur==="resim"){const y=`resim/${k}/${L.id}`,b=z[`veri/${y}.png`];if(b)hedef.res[y]=URL.createObjectURL(new Blob([b],{type:"image/png"}));}}
  if(hedef===DIS)disBagla();
}

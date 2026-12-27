const D={ekran:"pc",boy:[1280,720],sekme:"ekle",altsekme:"yeni",sag:"icerik",secili:null,canli:false,kod:false,kodSek:"js",rt:yeniRt(),geri:[],ileri:[],son:"",kirli:false,sayfa:0,veriAcik:null,veriSek:"alan",hata:{},zoom:null,solK:false,sagK:true,sagOto:true,bolge:null,cbo:null,grupAcik:{}};
let app=null,ctx=null,sahne=null,pano=null;
const asil=()=>app.sayfalar[D.sayfa]||app.sayfalar[D.sayfa=0];
const sayfa=()=>D.bolge&&bolgeAl(app,D.bolge,asil())||asil();
const oge=()=>D.secili&&sayfa().oge[D.secili];
const yer=()=>D.secili&&duzen(sayfa(),D.ekran).yer[D.secili];
const ustKat=()=>[...document.querySelectorAll("dialog[open]")].pop()||document.body;
function bildirim(m){const b=h("div",{class:"bld",role:"status"},m),k=$("#bld")||h("div",{id:"bld"});ustKat().append(k);k.replaceChildren(b);clearTimeout(bildirim.t);bildirim.t=setTimeout(()=>b.remove(),3600);}
function isle(){
  const s=JSON.stringify(app);if(s===D.son)return;
  D.geri.push(D.son);if(D.geri.length>80)D.geri.shift();D.ileri=[];D.son=s;D.kirli=true;
  clearTimeout(isle.t);isle.t=setTimeout(()=>api("kurtar",{method:"POST",body:`{"uyg":${D.son},"yer":${JSON.stringify(D.yer||null)}}`}).catch(()=>{}),900);ustCiz();
}
const kurtarSil=()=>{clearTimeout(isle.t);api("kurtar",{method:"POST",body:"null"}).catch(()=>{});};
function gerial(a,b){clearTimeout(isle.y);clearTimeout(popForm.t);isle();if(!D[a].length)return bildirim(a==="geri"?"Geri alınacak bir şey yok":"İleri alınacak bir şey yok");D[b].push(D.son);D.son=D[a].pop();app=JSON.parse(D.son);D.kirli=true;if(D.bolge&&!bolgeAl(app,D.bolge,asil()))D.bolge=null;if(!oge()||!yer())D.secili=null;hepsi();}
const ORNEK={kat:{},har:{},res:{},app:null},ornekMi=k=>!!ORNEK.har[k]&&HARITA[k]===ORNEK.har[k];
async function ornekAl(){try{ORNEK.app=await geoappOku(await(await fetch("/editor/ornek.geoapp")).arrayBuffer(),ORNEK);}catch{ORNEK.app=null;}}
function ornekBagla(v){for(const t of["kat","har"]){const c=t==="kat"?KATMAN:HARITA;for(const k in ORNEK[t]){if(v)DIS[t][k]??=ORNEK[t][k];else if(DIS[t][k]===ORNEK[t][k]){delete DIS[t][k];if(c[k]===ORNEK[t][k])delete c[k];}}}if(v)disBagla();}
function ac(a,kirli){ornekBagla(!!a.ornek);veriHazirla(a);sokul($("#kok"));app=a;Object.assign(D,{bolge:null,cbo:null,sayfa:0,secili:null,sagK:true,sagOto:true,canli:false,kod:false,rt:yeniRt(),geri:[],ileri:[],son:JSON.stringify(a),kirli:!!kirli,zoom:null,yer:null,sekme:"ekle",altsekme:"yeni",hata:{}});ekranSec(D.ekran,true);document.title=app.ad;$("#kok").replaceChildren(iskelet());sahne=null;hepsi();}
function ekranSec(e,sus){D.ekran=e;D.boy=[EKRAN[e].w,EKRAN[e].h];if(!sus){const l=bolgeler(app).reverse(),yeni=l.some(s=>!s.duzen[e]);l.forEach(s=>duzen(s,e));if(yeni)D.son=JSON.stringify(app);if(D.secili&&!yer())D.secili=null;hepsi();}}

const ONZ=new Set();
window.yenidenCiz=()=>{
  for(const o of ONZ)if(o.k.isConnected)sayfaCiz(o.k,o.c);else ONZ.delete(o);
  if(app&&$("#alan")){alanCiz();if(!document.activeElement?.closest("#sol,#sag,#kodk")){solCiz();sagCiz();}}
};
const kartKur=(ad,not,ac1,onz,islem)=>h("div",{class:"kart"},h("button",{class:"kr",onclick:ac1,"aria-label":ad+" aç"},onz),h("div",{class:"kb"},h("div",{},h("b",{},ad),h("span",{},not)),islem));
const dilSecici=()=>{const dl=document.documentElement.lang,s=h("select",{class:"b dls","aria-label":"Dil / Language",onchange:async e=>{try{await api("dil?d="+e.target.value,{method:"POST",body:""});location.reload();}catch(x){bildirim(x.message);s.value=dl;}}},[["tr","Türkçe"],["en","English"]].map(([k,a])=>h("option",{value:k,selected:k===dl},a)));return s;};
async function anaEkran(){
  document.title="Web uygulamaları - GeoRehber";sokul($("#kok"));app=null;ONZ.clear();ornekBagla(false);
  const har=ilkHarita(),bos=!Object.keys(HARITA).length&&!Object.keys(KATMAN).length,kay=h("div",{class:"kartlar"}),kayb=h("section",{hidden:true},h("h2",{},"Kayıtlı uygulamalar"),kay);
  const say=`${Object.keys(HARITA).length} harita, ${Object.keys(KATMAN).length} katman`;ornekBagla(true);
  $("#kok").replaceChildren(h("div",{class:"ana"},
    h("header",{class:"anab",style:{backgroundImage:DAG.replace("%23fff","%23004AAD")}},h("img",{class:"lgo",src:"/editor/logo.png",alt:"GeoRehber"}),h("div",{class:"yay"},h("h1",{},"Web uygulamaları"),h("p",{},h("i",{class:"nk"}),PROJE.ad,h("small",{},say))),h("div",{class:"dz"},h("button",{class:"b",onclick:()=>yenile()},ikon("yenile"),"QGIS'ten yenile"),dilSecici(),h("button",{class:"b",title:"Ctrl+O",onclick:dosyaAc},ikon("dosya"),"Dosyadan aç"),h("button",{class:"b ana1",onclick:()=>yeniPencere()},ikon("ekle"),"Yeni uygulama"))),
    h("div",{class:"anag"},h("div",{id:"kurt"}),
    bos&&h("div",{class:"kurt"},ikon("uyari"),"Açık QGIS projesinde harita ya da katman yok. QGIS'te katman ekleyip QGIS'ten yenile düğmesine bas."),
    kayb,h("section",{},h("h2",{},"Hazır şablonlar"),h("div",{class:"kartlar"},SABLON.map(s=>{const a=yeniApp(s.id==="bos"?"":s.id==="site"?"":PROJE.ad||s.ad);s.kur(a,har);return kartKur(s.ad,s.not,()=>yeniPencere(s.id),onizle(a,"pc",300,169));}))))));
  const kr=await apiJson("kurtar").catch(()=>null),kur=kr?.uyg||kr;
  if(kur?.sayfalar&&!app)$("#kurt")?.replaceChildren(h("div",{class:"kurt"},ikon("uyari"),h("span",{},`"${kur.ad}" kaydedilmeden kapanmış.`),h("button",{class:"b",onclick:()=>{ac(kur,true);D.yer=kr.yer||null;}},"Geri getir"),h("button",{class:"b",onclick:()=>{kurtarSil();$("#kurt").replaceChildren();}},"Vazgeç")));
  kayitliCiz(kay,kayb);
}
const ilkHarita=()=>{const l=Object.keys(HARITA).filter(k=>!ornekMi(k));return l.find(k=>k!=="simdi"&&vektorler(k).length)||l.find(k=>vektorler(k).length)||l[0]||null;};
async function yenile(){
  try{await projeOku();}catch(e){return bildirim(e.message);}
  $("#dgs")?.remove();if(!app)return anaEkran();
  veriHazirla(app);D.son=JSON.stringify(app);sahne=null;hepsi();bildirim("Haritalar QGIS'ten yenilendi");
}
function baglantiDurum(v){if(baglantiDurum.v===v)return;baglantiDurum.v=v;$("#bgl")?.remove();if(!v)document.body.append(h("div",{id:"bgl",role:"alert"},ikon("uyari",16),"QGIS bağlantısı yok. QGIS kapandıysa yeniden açıp eklenti düğmesine bas."));}
function degisimBak(){setInterval(async()=>{if(document.hidden)return;let v;try{v=(await apiJson("surum")).surum;}catch{return;}if(v!==PROJE.surum&&!$("#dgs"))document.body.append(h("div",{id:"dgs",role:"status"},"QGIS'te değişiklik var",h("button",{class:"b ana1",onclick:yenile},"Yenile"),h("button",{class:"b ik1",title:"Şimdi değil",onclick:()=>{PROJE.surum=v;$("#dgs").remove();}},ikon("kapat",14))));},4000);}
async function basla(){
  try{await projeOku();}catch(e){$("#kok").replaceChildren(h("div",{class:"ana"},h("h1",{},"Açılamadı"),h("p",{},e.kod===403?"Oturum anahtarı geçersiz. QGIS'te Web uygulaması hazırla düğmesine yeniden bas.":e.message)));return;}
  await ornekAl();await anaEkran();degisimBak();kendiAl();yedekBasla();
}
function onizle(a,ekran,en,boy){
  const E=EKRAN[ekran],s=a.sayfalar[0],o=Math.min(en/E.w,boy/E.h),k=h("div",{});
  const c={app:a,sayfa:s,ekran,boy:[E.w,E.h],canli:false,kucuk:true,rt:yeniRt()};ONZ.add({k,c});
  c.sayfaAc=id=>{c.sayfa=a.sayfalar.find(x=>x.id===id)||c.sayfa;sayfaCiz(k,c);};
  k.style.transform=`scale(${o})`;k.style.transformOrigin="0 0";sayfaCiz(k,c);
  return h("div",{class:"onz",inert:true,style:{width:E.w*o+"px",height:E.h*o+"px"}},k);
}
function pencere(baslik,ic,sinif){
  const kapat=()=>{const b=d.querySelector("#bld");if(b)document.body.append(b);d.close();d.remove();};
  const d=h("dialog",{class:"pnc "+(sinif||"")},h("header",{},h("h2",{},baslik),h("button",{class:"b ik1",title:"Kapat",onclick:kapat},ikon("kapat"))),ic);
  d.addEventListener("cancel",e=>{e.preventDefault();kapat();});document.body.append(d);d.showModal();return{d,kapat};
}
function yeniPencere(ilk){
  let sec=ilk||"harita",ekran="pc",har=ilkHarita(),ara="",tur="Hepsi";
  const sol=h("div",{class:"ysol"}),sag=h("div",{class:"ysag"});
  const kur=()=>{const a=yeniApp(sec==="site"&&ad.value==="Yeni uygulama"?"":ad.value.trim()||"Yeni uygulama");SABLON.find(s=>s.id===sec).kur(a,har||null);if(ekran!=="pc")bolgeler(a).reverse().forEach(s=>duzen(s,ekran,a));return a;};
  const ad=h("input",{value:"Yeni uygulama","aria-label":"Uygulama adı",onfocus:e=>e.target.select(),onchange:ciz});
  const ls=h("div",{class:"yls"});
  function liste(){ls.replaceChildren(...SABLON.filter(s=>(tur==="Hepsi"||s.tur===tur)&&s.ad.toLocaleLowerCase("tr").includes(ara)).map(s=>h("button",{class:"ys","aria-pressed":String(s.id===sec),onclick:()=>{sec=s.id;liste();ciz();}},sema(s),h("b",{},s.ad))));if(!ls.children.length)ls.append(h("p",{class:"yok"},"Şablon bulunamadı"));}
  function ciz(){
    const s=SABLON.find(x=>x.id===sec),kap=h("div",{class:"yon"});
    sag.replaceChildren(h("div",{class:"yus"},h("h3",{},s.ad),h("p",{},s.not)),kap,h("div",{class:"yalt"},
      h("div",{class:"grp"},Object.entries(EKRAN).map(([k,E])=>h("button",{title:E.ad,"aria-pressed":String(k===ekran),onclick:()=>{ekran=k;ciz();}},ikon(k)))),
      sec!=="site"&&h("label",{},"Harita",h("select",{onchange:e=>{har=e.target.value;ciz();}},[...Object.entries(HARITA).filter(([k])=>!ornekMi(k)).map(([k,t])=>h("option",{value:k,selected:k===har},t.ad)),h("option",{value:"",selected:!har},"Sonra bağlanacak")])),
      h("label",{},"Ad",ad),h("button",{class:"b ana1",onclick:()=>{const a=kur();p.kapat();D.ekran=ekran;ac(a,true);}},"Oluştur")));
    kap.append(onizle(kur(),ekran,Math.max(200,kap.clientWidth-32),Math.max(200,kap.clientHeight-32)));
  }
  sol.append(h("input",{type:"search",placeholder:"Şablon ara","aria-label":"Şablon ara",oninput:e=>{ara=e.target.value.toLocaleLowerCase("tr");liste();}}),h("div",{class:"grp tam"},["Hepsi","Site","Harita","Veri","Sayfa"].map(t=>h("button",{"aria-pressed":String(t===tur),onclick:e=>{tur=t;[...e.target.parentNode.children].forEach(x=>x.setAttribute("aria-pressed",x===e.target));liste();}},t))),ls);
  const p=pencere("Yeni uygulama",h("div",{class:"yeni"},sol,sag),"genis");liste();ciz();
}
function sema(s){const a=yeniApp("");s.kur(a,null);const d=a.sayfalar[0].duzen.pc,o=720/d.h;
  const r=Object.entries(d.yer).map(([id,y])=>`<rect x="${y.x+4}" y="${y.y*o+4}" width="${Math.max(8,y.w-8)}" height="${Math.max(8,y.h*o-8)}" rx="8" class="${a.sayfalar[0].oge[id].tur==="harita"?"h":""}"/>`).join("");
  const uh=a.ust?64:0,al=a.alt?48:0;return h("span",{class:"sm",html:`<svg viewBox="0 0 1280 720">${uh?`<rect x="0" y="0" width="1280" height="${uh}" class="u"/>`:""}<g transform="translate(0 ${uh}) scale(1 ${(720-uh-al)/720})">${r}</g>${al?`<rect x="0" y="${720-al}" width="1280" height="${al}" class="u"/>`:""}</svg>`});}

const veriBekle=async()=>{for(const s in kullanilan(app)){const k=KATMAN[s];if(!k._k){k.kayit;while(k.is)await k.is;if(!k._k)throw Error(k.ad+": "+k.hata);}}};
async function verili(){try{bildirim("Veriler hazırlanıyor");await veriBekle();indir(geoappYaz(app,(await siteVeri(app)).dosya),dosyaAdi()+" verili.geoapp");}catch(e){bildirim(e.message);}}
function cikis(){if(!D.kirli)return anaEkran();const p=pencere("Kaydedilmemiş değişiklik var",h("div",{class:"frm"},h("p",{},`"${app.ad}" ana ekrana dönmeden kaydedilsin mi?`),h("div",{class:"dz"},h("button",{class:"b",onclick:()=>{p.kapat();kurtarSil();anaEkran();}},"Kaydetmeden çık"),h("button",{class:"b ana1",onclick:async()=>{p.kapat();if(await kaydet())anaEkran();}},"Kaydet ve çık"))));}
function menuAc(e,s){e.stopPropagation();document.querySelector(".acm")?.remove();const r=e.currentTarget.getBoundingClientRect(),m=h("div",{class:"acm",role:"menu"},s.filter(Boolean).map(([a,f,al])=>h("button",{role:"menuitem",onclick:()=>{m.remove();f();}},h("span",{},a),al&&h("small",{},al))));ustKat().append(m);m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+"px";m.style.top=(r.bottom+m.offsetHeight+12>innerHeight?Math.max(8,r.top-m.offsetHeight-4):r.bottom+4)+"px";setTimeout(()=>addEventListener("click",()=>m.remove(),{once:true}));}

function iskelet(){return h("div",{class:"ed"},h("header",{id:"ust"}),h("nav",{id:"rail","aria-label":"Bölümler"}),h("main",{id:"orta"},h("div",{id:"arac"}),h("div",{id:"cal"},h("div",{id:"alan",onscroll:()=>cubukYaz(),onpointerdown:e=>kaydirBas(e),onauxclick:e=>e.button===1&&e.preventDefault()}),h("aside",{id:"sol"}),h("aside",{id:"sag"}),h("div",{id:"tutk"}),h("div",{class:"kyb yat",title:"Sağa sola kaydır",onpointerdown:e=>cubukSur(e,true)},h("i")),h("div",{class:"kyb dik",title:"Yukarı aşağı kaydır",onpointerdown:e=>cubukSur(e)},h("i"))),h("div",{id:"kodk"})));}
const panelSinif=()=>{const e=$(".ed").classList;e.toggle("canli",D.canli);e.toggle("solk",D.solK);e.toggle("sagk",D.sagK);tutCiz();cubukYaz();};
function kaydirBas(e,tik){
  const a=$("#alan");if(!(tik||e.button===1||e.button===0&&(kaydirBas.bos||D.el||e.target===a||e.target.classList.contains("tut"))))return;
  if(!tik&&e.button===0&&!kaydirBas.bos&&!D.el&&(e.offsetX>a.clientWidth||e.offsetY>a.clientHeight)&&e.target===a)return;e.preventDefault();e.stopPropagation();
  let x=e.clientX,y=e.clientY,oy=false;const g=v=>{if(!oy&&Math.hypot(v.clientX-x,v.clientY-y)<3)return;oy=true;D.oto=false;a.classList.add("tasi");a.scrollLeft-=v.clientX-x;a.scrollTop-=v.clientY-y;x=v.clientX;y=v.clientY;},b=()=>{removeEventListener("pointermove",g);removeEventListener("pointerup",b);removeEventListener("pointercancel",b);a.classList.remove("tasi");if(!oy&&tik)tik();else if(!oy&&e.button===0&&!kaydirBas.bos&&!D.el&&!D.canli&&D.secili)sec1(null);};
  addEventListener("pointermove",g);addEventListener("pointerup",b);addEventListener("pointercancel",b);
}
addEventListener("keydown",e=>{if(e.code==="Space"&&app&&!D.canli&&$("#alan")&&!e.target.closest?.("input,textarea,select,button,a,summary,dialog,[contenteditable]")){e.preventDefault();kaydirBas.bos=true;$("#alan").classList.add("el");}});
document.addEventListener("pointerdown",e=>{if((kaydirBas.bos||D.el&&e.button===0||e.button===1)&&!D.canli&&e.target.closest?.("#alan"))kaydirBas(e);},true);
addEventListener("keyup",e=>{if(e.code==="Space"){kaydirBas.bos=false;$("#alan")?.classList.toggle("el",!!D.el);}});
const SERBEST=()=>[D.solK?28:300,44,D.sagK?28:336,28];
const sigdir=()=>{D.zoom=null;alanCiz();};
function yakinlas(z,x,y){
  const a=$("#alan");z=Math.max(.1,Math.min(4,z));if(!a||!sahne)return;if(D.canli){D.zoom=z;return alanCiz();}
  const q=a.getBoundingClientRect(),t=sahne.parentNode,[l,,r]=SERBEST(),k=D.olcek,cx=x==null?(l+a.clientWidth-r)/2:x-q.left,cy=y==null?a.clientHeight/2:y-q.top,px=(cx+a.scrollLeft-t.offsetLeft)/k,py=(cy+a.scrollTop-t.offsetTop)/k;
  D.zoom=z;D.oto=false;alanCiz();a.scrollLeft=px*z+t.offsetLeft-cx;a.scrollTop=py*z+t.offsetTop-cy;
}
function secimeYakin(){
  const r=yer(),a=$("#alan");if(!r)return sigdir();const[l,u,g,b]=SERBEST(),[by]=bolgeYer(D.bolge),t=sahne.parentNode,en=a.clientWidth-l-g,boy=a.clientHeight-u-b;yakinlas(Math.min(2.5,en/r.w*.92,boy/r.h*.92));
  a.scrollLeft=t.offsetLeft+(r.x+r.w/2)*D.olcek-l-en/2;a.scrollTop=t.offsetTop+(by+r.y+r.h/2)*D.olcek-u-boy/2;
}
function cubukYaz(){
  const a=$("#alan"),l=D.solK?28:300,r=D.sagK?28:336;for(const y of[true,false]){const c=$(y?".kyb.yat":".kyb.dik");if(!c)return;const t=y?a.scrollWidth:a.scrollHeight,g=y?a.clientWidth:a.clientHeight;c.hidden=D.canli||t<=g+2;if(y){c.style.left=l+"px";c.style.right=r+"px";}else c.style.right=r-16+"px";
    const u=y?c.clientWidth:c.clientHeight,b=Math.max(46,u*g/t),p=(u-b)*(y?a.scrollLeft:a.scrollTop)/Math.max(1,t-g),i=c.firstChild.style;if(y){i.width=b+"px";i.transform=`translateX(${p}px)`;}else{i.height=b+"px";i.transform=`translateY(${p}px)`;}}
}
function cubukSur(e,y){
  if(e.button)return;e.preventDefault();const a=$("#alan"),c=e.currentTarget,i=c.firstChild,k=c.getBoundingClientRect(),b=i.getBoundingClientRect(),u=y?k.width-b.width:k.height-b.height,m=y?a.scrollWidth-a.clientWidth:a.scrollHeight-a.clientHeight,p=v=>y?v.clientX:v.clientY,bas=y?k.left:k.top;
  const f=e.target===i?p(e)-(y?b.left:b.top):(y?b.width:b.height)/2,g=v=>{D.oto=false;a[y?"scrollLeft":"scrollTop"]=(p(v)-bas-f)/u*m;},son=()=>{c.classList.remove("tut1");removeEventListener("pointermove",g);removeEventListener("pointerup",son);removeEventListener("pointercancel",son);};c.classList.add("tut1");g(e);addEventListener("pointermove",g);addEventListener("pointerup",son);addEventListener("pointercancel",son);
}
const elAraci=v=>{D.el=v;$("#alan")?.classList.toggle("el",!!v||!!kaydirBas.bos);tutCiz();};
function acikta(){
  const a=$("#alan"),r=yer();if(!a||!r||D.canli||!sahne)return;const t=sahne.parentNode,o=D.olcek,[by]=bolgeYer(D.bolge),sl=D.solK?16:288,sg=D.sagK?16:324,g=a.clientWidth-sl-sg;
  const x0=t.offsetLeft+r.x*o-a.scrollLeft,x1=x0+r.w*o,y0=t.offsetTop+(by+r.y)*o-a.scrollTop,y1=y0+r.h*o;let dx=0,dy=0;
  if(x1-x0>g){if(x0<sl&&x1>a.clientWidth-sg)dx=0;else dx=x0>=sl?x0-sl:x1-(a.clientWidth-sg);}else if(x1>a.clientWidth-sg)dx=x1-(a.clientWidth-sg);else if(x0<sl)dx=x0-sl;
  if(y1-y0<a.clientHeight-70){if(y0<54)dy=y0-54;else if(y1>a.clientHeight-16)dy=y1-a.clientHeight+16;}
  if(dx||dy)a.scrollBy({left:dx,top:dy,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
}
function hepsi(){panelSinif();ustCiz();railCiz();solCiz();aracCiz();kodCiz();alanCiz();sagCiz();}
const panelAc=(y,v)=>{D[y]=v;panelSinif();railCiz();if(y==="sagK"){sagCiz();D.sagOto=!v||!D.secili;}else solCiz();acikta();};
function tutCiz(){
  const o=$("#tutk"),dug=(y,sinif,a,k,i1,i2)=>h("button",{class:"ptt "+sinif,title:D[y]?a:k,"aria-label":D[y]?a:k,"aria-expanded":String(!D[y]),onclick:()=>panelAc(y,!D[y])},ikon(D[y]?i1:i2,14));
  o.replaceChildren(...(D.canli?[]:[dug("solK","sl","Sol paneli aç","Sol paneli kapat","sagok","ok"),dug("sagK","sg","Sağ paneli aç","Sağ paneli kapat","ok","sagok")]),h("div",{class:"zmk"},h("div",{class:"zum"},!D.canli&&h("button",{title:"Kaydırma aracı (boşluk tuşuna basılı tutmak da olur)","aria-pressed":String(!!D.el),onclick:()=>elAraci(!D.el)},ikon("el",16)),h("button",{title:"Çalışma alanını küçült",onclick:()=>yakinlas(D.olcek/1.2)},ikon("eksi",15)),h("button",{class:"olc",title:"Yakınlık seç",onclick:e=>menuAc(e,[["Ekrana sığdır",sigdir,"Ctrl+0"],!D.canli&&D.secili&&["Seçili öğeye yakınlaş",secimeYakin],...[25,50,75,100,150,200].map(v=>["%"+v,()=>yakinlas(v/100)])])},D.olcek?"%"+Math.round(D.olcek*100):""),h("button",{title:"Çalışma alanını büyüt",onclick:()=>yakinlas(D.olcek*1.2)},ikon("ekle",15)),h("button",{title:"Ekrana sığdır",onclick:sigdir},ikon("sigdir",15)))));
}
const canliSec=v=>{D.canli=v;D.secili=null;if(v)D.kod=false;else{D.solK=false;if(D.sagOto)D.sagK=true;}D.rt=yeniRt();sahne=null;hepsi();};
function ekleAc(){D.sekme="ekle";D.altsekme="yeni";panelAc("solK",false);const s=$("#sol");s.scrollTop=0;s.classList.remove("parla");void s.offsetWidth;s.classList.add("parla");$("#sol input[type=search]")?.focus();}
function ustCiz(){
  if(!app||!$("#ust"))return;
  $("#ust").replaceChildren(h("button",{class:"mrk",title:"Ana ekrana dön",onclick:cikis},ikon("ok",16),h("img",{src:"/editor/ikon.png",alt:""}),h("b",{},"GeoRehber")),
    h("input",{class:"adi",value:app.ad,"aria-label":"Uygulama adı",onchange:e=>{app.ad=e.target.value.trim()||app.ad;isle();alanCiz();}}),
    h("button",{class:"b wek"+(D.canli?" ana1":" ana2"),onclick:()=>D.canli?canliSec(false):ekleAc()},ikon(D.canli?"ok":"ekle",17),D.canli?"Düzenlemeye dön":"Widget ekle"),
    h("span",{class:"drm"+(D.kirli?" k":""),title:D.yer?D.yer.yol:"Henüz bir dosyaya kaydedilmedi"},D.kirli?"Kaydedilmedi":"Kaydedildi"),h("span",{class:"yay"}),
    h("button",{class:"b ik1",title:"Geri al (Ctrl+Z)",disabled:!D.geri.length,onclick:()=>gerial("geri","ileri")},ikon("geri")),h("button",{class:"b ik1",title:"İleri al (Ctrl+Y)",disabled:!D.ileri.length,onclick:()=>gerial("ileri","geri")},ikon("ileri")),
    h("button",{class:"b","aria-pressed":String(D.canli),onclick:()=>canliSec(!D.canli)},ikon("goz"),"Canlı görünüm"),
    h("button",{class:"b","aria-pressed":String(D.kod),disabled:D.canli,onclick:()=>{D.kod=!D.kod;hepsi();}},ikon("ozel"),"Kod"),
    h("div",{class:"bol"},h("button",{class:"b",title:"Ctrl+S",onclick:()=>kaydet()},ikon("kaydet"),"Kaydet"),h("button",{class:"b ik1",title:"Kaydetme seçenekleri",onclick:e=>menuAc(e,[["Farklı kaydet",farkliKaydet,"Ctrl+Shift+S"],["Verisiyle indir",verili,"Başka bilgisayarda açmak için"],["Dosyadan aç",dosyaAc,"Ctrl+O"],["Klavye kısayolları",kisayollar]])},ikon("asagi",15))),
    h("button",{class:"b ana1",onclick:()=>yayinla()},ikon("yayin"),"Yayınla"));
}
function railCiz(){$("#rail").replaceChildren(...[["ekle","Ekle"],["sayfa","Sayfa"],["veri","Veri"],["tema","Tema"],["genel","Genel"]].map(([k,a])=>h("button",{"aria-pressed":String(D.sekme===k&&!D.solK),onclick:()=>{const ayni=D.sekme===k&&!D.solK;D.sekme=k;D.veriAcik=null;panelAc("solK",ayni);}},ikon(k,21),a)));}
function solCiz(){const e=$("#sol"),y=e.scrollTop;e.replaceChildren(...[].concat({ekle:solEkle,sayfa:solSayfa,veri:solVeri,tema:solTema,genel:solGenel}[D.sekme]()).filter(Boolean));e.scrollTop=y;}
const bekleyen=()=>Object.values(sayfa().oge).filter(w=>!duzen(sayfa(),D.ekran).yer[w.id]);
function solEkle(){
  const bk=bekleyen(),ust=h("div",{class:"grp tam"},[["yeni","Yeni"],["bekleyen",`Bekleyen (${bk.length})`]].map(([k,a])=>h("button",{"aria-pressed":String(D.altsekme===k),onclick:()=>{D.altsekme=k;solCiz();}},a)));
  if(D.altsekme==="bekleyen")return[ust,h("p",{class:"ac"},`${EKRAN[D.ekran].ad} ekranında kullanılmayan widget'lar.`),...bk.map(w=>h("div",{class:"sr"},ikon(w.tur),h("span",{},w.ad),h("button",{class:"b ik1",title:"Bu ekrana ekle",onclick:()=>ekle(w.tur,null,w.id)},ikon("ekle",16)))),!bk.length&&h("p",{class:"yok"},"Bekleyen yok")];
  const kap=h("div",{}),ciz=q=>kap.replaceChildren(...[kendiKutu(q)],...["Harita","Veri","Analiz","Sayfa","Kap"].map(g=>{const l=Object.values(W).filter(w=>w.grup===g&&w.ad.toLocaleLowerCase("tr").includes(q));return l.length?h("section",{class:"wgr"},h("h3",{},g==="Kap"?"İçine widget konanlar":g),h("div",{class:"wks"},l.map(w=>h("button",{class:"wks1",onpointerdown:e=>surukEkle(e,w.tur),onkeydown:e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();ekle(w.tur);}}},ikon(w.tur,22),w.ad)))):"";}));
  const bl=h("section",{class:"wgr"},h("h3",{},"Bölümler"),h("div",{class:"wks"},["ust","alt"].map(k=>h("button",{class:"wks1","aria-pressed":String(!!bolgeAl(app,k,asil())),onclick:()=>bolgeAc(k)},ikon(k,22),k==="ust"?"Üst bölüm":"Alt bölüm"))));
  ciz("");return[ust,D.bolge&&h("div",{class:"bly"},ikon(D.bolge,16),h("span",{},sayfa().ad+" açık, eklenen widget içine girer."),h("button",{class:"b kck1",onclick:()=>bolgeSec(null)},"Sayfaya dön")),h("p",{class:"ac"},"Basınca eklenir, istersen sürükleyip yerine bırak."),h("input",{type:"search",placeholder:"Widget ara","aria-label":"Widget ara",oninput:e=>{const q=e.target.value.toLocaleLowerCase("tr");bl.hidden=!!q;ciz(q);}}),bl,kap].filter(Boolean);
}
function surukEkle(e,tur,pk){
  if(e.button||D.canli)return;e.preventDefault();e.currentTarget.focus();const b=pk?.boy||W[tur].boy;let hy=null;const x0=e.clientX,y0=e.clientY,o=D.olcek;
  const git=v=>{if(!hy&&Math.hypot(v.clientX-x0,v.clientY-y0)>5){hy=h("div",{class:"hay",style:{width:b[0]*o+"px",height:b[1]*o+"px"}},ikon(tur,24));document.body.append(hy);$(".ed").classList.add("tasinir");}if(hy){hy.style.left=v.clientX-b[0]*o/2+"px";hy.style.top=v.clientY-b[1]*o/2+"px";}};
  const bit=v=>{removeEventListener("pointermove",git);removeEventListener("pointerup",bit);if(!hy)return ekle(tur,null,null,pk);hy.remove();$(".ed").classList.remove("tasinir");const r=sahne.getBoundingClientRect();if(v.clientX<r.left||v.clientX>r.right||v.clientY<r.top||v.clientY>r.bottom)return;const y=(v.clientY-r.top)/o,bl=bolgeBul(y),sb=bolgeYer(bl);D.bolge=bl;ekle(tur,[(v.clientX-r.left)/o-b[0]/2,y-sb[0]-Math.min(b[1],sb[1])/2],null,pk);};
  addEventListener("pointermove",git);addEventListener("pointerup",bit);
}
function ekle(tur,p,varId,pk){
  const s=sayfa(),d=duzen(s,D.ekran),E=EKRAN[D.ekran],S=asil(),B=pk?.boy||W[tur].boy;let w=varId?s.oge[varId]:null;
  if(!w){
    const kay=Object.values(S.oge).map(o=>anaKatman(o.ayar.harita)||kok1(o.ayar.kaynak)).find(Boolean),m=!s.bolge&&hedefliMi(tur)&&Object.values(S.oge).find(o=>o.tur==="harita"&&o.ayar.harita);
    if(pk){w=kendiKur(pk,kay,Object.values(S.oge).find(o=>o.tur==="harita"&&o.ayar.harita)?.id);s.oge[w.id]=w;}else{w={id:kimlik(),tur,ad:W[tur].ad,ayar:varsayilan(tur,{...kopya(W[tur].ayar||{}),...(m?{hedef:m.id}:{})},kay),gor:{},eylem:[]};if(W[tur].kod)w.kod=W[tur].kod(w.ayar.kaynak);if(W[tur].kap&&!w.ayar.ogeler?.length)w.ayar.ogeler=(m?["katman","lejant"]:["metin"]).map(t=>cubukYeni(t,kay,m?.id));s.oge[w.id]=w;}
  }
  const g=Math.min(B[0],E.w-16),y=Math.min(B[1],s.bolge?Math.max(24,d.h-12):d.h),n=Object.keys(d.yer).length;
  if(!p){
    if(s.bolge){const x=Object.values(d.yer).sort((a,b)=>a.x-b.x).reduce((t,r)=>r.x-t>=g+16?t:Math.max(t,r.x+r.w),0);p=[Math.min(x+12,E.w-g),(d.h-y)/2];}
    else{const a=$("#alan"),r=sahne.getBoundingClientRect(),q=a.getBoundingClientRect();p=[(E.w-g)/2+n%5*14,Math.max(8,(q.top+q.height/2-r.top)/D.olcek-(sahne._uh||0)-y/2)+n%5*14];}
  }
  d.yer[w.id]={x:Math.round(Math.max(0,Math.min(p[0],E.w-g))),y:Math.round(Math.max(0,Math.min(p[1],d.h-y))),w:g,h:y,ax:"sol",ay:"ust"};
  D.secili=w.id;D.cbo=null;D.sag="icerik";isle();hepsi();
}
const bolgeYer=b=>{const u=sahne._uh||0,a=sahne._ah||0,H=D.H1||0;return b==="ust"?[0,u]:b==="alt"?[H-a,a]:[u,H-u-a];};
const bolgeBul=y=>{const u=sahne._uh||0,a=sahne._ah||0;return u&&y<u?"ust":a&&y>D.H1-a?"alt":null;};
function bolgeSec(k){D.bolge=k;D.secili=null;D.cbo=null;D.sag="icerik";hepsi();}
function bolgeAc(k){
  const S=asil(),ad=k==="ust"?"Üst bölüm":"Alt bölüm";
  if(!bolgeAl(app,k,S)){if(app[k]?.acik)bolgeDegis(app,()=>{delete S[k+"Yok"];});else{delete S[k+"Yok"];bolgeEkle(app,k);}isle();bildirim(ad+" eklendi, bütün sayfalarda ortak");}
  bolgeSec(k);
}
const bolgeKaldir=k=>{bolgeDegis(app,()=>{app[k].acik=false;});D.bolge=null;D.secili=null;isle();hepsi();bildirim((k==="ust"?"Üst":"Alt")+" bölüm kaldırıldı, içindekiler saklandı");};
const bolgeGoster=(k,v)=>{const S=asil();bolgeDegis(app,()=>{if(v)delete S[k+"Yok"];else S[k+"Yok"]=true;});if(!v&&D.bolge===k)D.bolge=null;D.secili=null;isle();hepsi();};
function bolgeBoy(k,v){const b=app[k],d=duzen(b,D.ekran);v=Math.round(Math.max(28,Math.min(EKRAN[D.ekran].h*.5,v)));if(v===d.h)return;bolgeDegis(app,()=>{const o=v/d.h;for(const r of Object.values(d.yer)){if(r.h>=d.h-1)r.h=v;else{r.h=Math.min(r.h,v);r.y=Math.round(Math.max(0,Math.min(v-r.h,(r.y+r.h/2)*o-r.h/2)));}}d.h=v;});isle();hepsi();}
function solSayfa(){
  const s=sayfa(),d=duzen(s,D.ekran),S=asil(),dS=duzen(S,D.ekran),enk=govdeH(app,S,D.ekran);
  const sl=app.sayfalar.map((x,i)=>h("div",{class:"sr"+(i===D.sayfa&&!D.bolge?" sec":"")},ikon("sayfa",16),h("button",{class:"sra",onclick:()=>{D.sayfa=i;bolgeSec(null);}},x.ad,x.gizli&&h("small",{}," gizli")),h("button",{class:"b ik1",title:"Sayfa işlemleri",onclick:e=>menuAc(e,[["Yeniden adlandır",()=>adSor("Sayfa adı",x.ad,v=>{x.ad=v;})],["Çoğalt",()=>{const y=sayfaKopya(x);app.sayfalar.splice(i+1,0,y);isle();hepsi();}],[x.gizli?"Menüde göster":"Menüden gizle",()=>{x.gizli=!x.gizli;isle();hepsi();}],i>0&&["Yukarı al",()=>{app.sayfalar.splice(i-1,0,...app.sayfalar.splice(i,1));D.sayfa=i-1;isle();hepsi();}],app.sayfalar.length>1&&["Sil",()=>{app.sayfalar.splice(i,1);D.sayfa=0;D.bolge=null;D.secili=null;isle();hepsi();}]])},ikon("nokta",16))));
  const bl=["ust","alt"].map(k=>{const ac=!!app[k]?.acik,g=!!bolgeAl(app,k,S),ad=k==="ust"?"Üst bölüm":"Alt bölüm";return h("div",{class:"sr"+(D.bolge===k?" sec":"")},ikon(k,16),h("button",{class:"sra",onclick:()=>bolgeAc(k)},ad,!ac?h("small",{}," yok"):!g&&h("small",{}," bu sayfada gizli")),!ac?h("button",{class:"b ik1",title:ad+" ekle",onclick:()=>bolgeAc(k)},ikon("ekle",16)):h("button",{class:"b ik1",title:ad+" işlemleri",onclick:e=>menuAc(e,[["Düzenle",()=>bolgeAc(k)],[g?"Bu sayfada gizle":"Bu sayfada göster",()=>bolgeGoster(k,!g)],["Kaldır",()=>bolgeKaldir(k),"İçindekiler saklanır"]])},ikon("nokta",16)));});
  const og=Object.keys(d.yer).reverse().filter(id=>s.oge[id]).flatMap(id=>ogeAgac(id,s,d));
  return[h("div",{class:"bs"},h("h3",{},"Sayfalar"),h("button",{class:"b ik1",title:"Sayfa ekle",onclick:()=>{const y=yeniSayfa("Sayfa "+(app.sayfalar.length+1));y.duzen.pc.h=govdeH(app,y,"pc");app.sayfalar.push(y);D.sayfa=app.sayfalar.length-1;D.bolge=null;D.secili=null;isle();hepsi();}},ikon("ekle",16))),...sl,
    h("label",{class:"al"},h("span",{},`Sayfa yüksekliği (${EKRAN[D.ekran].ad})`),h("input",{type:"number",min:enk,max:9000,value:dS.h,onchange:e=>{dS.h=Math.max(enk,Math.min(9000,+e.target.value||0));isle();hepsi();}})),h("p",{class:"ac"},"Ekrandan yüksek sayfa aşağı kayar."),
    h("h3",{},"Üst ve alt bölüm"),...bl,h("h3",{},(D.bolge?s.ad:S.ad)+" öğeleri"),h("p",{class:"ac"},"Sıra yukarıdan aşağıya öndeki öğeden arkadakine gider. Bir satırı sürükleyip bir kabın üstüne bırakınca içine girer."),...og,!og.length&&h("p",{class:"yok"},"Burada öğe yok")];
}
function sayfaKopya(x){const y=kopya(x),m={};y.id=kimlik("s");y.ad+=" kopya";for(const k in y.oge)m[k]=kimlik();let t=JSON.stringify(y);for(const k in m)t=t.replaceAll(`"${k}"`,`"${m[k]}"`);return JSON.parse(t);}
function adSor(b,v,f){const g=h("input",{value:v}),p=pencere(b,h("form",{class:"frm",onsubmit:e=>{e.preventDefault();if(g.value.trim())f(g.value.trim());p.kapat();isle();hepsi();}},g,h("button",{class:"b ana1"},"Tamam")));g.select();}
const kullanan=s=>tumOge(app).filter(([w])=>vektorler(w.ayar.harita).includes(s)||kaynaklari(w).some(k=>kok1(k)===s));
function solVeri(){
  if(D.veriAcik&&KATMAN[D.veriAcik])return veriDetay(D.veriAcik);const k=kullanilan(app),kt=Object.entries(KATMAN),hr=Object.entries(HARITA);
  return[h("div",{class:"bs"},h("h3",{},"QGIS haritaları"),h("button",{class:"b ik1",title:"QGIS'ten yenile",onclick:yenile},ikon("yenile",16))),...hr.map(([id,t])=>h("div",{class:"hk"},h("span",{html:kucukHarita(id)}),h("div",{},h("b",{},t.ad),h("small",{},t.katmanlar.map(x=>x.ad).join(", ")||"Katman yok")))),
    h("p",{class:"ac"},"Yeni harita eklemek için QGIS'te Katmanlar panelindeki göz simgesinden tema kaydet."),
    h("h3",{},"Katmanlar"),...kt.map(([s,x])=>h("button",{class:"vk",onclick:()=>{D.veriAcik=s;D.veriSek="alan";solCiz();}},ikon("veri",20),h("div",{},h("b",{},x.ad),h("small",{},`${x.geo}, ${tr(x.adet)} kayıt`),h("small",{},k[s]?`${kullanan(s).length} widget'ta`+(x._k?`, ${tr(new Blob([JSON.stringify(yayinVeri(app,s))]).size/1024,0)} KB`:""):"Kullanılmıyor")))),!kt.length&&h("p",{class:"yok"},"Projede vektör katman yok")];
}
function veriDetay(s){
  const v=app.veri[s],x=KATMAN[s],A=x.alan,uy=[!x.crs&&"Katmanın koordinat sistemi tanımlı değil, haritada çizilemez.",x._k&&x.toplam>x._k.length&&`Katmanda ${tr(x.toplam)} kayıt var, ilk ${tr(x._k.length)} kaydı okundu.`,x.kayip&&`${x.kayip} kaydın geometrisi çevrilemedi.`,x.hata].filter(Boolean),sk=[["alan","Alanlar"],["gorunum","Görünümler"],["widget","Kullanım"]];let ic;
  if(D.veriSek==="alan")ic=[h("p",{class:"ac"},"İşareti kaldırılan alan webde yayınlanmaz."),...Object.keys(A).map(a=>h("div",{class:"sr"},h("input",{type:"checkbox",checked:!v.gizli.includes(a),disabled:a==="ad","aria-label":A[a].ad+" yayınlansın",onchange:e=>{v.gizli=e.target.checked?v.gizli.filter(y=>y!==a):[...v.gizli,a];isle();}}),h("input",{class:"ince",value:alanAdi(app,s,a),"aria-label":a+" görünen adı",onchange:e=>{const t=e.target.value.trim();if(t&&t!==A[a].ad)v.adlar[a]=t;else delete v.adlar[a];isle();alanCiz();solCiz();}}),h("code",{},a))),h("button",{class:"b tamb",onclick:()=>tabloPencere(s)},ikon("tablo",17),"Öznitelik tablosunu aç"),x._k&&x.nokta?.[0]>0&&x.geo!=="Nokta"&&h("label",{class:"al"},h("span",{},"Sınırların ayrıntısı"),secim([["","Otomatik"],["yok","Sadeleştirme yok"],["ince","İnce"],["orta","Orta"],["kaba","Kaba"]],v.sade||"",n=>{if(n)v.sade=n;else delete v.sade;x._k=x._g=null;isle();hepsi();}),h("small",{class:"ac"},`${tr(x.nokta[0])} noktadan ${tr(x.nokta[1])} kaldı. Az nokta, daha hızlı açılan sayfa.`))];
  if(D.veriSek==="gorunum")ic=[h("p",{class:"ac"},"Aynı katmanın filtrelenmiş ya da sıralanmış hali. Widget'a ayrı veri gibi bağlanır."),h("div",{class:"sr"},ikon("liste",16),h("span",{},"Seçili kayıtlar"),h("small",{},"hazır")),...v.gorunum.map((g,i)=>h("fieldset",{class:"gr1"},h("input",{class:"ince",value:g.ad,"aria-label":"Görünüm adı",onchange:e=>{g.ad=e.target.value||g.ad;isle();sagCiz();}}),
      h("div",{class:"uc"},secim(Object.keys(A).map(a=>[a,alanAdi(app,s,a)]),g.alan,n=>{g.alan=n;isle();alanCiz();}),secim(Object.keys(OP).map(o=>[o,o]),g.op,n=>{g.op=n;isle();alanCiz();}),h("input",{value:g.deger,placeholder:"değer","aria-label":"Değer",onchange:e=>{g.deger=e.target.value;isle();solCiz();alanCiz();}})),
      h("div",{class:"iki"},h("label",{},"Sırala",secim([["","Yok"],...Object.keys(A).map(a=>[a,alanAdi(app,s,a)])],g.sirala,n=>{g.sirala=n;isle();solCiz();alanCiz();})),h("label",{},"En çok",h("input",{type:"number",min:0,value:g.adet||"",placeholder:"hepsi",onchange:e=>{g.adet=+e.target.value||0;isle();solCiz();alanCiz();}}))),
      h("div",{class:"sr y"},h("small",{},kayitlar({app,rt:yeniRt()},s+"/"+g.id).length+" kayıt"),h("button",{class:"b ik1",title:"Görünümü sil",onclick:()=>{v.gorunum.splice(i,1);tumOge(app).forEach(([w])=>[w.ayar,...(w.ayar.sekmeler||[]),...(w.ayar.kaynaklar||[])].forEach(y=>{if(y.kaynak===s+"/"+g.id)y.kaynak=s;}));isle();hepsi();}},ikon("sil",15))))),h("button",{class:"b tamb",onclick:()=>{v.gorunum.push({id:kimlik("g"),ad:"Yeni görünüm",alan:ilkSayi(s)||"ad",op:ilkSayi(s)?"≥":"içerir",deger:"",sirala:"",adet:0});isle();solCiz();sagCiz();}},ikon("ekle",16),"Görünüm ekle")];
  if(D.veriSek==="widget"){const l=kullanan(s);ic=l.length?l.map(([w,p,c])=>h("div",{class:"sr"},ikon(w.tur,16),h("button",{class:"sra",onclick:()=>{if(p.bolge)D.bolge=p.id;else{D.bolge=null;D.sayfa=app.sayfalar.indexOf(p);}D.secili=(c||w).id;D.cbo=null;hepsi();if(c)cubukSec(c,w._o.id);}},w.ad,h("small",{}," "+(c?c.ad+", ":"")+p.ad)))):[h("p",{class:"yok"},"Bu katmanı kullanan widget yok")];}
  return[h("div",{class:"bs"},h("button",{class:"b ik1",title:"Verilere dön",onclick:()=>{D.veriAcik=null;solCiz();}},ikon("ok",16)),h("h3",{},x.ad)),...uy.map(u=>h("p",{class:"uy"},ikon("uyari",16),u)),h("div",{class:"grp tam"},sk.map(([k,a])=>h("button",{"aria-pressed":String(k===D.veriSek),onclick:()=>{D.veriSek=k;solCiz();}},a))),...ic];
}
function tabloPencere(s){const e=h("div",{class:"tbl"});W.tablo.ciz(e,{id:"t",ayar:{kaynak:s,alanlar:Object.keys(alanlar(s)),araclar:["ara","sutun","csv"]},eylem:[]},{app,rt:yeniRt()});pencere(KATMAN[s].ad,e,"orta");}
const secim=(o,v,f,ad)=>h("select",{"aria-label":ad,onchange:e=>f(e.target.value)},o.map(([k,a])=>h("option",{value:k,selected:String(k)===String(v??"")},a)));
const renk=(ad,v,f)=>h("label",{class:"al yan"},h("span",{},ad),h("input",{type:"color",value:v,oninput:e=>{f(e.target.value);alanCiz();},onchange:isle}));
function solTema(){const t=app.tema;return[h("h3",{},"Hazır temalar"),h("div",{class:"tms"},Object.values(TEMA).map(x=>h("button",{"aria-pressed":String(["ana","zemin","yuzey"].every(k=>t[k]===x[k])),style:{background:x.zemin,color:x.metin},onclick:()=>{const{ad,...y}=x;Object.assign(t,y);isle();hepsi();}},h("i",{style:{background:x.ana}}),h("i",{style:{background:x.yuzey}}),x.ad))),h("h3",{},"Renkler"),...[["ana","Ana renk"],["zemin","Sayfa zemini"],["yuzey","Widget zemini"],["metin","Yazı"],["cizgi","Çizgi"],["su","Harita zemini"]].map(([k,a])=>renk(a,t[k],v=>{t[k]=v;})),h("h3",{},"Biçim"),h("label",{class:"al"},h("span",{},"Yazı tipi"),secim(["Segoe UI","Georgia","Verdana","Trebuchet MS","Consolas"].map(x=>[x,x]),t.yazi,v=>{t.yazi=v;isle();alanCiz();})),h("label",{class:"al"},h("span",{},"Köşe yuvarlaklığı"),h("input",{type:"range",min:0,max:20,value:t.kose,oninput:e=>{t.kose=+e.target.value;alanCiz();},onchange:isle}))];}
function sekmeAlan(){
  const k=h("span",{class:"sks"}),ciz=()=>sekmeResmi(app,64).then(c=>k.replaceChildren(c),()=>{delete app.simge;isle();});ciz();
  return h("div",{class:"al"},h("span",{},"Tarayıcı sekmesindeki simge"),h("div",{class:"dz bas"},k,h("label",{class:"b dsy"},ikon("gorsel",16),app.simge?"Değiştir":"Dosya seç",h("input",{type:"file","aria-label":"Tarayıcı sekmesindeki simge",accept:"image/png,image/jpeg,image/webp",onchange:async e=>{const d=e.target.files[0];if(!d)return;const y=URL.createObjectURL(d);try{app.simge=(await sekmeResmi({simge:y},128)).toDataURL("image/png");isle();solCiz();}catch(x){bildirim(x.message);}finally{URL.revokeObjectURL(y);}}})),app.simge&&h("button",{type:"button",class:"b",onclick:()=>{delete app.simge;isle();solCiz();}},"Kaldır")),
    h("p",{class:"ac"},"Seçilmezse ana renkte bir kare içinde uygulamanın ilk harfi görünür."));
}
function solGenel(){const g=(a,k,uz)=>h("label",{class:"al"},h("span",{},a),h(uz?"textarea":"input",{value:app[k]||"",onchange:e=>{app[k]=e.target.value;isle();alanCiz();}}));const b=k=>h("label",{class:"al"},h("span",{},k==="telefon"?"Telefon düzeni bu genişliğin altında":"Tablet düzeni bu genişliğin altında"),h("input",{type:"number",value:app.sinir[k],min:320,max:1600,onchange:e=>{app.sinir[k]=+e.target.value||app.sinir[k];isle();}}));return[h("h3",{},"Uygulama"),g("Ad","ad"),g("Açıklama","aciklama",true),h("p",{class:"ac"},"Bağlantı paylaşılınca görünen yazı."),sekmeAlan(),h("h3",{},"Ekran sınırları (piksel)"),b("telefon"),b("tablet")];}

function aracCiz(){
  const s=asil(),n=bekleyen().length;
  $("#arac").replaceChildren(...[h("select",{"aria-label":"Sayfa",onchange:e=>{D.sayfa=+e.target.value;D.bolge=null;D.secili=null;hepsi();}},app.sayfalar.map((x,i)=>h("option",{value:i,selected:i===D.sayfa},x.ad))),
    !D.canli&&h("button",{class:"b","aria-pressed":String(!!app.kilit),title:"Hiçbir öğe yerinden oynamaz, içerik değişebilir",onclick:()=>{app.kilit=!app.kilit;isle();hepsi();}},ikon(app.kilit?"kilit":"acik",17),h("span",{class:"kyz"},app.kilit?"Düzen kilitli":"Düzeni kilitle")),
    !D.canli&&h("button",{class:"b ik1",title:"Bu ekranı yeniden düzenle",disabled:!!app.kilit,onclick:e=>menuAc(e,[...Object.keys(EKRAN).filter(k=>k!==D.ekran&&s.duzen[k]).map(k=>[EKRAN[k].ad+" düzeninden üret",()=>{s.duzen[D.ekran]=duzenUret(s,D.ekran,k);D.secili=null;isle();hepsi();}]),["Boş başla",()=>{s.duzen[D.ekran]={h:govdeH(app,s,D.ekran),yer:{}};D.bolge=null;D.secili=null;D.sekme="ekle";D.altsekme="bekleyen";isle();hepsi();},"Bütün widget'lar bekleyene gider"]])},ikon("yenile",17)),
    !D.canli&&n>0&&h("button",{class:"b",title:"Bu ekranda kullanılmayan widget'lar",onclick:()=>{D.sekme="ekle";D.altsekme="bekleyen";panelAc("solK",false);}},ikon("bekleyen",17),String(n)),
    h("span",{class:"yay"}),h("div",{class:"grp"},Object.entries(EKRAN).map(([k,E])=>h("button",{title:E.ad,"aria-label":E.ad,"aria-pressed":String(k===D.ekran),onclick:()=>{sahne=null;ekranSec(k);}},ikon(k,18)))),
    secim(EKRAN[D.ekran].boy.map(b=>[b.join("x"),b.join(" × ")]),D.boy.join("x"),v=>{D.boy=v.split("x").map(Number);if(!D.canli&&D.boy[0]!==EKRAN[D.ekran].w)D.canli=true;sahne=null;hepsi();},"Ekran boyutu"),].filter(Boolean));
}
function alanCiz(){
  const a=$("#alan");if(!a)return;
  if(!D.canli)D.boy=[EKRAN[D.ekran].w,EKRAN[D.ekran].h];else D.bolge=null;const S=asil();
  ctx={app,sayfa:S,ekran:D.ekran,boy:D.boy,canli:D.canli,rt:D.rt,sayfaAc:id=>{const i=app.sayfalar.findIndex(x=>x.id===id);if(i>=0){D.sayfa=i;D.bolge=null;D.secili=null;hepsi();}},kodHata:(id,h1)=>{const y=JSON.stringify(D.hata[id]||null)!==JSON.stringify(h1);if(h1)D.hata[id]=h1;else delete D.hata[id];if(y)hataCiz();}};
  if(!sahne||sahne._s!==S.id+D.ekran){D.rt.dinle.clear();D.rt.oynat.clear();sokul(a);sahne=h("div",{});sahne._s=S.id+D.ekran;a.replaceChildren(h("div",{class:"tut"},h("span",{class:"sfad"}),sahne,h("div",{id:"blk"}),h("div",{id:"kat"})));}
  Object.assign(sahne._ctx??=ctx,ctx);const{H1}=sayfaCiz(sahne,sahne._ctx),y=D.canli?D.boy[1]:H1;D.H1=H1;
  const t=sahne.parentNode,yeni=alanCiz.s!==sahne||alanCiz.c!==D.canli||D.zoom==null,uz=D.canli||H1<=EKRAN[D.ekran].h;if(!D.canli&&(alanCiz.s!==sahne||alanCiz.c!==D.canli))D.zoom=null;
  const[bl,bu,br,ba]=D.canli?[10,10,10,10]:SERBEST(),en=(a.clientWidth-bl-br)/D.boy[0],yk=uz?(a.clientHeight-bu-ba)/y:9;D.olcek=D.zoom||Math.max(D.canli?.2:.1,Math.min(D.canli?1.5:1.25,en,yk));
  sahne.style.transform=`scale(${D.olcek})`;t.style.width=D.boy[0]*D.olcek+"px";t.style.height=y*D.olcek+"px";const mx=D.canli?0:Math.round(a.clientWidth*.9),my=D.canli?0:Math.round(a.clientHeight*.9),es=alanCiz.m||[mx,my];t.style.margin=D.canli?"":`${my}px ${mx}px`;
  if(!D.canli){if(yeni){D.zoom=D.olcek;D.oto=true;const bs=a.clientHeight-bu-ba-y*D.olcek;a.scrollLeft=mx-bl-(a.clientWidth-bl-br-D.boy[0]*D.olcek)/2;a.scrollTop=my-bu-(uz&&bs>0?bs/2:0);}else if(es[0]!==mx||es[1]!==my){a.scrollLeft+=mx-es[0];a.scrollTop+=my-es[1];}}
  alanCiz.s=sahne;alanCiz.c=D.canli;alanCiz.m=[mx,my];const sf=t.querySelector(".sfad");if(sf)sf.textContent=D.canli?"":`${S.ad}  ${D.boy[0]} × ${Math.round(H1)}`;const ol=$(".olc");if(ol)ol.textContent="%"+Math.round(D.olcek*100);
  katCiz();cubukYaz();
  if(!D.canli&&!D.bolge&&!Object.keys(duzen(S,D.ekran).yer).length)$("#kat").append(h("div",{class:"bsy",onpointerdown:e=>e.stopPropagation()},ikon("ekle",26),h("b",{},"Bu sayfa boş"),h("p",{},"Soldaki widget'lardan birine bas ya da buraya sürükle."),h("button",{class:"b ana1",onclick:ekleAc},"Widget ekle")));
}
function sec1(id){if(D.oynat&&D.oynat!==id)D.oynat=null;if(D.cbo){D.cbo=null;const e=D.secili;if(e){D.rt.duz=null;cubukTazele(e);D.secili=id;alanCiz();}}D.secili=id;if(D.sagOto&&!D.canli&&D.sagK===!!id){D.sagK=!id;panelSinif();}solCiz();katCiz();sagCiz();kodCiz();if(id&&!suru.is)acikta();}
const oynar=r=>!app.kilit&&!r?.kilit;
function bantCiz(){
  const k=$("#blk");if(!k)return;k.replaceChildren();if(D.canli)return;const o=D.olcek,S=asil();
  for(const b of["ust",null,"alt"]){
    const[y,yk]=bolgeYer(b);if(!yk||b&&!bolgeAl(app,b,S))continue;const ak=b===D.bolge,ad=b==="ust"?"Üst bölüm":b==="alt"?"Alt bölüm":"Sayfa";
    if(ak&&!b)continue;
    k.append(h("div",{class:"kbl"+(ak?" ak":"")+(b?" "+b:""),style:{top:y*o+"px",height:yk*o+"px"},title:ak?null:ad+" düzenle",onpointerdown:e=>{if(e.button||ak)return;const kr=$("#blk").getBoundingClientRect(),px=(e.clientX-kr.left)/o,py=(e.clientY-kr.top)/o-y;D.bolge=b;D.secili=null;D.cbo=null;alanCiz();solCiz();sagCiz();kodCiz();
      const z=id=>+(sahne._dug[id]?.style.zIndex||0),l=Object.entries(duzen(sayfa(),D.ekran).yer).filter(([,r])=>px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h).sort((p,q)=>z(q[0])-z(p[0]))[0];if(l)suru(e,l[0],l[1]);else sagCiz();}},b&&h("span",{class:"kbe"},ad)));
    if(b&&ak&&!app.kilit)k.append(h("i",{class:"kbt",title:"Yüksekliği değiştir",style:{top:(b==="ust"?y+yk:y)*o+"px"},onpointerdown:e=>{e.preventDefault();const y0=e.clientY;let v=yk;const cz=h("i",{class:"cz y"}),ol=h("span",{class:"olcu",style:{left:"50%"}});$("#blk").append(cz,ol);
      const g=q=>{const f=(q.clientY-y0)/o;v=Math.round(Math.max(28,Math.min(EKRAN[D.ekran].h*.5,yk+(b==="ust"?f:-f))));cz.style.top=ol.style.top=(b==="ust"?v:D.H1-v)*o+"px";ol.textContent="yükseklik "+v;},bt=()=>{removeEventListener("pointermove",g);removeEventListener("pointerup",bt);cz.remove();ol.remove();bolgeBoy(b,v);};addEventListener("pointermove",g);addEventListener("pointerup",bt);}}));
  }
}
function katCiz(){
  const k=$("#kat");if(!k)return;k.replaceChildren();bantCiz();if(D.canli)return;const o=D.olcek,d=duzen(sayfa(),D.ekran),[by,bh]=bolgeYer(D.bolge);k.style.top=by*o+"px";k.style.height=bh*o+"px";
  k.onpointerdown=e=>{if(e.target===k&&D.secili)sec1(null);};
  const ks=[];
  Object.entries(d.yer).forEach(([id,r])=>{const w=sayfa().oge[id],z=sahne._dug[id]?.style.zIndex||0,s=id===D.secili;if(!w||D.oynat===id)return;
    const e=h("div",{class:"kt"+(s?" sec":"")+(oynar(r)?"":" kl1"),"data-id":id,tabindex:0,role:"button","aria-label":w.ad,style:{left:r.x*o+"px",top:r.y*o+"px",width:r.w*o+"px",height:r.h*o+"px",zIndex:z},onpointerdown:v=>suru(v,id,r),onfocus:()=>{if(!suru.is&&D.secili!==id)sec1(id);},ondblclick:()=>{if(w.tur==="metin"){D.sag="icerik";sagCiz();$("#sag textarea")?.select();}}},!oynar(r)&&h("span",{class:"kr1"},ikon("kilit",13)),r.sabit&&h("span",{class:"kr1 ig"},ikon("igne",13)));
    if(!s)e.append(h("span",{class:"kad"},w.ad));
    ks.push(e);
  });
  k.append(...ks);const r=yer();if(!r)return;const w=oge(),id=w.id;
  if(oynar(r)&&D.oynat!==id)k.append(h("div",{class:"tts",style:{left:r.x*o+"px",top:r.y*o+"px",width:r.w*o+"px",height:r.h*o+"px"}},["kb","k","kd","b","d","gb","g","gd"].map(y=>h("i",{class:"tt t-"+y,onpointerdown:v=>suru(v,id,r,y)}))));
  const t=h("div",{class:"ots"},h("b",{},w.ad),D.oynat===id?h("button",{class:"m",onclick:()=>{w.ayar.gorunum=D.rt.harita[id].gorunum();D.oynat=null;isle();hepsi();bildirim("Başlangıç görünümü ayarlandı");}},"Bu görünümü kullan"):[W[w.tur].kap&&["ekle","İçine widget ekle",e=>cubugaEkle(e,w)],[r.kilit?"kilit":"acik",r.kilit?"Kilidi aç":"Kilitle",()=>{r.kilit=!r.kilit;isle();hepsi();},r.kilit],!D.bolge&&["igne",r.sabit?"Sabitlemeyi kaldır":"Sabitle: sayfa kaysa da görünür kalır",()=>{r.sabit=!r.sabit;isle();hepsi();},r.sabit],["cogalt","Çoğalt (Ctrl+D)",cogalt],["bekleyen","Bu ekrandan kaldır",()=>{delete duzen(sayfa(),D.ekran).yer[id];D.secili=null;isle();hepsi();bildirim(w.ad+" bekleyen listesine alındı");}],["sil","Sil",silo]].filter(Boolean).map(([i,a,f,p])=>h("button",{title:a,"aria-label":a,"aria-pressed":p==null?null:String(!!p),onclick:f},ikon(i,16))));
  k.append(t);const gen=t.offsetWidth,uy=t.offsetHeight,us=by*o+r.y*o-uy-8>=-14,al=(by+r.y+r.h)*o+uy+8<=D.H1*o+10;t.style.left=Math.max(0,Math.min(r.x*o,D.boy[0]*o-gen))+"px";t.style.top=(us?r.y*o-uy-8:al?(r.y+r.h)*o+8:r.y*o+8)+"px";
}
function silo(){const s=sayfa(),id=D.secili;if(!id)return;const ad=s.oge[id].ad;delete s.oge[id];Object.values(s.duzen).forEach(d=>delete d.yer[id]);tumOge(app).forEach(([w])=>{for(let i=w.eylem.length;i--;)if([].concat(w.eylem[i].hedef||[]).includes(id))w.eylem.splice(i,1);if(w.ayar.hedef===id)delete w.ayar.hedef;});D.cbo=null;D.secili=null;isle();hepsi();bildirim(ad+" silindi, geri almak için Ctrl+Z");}
function cogalt(){const w=oge(),r=yer();if(!w)return;yapistir({w:kopya(w),r:kopya(r)});}
function yapistir(p){if(!p)return;const s=sayfa(),d=duzen(s,D.ekran),w=kopya(p.w),r=kopya(p.r);w.id=kimlik();r.kilit=false;if(s.bolge)delete r.sabit;const E=EKRAN[D.ekran];r.w=Math.min(r.w,E.w);r.h=Math.min(r.h,d.h);r.x=Math.max(0,Math.min(r.x+20,E.w-r.w));r.y=Math.max(0,Math.min(r.y+20,d.h-r.h));if(r.ax==="doldur")r.ax="sol";if(r.ay==="doldur")r.ay="ust";s.oge[w.id]=w;d.yer[w.id]=r;D.secili=w.id;isle();hepsi();}
function suru(e,id,r,yon){
  if(e.button)return;if(D.secili!==id&&!yon)return kaydirBas(e,()=>sec1(id));e.stopPropagation();e.preventDefault();suru.is=true;if(D.secili!==id)sec1(id);
  const d=duzen(sayfa(),D.ekran),E=EKRAN[D.ekran],b={...r},x0=e.clientX,y0=e.clientY,k=$("#kat");let oy=false;
  const dx=[0,E.w/2,E.w],dy=[0,d.h/2,d.h];for(const[i,q]of Object.entries(d.yer))if(i!==id){dx.push(q.x,q.x+q.w/2,q.x+q.w);dy.push(q.y,q.y+q.h/2,q.y+q.h);}
  const yak=(l,c)=>{let en=6/D.olcek,s=null;for(const a of l)for(const v of c){const f=a-v;if(Math.abs(f)<en){en=Math.abs(f);s=[f,a];}}return s;};
  const git=v=>{
    let mx=(v.clientX-x0)/D.olcek,my=(v.clientY-y0)/D.olcek;if(!oy&&Math.hypot(mx,my)*D.olcek<4)return;if(!oynar(r)){if(!oy)bildirim(app.kilit?"Düzen kilitli":"Bu öğe kilitli");oy=true;return;}oy=true;let cx=null,cy=null;
    if(!yon){let x=b.x+mx,y=b.y+my;if(!v.altKey){cx=yak(dx,[x,x+b.w/2,x+b.w]);cy=yak(dy,[y,y+b.h/2,y+b.h]);}r.x=Math.round(Math.max(0,Math.min(x+(cx?.[0]||0),E.w-b.w)));r.y=Math.round(Math.max(0,Math.min(y+(cy?.[0]||0),d.h-b.h)));}
    else{let l=b.x,t=b.y,s=b.x+b.w,a=b.y+b.h;const sl=yon.endsWith("b"),sg=yon.endsWith("d"),us=yon[0]==="k",al=yon[0]==="g";
      if(sl){l+=mx;cx=yak(dx,[l]);l=Math.max(0,Math.min(l+(cx?.[0]||0),s-24));}if(sg){s+=mx;cx=yak(dx,[s]);s=Math.min(E.w,Math.max(s+(cx?.[0]||0),l+24));}
      if(us){t+=my;cy=yak(dy,[t]);t=Math.max(0,Math.min(t+(cy?.[0]||0),a-24));}if(al){a+=my;cy=yak(dy,[a]);a=Math.min(d.h,Math.max(a+(cy?.[0]||0),t+24));}
      r.x=Math.round(l);r.y=Math.round(t);r.w=Math.round(s-l);r.h=Math.round(a-t);}
    alanCiz();const q=$("#kat"),o=D.olcek;if(cx)q.append(h("i",{class:"cz d",style:{left:cx[1]*o+"px"}}));if(cy)q.append(h("i",{class:"cz y",style:{top:cy[1]*o+"px"}}));
    q.append(h("span",{class:"olcu",style:{left:(r.x+r.w/2)*o+"px",top:Math.min((r.y+r.h)*o+6,d.h*o-24)+"px"}},yon?`${r.w} × ${r.h}`:`sol ${r.x}  üst ${r.y}`));
  };
  const bit=v=>{removeEventListener("pointermove",git);removeEventListener("pointerup",bit);removeEventListener("pointercancel",bit);suru.is=false;
    if(!oy&&!yon){const t=document.elementsFromPoint(v.clientX,v.clientY).find(q=>q.dataset?.tik);if(t?.dataset.tik==="haritaSec")haritaSec(id);}else{isle();katCiz();sagCiz();}
    $(`#kat [data-id="${id}"]`)?.focus({preventScroll:true});if(!oy)acikta();};
  addEventListener("pointermove",git);addEventListener("pointerup",bit);addEventListener("pointercancel",bit);
}
function haritaSec(id){
  const w=sayfa().oge[id],p=pencere("Harita seç",h("div",{class:"frm gen"},h("p",{class:"ac"},"Açık QGIS projesindeki haritalar. Katmanlar, renkler ve etiketler birlikte gelir."),h("div",{class:"hsc"},Object.entries(HARITA).map(([k,t])=>h("button",{"aria-pressed":String(w.ayar.harita===k),onclick:()=>{const ilk=!w.ayar.harita;w.ayar.harita=k;delete w.ayar.gorunum;delete D.rt.bak[id];delete D.rt.kapali[id];if(ilk)Object.values(sayfa().oge).forEach(o=>{if("kaynak"in o.ayar&&!o.ayar.kaynak)varsayilan(o.tur,o.ayar,anaKatman(k));if(W[o.tur].kap)o.ayar.ogeler?.forEach(y=>{if("kaynak"in y.ayar&&!y.ayar.kaynak)varsayilan(y.tur,y.ayar,anaKatman(k));});});p.kapat();isle();hepsi();}},h("span",{html:kucukHarita(k)}),h("b",{},t.ad),h("small",{},haritaKatman(k).map(x=>x[1]).join(", ")))))),"orta");
}

function bolgeForm(b){
  const k=b.id,g=b.gor??={},don=()=>{isle();alanCiz();sagCiz();},z=["yok","yuzey","ana"].includes(g.zemin||"yuzey")?g.zemin||"yuzey":"ozel",KT=(ad,v,f)=>h("label",{class:"kl"},h("input",{type:"checkbox",checked:!!v,onchange:e=>f(e.target.checked)}),ad);
  return[h("p",{class:"ac"},"Bütün sayfalarda ortaktır. Widget eklemek için soldan birine bas ya da sürükleyip bu alana bırak."),h("button",{class:"b ana2 tamb",onclick:ekleAc},ikon("ekle",16),"İçine widget ekle"),
    h("label",{class:"al"},h("span",{},`Yükseklik (${EKRAN[D.ekran].ad})`),h("input",{type:"number",min:28,max:360,value:duzen(b,D.ekran).h,onchange:e=>bolgeBoy(k,+e.target.value||64)})),
    h("label",{class:"al"},h("span",{},"Zemin"),secim([["yuzey","Tema: widget zemini"],["ana","Tema: ana renk"],["yok","Saydam"],["ozel","Başka renk"]],z,v=>{g.zemin=v==="ozel"?"#ffffff":v;don();})),z==="ozel"&&renk("Zemin rengi",g.zemin,v=>{g.zemin=v;}),
    KT("Yazı rengi ayrı olsun",g.renk,v=>{if(v)g.renk=app.tema.metin;else delete g.renk;don();}),g.renk&&renk("Yazı rengi",g.renk,v=>{g.renk=v;}),
    KT("Sayfayla arasında çizgi",g.cizgi!==false,v=>{g.cizgi=v;don();}),KT("Gölge",g.golge,v=>{g.golge=v;don();}),KT("Sayfa kaysa da yerinde kalsın",b.sabit!==false,v=>{b.sabit=v;don();}),KT("Bu sayfada göster",true,v=>bolgeGoster(k,v)),
    h("button",{class:"b tamb",onclick:()=>bolgeKaldir(k)},ikon("sil",16),"Bölümü kaldır")].filter(Boolean);
}
function sagCiz(){
  const e=$("#sag"),w=oge(),r=yer(),y=e.scrollTop,od=e.contains(document.activeElement)?[...e.querySelectorAll("input,select,button,textarea,summary")].indexOf(document.activeElement):-1;if(D.canli)return;
  const x=W[w?.tur]?.kap&&D.cbo?cubukOge(w).find(q=>q._o.id===D.cbo):null,son=()=>{e.scrollTop=y;if(od>=0)e.querySelectorAll("input,select,button,textarea,summary")[od]?.focus({preventScroll:true});};
  if(x){e.replaceChildren(h("div",{class:"sagb"},h("button",{class:"b gri",onclick:()=>cubukSec(w,null)},ikon("ok",16),w.ad),h("label",{class:"wad"},ikon(x._o.ikon||x.tur,20),h("input",{class:"ince",value:x.ad,"aria-label":"Panel adı",onchange:v=>{x._o.ad=v.target.value.trim()||x._o.ad;isle();cubukTazele(w.id);alanCiz();solCiz();}}))),h("div",{class:"sagi"},cubukOgeForm(w,x)));return son();}
  if(!w||!r){const S=asil(),b=D.bolge&&sayfa();e.replaceChildren(h("div",{class:"sagb"},b&&h("button",{class:"b gri",onclick:()=>bolgeSec(null)},ikon("ok",16),"Sayfaya dön"),h("h3",{},b?b.ad:S.ad)),h("div",{class:"sagi"},b?bolgeForm(b):[h("p",{class:"ac"},"Ayarları görmek için bir öğeye bas ya da soldan yeni widget ekle."),["ust","alt"].map(k=>{const g=bolgeAl(app,k,S);return h("button",{class:"b tamb",onclick:()=>bolgeAc(k)},ikon(k,17),(k==="ust"?"Üst bölüm":"Alt bölüm")+(g?"ü düzenle":" ekle"));})]));return son();}
  const sk=[["icerik","İçerik"],["tasarim","Tasarım"],["gorunum","Yerleşim"],["eylem","Eylem"]];
  e.replaceChildren(h("div",{class:"sagb"},h("label",{class:"wad"},ikon(w.tur,20),h("input",{class:"ince",value:w.ad,"aria-label":"Öğe adı",onchange:v=>{w.ad=v.target.value.trim()||w.ad;isle();solCiz();katCiz();}})),h("div",{class:"grp tam"},sk.map(([k,a])=>h("button",{"aria-pressed":String(k===D.sag),onclick:()=>{D.sag=k;sagCiz();}},a)))),h("div",{class:"sagi"},{icerik:sagIcerik,tasarim:sagTasarim,gorunum:sagGorunum,eylem:sagEylem}[D.sag](w,r).filter(Boolean)));son();
}
const ozelAyarForm=w=>[...[T_KAYNAK,...ozelForm(w),T_GORUNUR,T_HEDEF].map(x=>alanForm(x,w)),w.ag===false&&h("label",{class:"kl"},h("input",{type:"checkbox",onchange:()=>{agAyar(w._o||w,true);if(w._o)cubukTazele(D.secili);isle();hepsi();}}),"İnternetten içerik almasına izin ver")].filter(Boolean);
function sagIcerik(w){
  return[...(w.tur==="ozel"?ozelAyarForm(w):W[w.tur].form.map(x=>alanForm(x,w))),w.tur==="ozel"?h("div",{class:"dz"},!w.asil&&h("button",{class:"b tamb",onclick:e=>menuAc(e,Object.values(OZEL_SABLON).map(([ad,f])=>[ad,()=>{w.kod=f(w.ayar.kaynak);w.ayar={kaynak:w.ayar.kaynak};D.hata={};isle();hepsi();}]))},ikon("sayfa",17),"Hazır örnekten başla"),h("button",{class:"b tamb",onclick:()=>{D.kod=true;hepsi();}},ikon("ozel",17),"Kodu aç"),w.asil&&h("button",{class:"b tamb",onclick:()=>{const s=w.asil;delete w.asil;delete w.kod;Object.assign(w,s);isle();hepsi();}},"Aslına dön")):KOD_ORNEK[w.tur]&&h("button",{class:"b tamb",title:"Bu widget'ın kopyası kod olarak açılır",onclick:()=>koda(w)},ikon("ozel",17),"Kodunu düzenle"),h("button",{class:"b tamb",title:"Bütün projelerinde kullanılır, arkadaşınla paylaşılabilir",onclick:()=>kendiSakla(w,yer())},ikon("ekle",17),"Kendi widget'larıma kaydet")];
}
function koda(w){const a={tur:w.tur,ad:w.ad,ayar:kopya(w.ayar)};w.kod=KOD_ORNEK[w.tur](w);w.asil=a;w.gor.zemin??=w.tur==="metin"?"yok":"yuzey";w.tur="ozel";w.ayar={kaynak:w.ayar.kaynak||Object.keys(KATMAN)[0]||null};D.kod=true;D.kodSek="js";isle();hepsi();}
function sagGorunum(w,r){
  const E=EKRAN[D.ekran],d=duzen(sayfa(),D.ekran),kp=!oynar(r),sn=(k,a,en)=>h("label",{},a,h("input",{type:"number",disabled:kp,value:r[k],onchange:e=>{const s=k==="w"||k==="h"?24:0;r[k]=Math.round(Math.max(s,Math.min(en(),+e.target.value||0)));isle();hepsi();}}));
  const hz=(k,o)=>h("div",{class:"grp tam"},o.map(([v,a])=>h("button",{disabled:kp,"aria-pressed":String(r[k]===v),onclick:()=>{r[k]=v;isle();hepsi();}},a)));
  return[h("h4",{},"Yer ve boyut",h("small",{}," "+E.ad)),h("div",{class:"dort"},sn("x","Sol",()=>E.w-r.w),sn("y","Üst",()=>d.h-r.h),sn("w","Genişlik",()=>E.w-r.x),sn("h","Yükseklik",()=>d.h-r.y)),
    h("div",{class:"al"},h("span",{},"Yatayda bağlı"),hz("ax",[["sol","Sol"],["orta","Orta"],["sag","Sağ"],["doldur","Doldur"],["oran","Oranla"]])),h("div",{class:"al"},h("span",{},"Dikeyde bağlı"),hz("ay",[["ust","Üst"],["alt","Alt"],["doldur","Doldur"],["oran","Oranla"]])),h("p",{class:"ac"},"Ekran büyüyünce öğe bağlı olduğu kenara mesafesini korur. Oranla seçilirse ekranla birlikte büyür. Denemek için üstten daha büyük bir ekran boyutu seç."),
    h("label",{class:"kl"},h("input",{type:"checkbox",checked:!!r.kilit,onchange:e=>{r.kilit=e.target.checked;isle();hepsi();}}),"Kilitle"),!D.bolge&&h("label",{class:"kl"},h("input",{type:"checkbox",checked:!!r.sabit,onchange:e=>{r.sabit=e.target.checked;isle();hepsi();}}),"Sabitle, sayfa kaysa da görünür kalsın"),
    w.tur==="metin"&&h("label",{class:"al"},h("span",{},`Yazı ölçeği, yalnızca ${E.ad.toLocaleLowerCase("tr")} (%)`),h("input",{type:"number",min:40,max:250,value:Math.round((r.yazi||(D.ekran==="telefon"&&w.ayar.boyut>26?.7:1))*100),onchange:e=>{r.yazi=Math.max(.4,Math.min(2.5,+e.target.value/100||1));isle();alanCiz();}}))].filter(Boolean);
}
function boya(s,dil){
  const r=dil==="html"?/(<!--[\s\S]*?-->)|(<\/?[\w-]+|\/?>)|("[^"]*")|(\{[\w:|]+\})/g:dil==="json"?/()("(?:[^"\\]|\\.)*"(?=\s*:))|("(?:[^"\\]|\\.)*")|\b(true|false|null|-?\d+(?:\.\d+)?)\b/g:dil==="css"?/(\/\*[\s\S]*?\*\/)|([\w-]+(?=\s*:))|("[^"]*"|#[\da-f]{3,8}\b)|(-?\d+(?:\.\d+)?(?:px|%|em|rem)?)/gi:/(\/\/.*|\/\*[\s\S]*?\*\/)|\b(const|let|var|function|return|if|else|for|of|in|new|true|false|null|await|async)\b|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(\d+(?:\.\d+)?)\b/g;
  let o="",i=0;for(const m of s.matchAll(r)){o+=esc(s.slice(i,m.index));const n=[1,2,3,4].find(x=>m[x]);o+=n?`<i class="r${n}">${esc(m[0])}</i>`:esc(m[0]);i=m.index+m[0].length;}return o+esc(s.slice(i));
}
function kodKutu(deger,dil,degisti,ad){
  const no=h("div",{class:"kno","aria-hidden":"true"}),pre=h("pre",{"aria-hidden":"true"}),ta=h("textarea",{spellcheck:"false",wrap:"off",value:deger,"aria-label":ad||"Kod",autocapitalize:"off"});
  const ciz=()=>{pre.innerHTML=boya(ta.value,dil)+"\n";no.innerHTML=ta.value.split("\n").map((_,i)=>`<span${i+1===kut._s?' class="h"':""}>${i+1}</span>`).join("");};
  ta.addEventListener("input",()=>{ciz();clearTimeout(ta._t);ta._t=setTimeout(()=>degisti(ta.value),350);});ta.addEventListener("scroll",()=>{pre.style.transform=`translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`;no.style.transform=`translateY(${-ta.scrollTop}px)`;});
  ta.addEventListener("blur",()=>{if(ta._t){clearTimeout(ta._t);ta._t=0;degisti(ta.value);}});
  ta.addEventListener("keydown",e=>{if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();ta.setRangeText("  ",ta.selectionStart,ta.selectionEnd,"end");ta.dispatchEvent(new Event("input"));}if(e.key==="Escape")ta.blur();});
  const kut=h("div",{class:"kod"},h("div",{class:"knk"},no),h("div",{class:"kic"},pre,ta));kut._satir=s=>{kut._s=s;ciz();};kut._yaz=v=>{ta.value=v;ciz();};ciz();return kut;
}
function jsonHata(e,s){const m=/position (\d+)/.exec(e.message),l=/line (\d+)/.exec(e.message);return{m:"Yazım hatası: "+e.message.replace(/ in JSON.*$/,""),s:l?+l[1]:m?s.slice(0,+m[1]).split("\n").length:null};}
let kutu=null;
function kodCiz(){
  const k=$("#kodk"),wu=oge(),w=wu&&D.cbo&&W[wu.tur].kap&&cubukOge(wu).find(x=>x._o.id===D.cbo&&x.tur==="ozel")||wu;k.hidden=!D.kod||D.canli;kutu=null;if(k.hidden){k.replaceChildren();return;}
  const kap=()=>h("button",{class:"b ik1",title:"Kodu kapat, çıktıyı göster",onclick:()=>{D.kod=false;hepsi();}},ikon("kapat",16));
  if(!w){k.replaceChildren(h("div",{class:"kbs"},h("b",{},"Kod"),h("span",{class:"yay"}),kap()),h("p",{class:"ac p"},"Kodunu görmek için bir öğe seç."));return;}
  const ozel=w.tur==="ozel",har=w.tur==="harita"&&popSrc(w),sk=ozel?[["html","HTML"],["css","CSS"],["js","JavaScript"],["json","Ayarlar"]]:[["ayar","Öğe ayarları"],...(har?[["popup","Pop-up"]]:[])];if(!sk.some(x=>x[0]===D.kodSek))D.kodSek=ozel?"js":"ayar";const s=D.kodSek;
  const oku=()=>ozel?w.kod[s]:s==="popup"?popupKod(app,har):JSON.stringify({ad:w.ad,ayar:w.ayar,gorunum:w.gor,eylem:w.eylem},(a,v)=>typeof v==="string"&&v.startsWith("data:image/")?v.slice(0,40)+"...":v,2);
  const yaz=v=>{
    if(!ozel&&s==="ayar"){let j;try{j=JSON.parse(v);if(!j||typeof j!=="object"||typeof j.ayar!=="object"||!j.ayar||typeof j.gorunum!=="object"||!j.gorunum||!Array.isArray(j.eylem))throw Error("ad, ayar, gorunum ve eylem bölümleri bulunmalı");if(j.ayar.harita&&!HARITA[j.ayar.harita])throw Error("Harita yok: "+j.ayar.harita+". Olanlar: "+Object.keys(HARITA).join(", "));if(j.ayar.kaynak&&!katmanAl(j.ayar.kaynak))throw Error("Katman yok: "+j.ayar.kaynak);const ea=[j.ayar.alan,j.ayar.sirala,...(j.ayar.alanlar||[])].find(x=>x&&!alanlar(j.ayar.kaynak)[x]);if(ea)throw Error("Alan yok: "+ea);if(j.ayar.islem&&!ISLEM[j.ayar.islem])throw Error("Hesap yok: "+j.ayar.islem);}catch(e){D.hata[w.id]=jsonHata(e,v);return hataCiz();}
      if(w.ayar.resim&&String(j.ayar.resim).endsWith("..."))j.ayar.resim=w.ayar.resim;delete D.hata[w.id];w.ad=String(j.ad||w.ad);w.ayar=j.ayar;w.gor=j.gorunum;w.eylem=j.eylem;}
    else if(s==="popup")app.popup[har]=v;
    else{if(s==="json"){try{JSON.parse(v);delete D.hata[w.id];}catch(e){D.hata[w.id]=jsonHata(e,v);return hataCiz();}}w.kod[s]=v;}
    hataCiz();isle();alanCiz();sagCiz();solCiz();
  };
  kutu=kodKutu(oku(),s==="popup"?"html":s==="ayar"?"json":s,yaz,w.ad+" kodu");kutu._id=w.id;
  k.replaceChildren(h("div",{class:"kbs"},h("b",{class:"kad1"},w.ad),h("div",{class:"grp"},sk.map(([a,b])=>h("button",{"aria-pressed":String(a===s),onclick:()=>{D.kodSek=a;kodCiz();}},b))),h("span",{class:"yay"}),kap()),kutu,h("div",{class:"kht",role:"status"}));hataCiz();
}
function hataCiz(){const e=$(".kht");if(!e||!kutu)return;const x=D.hata[kutu._id];e.classList.toggle("v",!!x);e.textContent=x?(x.s?`Satır ${x.s}: `:"")+x.m+". Son çalışan hali ekranda.":"Değişiklik anında yukarıya yansır.";const js=D.kodSek;kutu._satir(x&&(js!=="html"&&js!=="css"&&js!=="popup")?x.s:null);}

addEventListener("keydown",e=>{
  const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),t=e.target;if(c&&(k==="s"||k==="o"))e.preventDefault();if($("dialog[open]"))return;
  if(c&&k==="o")return dosyaAc();if(!app)return;
  if(c&&k==="s"){document.activeElement?.blur?.();isle();e.shiftKey?farkliKaydet():kaydet();return;}
  if(c&&["0","+","=","-"].includes(k)){e.preventDefault();return k==="0"?sigdir():yakinlas(D.olcek*(k==="-"?1/1.2:1.2));}
  const yz=t.matches?.("textarea,input:not([type=checkbox]):not([type=range]):not([type=color]):not([type=file])"),y=/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
  if(c&&(k==="z"||k==="y")){if(yz&&(t.closest(".kod")||t.type==="search"||t.value!==t._ilk))return;e.preventDefault();return k==="z"&&!e.shiftKey?gerial("geri","ileri"):gerial("ileri","geri");}
  if(y||D.canli)return;
  if(c&&k==="x"&&oge()){e.preventDefault();pano={w:kopya(oge()),r:kopya(yer())};silo();}
  else if(c&&k==="c"&&oge())pano={w:kopya(oge()),r:kopya(yer())};else if(c&&k==="v"&&pano){e.preventDefault();yapistir(pano);}else if(c&&k==="d"&&oge()){e.preventDefault();cogalt();}
  else if((k==="delete"||k==="backspace")&&oge()){e.preventDefault();if(D.cbo&&W[oge().tur].kap)icSil(oge(),D.cbo);else silo();}else if(k==="escape"){D.oynat=null;sec1(null);}
  else if(k.startsWith("arrow")&&yer()&&document.activeElement?.closest("#kat, body")&&!document.activeElement.closest("#sol,#sag,#rail,#ust,#arac")){e.preventDefault();const r=yer();if(!oynar(r))return bildirim("Kilitli");const a=e.shiftKey?10:1,d=duzen(sayfa(),D.ekran);if(k==="arrowleft")r.x=Math.max(0,r.x-a);if(k==="arrowright")r.x=Math.min(EKRAN[D.ekran].w-r.w,r.x+a);if(k==="arrowup")r.y=Math.max(0,r.y-a);if(k==="arrowdown")r.y=Math.min(d.h-r.h,r.y+a);alanCiz();clearTimeout(isle.y);isle.y=setTimeout(()=>{isle();sagCiz();},300);}
});
document.addEventListener("focusin",e=>{e.target._ilk=e.target.value;});document.addEventListener("change",e=>{e.target._ilk=e.target.value;},true);
addEventListener("beforeunload",e=>{if(app&&D.kirli)e.preventDefault();});
let bt;addEventListener("resize",()=>{clearTimeout(bt);bt=setTimeout(()=>{if(app){if(D.oto&&!D.canli)D.zoom=null;alanCiz();}},80);});
document.addEventListener("wheel",e=>{if((e.ctrlKey||e.altKey)&&app&&e.target.closest?.("#alan")&&!D.canli){e.preventDefault();yakinlas(D.olcek*Math.exp(-e.deltaY*.002),e.clientX,e.clientY);}},{passive:false});

const T_KAYNAK={k:"kaynak",t:"kaynak",ad:"Veri"},T_HEDEF={k:"hedef",t:"hedef",ad:"Bağlı harita"},T_GORUNUR={k:"gorunur",t:"ac",ad:"Yalnızca haritada görünen kayıtlar"},T_HEDEF_G={...T_HEDEF,iste:a=>a.gorunur};
const OP={"=":(a,b)=>a==b,">":(a,b)=>a>b,"<":(a,b)=>a<b,"≥":(a,b)=>a>=b,"≤":(a,b)=>a<=b,"içerir":(a,b)=>String(a).toLocaleLowerCase("tr").includes(String(b).toLocaleLowerCase("tr"))};
const topla=v=>v.reduce((a,b)=>a+b,0),ortala=v=>v.length?topla(v)/v.length:null;
const ISLEM={
toplam:["Toplam",v=>v.length?topla(v):null],
ortalama:["Ortalama",ortala],
ortanca:["Ortanca",v=>{if(!v.length)return null;const s=[...v].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;}],
enb:["En büyük",v=>v.length?v.reduce((a,b)=>a>b?a:b):null],
enk:["En küçük",v=>v.length?v.reduce((a,b)=>a<b?a:b):null],
adet:["Kayıt sayısı",(v,k)=>k.length],
farkli:["Farklı değer sayısı",(v,k,a)=>new Set(k.map(r=>r[a]).filter(x=>x!=null&&x!=="")).size],
sapma:["Standart sapma",v=>{if(v.length<2)return null;const o=ortala(v);return Math.sqrt(topla(v.map(x=>(x-o)**2))/(v.length-1));}]
};
const ISLEMLER=Object.entries(ISLEM).map(([k,v])=>[k,v[0]]);
const hesapla=(k,alan,islem)=>(ISLEM[islem]||ISLEM.toplam)[1](k.map(r=>r[alan]).filter(x=>typeof x==="number"&&Number.isFinite(x)),k,alan);
const sirala=(k,a,ters)=>{const s=ters?-1:1;return[...k].sort((x,y)=>{const p=x[a],q=y[a];return p==null?(q==null?0:1):q==null?-1:s*(typeof p==="number"&&typeof q==="number"?q-p:String(p).localeCompare(String(q),"tr",{numeric:true}));});};
const yeniRt=()=>({suz:{},sec:{},hedef:{},kapali:{},bak:{},acikPanel:{},harita:{},sinir:{},saydam:{},etkapali:{},popkapali:{},altlik:{},cubuk:{},yan:{},sekme:{},bolum:{},slayt:{},wd:{},cizim:{},konum:null,rota:null,aranan:[],sayfa:null,dinle:new Set(),oynat:new Set()});
const bolgeler=(a,yalnizAcik)=>[...a.sayfalar,...["ust","alt"].map(k=>a[k]).filter(b=>b&&(!yalnizAcik||b.acik))];
const cubukOge=w=>(w.ayar.ogeler||[]).filter(o=>W[o.tur]).map(o=>({id:w.id+"_"+o.id,tur:o.tur,ad:o.ad||W[o.tur].ad,ayar:o.ayar,eylem:o.eylem??=[],gor:{},...(o.kod?{kod:o.kod}:{}),...(o.ag===false?{ag:false}:{}),_o:o}));
const tumOge=(a,yalnizAcik)=>bolgeler(a,yalnizAcik).flatMap(p=>Object.values(p.oge).flatMap(w=>[[w,p],...(W[w.tur]?.kap?cubukOge(w).map(x=>[x,p,w]):[])]));
const kaynaklari=w=>[w.ayar.kaynak,...(w.ayar.sekmeler||[]).map(s=>s.kaynak),...(w.ayar.kaynaklar||[]).map(s=>s.kaynak),w.ayar.yolKaynak,...(w.ayar.engel||[]).map(s=>s.kaynak)].filter(Boolean);
function kayitlar(ctx,kaynak,wid){
  if(!kaynak)return[];
  const[src,g]=kaynak.split("/");let k=KATMAN[src]?.kayit||[];
  for(const[id,f]of Object.entries(ctx.rt.suz))if(f.src===src&&id!==wid&&(!f.sayfa||f.sayfa===ctx.sayfa?.id))k=k.filter(f.fn);
  if(g==="secili"){const s=new Set(ctx.rt.sec[src]||[]);k=k.filter(r=>s.has(r.id));}
  else if(g){const v=veriAl(ctx.app,src).gorunum.find(x=>x.id===g);if(v){if(v.alan&&v.deger!=="")k=k.filter(r=>r[v.alan]!=null&&OP[v.op](r[v.alan],typeof r[v.alan]==="number"?Number(v.deger):v.deger));if(v.sirala)k=sirala(k,v.sirala);if(v.adet>0)k=k.slice(0,v.adet);}}
  const h=wid&&ctx.rt.hedef[wid];if(h&&h.src===src){const s=new Set(h.id);k=k.filter(r=>s.has(r.id));}
  return k;
}
const kesisir=(b,s)=>b&&b[0]<=s[2]&&b[2]>=s[0]&&b[1]<=s[3]&&b[3]>=s[1];
function kayitW(ctx,w,kaynak=w.ayar.kaynak,gorunur=w.ayar.gorunur){
  const k=kayitlar(ctx,kaynak,w.id);if(!gorunur)return k;
  const m=hedefHarita(ctx,w.ayar),s=m&&ctx.rt.sinir[m.id];return s?k.filter(r=>kesisir(r.b,s)):k;
}
const ayniMi=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
function sec(ctx,w,src,id,ekle){
  const rt=ctx.rt,eski=rt.sec[src]||[],l=id==null?[]:[].concat(id);
  const yeni=ekle?(l.every(x=>eski.includes(x))?eski.filter(x=>!l.includes(x)):[...new Set([...eski,...l])]):ayniMi(eski,l)?[]:l;
  rt.sec[src]=yeni;rt.sonSec=src;eylemYap(ctx,w,"secim",{src,id:yeni});bildir(ctx);
}
const cokluMu=e=>!!(e&&(e.ctrlKey||e.metaKey||e.shiftKey));
const seciliKayit=(ctx,kaynak)=>{const src=kok1(kaynak),s=ctx.rt.sec[src];if(s?.length)return(KATMAN[src]?.kayit||[]).find(r=>r.id===s[0])||null;const k=kaynak&&kaynak.includes("/")&&!kaynak.endsWith("/secili")?kayitlar(ctx,kaynak):[];return k.length===1?k[0]:null;};
function baglantiAc(adres,r,ayni){
  let y=String(adres||"").trim();if(r)y=doldur(y,r,/^\{/.test(y)?x=>x:x=>encodeURIComponent(x));
  if(!/^(https?:\/\/|mailto:|tel:)/i.test(y))return false;
  if(ayni||/^(mailto|tel):/i.test(y))location.href=y;else window.open(y,"_blank","noopener");return true;
}
function eylemYap(ctx,w,olay,v){
  const rt=ctx.rt;
  for(const e of w?.eylem||[]){
    if(e.olay!==olay)continue;
    if(e.yap==="yakinlas")rt.harita[e.hedef]?.git(v?.src,v?.id||[]);
    if(e.yap==="suz")for(const id of[].concat(e.hedef||[]))v?.id?.length?rt.hedef[id]=v:delete rt.hedef[id];
    if(e.yap==="sayfa"&&e.hedef&&(olay!=="secim"||v?.id?.length))ctx.sayfaAc?.(e.hedef);
    if(e.yap==="baglanti"&&(olay!=="secim"||v?.id?.length)){const r=v?.id?.length?katmanAl(v.src)?.kayit.find(x=>x.id===v.id[0]):seciliKayit(ctx,w.ayar.kaynak);baglantiAc(e.adres,r,e.ayni);}
    if(e.yap==="katman"&&e.hedef&&e.katman){const m=haritaBul(ctx,e.hedef);if(m){const k=kapaliAl(ctx,m),var_=k.includes(e.katman),kp=e.nasil==="ac"?false:e.nasil==="kapat"?true:!var_;rt.kapali[m.id]=kp?[...new Set([...k,e.katman])]:k.filter(x=>x!==e.katman);}}
    if(e.yap==="temizle"){rt.suz={};rt.hedef={};rt.sec={};rt.sifir=(rt.sifir||0)+1;}
    if(e.yap==="filtre"&&e.alan&&e.deger!=null){const x=tumOge(ctx.app).find(([o])=>o.id===e.hedef&&o.tur==="suzgec");if(x){const[o,p]=x;suzKoy(ctx,o.id,kok1(o.ayar.kaynak),{[e.alan]:{sec:[e.deger]}},o.ayar.birles);const f=rt.suz[o.id];f.dis=eylemYap.n=(eylemYap.n||0)+1;if(o.ayar.buSayfa)f.sayfa=p.id;}}
    if(e.yap==="ilk")rt.harita[e.hedef]?.ilk();
    if(e.yap==="git"&&(olay!=="secim"||v?.id?.length)){const x=document.querySelector(`.sahne [data-w="${e.hedef}"]`),r=x?.getBoundingClientRect();if(r&&Math.min(r.bottom,innerHeight)-Math.max(r.top,0)<r.height*.7)x.scrollIntoView({behavior:"smooth",block:r.height<innerHeight*.8?"center":"start"});}
    if(e.yap==="panel")rt.cubuk[e.hedef]?.(e.oge);
    if(e.yap==="esle"&&v?.bak)rt.harita[e.hedef]?.esle(v.bak);
  }
}
const bildir=ctx=>[...ctx.rt.dinle].forEach(f=>f());
const bosluk=(ik,yazi,dugme,tik)=>h("div",{class:"bos"},ikon(ik,24),h("p",{},yazi),dugme&&h("button",{class:"bosd","data-tik":tik},dugme));
const haritaBul=(ctx,id)=>tumOge(ctx.app).map(x=>x[0]).find(o=>o.id===id&&o.tur==="harita");
const hedefHarita=(ctx,a)=>{const s=ctx.sayfa.oge[a.hedef]||Object.values(ctx.sayfa.oge).find(o=>o.tur==="harita"&&o.ayar.harita);return s?.tur==="harita"&&s.ayar.harita?s:null;};
const kapaliAl=(ctx,m)=>ctx.rt.kapali[m.id]??m.ayar.kapali??[];
const govde=(el,...c)=>el.replaceChildren(h("div",{class:"wg"},...c));
const canli=(el,f)=>{el._guncel=f;f();};
const yuksuz=(el,ik,s,yok)=>el.replaceChildren(bosluk(ik,veriDurum(s,yok)));
const hazirMi=s=>!!katmanAl(s)&&!okunuyor(s)&&!katmanAl(s).hata;
const SAYFA=300;
const dahaFazla=(el,n,top)=>n<top&&h("button",{type:"button",class:"dhf",onclick:()=>{el._n=n+SAYFA;el._guncel();}},`Daha fazla göster (${tr(top-n)} kayıt)`);
function sayiYaz(v,a={}){
  if(v==null||!Number.isFinite(v))return"yok";
  let x=v,e="";const m=Math.abs(v);if(a.kisalt&&m>=1e4){const[b,s]=m>=1e9?[1e9," mr"]:m>=1e6?[1e6," mn"]:[1e3," bin"];x=v/b;e=s;}
  const o=a.ondalik===""||a.ondalik==null?null:Math.max(0,Math.min(6,+a.ondalik));
  return(a.isaret&&v>0?"+":"")+(o!=null?tr(x,o):e?Number(x).toLocaleString("tr-TR",{maximumFractionDigits:Math.abs(x)>=100?0:1}):Math.abs(x)>=1000?tr(Math.round(x)):tr(x))+e;
}
const degerYaz=v=>v==null?"":typeof v==="number"?tr(v):String(v);
function metinDoldur(ctx,w,s,kac=x=>x){
  s=String(s??"").replace(/\{uygulama\}/g,()=>kac(ctx.app.ad)).replace(/\{sayfa\}/g,()=>kac(ctx.sayfa.ad)).replace(/\{yil\}/g,String(new Date().getFullYear()));
  const a=w.ayar,k=a.kaynak?kayitW(ctx,w):[],A=a.kaynak?alanlar(a.kaynak):{},r=a.kaynak?seciliKayit(ctx,a.kaynak):null;let eksik=false;
  const m=String(s??"").replace(/\{(\w+):(\w+)(?:\|(\w+))?\}/g,(t,i,f,b)=>ISLEM[i]&&a.kaynak&&A[f]?kac(sayiYaz(hesapla(k,f,i),{kisalt:b==="kisa",ondalik:b==="tam"?0:null})):t)
    .replace(/\{(\w+)(?:\|(\w+))?\}/g,(t,f,b)=>{if(!a.kaynak||!A[f])return t;if(!r){eksik=true;return"–";}return kac(bicim(r[f],b??(typeof r[f]==="number"?"sayi":"")));});
  return{m,eksik};
}
const guvenliResim=u=>/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);)/i.test(String(u||"").trim())?String(u).trim():"";
function vurgula(yazi,q){
  if(!q)return[yazi];const d=duzYazi(yazi),i=d.indexOf(q);if(i<0||d.length!==yazi.length)return[yazi];
  return[yazi.slice(0,i),h("mark",{},yazi.slice(i,i+q.length)),yazi.slice(i+q.length)];
}
const PALET={acik:["#257de0","#f47230","#00b894","#f2a600","#ee7fac","#008a17","#6a4ce2","#ec4647"],koyu:["#338ced","#e76624","#00a888","#d28e05","#e24d8b","#0aac23","#9887ef","#eb6263"]};
function csvYaz(ad,bas,satir){
  const k=v=>{let s=v==null?"":typeof v==="number"?String(v).replace(".",","):String(v);if(typeof v!=="number"&&/^[=+\-@\t]/.test(s))s="'"+s;return/[;"\n\r]/.test(s)?`"${s.replace(/"/g,'""')}"`:s;};
  indir(new Blob(["\ufeff"+[bas,...satir].map(r=>r.map(k).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}),ad.replace(/[\\/:*?"<>|]+/g," ").trim()+".csv");
}
function katmanRenk(src){
  for(const t of Object.values(HARITA)){const L=t._c?.find(x=>x.id===src&&x.sinif);if(!L||!KATMAN[src]?._k)continue;
    const m=new Map();KATMAN[src]._k.forEach((r,i)=>{const s=Array.isArray(L.sinif[i])?L.sinif[i][0]:L.sinif[i],pl=L.siniflar[s]?.parca||[],p=(KATMAN[src].geo==="Çizgi"?[...pl].reverse():pl).find(q=>q.renk);const c=L.renk?.[i]||p?.renk;if(c)m.set(r.id,c);});return m;}
  return null;
}
const wBas=(a,ek)=>(a||ek)&&h("header",{class:"wb"},a?h("h4",{},a):h("span",{class:"yay"}),ek);
const bolgeAl=(a,k,s)=>{const b=a?.[k];return b?.acik&&!(s?.[k+"Yok"])?b:null;};
const bolgeH=(a,k,s,e)=>{const b=bolgeAl(a,k,s);return b?duzen(b,e,a).h:0;};
const govdeH=(a,s,e)=>EKRAN[e].h-(a?bolgeH(a,"ust",s,e)+bolgeH(a,"alt",s,e):0);
function bolgeDegis(a,f){
  const eski=a.sayfalar.map(s=>Object.keys(s.duzen).map(e=>[s,e,govdeH(a,s,e)])).flat();f();
  for(const[s,e,g]of eski){const d=s.duzen[e],y=govdeH(a,s,e);if(y===g||d.h>g+1)continue;const o=y/d.h;for(const r of Object.values(d.yer)){const u=Math.round(r.y*o),al=Math.round((r.y+r.h)*o);r.y=u;r.h=Math.max(20,al-u);}d.h=y;}
}
function yeniBolge(k){return{id:k,bolge:true,ad:k==="ust"?"Üst bölüm":"Alt bölüm",acik:true,sabit:true,gor:{},oge:{},duzen:{pc:{h:k==="ust"?64:48,yer:{}}}};}
function bolgeUret(b,e){
  const k=b.duzen.pc,E=EKRAN[e],o=E.w/EKRAN.pc.w,yer={};
  if(e==="tablet"){for(const[id,r]of Object.entries(k.yer)){const w=Math.min(r.w,E.w);yer[id]={...r,x:Math.round(Math.min(r.x*o,E.w-w)),w:Math.round(w>300?w*Math.max(o,.6):w)};}return{h:k.h,yer};}
  let x=12;for(const[id,r]of Object.entries(k.yer).sort((a,c)=>a[1].x-c[1].x)){const t=b.oge[id]?.tur,kal=E.w-12-x,w=t==="menu"?48:Math.min(r.w,kal,200);if(kal<40)break;yer[id]={...r,x:t==="menu"?E.w-60:x,w,ax:t==="menu"?"sag":"sol"};if(t!=="menu")x+=w+8;}
  return{h:Math.min(k.h,64),yer};
}
function bolgeEkle(a,k){
  bolgeDegis(a,()=>{if(a[k]){a[k].acik=true;return;}
    const b=a[k]=yeniBolge(k),n=EKRAN.pc.w,y=b.duzen.pc.h;
    if(k==="ust"){koy(b,"metin",{metin:"{uygulama}",boyut:19,kalin:true,dikey:"orta"},[12,8,460,y-16],{ad:"Uygulama adı"});koy(b,"menu",{hiza:"sag"},[n-692,0,680,y,"sag"]);}
    else koy(b,"metin",{metin:"{uygulama}, {yil}",boyut:13,hiza:"center",dikey:"orta"},[12,8,n-24,y-16,"doldur"],{ad:"Alt yazı"});});
  return a[k];
}
function indir(b,ad){const u=URL.createObjectURL(b),a=h("a",{href:u,download:ad});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);}

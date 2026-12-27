const $=(s,e=document)=>e.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function h(tag,attrs,...kids){
  const e=document.createElement(tag);
  for(const[k,v]of Object.entries(attrs||{})){
    if(v==null||v===false)continue;
    if(k.startsWith("on"))e.addEventListener(k.slice(2),v);
    else if(k==="style"&&typeof v==="object")for(const[a,b]of Object.entries(v)){if(b!=null)a.startsWith("--")?e.style.setProperty(a,b):e.style[a]=b;}
    else if(k==="html")e.innerHTML=v;
    else if(k==="value")e.value=v;
    else if(k==="checked")e.checked=!!v;
    else e.setAttribute(k,v===true?"":v);
  }
  e.append(...kids.flat(9).filter(x=>x!=null&&x!==false));
  return e;
}
const kopya=o=>JSON.parse(JSON.stringify(o));
const kimlik=(on="w")=>on+Math.random().toString(36).slice(2,8);
const duzYazi=s=>String(s??"").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");
const tr=(n,b)=>Number(n).toLocaleString("tr-TR",b==null?{maximumFractionDigits:2}:{minimumFractionDigits:b,maximumFractionDigits:b});

const IKON={
harita:"M9 4 3 6.5v13L9 17l6 2.5 6-2.5V4l-6 2.5zM9 4v13M15 6.5v13",katman:"m12 3 9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5",lejant:"M4 5h4v4H4zM4 15h4v4H4zM12 7h8M12 17h8",arama:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5",suzgec:"M3 5h18l-7 8v6l-4 2v-8z",gosterge:"M4 19V9M10 19V5M4 5h2M15 19h5M17.5 9v10M15 11l2.5-2",grafik:"M4 4v16h16M8 16v-5M12.5 16V8M17 16v-3",tablo:"M3 5h18v14H3zM3 10h18M3 14.5h18M9 5v14",liste:"M4 5h4v4H4zM4 15h4v4H4zM11 6h9M11 9h5M11 16h9M11 19h5",bilgi:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 7.6v.2",metin:"M5 6V4h14v2M12 4v16M9 20h6",gorsel:"M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M15.5 9.2v.1",dugme:"M4 8h16v8H4zM9 12h6",menu:"M4 7h16M4 12h16M4 17h16",ozel:"m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14",cubuk:"M3 9h18v6H3zM7.5 12v.1M12 12v.1M16.5 12v.1",
g_cubuk:"M4 4v16M4 6h13M4 11h9M4 16h15",g_sutun:"M3 20h18M6.500 20v-8M12 20V6M17.500 20v-11",g_cizgi:"m3 17 5-6 4 3 8-9M3 21h18",g_alan:"M3 20v-6l5-5 4 4 8-8v15z",g_pasta:"M12 3a9 9 0 1 0 9 9h-9zM15 3.500A9 9 0 0 1 20.500 9H15z",g_halka:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v5M20 16l-4.500-2",g_sacilim:"M4 4v16h16M8.500 15v.1M11 11v.1M14 13v.1M15 8v.1M18.500 6v.1",g_histogram:"M3 20h18M5 20v-5h3.500v5M8.500 20V9H12v11M12 20V6h3.500v14M15.500 20v-8H19v8",
toplam:"M17 5H7l6 7-6 7h10",ortalama:"M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM6 19 18 5",ortanca:"M12 4v16M6 9v6M18 9v6",enb:"M12 19V6M6 11l6-6 6 6",enk:"M12 5v13M6 13l6 6 6-6",adet:"M9.500 4 7.500 20M16.500 4l-2 16M4 9h16M3.500 15h16",
ekle:"M12 5v14M5 12h14",sayfa:"M6 3h8l4 4v14H6zM14 3v4h4",veri:"M5 6c0-4 14-4 14 0v12c0 4-14 4-14 0zM5 6c0 4 14 4 14 0M5 12c0 4 14 4 14 0",tema:"M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.300-2.500C12.300 17 13 15.500 15 15.500h2.500A3.500 3.500 0 0 0 21 12c0-5-4-9-9-9zM7.500 12v.1M9.500 8v.1M14.500 8v.1",genel:"M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
el:"M8 13V6.500a1.500 1.500 0 0 1 3 0V11M11 11V4.500a1.500 1.500 0 0 1 3 0V11M14 11V6a1.500 1.500 0 0 1 3 0v8.500a6 6 0 0 1-6 6c-2.500 0-3.800-1-5-3l-2.300-3.900a1.500 1.500 0 0 1 2.500-1.600L8 14",kilit:"M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",acik:"M6 11h12v9H6zM8.500 11V7.500a3.500 3.500 0 0 1 6.700-1.500",igne:"M9 4h6l-1 6 3 3H7l3-3zM12 13v7",cogalt:"M8 8h12v12H8zM4 16V4h12",sil:"M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13",bekleyen:"M4 13l2-8h12l2 8v6H4zM4 13h5l1 2.500h4L15 13h5",yenile:"M20 11A8 8 0 0 0 5.500 7L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 4L20 15M20 20v-5h-5",pc:"M3 5h18v11H3zM9 20h6M12 16v4",tablet:"M6 3h12v18H6zM11 18h2",telefon:"M8 3h8v18H8zM11 18h2",geri:"M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10",ileri:"m15 7 5 5-5 5M20 12H9a5 5 0 0 0 0 10",ok:"m15 6-6 6 6 6",sagok:"m9 6 6 6-6 6",eksi:"M5 12h14",sigdir:"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",kapat:"M6 6l12 12M18 6 6 18",goz:"M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z",kaydet:"M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",dosya:"M3 6h7l2 2h9v11H3z",yayin:"M12 15V4M8 8l4-4 4 4M5 15v5h14v-5",ev:"m4 11 8-7 8 7v9h-5v-6H9v6H4z",yukari:"m6 15 6-6 6 6",asagi:"m6 9 6 6 6-6",onay:"M5 12.5l4.5 4.5L19 7.5",uyari:"M12 4 2.500 20h19zM12 10v5M12 17.400v.2",panel:"M3 5h18v14H3zM8 5v14M16 5v14",nokta:"M11 5a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 19a1 1 0 1 0 2 0a1 1 0 1 0-2 0",tut:"M9 6v.1M15 6v.1M9 12v.1M15 12v.1M9 18v.1M15 18v.1",
secim:"M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M10 4h4M10 20h4M4 10v4M20 10v4",sutun:"M4 5h16v14H4zM9.500 5v14M14.500 5v14",indir:"M12 4v11M8 11l4 4 4-4M5 19h14",konum:"M12 21s-7-6.500-7-11a7 7 0 0 1 14 0c0 4.500-7 11-7 11zM12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z",sirala:"M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3",tam:"M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",cetvel:"M3 15 15 3l6 6L9 21zM7 11l2 2M10 8l3 3M13 5l2 2",disari:"M14 5h5v5M19 5l-8 8M11 6H5v13h13v-6",baglanti:"M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1",kalin:"M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z",italik:"M10 5h7M7 19h7M14 5l-4 14",baslik:"M6 5v14M18 5v14M6 12h12",farkli:"M8 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM15 12h6v6h-6z",sapma:"M3 19c5 0 5-13 9-13s4 13 9 13",
yildiz:"m12 4 2.500 5.200 5.500.800-4 4 1 5.700-5-2.700-5 2.700 1-5.700-4-4 5.500-.800z",kisi:"M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20c0-4 4-6 8-6s8 2 8 6",kisiler:"M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.700 3.500 2.500 3.500 5.500",bina:"M5 20V4h9v16M14 9h5v11M3 20h18M8 8h3M8 12h3M8 16h3",agac:"M12 21v-8M12 3 6 11h3l-4 5h14l-4-5h3z",damla:"M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z",araba:"M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2.500M17 16v2.500",takvim:"M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",para:"M3 6h18v12H3zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 9v.1M18 15v.1",posta:"M3 6h18v13H3zM3 7l9 7 9-7",ates:"M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 1.500-2 1-6 2-9.500z",dag:"M2.500 19 9 7l4 7 2.500-4 6 9z",okul:"M3 9l9-4 9 4-9 4zM7 11v5c3 2.500 7 2.500 10 0v-5M21 9v6",kalp:"M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20z",
mesaj:"M4 20l1.300-4A8 8 0 1 1 8 18.700zM9 9.500c0 3 2.500 5.500 5.500 5.500",yanpanel:"M3 5h18v14H3zM10 5v14M5.500 9h2M5.500 12h2",sekme:"M3 9h18v11H3zM3 9V5h6v4M9 5h6v4M15 5h5v4",bolum:"M4 4h16v5H4zM4 12h16M4 16h16M4 20h16",gomme:"M3 5h18v14H3zM3 9h18M10 12l4 2.500-4 2.500z",kart:"M4 4h16v16H4zM4 12h16M7 15h7M7 17.500h4M12 7v2",slayt:"M6 5h12v14H6zM3 8v8M21 8v8M6 16l4-4 3 3 2-2 3 3",ayrac:"M3 12h18M8 6h8M8 18h8",sayac:"M12 6a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15zM12 9.500v4l2.500 2M9.500 3h5",saat:"M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.500l3 2",paylas:"M17 3.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM7 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM17 15.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM9.300 10.900l5.400-3.500M9.300 13.100l5.400 3.500",yazdir:"M7 8V4h10v4M7 16H4V8h16v8h-3M7 13h10v7H7z",yazici:"M7 8V4h10v4M7 16H4V8h16v8h-3M7 13h10v7H7z",zaman:"M3 12h18M7 9v6M12 10v4M17 10v4M7 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4 19h16",yerimi:"M6 3h12v18l-6-4.500L6 21z",karsilastir:"M12 3v18M8 8l-4 4 4 4M16 8l4 4-4 4",koordinat:"M12 3v5M12 16v5M3 12h5M16 12h5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",rota:"M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM9 18h6a4 4 0 0 0 0-8H9a3 3 0 0 1 0-6h6",yakinimda:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 12v.1",puanla:"M8 6h12M8 12h8M8 18h5M4 5v3M3.500 11h1.500v3M3.500 17h1.500v3",oynat:"M8 5v14l11-7z",durdur:"M8 5v14M16 5v14",bayrak:"M6 21V4h11l-2 4 2 4H6",yaya:"M13 3.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM12 9l-3 2v3M12 9l1 5 3 6M13 14l-3 6M12 9l2 3h3",bisiklet:"M6 13a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM18 13a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM6 16.500l4-7h5l3 7M10 9.500l3.500 7M15 6h2.500",dduz:"M12 20V5M7 10l5-5 5 5",dsag:"M6 20v-7a4 4 0 0 1 4-4h9M15 5l4 4-4 4",dsol:"M18 20v-7a4 4 0 0 0-4-4H5M9 5 5 9l4 4",x:"M5 4l14 16M19 4 5 20",linkedin:"M4 4h16v16H4zM8 11v6M8 7.800v.1M12 17v-6M12 13.500c0-3 4-3 4 0V17",
ust:"M3 5h18v14H3zM3 9.500h18M6 7.250h4",alt:"M3 5h18v14H3zM3 14.500h18M9 16.750h6"
};
const ikon=(ad,b=18)=>{const s=document.createElement("span");s.className="ik";s.innerHTML=`<svg viewBox="0 0 24 24" width="${b}" height="${b}" aria-hidden="true"><path d="${IKON[ad]||IKON.ozel}"/></svg>`;return s;};

const EKRAN={pc:{ad:"Bilgisayar",w:1280,h:720,boy:[[1280,720],[1440,900],[1920,1080]]},tablet:{ad:"Tablet",w:820,h:1100,boy:[[820,1100],[1024,768]]},telefon:{ad:"Telefon",w:390,h:760,boy:[[390,760],[360,640],[430,860]]}};
const TEMA={
acik:{ad:"Açık",ana:"#004aad",zemin:"#eef1f5",yuzey:"#ffffff",metin:"#17202c",cizgi:"#d5dbe3",su:"#e8eef4"},
gece:{ad:"Gece",ana:"#6aa9f0",zemin:"#10151d",yuzey:"#1a212c",metin:"#e8edf4",cizgi:"#303a48",su:"#141b25"},
toprak:{ad:"Toprak",ana:"#94492a",zemin:"#f1ece4",yuzey:"#fffdf9",metin:"#2b231d",cizgi:"#ddd2c3",su:"#e6e7e2"},
orman:{ad:"Orman",ana:"#1f6b4d",zemin:"#eaf0ec",yuzey:"#ffffff",metin:"#17251f",cizgi:"#cddad2",su:"#e2ebea"},
sade:{ad:"Siyah beyaz",ana:"#1a1a1a",zemin:"#f4f4f4",yuzey:"#ffffff",metin:"#161616",cizgi:"#d6d6d6",su:"#ededed"}
};

function yeniApp(ad){const a={bicim:1,id:kimlik("a"),ad,aciklama:"",tema:{...TEMA.acik,kose:10,yazi:"Segoe UI"},sinir:{telefon:600,tablet:1024},veri:{},popup:{},sayfalar:[]};veriHazirla(a);return a;}
function yeniSayfa(ad,boy){return{id:kimlik("s"),ad,oge:{},duzen:{pc:{h:boy||720,yer:{}}}};}
const SIMGELER=["harita","konum","katman","veri","grafik","tablo","liste","bilgi","gosterge","kisi","kisiler","bina","agac","damla","araba","takvim","para","posta","telefon","ates","dag","okul","kalp","yildiz","ev","sayfa","arama","goz","indir","disari","baglanti","uyari","rota","yakinimda","bayrak","yaya","bisiklet","saat","oynat","paylas","yerimi","yazdir","gomme","slayt"];
function koy(s,tur,ayar,yer,ek){
  const w={id:kimlik(),tur,ad:W[tur].ad,ayar:varsayilan(tur,{...kopya(W[tur].ayar||{}),...ayar},ayar.kaynak),gor:{},eylem:[],...ek};
  if(W[tur].kod)w.kod=kopya(ek?.kod||W[tur].kod(w.ayar.kaynak));
  s.oge[w.id]=w;s.duzen.pc.yer[w.id]={x:yer[0],y:yer[1],w:yer[2],h:yer[3],ax:yer[4]||"sol",ay:yer[5]||"ust"};
  return w;
}
function duzenUret(s,hedef,kaynak,a=app){
  const k=s.duzen[kaynak],E={...EKRAN[kaynak],h:govdeH(a,s,kaynak)},H={...EKRAN[hedef],h:govdeH(a,s,hedef)},yer={};
  const dizi=Object.entries(k.yer).sort((a,b)=>(a[1].y-b[1].y)||(a[1].x-b[1].x));
  if(hedef!=="telefon"){
    const o=H.w/E.w,d=k.h>E.h?1:H.h/k.h;
    for(const[id,r]of dizi)yer[id]={...r,x:Math.round(r.x*o),w:Math.round(r.w*o),y:Math.round(r.y*d),h:Math.round(r.h*d)};
    return{h:Math.round(k.h*d),yer};
  }
  let y=0;const b=12;
  for(const[id,r]of dizi){
    const t=s.oge[id].tur;
    if(t==="harita"){yer[id]={x:0,y,w:H.w,h:400,ax:"doldur",ay:"ust"};y+=400+b;continue;}
    const hh=t==="menu"?48:["tablo","liste"].includes(t)?320:["grafik"].includes(t)?300:Math.max(48,Math.min(r.h,320));
    const tam=t==="menu";
    if(!tam&&y===0)y=b;
    yer[id]={x:tam?0:b,y,w:tam?H.w:H.w-2*b,h:hh,ax:"doldur",ay:"ust",sabit:r.sabit};y+=hh+b;
  }
  return{h:Math.max(H.h,y),yer};
}
const duzen=(s,e,a=app)=>s.duzen[e]||(s.duzen[e]=s.bolge?bolgeUret(s,e):duzenUret(s,e,"pc",a));

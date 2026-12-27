const wd=(ctx,w,ilk)=>ctx.rt.wd[w.id]??=ilk||{};
function zamanCiz(el,w,ctx){
  const a=w.ayar,s=a.kaynak;let t=null;const dur1=()=>{clearInterval(t);t=null;};el._sil=dur1;
  const AY=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"],n={yil:4,ay:7,gun:10},ad=x=>typeof x==="number"?String(x):x.length===7?AY[+x.slice(5)-1]+" "+x.slice(0,4):x.length===10?+x.slice(8)+" "+AY[+x.slice(5,7)-1]+" "+x.slice(0,4):x;
  let anahtar=null,adim=[],im=null;
  const hazirla=()=>{const trh=tip(s,a.alan)==="tarih",deg=tabanKayit(ctx.app,s).map(r=>r[a.alan]).filter(v=>!bosMu(v));if(!trh)anahtar=v=>v;else{let b=a.birim||"oto";if(b==="oto")b=["gun","ay","yil"].find(k=>new Set(deg.map(v=>String(v).slice(0,n[k]))).size<=60)||"yil";anahtar=v=>String(v).slice(0,n[b]);}adim=[...new Set(deg.map(anahtar))].sort((x,y)=>typeof x==="number"&&typeof y==="number"?x-y:String(x).localeCompare(String(y),"tr",{numeric:true}));};
  const D1=wd(ctx,w,{i:null,sifir:ctx.rt.sifir}),uygula=()=>{if(D1.i==null)delete ctx.rt.suz[w.id];else{const h1=adim[D1.i],sr=new Map(adim.map((x,i)=>[x,i]));ctx.rt.suz[w.id]={src:kok1(s),kos:{},fn:r=>{const v=r[a.alan];if(bosMu(v))return false;const i=sr.get(anahtar(v));return a.kip==="birikimli"?i<=D1.i:anahtar(v)===h1;}};}};
  const git=i=>{D1.i=i==null?null:Math.max(0,Math.min(adim.length-1,i));uygula();bildir(ctx);};
  const oyna=()=>{if(t){dur1();ciz();return;}if(D1.i==null||D1.i>=adim.length-1)git(0);t=setInterval(()=>{if(!el.isConnected)return dur1();if(D1.i>=adim.length-1){if(a.dongu)git(0);else{dur1();ciz();}}else git(D1.i+1);},Math.max(200,(a.hiz||1)*1000));im=null;ciz();};
  const ciz=()=>{
    if(!hazirMi(s))return yuksuz(el,"zaman",s);if(!alanlar(s)[a.alan])return el.replaceChildren(bosluk("zaman","Tarih ya da yıl alanı seç"));
    if(!anahtar){hazirla();if(D1.i==null&&!D1.basladi){D1.basladi=true;if(a.basta==="ilk")D1.i=0;if(a.basta==="son")D1.i=adim.length-1;if(D1.i!=null){uygula();setTimeout(()=>bildir(ctx));}}}
    if(D1.sifir!==ctx.rt.sifir){D1.sifir=ctx.rt.sifir;D1.i=null;dur1();}
    if(adim.length<2)return el.replaceChildren(bosluk("zaman","Bu alanda tek bir zaman var"));
    const y=JSON.stringify([D1.i,!!t]),odak=el.contains(document.activeElement)&&document.activeElement.type==="range";if(y===im&&el.firstChild)return;im=y;
    if(odak){el.querySelector(".zmt").textContent=yz();el.querySelector(".zma").disabled=D1.i==null;return;}
    const sur=h("input",{type:"range",min:0,max:adim.length-1,step:1,"aria-label":"Zaman","aria-valuetext":yz(),value:D1.i??adim.length-1,oninput:e=>{dur1();git(+e.target.value);}});
    el.replaceChildren(h("div",{class:"zmw"},h("div",{class:"zmu"},a.baslik&&h("h4",{},a.baslik),h("b",{class:"zmt","aria-live":t?"off":"polite"},yz()),h("button",{type:"button",class:"szg zma",disabled:D1.i==null,onclick:()=>{dur1();git(null);}},"Tümü")),h("div",{class:"zmg"},h("button",{type:"button",class:"zmo","aria-label":t?"Durdur":"Oynat",title:t?"Durdur":"Oynat",onclick:oyna},ikon(t?"durdur":"oynat",18)),h("button",{type:"button",class:"wd","aria-label":"Önceki",disabled:D1.i===0,onclick:()=>{dur1();git((D1.i??adim.length)-1);}},ikon("ok",17)),sur,h("button",{type:"button",class:"wd","aria-label":"Sonraki",disabled:D1.i===adim.length-1,onclick:()=>{dur1();git((D1.i??-1)+1);}},ikon("sagok",17))),h("div",{class:"zml"},h("span",{},ad(adim[0])),h("span",{},ad(adim.at(-1))))));
  },yz=()=>D1.i==null?"Bütün zamanlar":a.kip==="birikimli"?ad(adim[D1.i])+" ve öncesi":ad(adim[D1.i]);
  canli(el,ciz);
}
const ZAMAN_FORM=[T_KAYNAK,{k:"alan",t:"alan",ad:"Tarih ya da yıl alanı",iste:a=>a.kaynak},{k:"birim",t:"sec",ad:"Adım",o:[["oto","Otomatik"],["gun","Gün"],["ay","Ay"],["yil","Yıl"]],iste:a=>a.kaynak&&tip(a.kaynak,a.alan)==="tarih"},{k:"kip",t:"turler",ad:"Gösterilen kayıtlar",o:[["adim","Yalnız o zaman"],["birikimli","O zamana kadar"]]},{t:"not",ad:"Seçilen zaman, aynı katmanı kullanan bütün widget'ları filtreler."},{t:"grup",ad:"Oynatma",ic:[{k:"hiz",t:"sayi",ad:"Adım süresi (saniye)",min:.2,max:20,bosluk:"1"},{k:"dongu",t:"ac",ad:"Bitince baştan başlasın"},{k:"basta",t:"sec",ad:"Açılışta",o:[["hepsi","Bütün zamanlar"],["ilk","İlk zaman"],["son","Son zaman"]]},{k:"baslik",t:"metin",ad:"Başlık"}]}];
function yerimiCiz(el,w,ctx){
  const an="yerimi-"+ctx.app.id+"-"+w.id,oku=()=>{try{const l=JSON.parse(localStorage.getItem(an)||"[]");return Array.isArray(l)?l:[];}catch{return[];}},yaz=l=>{try{localStorage.setItem(an,JSON.stringify(l));}catch{bildirim("Tarayıcı kaydetmeye izin vermedi");}};let ekle=false;
  canli(el,()=>{
    const a=w.ayar,m=hedefHarita(ctx,a);if(!m)return el.replaceChildren(bosluk("yerimi","Bağlı harita yok"));const l=a.yerler||[],o=ctx.canli&&a.ekle!==false?oku():[],hr=()=>ctx.rt.harita[m.id];
    const sat=(y,i,kul)=>h("li",{},h("button",{type:"button",class:"ymb",onclick:()=>hr()?.gorunumeGit(y)},ikon(kul?"yildiz":"yerimi",16),h("span",{},y.ad)),kul&&h("button",{type:"button",class:"wd","aria-label":y.ad+" yer imini sil",onclick:()=>{yaz(o.filter((_,j)=>j!==i));el._guncel();}},ikon("kapat",14)));
    if(ekle&&el.contains(document.activeElement)&&document.activeElement.tagName==="INPUT")return;
    govde(el,wBas(a.baslik??"Yer imleri",a.ekle!==false&&h("button",{type:"button",class:"wd",title:"Şimdiki görünümü ekle","aria-label":"Şimdiki görünümü ekle",onclick:()=>{ekle=!ekle;document.activeElement?.blur();el._guncel();el.querySelector(".ymf input")?.focus();}},ikon(ekle?"kapat":"ekle",16))),ekle&&h("form",{class:"ymf",onsubmit:e=>{e.preventDefault();const g=e.target.querySelector("input"),ad=g.value.trim(),v=hr()?.gorunum();if(!ad||!v)return;g.blur();yaz([...oku(),{ad,...v}].slice(-50));ekle=false;el._guncel();}},h("div",{class:"wara"},h("input",{placeholder:"Yer iminin adı",maxlength:60,"aria-label":"Yer iminin adı"})),h("button",{class:"szu"},"Ekle")),
      l.length+o.length?h("ul",{class:"yml b-"+(a.gorunus||"satir")},l.map((y,i)=>sat(y,i,false)),o.map((y,i)=>sat(y,i,true))):!ekle&&h("p",{class:"yok"},"Yer imi eklenmedi"));
  });
}
const YERIMI_FORM=[T_HEDEF,{k:"yerler",t:"yerler",ad:"Hazır yer imleri"},{k:"ekle",t:"ac",ad:"Ziyaretçi kendi yer imini ekleyebilsin",v:true},{t:"not",ad:"Ziyaretçinin ekledikleri yalnızca kendi tarayıcısında kalır.",iste:a=>a.ekle!==false},{k:"gorunus",t:"turler",ad:"Görünüş",o:[["satir","Satır"],["etiket","Etiket"]]},{k:"baslik",t:"metin",ad:"Başlık",v:"Yer imleri"}];
function karsilastirCiz(el,w,ctx){
  const a=w.ayar;if(!HARITA[a.harita]||!HARITA[a.harita2]){el.append(bosluk("karsilastir","Karşılaştırılacak iki haritayı seç"));return;}
  const yt=a.yon==="yatay",rt=ctx.rt,id=[w.id+"_a",w.id+"_b"],kt=[0,1].map(()=>h("div",{class:"krk"})),D1=wd(ctx,w,{y:a.bas??50}),kol=h("div",{class:"krt1"+(yt?" krd2":""),role:"slider",tabindex:0,"aria-label":"Karşılaştırma çizgisi","aria-valuemin":0,"aria-valuemax":100},h("i",{},ikon("karsilastir",18)));
  const yer=y=>{D1.y=Math.max(0,Math.min(100,y));kt[1].style.clipPath=yt?`inset(${D1.y}% 0 0 0)`:`inset(0 0 0 ${D1.y}%)`;kol.style[yt?"top":"left"]=D1.y+"%";kol.setAttribute("aria-valuenow",Math.round(D1.y));};
  const kap=h("div",{class:"krw"},kt,kol);el.append(kap);
  if(a.etiketli!==false)kap.append(h("span",{class:"kre bir"},a.ad1||HARITA[a.harita].ad),h("span",{class:"kre ikn"+(yt?" yt":"")},a.ad2||HARITA[a.harita2].ad));
  const mk=(i,hr,al)=>({id:id[i],tur:"harita",ad:HARITA[hr].ad,gor:{},ayar:{harita:hr,altlik:al,araclar:[],popup:a.popup!==false,...(a.gorunum?{gorunum:a.gorunum}:{})},eylem:[{olay:"gorunum",yap:"esle",hedef:id[1-i]}]}),ws=[mk(0,a.harita,a.altlik),mk(1,a.harita2,a.altlik2)];
  rt.bak[id[1]]??=rt.bak[id[0]];ws.forEach((x,i)=>haritaCiz(kt[i],x,ctx));
  if(!ctx.kucuk){kap.append(h("div",{class:"hta sag-alt krz"},h("div",{class:"htg"},[["ekle","Yakınlaştır",m=>m.map?.zoomIn()],["eksi","Uzaklaştır",m=>m.map?.zoomOut()],["ev","Başlangıç görünümü",m=>m.ilk()]].map(([i,ad,f])=>h("button",{type:"button",title:ad,"aria-label":ad,onclick:()=>rt.harita[id[0]]&&f(rt.harita[id[0]])},ikon(i,17))))));}
  kol.onpointerdown=e=>{e.preventDefault();kol.focus();kol.setPointerCapture(e.pointerId);const g=v=>{const b=kap.getBoundingClientRect();yer(yt?(v.clientY-b.top)/b.height*100:(v.clientX-b.left)/b.width*100);};kol.onpointermove=g;kol.onpointerup=kol.onpointercancel=()=>{kol.onpointermove=null;};};
  kol.onkeydown=e=>{const f={ArrowLeft:-2,ArrowUp:-2,ArrowRight:2,ArrowDown:2}[e.key];if(f){e.preventDefault();yer(D1.y+f);}};yer(D1.y);
  el._guncel=()=>kt.forEach(k=>k._guncel?.());el._sil=()=>{kt.forEach(k=>k._sil?.());id.forEach(i=>delete rt.harita[i]);};
}
const KARSILASTIR_FORM=[{k:"harita",t:"haritalar",ad:"Birinci harita"},{k:"altlik",t:"sec",ad:"Birincinin altlığı",o:Object.entries(ALTLIK)},{k:"harita2",t:"haritalar",ad:"İkinci harita"},{k:"altlik2",t:"sec",ad:"İkincinin altlığı",o:Object.entries(ALTLIK)},{k:"yon",t:"turler",ad:"Kaydırma yönü",o:[["dikey","Sağa sola"],["yatay","Yukarı aşağı"]]},{k:"bas",t:"sayi",ad:"Çizginin başlangıcı (%)",min:0,max:100,v:50},{t:"grup",ad:"Etiketler",ic:[{k:"etiketli",t:"ac",ad:"Harita adlarını göster",v:true},{k:"ad1",t:"metin",ad:"Birincinin adı",iste:a=>a.etiketli!==false},{k:"ad2",t:"metin",ad:"İkincinin adı",iste:a=>a.etiketli!==false},{k:"popup",t:"ac",ad:"Pop-up",v:true}]}];
const dms=(v,p,n)=>{const m=Math.abs(v),d=Math.floor(m),k=Math.floor((m-d)*60),s=((m-d)*60-k)*60;return`${d}° ${String(k).padStart(2,"0")}' ${s.toFixed(1).replace(".",",")}" ${v<0?n:p}`;};
const koorYaz=([l,b],bc)=>bc==="dms"?dms(b,"K","G")+"  "+dms(l,"D","B"):b.toFixed(5)+", "+l.toFixed(5);
function koordinatCiz(el,w,ctx){
  let map=null,son=null;const a=w.ayar,yz=h("span",{class:"kry"}),ol=h("span",{class:"kro"}),kp=h("button",{type:"button",class:"wd",title:"Ortanın koordinatını kopyala","aria-label":"Ortanın koordinatını kopyala",onclick:async()=>{if(!map)return;const c=map.getCenter();try{await navigator.clipboard.writeText(koorYaz([c.lng,c.lat],a.bicim));bildirim("Koordinat kopyalandı");}catch{bildirim("Tarayıcı kopyalamaya izin vermedi");}}},ikon("cogalt",14));
  el.append(h("div",{class:"krn"},ikon("konum",15),yz,a.olcek!==false&&ol,a.kopya!==false&&kp));
  const g=e=>{son=e?.lngLat||map.getCenter();yz.textContent=koorYaz([son.lng,son.lat],a.bicim);ol.textContent="1:"+tr(Math.round(279541132.014/2**map.getZoom()*Math.cos(map.getCenter().lat*Math.PI/180)/100)*100);},bk=()=>g();
  const bagla=()=>{const m=hedefHarita(ctx,a),y=m&&ctx.rt.harita[m.id]?.map;if(y===map)return;ayir();map=y||null;if(map){map.on("mousemove",g);map.on("move",bk);g();}else yz.textContent=m?"Harita açılıyor":"Bağlı harita yok";},ayir=()=>{try{map?.off("mousemove",g);map?.off("move",bk);}catch{}map=null;};
  el._gorunur=true;canli(el,bagla);el._sil=ayir;
}
const KOORDINAT_FORM=[T_HEDEF,{k:"bicim",t:"turler",ad:"Yazım",o:[["ondalik","Ondalık"],["dms","Derece dakika"]]},{k:"olcek",t:"ac",ad:"Ölçeği yaz",v:true},{k:"kopya",t:"ac",ad:"Kopyalama düğmesi",v:true}];

const KOSUL_GOR={sayi:[["","Otomatik"],["aralik","Aralık"],["etiket","Etiketler"],["liste","İşaretli liste"],["acilir","Açılır liste"]],metin:[["","Otomatik"],["yazi","Yazarak ara"],["etiket","Etiketler"],["liste","İşaretli liste"],["acilir","Açılır liste"]],tarih:[["","Tarih aralığı"],["liste","İşaretli liste"],["acilir","Açılır liste"]]};
const bosMu=v=>v==null||v==="";
const kosulGecer=(k,v)=>{
  if(k.sec)return k.sec.includes(bosMu(v)?null:v);
  if(bosMu(v))return false;
  if(k.yazi!=null)return duzYazi(v).includes(duzYazi(k.yazi));
  const x=k.tarih?String(v).slice(0,10):v;
  return(k.enk==null||x>=k.enk)&&(k.enb==null||x<=k.enb);
};
const kosulFn=(kos,birles)=>{const l=Object.entries(kos);return birles==="veya"?r=>l.some(([a,k])=>kosulGecer(k,r[a])):r=>l.every(([a,k])=>kosulGecer(k,r[a]));};
function suzKoy(ctx,id,src,kos,birles){
  if(Object.keys(kos).length)ctx.rt.suz[id]={src,kos,birles,fn:kosulFn(kos,birles)};else delete ctx.rt.suz[id];
}
function suzTemizle(ctx){
  const og={};for(const[w]of tumOge(ctx.app))og[w.id]=w;let n=0;
  for(const id in ctx.rt.suz){const w=og[id];if(!w||!(["suzgec","ozel","zaman","yakinimda","puanla"].includes(w.tur)||w.tur==="arama"&&w.ayar.suz)){delete ctx.rt.suz[id];n++;}}
  return n;
}
const tabanKayit=(app,kaynak)=>kayitlar({app,rt:yeniRt()},String(kaynak).endsWith("/secili")?kok1(kaynak):kaynak);
const sayiOku=s=>{s=String(s).replace(/\s/g,"");if(!s)return null;s=s.includes(",")?s.replace(/\./g,"").replace(",","."):/^-?\d{1,3}(\.\d{3})+$/.test(s)?s.replace(/\./g,""):s;const n=Number(s);return Number.isFinite(n)?n:NaN;};
function szAralik(k,taban,uy){
  const v=taban.map(r=>r[k.alan]).filter(x=>typeof x==="number"&&Number.isFinite(x));if(!v.length)return{e:h("p",{class:"yok"},"Bu alanda sayı yok"),g(){}};
  let mn=v[0],mx=v[0];for(const x of v){if(x<mn)mn=x;if(x>mx)mx=x;}
  if(mn===mx)return{e:h("p",{class:"yok"},`Bütün kayıtlarda ${tr(mn)}`),g(){}};
  const tam=v.every(Number.isInteger),lg=mn>0&&mx/mn>100,f=x=>lg?(Math.log(x)-Math.log(mn))/(Math.log(mx)-Math.log(mn)):(x-mn)/(mx-mn),ters=o=>{if(o<=0)return mn;if(o>=1)return mx;const x=lg?Math.exp(Math.log(mn)+o*(Math.log(mx)-Math.log(mn))):mn+o*(mx-mn),y=lg?Number(x.toPrecision(3)):Number(((mx-mn)/1000).toPrecision(1)),z=lg?x.toPrecision(3)*1:Math.round(x/y)*y;return Math.max(mn,Math.min(mx,tam?Math.round(z):Number(z.toPrecision(12))));};
  const N=24,say=l=>{const b=Array(N).fill(0);for(const r of l){const x=r[k.alan];if(typeof x==="number"&&Number.isFinite(x))b[Math.max(0,Math.min(N-1,Math.floor(f(x)*N)))]++;}return b;},hep=say(taban),en=Math.max(...hep);
  const cub=hep.map(n=>h("i",{style:{height:n?Math.max(6,n/en*100)+"%":"0"}},h("b",{}))),iz=h("span",{class:"szd"}),ad=uy.ad;
  const sur=(e,a)=>h("input",{type:"range",min:0,max:1000,step:1,"aria-label":ad+", "+a,oninput:()=>{let x=+s1.value,y=+s2.value;if(x>y){if(e)y=x;else x=y;s1.value=x;s2.value=y;}yaz(x<=0?null:ters(x/1000),y>=1000?null:ters(y/1000));}});
  const s1=sur(0,"en az"),s2=sur(1,"en çok"),yaz=(a,b)=>uy.yaz(a==null&&b==null?null:{enk:a,enb:b});
  const kutu=u=>h("input",{type:"text",inputmode:"decimal",onchange:e=>{const q=uy.al()||{},x=sayiOku(e.target.value);if(Number.isNaN(x))return g();let a=u?q.enk??null:x,b=u?x:q.enb??null;if(a!=null&&a<=mn)a=null;if(b!=null&&b>=mx)b=null;if(a!=null&&b!=null&&a>b)[a,b]=[b,a];yaz(a,b);},onkeydown:e=>{if(e.key==="Enter")e.target.blur();}});
  const k1=kutu(0),k2=kutu(1);
  function g(){
    const q=uy.al()||{},a=q.enk??mn,b=q.enb??mx,x=Math.max(0,Math.min(1,f(Math.max(mn,a)))),y=Math.max(0,Math.min(1,f(Math.min(mx,Math.max(mn,b))))),dg=say(uy.diger());
    if(document.activeElement!==s1&&document.activeElement!==s2||q.enk==null&&q.enb==null){s1.value=x*1000;s2.value=y*1000;}
    if(document.activeElement!==k1)k1.value=tr(a);if(document.activeElement!==k2)k2.value=tr(b);
    s1.setAttribute("aria-valuetext",tr(a));s2.setAttribute("aria-valuetext",tr(b));s1.style.zIndex=x>.9?3:"";
    iz.style.left=x*100+"%";iz.style.right=(1-y)*100+"%";
    cub.forEach((c,i)=>{c.className=(i+1)/N>x+1e-9&&i/N<=y-1e-9||x===y&&Math.min(N-1,Math.floor(x*N))===i?"ic":"";c.firstChild.style.height=hep[i]?dg[i]/hep[i]*100+"%":"0";});
  }
  return{e:h("div",{class:"szr"},h("div",{class:"szh","aria-hidden":"true"},cub),h("div",{class:"szk"},iz,s1,s2),h("div",{class:"szn"},h("label",{},"En az",k1),h("label",{},"En çok",k2))),g};
}
function szTarih(k,taban,uy){
  const v=taban.map(r=>r[k.alan]).filter(x=>!bosMu(x)).map(x=>String(x).slice(0,10)).sort();if(!v.length)return{e:h("p",{class:"yok"},"Bu alanda tarih yok"),g(){}};
  const gi=u=>h("input",{type:"date",min:v[0],max:v.at(-1),onchange:e=>{const q={...(uy.al()||{tarih:true})};q[u]=e.target.value||null;uy.yaz(q.enk||q.enb?q:null);}}),a=gi("enk"),b=gi("enb");
  return{e:h("div",{class:"szn"},h("label",{},"Başlangıç",a),h("label",{},"Bitiş",b)),g(){const q=uy.al()||{};if(document.activeElement!==a)a.value=q.enk||"";if(document.activeElement!==b)b.value=q.enb||"";}};
}
function szSecenek(k,taban,uy,gor){
  const m=new Map();for(const r of taban){const x=bosMu(r[k.alan])?null:r[k.alan];m.set(x,(m.get(x)||0)+1);}
  const sr=[...m.keys()].sort((x,y)=>x==null?1:y==null?-1:typeof x==="number"&&typeof y==="number"?x-y:String(x).localeCompare(String(y),"tr",{numeric:true})),yz=x=>x==null?"Boş":typeof x==="number"?tr(x):String(x);
  if(k.adetSira)sr.sort((x,y)=>m.get(y)-m.get(x));
  gor=gor||(sr.length<=8?"etiket":"liste");
  const say=()=>{const c=new Map();for(const r of uy.diger()){const x=bosMu(r[k.alan])?null:r[k.alan];c.set(x,(c.get(x)||0)+1);}return c;},sec=()=>uy.al()?.sec||[];
  if(gor==="acilir"){const s=h("select",{"aria-label":uy.ad,onchange:()=>uy.yaz(s.value===""?null:{sec:[sr[+s.value]]})},h("option",{value:""},"Hepsi"),sr.map((x,i)=>h("option",{value:i},yz(x))));return{e:s,g(){const c=say(),q=sec();[...s.options].forEach((o,i)=>{if(i)o.textContent=yz(sr[i-1])+(uy.sayi?` (${tr(c.get(sr[i-1])||0)})`:"");});s.value=q.length?String(sr.indexOf(q[0])):"";}};}
  const cev=x=>{const q=sec(),y=q.includes(x)?q.filter(z=>z!==x):k.tek?[x]:[...q,x];uy.yaz(y.length?{sec:y}:null);};
  const et=gor==="etiket",kap=h("div",{class:et?"sze":"szl"}),oge=new Map();let ara="";
  for(const x of sr){const n=h("small",{}),e=et?h("button",{type:"button","aria-pressed":"false",onclick:()=>cev(x)},h("span",{},yz(x)),n):h("label",{},h("input",{type:"checkbox",role:k.tek?"radio":null,class:k.tek?"yuv":"",onchange:()=>cev(x)}),h("span",{},yz(x)),n);oge.set(x,{e,n,y:duzYazi(yz(x))});}
  const diz=()=>{const q=sec(),l=sr.filter(x=>!ara||oge.get(x).y.includes(ara)),g=l.slice(0,200);for(const x of q)if(!ara&&!g.includes(x))g.unshift(x);kap.replaceChildren(...g.map(x=>oge.get(x).e),...(l.length>200?[h("p",{class:"yok"},`${tr(l.length-200)} seçenek daha var, aramayla daralt`)]:l.length?[]:[h("p",{class:"yok"},"Sonuç yok")]));};
  diz();
  return{e:h("div",{},sr.length>10&&h("label",{class:"sza"},ikon("arama",15),h("input",{type:"search",placeholder:"Seçeneklerde ara","aria-label":uy.ad+" seçeneklerinde ara",oninput:e=>{ara=duzYazi(e.target.value.trim());diz();}})),kap),g(){const c=say(),q=sec();oge.forEach((o,x)=>{const n=c.get(x)||0,v=q.includes(x);o.n.textContent=uy.sayi?tr(n):"";o.e.classList.toggle("az",!n&&!v);if(et)o.e.setAttribute("aria-pressed",String(v));else o.e.firstChild.checked=v;});}};
}
function szYazi(k,taban,uy){
  let z;const gir=h("input",{type:"search",placeholder:"Yazmaya başla","aria-label":uy.ad,oninput:()=>{clearTimeout(z);z=setTimeout(()=>{const q=gir.value.trim();uy.yaz(q?{yazi:q}:null);},250);}});
  return{e:h("label",{class:"wara"},ikon("arama",15),gir),g(){const q=uy.al()?.yazi||"";if(document.activeElement!==gir||!q&&duzYazi(gir.value.trim())&&!z)gir.value=q;}};
}
function suzgecCiz(el,w,ctx){
  const a=w.ayar,src=kok1(a.kaynak);if(!katmanAl(src)||okunuyor(src)||katmanAl(src).hata)return yuksuz(el,"suzgec",src);
  const gr=new Set(),l=(Array.isArray(a.kosul)?a.kosul:[]).filter(k=>k&&alanlar(src)[k.alan]&&!gr.has(k.alan)&&gr.add(k.alan));
  const eski=ctx.rt.suz[w.id],kos=eski?.src===src?Object.fromEntries(Object.entries(eski.kos).filter(([x])=>gr.has(x))):{};
  l.forEach(k=>{const q=kos[k.alan],t=tip(src,k.alan),ol=k.gor==="yazi"&&t==="metin"?"yazi":t==="sayi"&&(!k.gor||k.gor==="aralik")||t==="tarih"&&!k.gor?"aralik":"sec";if(q&&(q.sec?"sec":q.yazi!=null?"yazi":"aralik")!==ol)delete kos[k.alan];else if(q?.sec?.length>1&&(k.tek||k.gor==="acilir"))kos[k.alan]={sec:q.sec.slice(0,1)};});
  const koy2=()=>{suzKoy(ctx,w.id,src,{...kos},a.birles);const f=ctx.rt.suz[w.id];if(f&&a.buSayfa)f.sayfa=ctx.sayfa.id;},iz=q=>q?JSON.stringify([q.src,q.kos,q.birles]):"",once=iz(eski);koy2();if(once!==iz(ctx.rt.suz[w.id]))setTimeout(()=>bildir(ctx));
  if(!l.length)return el.replaceChildren(bosluk("suzgec","Filtrelenecek alan seçilmedi"));
  const taban=tabanKayit(ctx.app,a.kaynak);let kare=0,zm;
  const bil=()=>{cancelAnimationFrame(kare);kare=requestAnimationFrame(()=>{bildir(ctx);clearTimeout(zm);if(w.eylem?.length)zm=setTimeout(()=>eylemYap(ctx,w,"suzum",{src,id:Object.keys(kos).length?kayitlar(ctx,src).map(r=>r.id):[]}),350);});};
  let bekle=false,sf=ctx.rt.sifir,ds;const koy1=()=>{bekle=false;koy2();bil();},degisti=()=>{if(a.uygula){bekle=true;el._guncel();}else koy1();};
  const ayarla=(al,q)=>{if(q)kos[al]=q;else delete kos[al];degisti();};
  const bol=l.map(k=>{
    const ad=k.baslik||alanAdi(ctx.app,src,k.alan),t=tip(src,k.alan),uy={ad,sayi:a.sayi!==false,al:()=>kos[k.alan],yaz:q=>ayarla(k.alan,q),diger:()=>{const id=new Set(kayitlar(ctx,src,w.id).map(r=>r.id)),{[k.alan]:_,...dg}=kos,f=a.birles!=="veya"&&Object.keys(dg).length?kosulFn(dg):null;return taban.filter(r=>id.has(r.id)&&(!f||f(r)));}};
    const p=t==="sayi"&&(!k.gor||k.gor==="aralik")?szAralik(k,taban,uy):t==="tarih"&&!k.gor?szTarih(k,taban,uy):t==="metin"&&k.gor==="yazi"?szYazi(k,taban,uy):szSecenek(k,taban,uy,k.gor==="aralik"?"":k.gor),sil=h("button",{type:"button",class:"szt",title:ad+" filtresini kaldır","aria-label":ad+" filtresini kaldır",onclick:e=>{e.preventDefault();ayarla(k.alan,null);}},ikon("kapat",13));
    return{e:h("details",{class:"szb",open:!k.kapali},h("summary",{},ikon("sagok",14),h("span",{},ad),sil),h("div",{class:"szi"},p.e)),g(){sil.hidden=!kos[k.alan];p.g();}};
  });
  const sayac=h("b",{class:"szc"}),tem=h("button",{type:"button",class:"szg",onclick:()=>{for(const x in kos)delete kos[x];koy1();}},"Temizle"),uyg=a.uygula&&h("button",{type:"button",class:"szu",onclick:()=>{koy1();}},"Uygula"),alt=h("span",{"aria-live":"polite"}),cz=h("i",{});
  el.replaceChildren(h("div",{class:"szw"+(a.yon==="yatay"?" yatay":"")},h("header",{class:"wb"},h("h4",{},a.etiket||"Filtre"),sayac,tem),h("div",{class:"szo"},bol.map(b=>b.e)),(a.altbilgi!==false||uyg)&&h("footer",{class:"szf"},a.altbilgi!==false&&h("div",{},cz),h("div",{class:"szy"},a.altbilgi!==false&&alt,uyg))));
  canli(el,()=>{if(sf!==ctx.rt.sifir){sf=ctx.rt.sifir;bekle=false;for(const x in kos)delete kos[x];}const df=ctx.rt.suz[w.id];if(df?.dis&&df.dis!==ds){ds=df.dis;for(const x in kos)delete kos[x];Object.assign(kos,df.kos);}if(uyg)uyg.disabled=!bekle;const n=Object.keys(kos).length,v=new Set(kayitlar(ctx,src).map(r=>r.id)),g=taban.reduce((t,r)=>t+v.has(r.id),0);sayac.hidden=tem.hidden=!n;sayac.textContent=n;alt.textContent=`${tr(g)} / ${tr(taban.length)} kayıt`;cz.style.width=(taban.length?g/taban.length*100:0)+"%";bol.forEach(b=>b.g());});
}

const SUZGEC_FORM=[T_KAYNAK,{k:"kosul",t:"kosul",ad:"Filtrelenecek alanlar"},{k:"birles",t:"sec",ad:"Birden çok alan seçilince",o:[["ve","Hepsine uyanlar kalsın"],["veya","Herhangi birine uyan kalsın"]],iste:a=>(a.kosul||[]).length>1},{k:"uygula",t:"ac",ad:"Uygula düğmesine basınca filtrele"},{k:"buSayfa",t:"ac",ad:"Yalnızca bu sayfayı filtrele"},
{t:"grup",ad:"Görünüş",ic:[{k:"etiket",t:"metin",ad:"Başlık",bosluk:"Filtre"},{k:"yon",t:"sec",ad:"Diziliş",o:[["dikey","Alt alta"],["yatay","Yan yana"]]},{k:"sayi",t:"ac",ad:"Seçeneklerde kayıt sayısı",v:true},{k:"altbilgi",t:"ac",ad:"Kalan kayıt sayısını altta göster",v:true}]}];

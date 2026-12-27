const kapIci=["metin","gorsel","dugme","kart","slayt","gomme","ayrac","sayac","paylas","yazdir","katman","lejant","arama","suzgec","zaman","yerimi","koordinat","gosterge","grafik","tablo","liste","bilgi","yakinimda","rota","puanla","menu","ozel"];
const KAPBOY={ozel:200,grafik:300,tablo:300,liste:320,gorsel:200,slayt:200,gomme:240};
const DOGALBOY=["katman","lejant","suzgec","metin","bilgi","gosterge","kart","ayrac","sayac","paylas","yazdir","zaman","yerimi","koordinat","yakinimda","rota","puanla"];
function kapBolme(kut,x,ctx,adli){
  const o=x._o,b=o.h||KAPBOY[x.tur]||(x.tur==="arama"||x.tur==="dugme"?44:x.tur==="menu"?48:0),ic=h("div",{class:"cbi t-"+x.tur+(b?" sbb":" dgl"),style:b?{height:b+"px"}:null});
  kut.append(h("div",{class:"kpo"},adli&&h("h4",{class:"kpa"},x.ad),ic));W[x.tur].ciz(ic,x,ctx);return{ic,w:x};
}
function kapKur(el,pn){
  el._gorunur=()=>pn.some(p=>p.w.ayar.gorunur||(typeof p.ic._gorunur==="function"?p.ic._gorunur():p.ic._gorunur));
  el._guncel=()=>pn.forEach(p=>p.ic._guncel?.());el._sil=()=>{pn.forEach(p=>p.ic._sil?.());pn.length=0;};
}
const kapBos=(ad)=>h("div",{class:"kpb"},ikon("ekle",20),h("p",{},ad));
function yanpanelCiz(el,w,ctx){
  const a=w.ayar,rt=ctx.rt,l=cubukOge(w),pn=[],wk=el.closest(".wk"),sag=a.taraf==="sag",acikMi=()=>!ctx.canli||(rt.yan[w.id]??(ctx.ekran==="telefon"?!!a.telAcik:a.acik!==false));
  const govde1=h("div",{class:"ypi"}),kol=h("button",{type:"button",class:"ypk "+(sag?"sag":"sol"),onclick:()=>{rt.yan[w.id]=!acikMi();yer();}},ikon(sag?"sagok":"ok",16));
  el.append(h("div",{class:"ypg"},a.baslik&&h("header",{class:"ypb"},h("b",{},a.baslik)),govde1),a.kapanir!==false&&kol);
  l.forEach(x=>pn.push(kapBolme(govde1,x,ctx,a.adlar!==false&&!["metin","ayrac","dugme","gorsel","kart","menu","arama"].includes(x.tur))));if(!l.length)govde1.append(kapBos("Panele widget ekle"));
  const yer=()=>{
    const ac=acikMi(),kok=el.closest(".sahne");wk.classList.toggle("ykp",!ac);kol.setAttribute("aria-expanded",String(ac));kol.setAttribute("aria-label",w.ad+(ac?" kapat":" aç"));kol.title=ac?"Paneli kapat":"Paneli aç";kol.classList.toggle("ters",!ac);
    const r=wk._r;if(!r||a.genislet===false||!kok?._dug)return;
    for(const[id,e]of Object.entries(kok._dug)){const q=e._r;if(e===wk||!q||e.parentNode!==wk.parentNode||q.y>=r.y+r.h||q.y+q.h<=r.y)continue;
      const ara=sag?r.x-(q.x+q.w):q.x-(r.x+r.w);if(ara<-1||ara>32)continue;const s=e.style;
      if(e._sol==null)Object.assign(e,{_sol:s.left,_sag:s.right,_gen:s.width});
      if(ac){s.left=e._sol;s.right=e._sag;s.width=e._gen;delete e._sol;continue;}
      const f=r.w+ara;if(sag){if(e._sag)s.right=`calc(${e._sag} - ${f}px)`;if(e._gen)s.width=`calc(${e._gen} + ${f}px)`;if(e._sag&&e._gen)s.width=`calc(${e._gen} + ${f}px)`;}
      else{if(e._sol)s.left=`calc(${e._sol} - ${f}px)`;if(e._gen)s.width=`calc(${e._gen} + ${f}px)`;}}
  };
  kapKur(el,pn);el._yerles=()=>{for(const e of Object.values(el.closest(".sahne")?._dug||{}))delete e._sol;yer();};
}
function sekmeCiz(el,w,ctx){
  const a=w.ayar,rt=ctx.rt,l=cubukOge(w),pn=[],kok=h("div",{class:"skw y-"+(a.yer||"ust")}),bar=h("div",{class:"skb b-"+(a.bicim||"cizgi")+(a.esit?" esit":""),role:"tablist","aria-label":w.ad}),ic=h("div",{class:"ski",role:"tabpanel"});
  if(!l.length){el.append(kapBos("Sekme olarak widget ekle"));return;}
  const al=()=>{const s=ctx.canli?rt.sekme[w.id]:rt.duz?.acikPanel?.[w.id]?.[0];return l.find(x=>x._o.id===s)||l[0];},dg=l.map(x=>h("button",{type:"button",role:"tab",onclick:()=>{rt.sekme[w.id]=x._o.id;kur();},onkeydown:e=>{const i=l.indexOf(x)+(e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0);if(l[i]!==x&&l[i]){rt.sekme[w.id]=l[i]._o.id;kur();dg[i].focus();}}},(a.simgeli||x._o.ikon)&&ikon(x._o.ikon||x.tur,16),h("span",{},x.ad),x.tur==="suzgec"&&h("em",{class:"skf",hidden:true})));
  bar.append(...dg);kok.append(bar,ic);el.append(kok);let t=null;
  const kur=()=>{const x=al();dg.forEach((b,i)=>{b.setAttribute("aria-selected",String(l[i]===x));b.tabIndex=l[i]===x?0:-1;});pn.forEach(p=>p.ic._sil?.());pn.length=0;ic.replaceChildren();const c=h("div",{class:"cbi t-"+x.tur+(DOGALBOY.includes(x.tur)?" kay1":"")});ic.append(c);W[x.tur].ciz(c,x,ctx);pn.push({ic:c,w:x});};
  kapKur(el,pn);const sil=el._sil,gun=el._guncel;el._sil=()=>{clearInterval(t);sil();};const isaret=()=>l.forEach((x,i)=>{const e=dg[i].querySelector(".skf");if(e){const n=Object.keys(rt.suz[x.id]?.kos||{}).length;e.hidden=!n;e.textContent=n;}});el._guncel=()=>{gun?.();isaret();};kur();isaret();
  if(ctx.canli&&a.oto>0)t=setInterval(()=>{if(kok.matches(":hover,:focus-within")||document.hidden)return;rt.sekme[w.id]=l[(l.indexOf(al())+1)%l.length]._o.id;kur();},Math.max(2,a.oto)*1000);
}
function bolumCiz(el,w,ctx){
  const a=w.ayar,rt=ctx.rt,l=cubukOge(w),pn=[],kok=h("div",{class:"blmw"});el.append(kok);if(!l.length){kok.append(kapBos("Bölüm olarak widget ekle"));return kapKur(el,pn);}
  const ac=new Set(ctx.canli?rt.bolum[w.id]??=l.filter((x,i)=>x._o.acik||a.ilkAcik!==false&&i===0&&!l.some(y=>y._o.acik)).map(x=>x._o.id):rt.duz?.acikPanel?.[w.id]||[l[0]._o.id]),ds={};
  const kapa=id=>{const i=pn.findIndex(p=>p.w._o.id===id);if(i>=0){pn[i].ic._sil?.();pn.splice(i,1);}ds[id].d.querySelector(".kpo")?.remove();},ciz=()=>{for(const x of l){const id=x._o.id,s=ds[id],y=ac.has(id);s.b.setAttribute("aria-expanded",String(y));if(y&&!pn.some(p=>p.w._o.id===id))pn.push(kapBolme(s.d,x,ctx,false));if(!y)kapa(id);s.d.hidden=!y;}};
  for(const x of l){const id=x._o.id,d=h("div",{class:"blmi"}),b=h("button",{type:"button",class:"blmb",onclick:()=>{const y=ac.has(id);if(!y&&!a.coklu)ac.clear();y?ac.delete(id):ac.add(id);rt.bolum[w.id]=[...ac];ciz();}},x._o.ikon&&ikon(x._o.ikon,17),h("span",{},x.ad),ikon("asagi",16));ds[id]={b,d};kok.append(h("section",{class:"blm"},b,d));}
  kapKur(el,pn);ciz();
}
const T_OGE=ad=>({k:"ogeler",t:"ogeler",ad}),T_KHEDEF={...T_HEDEF,ad:"Yeni eklenenlerin bağlı haritası"};
const YANPANEL_FORM=[T_OGE("Paneldeki widget'lar"),{k:"taraf",t:"turler",ad:"Hangi kenarda",o:[["sol","Sol"],["sag","Sağ"]]},{k:"baslik",t:"metin",ad:"Panel başlığı",bosluk:"Başlıksız"},{k:"adlar",t:"ac",ad:"Widget adlarını yaz",v:true},
{t:"grup",ad:"Açılıp kapanma",acik:true,ic:[{k:"kapanir",t:"ac",ad:"Kapatma düğmesi olsun",v:true},{k:"acik",t:"ac",ad:"Açık başlasın",v:true,iste:a=>a.kapanir!==false},{k:"telAcik",t:"ac",ad:"Telefonda da açık başlasın",iste:a=>a.kapanir!==false},{k:"genislet",t:"ac",ad:"Kapanınca yanındaki öğe genişlesin",v:true,iste:a=>a.kapanir!==false}]},T_KHEDEF];
const SEKME_FORM=[T_OGE("Sekmeler"),{k:"bicim",t:"turler",ad:"Sekme görünüşü",o:[["cizgi","Alt çizgi"],["hap","Dolgulu"],["kutu","Kutu"]]},{k:"yer",t:"turler",ad:"Sekmelerin yeri",o:[["ust","Üstte"],["alt","Altta"],["yan","Solda"]]},{k:"simgeli",t:"ac",ad:"Simgeleri göster"},{k:"esit",t:"ac",ad:"Sekmeler eşit genişlikte olsun",iste:a=>a.yer!=="yan"},{k:"oto",t:"sayi",ad:"Kendiliğinden geçiş (saniye)",min:0,max:120,bosluk:"Kapalı"},T_KHEDEF];
const BOLUM_FORM=[T_OGE("Bölümler"),{k:"coklu",t:"ac",ad:"Aynı anda birden çok bölüm açılsın"},{k:"ilkAcik",t:"ac",ad:"İlk bölüm açık başlasın",v:true},T_KHEDEF];

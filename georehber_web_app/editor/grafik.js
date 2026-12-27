const GRAFIK=[["cubuk","Yatay çubuk"],["sutun","Sütun"],["cizgi","Çizgi"],["alan","Alan"],["pasta","Pasta"],["halka","Halka"],["sacilim","Saçılım"],["histogram","Histogram"]];
const seriliMi=a=>!["pasta","halka","sacilim","histogram"].includes(a.cizim);
const NOTR="color-mix(in srgb,var(--metin) 38%,var(--yuzey))";
function tikler(mn,mx,n){
  if(mn===mx){mx=mn+1;}const ham=(mx-mn)/n,u=10**Math.floor(Math.log10(ham)),o=ham/u,ad=(o<=1?1:o<=2?2:o<=2.5?2.5:o<=5?5:10)*u,out=[];
  for(let v=Math.ceil(mn/ad-1e-9)*ad;v<=mx+ad*1e-6;v+=ad)out.push(Number(v.toPrecision(12)));return{t:out,ad};
}
function grupAnahtar(a){
  if(tip(a.kaynak,a.grup)!=="tarih")return r=>bosMu(r[a.grup])?null:r[a.grup];
  const n={yil:4,ay:7,gun:10}[a.tarihAra||"yil"];return r=>bosMu(r[a.grup])?null:String(r[a.grup]).slice(0,n);
}
const katAdi=x=>x==null?"Boş":typeof x==="number"?String(x).replace(".",","):String(x);
function grafikVeri(ctx,w,k,serbest){
  const a=w.ayar,s=a.kaynak,ek=(a.ekler||[]).filter(x=>x!==a.alan&&tip(s,x)==="sayi"),pas=["pasta","halka"].includes(a.cizim),kt=a.kategori||"kayit",al=[a.alan,...(pas?[]:ek)],is=a.islem||"toplam",sayi=v=>typeof v==="number"&&Number.isFinite(v);
  let kat=[],seri=[],hes;
  if(kt==="alanlar"){seri=[{ad:ISLEM[is][0]}];kat=[a.alan,...ek].map(x=>({ad:alanAdi(ctx.app,s,x),k:[],d:[hesapla(k,x,is)]}));}
  else if(kt==="grup"){
    const an=grupAnahtar(a),m=new Map();for(const r of k){const x=an(r);if(x==null&&!a.bosKat)continue;if(!m.has(x))m.set(x,[]);m.get(x).push(r);}
    if(a.bol&&!pas){
      const t=new Map();for(const r of tabanKayit(ctx.app,s)){const x=bosMu(r[a.bol])?null:r[a.bol];t.set(x,(t.get(x)||0)+1);}
      let v=[...t].sort((x,y)=>y[1]-x[1]).map(x=>x[0]);const fz=v.length>8,ana=(fz?v.slice(0,7):v).sort((x,y)=>katAdi(x).localeCompare(katAdi(y),"tr",{numeric:true})),kume=new Set(ana);
      seri=[...ana.map(x=>({ad:katAdi(x),v:x})),...(fz?[{ad:"Diğer",diger:true}]:[])];
      hes=l=>seri.map(q=>hesapla(l.filter(r=>{const x=bosMu(r[a.bol])?null:r[a.bol];return q.diger?!kume.has(x):x===q.v;}),a.alan,is));
    }else{const dz=is==="adet"?[a.alan]:al;seri=dz.map(x=>({ad:is==="adet"?"Kayıt sayısı":alanAdi(ctx.app,s,x)}));hes=l=>dz.map(x=>hesapla(l,x,is));}
    kat=[...m].map(([x,l])=>({ad:katAdi(x),k:l,d:hes(l)}));
  }else{seri=al.map(x=>({ad:alanAdi(ctx.app,s,x)}));kat=k.filter(r=>al.some(x=>sayi(r[x]))).map(r=>({ad:r.ad,k:[r],d:al.map(x=>sayi(r[x])?r[x]:null)}));}
  if(pas)kat=kat.filter(c=>c.d[0]>0);
  const top=c=>a.yigin&&a.yigin!=="yan"||c.d.length===1?topla(c.d.map(x=>x||0)):c.d[0]??-Infinity;
  const dz=a.duzen||(kt==="grup"&&(tip(s,a.grup)==="tarih"||["cizgi","alan"].includes(a.cizim))?"ad":pas||kt!=="alanlar"?"buyuk":"veri");
  if(dz==="buyuk")kat.sort((x,y)=>top(y)-top(x));else if(dz==="kucuk")kat.sort((x,y)=>top(x)-top(y));else if(dz==="ad")kat.sort((x,y)=>(x.ad==="Boş")-(y.ad==="Boş")||x.ad.localeCompare(y.ad,"tr",{numeric:true}));
  const n=Math.max(1,Math.min(pas?8:200,a.adet||10)),tum=kat.length;
  if(!serbest&&tum>n){const dg=a.diger??pas,on=kat.slice(0,dg?Math.max(1,n-1):n),kl=kat.slice(on.length);if(dg&&kt!=="alanlar"){const l=kl.flatMap(c=>c.k);on.push({ad:`Diğer (${kl.length})`,k:l,d:hes&&!["enb","enk"].includes(is)?hes(l):seri.map((_,j)=>topla(kl.map(c=>c.d[j]||0))),diger:true});}kat=on;}
  for(const c of kat)c.id=c.k.map(r=>r.id);
  return{kat,seri,tum};
}
function histogramVeri(ctx,w,k){
  const a=w.ayar,l=k.filter(r=>typeof r[a.alan]==="number"&&Number.isFinite(r[a.alan]));if(!l.length)return null;
  const v=l.map(r=>r[a.alan]),mn=ISLEM.enk[1](v),mx=ISLEM.enb[1](v),n=Math.max(2,Math.min(60,a.kutu||10)),ad=(mx-mn)/n||1,kat=Array.from({length:mx===mn?1:n},(_,i)=>({b:mn+i*ad,s:mn+(i+1)*ad,k:[]}));
  for(const r of l)kat[Math.min(kat.length-1,Math.floor((r[a.alan]-mn)/ad))].k.push(r);
  for(const c of kat){c.ad=`${sayiYaz(c.b,{kisalt:true})} - ${sayiYaz(c.s,{kisalt:true})}`;c.d=[c.k.length];c.id=c.k.map(r=>r.id);}
  return{kat,seri:[{ad:"Kayıt sayısı"}],mn,mx:kat.at(-1).s,ort:ortala(v),ortanca:ISLEM.ortanca[1](v)};
}
function grafikCiz(el,w,ctx){
  let tablo=false,son="";const goz=new ResizeObserver(()=>{const c=el.querySelector(".gfk");if(c&&c.clientWidth+"x"+c.clientHeight!==son&&el._cizim)el._cizim();});
  el._sil=()=>goz.disconnect();
  canli(el,()=>{
    const a=w.ayar,s=a.kaynak,src=kok1(s);el._cizim=null;if(!hazirMi(s))return yuksuz(el,"grafik",s);
    const k=kayitW(ctx,w),tur=a.cizim||"cubuk",koyu=!acikmi(gorAl(w.gor||{},ctx.app.tema).palet?.yuzey||ctx.app.tema.yuzey),pal=PALET[koyu?"koyu":"acik"],pas=tur==="pasta"||tur==="halka";
    const V=tur==="histogram"?histogramVeri(ctx,w,k):tur==="sacilim"?{kat:k.filter(r=>[a.x,a.y].every(x=>typeof r[x]==="number"&&Number.isFinite(r[x]))).slice(0,3000).map(r=>({ad:r.ad,id:[r.id],k:[r],d:[r[a.x],r[a.y]]})),seri:[{ad:alanAdi(ctx.app,s,a.x)},{ad:alanAdi(ctx.app,s,a.y)}]}:grafikVeri(ctx,w,k);
    const bas=a.baslik??"",oto=tur==="sacilim"?`${V.seri[1].ad} ve ${V.seri[0].ad}`:tur==="histogram"?`${alanAdi(ctx.app,s,a.alan)} dağılımı`:a.kategori==="grup"?`${alanAdi(ctx.app,s,a.grup)}: ${a.islem==="adet"?"kayıt sayısı":(V.seri.length>1&&!a.bol?"":alanAdi(ctx.app,s,a.alan)+", ")+ISLEM[a.islem||"toplam"][0].toLocaleLowerCase("tr")}`:alanAdi(ctx.app,s,a.alan);
    const by={kisalt:a.kisalt!==false,ondalik:a.ondalik},tam={ondalik:a.ondalik},f=v=>sayiYaz(v,by)+(a.birim?" "+a.birim:""),fT=v=>sayiYaz(v,tam)+(a.birim?" "+a.birim:"");
    const sc=new Set(ctx.rt.sec[src]||[]),secMi=c=>c.id.some(x=>sc.has(x)),varSec=sc.size>0&&V&&V.kat.some(secMi),sinif=c=>varSec?(secMi(c)?" sec":" sol"):"";
    let renkKat=null;if(a.renkTur==="katman"&&a.kategori!=="alanlar"&&tur!=="histogram"&&(V?.seri.length===1||tur==="sacilim")){const m=katmanRenk(src);if(m)renkKat=c=>m.get(c.id[0])||NOTR;}
    if(!renkKat&&V&&(pas||a.renkTur==="kategori"&&tur!=="histogram"&&tur!=="sacilim"&&V.seri.length===1)){const t=grafikVeri(ctx,{...w,ayar:{...a,duzen:"buyuk"}},tabanKayit(ctx.app,s),true).kat.slice(0,pas?8:7),m=new Map(t.map((c,i)=>[c.ad,i]));renkKat=c=>c.diger||!m.has(c.ad)?NOTR:pal[m.get(c.ad)];}
    const serR=j=>V.seri.length===1||tur==="sacilim"||tur==="histogram"?a.renk||"var(--ana)":V.seri[j].diger?NOTR:pal[j%8],renk=(c,j)=>renkKat?renkKat(c):serR(j);
    const gip=h("div",{class:"gip",hidden:true}),bg=h("div",{class:"gfk"+(tur==="cubuk"?" yat":"")}),lj=a.lejant||"alt",ck=V&&(pas&&lj!=="yok"||V.seri.length>1&&tur!=="sacilim"&&lj!=="yok");
    const lejant=ck&&h("div",{class:"glj"},pas?V.kat.map(c=>h("span",{},h("i",{style:{background:renk(c,0)}}),c.ad)):V.seri.map((q,j)=>h("span",{},h("i",{style:{background:serR(j)}}),q.ad)));
    const dg=V?.kat.length>0&&!ctx.kucuk&&h("button",{type:"button",class:"wd","aria-pressed":String(tablo),title:tablo?"Grafiği göster":"Tablo olarak göster","aria-label":tablo?"Grafiği göster":"Tablo olarak göster",onclick:()=>{tablo=!tablo;el._guncel();}},ikon(tablo?"grafik":"tablo",16));
    const ust=el.querySelector(".gfk")?.scrollTop||0;
    el.replaceChildren(h("div",{class:"wg gfw lj-"+lj},h("header",{class:"wb"},h("div",{class:"wbt"},h("h4",{},bas||oto),a.alt&&h("p",{},a.alt)),dg),h("div",{class:"gfo"},bg,lejant),gip));
    if(!V?.kat.length)return bg.append(h("p",{class:"yok"},"Gösterilecek kayıt yok"));
    if(tablo){bg.classList.add("yat");bg.append(h("table",{class:"gft"},h("thead",{},h("tr",{},h("th",{},tur==="histogram"?"Aralık":a.kategori==="grup"?alanAdi(ctx.app,s,a.grup):"Ad"),V.seri.map(q=>h("th",{class:"r"},q.ad)))),h("tbody",{},V.kat.map(c=>h("tr",{},h("td",{},c.ad),c.d.map(v=>h("td",{class:"r"},v==null?"":fT(v))))))));return;}
    const tpl=pas?topla(V.kat.map(c=>c.d[0])):0;
    const gipAc=(i,e)=>{const c=V.kat[i];if(!c)return gip.hidden=true;const kt=el.firstChild,b=kt.getBoundingClientRect(),o=b.width/(kt.offsetWidth||1),tt=a.yigin==="yuzde"?topla(c.d.map(x=>Math.abs(x||0))):0;
      gip.replaceChildren(h("b",{},c.ad),...V.seri.map((q,j)=>h("div",{},tur!=="sacilim"&&h("i",{style:{background:renk(c,j)}}),h("span",{},q.ad),h("strong",{},c.d[j]==null?"yok":fT(c.d[j])+(pas?` (%${tr(c.d[0]/tpl*100,1)})`:tt?` (%${tr(Math.abs(c.d[j])/tt*100,1)})`:"")))));
      gip.hidden=false;const x=(e.clientX-b.left)/o,y=(e.clientY-b.top)/o,g=gip.offsetWidth,yk=gip.offsetHeight;gip.style.left=Math.max(4,Math.min(kt.offsetWidth-g-4,x+14+g>kt.offsetWidth?x-g-12:x+14))+"px";gip.style.top=Math.max(4,Math.min(kt.offsetHeight-yk-4,y-yk-10<4?y+16:y-yk-10))+"px";};
    const bul=e=>{const t=e.target.closest?.("[data-i]");return t?+t.dataset.i:-1;};
    bg.addEventListener("pointermove",e=>{const i=bul(e);if(i<0){gip.hidden=true;bg.querySelectorAll(".uz").forEach(x=>x.classList.remove("uz"));return;}gipAc(i,e);if(bg._u!==i){bg._u=i;bg.querySelectorAll(".uz").forEach(x=>x.classList.remove("uz"));bg.querySelectorAll(`[data-k="${i}"]`).forEach(x=>x.classList.add("uz"));}});
    bg.addEventListener("pointerleave",()=>{gip.hidden=true;bg._u=-1;bg.querySelectorAll(".uz").forEach(x=>x.classList.remove("uz"));});
    const sc1=(i,e)=>{const c=V.kat[i];if(c?.id.length)sec(ctx,w,src,c.id,cokluMu(e));};
    bg.addEventListener("click",e=>{const i=bul(e);if(i>=0)sc1(i,e);});
    bg.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.tagName!=="BUTTON"){const i=bul(e);if(i>=0){e.preventDefault();sc1(i,e);}}});
    const yz=a.yigin==="yuzde"&&V.seri.length>1,yg=(a.yigin==="yigin"||yz)&&V.seri.length>1,py=c=>yz?(topla(c.d.map(x=>Math.abs(x||0)))||1)/100:1;
    const uc=()=>{let mn=0,mx=0;for(const c of V.kat){const p=py(c);if(yg){let u=0,al=0;for(const v of c.d)v>0?u+=v/p:al+=(v||0)/p;mx=Math.max(mx,u);mn=Math.min(mn,al);}else for(const v of c.d)if(v!=null){mx=Math.max(mx,v);mn=Math.min(mn,v);}}return[mn,mx||(mn?0:1)];};
    const erisim=c=>esc(c.ad+": "+c.d.map((v,j)=>V.seri[j].ad+" "+(v==null?"yok":fT(v))).join(", ")),odak=V.kat.length<=60;
    const ort=a.ortalama&&V.seri.length===1?ortala(V.kat.filter(c=>!c.diger).map(c=>c.d[0]).filter(x=>x!=null)):null;
    if(tur==="cubuk"){
      const[mn,mx]=uc(),bt=mx-mn||1,yer=(v,t)=>`left:${(Math.min(t,t+v)-mn)/bt*100}%;width:${Math.max(.4,Math.abs(v)/bt*100)}%`,cok=!yg&&V.seri.length>1;
      bg.append(h("div",{class:"gc"+(cok?" cok":"")},V.kat.map((c,i)=>{let u=0,al=0;const p=py(c);return h("button",{type:"button",class:"gcs"+sinif(c),"data-i":i,"aria-label":c.ad+": "+c.d.map(v=>v==null?"yok":fT(v)).join(", ")},h("span",{class:"ga"},c.ad),
        h("span",{class:"gb"},V.seri.map((q,j)=>{const v=c.d[j];if(v==null)return cok&&h("span",{class:"gi"});let t=0;if(yg){t=v>0?u:al;v>0?u+=v/p:al+=v/p;}const i1=h("i",{style:yer(v/p,t)+";background:"+(v<0&&V.seri.length===1&&!renkKat?"var(--eksi)":renk(c,j)),class:mn<0?"ik2":""});return cok?h("span",{class:"gi"},i1):i1;}),ort!=null&&h("em",{style:`left:${(ort-mn)/bt*100}%`,title:"Ortalama: "+fT(ort)})),
        a.deger!==false&&h("span",{class:"gd"},cok?"":f(yg?topla(c.d.map(x=>x||0)):c.d[0])));})));
      bg.scrollTop=ust;return;
    }
    const ciz=()=>{
      const G=bg.clientWidth,Y=bg.clientHeight;son=G+"x"+Y;if(G<40||Y<40)return;const p=[];
      if(pas){
        const R=Math.min(G,Y)/2-6,r=tur==="halka"?R*.62:0,cx=G/2,cy=Y/2;let t=-Math.PI/2;const nk=(q,x)=>`${(cx+Math.cos(x)*q).toFixed(2)} ${(cy+Math.sin(x)*q).toFixed(2)}`;
        V.kat.forEach((c,i)=>{const o=c.d[0]/tpl,u=t+Math.min(o,.99999)*Math.PI*2,b=o>.5?1:0;p.push(`<path class="gm${sinif(c)}" data-i="${i}" data-k="${i}" ${odak?`tabindex="0" role="button" aria-label="${erisim(c)}"`:""} fill="${renk(c,0)}" d="M${nk(R,t)}A${R} ${R} 0 ${b} 1 ${nk(R,u)}L${r?nk(r,u)+`A${r} ${r} 0 ${b} 0 ${nk(r,t)}`:cx+" "+cy}Z"/>`);
          if(a.deger!==false&&o>=.06){const m=(t+u)/2,q=r?(R+r)/2:R*.68;p.push(`<text class="gy" x="${cx+Math.cos(m)*q}" y="${cy+Math.sin(m)*q+4}" text-anchor="middle">%${tr(o*100,0)}</text>`);}t=u;});
        if(r>34)p.push(`<text class="gt" x="${cx}" y="${cy+2}" text-anchor="middle">${esc(f(tpl))}</text><text class="gx" x="${cx}" y="${cy+18}" text-anchor="middle">toplam</text>`);
      }else{
        const sa=tur==="sacilim",hi=tur==="histogram";let xm,xM,[mn,mx]=sa?[0,0]:uc();
        if(sa){const xs=V.kat.map(c=>c.d[0]),ys=V.kat.map(c=>c.d[1]);xm=ISLEM.enk[1](xs);xM=ISLEM.enb[1](xs);mn=ISLEM.enk[1](ys);mx=ISLEM.enb[1](ys);const q=(xM-xm||1)*.05,z=(mx-mn||1)*.06;xm-=q;xM+=q;mn-=z;mx+=z;}
        const yt=tikler(mn,mx,Math.max(2,Math.min(5,Math.floor(Y/46))));if(!sa){mx=Math.max(mx,yt.t.at(-1)+(yt.t.at(-1)<mx-1e-9?yt.ad:0));if(!yt.t.includes(mx)&&yt.t.at(-1)<mx)yt.t.push(Number(mx.toPrecision(12)));if(mn<0&&yt.t[0]>mn){mn=yt.t[0]-yt.ad;yt.t.unshift(Number(mn.toPrecision(12)));}}
        const ty=v=>yz?"%"+tr(v,0):sayiYaz(v,by),sol=Math.min(90,Math.max(...yt.t.map(v=>ty(v).length))*6.4+10)+(a.eksenY?16:0),alt=24+(a.eksenX||sa?16:0),us=a.deger&&!sa?18:8,X0=sol,X1=G-10,Y0=us,Y1=Y-alt,py1=v=>Y1-(v-mn)/(mx-mn||1)*(Y1-Y0);
        for(const v of yt.t)p.push(a.izgara!==false||v===0?`<line class="${v===0?"g0":"gg"}" x1="${X0}" x2="${X1}" y1="${py1(v)}" y2="${py1(v)}"/>`:"",`<text class="gx" x="${X0-6}" y="${py1(v)+4}" text-anchor="end">${esc(ty(v))}</text>`);
        const ex=a.eksenX||(sa?V.seri[0].ad:""),ey=a.eksenY||"";if(ex)p.push(`<text class="gx" x="${(X0+X1)/2}" y="${Y-3}" text-anchor="middle">${esc(ex)}</text>`);if(ey)p.push(`<text class="gx" transform="translate(11 ${(Y0+Y1)/2}) rotate(-90)" text-anchor="middle">${esc(ey)}</text>`);
        if(sa){
          const px=v=>X0+(v-xm)/(xM-xm||1)*(X1-X0),xt=tikler(xm,xM,Math.max(2,Math.floor((X1-X0)/90)));for(const v of xt.t)p.push(`<text class="gx" x="${px(v)}" y="${Y1+16}" text-anchor="middle">${esc(sayiYaz(v,by))}</text>`);
          V.kat.forEach((c,i)=>p.push(`<circle class="gn${sinif(c)}" data-i="${i}" data-k="${i}" cx="${px(c.d[0]).toFixed(1)}" cy="${py1(c.d[1]).toFixed(1)}" r="${a.nokta||4.5}" fill="${renk(c,0)}"/>`));
          if(a.egilim&&V.kat.length>2){const xs=V.kat.map(c=>c.d[0]),ys=V.kat.map(c=>c.d[1]),ox=ortala(xs),oy=ortala(ys),sx=topla(xs.map(x=>(x-ox)**2)),sy=topla(ys.map(y=>(y-oy)**2)),xy=topla(xs.map((x,i)=>(x-ox)*(ys[i]-oy)));if(sx>0&&sy>0){const m=xy/sx,b=oy-m*ox,x1=ISLEM.enk[1](xs),x2=ISLEM.enb[1](xs);p.push(`<clipPath id="kp${w.id}"><rect x="${X0}" y="${Y0}" width="${X1-X0}" height="${Y1-Y0}"/></clipPath><line class="ge" clip-path="url(#kp${w.id})" x1="${px(x1)}" y1="${py1(m*x1+b)}" x2="${px(x2)}" y2="${py1(m*x2+b)}"/><text class="gx" x="${X1}" y="${Y0+8}" text-anchor="end">R² = ${tr(xy*xy/(sx*sy),2)}</text>`);}}
        }else{
          const n=V.kat.length,bn=(X1-X0)/n,cz=tur==="cizgi"||tur==="alan",mr=i=>X0+bn*(i+.5),sg=Math.max(1,Math.ceil((hi?64:Math.min(74,Math.max(...V.kat.map(c=>c.ad.length))*6+8))/bn)),kh=Math.max(3,Math.floor(bn*sg/6.2));
          V.kat.forEach((c,i)=>{p.push(`<rect class="gh" data-i="${i}" data-k="${i}" ${odak&&!ctx.kucuk?`tabindex="0" role="button" aria-label="${erisim(c)}"`:""} x="${X0+bn*i}" y="${Y0}" width="${bn}" height="${Y1-Y0+18}"/>`);if(!hi&&i%sg===0)p.push(`<text class="gx${secMi(c)?" sec":""}" x="${mr(i)}" y="${Y1+16}" text-anchor="middle">${esc(c.ad.length>kh?c.ad.slice(0,Math.max(1,kh-1))+"…":c.ad)}</text>`);});
          if(hi){const adm=Math.max(1,Math.ceil(56/bn));for(let i=0;i<=n;i+=adm)p.push(`<text class="gx" x="${X0+bn*i}" y="${Y1+16}" text-anchor="${i===0?"start":i===n?"end":"middle"}">${esc(sayiYaz(i===n?V.mx:V.kat[i].b,by))}</text>`);}
          if(cz){
            const taban1=V.kat.map(()=>0),z=py1(Math.max(mn,Math.min(mx,0)));
            V.seri.forEach((q,j)=>{const alt1=[...taban1],ns=V.kat.map((c,i)=>{const v=c.d[j];if(v==null&&!yg)return null;const y=(v||0)/py(c)+(yg?taban1[i]:0);if(yg)taban1[i]=y;return[mr(i),py1(y)];}),pr=[];let g=[];ns.forEach((q1,i)=>{if(q1)g.push([...q1,i]);else if(g.length){pr.push(g);g=[];}});if(g.length)pr.push(g);
              for(const l of pr){const yol=l.map((q1,i)=>{if(!i||!a.yumusak)return(i?"L":"M")+q1[0].toFixed(1)+" "+q1[1].toFixed(1);const o=l[i-1],m=(o[0]+q1[0])/2;return`C${m.toFixed(1)} ${o[1].toFixed(1)} ${m.toFixed(1)} ${q1[1].toFixed(1)} ${q1[0].toFixed(1)} ${q1[1].toFixed(1)}`;}).join("");
                if(tur==="alan"){const ger=yg?[...l].reverse().map(q1=>`L${q1[0].toFixed(1)} ${py1(alt1[q1[2]]).toFixed(1)}`).join(""):`L${l.at(-1)[0].toFixed(1)} ${z}L${l[0][0].toFixed(1)} ${z}`;p.push(`<path class="gl0" fill="${serR(j)}" fill-opacity="${yg?.55:.14}" d="${yol}${ger}Z"/>`);}
                p.push(`<path class="gl" stroke="${serR(j)}" d="${yol}"/>`);for(const q1 of l){const c=V.kat[q1[2]];if(n<=30||l.length===1||secMi(c))p.push(`<circle class="gn yok2${sinif(c)}" data-k="${q1[2]}" cx="${q1[0].toFixed(1)}" cy="${q1[1].toFixed(1)}" r="4" fill="${serR(j)}"/>`);if(a.deger&&V.seri.length===1&&q1[2]%Math.max(1,Math.ceil(48/bn))===0)p.push(`<text class="gv" x="${q1[0]}" y="${q1[1]-9}" text-anchor="middle">${esc(f(c.d[j]))}</text>`);}}});
          }else{
            const m=V.seri.length,br=hi?bn-2:Math.min(yg||m===1?56:200,bn*.72),tk=yg||m===1?br:(br-(m-1)*2)/m,z=py1(Math.max(mn,0));
            V.kat.forEach((c,i)=>{let u=0,al=0;c.d.forEach((v,j)=>{if(v==null||v===0)return;const q=v/py(c);let t=0;if(yg){t=q>0?u:al;q>0?u+=q:al+=q;}const y1=py1(Math.max(t,t+q)),y2=py1(Math.min(t,t+q)),b=mr(i)-br/2+(yg||m===1?0:j*(tk+2)),yk=Math.max(1,y2-y1-(yg&&y2-y1>4?2:0)),r=Math.min(4,tk/2,yk),son1=!yg||c.d.slice(j+1).every(x=>!(x&&x>0===v>0));
              p.push(`<path class="gm${sinif(c)}" data-i="${i}" data-k="${i}" fill="${v<0&&m===1&&!renkKat?"var(--eksi)":renk(c,j)}" d="${!son1?`M${b} ${y1}h${tk}v${yk}h${-tk}Z`:v>0?`M${b} ${y1+yk}v${-(yk-r)}q0 ${-r} ${r} ${-r}h${tk-2*r}q${r} 0 ${r} ${r}v${yk-r}Z`:`M${b} ${y1}v${yk-r}q0 ${r} ${r} ${r}h${tk-2*r}q${r} 0 ${r} ${-r}v${-(yk-r)}Z`}"/>`);
              if(a.deger&&(!yg&&tk>=26))p.push(`<text class="gv" x="${b+tk/2}" y="${v>0?y1-5:y2+13}" text-anchor="middle">${esc(f(v))}</text>`);});});
          }
          if(ort!=null)p.push(`<line class="ge" x1="${X0}" x2="${X1}" y1="${py1(ort)}" y2="${py1(ort)}"/><text class="gx" x="${X1}" y="${py1(ort)-5}" text-anchor="end">Ortalama ${esc(f(ort))}</text>`);
          if(hi)for(const[ac,ad,v]of[[a.ortalama,"Ortalama",V.ort],[a.ortanca,"Ortanca",V.ortanca]])if(ac){const x=X0+(v-V.mn)/(V.mx-V.mn||1)*(X1-X0),sg1=x>(X0+X1)/2;p.push(`<line class="ge" x1="${x}" x2="${x}" y1="${Y0}" y2="${Y1}"/><text class="gx" x="${x+(sg1?-5:5)}" y="${Y0+(ad==="Ortanca"?22:9)}" text-anchor="${sg1?"end":"start"}">${ad} ${esc(f(v))}</text>`);}
        }
      }
      bg.innerHTML=`<svg width="${G}" height="${Y}" role="group" aria-label="${esc(bas||oto)}">${p.join("")}</svg>`;
    };
    el._cizim=ciz;ciz();goz.disconnect();goz.observe(bg);
  });
}
const gS=a=>seriliMi(a),gG=a=>a.kategori==="grup"&&!["sacilim","histogram"].includes(a.cizim);
const GRAFIK_FORM=[T_KAYNAK,{k:"cizim",t:"turler",ad:"Grafik türü",o:GRAFIK},
{t:"grup",ad:"Veri",acik:true,ic:[
  {k:"kategori",t:"sec",ad:"Neye göre çizilsin",o:[["kayit","Her kayıt ayrı"],["grup","Bir alana göre grupla"],["alanlar","Alanları karşılaştır"]],iste:a=>!["sacilim","histogram"].includes(a.cizim)},
  {k:"grup",t:"alan",ad:"Gruplama alanı",iste:gG},
  {k:"tarihAra",t:"sec",ad:"Tarih aralığı",o:[["yil","Yıl"],["ay","Ay"],["gun","Gün"]],iste:a=>gG(a)&&tip(a.kaynak,a.grup)==="tarih"},
  {k:"islem",t:"sec",ad:"Hesap",o:ISLEMLER,iste:a=>gG(a)||a.kategori==="alanlar"&&!["sacilim","histogram"].includes(a.cizim)},
  {k:"alan",t:"alan",ad:"Değer",sayi:true,iste:a=>a.cizim!=="sacilim"&&!(gG(a)&&a.islem==="adet")},
  {k:"x",t:"alan",ad:"Yatay eksen",sayi:true,iste:a=>a.cizim==="sacilim"},{k:"y",t:"alan",ad:"Dikey eksen",sayi:true,iste:a=>a.cizim==="sacilim"},
  {k:"ekler",t:"alanlar",ad:"Yanına eklenecek değerler",sayi:true,haric:"alan",iste:a=>(gS(a)||a.kategori==="alanlar"&&["pasta","halka"].includes(a.cizim))&&!(gG(a)&&(a.bol||a.islem==="adet"))},
  {k:"bol",t:"alan",ad:"Renklere böl",bos:"Bölme",iste:a=>gS(a)&&gG(a)},
  {k:"kutu",t:"sayi",ad:"Aralık sayısı",min:2,max:60,v:10,iste:a=>a.cizim==="histogram"},
  {k:"duzen",t:"sec",ad:"Sıralama",o:[["","Otomatik"],["buyuk","Büyükten küçüğe"],["kucuk","Küçükten büyüğe"],["ad","Ada göre"],["veri","Verideki sıra"]],iste:a=>!["sacilim","histogram"].includes(a.cizim)},
  {k:"adet",t:"sayi",ad:"En çok kaç tane",min:1,max:200,iste:a=>!["sacilim","histogram"].includes(a.cizim)&&a.kategori!=="alanlar"},
  {k:"diger",t:"ac",ad:"Kalanları \"Diğer\" altında topla",vf:a=>["pasta","halka"].includes(a.cizim),iste:a=>!["sacilim","histogram"].includes(a.cizim)&&a.kategori!=="alanlar"},
  {k:"bosKat",t:"ac",ad:"Boş değerleri de göster",iste:gG},
  T_GORUNUR,T_HEDEF_G]},
{t:"grup",ad:"Görünüş",ic:[
  {k:"baslik",t:"metin",ad:"Başlık"},{k:"alt",t:"metin",ad:"Alt başlık"},
  {k:"yigin",t:"sec",ad:"Çoklu değer",o:[["yan","Yan yana"],["yigin","Üst üste"],["yuzde","Yüzde olarak"]],iste:gS},
  {k:"renkTur",t:"sec",ad:"Renk",o:[["tek","Tek renk"],["kategori","Her birine ayrı"],["katman","Haritadaki renkler"]],iste:a=>!["histogram","pasta","halka"].includes(a.cizim)},{k:"renkTur",t:"turler",ad:"Renk",o:[["kategori","Her birine ayrı"],["katman","Haritadaki renkler"]],iste:a=>["pasta","halka"].includes(a.cizim)},
  {k:"renk",t:"renk",ad:"Ana renk",iste:a=>(a.renkTur||"tek")==="tek"&&!["pasta","halka"].includes(a.cizim)},
  {k:"deger",t:"ac",ad:"Değerleri yaz",vf:a=>["cubuk","pasta","halka"].includes(a.cizim||"cubuk"),iste:a=>a.cizim!=="sacilim"&&a.cizim!=="histogram"},
  {k:"kisalt",t:"ac",ad:"Büyük sayıları kısalt (bin, mn)",v:true},{k:"ondalik",t:"sayi",ad:"Ondalık basamak",min:0,max:6,bosluk:"Otomatik"},{k:"birim",t:"metin",ad:"Birim"},
  {k:"lejant",t:"sec",ad:"Lejant yeri",o:[["alt","Altta"],["ust","Üstte"],["sag","Sağda"],["yok","Gösterme"]],iste:a=>!["sacilim","histogram"].includes(a.cizim)},
  {k:"izgara",t:"ac",ad:"Yatay çizgiler",v:true,iste:a=>!["cubuk","pasta","halka"].includes(a.cizim||"cubuk")},
  {k:"yumusak",t:"ac",ad:"Yumuşak çizgi",iste:a=>["cizgi","alan"].includes(a.cizim)},
  {k:"ortalama",t:"ac",ad:"Ortalama çizgisi",iste:a=>!["sacilim","pasta","halka"].includes(a.cizim)},{k:"ortanca",t:"ac",ad:"Ortanca çizgisi",iste:a=>a.cizim==="histogram"},
  {k:"egilim",t:"ac",ad:"Eğilim çizgisi ve R²",iste:a=>a.cizim==="sacilim"},{k:"nokta",t:"sayi",ad:"Nokta boyutu",min:2,max:14,v:4.5,iste:a=>a.cizim==="sacilim"},
  {k:"eksenX",t:"metin",ad:"Yatay eksen yazısı",iste:a=>!["cubuk","pasta","halka"].includes(a.cizim||"cubuk")},{k:"eksenY",t:"metin",ad:"Dikey eksen yazısı",iste:a=>!["cubuk","pasta","halka"].includes(a.cizim||"cubuk")}]}];

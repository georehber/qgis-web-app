const ALTLIK={yok:"Yok",positron:"Açık gri",bright:"Renkli",liberty:"Ayrıntılı",dark:"Koyu"};
const altlikSakla={};
const altlikAl=ad=>altlikSakla[ad]??=fetch("https://tiles.openfreemap.org/styles/"+ad).then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).catch(e=>{delete altlikSakla[ad];throw e;});
const kucukHarita=id=>`<img class="kh" alt="" src="${resimYolu("kucuk/"+id)}">`;
const metreZum=o=>Math.log2(279541132.014/o);
const zumAralik=o=>{if(!o)return{};const r={};if(o[0]>0)r.minzoom=Math.max(0,Math.min(24,metreZum(o[0])));if(o[1]>0)r.maxzoom=Math.max(0,Math.min(24,metreZum(o[1])));return r;};
const metre=v=>typeof v==="object";
function secmeli(cift){const ilk=JSON.stringify(cift[0][1]);if(cift.every(c=>JSON.stringify(c[1])===ilk))return cift[0][1];return["match",["get","_s"],...cift.slice(0,-1).flat(),cift.at(-1)[1]];}
function boyutlu(cift,ek){
  if(!cift.some(c=>metre(c[1]))){const v=secmeli(cift);return ek?ek(v):v;}
  const z=n=>secmeli(cift.map(([i,v])=>[i,metre(v)?v.m*2**n/78271.517:v]));return["interpolate",["exponential",2],["zoom"],0,z(0),24,z(24)];
}
const soluk=o=>["case",["boolean",["feature-state","dis"],false],.12*o,o];
function katmanStil(L,K,geo){
  const src="k_"+L.id,out={src,geo:null,nok:null,kat:[],etk:[],res:{}},P=K.kayit,oz=[],nk=[];
  P.forEach((r,i)=>{const s=L.sinif[i],g=K._g?.[i],yazi=L.etiket?.[i];if(!g||s==null&&yazi==null)return;
    const p={_s:L.coklu?`,${(s||[]).join()},`:s??-1};if(L.boy?.[i]!=null)p._b=L.boy[i];if(L.renk?.[i])p._r=L.renk[i];
    if(yazi!=null){p._e=yazi;p._k=L.etiketNo[i];}
    oz.push({type:"Feature",id:r.id,geometry:g,properties:p});if(yazi!=null&&r.c)nk.push({type:"Feature",id:r.id,geometry:{type:"Point",coordinates:r.c},properties:{_e:yazi,_k:p._k}});});
  out.geo={type:"FeatureCollection",features:oz};out.nok={type:"FeatureCollection",features:nk};
  const n=Math.max(0,...L.siniflar.map(s=>s.parca.length)),ar=zumAralik(L.olcek);
  for(let j=0;j<n;j++){
    const gr=new Map();
    L.siniflar.forEach((s,i)=>{const p=s.parca[j];if(!p)return;const k=[p.t,(p.kesik||[]).join(),(s.olcek||[]).join(),L.coklu?i:""].join("|");if(!gr.has(k))gr.set(k,[]);gr.get(k).push([i,p,s]);});
    for(const u of gr.values()){
      const t=u[0][1].t,al=f=>u.map(([i,p])=>[i,f(p)]),id=`${src}-${j}-${out.kat.length}`,sz=u[0][2].olcek?zumAralik(u[0][2].olcek):{};
      const y={id,source:src,...ar,...sz,filter:L.coklu?["in",`,${u[0][0]},`,["get","_s"]]:["in",["get","_s"],["literal",u.map(x=>x[0])]]},op=soluk(L.opaklik??1);
      const rk=secmeli(al(p=>p.renk)),renk=L.renk&&j===0?["case",["has","_r"],["to-color",["get","_r"]],["to-color",rk]]:rk,bk=v=>L.boy&&j===0?["coalesce",["get","_b"],v]:v;
      if(t==="fill")Object.assign(y,{type:"fill",paint:{"fill-color":renk,"fill-opacity":op}});
      if(t==="line"){Object.assign(y,{type:"line",layout:{"line-join":"round","line-cap":u[0][1].kesik?"butt":"round"},paint:{"line-color":renk,"line-width":boyutlu(al(p=>p.gen),geo==="Çizgi"?bk:null),"line-opacity":op}});if(u[0][1].kesik?.length)y.paint["line-dasharray"]=u[0][1].kesik;}
      if(t==="circle"){const ic=boyutlu(al(p=>p.boy),bk),kl=boyutlu(al(p=>p.gen));Object.assign(y,{type:"circle",layout:{"circle-sort-key":["-",0,["coalesce",["get","_b"],0]]},paint:{"circle-color":renk,"circle-radius":["max",.5,["-",["/",ic,2],["/",kl,2]]],"circle-stroke-width":kl,"circle-stroke-color":secmeli(al(p=>p.cizgi)),"circle-opacity":op,"circle-stroke-opacity":op}});}
      if(t==="ikon"){u.forEach(([i,p])=>out.res[`${src}-${i}`]=p.resim);Object.assign(y,{type:"symbol",layout:{"icon-image":secmeli(u.map(([i])=>[i,`${src}-${i}`])),"icon-size":L.boy?["/",["coalesce",["get","_b"],u[0][1].boy],u[0][1].boy]:1,"icon-allow-overlap":true,"icon-ignore-placement":true},paint:{"icon-opacity":op}});}
      out.kat.push(y);
    }
  }
  return out;
}
function etiketStil(L,geo,altlik){
  const cz=geo==="Çizgi",nk=geo==="Nokta";
  return(L.etiketler||[]).map((e,i)=>({id:`k_${L.id}-e${i}`,type:"symbol",source:cz?"k_"+L.id:"k_"+L.id+"_n",filter:["all",["has","_e"],["==",["get","_k"],i]],...zumAralik(e.olcek||L.olcek),
    layout:{"text-field":["get","_e"],"text-size":e.boy,"text-font":[altlik?(e.kalin?"Noto Sans Bold":"Noto Sans Regular"):e.aile+(e.kalin?" Bold":"")],"symbol-placement":cz?"line":"point","text-max-width":9,"text-padding":2,...(nk?{"text-variable-anchor":["top","bottom","left","right"],"text-radial-offset":.7}:{})},
    paint:{"text-color":e.renk,"text-opacity":soluk(1),...(e.hale?{"text-halo-color":e.hale.renk,"text-halo-width":Math.min(e.hale.gen,e.boy/4)}:{})}}));
}
const resimYukle=u=>new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=i.width;c.height=i.height;const x=c.getContext("2d");x.drawImage(i,0,0);r(x.getImageData(0,0,c.width,c.height));};i.onerror=()=>r(null);i.src=u;});
function haritaDurum(id){const t=HARITA[id];if(!t)return"yok";const c=t.cizim;if(!c)return t.hata||"okunuyor";for(const s of vektorler(id)){const k=KATMAN[s];k.kayit;if(!k._k)return k.hata||"okunuyor";}return"";}
const aracAl=a=>a.araclar??["yakin","ilk"];
const haritaImza=(w,ctx)=>{const a=w.ayar,t=HARITA[a.harita];return JSON.stringify([a.harita,a.arac,a.araclar,a.etiket,a.tekerlek,ctx.rt.altlik[w.id]??a.altlik,a.gorunum,a.zumEnk,a.zumEnb,ctx.kucuk,ctx.canli,ctx.app.tema,PROJE.surum,t?.v,haritaDurum(a.harita),...vektorler(a.harita).map(s=>KATMAN[s].v)]);};
const YER_R=6371008.8,rad=x=>x*Math.PI/180;
const yolBoy=n=>{let t=0;for(let i=1;i<n.length;i++){const[a,b]=n[i-1],[c,d]=n[i],p=Math.sin(rad(d-b)/2)**2+Math.cos(rad(b))*Math.cos(rad(d))*Math.sin(rad(c-a)/2)**2;t+=2*YER_R*Math.asin(Math.min(1,Math.sqrt(p)));}return t;};
const kureAlan=n=>{let t=0;for(let i=0;i<n.length;i++){const[a,b]=n[i],[c,d]=n[(i+1)%n.length];t+=rad(c-a)*(2+Math.sin(rad(b))+Math.sin(rad(d)));}return Math.abs(t*YER_R*YER_R/2);};
const boyYaz=m=>m>=1e3?tr(m/1e3,m>=1e5||m%1e3===0?0:2)+" km":tr(m,m<100?1:0)+" m",alanYazi=m=>m>=1e6?tr(m/1e6,m>=1e8?0:2)+" km²":m>=1e4?tr(m/1e4,2)+" ha":tr(m,0)+" m²";
function haritaCiz(el,w,ctx){
  const a=w.ayar,t=HARITA[a.harita];
  if(!t){el.append(bosluk("harita",a.harita?"Bağlı harita projede yok":"Harita bağlı değil","Harita seç","haritaSec"));return;}
  if(ctx.kucuk){el.append(h("div",{class:"hrt kck",html:kucukHarita(a.harita)}));return;}
  const dr=haritaDurum(a.harita);if(dr){el.append(bosluk("harita",dr==="okunuyor"?window.SITE?"Harita yükleniyor":"Harita QGIS'ten okunuyor":dr));return;}
  const rt=ctx.rt,arc=aracAl(a),kut=h("div",{class:"hrt"}),tuv=h("div",{class:"htv"}),pop=h("div",{class:"pop",hidden:true,role:"dialog","aria-label":"Kayıt bilgisi"}),ipu=h("div",{class:"hip",hidden:true});
  kut.append(tuv,ipu,pop);el.append(kut);
  let map=null,bitti=false,acik=null,dis={},secili={},hazir=false,kip=null,tikF=null,esli=false,saydamYaz="",altYeni=null;
  const son=[],kaynakYazi=[...new Set([...t.cizim.map(L=>L.kaynak),...t.cizim.map(L=>L.tur==="karo"&&!L.kaynak&&/openstreetmap\.org/.test(L.url)?"© OpenStreetMap":"")].filter(Boolean))];
  const olcu=()=>{const b=kut.getBoundingClientRect();return[b,b.width/kut.clientWidth||1];};
  const sinir=k=>{const b=k.filter(r=>r.b).map(r=>r.b);return b.length?b.reduce((p,q)=>[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[2],q[2]),Math.max(p[3],q[3])]):null;};
  const sigdir=(b,ani,pay=.05,enz=15)=>{const g=kut.clientWidth,y=kut.clientHeight;map.fitBounds([[b[0],b[1]],[b[2],b[3]]],{padding:Math.round(Math.min(g,y)*pay),maxZoom:Math.min(enz,a.zumEnb||15),duration:ani?500:0});};
  const ilk=ani=>{if(!map)return;if(a.gorunum?.m){const g=a.gorunum;map.easeTo({center:g.m,zoom:g.z+Math.log2(Math.min(kut.clientWidth/g.w,kut.clientHeight/g.h)),duration:ani?500:0});}else sigdir(t.sinir,ani);};
  const git=(s,id)=>{if(!map||!vektorler(a.harita).includes(kok1(s)))return;const ids=new Set(id),k=katmanAl(s).kayit.filter(r=>ids.has(r.id)),b=sinir(k);if(!b)return ilk(true);const nk=b[2]-b[0]<1e-6&&b[3]-b[1]<1e-6;sigdir(b,true,.22,nk?Math.min(15,Math.max(map.getZoom(),(map.cameraForBounds([[t.sinir[0],t.sinir[1]],[t.sinir[2],t.sinir[3]]])?.zoom??8)+3)):15);};
  function yerPop(){
    if(!acik||pop.hidden)return;const W0=kut.clientWidth,H0=kut.clientHeight,sbt=a.popupYer&&a.popupYer!=="kayit"||W0<480;
    pop.className="pop"+(pop.dataset.ust?" u-"+pop.dataset.ust:"")+(sbt?" "+(W0<480?"alt":a.popupYer):"");
    if(sbt){pop.style.left=pop.style.top="";return;}
    const p=map.project(acik.r.c),pw=pop.offsetWidth,ph=pop.offsetHeight,[kb,o]=olcu(),sx=v=>Math.max(6,Math.min(W0-pw-6,v)),sy=v=>Math.max(6,Math.min(H0-ph-6,v));
    const en=el.closest(".wk"),kok=el.closest(".sahne"),dolu=[...(kok?.querySelectorAll(".wk,.cbp")||[])].filter(x=>x!==en&&!x.hidden).map(x=>x.getBoundingClientRect()).map(r=>[(r.left-kb.left)/o,(r.top-kb.top)/o,(r.right-kb.left)/o,(r.bottom-kb.top)/o]);
    const ort=(x,y,r)=>Math.max(0,Math.min(x+pw,r[2])-Math.max(x,r[0]))*Math.max(0,Math.min(y+ph,r[3])-Math.max(y,r[1]));
    const yer=[[p.x-pw/2,p.y-ph-14],[p.x-pw/2,p.y+14],[p.x+16,p.y-ph/2],[p.x-pw-16,p.y-ph/2],[p.x+16,p.y-20],[p.x+16,p.y-ph+70]].map(([x,y],i)=>{const a=sx(x),b=sy(y);return[a,b,dolu.reduce((t,r)=>t+ort(a,b,r),0)+(Math.abs(a-x)*ph+Math.abs(b-y)*pw)*.5+i];}).sort((a,b)=>a[2]-b[2])[0];
    pop.style.left=yer[0]+"px";pop.style.top=yer[1]+"px";
  }
  function popAc(s,r){
    const ac=r&&a.popup!==false&&!(rt.popkapali[w.id]||[]).includes(s),kod=ac?popupKod(ctx.app,s):"",im=ac?s+"/"+r.id+"/"+kod+JSON.stringify([veriAl(ctx.app,s).adlar,ctx.app.popstil?.[s]]):"";if(im===pop._im)return;pop._im=im;
    acik=ac&&r.c&&kod.trim()?{s,r}:null;pop.hidden=!acik;if(!acik)return;
    const ic=popupCiz(kod,r,ctx.app,s);popGiydir(pop,ctx.app,s);pop.dataset.ust=ic.dataset.ust;
    pop.replaceChildren(h("button",{type:"button",class:"pk",title:"Kapat","aria-label":"Kapat",onclick:()=>sec(ctx,w,s,null)},ikon("kapat",14)),ic);yerPop();
  }
  const kn={},ops={};
  function guncel(){
    if(!hazir)return;const kp=kapaliAl(ctx,w),ek=rt.etkapali[w.id]||[],sy=rt.saydam[w.id]||{};
    for(const L of t.cizim)for(const id of kn[L.id]||[]){const e=/-e\d+$/.test(id),g=!kp.includes(L.id)&&(!e||a.etiket!==false&&!ek.includes(L.id))?"visible":"none";if(map.getLayoutProperty(id,"visibility")!==g)map.setLayoutProperty(id,"visibility",g);}
    const si=JSON.stringify(sy);if(si!==saydamYaz){saydamYaz=si;for(const L of t.cizim)for(const id of kn[L.id]||[])for(const[p,v]of ops[id]||[]){const f=sy[L.id]??1;map.setPaintProperty(id,p,f===1?v:typeof v==="number"?v*f:["*",f,v]);}}
    let ac=null;
    for(const L of t.cizim)if(L.tur==="vektor"&&KATMAN[L.id]){
      const K=KATMAN[L.id],gk=kayitlar(ctx,L.id,w.id),v=gk.length===K._k.length?null:new Set(gk.map(r=>r.id)),yeni=new Set(v?K._k.filter(r=>!v.has(r.id)).map(r=>r.id):[]),eski=dis[L.id]||new Set(),sk=["k_"+L.id,"k_"+L.id+"_n"];
      for(const s of sk){for(const i of eski)if(!yeni.has(i))map.setFeatureState({source:s,id:i},{dis:false});for(const i of yeni)if(!eski.has(i))map.setFeatureState({source:s,id:i},{dis:true});}dis[L.id]=yeni;
      const sc=new Set((rt.sec[L.id]||[]).filter(i=>!yeni.has(i)&&!kp.includes(L.id))),es=secili[L.id]||new Set();for(const i of es)if(!sc.has(i))map.setFeatureState({source:sk[0],id:i},{sec:false});for(const i of sc)if(!es.has(i))map.setFeatureState({source:sk[0],id:i},{sec:true});secili[L.id]=sc;
      if(sc.size===1&&(!ac||L.id===rt.sonSec)){const i=[...sc][0],n=K._k.findIndex(r=>r.id===i);if(L.sinif[n]!=null)ac=[L.id,K._k[n]];}
    }
    popAc(ac?.[0],ac?.[1]);
  }
  const oynadi=()=>{if(!map)return;const b=map.getBounds();rt.sinir[w.id]=[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()];for(const f of[...rt.oynat])f();};
  async function kur(){
    const st={version:8,sources:{},layers:[]},an=rt.altlik[w.id]??a.altlik;let alt=null;
    if(an&&an!=="yok")try{alt=await altlikAl(an);Object.assign(st,{glyphs:alt.glyphs,sprite:alt.sprite,sources:{...alt.sources},layers:[...alt.layers]});}catch{bildirim("Altlık harita alınamadı, internet bağlantısını kontrol et");}
    const etk=[],res={},sec1=[],gor=["case",["boolean",["feature-state","sec"],false],1,0];
    for(const L of[...t.cizim].reverse()){
      kn[L.id]=[];const id="k_"+L.id,ar=zumAralik(L.olcek);
      if(L.tur==="karo"){st.sources[id]={type:"raster",tiles:[L.url],tileSize:256,minzoom:L.enk,maxzoom:L.enb};st.layers.push({id,type:"raster",source:id,...ar,paint:{"raster-opacity":L.opaklik??1}});kn[L.id].push(id);continue;}
      if(L.tur==="resim"){const[b,g,d,k]=L.kose;st.sources[id]={type:"image",url:resimYolu(`resim/${a.harita}/${L.id}`),coordinates:[[b,k],[d,k],[d,g],[b,g]]};st.layers.push({id,type:"raster",source:id,...ar,paint:{"raster-fade-duration":0,"raster-opacity":1}});kn[L.id].push(id);continue;}
      const K=KATMAN[L.id];if(!K)continue;const o=katmanStil(L,K,K.geo);Object.assign(res,o.res);
      st.sources[id]={type:"geojson",data:o.geo,tolerance:.3};st.sources[id+"_n"]={type:"geojson",data:o.nok};
      st.layers.push(...o.kat);const e=etiketStil(L,K.geo,!!alt);etk.push(...e);kn[L.id].push(...o.kat.map(x=>x.id),...e.map(x=>x.id));
      const enb=Math.max(6,...L.siniflar.flatMap(s=>s.parca.map(p=>typeof p.boy==="number"?p.boy:0)));
      sec1.push(K.geo==="Nokta"?{id:id+"-sec",type:"circle",source:id,paint:{"circle-color":"rgba(0,0,0,0)","circle-radius":["+",["/",["coalesce",["get","_b"],enb],2],3],"circle-stroke-width":3,"circle-stroke-opacity":gor,"circle-stroke-color":ctx.app.tema.ana}}:{id:id+"-sec",type:"line",source:id,layout:{"line-join":"round"},paint:{"line-color":ctx.app.tema.metin,"line-width":3,"line-opacity":gor}});
    }
    st.layers.push(...sec1,...etk);for(const l of st.layers)if(l.id.startsWith("k_"))ops[l.id]=Object.entries(l.paint||{}).filter(([p])=>/opacity$/.test(p));
    const rs=Object.entries(res),rv=await Promise.all(rs.map(x=>resimYukle(x[1])));if(bitti)return;
    const bak=rt.bak[w.id];
    try{map=new maplibregl.Map({container:tuv,style:st,attributionControl:false,dragRotate:false,pitchWithRotate:false,touchPitch:false,maxPitch:0,fadeDuration:150,scrollZoom:a.tekerlek!==false,cooperativeGestures:a.tekerlek===false&&ctx.canli&&matchMedia("(pointer:coarse)").matches,minZoom:a.zumEnk||0,maxZoom:Math.max(a.zumEnk||0,a.zumEnb||22),center:bak?.m||[35,39],zoom:bak?.z??5,locale:{"AttributionControl.ToggleAttribution":"Kaynakları göster","CooperativeGesturesHandler.MobileHelpText":"Haritayı iki parmakla kaydır"}});}
    catch(e){el.replaceChildren(bosluk("harita","Tarayıcı haritayı çizemedi (WebGL kapalı)"));return;}
    son.push(()=>{map.remove();map=null;});map.touchZoomRotate.disableRotation();map.keyboard.disableRotation?.();if(!bak)ilk();
    map.addControl(new maplibregl.AttributionControl({compact:kut.clientWidth<560,customAttribution:kaynakYazi}),"bottom-right");
    if(arc.includes("olcek"))map.addControl(new maplibregl.ScaleControl({maxWidth:110,unit:"metric"}),"bottom-left");
    araclar();
    map.on("error",e=>{const m=String(e.error?.message||"");if(m&&!/Failed to fetch|AbortError|404|403|429/.test(m))console.warn(m);});
    map.on("move",()=>{const c=map.getCenter();rt.bak[w.id]={m:[c.lng,c.lat],z:map.getZoom()};yerPop();if(!esli&&hazir&&(w.eylem||[]).some(e=>e.olay==="gorunum"))eylemYap(ctx,w,"gorunum",{bak:rt.bak[w.id]});});
    map.on("moveend",()=>{oynadi();iz();});map.on("resize",()=>{yerPop();});
    map.once("style.load",()=>rs.forEach(([k],i)=>rv[i]&&map.addImage(k,rv[i],{pixelRatio:2})));
    map.on("load",()=>{hazir=true;kut.dataset.hazir="1";saydamYaz="{}";guncel();ekCiz();oynadi();});
    const tik=t.cizim.filter(L=>L.tur==="vektor").flatMap(L=>(kn[L.id]||[]).filter(x=>!/-e\d+$/.test(x)));
    const gorunen=()=>tik.filter(x=>map.getLayer(x)&&map.getLayoutProperty(x,"visibility")!=="none");
    const bul=p=>{const kt=gorunen();if(!kt.length)return null;for(const y of[0,5]){const f=map.queryRenderedFeatures([[p.x-y,p.y-y],[p.x+y,p.y+y]],{layers:kt}).find(f=>!dis[f.source.slice(2)]?.has(f.id));if(f)return f;}return null;};
    kutuBul=(p,q)=>{const kt=gorunen(),m={};if(kt.length)for(const f of map.queryRenderedFeatures([p,q],{layers:kt})){const s=f.source.slice(2);if(!dis[s]?.has(f.id))(m[s]??=new Set()).add(f.id);}return m;};
    map.on("click",e=>{if(!hazir)return;if(tikF){const f=tikF;tikF=null;map.getCanvas().style.cursor="";return f([e.lngLat.lng,e.lngLat.lat]);}if(kip==="olc")return olcEkle(e.lngLat);const f=bul(e.point),ck=cokluMu(e.originalEvent),vl=vektorler(a.harita);if(f){const s=f.source.slice(2);if(!ck)for(const L of vl)if(L!==s)rt.sec[L]=[];sec(ctx,w,s,f.id,ck);}else if(!ck&&vl.some(s=>(rt.sec[s]||[]).length)){for(const s of vl)rt.sec[s]=[];sec(ctx,w,vl[0],null);}});
    let sn=0;map.on("mousemove",e=>{if(!hazir||performance.now()-sn<50)return;sn=performance.now();if(kip||tikF){ipu.hidden=true;return;}const f=bul(e.point);map.getCanvas().style.cursor=f?"pointer":"";
      const r=a.ipucu&&f&&KATMAN[f.source.slice(2)]?._k.find(x=>x.id===f.id);ipu.hidden=!r;if(r){ipu.textContent=r.ad;const g=ipu.offsetWidth;ipu.style.left=Math.max(4,Math.min(kut.clientWidth-g-4,e.point.x+12))+"px";ipu.style.top=Math.max(4,e.point.y-ipu.offsetHeight-8)+"px";}});
    map.on("mouseout",()=>{ipu.hidden=true;});
  }
  function ekCiz(){
    if(!hazir)return;for(const[ad,c]of Object.entries(rt.cizim[w.id]||{})){const id="x_"+ad,s=map.getSource(id);if(s)s.setData(c.geo);else if(c.geo.features.length){map.addSource(id,{type:"geojson",data:c.geo});c.kat.forEach((k,i)=>map.addLayer({id:id+i,source:id,...k}));}}
  }
  const cizEk=(ad,geo,kat)=>{const o=rt.cizim[w.id]??={};if(!geo&&!o[ad])return;o[ad]={geo:geo||{type:"FeatureCollection",features:[]},kat:kat||o[ad]?.kat||[]};ekCiz();};
  const resim=()=>new Promise((ok,no)=>{const z=setTimeout(()=>no(Error("harita çizilemedi")),6000);map.once("render",()=>{clearTimeout(z);const c=map.getCanvas();ok({url:c.toDataURL("image/png"),oran:c.width/kut.clientWidth,kaynak:(kut.querySelector(".maplibregl-ctrl-attrib-inner")?.textContent||"").replace(/\s*\|\s*MapLibre\s*|MapLibre\s*\|?\s*/g,"").trim()});});map.triggerRepaint();});
  const olcekAl=()=>{const g=kut.clientWidth,b=kut.clientHeight/2,p=map.unproject([0,b]),q=map.unproject([g,b]),m=yolBoy([[p.lng,p.lat],[q.lng,q.lat]])/g;if(!(m>0)||m*g>5e6)return null;const u=m*110,t=10**Math.floor(Math.log10(u)),v=[5,3,2,1].find(x=>x*t<=u)*t;return{px:v/m,ad:v>=1000?tr(v/1000)+" km":tr(v)+" m"};};
  let kutuBul=()=>({}),gec=[],gi=-1,gd=false,isaret=null,olc=[],olcK=null;const dgm={};
  function iz(){
    if(!dgm.geri||gd){gd=false;}else{const b=rt.bak[w.id]||(()=>{const c=map.getCenter();return{m:[c.lng,c.lat],z:map.getZoom()};})(),e=gec[gi];if(!e||Math.abs(e.m[0]-b.m[0])+Math.abs(e.m[1]-b.m[1])>1e-7||Math.abs(e.z-b.z)>1e-3){gec=[...gec.slice(0,gi+1),{m:[...b.m],z:b.z}].slice(-40);gi=gec.length-1;}}
    if(dgm.geri){dgm.geri.disabled=gi<=0;dgm.ileri.disabled=gi>=gec.length-1;}
  }
  const gecGit=y=>{const b=gec[gi+y];if(!b)return;gi+=y;gd=true;map.easeTo({center:b.m,zoom:b.z,duration:350});};
  const nokta=(m,z)=>{if(!map)return;isaret?.remove();isaret=new maplibregl.Marker({color:ctx.app.tema.ana}).setLngLat(m).addTo(map);map.easeTo({center:m,zoom:Math.max(map.getZoom(),z||12),duration:600});};
  function kipSec(k){
    kip=kip===k?null:k;for(const x of["olc","kutu"])dgm[x]?.setAttribute("aria-pressed",String(kip===x));
    kut.querySelector(".hkt")?.remove();map.getCanvas().style.cursor=kip==="olc"?"crosshair":"";kip==="olc"?map.doubleClickZoom.disable():map.doubleClickZoom.enable();
    if(kip!=="olc"){olc=[];olcCiz();}else olcYaz();
    if(kip==="kutu"){
      const kt=h("div",{class:"hkt",onpointerdown:e=>{if(e.button)return;e.preventDefault();kt.setPointerCapture(e.pointerId);const[b,o]=olcu(),n=v=>[(v.clientX-b.left)/o,(v.clientY-b.top)/o],p=n(e),d=h("i",{});kt.append(d);
        const g=v=>{const q=n(v);Object.assign(d.style,{left:Math.min(p[0],q[0])+"px",top:Math.min(p[1],q[1])+"px",width:Math.abs(q[0]-p[0])+"px",height:Math.abs(q[1]-p[1])+"px"});},bt=v=>{kt.removeEventListener("pointermove",g);d.remove();const q=n(v),ck=cokluMu(v),m=kutuBul([Math.min(p[0],q[0]),Math.min(p[1],q[1])],[Math.max(p[0],q[0]),Math.max(p[1],q[1])]),l=Object.keys(m);
          for(const s of vektorler(a.harita)){const y=[...(m[s]||[])];rt.sec[s]=ck?[...new Set([...(rt.sec[s]||[]),...y])]:y;}const s=l[0]||vektorler(a.harita)[0];rt.sonSec=s;eylemYap(ctx,w,"secim",{src:s,id:rt.sec[s]||[]});bildir(ctx);};
        kt.addEventListener("pointermove",g);kt.addEventListener("pointerup",bt,{once:true});}});
      kut.append(kt);
    }
  }
  const olcVeri=()=>({type:"FeatureCollection",features:[...(olc.length>2?[{type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[[...olc,olc[0]]]}}]:[]),...(olc.length>1?[{type:"Feature",properties:{},geometry:{type:"LineString",coordinates:olc}}]:[]),...olc.map(p=>({type:"Feature",properties:{},geometry:{type:"Point",coordinates:p}}))]});
  function olcCiz(){
    if(!map)return;const s=map.getSource("olc_");if(s)s.setData(olcVeri());else if(olc.length){const r=ctx.app.tema.ana;map.addSource("olc_",{type:"geojson",data:olcVeri()});
      map.addLayer({id:"olc_a",type:"fill",source:"olc_",filter:["==",["geometry-type"],"Polygon"],paint:{"fill-color":r,"fill-opacity":.14}});map.addLayer({id:"olc_l",type:"line",source:"olc_",filter:["==",["geometry-type"],"LineString"],paint:{"line-color":r,"line-width":2.5}});map.addLayer({id:"olc_n",type:"circle",source:"olc_",filter:["==",["geometry-type"],"Point"],paint:{"circle-color":"#fff","circle-radius":4.5,"circle-stroke-color":r,"circle-stroke-width":2.5}});}
    olcYaz();
  }
  function olcYaz(){
    if(kip!=="olc"){olcK?.remove();olcK=null;return;}
    if(!olcK){olcK=h("div",{class:"hol",role:"status"});kut.append(olcK);}
    olcK.replaceChildren(olc.length<2?h("p",{},olc.length?"İkinci noktaya bas":"Ölçmek için haritada noktalara bas"):h("dl",{},h("dt",{},"Uzunluk"),h("dd",{},boyYaz(yolBoy(olc))),olc.length>2&&[h("dt",{},"Çevre"),h("dd",{},boyYaz(yolBoy([...olc,olc[0]]))),h("dt",{},"Alan"),h("dd",{},alanYazi(kureAlan(olc)))]),h("div",{},olc.length>0&&h("button",{type:"button",class:"szg",onclick:()=>{olc.pop();olcCiz();}},"Son noktayı sil"),olc.length>0&&h("button",{type:"button",class:"szg",onclick:()=>{olc=[];olcCiz();}},"Temizle"),h("button",{type:"button",class:"szg",onclick:()=>kipSec("olc")},"Bitir")));
  }
  const olcEkle=p=>{const n=[p.lng,p.lat],s=olc.at(-1);if(s&&Math.abs(s[0]-n[0])+Math.abs(s[1]-n[1])<1e-9)return;olc.push(n);olcCiz();};
  function araclar(){
    const d=(k,i,ad,f,bas)=>dgm[k]=h("button",{type:"button",title:ad,"aria-label":ad,"aria-pressed":bas?"false":null,onclick:f},ikon(i,17)),g=(...x)=>x.some(Boolean)&&h("div",{class:"htg"},x),v=k=>arc.includes(k);
    const s=[g(v("yakin")&&d("arti","ekle","Yakınlaştır",()=>map.zoomIn()),v("yakin")&&d("eksi","eksi","Uzaklaştır",()=>map.zoomOut()),v("ilk")&&d("ilk","ev","Başlangıç görünümü",()=>ilk(true))),
      g(v("gecmis")&&d("geri","ok","Önceki görünüm",()=>gecGit(-1)),v("gecmis")&&d("ileri","sagok","Sonraki görünüm",()=>gecGit(1))),
      g(v("kutu")&&d("kutu","secim","Dikdörtgenle seç",()=>kipSec("kutu"),true),v("olc")&&d("olc","cetvel","Uzunluk ve alan ölç",()=>kipSec("olc"),true),v("altlik")&&d("altlik","katman","Altlık haritayı değiştir",e=>{const an=rt.altlik[w.id]??a.altlik??"yok",m=acilir(e.currentTarget,Object.entries(ALTLIK).map(([k,ad])=>h("button",{type:"button","aria-pressed":String(k===an),onclick:()=>{m.remove();rt.altlik[w.id]=k;el._sil();el.replaceChildren();haritaCiz(el,w,ctx);const wk=el.closest(".wk");if(wk)wk._an=haritaImza(w,ctx);}},ad)));}),
        v("konum")&&d("konum","konum","Konumumu göster",()=>{if(!navigator.geolocation)return bildirim("Bu tarayıcı konum vermiyor");navigator.geolocation.getCurrentPosition(p=>nokta([p.coords.longitude,p.coords.latitude],14),()=>bildirim("Konum alınamadı, tarayıcının konum iznini kontrol et"),{timeout:10000});}),
        v("tam")&&d("tam","tam","Tam ekran",()=>{document.fullscreenElement?document.exitFullscreen():kut.requestFullscreen?.().catch(()=>bildirim("Tarayıcı tam ekrana izin vermedi"));}))].filter(Boolean);
    if(s.length)kut.append(h("div",{class:"hta "+(a.arac||"sag-alt")},s));if(dgm.geri)dgm.geri.disabled=dgm.ileri.disabled=true;
  }
  rt.harita[w.id]={git,nokta,ciz:cizEk,resim,olcek:()=>map&&olcekAl(),sigdir:b=>map&&sigdir(b,true,.14,17),popGizle:()=>{pop.hidden=true;},tikAl:f=>{tikF=f||null;if(f)pop.hidden=true;if(map)map.getCanvas().style.cursor=f?"crosshair":"";},gorunumeGit:g=>map?.easeTo({center:g.m,zoom:g.z+Math.log2(Math.min(kut.clientWidth/(g.w||kut.clientWidth),kut.clientHeight/(g.h||kut.clientHeight))),duration:700}),ilk:()=>ilk(true),tazele:guncel,isaretSil:()=>{isaret?.remove();isaret=null;},esle:b=>{if(!map||esli)return;esli=true;map.jumpTo({center:b.m,zoom:b.z});esli=false;},gorunum:()=>{const c=map.getCenter();return{m:[+c.lng.toFixed(5),+c.lat.toFixed(5)],z:+map.getZoom().toFixed(2),w:kut.clientWidth,h:kut.clientHeight};},src:anaKatman(a.harita),get map(){return map;}};
  el._sil=()=>{bitti=true;son.forEach(f=>f());son.length=0;hazir=false;delete rt.sinir[w.id];};
  el._guncel=guncel;kur();
}
const HARITA_FORM=[{t:"harita"},{t:"baslangic"},
{t:"grup",ad:"Araçlar",acik:true,ic:[{k:"araclar",t:"coklu",ad:"Haritadaki araçlar",v:["yakin","ilk"],o:[["yakin","Yakınlaştır, uzaklaştır"],["ilk","Başlangıç görünümü"],["gecmis","Önceki ve sonraki görünüm"],["kutu","Dikdörtgenle seçim"],["olc","Uzunluk ve alan ölçme"],["altlik","Altlık harita değiştirme"],["konum","Konumumu göster"],["tam","Tam ekran"],["olcek","Ölçek çubuğu"]]},{k:"arac",t:"sec",ad:"Araçların yeri",o:[["sag-alt","Sağ alt"],["sag-ust","Sağ üst"],["sol-ust","Sol üst"],["sol-alt","Sol alt"]]}]},
{t:"grup",ad:"Görünüm",ic:[{k:"altlik",t:"sec",ad:"Altlık harita",o:Object.entries(ALTLIK)},{k:"etiket",t:"ac",ad:"Etiketler",v:true},{k:"ipucu",t:"ac",ad:"Üzerine gelince adını göster"},{k:"kapali",t:"katmanlar",ad:"Açılışta görünen katmanlar",ters:true,kendi:true}]},
{t:"grup",ad:"Hareket",ic:[{k:"tekerlek",t:"ac",ad:"Tekerlekle ve tek parmakla hareket",v:true},{k:"zumEnk",t:"sayi",ad:"En uzak yakınlık (0-22)",min:0,max:22,bosluk:"Sınır yok"},{k:"zumEnb",t:"sayi",ad:"En yakın yakınlık (0-22)",min:0,max:22,bosluk:"Sınır yok"}]},
{t:"grup",ad:"Pop-up",acik:true,ic:[{k:"popup",t:"ac",ad:"Pop-up",v:true},{k:"popupYer",t:"sec",ad:"Pop-up yeri",o:[["kayit","Kaydın yanında"],["ust-sag","Sağ üstte sabit"],["ust-sol","Sol üstte sabit"]],iste:a=>a.popup!==false},{t:"popupDuzenle"}]}];
const mKatman=(m,a)=>haritaKatman(m.ayar.harita).filter(([id])=>!(a.gizle||[]).includes(id));
function katmanCiz(el,w,ctx){const acik=new Set();let q="";
  const gir=h("input",{type:"search",placeholder:"Katman ara","aria-label":"Katman ara",oninput:()=>{q=duzYazi(gir.value.trim());el._guncel();gir.focus();}}),kutu=h("label",{class:"wara"},ikon("arama",15),gir);
  canli(el,()=>{
    const a=w.ayar,arc=a.araclar??["yakin","saydam","lejant"],m=hedefHarita(ctx,a);if(!m)return el.replaceChildren(bosluk("katman","Bağlı harita yok"));
    const rt=ctx.rt,kp=kapaliAl(ctx,m),tum=mKatman(m,a),l=tum.filter(x=>duzYazi(x[1]).includes(q)),yaz=k=>{rt.kapali[m.id]=k;bildir(ctx);},hep=tum.every(x=>!kp.includes(x[0]));
    const odak=document.activeElement===gir;
    const degis=(nes,id)=>{const e=rt[nes][m.id]||[];rt[nes][m.id]=e.includes(id)?e.filter(x=>x!==id):[...e,id];bildir(ctx);};
    govde(el,wBas(a.baslik??"Katmanlar",arc.includes("hepsi")&&h("button",{type:"button",class:"szg",onclick:()=>yaz(hep?[...new Set([...kp,...tum.map(x=>x[0])])]:kp.filter(x=>!tum.some(t=>t[0]===x)))},hep?"Hepsini kapat":"Hepsini aç")),arc.includes("ara")&&kutu,
      h("div",{class:"kts"},l.map(([id,ad])=>{const L=HARITA[m.ayar.harita].cizim?.find(x=>x.id===id),vk=!!KATMAN[id],ay=arc.includes("saydam")||vk&&(arc.includes("lejant")&&L?.siniflar?.length>0||arc.includes("etiket")&&L?.etiketler?.length||arc.includes("popup")),ac=acik.has(id);
        return h("div",{class:"kt1"+(kp.includes(id)?" kap":"")},h("div",{class:"ktb"},h("label",{class:"kl"},h("input",{type:"checkbox",checked:!kp.includes(id),onchange:e=>yaz(e.target.checked?kp.filter(x=>x!==id):[...kp,id])}),h("span",{},ad)),vk&&arc.includes("yakin")&&h("button",{type:"button",class:"wd",title:"Katmana yakınlaş","aria-label":ad+" katmanına yakınlaş",onclick:()=>rt.harita[m.id]?.git(id,KATMAN[id].kayit.map(r=>r.id))},ikon("sigdir",15)),ay&&h("button",{type:"button",class:"wd ktk","aria-expanded":String(ac),title:"Ayrıntılar","aria-label":ad+" ayrıntıları",onclick:()=>{ac?acik.delete(id):acik.add(id);el._guncel();}},ikon("asagi",15))),
          ac&&h("div",{class:"kta"},arc.includes("lejant")&&L?.siniflar?.map(s=>h("div",{class:"lj"},h("img",{src:s.simge,alt:""}),L.siniflar.length===1?ad:s.ad)),arc.includes("saydam")&&h("label",{class:"kts1"},"Görünürlük",h("input",{type:"range",min:0,max:100,value:Math.round((rt.saydam[m.id]?.[id]??1)*100),oninput:e=>{(rt.saydam[m.id]??={})[id]=e.target.value/100;e.target.nextSibling.textContent="%"+e.target.value;rt.harita[m.id]?.tazele();}}),h("small",{},"%"+Math.round((rt.saydam[m.id]?.[id]??1)*100))),
            vk&&arc.includes("etiket")&&L?.etiketler?.length>0&&h("label",{class:"kl"},h("input",{type:"checkbox",checked:!(rt.etkapali[m.id]||[]).includes(id),onchange:()=>degis("etkapali",id)}),"Etiketler"),vk&&arc.includes("popup")&&h("label",{class:"kl"},h("input",{type:"checkbox",checked:!(rt.popkapali[m.id]||[]).includes(id),onchange:()=>degis("popkapali",id)}),"Pop-up")));}),!l.length&&h("p",{class:"yok"},q?"Aramaya uyan katman yok":"Listelenecek katman yok")));
    if(odak)gir.focus();
  });
}
const KATMAN_FORM=[T_HEDEF,{k:"baslik",t:"metin",ad:"Başlık",bosluk:"Katmanlar",v:"Katmanlar"},{k:"araclar",t:"coklu",ad:"Araçlar",v:["yakin","saydam","lejant"],o:[["ara","Arama kutusu"],["hepsi","Hepsini aç ya da kapat"],["yakin","Katmana yakınlaşma"],["saydam","Görünürlük ayarı"],["lejant","Renkleri göster"],["etiket","Etiketleri açma kapama"],["popup","Pop-up açma kapama"]]},{k:"gizle",t:"katmanlar",ad:"Listelenen katmanlar",ters:true}];
function lejantCiz(el,w,ctx){canli(el,()=>{
  const a=w.ayar,m=hedefHarita(ctx,a);if(!m)return el.replaceChildren(bosluk("lejant","Bağlı harita yok"));
  el._gorunur=!!a.gorunen;const id=m.ayar.harita,cz=HARITA[id]?.cizim;if(!cz)return el.replaceChildren(bosluk("lejant",HARITA[id]?.hata||(window.SITE?"Yükleniyor":"QGIS'ten okunuyor")));
  const kp=kapaliAl(ctx,m),sn=a.gorunen&&ctx.rt.sinir[m.id],hesap=a.gorunen||a.adet||a.sec;
  const l=cz.filter(L=>L.siniflar?.length&&!kp.includes(L.id)&&!(a.gizle||[]).includes(L.id)).map(L=>{
    const K=KATMAN[L.id],say=L.siniflar.map(()=>[]);if(hesap&&K?._k){const v=new Set(kayitlar(ctx,L.id).map(r=>r.id));K._k.forEach((r,i)=>{if(!v.has(r.id)||sn&&!kesisir(r.b,sn))return;for(const s of[].concat(L.sinif[i]??[]))say[s]?.push(r.id);});}
    return{L,s:L.siniflar.map((s,i)=>({...s,id:say[i]})).filter(s=>!a.gorunen||!K?._k||s.id.length)};}).filter(x=>x.s.length);
  const oge=(L,s,ad)=>{const ic=[h("img",{src:s.simge,alt:""}),h("span",{},ad),a.adet&&KATMAN[L.id]&&h("small",{},tr(s.id.length))];if(!a.sec||!KATMAN[L.id])return h("div",{class:"lj"},ic);const sc=ctx.rt.sec[L.id]||[];return h("button",{type:"button",class:"lj",title:"Bu gruptaki kayıtları seç","aria-pressed":String(s.id.length>0&&s.id.length===sc.length&&ayniMi(s.id,sc)),onclick:e=>sec(ctx,w,L.id,s.id,cokluMu(e))},ic);};
  govde(el,wBas(a.baslik),h("div",{class:"lju d-"+(a.dizilis||"dikey")},l.map(({L,s})=>L.siniflar.length===1?h("div",{class:"ljg"},oge(L,s[0],L.ad)):h("div",{class:"ljg"},a.katmanAd!==false&&h("h5",{},L.ad),h("div",{class:"ljs"},s.map(x=>oge(L,x,x.ad)))))),!l.length&&h("p",{class:"yok"},a.gorunen?"Bu alanda gösterilecek kayıt yok":"Gösterilecek katman yok"));});}
const LEJANT_FORM=[T_HEDEF,{k:"baslik",t:"metin",ad:"Başlık"},{k:"dizilis",t:"sec",ad:"Diziliş",o:[["dikey","Alt alta"],["yatay","Yan yana"]]},{k:"katmanAd",t:"ac",ad:"Katman adlarını yaz",v:true},{k:"gorunen",t:"ac",ad:"Yalnızca haritada görünen sınıflar"},{k:"adet",t:"ac",ad:"Kayıt sayılarını yaz"},{k:"sec",t:"ac",ad:"Sınıfa basınca kayıtları seç"},{k:"gizle",t:"katmanlar",ad:"Gösterilen katmanlar",ters:true}];
const koordinat=s=>{const m=/^\s*(-?\d{1,2}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)\s*$/.exec(s);if(!m)return null;const e=+m[1].replace(",","."),b=+m[2].replace(",",".");return Math.abs(e)<=90&&Math.abs(b)<=180?[b,e]:null;};
function aramaCiz(el,w,ctx){
  const a=w.ayar,kl=[{kaynak:a.kaynak,araAlan:a.araAlan},...(a.kaynaklar||[])].filter(x=>katmanAl(x.kaynak)),li=h("ul",{class:"onr",role:"listbox",hidden:true,onmousedown:e=>e.preventDefault()});let secN=-1,l=[],kay="";
  const kapa=()=>{li.hidden=true;secN=-1;gir.setAttribute("aria-expanded","false");},m=()=>hedefHarita(ctx,a),ad=x=>x.ad||katmanAl(x.kaynak).ad;
  const temizle=()=>{gir.value="";kapa();sil.hidden=true;delete ctx.rt.suz[w.id];for(const x of kl)ctx.rt.sec[kok1(x.kaynak)]=[];const t=m();if(t)ctx.rt.harita[t.id]?.isaretSil();bildir(ctx);};
  const git=o=>{
    kapa();sil.hidden=false;const t=m(),hr=t&&ctx.rt.harita[t.id];if(o.k){hr?.nokta(o.k);return;}
    gir.value=o.r.ad;const src=kok1(o.s);ctx.rt.aranan=[{s:o.s,r:o.r},...ctx.rt.aranan.filter(x=>x.r!==o.r)].slice(0,5);
    if(a.suz)suzKoy(ctx,w.id,src,{id:{sec:[o.r.id]}});ctx.rt.sec[src]=[o.r.id];ctx.rt.sonSec=src;if(a.yakin!==false)hr?.git(src,[o.r.id]);eylemYap(ctx,w,"secim",{src,id:[o.r.id]});bildir(ctx);
  };
  const ciz=()=>{
    const ham=gir.value.trim(),q=duzYazi(ham);l=[];const s=[],dg=(o,...ic)=>{const i=l.length;l.push(o);return h("li",{role:"option",id:`o${w.id}_${i}`,class:"os","aria-selected":"false",onclick:()=>git(o),onpointermove:()=>sc(i)},ic);};
    if(!q){if(a.son!==false&&ctx.rt.aranan.length){s.push(h("li",{class:"ob"},"Son aranan"),...ctx.rt.aranan.map(x=>dg(x,h("b",{},x.r.ad))));}}
    else{
      const k=a.koordinat&&koordinat(ham);if(k)s.push(dg({k},h("b",{},`${tr(k[1])}, ${tr(k[0])}`),h("small",{},"Bu koordinata git")));
      const n=Math.max(1,Math.min(50,a.sinir||6));
      for(const x of kl){
        if(kay&&x.kaynak!==kay)continue;const al=(x.araAlan?.length?x.araAlan:["ad"]).filter(z=>alanlar(x.kaynak)[z]),b=[];
        for(const r of kayitlar(ctx,x.kaynak,w.id)){let e=null;for(const f of al){const v=duzYazi(degerYaz(r[f]));if(!v)continue;const p=a.tam?(v===q?0:-1):v===q?0:v.startsWith(q)?1:v.includes(q)?2:-1;if(p>=0&&(!e||p<e.p))e={p,f};}if(e)b.push({r,s:x.kaynak,...e});}
        b.sort((p,r)=>p.p-r.p||p.r.ad.localeCompare(r.r.ad,"tr"));if(!b.length)continue;if(kl.length>1&&!kay)s.push(h("li",{class:"ob"},ad(x)));
        s.push(...b.slice(0,n).map(o=>dg(o,h("b",{},o.f==="ad"?vurgula(o.r.ad,q):o.r.ad),o.f!=="ad"&&h("small",{},alanAdi(ctx.app,o.s,o.f)+": ",vurgula(degerYaz(o.r[o.f]),q)))));if(b.length>n)s.push(h("li",{class:"on"},`${tr(b.length-n)} sonuç daha var`));
      }
      if(!s.length)s.push(h("li",{class:"yok"},"Sonuç yok"));
    }
    li.replaceChildren(...s);li.hidden=!s.length;gir.setAttribute("aria-expanded",String(!!s.length));secN=-1;
    const b=el.getBoundingClientRect(),k=el.closest(".sahne")?.getBoundingClientRect();if(k)li.classList.toggle("yuk",b.bottom+li.offsetHeight*(b.height/(el.offsetHeight||1))>k.bottom&&b.top-k.top>k.bottom-b.bottom);
  };
  const sc=i=>{secN=i;li.querySelectorAll(".os").forEach((e,j)=>e.setAttribute("aria-selected",String(i===j)));gir.setAttribute("aria-activedescendant",i>=0?`o${w.id}_${i}`:"");li.querySelectorAll(".os")[i]?.scrollIntoView({block:"nearest"});};
  const yz=a.ipucu||"Yer ara",gir=h("input",{type:"text",role:"combobox",autocomplete:"off",spellcheck:"false","aria-expanded":"false","aria-autocomplete":"list",placeholder:yz,"aria-label":yz,oninput:()=>{sil.hidden=!gir.value;ciz();},onfocus:ciz,onblur:kapa,onkeydown:e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(li.hidden)ciz();if(l.length)sc((secN+(e.key==="ArrowDown"?1:secN<0?0:-1)+l.length)%l.length);}else if(e.key==="Enter"){if(l.length&&!li.hidden)git(l[Math.max(0,secN)]);}else if(e.key==="Escape")li.hidden?temizle():kapa();}});
  const sil=h("button",{type:"button",class:"wd",hidden:true,title:"Aramayı temizle","aria-label":"Aramayı temizle",onmousedown:e=>e.preventDefault(),onclick:temizle},ikon("kapat",15));
  if(!kl.length)gir.placeholder=veriDurum(a.kaynak);
  el.append(h("div",{class:"ark"},ikon("arama",17),a.kaynakSec&&kl.length>1&&h("select",{"aria-label":"Aranacak katman",onchange:e=>{kay=e.target.value;gir.focus();ciz();}},h("option",{value:""},"Hepsi"),kl.map(x=>h("option",{value:x.kaynak},ad(x)))),gir,sil),li);
  let sf=ctx.rt.sifir;el._guncel=()=>{if(sf!==ctx.rt.sifir){sf=ctx.rt.sifir;gir.value="";sil.hidden=true;}};
}
const ARAMA_FORM=[T_KAYNAK,{k:"araAlan",t:"alanlar",ad:"Aranacak alanlar",yok:"Boşsa kaydın adında aranır"},{k:"kaynaklar",t:"kaynaklar",ad:"Başka katmanlarda da ara"},{...T_HEDEF},
{t:"grup",ad:"Davranış",acik:true,ic:[{k:"yakin",t:"ac",ad:"Bulununca yakınlaş",v:true},{k:"suz",t:"ac",ad:"Diğer widget'ları bulunan kayda göre filtrele"},{k:"tam",t:"ac",ad:"Yalnızca birebir eşleşen"},{k:"koordinat",t:"ac",ad:"Koordinat yazılabilsin (39,92 32,85)"},{k:"son",t:"ac",ad:"Son arananları göster",v:true},{k:"sinir",t:"sayi",ad:"Katman başına sonuç",min:1,max:50,v:6}]},
{t:"grup",ad:"Görünüş",ic:[{k:"ipucu",t:"metin",ad:"Kutudaki yazı",bosluk:"Yer ara"},{k:"kaynakSec",t:"ac",ad:"Katman seçme kutusu",iste:a=>a.kaynaklar?.length}]}];
const sokul=kok=>kok?.querySelectorAll?.(".wi").forEach(e=>{e._sil?.();e._sil=null;});

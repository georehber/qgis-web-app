window.SITE=true;let app=null,ctx=null,sahne=null;
function baglantiDurum(){}
function bildirim(m){let k=$("#bld");if(!k)document.body.append(k=h("div",{id:"bld"}));const b=h("div",{class:"bld",role:"status"},m);k.replaceChildren(b);clearTimeout(bildirim.t);bildirim.t=setTimeout(()=>b.remove(),3600);}
const sayfaBul=()=>app.sayfalar.find(s=>"#"+s.id===location.hash)||app.sayfalar[0];
function siteCiz(){
  if(!app)return;
  const W=innerWidth,H=innerHeight,ek=W<app.sinir.telefon?"telefon":W<app.sinir.tablet?"tablet":"pc",o=Math.min(1,W/EKRAN[ek].w),S=sayfaBul();
  const y={app,sayfa:S,ekran:ek,boy:[W/o,H/o],canli:true,rt:siteCiz.rt??=yeniRt(),sayfaAc:id=>{if(id!==S.id)location.hash=id;}};
  const kok=$("#kok");
  if(!sahne||sahne._s!==S.id+ek){y.rt.dinle.clear();y.rt.oynat.clear();sokul(kok);sahne=h("div",{});sahne._s=S.id+ek;sahne._ctx=y;kok.replaceChildren(sahne);}
  ctx=Object.assign(sahne._ctx,y);sayfaCiz(sahne,ctx);sahne.style.transformOrigin="0 0";sahne.style.transform=o<1?`scale(${o})`:"";
  document.title=S===app.sayfalar[0]?app.ad:S.ad+" - "+app.ad;
}
window.yenidenCiz=siteCiz;
async function siteBasla(){
  try{await projeOku();app=await apiJson("uygulama");}catch(e){$("#kok").replaceChildren(h("p",{class:"sht"},"Sayfa açılamadı. Bağlantını denetleyip yeniden dene."));return;}
  siteCiz();let z;addEventListener("resize",()=>{clearTimeout(z);z=setTimeout(siteCiz,80);});addEventListener("hashchange",siteCiz);
}

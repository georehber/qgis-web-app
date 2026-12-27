const dosyaAdi=ad=>(ad||app.ad).replace(/[\\/:*?"<>|\s]+/g," ").trim()||"uygulama";
const dosyaOku=async yol=>geoappOku(await(await api("uygulama?yol="+encodeURIComponent(yol))).arrayBuffer());
async function yazDosya(ad,klasor,uzerine){
  const an=JSON.stringify(app),c=await(await api(`kaydet?ad=${encodeURIComponent(ad)}&klasor=${encodeURIComponent(klasor)}${uzerine?"&uzerine=1":""}`,{method:"POST",body:geoappYaz(app,false)})).json();
  D.yer=c;D.kirli=JSON.stringify(app)!==an;D.son=JSON.stringify(app);if(!D.kirli)kurtarSil();ustCiz();bildirim(`${c.dosya} kaydedildi: ${c.klasor}`);
}
async function kaydet(){
  if(!D.yer)return kayitPencere();if(kaydet.is)return false;kaydet.is=true;
  try{await yazDosya(D.yer.dosya,D.yer.klasor);return true;}
  catch(e){if(e.kod===409||e.kod===404){bildirim("Dosya yerinde değil ya da başka bir uygulamaya ait, yeni yer seç");return kayitPencere();}bildirim("Kaydedilemedi: "+e.message);return false;}
  finally{kaydet.is=false;}
}
const farkliKaydet=()=>kayitPencere(true);
function yerSecici(ilk,degisti){
  const el=h("div",{class:"kls"});let d=null,yeni=false;
  const git=async(y,sus)=>{try{d=await apiJson("klasorler"+(y?"?yol="+encodeURIComponent(y):""));yeni=false;ciz();}catch(e){if(sus)return git("");bildirim("Klasör açılamadı: "+e.message);}};
  const ekle=async ad=>{if(!ad.trim())return;try{d=await(await api(`klasoryeni?yol=${encodeURIComponent(d.yol)}&ad=${encodeURIComponent(ad)}`,{method:"POST",body:""})).json();yeni=false;ciz();}catch(e){bildirim("Klasör açılamadı: "+e.message);}};
  function ciz(){
    const g=h("input",{placeholder:"Klasörün adı","aria-label":"Yeni klasörün adı",onkeydown:e=>{if(e.key==="Enter"){e.preventDefault();ekle(g.value);}}}),ay=d.yol.includes("\\")?"\\":"/";
    el.replaceChildren(h("nav",{"aria-label":"Hızlı yerler"},d.hizli.map(x=>h("button",{type:"button","aria-pressed":String(x.yol===d.yol),title:x.yol,onclick:()=>git(x.yol)},ikon("dosya",16),h("span",{},x.ad)))),
      h("div",{class:"klk"},h("div",{class:"klu"},h("button",{type:"button",class:"b ik1",title:"Üst klasör",disabled:!d.ust,onclick:()=>git(d.ust)},ikon("yukari",16)),h("span",{title:d.yol},d.yol),h("button",{type:"button",class:"b kck1",onclick:()=>{yeni=!yeni;ciz();}},ikon("ekle",14),"Yeni klasör")),
        yeni&&h("div",{class:"kly"},g,h("button",{type:"button",class:"b",onclick:()=>ekle(g.value)},"Oluştur")),
        h("div",{class:"kll"},d.alt.map(x=>h("button",{type:"button",onclick:()=>git(d.yol.replace(/[\\/]$/,"")+ay+x)},ikon("dosya",16),h("span",{},x),ikon("sagok",13))),!d.alt.length&&h("p",{class:"yok"},"İçinde klasör yok, buraya kaydedilebilir."))));
    if(yeni)g.focus();degisti(d.yol);
  }
  git(ilk,true);return{el,yol:()=>d?.yol};
}
function kayitPencere(farkli){
  return new Promise(ok=>{
    let bitti=false,uz=false;const g=h("input",{value:app.ad+(farkli?" kopya":""),maxlength:120,oninput:()=>{uz=false;goster();}}),son=h("p",{class:"ac klson"}),uy=h("p",{class:"uy",role:"alert",hidden:true}),dg=h("button",{class:"b ana1"},"Kaydet");
    const goster=()=>{const y=ys?.yol();uy.hidden=!uz;dg.textContent=uz?"Üzerine yaz":"Kaydet";son.textContent=y?`${y.replace(/[\\/]$/,"")}${y.includes("\\")?"\\":"/"}${dosyaAdi(g.value)}.geoapp`:"";};let ys=null;
    ys=yerSecici(D.yer?.klasor||"",()=>{uz=false;goster();});
    const yaz=async e=>{e.preventDefault();const y=ys.yol(),ad=g.value.trim();if(!y||dg.disabled)return;if(!ad){g.focus();return bildirim("Uygulamaya bir ad yaz");}dg.disabled=true;
      const es=[app.id,app.ad];if(farkli)app.id=yaz.id??=kimlik("a");app.ad=ad;
      try{await yazDosya(dosyaAdi(ad),y,uz);bitti=true;p.kapat();hepsi();ok(true);}
      catch(x){[app.id,app.ad]=es;dg.disabled=false;if(x.kod===409){uz=true;goster();uy.textContent=`Bu klasörde ${x.message} adında başka bir uygulama var. Adı değiştir ya da üzerine yaz.`;}else bildirim("Kaydedilemedi: "+x.message);}};
    const p=pencere(farkli?"Farklı kaydet":"Uygulamayı kaydet",h("form",{class:"frm",onsubmit:yaz},h("label",{},"Adı ne olsun?",g),h("div",{class:"klb"},"Nereye kaydedilsin?"),ys.el,son,uy,farkli&&h("p",{class:"ac"},"Bu kopya ayrı bir uygulama olur, eskisi olduğu gibi kalır."),h("div",{class:"dz"},h("button",{type:"button",class:"b",onclick:()=>p.kapat()},"Vazgeç"),dg)),"orta");
    p.d.addEventListener("close",()=>{if(!bitti)ok(false);});g.focus();g.select();
  });
}
function dosyaAc(){
  const oku=()=>{const g=h("input",{type:"file",accept:".geoapp,.zip",onchange:async()=>{const f=g.files[0];if(!f)return;try{ac(await geoappOku(await f.arrayBuffer()));D.yer=null;bildirim(f.name+" açıldı");}catch(e){bildirim("Dosya açılamadı: "+e.message);}}});g.click();};
  if(!app||!D.kirli)return oku();
  const p=pencere("Kaydedilmemiş değişiklik var",h("div",{class:"frm"},h("p",{},`Başka dosya açılmadan önce "${app.ad}" kaydedilsin mi?`),h("div",{class:"dz"},h("button",{class:"b",onclick:()=>{p.kapat();oku();}},"Kaydetmeden aç"),h("button",{class:"b ana1",onclick:async()=>{p.kapat();if(await kaydet())oku();}},"Kaydet ve aç"))));
}
async function kayitliCiz(kay,kayb){
  const l=await apiJson("uygulamalar").catch(()=>[]);if(app)return;kay.replaceChildren();kayb.hidden=!l.length;
  for(const x of l.slice(0,30)){
    const kap=h("div",{class:"onb"}),git=async()=>{try{ac(await dosyaOku(x.yol));D.yer={dosya:x.dosya,klasor:x.klasor,yol:x.yol};}catch(e){bildirim("Dosya açılamadı: "+e.message);}};
    const k=kartKur(x.ad,"Kaydedildi: "+new Date(x.zaman).toLocaleString("tr-TR",{dateStyle:"medium",timeStyle:"short"}),git,kap,h("button",{class:"b ik1 sld",title:"Sil","aria-label":x.ad+" sil",onclick:()=>uygulamaSil(x,()=>kayitliCiz(kay,kayb))},ikon("sil",17)));k.title=x.yol;kay.append(k);
    dosyaOku(x.yol).then(a=>{veriHazirla(a);kap.replaceChildren(onizle(a,"pc",300,169));}).catch(()=>{});
  }
}
async function uygulamaSil(x,bit){
  const y=await apiJson("yayin?id="+encodeURIComponent(x.id||"")).catch(()=>null),dg=h("button",{class:"b kir",onclick:async()=>{dg.disabled=true;try{await api("sil?yol="+encodeURIComponent(x.yol),{method:"POST",body:""});p.kapat();bildirim(x.ad+" çöp kutusuna taşındı");bit();}catch(e){dg.disabled=false;bildirim(e.kod===404?"Dosya yerinde yok":"Silinemedi: "+e.message);}}},"Sil");
  const p=pencere("Uygulama silinsin mi?",h("div",{class:"frm"},h("p",{},h("b",{},x.ad)," çöp kutusuna taşınır, oradan geri alınabilir."),h("p",{class:"ac klson"},x.yol),y?.acik&&h("p",{class:"uy"},"Bu uygulama yayında. Dosya silinince yayındaki sayfa açık kalır. Sayfayı da kapatmak için önce uygulamayı açıp Yayından kaldır düğmesine bas."),h("div",{class:"dz"},h("button",{class:"b",onclick:()=>p.kapat()},"Vazgeç"),dg)));
}
function kisayollar(){
  const l=[["Kaydet","Ctrl+S"],["Farklı kaydet","Ctrl+Shift+S"],["Dosyadan aç","Ctrl+O"],["Geri al","Ctrl+Z"],["İleri al","Ctrl+Y"],["Kopyala, kes, yapıştır","Ctrl+C, X, V"],["Çoğalt","Ctrl+D"],["Seçili öğeyi sil","Delete"],["Öğeyi kaydır","Ok tuşları"],["On birim kaydır","Shift+ok"],["Alanı yakınlaştır, uzaklaştır","Ctrl+tekerlek"],["Alanı tutup kaydır","Boşluk ya da orta düğme"],["Sayfayı sığdır","Ctrl+0"],["Seçimi bırak","Esc"]];
  pencere("Klavye kısayolları",h("dl",{class:"ksy"},l.map(([a,b])=>[h("dt",{},a),h("dd",{},b)])));
}

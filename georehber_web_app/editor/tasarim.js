const PALETLER=[["Lacivert","#1d4ed8","#ffffff","#14213d"],["Zümrüt","#0f766e","#ffffff","#12312e"],["Kiremit","#b4532a","#fffaf5","#33201a"],["Mor","#6d3bbd","#fbf9ff","#2a1f3d"],["Gece","#6fd3c4","#0e1624","#edf3fb"],["Kömür","#ffb454","#1d1f24","#f4f1ea"],["Parşömen","#8f3324","#fbf4e4","#2b241d"],["Petrol","#ffd166","#0a4d68","#ffffff"]];
const altin=c=>/^#[0-9a-f]{6}$/i.test(c||"");
const renkSec=(ad,v,f,bit)=>h("label",{class:"rks"},h("input",{type:"color",value:altin(v)?v:"#000000",oninput:e=>f(e.target.value),onchange:bit}),h("span",{},ad));
function paletForm(deger,tema,yaz,don){
  const g=k=>deger()[k]||tema[k],uy=v=>{const p={...deger(),...v};if(v.yuzey&&!v.metin&&acikmi(v.yuzey)===acikmi(p.metin||tema.metin))p.metin=yaziRengi(v.yuzey);return p;};
  return h("div",{class:"plf"},h("div",{class:"plt1"},h("button",{type:"button",title:"Temanın renkleri","aria-pressed":String(!deger().ana&&!deger().yuzey),onclick:()=>{yaz({ana:null,yuzey:null,metin:null});don();}},h("i",{style:{background:`linear-gradient(135deg,${tema.yuzey} 50%,${tema.ana} 50%)`}}),"Tema"),PALETLER.map(([ad,a,y,m])=>h("button",{type:"button",title:ad,"aria-pressed":String(deger().ana===a&&deger().yuzey===y),onclick:()=>{yaz({ana:a,yuzey:y,metin:m});don();}},h("i",{style:{background:`linear-gradient(135deg,${y} 50%,${a} 50%)`}}),ad))),
    h("div",{class:"rk3"},renkSec("Vurgu",g("ana"),v=>yaz({ana:v}),don),renkSec("Zemin",g("yuzey"),v=>yaz(uy({yuzey:v})),don),renkSec("Yazı",g("metin"),v=>yaz({metin:v}),don)));
}
const katla=(k,ad,acik,...ic)=>h("details",{class:"grp1",open:D.grupAcik[k]??acik,ontoggle:e=>{D.grupAcik[k]=e.target.open;}},h("summary",{},ad),h("div",{class:"gic"},ic.flat().filter(Boolean)));
const surgu=(ad,v,mn,mx,f,bit,b="px")=>{const o=h("output",{},v+b);return h("label",{class:"srg"},h("span",{},ad,o),h("input",{type:"range",min:mn,max:mx,value:v,oninput:e=>{o.textContent=e.target.value+b;f(+e.target.value);},onchange:bit}));};
const popOrnek=src=>{const k=KATMAN[src].kayit;return k.find(r=>r.id===(D.popSira?.[src]??(D.rt.sec[src]||[])[0]))||k[0];};
function popKutu(kod,r,src,stil,en){
  const ic=popupCiz(kod,r,app,src,stil),e=h("div",{class:"pop dur u-"+ic.dataset.ust},ic),t=h("div",{class:"tsi"},e),g=popGenis(src,stil);popGiydir(e,app,src,stil);temaStil(t,app.tema);popGiydir(e,app,src,stil);e.style.zoom=Math.min(1,en/g);return t;
}
const popGenis=(src,stil)=>({...popupStil(app,src),...stil}).en||290;
function popTasarimlar(src){
  const r=popOrnek(src);if(!r)return h("p",{class:"yok"},veriDurum(src));const kod=popupKod(app,src),bos={ana:null,yuzey:null,metin:null,kose:null,en:null,golge:null,yazi:null,kenar:null,cam:null};
  return h("div",{class:"tsk"},Object.entries(TASARIM).map(([id,t])=>{const k=tasarim(id,src);return h("button",{type:"button",class:"ts1 pt","aria-pressed":String(k===kod),onclick:()=>{app.popup[src]=k;(app.popstil??={})[src]={...t.stil};D.popAcik=null;isle();alanCiz();sagCiz();kodCiz();}},h("div",{class:"pt1"},popKutu(k,r,src,{...bos,...t.stil},118)),h("span",{},t.ad));}));
}
function popBloklar(src,degis){
  const A=alanlar(src),b=kodOku(popupKod(app,src)),yaz=yen=>degis(kodYaz(b),yen);let tas=null;
  const al=(v,f)=>secim(Object.keys(A).map(x=>[x,alanAdi(app,src,x)]),v,f,"Alan"),bc=(v,f)=>secim([["","Olduğu gibi"],["sayi","1.234,5"],["tam","1.235"],["kisa","1,2 bin"],["yuzde","%12,34"]],v,f,"Biçim"),yz=(ad,v,f)=>h("label",{class:"al"},h("span",{},ad),h("input",{value:v,oninput:e=>f(e.target.value)})),et=(ad,e)=>h("label",{class:"al"},h("span",{},ad),e);
  const satirlar=x=>[x.satir.map((s,j)=>h("div",{class:"psr"},h("input",{value:s[0],placeholder:x.tur==="rozet"?"Adsız":"Görünen ad","aria-label":"Görünen ad",oninput:e=>{s[0]=e.target.value;yaz();}}),al(s[1],v=>{s[1]=v;s[0]=x.tur==="rozet"?"":alanAdi(app,src,v);s[2]=tip(src,v)==="sayi"?"sayi":"";yaz(true);}),tip(src,s[1])==="sayi"?bc(s[2],v=>{s[2]=v;yaz();}):h("span",{}),h("button",{type:"button",class:"b ik1",title:"Satırı sil",onclick:()=>{x.satir.splice(j,1);yaz(true);}},ikon("kapat",14)))),h("button",{type:"button",class:"b tamb",onclick:()=>{const y=Object.keys(A).find(q=>q!=="ad"&&!x.satir.some(s=>s[1]===q))||"ad";x.satir.push([x.tur==="rozet"?"":alanAdi(app,src,y),y,tip(src,y)==="sayi"?"sayi":""]);yaz(true);}},ikon("ekle",14),"Satır ekle")];
  const say=x=>h("div",{class:"kls2"},sayilar(src).map(a=>h("label",{class:"kl"},h("input",{type:"checkbox",checked:x.alanlar.split(",").includes(a),onchange:e=>{const l=x.alanlar.split(",").filter(Boolean);x.alanlar=(e.target.checked?[...l,a]:l.filter(y=>y!==a)).join(",");yaz();}}),alanAdi(app,src,a))));
  const FORM={ust:x=>[yz("Başlık",x.baslik,v=>{x.baslik=v;yaz();}),yz("Alt yazı",x.alt,v=>{x.alt=v;yaz();}),et("Görünüş",secim(Object.entries(USTSTIL),x.stil,v=>{x.stil=v;yaz();}))],gorsel:x=>[yz("Görsel adresi ya da {alan}",x.adres,v=>{x.adres=v;yaz();})],kapak:x=>[yz("Görsel adresi ya da {alan}",x.adres,v=>{x.adres=v;yaz();}),yz("Başlık",x.baslik,v=>{x.baslik=v;yaz();}),yz("Alt yazı",x.alt,v=>{x.alt=v;yaz();}),h("p",{class:"ac"},"Görsel yoksa ana renkte bir kapak çizilir.")],
    dugme:x=>[yz("Yazı",x.yazi,v=>{x.yazi=v;yaz();}),yz("Adres ya da {alan}",x.adres,v=>{x.adres=v;yaz();})],sayi:x=>[et("Alan",al(x.alan,v=>{x.alan=v;x.alt=alanAdi(app,src,v);yaz(true);})),et("Biçim",bc(x.bicim,v=>{x.bicim=v;yaz();})),yz("Alt yazı",x.alt,v=>{x.alt=v;yaz();})],halka:x=>[et("Alan",secim(sayilar(src).map(a=>[a,alanAdi(app,src,a)]),x.alan,v=>{x.alan=v;x.alt=alanAdi(app,src,v);yaz(true);})),yz("Alt yazı",x.alt,v=>{x.alt=v;yaz();})],
    metin:x=>[et("Yazı",h("textarea",{rows:4,value:x.metin,oninput:e=>{x.metin=e.target.value;yaz();}}))],kod:x=>[h("pre",{class:"hm"},x.ham),h("p",{class:"ac"},"Aşağıdaki kod bölümünden değiştirilir.")],
    eylem:x=>[x.satir.map((s,j)=>h("div",{class:"psr"},h("input",{value:s[0],"aria-label":"Düğme yazısı",oninput:e=>{s[0]=e.target.value;yaz();}}),secim(Object.entries(EYLEMTUR),s[1],v=>{s[1]=v;s[0]=v==="tel"?"Ara":EYLEMTUR[v];s[2]=v==="yol"?YOLADRES:v==="tel"?"tel:":"";yaz(true);},"Tür"),s[1]==="yol"?h("span",{}):h("input",{value:s[2],placeholder:s[1]==="tel"?"tel:{alan}":"https:// ya da {alan}","aria-label":"Adres",oninput:e=>{s[2]=e.target.value;yaz();}}),h("button",{type:"button",class:"b ik1",title:"Düğmeyi sil",onclick:()=>{x.satir.splice(j,1);yaz(true);}},ikon("kapat",14)))),x.satir.length<3&&h("button",{type:"button",class:"b tamb",onclick:()=>{x.satir.push(["Web sitesi","web",""]);yaz(true);}},ikon("ekle",14),"Düğme ekle")]};
  return[h("div",{class:"blk"},b.map((x,i)=>{const ac=D.popAcik===i;return h("div",{class:"bl1"+(ac?" ack":""),ondragover:e=>{if(tas!=null)e.preventDefault();},ondrop:e=>{e.preventDefault();if(tas==null||tas===i)return;b.splice(i,0,...b.splice(tas,1));D.popAcik=null;yaz(true);}},
      h("header",{},h("span",{class:"ttk",draggable:"true",title:"Sürükle",ondragstart:e=>{tas=i;e.dataTransfer.setData("text",i);}},ikon("tut",15)),h("button",{type:"button",class:"bla","aria-expanded":String(ac),onclick:()=>{D.popAcik=ac?null:i;sagCiz();}},x.tur==="kod"?"Özel kod":BLOK[x.tur].ad),sirDug(b,i,()=>{D.popAcik=null;yaz(true);}),h("button",{type:"button",class:"b ik1",title:"Sil",onclick:()=>{b.splice(i,1);D.popAcik=null;yaz(true);}},ikon("sil",15))),
      ac&&h("div",{class:"blf"},(FORM[x.tur]||(x.satir?satirlar:say))(x)));})),
    h("button",{type:"button",class:"b tamb",onclick:e=>menuAc(e,Object.entries(BLOK).map(([a,v])=>[v.ad,()=>{const y={tur:a,...v.yeni(src)};b.push(y);D.popAcik=b.length-1;yaz(true);}]))},ikon("ekle",15),"Bölüm ekle")];
}
function popForm(src,katSec){
  const r=popOrnek(src);if(!r)return[katSec,h("p",{class:"yok"},veriDurum(src))];
  const k=KATMAN[src].kayit,kap=h("div",{class:"ponz"}),onz=()=>kap.replaceChildren(popKutu(popupKod(app,src),popOrnek(src),src,null,248));onz();
  const stil=()=>popupStil(app,src),st=v=>{const y={...stil(),...v};for(const q in y)if(y[q]==null||y[q]==="")delete y[q];(app.popstil??={})[src]=y;onz();alanCiz();},bit=()=>{isle();sagCiz();};
  const kk=kodKutu(popupKod(app,src),"html",v=>{app.popup[src]=v;onz();alanCiz();isle();},"Pop-up kodu"),s=stil();
  const degis=(kod,yen)=>{app.popup[src]=kod;kk._yaz(kod);onz();alanCiz();clearTimeout(popForm.t);if(yen){isle();sagCiz();kodCiz();}else popForm.t=setTimeout(isle,500);};
  return[katSec,h("div",{class:"pons"},kap,h("div",{class:"pogz"},h("button",{type:"button",class:"b ik1",title:"Önceki kayıt",onclick:()=>gez(-1)},ikon("ok",15)),secim(sirala(k,"ad").slice(0,500).map(x=>[x.id,x.ad]),r.id,v=>{(D.popSira??={})[src]=+v;onz();},"Örnek kayıt"),h("button",{type:"button",class:"b ik1",title:"Sonraki kayıt",onclick:()=>gez(1)},ikon("sagok",15)))),
    katla("pt","Hazır tasarımlar",true,popTasarimlar(src)),
    katla("pr","Renk ve biçim",false,paletForm(stil,app.tema,st,bit),surgu("Köşe",s.kose??12,0,32,v=>st({kose:v}),bit),surgu("Genişlik",s.en||290,200,380,v=>st({en:v}),bit),
      h("label",{class:"al"},h("span",{},"Yazı tipi"),secim(YAZITIPI,s.yazi||"",v=>{st({yazi:v});bit();})),h("div",{class:"iki"},h("label",{},"Gölge",secim([["yok","Yok"],["az","Az"],["orta","Orta"],["cok","Çok"]],s.golge||"orta",v=>{st({golge:v});bit();})),h("label",{},"Kenar",secim([["","İnce çizgi"],["yok","Yok"],["cift","Çift çizgi"],["sol","Solda şerit"]],s.kenar||"",v=>{st({kenar:v});bit();}))),h("label",{class:"kl"},h("input",{type:"checkbox",checked:!!s.cam,onchange:e=>{st({cam:e.target.checked||null});bit();}}),"Buzlu cam zemin")),
    katla("pb","İçindekiler",false,popBloklar(src,degis)),
    katla("pk","Kod",false,h("p",{class:"ac"},"HTML yazılabilir. Alanlar süslü ayraçla: ",Object.keys(alanlar(src)).map(x=>[h("code",{},`{${x}}`)," "])),h("div",{class:"pkd"},kk),h("button",{type:"button",class:"b tamb",onclick:()=>{D.kod=true;D.kodSek="popup";hepsi();}},ikon("ozel",16),"Geniş alanda aç"))];
  function gez(d){const l=sirala(k,"ad"),i=l.findIndex(x=>x.id===popOrnek(src).id);(D.popSira??={})[src]=l[(i+d+l.length)%l.length].id;onz();kap.nextElementSibling.querySelector("select").value=popOrnek(src).id;}
}
const TURTASARIM={
gosterge:[["Sade",{bicim:"sade",boyut:"orta",hiza:"sol"}],["Büyük rakam",{bicim:"sade",boyut:"buyuk",hiza:"sol"}],["Ortalı",{bicim:"sade",boyut:"buyuk",hiza:"orta"}],["Simgeli",{bicim:"simge",boyut:"orta",hiza:"sol"}],["İlerleme",{bicim:"cubuk",boyut:"orta",hiza:"sol"}],["Kadran",{bicim:"halka",boyut:"orta",hiza:"sol"}]],
liste:[["Çizgili",{bicim:"satir",sutun:1,numara:false}],["Sıra numaralı",{bicim:"satir",sutun:1,numara:true}],["Kartlar",{bicim:"kart",sutun:1,numara:false}],["İki sütun",{bicim:"kart",sutun:2,numara:false}]],
kart:[["Üst üste",{duzen:"dikey",hiza:"sol"}],["Ortalı",{duzen:"dikey",hiza:"orta"}],["Yan yana",{duzen:"yatay",hiza:"sol"}]],
menu:[["Alt çizgi",{bicim:"cizgi",yon:"yatay"}],["Dolgulu",{bicim:"hap",yon:"yatay"}],["Yalnız renk",{bicim:"sade",yon:"yatay"}]],
dugme:[["Dolu",{bicim:"dolu"}],["Çerçeveli",{bicim:"cerceve"}],["Açık renk",{bicim:"yumusak"}],["Yalnız yazı",{bicim:"yazi"}]],
lejant:[["Alt alta",{dizilis:"dikey"}],["Yan yana",{dizilis:"yatay"}]],
sekme:[["Alt çizgi",{bicim:"cizgi",yer:"ust"}],["Dolgulu",{bicim:"hap",yer:"ust"}],["Kutu",{bicim:"kutu",yer:"ust"}],["Solda",{bicim:"hap",yer:"yan"}]],
metin:[["Büyük başlık",{boyut:44,kalin:true}],["Başlık",{boyut:28,kalin:true}],["Paragraf",{boyut:17,kalin:false}],["Küçük not",{boyut:13,kalin:false}]]
};
function turGaleri(w,r){
  const l=TURTASARIM[w.tur];if(!l)return null;const E=EKRAN[D.ekran],c={app,sayfa:sayfa(),ekran:D.ekran,boy:[E.w,E.h],canli:false,kucuk:true,rt:yeniRt(),sayfaAc(){},kodHata(){}},G=w.tur==="metin"||w.tur==="menu"?Math.min(r.w,300):Math.min(r.w,250),B0=Math.min(r.h,w.tur==="metin"?90:170);
  return h("div",{class:"tsk"},l.map(([ad,ay])=>{const B=ay.bicim==="halka"?150:B0,o=Math.min(118/G,74/B,1);const ic=h("div",{class:"wi"}),v={...w,ayar:{...w.ayar,...ay},eylem:[]},kt=h("section",{class:"wk t-"+w.tur},ic),k=h("div",{class:"sahne dsn1"},kt);temaStil(k,app.tema);kutuStil(kt,v,{x:0,y:0,w:G,h:B},{dw:G,dh:B},app);k.style.cssText+=`;width:${G}px;height:${B}px;transform:scale(${o})`;try{W[w.tur].ciz(ic,v,c);}catch(e){console.error(e);}
    return h("button",{type:"button",class:"ts1","aria-pressed":String(Object.entries(ay).every(([q,x])=>(w.ayar[q]??TURTASARIM[w.tur][0][1][q])===x)),onclick:()=>{Object.assign(w.ayar,ay);isle();alanCiz();sagCiz();}},h("div",{class:"dsn",style:{height:Math.max(44,B*o+16)+"px"},inert:true},h("div",{style:{width:G*o+"px",height:B*o+"px"}},k)),h("span",{},ad));}));
}
function desenGaleri(w,r){
  const as=sahne?._dug?.[w.id],G=Math.min(r.w,250),B=Math.min(r.h,140),o=Math.min(118/G,66/B,1),har=["harita","karsilastir"].includes(w.tur);
  return h("div",{class:"tsk"},[["",{ad:"Temadaki gibi"}],...Object.entries(DESEN)].map(([id,d])=>{const g={uzer:w.gor.uzer,...(id?{desen:id}:{})};if(id&&w.tur==="metin"&&d.gor.zemin!=="yok")g.bosluk=14;
    const kt=as&&!har?as.cloneNode(true):h("section",{class:"wk"},h("div",{class:"wi",html:har?kucukHarita(w.ayar.harita):""})),k=h("div",{class:"sahne dsn1"},kt);kt.removeAttribute("data-w");temaStil(k,app.tema);kutuStil(kt,{...w,gor:g},{x:0,y:0,w:G,h:B},{dw:G,dh:B},app);k.style.cssText+=`;width:${G}px;height:${B}px;transform:scale(${o})`;
    return h("button",{type:"button",class:"ts1","aria-pressed":String((w.gor.desen||"")===id),onclick:()=>{const u=w.gor.uzer;for(const q in w.gor)delete w.gor[q];if(u)w.gor.uzer=u;if(id)w.gor.desen=id;if(g.bosluk)w.gor.bosluk=g.bosluk;isle();alanCiz();sagCiz();}},h("div",{class:"dsn",inert:true},h("div",{style:{width:G*o+"px",height:B*o+"px"}},k)),h("span",{},d.ad));}));
}
function sagTasarim(w,r){
  const src=w.tur==="harita"&&w.ayar.popup!==false&&popSrc(w)||w.tur==="bilgi"&&w.ayar.icerik==="popup"&&kok1(w.ayar.kaynak)||null,pop=src&&D.tasSek!=="cerceve",l=w.tur==="harita"?vektorler(w.ayar.harita):[];
  const bas=src&&h("div",{class:"grp tam"},[["pop","Pop-up"],["cerceve","Çerçeve"]].map(([k,a])=>h("button",{type:"button","aria-pressed":String((k==="pop")===!!pop),onclick:()=>{D.tasSek=k;sagCiz();}},a)));
  if(pop)return[bas,...popForm(src,l.length>1&&h("label",{class:"al"},h("span",{},"Katman"),secim(l.map(x=>[x,KATMAN[x].ad]),src,x=>{D.popKat=x;D.popAcik=null;sagCiz();kodCiz();})))];
  const g=w.gor,don=()=>{isle();sagCiz();},pal=()=>gorAl(g,app.tema).palet||{},yaz=v=>{const p={...pal(),...v};for(const q in p)if(p[q]==null)delete p[q];if(v.ana===null)delete g.palet;else g.palet=p;if(g.palet?.yuzey&&YALIN.includes(w.tur)&&w.tur!=="harita")gorAl(g,app.tema).zemin??(g.zemin="yuzey");alanCiz();},tg=turGaleri(w,r),de=!["dugme","ayrac"].includes(w.tur);
  return[bas,tg&&katla("tt","Düzen",true,tg),de&&katla("td","Görünüm",true,desenGaleri(w,r)),de&&katla("tr","Renkler",false,paletForm(pal,app.tema,yaz,don),h("label",{class:"al"},h("span",{},"Yazı tipi"),secim(YAZITIPI,g.yazi||"",v=>{if(v)g.yazi=v;else delete g.yazi;alanCiz();don();}))),katla("tc","Çerçeve ayrıntıları",!de,cerceveForm(w)),katla("tu","Üzerine gelince",false,uzerForm(w))];
}

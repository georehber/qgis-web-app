const YAZITIPI=[["","Temanın yazı tipi"],["Segoe UI","Segoe UI"],["Georgia","Georgia"],["Verdana","Verdana"],["Trebuchet MS","Trebuchet MS"],["Consolas","Consolas"]];
function zenginYazi(s){
  const ic=t=>esc2(t).replace(/\[([^\]\n]+)\]\(([^)\s"'<>]+)\)/g,(t,y,u)=>`<a href="${/^s:/.test(u)?"#"+u:adresDuz(u)}">${y}</a>`).replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\s][^*\n]*?)\*(?![*\w])/g,"$1<em>$2</em>");
  const out=[];let ls=null,p=[];const kp=()=>{if(p.length){out.push("<p>"+p.join("<br>")+"</p>");p=[];}},kl=()=>{if(ls){out.push(`<${ls.t}>${ls.o.map(x=>"<li>"+x+"</li>").join("")}</${ls.t}>`);ls=null;}};
  for(const r of String(s||"").split(/\r?\n/)){
    let m;if((m=/^(#{1,3})\s+(.+)$/.exec(r))){kp();kl();out.push(`<h${m[1].length+1}>${ic(m[2])}</h${m[1].length+1}>`);}
    else if((m=/^\s*(?:([-•])|\d+[.)])\s+(.+)$/.exec(r))){kp();const t=m[1]?"ul":"ol";if(ls&&ls.t!==t)kl();ls??={t,o:[]};ls.o.push(ic(m[2]));}
    else{kl();if(r.trim())p.push(ic(r));else if(p.length)kp();else out.push('<p class="bosl"></p>');}
  }
  kp();kl();return out.join("");
}
function metinCiz(el,w,ctx){canli(el,()=>{
  const a=w.ayar,o=el.closest(".wk")?._r?.yazi||(ctx.ekran==="telefon"&&a.boyut>26?.7:1),v=metinDoldur(ctx,w,zenginYazi(a.metin),esc),m=v.eksik&&a.bosYazi?zenginYazi(a.bosYazi):v.m;
  const im=m+JSON.stringify([o,a.boyut,a.kalin,a.hiza,a.dikey,a.yazi,a.satir]);if(im===el._im&&el.firstChild)return;el._im=im;
  el.replaceChildren(tikla(h("div",{class:"mt d-"+(a.dikey||"ust"),onclick:e=>{const u=e.target.closest("a")?.getAttribute("href");if(u?.startsWith("#s:")){e.preventDefault();const s=ctx.app.sayfalar.find(x=>x.id===u.slice(3));if(s)ctx.sayfaAc?.(s.id);else bildirim("Bağlantının gittiği sayfa yok");}},style:{fontSize:(a.boyut||16)*o+"px",fontWeight:a.kalin?700:null,textAlign:a.hiza,lineHeight:a.satir||null,fontFamily:a.yazi?`"${a.yazi}",system-ui,sans-serif`:null}},h("div",{html:temiz(m)})),w,ctx));});}
const METIN_FORM=[{k:"metin",t:"zengin",ad:"Metin"},{k:"kaynak",t:"kaynak",ad:"Metindeki verinin katmanı"},{t:"tikKisa"},{t:"uzer"},{t:"cerceve",ad:"Çerçeve"},
{t:"grup",ad:"Yazı",acik:true,ic:[{k:"boyut",t:"sayi",ad:"Yazı boyutu",min:8,max:120},{k:"kalin",t:"ac",ad:"Hepsi kalın"},{k:"hiza",t:"turler",ad:"Yatay hizalama",o:[["left","Sola"],["center","Ortaya"],["right","Sağa"]]},{k:"dikey",t:"turler",ad:"Dikey hizalama",o:[["ust","Üste"],["orta","Ortaya"],["alt","Alta"]]},{k:"yazi",t:"sec",ad:"Yazı tipi",o:YAZITIPI},{k:"satir",t:"sayi",ad:"Satır aralığı",min:1,max:3,adim:.05,bosluk:"1,45"},{k:"bosYazi",t:"metin",ad:"Kayıt seçilmemişken yazı",iste:a=>/\{\w+(\|\w+)?\}/.test(a.metin||"")&&a.kaynak}]}];
function buyukResim(src,ad){const d=h("dialog",{class:"gbu","aria-label":ad||"Görsel",onclick:()=>d.close(),onclose:()=>d.remove()},h("img",{src,alt:ad||""}),h("button",{type:"button",class:"gbk","aria-label":"Kapat"},ikon("kapat",20)));document.body.append(d);d.showModal();}
function gorselCiz(el,w,ctx){canli(el,()=>{
  const a=w.ayar,tr1=a.nereden||"dosya",r=tr1==="alan"&&a.kaynak?seciliKayit(ctx,a.kaynak)||(a.ilk?kayitlar(ctx,a.kaynak,w.id)[0]:null):null,src=tr1==="dosya"?a.resim:guvenliResim(tr1==="adres"?a.adres:r?.[a.resimAlan]);
  const bos=()=>bosluk("gorsel",tr1==="dosya"?"Görsel seçilmedi":tr1==="adres"?"Görsel adresi yazılmadı":r?"Bu kayıtta görsel yok":"Kayıt seçilince görseli burada açılır");
  const im=JSON.stringify([src?.slice(0,200),src?.length,a,r?.id]);if(el._im===im&&el.firstChild)return;el._im=im;if(!src)return el.replaceChildren(bos());
  const tik=(w.eylem||[]).some(e=>e.olay==="tik"),ad=a.aciklama||r?.ad||"",yz=a.altYazi&&metinDoldur(ctx,w,a.altYazi).m,g=h("img",{class:"gr",src,alt:ad,title:a.ipucu||null,referrerpolicy:"no-referrer",style:{objectFit:a.sigdir||"cover",objectPosition:a.konum||null},onerror:()=>el.replaceChildren(bosluk("gorsel","Görsel açılamadı"))});
  const ic=tik||a.buyut?h("button",{type:"button",class:"grb","aria-label":ad||"Görseli aç",onclick:()=>{if(tik){eylemYap(ctx,w,"tik",r&&{src:kok1(a.kaynak),id:[r.id]});bildir(ctx);}else buyukResim(src,ad);}},g):g;
  el.replaceChildren(h("figure",{class:"grf"+(a.sekil==="daire"?" dai":"")},ic,yz&&h("figcaption",{},yz)));});}
const GORSEL_FORM=[{k:"nereden",t:"turler",ad:"Görsel nereden",o:[["dosya","Dosya"],["adres","Adres"],["alan","Katman alanı"]]},{k:"resim",t:"resim",ad:"Dosya",iste:a=>(a.nereden||"dosya")==="dosya"},{k:"adres",t:"metin",ad:"Görsel adresi",bosluk:"https://",iste:a=>a.nereden==="adres"},{...T_KAYNAK,iste:a=>a.nereden==="alan"},{k:"resimAlan",t:"alan",ad:"Adresin yazılı olduğu alan",bos:"Seç",iste:a=>a.nereden==="alan"&&a.kaynak},{k:"ilk",t:"ac",ad:"Seçim yokken ilk kaydı göster",iste:a=>a.nereden==="alan"},
{t:"grup",ad:"Görünüş",acik:true,ic:[{k:"sigdir",t:"sec",ad:"Yerleşim",o:[["cover","Alanı doldur"],["contain","Tamamı görünsün"]]},{k:"konum",t:"sec",ad:"Kırpılınca görünen yer",o:[["","Orta"],["top","Üst"],["bottom","Alt"],["left","Sol"],["right","Sağ"]],iste:a=>a.sigdir!=="contain"},{k:"sekil",t:"sec",ad:"Şekil",o:[["","Dikdörtgen"],["daire","Daire"]]},{k:"altYazi",t:"metin",ad:"Alt yazı"}]},
{t:"tikKisa"},{t:"uzer"},{t:"grup",ad:"Davranış",ic:[{k:"buyut",t:"ac",ad:"Basınca büyük aç"},{k:"ipucu",t:"metin",ad:"Üzerine gelince yazı"},{k:"aciklama",t:"metin",ad:"Ekran okuyucu için açıklama"}]}];
function dugmeCiz(el,w,ctx){canli(el,()=>{
  const a=w.ayar,v=metinDoldur(ctx,w,a.yazi??"Düğme").m,yl=a.ikonYer==="yalniz"&&a.simge,im=JSON.stringify([v,a]);if(el._im===im&&el.firstChild)return;el._im=im;
  el.replaceChildren(h("button",{type:"button",class:`dg b-${a.bicim||"dolu"}${a.ikonYer==="sag"?" ters":""}`,title:a.ipucu||(yl?v:null),"aria-label":yl?v:null,style:{...(a.renk?{"--dr":a.renk,"--dy":acikmi(a.renk)?"#10151d":"#fff"}:{}),fontSize:a.boyut?a.boyut+"px":null},onclick:()=>{eylemYap(ctx,w,"tik");bildir(ctx);}},a.simge&&ikon(a.simge,(a.boyut||14)+4),!yl&&h("span",{},v)));});}
const DUGME_FORM=[{k:"yazi",t:"metin",ad:"Yazı"},{t:"tikKisa"},{t:"uzer"},{k:"bicim",t:"turler",ad:"Biçim",o:[["dolu","Dolu"],["cerceve","Çerçeveli"],["yumusak","Açık renk"],["yazi","Yalnız yazı"]]},{k:"simge",t:"ikon",ad:"Simge"},{k:"ikonYer",t:"sec",ad:"Simgenin yeri",o:[["sol","Yazının solunda"],["sag","Yazının sağında"],["yalniz","Yalnızca simge"]],iste:a=>a.simge},{k:"renk",t:"renk",ad:"Renk"},{k:"boyut",t:"sayi",ad:"Yazı boyutu",min:10,max:40,bosluk:"14"},{k:"ipucu",t:"metin",ad:"Üzerine gelince yazı"},{k:"kaynak",t:"kaynak",ad:"Yazıdaki verinin katmanı"}];
function menuCiz(el,w,ctx){
  const a=w.ayar,yon=a.yon||"yatay",sf=ctx.app.sayfalar.filter(s=>!s.gizli),git=(s,k)=>h("button",{type:"button",class:s.id===ctx.sayfa.id?"sec":"","aria-current":s.id===ctx.sayfa.id?"page":null,onclick:()=>{k?.();ctx.sayfaAc?.(s.id);}},a.ikonlar?.[s.id]&&ikon(a.ikonlar[s.id],17),h("span",{},s.ad));
  const oge=k=>[...sf.map(s=>git(s,k)),...(a.baglantilar||[]).filter(b=>b.ad&&/^(https?:|mailto:|tel:)/i.test(b.adres||"")).map(b=>h("a",{href:b.adres,target:/^http/i.test(b.adres)?"_blank":null,rel:"noopener noreferrer"},h("span",{},b.ad),ikon("disari",13)))];
  const ad=(a.adGoster||a.resim)&&h("div",{class:"mna"},a.resim&&h("img",{src:a.resim,alt:a.adGoster?"":ctx.app.ad}),a.adGoster&&h("b",{},a.adYazi||ctx.app.ad)),lis=h("div",{class:"mnl"},oge()),hb=h("button",{type:"button",class:"mnh","aria-label":"Menüyü aç",onclick:()=>{const m=acilir(hb,h("nav",{class:"mnd"},oge(()=>m.remove())));}},ikon("menu",20));
  const n=h("nav",{class:`mn y-${yon} b-${a.bicim||"cizgi"} h-${a.hiza||"sol"}`,"aria-label":"Sayfalar",style:{"--mb":(a.aralik??4)+"px",fontSize:a.boyut?a.boyut+"px":null}},ad,lis,hb);el.append(n);
  const bak=()=>{if(yon==="dikey")return;if(yon==="simge"){n.classList.add("dar");return;}n.classList.remove("dar");const top1=[...lis.children].reduce((t,x)=>t+x.offsetWidth,0)+Math.max(0,lis.children.length-1)*(a.aralik??4);if(top1>lis.clientWidth+1||n.scrollWidth>n.clientWidth+1)n.classList.add("dar");};
  const g=new ResizeObserver(bak);g.observe(el);bak();el._sil=()=>g.disconnect();
}
const MENU_FORM=[{k:"yon",t:"turler",ad:"Tür",o:[["yatay","Yatay"],["dikey","Dikey"],["simge","Açılır"]]},{k:"bicim",t:"turler",ad:"Açık sayfanın görünüşü",o:[["cizgi","Alt çizgi"],["hap","Dolgulu"],["sade","Yalnız renk"]],iste:a=>a.yon!=="simge"},{k:"hiza",t:"turler",ad:"Hizalama",o:[["sol","Sola"],["orta","Ortaya"],["sag","Sağa"]]},{t:"not",ad:"Sayfa sekmesindeki sayfalar sırayla gelir. Yatay menü sığmayınca açılır menüye döner."},
{t:"grup",ad:"Ad ve logo",ic:[{k:"adGoster",t:"ac",ad:"Uygulama adını göster"},{k:"adYazi",t:"metin",ad:"Farklı ad",iste:a=>a.adGoster},{k:"resim",t:"resim",ad:"Logo"}]},{t:"grup",ad:"Simgeler ve bağlantılar",ic:[{k:"ikonlar",t:"sayfaIkon",ad:"Sayfa simgeleri"},{k:"baglantilar",t:"baglantilar",ad:"Ek bağlantılar"}]},{t:"grup",ad:"Ölçü",ic:[{k:"aralik",t:"sayi",ad:"Sayfa adları arası boşluk",min:0,max:60,v:4},{k:"boyut",t:"sayi",ad:"Yazı boyutu",min:10,max:32,bosluk:"14"}]}];
const CUBUKTA=["katman","lejant","arama","suzgec","gosterge","grafik","tablo","liste","bilgi","metin","zaman","yerimi","yakinimda","rota","puanla","paylas","yazdir","koordinat","gomme","ozel"],SABITBOY=["tablo","liste","grafik","gomme","ozel"];
function cubukCiz(el,w,ctx){
  const a=w.ayar,l=cubukOge(w),kap=h("div",{class:"cbk"}),ds={},pn={},rt=ctx.rt,acik=()=>(ctx.canli?rt:rt.duz||{}).acikPanel?.[w.id]||[],kok=el.closest(".sahne");
  const yer=()=>{
    if(!kok)return;const m=kok.getBoundingClientRect(),b=el.getBoundingClientRect(),o=m.width/(kok.offsetWidth||1),yat=a.yon==="yatay"||a.yon!=="dikey"&&el.offsetWidth>el.offsetHeight,dar=m.width/o<600,sag=(b.left+b.right)/2<(m.left+m.right)/2,ust=(b.top+b.bottom)/2>(m.top+m.bottom)/2,s=kap.style,px=n=>n+"px";
    const L=(b.left-m.left)/o,T=(b.top-m.top)/o,R=(m.right-b.right)/o,B=(m.bottom-b.bottom)/o,uh=kok._uh||0,ah=kok._ah||0,H=m.height/o;Object.assign(s,{left:"",right:"",top:"",bottom:"",width:"",maxHeight:"",height:""});kap.classList.toggle("dar",dar);kap.classList.toggle("sab",a.yer==="sabit"&&!dar);
    if(dar){s.left=px(-L+8);s.right=px(-R+8);s.width="auto";if(T-uh>B-ah){s.bottom=`calc(100% + 8px)`;s.maxHeight=px(Math.max(160,Math.min(H*.6,T-uh-16)));}else{s.top=`calc(100% + 8px)`;s.maxHeight=px(Math.max(160,Math.min(H*.6,B-ah-16)));}return;}
    if(a.yer==="sabit"){s[sag?"left":"right"]=`calc(100% + ${yat?0:8}px)`;if(yat)s[sag?"left":"right"]=px(sag?-L:-R);s.top=px(yat&&!ust?b.height/o+8:-T+uh+8);s.height=px(yat?(ust?T-uh-16:B-ah-16):H-uh-ah-16);return;}
    if(yat){s[sag?"left":"right"]="0";s[ust?"bottom":"top"]="calc(100% + 8px)";s.maxHeight=px((ust?T-uh:B-ah)-16);}else{s[sag?"left":"right"]="calc(100% + 8px)";s[ust?"bottom":"top"]="0";s.maxHeight=px((ust?H-B-uh:H-T-ah)-8);}
  };
  const sok=id=>{const p=pn[id];if(!p)return;p.ic._sil?.();p.e.remove();delete pn[id];};
  const kur=()=>{
    const ac=acik().filter(id=>l.some(x=>x._o.id===id));for(const id in pn)if(!ac.includes(id))sok(id);l.forEach(x=>ds[x._o.id].setAttribute("aria-pressed",String(ac.includes(x._o.id))));
    kap.hidden=!ac.length;kok?.classList.toggle("panelacik",!!kok.querySelector(".cbk:not([hidden])"));if(!ac.length)return;yer();
    for(const id of ac)if(!pn[id]){
      const x=l.find(y=>y._o.id===id),o=x._o,ic=h("div",{class:"cbi t-"+x.tur}),p=h("section",{class:"cbp"+(SABITBOY.includes(x.tur)?" tam":""),"aria-label":x.ad,style:{"--pg":(o.w||(x.tur==="tablo"?460:340))+"px","--py":(o.h||(SABITBOY.includes(x.tur)?380:0))+"px"}},h("header",{},h("b",{},x.ad),h("button",{type:"button",class:"wd",title:"Kapat","aria-label":x.ad+" panelini kapat",onclick:()=>degis(id)},ikon("kapat",16))),ic);
      if(o.h)p.classList.add("tam");kap.append(p);W[x.tur].ciz(ic,x,ctx);pn[id]={e:p,ic,w:x};
    }
  };
  const degis=id=>{const v=acik(),var_=v.includes(id);rt.acikPanel[w.id]=var_?v.filter(x=>x!==id):a.coklu?[...v,id]:[id];kur();if(!var_)oy();};
  const oy=()=>{if(Object.values(pn).some(p=>p.w.ayar.gorunur))el._guncel();};
  const cz=h("div",{class:`cbr h-${a.hiza||"orta"}${a.etiketli?" etk":""}${a.yon?" y-"+a.yon:""}`,role:"toolbar","aria-label":w.ad},l.map(x=>ds[x._o.id]=h("button",{type:"button",title:x.ad,"aria-label":x.ad,"aria-pressed":"false",onclick:()=>degis(x._o.id)},ikon(x._o.ikon||x.tur,20),a.etiketli&&h("span",{},x.ad))));
  if(!l.length)cz.append(h("span",{class:"cbo"},ikon("ekle",18)));
  el.append(cz,kap);kap.hidden=true;rt.cubuk[w.id]=id=>l.some(x=>x._o.id===id)&&degis(id);el._gorunur=()=>Object.values(pn).some(p=>p.w.ayar.gorunur||p.ic._gorunur);
  el._guncel=()=>Object.values(pn).forEach(p=>p.ic._guncel?.());el._sil=()=>Object.keys(pn).forEach(sok);
  if(ctx.canli)rt.acikPanel[w.id]??=l.filter(x=>x._o.acik).slice(0,a.coklu?9:1).map(x=>x._o.id);{if(acik().length)requestAnimationFrame(()=>el.isConnected&&kur());}
}
const CUBUK_FORM=[{k:"ogeler",t:"ogeler",ad:"Çubuktaki widget'lar"},{k:"yer",t:"turler",ad:"Panelin yeri",o:[["yuzen","Çubuğun yanında"],["sabit","Kenar boyunca"]]},{k:"coklu",t:"ac",ad:"Aynı anda birden çok panel açılsın"},{k:"etiketli",t:"ac",ad:"Simgelerin altına ad yaz"},{k:"yon",t:"sec",ad:"Diziliş",o:[["","Kutuya göre"],["dikey","Alt alta"],["yatay","Yan yana"]]},{k:"hiza",t:"sec",ad:"Simgelerin yeri",o:[["orta","Ortada"],["bas","Başta"],["son","Sonda"]]},{...T_HEDEF,ad:"Yeni eklenenlerin bağlı haritası"}];

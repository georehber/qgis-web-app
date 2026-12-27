const benimKat=()=>Object.keys(KATMAN).filter(k=>KATMAN[k]!==ORNEK.kat[k]),benimHar=()=>Object.keys(HARITA).filter(k=>!ornekMi(k));
const GEZI_METIN={baslik:"Sitenin başlığı",giris:"Ziyaretçinin ilk okuyacağı iki cümle buraya gelir. Sitede ne bulacağını ve nereden başlayacağını söyle.",tur:"Neye göre gezmek istersin?",turler:[["Birinci konu","Konunun kısa anlatımı buraya yazılır.","bina"],["İkinci konu","Konunun kısa anlatımı buraya yazılır.","yildiz"],["Üçüncü konu","Konunun kısa anlatımı buraya yazılır.","agac"]],galeri:"Öne çıkan yerler",galeriAlt:"Bir karta basınca aşağıdaki harita o yere gider.",haritaBas:"Hepsi tek haritada",haritaAlt:"Listeden seç, haritada gör.",soz:"Akılda kalmasını istediğin cümleyi buraya yaz.",sozAlt:"",gomme:"",gommeBas:"Nerede kaç kayıt var",sorular:[["Birinci soru","Yanıtı buraya yazılır."],["İkinci soru","Yanıtı buraya yazılır."],["Üçüncü soru","Yanıtı buraya yazılır."]],rotaAlt:"Listeden seçilen kayıt haritada açılır.",altlikBas:"Aynı yer, iki görünüm",planBas:"Gezini planla",planAlt:"Yola çıkmadan önce bakılacaklar.",sayac:"Geziye kalan süre",tarih:"",kartlar:[["Hava durumu","Gideceğin günün tahminine bak.","damla",""],["Yol durumu","Kapalı ve çalışma olan yolları öğren.","araba",""],["Paylaş","Listeyi birlikte gezeceklerine gönder.","kisiler",""]],kaynaklar:[["Veri","Verinin nereden alındığı buraya yazılır."],["Fotoğraflar","Fotoğraf sahipleri buraya yazılır."]],bulBas:"Zamanına uygun olanı bul",bulAlt:"Seçimine uyanlar listede ve haritada kalır.",kartBas:"Yola çıkmadan önce",alt:"{uygulama}, {yil}"};
function geziSitesi(a,m,ek){
  const T={...GEZI_METIN,...ek},SE="Georgia",CZ=tur=>benimKat().find(k=>KATMAN[k].geo===tur),kn=m?vektorler(m):[],src=kn.find(k=>KATMAN[k].geo==="Nokta")||CZ("Nokta")||anaKatman(m)||benimKat()[0]||null,hz=CZ("Çizgi")||src,iki=hz!==src,harOf=k=>benimHar().find(x=>vektorler(x).length===1&&vektorler(x)[0]===k)||benimHar().find(x=>vektorler(x).includes(k))||m||null;
  Object.assign(a.tema,{ana:"#b4471f",zemin:"#fbf8f2",yuzey:"#ffffff",metin:"#1f2a27",cizgi:"#e6dfd1",su:"#dfe9ea",kose:16});
  const A=yeniSayfa("Ana sayfa"),H=yeniSayfa("Harita"),R=yeniSayfa("Rotalar"),P=yeniSayfa("Planla");if(!iki)R.ad="Liste";a.sayfalar=[A,H,R,P];
  const g=src&&gorselAlan(src),mt=src?metinler(src).filter(k=>k!=="ad"&&k!==g):[],kat=T.kat||mt[0],ozet=T.ozet||mt[1]||mt[0],yer=T.yer||mt[1]||mt[0],hs=sayilar(hz),hm=metinler(hz).filter(k=>k!=="ad"),yk={efekt:"yuksel"},bas=(s,y,b,alt,x=100,w=1080,yan="orta")=>{koy(s,"metin",{metin:b,boyut:36,kalin:true,yazi:SE},[x,y-6,w,60,yan],{ad:"Bölüm başlığı"});return alt&&koy(s,"metin",{metin:alt,boyut:17},[x,y+54,w,34,yan],{ad:"Bölüm açıklaması",gor:{renk:"#5b6762"}});},git=(s,o)=>[{olay:"tik",yap:o?"git":"sayfa",hedef:o||s.id}];
  bolgeEkle(a,"ust");Object.assign(a.ust,{oge:{},gor:{zemin:"yuzey",cizgi:true}});a.ust.duzen={pc:{h:72,yer:{}}};
  koy(a.ust,"metin",{metin:"{uygulama}",boyut:23,kalin:true,yazi:SE,dikey:"orta"},[32,8,360,56],{ad:"Site adı",gor:{renk:"#17352f"},eylem:git(A)});
  koy(a.ust,"menu",{hiza:"sag",bicim:"hap",boyut:15,aralik:6,ikonlar:{[A.id]:"ev",[H.id]:"harita",[R.id]:iki?"rota":"liste",[P.id]:"takvim"}},[560,8,520,56,"sag"]);
  koy(a.ust,"dugme",{yazi:"Haritayı aç",simge:"konum",bicim:"dolu",boyut:15},[1100,15,150,42,"sag"],{eylem:git(H),gor:{kose:21}});
  bolgeEkle(a,"alt");Object.assign(a.alt,{oge:{},sabit:false,gor:{zemin:"#17352f",renk:"#e9f1ed",cizgi:false}});a.alt.duzen={pc:{h:132,yer:{}}};
  koy(a.alt,"metin",{metin:T.alt,boyut:15,dikey:"orta"},[32,20,640,92],{ad:"Alt yazı"});koy(a.alt,"paylas",{kanallar:["kopyala","whatsapp","x"]},[1010,42,240,48,"sag"],{gor:{zemin:"yok",kenar:false,golge:"",palet:{ana:"#f3b38c",yuzey:"#234a42",metin:"#e9f1ed"}}});
  a.ust.duzen.telefon={h:56,yer:{}};const uo=Object.values(a.ust.oge);a.ust.duzen.telefon.yer={[uo[0].id]:{x:14,y:4,w:290,h:48,ax:"sol",ay:"ust",yazi:.8},[uo[1].id]:{x:328,y:4,w:52,h:48,ax:"sag",ay:"ust"}};const ao=Object.values(a.alt.oge);a.alt.duzen.telefon={h:150,yer:{[ao[0].id]:{x:16,y:12,w:358,h:80,ax:"doldur",ay:"ust"},[ao[1].id]:{x:10,y:94,w:240,h:44,ax:"sol",ay:"ust"}}};
  H.altYok=true;
  const fo=T.fotolar||[];
  if(fo.length||g)koy(A,"slayt",{...(fo.length?{nereden:"liste",resimler:fo}:{nereden:"alan",kaynak:src,resimAlan:g}),sure:6,oklar:false},[0,0,1280,600,"doldur"],{ad:"Kapak",gor:{kose:0,golge:"",kenar:false}});
  else koy(A,"metin",{metin:"",boyut:20},[0,0,1280,600,"doldur"],{ad:"Kapak",gor:{desen:"kontur",kose:0,golge:"",palet:{ana:"#f3b38c",yuzey:"#1d5a4d",metin:"#ffffff"}}});
  koy(A,"metin",{metin:`# ${T.baslik}\n${T.giris}`,boyut:23,yazi:SE,dikey:"orta"},[100,96,590,290,"orta"],{ad:"Karşılama",gor:{zemin:"yuzey",cam:true,kose:22,bosluk:30,kenar:false,golge:"cok",palet:{ana:"#f3b38c",yuzey:"#12261f",metin:"#ffffff",cizgi:"#3a534b"}}});
  koy(A,"dugme",{yazi:"Haritada gez",simge:"harita",bicim:"dolu",boyut:16},[100,404,190,52,"orta"],{eylem:git(H),gor:{kose:26,golge:"orta",uzer:yk}});
  koy(A,"dugme",{yazi:iki?"Rotalara bak":"Listeye bak",simge:iki?"rota":"liste",bicim:"dolu",renk:"#ffffff",boyut:16},[304,404,190,52,"orta"],{eylem:git(R),gor:{kose:26,golge:"orta",uzer:yk}});
  const S=[[src,"ad","adet","kayıt"],[src,yer,"farkli",""],[hz,"ad","adet",""],hs[0]?[hz,hs[0],"toplam",""]:[src,kat,"farkli",""]];
  S.forEach(([k,al,is],i)=>koy(A,"gosterge",{kaynak:k,alan:al,islem:is,boyut:"buyuk",hiza:"orta",etiket:T.sayilar?.[i]},[100+i*274,624,258,124,"orta"],{gor:{desen:"kart",uzer:yk}}));
  if(!ek&&kat){const m=new Map();for(const r of KATMAN[src].kayit||[])if(r[kat]!=null)m.set(r[kat],(m.get(r[kat])||0)+1);const l=[...m].sort((x,y)=>y[1]-x[1]).slice(0,3);if(l.length===3)T.turler=l.map(([v,n],i)=>[String(v),n+" kayıt",["bina","yildiz","agac"][i],null,v]);}
  const sur=k=>k[4]!=null&&kat?[{olay:"tik",yap:"filtre",hedef:null,alan:kat,deger:k[4]}]:[];const kartlar=[];
  bas(A,796,T.tur);T.turler.forEach((k,i)=>kartlar.push(koy(A,"kart",{baslik:k[0],metin:k[1],dugme:"Haritada gör",...(k[3]?{resim:k[3]}:{simge:k[2],simgeBoy:34}),boyut:21},[100+i*366,868,348,k[3]||T.turler[0][3]?312:214,"orta"],{eylem:[...sur(k),...git(H)],gor:{desen:"kart",uzer:yk}})));
  let y=T.turler[0][3]?1240:1142;const hr=koy(A,"harita",{harita:harOf(src),altlik:"liberty",tekerlek:false,ipucu:true,arac:"sag-ust"},[0,y+802,1280,600,"doldur"],{ad:"Harita",gor:{kose:0,kenar:false}}),yk1=[{olay:"secim",yap:"yakinlas",hedef:hr.id}];
  bas(A,y,T.galeri,T.galeriAlt);if(g&&!ek?.galeriHepsi)(a.veri[src]??={gizli:[],adlar:{},gorunum:[]}).gorunum.push({id:"gfoto",ad:"Fotoğraflı yerler",alan:g,op:"içerir",deger:"/",sirala:g,adet:6});koy(A,"liste",{kaynak:g?src+"/gfoto":src,bicim:"galeri",sutun:3,alt:ozet?`{${ozet}}`:"",...(g?{resimAlan:g,gorselli:true}:{}),sirala:"ad"},[92,y+104,1096,580,"orta"],{ad:"Galeri",eylem:[...yk1,{olay:"secim",yap:"git",hedef:hr.id}],gor:{desen:"bos"}});
  bas(A,y+706,T.haritaBas,T.haritaAlt);y+=802;
  koy(A,"arama",{kaynak:src,hedef:hr.id},[32,y+24,340,50],{gor:{golge:"cok",kose:25}});
  koy(A,"liste",{kaynak:src,alt:kat?`{${kat}}`:"",sirala:"ad",gorunur:true,hedef:hr.id,baslik:"Haritada görünenler",...(g?{resimAlan:g}:{})},[32,y+88,340,480],{eylem:yk1,gor:{desen:"cam",kose:18}});
  y+=600;koy(A,"metin",{metin:T.soz,boyut:34,italik:true,yazi:SE,hiza:"center",dikey:"orta"},[0,y,1280,240,"doldur"],{ad:"Alıntı",gor:{desen:"kontur",kose:0,golge:"",bosluk:40,palet:{ana:"#f3b38c",yuzey:"#1d5a4d",metin:"#ffffff"}}});
  y+=300;bas(A,y,T.gommeBas,"",100,640);koy(A,...(T.gomme?["gomme",{adres:T.gomme}]:["grafik",{kaynak:src,cizim:"cubuk",kategori:"grup",grup:yer,islem:"adet",adet:14,baslik:T.gommeAlt}]),[100,y+72,640,480,"orta"],{eylem:T.gomme?[]:[...yk1,{olay:"secim",yap:"git",hedef:hr.id}],gor:{desen:"kart"}});bas(A,y,"Sık sorulanlar","",780,400);
  const soru=l=>l.map(([b,c])=>({...cubukYeni("metin",null),ad:b,ayar:{metin:c,boyut:16,kaynak:null}}));
  koy(A,"bolum",{ogeler:soru(T.sorular)},[780,y+72,400,480,"orta"],{gor:{desen:"kart"}});A.duzen.pc.h=y+612;
  H.duzen.pc.h=648;const hh=koy(H,"harita",{harita:m||null,altlik:"liberty",ipucu:true,araclar:["yakin","ilk","olc","altlik","konum","tam"],arac:"sag-alt"},[0,0,1280,648,"doldur","doldur"],{ad:"Büyük harita"}),yh={olay:"secim",yap:"yakinlas",hedef:hh.id};
  const sk=koy(H,"sekme",{hedef:hh.id,esit:true,bicim:"hap",ogeler:["liste","suzgec","rota","yakinimda"].map(t=>cubukYeni(t,src,hh.id))},[20,20,380,608,"sol","doldur"],{gor:{desen:"kart"}}),[l1,sz,ro,yn]=sk.ayar.ogeler;
  Object.assign(l1,{ad:"Yerler",eylem:[yh]});Object.assign(l1.ayar,{arama:true,ipucu:"Yer ara",alt:ozet?`{${ozet}}`:"",sirala:"ad",...(g?{resimAlan:g}:{})});sz.ayar.etiket="Yerleri filtrele";sz.ayar.buSayfa=true;kartlar.forEach(k=>k.eylem.forEach(e=>{if(e.yap==="filtre")e.hedef=sk.id+"_"+sz.id;}));sz.ayar.kosul=[...new Set([kat,yer,T.durum].filter(Boolean))].slice(0,3).map(alan=>({alan}));ro.ad="Yol tarifi";yn.ad="Yakınımda";Object.assign(yn.ayar,{yaricap:10000,enb:60000});
  const cbk=koy(H,"cubuk",{hedef:hh.id,kaynak:src,icerik:["katman","lejant","yerimi","yazdir","paylas"]},[1208,20,52,250,"sag"],{gor:{desen:"kart"}});for(const o of cbk.ayar.ogeler||[])if(o.tur==="yerimi")Object.assign(o.ayar,{baslik:"Hazır görünümler",...(T.yerimleri?{yerler:T.yerimleri}:{})});koy(H,"koordinat",{hedef:hh.id},[420,594,330,34,"sol","alt"],{gor:{desen:"cam",kose:10}});
  const ku=(s,b,c)=>koy(s,"metin",{metin:`# ${b}\n${c}`,boyut:21,dikey:"orta",hiza:"center"},[0,0,1280,220,"doldur"],{ad:"Sayfa başlığı",gor:{desen:"kontur",kose:0,golge:"",bosluk:30,palet:{ana:"#f3b38c",yuzey:"#1d5a4d",metin:"#ffffff"}}});
  ku(R,T.rotaBas||R.ad,T.rotaAlt);const rh=koy(R,"harita",{harita:harOf(hz),altlik:"liberty",tekerlek:false,ipucu:true,popup:false},[500,260,680,560,"orta"],{gor:{desen:"kart"}}),ry=()=>[{olay:"secim",yap:"yakinlas",hedef:rh.id}];
  koy(R,"liste",{kaynak:hz,bicim:"kart",...(T.rotaSatir?{alt:T.rotaSatir}:{alt:hm[0]?`{${hm[0]}}`:"",...(hs[0]?{sagAlan:hs[0]}:{})}),arama:true,siralaSec:true},[100,260,384,560,"orta"],{eylem:[...ry(),{olay:"secim",yap:"git",hedef:rh.id}],gor:{desen:"kart"}});
  koy(R,"bilgi",{kaynak:hz,tumu:true,icerik:"popup"},[100,844,384,360,"orta"],{gor:{desen:"kart"}});koy(R,"grafik",{kaynak:hz,alan:hs[0],cizim:"cubuk",adet:10,baslik:T.grafik1},[500,844,430,360,"orta"],{eylem:ry(),gor:{desen:"kart"}});koy(R,"grafik",{kaynak:hz,cizim:"halka",kategori:"grup",renkTur:"katman",grup:T.grup||hm.at(-1),islem:"adet",baslik:T.grafik2,adet:6},[946,844,234,360,"orta"],{gor:{desen:"kart"}});
  koy(R,"tablo",{kaynak:hz,alanlar:T.sutunlar||[],araclar:["ara","csv"]},[100,1228,1080,330,"orta"],{eylem:ry(),gor:{desen:"kart"}});
  bas(R,1620,T.altlikBas,"Ortadaki çizgiyi sağa sola sürükle.");koy(R,"karsilastir",{harita:harOf(src),harita2:harOf(src),altlik:"liberty",altlik2:"dark",ad1:"Gündüz",ad2:"Gece",popup:false},[100,1720,1080,520,"orta"],{gor:{desen:"kart"}});R.duzen.pc.h=2300;
  ku(P,T.planBas,T.planAlt);koy(P,"sayac",{baslik:T.sayac,tarih:T.tarih,saniye:true,yillik:!!T.yillik},[330,176,620,136,"orta"],{gor:{desen:"kart"}});
  bas(P,352,T.bulBas,T.bulAlt);const ph=koy(P,"harita",{harita:harOf(hz),altlik:"liberty",tekerlek:false,ipucu:true,popup:false},[772,460,408,500,"orta"],{gor:{desen:"kart"}}),py=()=>[{olay:"secim",yap:"yakinlas",hedef:ph.id},{olay:"secim",yap:"git",hedef:ph.id}];
  koy(P,"suzgec",{kaynak:hz,etiket:"Seçimin",buSayfa:true,kosul:T.bulKosul||[...new Set([hs[1]||hs[0],T.grup||hm.at(-1)].filter(Boolean))].map(alan=>({alan}))},[100,460,310,500,"orta"],{eylem:[{olay:"suzum",yap:"yakinlas",hedef:ph.id}],gor:{desen:"kart"}});
  koy(P,"liste",{kaynak:hz,bicim:"satir",alt:T.rotaSatir||(hm[0]?`{${hm[0]}}`:""),sirala:hs[1]||hs[0]||"ad",bos:"Bu seçime uyan kayıt yok. Aralığı genişlet."},[426,460,330,500,"orta"],{eylem:py(),gor:{desen:"kart"}});
  bas(P,1010,T.kartBas);T.kartlar.forEach((k,i)=>koy(P,"kart",{baslik:k[0],metin:k[1],simge:k[2],dugme:k[3]?"Aç":"",boyut:20},[100+i*366,1082,348,200,"orta"],{eylem:k[3]?[{olay:"tik",yap:"baglanti",adres:k[3]}]:[],gor:{desen:["dolu","ton","kart"][i%3],uzer:yk}}));
  bas(P,1330,T.ipucuBas||"İpuçları","",100,530);koy(P,"bolum",{ogeler:soru(T.ipuclari||T.sorular)},[100,1402,530,340,"orta"],{gor:{desen:"kart"}});
  bas(P,1330,T.kaynakBas||"Kaynaklar","",650,530);koy(P,"bolum",{ogeler:soru(T.kaynaklar)},[650,1402,530,340,"orta"],{gor:{desen:"kart"}});P.duzen.pc.h=1790;
  const ks=Object.values(A.oge).find(w=>w.ad==="Karşılama").id,tel=(s,yk2)=>{let y=0,cift=0;const yer={},sr=Object.entries(s.duzen.pc.yer).sort((x,z)=>x[1].y-z[1].y||x[1].x-z[1].x),bb=e=>e&&s.oge[e[0]].ad==="Bölüm başlığı";sr.forEach((e,i)=>{if(bb(e)&&bb(sr[i+1])&&sr[i+1][1].y===e[1].y&&sr[i+3])[sr[i+1],sr[i+2]]=[sr[i+2],sr[i+1]];});for(const[id,r]of sr){const w=s.oge[id],b=yk2(w,r);if(!b)continue;if(w.tur==="gosterge"){if(cift%2===0)y+=12;yer[id]={x:16+(cift%2)*185,y,w:173,h:b,ax:cift%2?"sag":"sol",ay:"ust"};if(cift++%2)y+=b;continue;}const dolu=r.ax==="doldur";y+=dolu||!y?0:w.ad==="Bölüm başlığı"?28:w.ad==="Bölüm açıklaması"?-6:12;yer[id]={x:dolu?0:16,y,w:dolu?390:358,h:b,ax:"doldur",ay:"ust"};y+=b;}s.duzen.telefon={h:y+24,yer};},B={slayt:440,gosterge:96,kart:176,harita:400,arama:48,gomme:380,bolum:300,liste:460,bilgi:420,grafik:420,karsilastir:380,sayac:130,suzgec:400};
  tel(A,w=>w.tur==="metin"?w.ad==="Karşılama"?0:w.ad==="Alıntı"?240:w.ad==="Kapak"?440:w.ad==="Bölüm açıklaması"&&w.ayar.metin.length>42?66:46:w.tur==="kart"&&w.ayar.resim?256:w.tur==="dugme"||w.tur==="arama"||w.ayar.gorunur?0:w.ad==="Galeri"?T.galeriTel||800:w.tur==="grafik"?560:w.tur==="bolum"?400:B[w.tur]);tel(R,w=>w.tur==="metin"?w.ad==="Sayfa başlığı"?200:w.ad==="Bölüm açıklaması"&&w.ayar.metin.length>42?66:46:w.tur==="liste"?420:B[w.tur]);tel(P,w=>w.tur==="metin"?w.ad==="Sayfa başlığı"?200:w.ad==="Bölüm açıklaması"&&w.ayar.metin.length>42?66:46:w.tur==="liste"?300:w.tur==="harita"?340:B[w.tur]);
  const tb=(s,ek={})=>{const o=820/1280,yer={};for(const[id,r]of Object.entries(s.duzen.pc.yer))yer[id]={...r,x:Math.round(r.x*o),w:Math.round(r.w*o),...(r.ax==="doldur"?{x:0,w:820}:{}),...(s.oge[id].ad==="Bölüm başlığı"&&r.w<700?{yazi:.68}:{}),...ek[id]};s.duzen.tablet={h:s.duzen.pc.h,yer};},db=Object.values(A.oge).filter(w=>w.tur==="dugme");
  tb(A,{[ks]:{w:500},[db[0].id]:{w:176},[db[1].id]:{x:252,w:176}});tb(R);tb(P);{const y=P.duzen.tablet.yer,b=t=>Object.values(P.oge).find(w=>w.tur===t).id;for(const r of Object.values(y))if(r.y>=985)r.y+=312;Object.assign(y[b("suzgec")],{x:64,w:340,h:420});Object.assign(y[b("liste")],{x:416,w:340,h:420});Object.assign(y[b("harita")],{x:64,y:892,w:692,h:380});P.duzen.tablet.h+=312;}const hw=Object.values(H.oge);tb(H,{[hh.id]:{h:1028},[sk.id]:{x:16,y:16,w:350,h:996},[hw[2].id]:{x:752,w:52},[hw[3].id]:{x:380,y:974,w:310}});H.duzen.tablet.h=1028;tb(a.ust,{[uo[0].id]:{x:24,w:330},[uo[1].id]:{x:500,w:140},[uo[2].id]:{x:652,w:150}});
  Object.assign(A.duzen.telefon.yer,{[ks]:{x:16,y:20,w:358,h:236,ax:"doldur",ay:"ust",yazi:.74},[db[0].id]:{x:16,y:270,w:173,h:48,ax:"sol",ay:"ust"},[db[1].id]:{x:201,y:270,w:173,h:48,ax:"sag",ay:"ust"}});
  H.duzen.telefon={h:704,yer:{[hh.id]:{x:0,y:0,w:390,h:334,ax:"doldur",ay:"ust"},[hw[2].id]:{x:10,y:10,w:236,h:46,ax:"sol",ay:"ust"},[sk.id]:{x:8,y:334,w:374,h:362,ax:"doldur",ay:"doldur"}}};
  if(src){a.popup[src]=T.popup||tasarim("gezi",src);a.popstil={[src]:{...TASARIM.gezi.stil}};}if(iki){a.popup[hz]=T.popup2||tasarim("rozetli",hz);(a.popstil??={})[hz]={...TASARIM.rozetli.stil};}
}
const sayiKutu=(src,l)=>{
  if(!src||sayilar(src).length)return l;const k=KATMAN[src].kayit||[],say=x=>new Set(k.map(r=>r[x])).size,m=pmetin(src).filter(x=>say(x)>1&&say(x)<k.length);
  const o=[["ad","adet",l[0][2]],...m.map(x=>[x,"farkli"]),...benimKat().filter(x=>x!==src).map(x=>["ad","adet",{kaynak:x,etiket:KATMAN[x].ad}])];return o.slice(0,l.length);
};
const SABLON=[
{id:"site",ad:"Gezi sitesi",tur:"Site",not:"Hatay Gezi Rehberi, haritası, rotaları ve fotoğraflarıyla dolu gelir. Yazıları değiştir, widget'ları kendi katmanlarına bağla.",kur:(a,m)=>{if(!ORNEK.app){a.ad||="Gezi sitesi";return geziSitesi(a,m);}const{id,ad}=a;Object.assign(a,kopya(ORNEK.app),{id,ad:ad||ORNEK.app.ad,ornek:true});}},
{id:"site2",ad:"Kendi verinle site",tur:"Site",not:"Gezi sitesinin düzeni, açık QGIS projesindeki katmanlarla kurulur. Yazılar boş gelir. Çizgi katmanı varsa Rotalar, yoksa Liste sayfası açılır.",kur:(a,m)=>geziSitesi(a,m)},
{id:"harita",ad:"Harita odaklı",tur:"Harita",not:"Harita bütün ekranı kaplar. Arama, lejant ve widget çubuğu üstünde durur.",kur(a,m){
  const s=yeniSayfa("Harita");a.sayfalar=[s];const src=anaKatman(m);
  const hr=koy(s,"harita",{harita:m||null},[0,0,1280,720,"doldur","doldur"]);
  const b=koy(s,"metin",{metin:a.ad,boyut:20,kalin:true,dikey:"orta"},[16,16,340,56],{gor:{zemin:"yuzey"}});
  const ar=koy(s,"arama",{kaynak:src,hedef:hr.id},[16,84,340,44]);
  koy(s,"lejant",{hedef:hr.id},[16,504,230,200,"sol","alt"]);
  const c=koy(s,"cubuk",{hedef:hr.id,icerik:["katman","suzgec","grafik","tablo"],kaynak:src},[1212,16,52,200,"sag"]);
  s.duzen.telefon={h:760,yer:{[hr.id]:{x:0,y:0,w:390,h:680,ax:"doldur",ay:"doldur"},[b.id]:{x:12,y:12,w:366,h:48,ax:"doldur",ay:"ust"},[ar.id]:{x:12,y:68,w:366,h:44,ax:"doldur",ay:"ust"},[c.id]:{x:12,y:692,w:366,h:56,ax:"doldur",ay:"alt"}}};
}},
{id:"panel",ad:"Gösterge paneli",tur:"Veri",not:"Üst bölüm, sayılar, harita, grafik ve tablo tek ekranda. Birinde seçilen kayıt diğerlerinde de seçilir.",kur(a,m){
  const s=yeniSayfa("Panel",656);a.sayfalar=[s];bolgeEkle(a,"ust");s.duzen.pc.h=656;const src=anaKatman(m)||benimKat()[0]||null,n=sayilar(src);
  sayiKutu(src,[[n[0],n[0]?"toplam":"adet",{kisalt:true}],["ad","adet",{}],[n[1]||n[0],n[1]?"enb":"ortalama",{}],[n[2]||n[0],"ortanca",{}]]).forEach((g,i)=>koy(s,"gosterge",{kaynak:src,alan:g[0]||"ad",islem:g[0]?g[1]:"adet",...g[2]},[16+i*315,16,303,96,"oran","oran"]));
  const hr=koy(s,"harita",{harita:m||null},[16,124,776,316,"oran","oran"]);
  koy(s,"grafik",{kaynak:src,alan:n[0],adet:16},[804,124,460,516,"oran","oran"],{eylem:[{olay:"secim",yap:"yakinlas",hedef:hr.id}]});
  koy(s,"tablo",{kaynak:src,alanlar:[]},[16,452,776,188,"oran","oran"],{eylem:[{olay:"secim",yap:"yakinlas",hedef:hr.id}]});
}},
{id:"gece",ad:"Gece panosu",tur:"Veri",not:"Koyu zeminli izleme ekranı. Sayılar solda, harita ortada, sıralama ve dağılım sağda. Büyük ekranda bütün alanı doldurur.",kur(a,m){
  Object.assign(a.tema,{ana:"#4fd1c5",zemin:"#0a101d",yuzey:"#121b2c",metin:"#e8eef7",cizgi:"#22304a",su:"#0d1526",kose:14});const s=yeniSayfa("Pano");a.sayfalar=[s];const src=anaKatman(m)||benimKat()[0]||null,n=sayilar(src),O=["oran","oran"];
  koy(s,"metin",{metin:a.ad,boyut:25,kalin:true,dikey:"orta"},[20,12,760,52,...O]);koy(s,"arama",{kaynak:src},[934,16,326,44,...O]);
  sayiKutu(src,[[n[0],"toplam",{kisalt:true,bicim:"simge"}],[null,"adet",{}],[n[0],"enb",{kisalt:true}],[n[1]||n[0],"ortalama",{kisalt:true}]]).forEach((g,i)=>koy(s,"gosterge",{kaynak:src,alan:g[0]||"ad",islem:g[0]?g[1]:"adet",...g[2]},[20,76+i*159,250,147,...O],i?{}:{gor:{desen:"gecis",palet:{ana:"#d8fffa",yuzey:"#0f766e",metin:"#ffffff"}}}));
  const hr=koy(s,"harita",{harita:m||null},[282,76,640,410,...O]),ey={eylem:[{olay:"secim",yap:"yakinlas",hedef:hr.id}]};
  koy(s,"grafik",{kaynak:src,alan:n[0],cizim:"sutun",adet:12},[282,498,640,202,...O],ey);
  koy(s,"grafik",{kaynak:src,alan:n[0],cizim:"halka",adet:6},[934,76,326,292,...O],ey);
  koy(s,"liste",{kaynak:src,sirala:n[0]||"ad",numara:true,...(n[0]?{alt:"",sagAlan:n[0],sagCubuk:true,kisalt:true}:{})},[934,380,326,320,...O],ey);
  if(src){a.popup[src]=tasarim("gece",src);a.popstil={[src]:{...TASARIM.gece.stil}};}
}},
{id:"cam",ad:"Cam paneller",tur:"Harita",not:"Harita bütün ekranda, başlık, sayılar ve liste buzlu cam panellerde üstünde yüzer.",kur(a,m){
  Object.assign(a.tema,{ana:"#3b4fd8",zemin:"#e6eaf6",yuzey:"#ffffff",metin:"#161c38",cizgi:"#d3d9ec",su:"#dfe5f5",kose:20});const s=yeniSayfa("Harita");a.sayfalar=[s];const src=anaKatman(m)||benimKat()[0]||null,n=sayilar(src),cam={gor:{desen:"cam"}};
  const hr=koy(s,"harita",{harita:m||null,arac:"sol-alt"},[0,0,1280,720,"doldur","doldur"]),ey={olay:"secim",yap:"yakinlas",hedef:hr.id};
  const b=koy(s,"metin",{metin:a.ad,boyut:22,kalin:true,dikey:"orta"},[20,20,340,62],{gor:{desen:"cam",bosluk:6}}),ar=koy(s,"arama",{kaynak:src,hedef:hr.id},[20,94,340,46],cam);
  const g=sayiKutu(src,[[n[0],"toplam"],[null,"adet"],[n[1]||n[0],"enb"]]).map((g,i)=>koy(s,"gosterge",{kaynak:src,alan:g[0]||"ad",islem:g[0]?g[1]:"adet",...g[2],kisalt:true},[88+i*264,600,252,100,"sol","alt"],cam));
  const sk=koy(s,"sekme",{hedef:hr.id,esit:true,bicim:"hap",ogeler:["liste","grafik","lejant"].map(t=>cubukYeni(t,src,hr.id))},[920,20,340,680,"sag","doldur"],cam);
  sk.ayar.ogeler.forEach(o=>{if(o.tur!=="lejant")o.eylem=[{...ey}];if(o.tur==="liste"&&n[0])Object.assign(o.ayar,{alt:"",sagAlan:n[0],kisalt:true});});
  if(src){a.popup[src]=tasarim("cam",src);a.popstil={[src]:{...TASARIM.cam.stil}};}
  s.duzen.telefon={h:760,yer:{[hr.id]:{x:0,y:0,w:390,h:440,ax:"doldur",ay:"doldur"},[b.id]:{x:12,y:12,w:366,h:54,ax:"doldur",ay:"ust"},[ar.id]:{x:12,y:74,w:366,h:46,ax:"doldur",ay:"ust"},[sk.id]:{x:12,y:428,w:366,h:320,ax:"doldur",ay:"alt"}}};
}},
{id:"dergi",ad:"Dergi sayfası",tur:"Sayfa",not:"Kapakla açılan uzun yazı. Büyük harita, alıntı, grafik ve kaynaklar aşağı doğru sırayla gelir.",kur(a,m){
  Object.assign(a.tema,{ana:"#8f3324",zemin:"#faf5ea",yuzey:"#fffdf8",metin:"#2a221b",cizgi:"#e3d7c1",su:"#e9e6da",kose:6,yazi:"Georgia"});const s=yeniSayfa("Yazı",2130);a.sayfalar=[s];const src=anaKatman(m)||benimKat()[0]||null,n=sayilar(src),ad=n[0]?alanlar(src)[n[0]].ad:"";
  koy(s,"metin",{metin:a.ad,boyut:62,kalin:true,hiza:"center",dikey:"orta"},[0,0,1280,440,"doldur"],{gor:{desen:"kontur",kose:0,golge:""},ad:"Kapak"});
  sayiKutu(src,[[n[0],"toplam"],[null,"adet"],[n[1]||n[0],"ortalama"]]).forEach((g,i)=>koy(s,"gosterge",{kaynak:src,alan:g[0]||"ad",islem:g[0]?g[1]:"adet",...g[2],kisalt:true,hiza:"orta",boyut:"buyuk"},[190+i*304,372,292,128,"orta"],{gor:{desen:"kart",kose:8}}));
  koy(s,"metin",{metin:"Giriş yazısı buraya gelir. Konunun ne olduğu, hangi yılı ve hangi alanı anlattığı ilk birkaç cümlede söylenir.",boyut:21,hiza:"center"},[270,548,740,100,"orta"]);
  const hr=koy(s,"harita",{harita:m||null,tekerlek:false},[90,684,1100,560,"orta"],{gor:{kose:8}});
  koy(s,"metin",{metin:"Haritanın altındaki açıklama ve verinin tarihi buraya yazılır.",boyut:14,hiza:"center"},[270,1254,740,34,"orta"]);
  koy(s,"metin",{metin:"Bölüm başlığı",boyut:34,kalin:true},[90,1328,480,70,"orta"]);
  koy(s,"metin",{metin:"Haritada öne çıkan farkın nedeni burada anlatılır. Yandaki grafikte bir çubuğa basınca harita o kayda yakınlaşır.",boyut:18},[90,1400,480,150,"orta"]);
  koy(s,"metin",{metin:n[0]?`En yüksek ${ad.toLocaleLowerCase("tr")} {enb:${n[0]}}, en düşük {enk:${n[0]}}.`:"Öne çıkan cümle buraya yazılır.",boyut:27,kaynak:src,italik:true},[90,1580,480,150,"orta"],{gor:{vurgu:true,bosluk:18,kose:0}});
  koy(s,"grafik",{kaynak:src,alan:n[0],adet:12},[610,1336,580,420,"orta"],{eylem:[{olay:"secim",yap:"yakinlas",hedef:hr.id}]});
  koy(s,"tablo",{kaynak:src,alanlar:[],araclar:["ara"]},[90,1800,1100,240,"orta"]);
  koy(s,"metin",{metin:"Kaynak: verinin alındığı kurum ve tarih",boyut:14,hiza:"center"},[270,2070,740,34,"orta"]);
  if(src){a.popup[src]=tasarim("defter",src);a.popstil={[src]:{...TASARIM.defter.stil}};}
}},
{id:"kartlar",ad:"Kartlı rehber",tur:"Harita",not:"Üstte kapak ve arama, altta yerlerin kartları ile harita yan yana. Karta basınca harita o yere gider.",kur(a,m){
  Object.assign(a.tema,{ana:"#0f766e",zemin:"#f1f6f4",yuzey:"#ffffff",metin:"#14302c",cizgi:"#d2e2dd",su:"#dcebe7",kose:16});const s=yeniSayfa("Rehber");a.sayfalar=[s];const src=anaKatman(m)||benimKat()[0]||null,n=sayilar(src),mt=src?pmetin(src):[];
  const k=koy(s,"metin",{metin:a.ad,boyut:40,kalin:true,hiza:"center",dikey:"orta"},[0,0,1280,190,"doldur"],{gor:{desen:"kontur",kose:0,golge:""},ad:"Kapak"});
  const hr=koy(s,"harita",{harita:m||null},[652,238,604,458,"oran","doldur"],{gor:{desen:"kart"}});
  const ar=koy(s,"arama",{kaynak:src,hedef:hr.id},[390,164,500,52,"orta"],{gor:{golge:"cok",kose:26}});
  const l=koy(s,"liste",{kaynak:src,sirala:n[0]||"ad",bicim:"kart",sutun:2,alt:mt[0]?`{${mt[0]}}`:"",...(n[0]?{sagAlan:n[0],kisalt:true}:{})},[24,238,612,458,"oran","doldur"],{eylem:[{olay:"secim",yap:"yakinlas",hedef:hr.id}],gor:{desen:"bos"}});
  if(src){a.popup[src]=tasarim("gezi",src);a.popstil={[src]:{...TASARIM.gezi.stil}};}
  s.duzen.telefon={h:1180,yer:{[k.id]:{x:0,y:0,w:390,h:150,ax:"doldur",ay:"ust",yazi:.65},[ar.id]:{x:20,y:126,w:350,h:48,ax:"doldur",ay:"ust"},[hr.id]:{x:12,y:190,w:366,h:340,ax:"doldur",ay:"ust"},[l.id]:{x:12,y:542,w:366,h:626,ax:"doldur",ay:"ust"}}};
}},
{id:"rapor",ad:"Rapor",tur:"Veri",not:"Yazdırmaya uygun sade sayfa. En yüksekler, en düşükler, dağılım ve iki değerin ilişkisi bölüm bölüm durur.",kur(a,m){
  Object.assign(a.tema,{ana:"#c2410c",zemin:"#ffffff",yuzey:"#ffffff",metin:"#1b1b1b",cizgi:"#dcdcdc",su:"#f0f0f0",kose:0});const s=yeniSayfa("Rapor",2020);a.sayfalar=[s];const src=anaKatman(m)||benimKat()[0]||null,n=sayilar(src),ad=n[0]?alanlar(src)[n[0]].ad:"Değer",dz={gor:{desen:"bos"}};
  const bas=(t,y)=>{koy(s,"ayrac",{},[100,y,1080,16,"orta"]);koy(s,"metin",{metin:t,boyut:24,kalin:true},[100,y+20,1080,44,"orta"]);};
  koy(s,"metin",{metin:a.ad,boyut:52,kalin:true,dikey:"alt"},[100,48,1080,84,"orta"]);koy(s,"metin",{metin:"Raporun kapsadığı yer ve dönem buraya yazılır. Hazırlanma yılı {yil}.",boyut:18},[100,136,1080,40,"orta"]);
  sayiKutu(src,[[n[0],"toplam"],[null,"adet"],[n[0],"ortalama"],[n[0],"ortanca"]]).forEach((g,i)=>koy(s,"gosterge",{kaynak:src,alan:g[0]||"ad",islem:g[0]?g[1]:"adet",...g[2],kisalt:true,boyut:"buyuk"},[100+i*274,200,258,128,"orta"],{gor:{desen:"ust",golge:""}}));
  const hr=koy(s,"harita",{harita:m||null,tekerlek:false},[100,352,1080,480,"orta"]),ey={eylem:[{olay:"secim",yap:"yakinlas",hedef:hr.id}],...dz};
  if(src&&!n[0]){
    const mt=pmetin(src);bas("Dağılım",868);mt.slice(0,2).forEach((k,i)=>koy(s,"grafik",{kaynak:src,grup:k,adet:8},mt[1]?[100+i*552,940,528,310,"orta"]:[100,940,1080,310,"orta"],kopya(ey)));
    bas("Bütün kayıtlar",1284);koy(s,"tablo",{kaynak:src,alanlar:[]},[100,1356,1080,220,"orta"]);s.duzen.pc.h=1614;a.popup[src]=tasarim("kiyas",src);a.popstil={[src]:{...TASARIM.kiyas.stil}};return;
  }
  bas("En yüksek ve en düşük değerler",868);
  koy(s,"grafik",{kaynak:src,alan:n[0],adet:8,duzen:"buyuk",baslik:"En yüksek 8"},[100,940,528,310,"orta"],kopya(ey));koy(s,"grafik",{kaynak:src,alan:n[0],adet:8,duzen:"kucuk",baslik:"En düşük 8"},[652,940,528,310,"orta"],kopya(ey));
  bas("Dağılım",1284);
  koy(s,"grafik",{kaynak:src,alan:n[0],cizim:"histogram",kutu:12,baslik:ad+" dağılımı"},[100,1356,528,300,"orta"],kopya(dz));koy(s,"grafik",n[1]?{kaynak:src,cizim:"sacilim",x:n[0],y:n.find(k=>k!==n[0])}:{kaynak:src,alan:n[0],cizim:"halka",adet:6},[652,1356,528,300,"orta"],kopya(ey));
  bas("Bütün kayıtlar",1690);koy(s,"tablo",{kaynak:src,alanlar:[]},[100,1762,1080,220,"orta"]);
  if(src){a.popup[src]=tasarim("kiyas",src);a.popstil={[src]:{...TASARIM.kiyas.stil}};}
}},
{id:"anlati",ad:"Anlatı sayfası",tur:"Sayfa",not:"Aşağı doğru kayan sayfa. Metin, harita ve grafik sırayla gelir, üst bölümdeki menü yerinde kalır.",kur(a,m){
  const s=yeniSayfa("Anlatı",1520),k=yeniSayfa("Kaynaklar",608);a.sayfalar=[s,k];bolgeEkle(a,"ust");bolgeEkle(a,"alt");a.alt.sabit=false;k.duzen.pc.h=608;const src=anaKatman(m)||benimKat()[0]||null,n=sayilar(src);
  koy(s,"metin",{metin:a.ad,boyut:44,kalin:true},[160,26,960,86,"orta"]);
  koy(s,"metin",{metin:"Giriş metni buraya yazılır. "+(n[0]?`${alanlar(src)[n[0]].ad} toplamı {toplam:${n[0]}}, kayıt`:"Kayıt")+" sayısı {adet:ad}.",boyut:18,kaynak:src},[160,116,760,72,"orta"]);
  const hr=koy(s,"harita",{harita:m||null,tekerlek:false},[160,212,960,460,"orta"]);
  koy(s,"metin",{metin:"Bölüm başlığı",boyut:28,kalin:true},[160,716,400,48,"orta"]);
  koy(s,"metin",{metin:"Haritada görülen farkın açıklaması buraya yazılır. Grafikte bir çubuğa basınca harita o kayda yakınlaşır.",boyut:17},[160,772,380,180,"orta"]);
  koy(s,"grafik",{kaynak:src,alan:n[0],adet:12},[580,716,540,440,"orta"],{eylem:[{olay:"secim",yap:"yakinlas",hedef:hr.id}]});
  koy(s,"tablo",{kaynak:src,alanlar:[]},[160,1188,960,290,"orta"]);
  koy(k,"metin",{metin:"Kaynaklar",boyut:32,kalin:true},[160,40,960,56,"orta"]);
  koy(k,"metin",{metin:"Kullanılan veriler ve tarihleri buraya yazılır.",boyut:17},[160,108,760,80,"orta"]);
}},
{id:"rehber",ad:"Yer rehberi",tur:"Harita",not:"Solda aranabilir liste, sağda harita. Listeden seçilen yer haritada açılır.",kur(a,m){
  const s=yeniSayfa("Rehber");a.sayfalar=[s];const src=anaKatman(m)||benimKat()[0]||null;
  const hr=koy(s,"harita",{harita:m||null,arac:"sag-ust"},[360,0,920,720,"doldur","doldur"]);
  koy(s,"metin",{metin:a.ad,boyut:22,kalin:true},[16,12,328,48]);
  koy(s,"arama",{kaynak:src,hedef:hr.id},[16,68,328,44]);
  koy(s,"liste",{kaynak:src,sirala:"ad"},[16,124,328,580,"sol","doldur"],{eylem:[{olay:"secim",yap:"yakinlas",hedef:hr.id}]});
}},
{id:"yol",ad:"En yakın yere git",tur:"Harita",not:"Bulunulan konumdan en yakın kayda yol tarifi verir. Toplanma alanı, hastane ya da durak gibi nokta katmanları için.",kur(a,m){
  const s=yeniSayfa("Harita");a.sayfalar=[s];const nk=benimKat().filter(k=>KATMAN[k].geo==="Nokta"),ka=m?HARITA[m]?.cizim?.map(L=>L.kaynak||L.src||L.id)||[]:[],src=nk.find(k=>ka.includes(k))||nk[0]||anaKatman(m)||null;
  const hr=koy(s,"harita",{harita:m||null,altlik:"bright",arac:"sag-ust"},[376,0,904,720,"doldur","doldur"]);
  koy(s,"metin",{metin:a.ad,boyut:20,kalin:true,dikey:"orta"},[16,12,344,48]);
  const sk=koy(s,"sekme",{hedef:hr.id,esit:true,ogeler:["rota","yakinimda","lejant"].map(t=>cubukYeni(t,src,hr.id))},[16,68,344,636,"sol","doldur"]);
  sk.ayar.ogeler[1].ad="Yakınımda";
  s.duzen.telefon={h:760,yer:{[hr.id]:{x:0,y:0,w:390,h:360,ax:"doldur",ay:"ust"},[sk.id]:{x:0,y:360,w:390,h:400,ax:"doldur",ay:"doldur"}}};
}},
{id:"bos",ad:"Boş sayfa",tur:"Sayfa",not:"Hiçbir öğe yok. Bütün widget'lar elle eklenir.",kur(a){a.sayfalar=[yeniSayfa("Sayfa 1")];}}
];

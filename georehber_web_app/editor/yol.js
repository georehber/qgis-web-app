const YOL_Z=14,KARO=4096,yolSakla={};
const mercX=(l,z)=>(l+180)/360*2**z*KARO,mercY=(b,z)=>{const s=Math.sin(b*Math.PI/180);return(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*2**z*KARO;};
const mercL=(x,z)=>x/(2**z*KARO)*360-180,mercB=(y,z)=>Math.atan(Math.sinh(Math.PI*(1-2*y/(2**z*KARO))))*180/Math.PI;
function mvtOku(tampon,istenen){
  const u=new Uint8Array(tampon),dv=new DataView(u.buffer,u.byteOffset,u.byteLength),td=new TextDecoder();let p=0;const out={};
  const vi=()=>{let r=0,s=1,b;do{b=u[p++];r+=(b&127)*s;s*=128;}while(b>127);return r;},atla=t=>{if(t===0)vi();else if(t===1)p+=8;else if(t===2){const n=vi();p+=n;}else if(t===5)p+=4;else throw Error("Karo okunamadı");};
  const zz=n=>n%2?-(n+1)/2:n/2;
  while(p<u.length){
    const t=vi();if(t!==26){atla(t&7);continue;}
    const son=vi()+p;let ad="",anahtar=[],deger=[],oge=[],genis=4096;
    while(p<son){
      const k=vi();
      if(k===10){const n=vi();ad=td.decode(u.subarray(p,p+n));p+=n;}
      else if(k===18){const n=vi();oge.push([p,p+n]);p+=n;}
      else if(k===26){const n=vi();anahtar.push(td.decode(u.subarray(p,p+n)));p+=n;}
      else if(k===34){const e=vi()+p;let v=null;while(p<e){const q=vi();if(q===10){const n=vi();v=td.decode(u.subarray(p,p+n));p+=n;}else if(q===21){v=dv.getFloat32(p,true);p+=4;}else if(q===25){v=dv.getFloat64(p,true);p+=8;}else if(q===32||q===40)v=vi()|0;else if(q===48)v=zz(vi());else if(q===56)v=!!vi();else atla(q&7);}deger.push(v);}
      else if(k===40)genis=vi();else atla(k&7);
    }
    if(!istenen.includes(ad)){p=son;continue;}
    out[ad]=oge.map(([b,s])=>{
      p=b;let tur=0;const oz={},cz=[];
      while(p<s){const k=vi();
        if(k===18){const e=vi()+p;while(p<e){const a=vi(),v=vi();oz[anahtar[a]]=deger[v];}}
        else if(k===24)tur=vi();
        else if(k===34){const e=vi()+p;let x=0,y=0,l=null;while(p<e){const c=vi(),n=c>>3,q=c&7;if(q===7)continue;for(let i=0;i<n;i++){x+=zz(vi());y+=zz(vi());if(q===1){l=[];cz.push(l);}l.push([x*KARO/genis,y*KARO/genis]);}}}
        else atla(k&7);}
      return{tur,oz,cz};});
    p=son;
  }
  return out;
}
function kirp(c){
  const out=[];let l=null;const K=KARO;
  for(let i=1;i<c.length;i++){
    let[x0,y0]=c[i-1],[x1,y1]=c[i],t0=0,t1=1,dx=x1-x0,dy=y1-y0,ok=true;
    for(const[p,q]of[[-dx,x0],[dx,K-x0],[-dy,y0],[dy,K-y0]]){if(p===0){if(q<0){ok=false;break;}}else{const r=q/p;if(p<0){if(r>t1){ok=false;break;}if(r>t0)t0=r;}else{if(r<t0){ok=false;break;}if(r<t1)t1=r;}}}
    if(!ok){l=null;continue;}
    const a=[x0+t0*dx,y0+t0*dy],b=[x0+t1*dx,y0+t1*dy];if(!l||t0>0){l=[a];out.push(l);}if(b[0]!==a[0]||b[1]!==a[1])l.push(b);if(t1<1)l=null;
  }
  return out.filter(x=>x.length>1);
}
let karoAdres=null;
async function yolKaro(z,x,y){
  karoAdres??=fetch("https://tiles.openfreemap.org/planet").then(r=>{if(!r.ok)throw Error("Yol verisi alınamadı");return r.json();}).then(d=>d.tiles[0]).catch(e=>{karoAdres=null;throw e;});
  const ad=await karoAdres,k=z+"/"+x+"/"+y;
  return yolSakla[k]??=fetch(ad.replace("{z}",z).replace("{x}",x).replace("{y}",y)).then(r=>{if(r.status===404||r.status===204)return null;if(!r.ok)throw Error("Yol verisi alınamadı ("+r.status+")");return r.arrayBuffer();}).then(b=>{
    const v=b?.byteLength?mvtOku(b,["transportation","transportation_name"]):{},cev=l=>l.map(([p,q])=>[p+x*KARO,q+y*KARO]);
    return{yol:(v.transportation||[]).filter(o=>o.tur===2&&YOL_SINIF[o.oz.class]).flatMap(o=>o.cz.flatMap(kirp).map(c=>({n:cev(c),o:o.oz}))),ad:(v.transportation_name||[]).filter(o=>o.tur===2&&(o.oz.name||o.oz.ref)).flatMap(o=>o.cz.map(c=>({n:cev(c),ad:o.oz.name||o.oz.ref})))};
  }).catch(e=>{delete yolSakla[k];throw e;});
}
const YOL_SINIF={motorway:[100,0,0],trunk:[80,1,1],primary:[60,1,1],secondary:[50,1,1],tertiary:[40,1,1],minor:[28,1,1],service:[15,1,1],track:[12,1,1],path:[0,1,1],busway:[0,1,1],raceway:[0,0,0]};
function agKur(yollar,z){
  const G=128,par=[],izg=new Map(),tol=1.6,hucre=(x,y)=>Math.floor(x/G)*1e7+Math.floor(y/G);
  yollar.forEach((y,yi)=>{const duz=y.o.brunnel==="bridge"||y.o.brunnel==="tunnel"?(y.o.brunnel[0]+(y.o.layer??"")):"0";for(let i=1;i<y.n.length;i++){const[a,b]=[y.n[i-1],y.n[i]];if(a[0]===b[0]&&a[1]===b[1])continue;
    const s={a,b,yi,duz,k:[],bas:i===1,son:i===y.n.length-1};const si=par.push(s)-1;
    const x0=Math.min(a[0],b[0])-tol,x1=Math.max(a[0],b[0])+tol,y0=Math.min(a[1],b[1])-tol,y1=Math.max(a[1],b[1])+tol;
    for(let gx=Math.floor(x0/G);gx<=Math.floor(x1/G);gx++)for(let gy=Math.floor(y0/G);gy<=Math.floor(y1/G);gy++){const k=gx*1e7+gy,l=izg.get(k);l?l.push(si):izg.set(k,[si]);}}});
  const izdus=(p,s)=>{const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dy)/(dx*dx+dy*dy))),x=s.a[0]+t*dx,y=s.a[1]+t*dy;return[t,x,y,Math.hypot(p[0]-x,p[1]-y)];};
  const gor=new Set();
  for(const l of izg.values())for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){
    const m=l[i]*par.length+l[j],s=par[l[i]],q=par[l[j]];if(s.yi===q.yi&&Math.abs(l[i]-l[j])===1)continue;
    if(Math.max(s.a[0],s.b[0])+tol<Math.min(q.a[0],q.b[0])||Math.max(q.a[0],q.b[0])+tol<Math.min(s.a[0],s.b[0])||Math.max(s.a[1],s.b[1])+tol<Math.min(q.a[1],q.b[1])||Math.max(q.a[1],q.b[1])+tol<Math.min(s.a[1],s.b[1]))continue;
    if(gor.has(m))continue;gor.add(m);
    for(const[u,v]of[[s,q],[q,s]]){for(const[p,uc]of[[u.a,u.bas],[u.b,u.son]])if(uc||u.duz===v.duz){const r=izdus(p,v);if(r[3]<=tol&&r[0]>0&&r[0]<1)v.k.push([r[0],p]);}}
    if(s.duz===q.duz){const ax=s.b[0]-s.a[0],ay=s.b[1]-s.a[1],bx=q.b[0]-q.a[0],by=q.b[1]-q.a[1],D=ax*by-ay*bx;if(Math.abs(D)>1e-9){const cx=q.a[0]-s.a[0],cy=q.a[1]-s.a[1],t=(cx*by-cy*bx)/D,w=(cx*ay-cy*ax)/D;if(t>0&&t<1&&w>0&&w<1){const p=[s.a[0]+t*ax,s.a[1]+t*ay];s.k.push([t,p]);q.k.push([w,p]);}}}
  }
  const nok=[],yak=new Map(),dugum=p=>{const gx=Math.floor(p[0]/tol),gy=Math.floor(p[1]/tol);let en=tol,s=-1;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const n of yak.get((gx+i)*1e9+gy+j)||[]){const d=Math.hypot(nok[n][0]-p[0],nok[n][1]-p[1]);if(d<=en){en=d;s=n;}}if(s>=0)return s;s=nok.push(p)-1;const k=gx*1e9+gy,l=yak.get(k);l?l.push(s):yak.set(k,[s]);return s;};
  const ken=[],kom=[];
  const cog=p=>[mercL(p[0],z),mercB(p[1],z)];
  for(const s of par){const l=[[0,s.a],...s.k.sort((x,y)=>x[0]-y[0]),[1,s.b]];let o=dugum(l[0][1]);for(let i=1;i<l.length;i++){const n=dugum(l[i][1]);if(n===o)continue;const c=[nok[o],nok[n]],e=ken.push({a:o,b:n,m:yolBoy(c.map(cog)),y:yollar[s.yi]})-1;(kom[o]??=[]).push(e);(kom[n]??=[]).push(e);o=n;}}
  return{nok,ken,kom,z,cog};
}
const YOL_HIZ={yaya:4.8,bisiklet:15};
function kenarSure(e,kip,kural,yon){
  const o=e.y.o,c=o.class,K=YOL_SINIF[c]||YOL_SINIF.minor;let h;
  if(e.y.kat!=null){h=kip==="arac"?e.y.hiz||40:YOL_HIZ[kip];}
  else if(kip==="arac"){h=K[0];if(!h||o.access==="no")return Infinity;if(o.ramp)h=Math.min(h,40);}
  else{if(!K[kip==="yaya"?1:2]||o.access==="no"&&o.foot!=="yes"||o[kip==="yaya"?"foot":"bicycle"]==="no")return Infinity;h=YOL_HIZ[kip];if(o.subclass==="steps"){if(kip==="bisiklet")return Infinity;h=2.4;}else if(kip==="bisiklet"&&(c==="path"||c==="track"))h=10;}
  const tek=+o.oneway||0;if(tek&&kip!=="yaya"&&!(kip==="bisiklet"&&o.bicycle==="yes")&&(tek===1?yon<0:yon>0))return Infinity;
  let s=e.m/(h*(kip==="arac"?.65:1)/3.6);
  if(!kural)return s;
  let f=e.y.kat??1;if(kural.uzunluk)s=e.m/1.33;
  const az=k=>{const v=kural.kacin?.[k];if(v==="yok")f=Infinity;else if(v)f*=3;};
  if(o.surface==="unpaved"||c==="track")az("toprak");if(o.toll)az("ucretli");if(o.subclass==="steps")az("merdiven");if(o.brunnel==="bridge")az("kopru");if(o.brunnel==="tunnel")az("tunel");if(["motorway","trunk","primary"].includes(c))az("anayol");
  if(f!==Infinity&&kural.alan)f*=e.al??=kural.alan(e);
  return s*f;
}
class Yigin{constructor(){this.a=[];}ekle(k,v){const a=this.a;let i=a.push([k,v])-1;while(i){const p=i-1>>1;if(a[p][0]<=k)break;a[i]=a[p];i=p;}a[i]=[k,v];}al(){const a=this.a,t=a[0],s=a.pop();if(a.length){let i=0;for(;;){let c=2*i+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=s[0])break;a[i]=a[c];i=c;}a[i]=s;}return t;}get bos(){return!this.a.length;}}
function agParca(ag,kip){
  const s=new Int32Array(ag.nok.length).fill(-1),boy=[];
  for(let i=0;i<s.length;i++){if(s[i]>=0||!ag.kom[i])continue;const y=[i];s[i]=boy.length;let n=0;while(y.length){const u=y.pop();n++;for(const e of ag.kom[u]||[]){const k=ag.ken[e];if(kenarSure(k,kip,null,1)===Infinity&&kenarSure(k,kip,null,-1)===Infinity)continue;const v=k.a===u?k.b:k.a;if(s[v]<0){s[v]=s[i];y.push(v);}}}boy.push(n);}
  return{s,ana:boy.indexOf(Math.max(...boy,0)),boy};
}
function agaOtur(ag,pr,kip,kural,[l,b]){
  const p=[mercX(l,ag.z),mercY(b,ag.z)];let en=Infinity,s=null;
  ag.ken.forEach((e,i)=>{if(pr.s[e.a]!==pr.ana)return;const A=ag.nok[e.a],B=ag.nok[e.b];const kaba=Math.min(Math.hypot(A[0]-p[0],A[1]-p[1]),Math.hypot(B[0]-p[0],B[1]-p[1]))-Math.hypot(A[0]-B[0],A[1]-B[1]);if(kaba>en)return;
    const dx=B[0]-A[0],dy=B[1]-A[1],t=Math.max(0,Math.min(1,((p[0]-A[0])*dx+(p[1]-A[1])*dy)/(dx*dx+dy*dy))),q=[A[0]+t*dx,A[1]+t*dy],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<en&&(kenarSure(e,kip,kural,1)<Infinity||kenarSure(e,kip,kural,-1)<Infinity)){en=d;s={e:i,t,q};}});
  if(s)s.uzak=yolBoy([[l,b],ag.cog(s.q)]);return s;
}
function enIyiYol(ag,kip,kural,bas,hedefler){
  const n=ag.nok.length,mal=new Float64Array(n).fill(Infinity),nerden=new Int32Array(n).fill(-1),y=new Yigin(),E=ag.ken[bas.e],ks=(e,yon)=>kenarSure(e,kip,kural,yon);
  const it=(v,m,e)=>{if(m<mal[v]){mal[v]=m;nerden[v]=e;y.ekle(m,v);}};
  it(E.b,ks(E,1)*(1-bas.t),-2);it(E.a,ks(E,-1)*bas.t,-2);
  const kalan=new Set(hedefler.flatMap(h=>[ag.ken[h.e].a,ag.ken[h.e].b]));
  while(!y.bos&&kalan.size){const[m,u]=y.al();if(m>mal[u])continue;kalan.delete(u);for(const i of ag.kom[u]||[]){const e=ag.ken[i],ileri=e.a===u,s=ks(e,ileri?1:-1);if(s<Infinity)it(ileri?e.b:e.a,m+s,i);}}
  const topla2=(e,x)=>[e.m*x,kenarSure(e,kip,null,1)===Infinity?kenarSure(e,kip,null,-1)*x:kenarSure(e,kip,null,1)*x];
  return hedefler.map(h=>{
    const e=ag.ken[h.e],sec=[];
    if(mal[e.a]<Infinity)sec.push([mal[e.a]+ks(e,1)*h.t,e.a,h.t]);if(mal[e.b]<Infinity)sec.push([mal[e.b]+ks(e,-1)*(1-h.t),e.b,1-h.t]);
    if(h.e===bas.e){const d=h.t-bas.t;sec.push([ks(e,d>=0?1:-1)*Math.abs(d),-1,Math.abs(d)]);}
    const s=sec.filter(x=>x[0]<Infinity).sort((a,b)=>a[0]-b[0])[0];if(!s)return null;
    const nok=[h.q],par=[];let m=0,sn=0,u=s[1],[q,w]=topla2(e,s[2]);m+=q;sn+=w;par.push([e,q]);
    if(u>=0){nok.push(ag.nok[u]);while(nerden[u]!==-2){const k=ag.ken[nerden[u]];[q,w]=topla2(k,1);m+=q;sn+=w;par.push([k,q]);u=k.a===u?k.b:k.a;nok.push(ag.nok[u]);}[q,w]=topla2(E,u===E.b?1-bas.t:bas.t);m+=q;sn+=w;par.push([E,q]);}
    nok.push(bas.q);return{maliyet:s[0],m,sn,cizgi:nok.reverse(),par:par.reverse()};
  });
}
function karoSec(noktalar,pay){
  for(const z of[14,12,10]){
    const x=noktalar.map(p=>mercX(p[0],z)/KARO),y=noktalar.map(p=>mercY(p[1],z)/KARO),k=pay/(40075016.7*Math.cos(noktalar[0][1]*Math.PI/180)/2**z);
    const x0=Math.floor(Math.min(...x)-k),x1=Math.floor(Math.max(...x)+k),y0=Math.floor(Math.min(...y)-k),y1=Math.floor(Math.max(...y)+k),l=[];
    if((x1-x0+1)*(y1-y0+1)>(z===14?80:64))continue;for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++)l.push([z,i,j]);return{z,l};
  }
  return null;
}
async function agYukle(noktalar,durum){
  const d=Math.max(...noktalar.map(p=>yolBoy([noktalar[0],p]))),s=karoSec(noktalar,Math.max(500,d*.25));if(!s)throw Error("Hedef yol tarifi için çok uzak");
  let n=0;const v=await Promise.all(s.l.map(k=>yolKaro(...k).then(r=>{durum?.(++n,s.l.length);return r;})));
  const ag=agKur(v.flatMap(x=>x.yol),s.z);ag.ad=v.flatMap(x=>x.ad);return ag;
}
function agKatman(src,a){
  const K=katmanAl(src),z=YOL_Z,out=[];
  K._k.forEach((r,i)=>{const g=K._g?.[i];if(!g)return;const l=g.type==="LineString"?[g.coordinates]:g.type==="MultiLineString"?g.coordinates:[];const v=a.cezaAlan?r[a.cezaAlan]:null,t=a.tekAlan?String(r[a.tekAlan]??"").toLocaleLowerCase("tr"):"";
    for(const c of l)out.push({n:c.map(p=>[mercX(p[0],z),mercY(p[1],z)]),o:{class:"minor",oneway:/^(1|evet|yes|true|ft|f)$/.test(t)?1:/^(-1|tf|t)$/.test(t)?-1:0},ad:r.ad,kat:typeof v==="number"?Math.max(.05,v):1,hiz:a.hizAlan&&+r[a.hizAlan]>0?+r[a.hizAlan]:0});});
  const ag=agKur(out,z);ag.ad=null;return ag;
}
const icinde=(p,h)=>{let c=false;for(let i=0,j=h.length-1;i<h.length;j=i++){const[a,b]=h[i],[d,e]=h[j];if(b>p[1]!==e>p[1]&&p[0]<(d-a)*(p[1]-b)/(e-b)+a)c=!c;}return c;};
const poligonda=(p,g)=>(g.type==="Polygon"?[g.coordinates]:g.type==="MultiPolygon"?g.coordinates:[]).some(h=>icinde(p,h[0])&&!h.slice(1).some(d=>icinde(p,d)));
const aci=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
function yolAdim(ag,r){
  const adBul=c=>{if(!ag.ad)return"";const p=[(c[0][0]+c[1][0])/2,(c[0][1]+c[1][1])/2],q=aci(c[0],c[1]);let en=5,s="";for(const y of ag.ad)for(let i=1;i<y.n.length;i++){const[a,b]=[y.n[i-1],y.n[i]];if(Math.min(a[0],b[0])-5>p[0]||Math.max(a[0],b[0])+5<p[0]||Math.min(a[1],b[1])-5>p[1]||Math.max(a[1],b[1])+5<p[1])continue;const f=Math.abs(((q-aci(a,b))%180+270)%180-90);if(f>25)continue;const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(a[0]+t*dx-p[0],a[1]+t*dy-p[1]);if(d<en){en=d;s=y.ad;}}return s;};
  const out=[];let ks=null;
  r.par.forEach(([e,m],i)=>{const c=[r.cizgi[i],r.cizgi[i+1]];if(!c[1]||c[0][0]===c[1][0]&&c[0][1]===c[1][1]){if(ks)ks.m+=m;return;}const ad=e.y.ad||adBul(c),q=aci(c[0],c[1]);
    if(!ks){ks={ad,m,q0:q,q1:q,don:""};out.push(ks);return;}
    const f=((q-ks.q1+540)%360)-180,kv=Math.abs(f)>42;
    if(ad&&ad===ks.ad||ad===ks.ad&&!kv||!ad&&Math.abs(f)<30||ks.ad&&m<8&&!kv){ks.m+=m;ks.q1=q;ks.ad||=ad;return;}
    if(kv&&!(ad&&ad===ks.ad)||ad!==ks.ad&&(ad||Math.abs(f)>30)){ks={ad,m,q1:q,don:Math.abs(f)<30?"duz":Math.abs(f)>150?"geri":f>0?"sag":"sol",yer:ag.cog(c[0])};out.push(ks);}else{ks.m+=m;ks.q1=q;}});
  return out.filter((x,i)=>i===0||x.m>=5).reduce((l,x)=>{const o=l.at(-1);if(o&&x.ad&&o.ad===x.ad)o.m+=x.m;else l.push(x);return l;},[]);
}

const KAREKOD=(()=>{
  const US=new Uint8Array(512),LG=new Uint8Array(256);for(let i=0,x=1;i<255;i++){US[i]=US[i+255]=x;LG[x]=i;x=x<<1^(x&128?0x11d:0);}
  const BLK=[[10,[16]],[16,[28]],[26,[44]],[18,[32,32]],[24,[43,43]],[16,[27,27,27,27]],[18,[31,31,31,31]],[22,[38,38,39,39]],[22,[36,36,36,37,37]],[26,[43,43,43,43,44]]],HIZ=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
  const MS=[(y,x)=>(y+x)%2,(y,x)=>y%2,(y,x)=>x%3,(y,x)=>(y+x)%3,(y,x)=>((y>>1)+(x/3|0))%2,(y,x)=>y*x%2+y*x%3,(y,x)=>(y*x%2+y*x%3)%2,(y,x)=>((y+x)%2+y*x%3)%2];
  const kalan=(d,n)=>{let g=[1];for(let i=0;i<n;i++){const y=[...g,0];for(let j=0;j<g.length;j++)y[j+1]^=g[j]?US[LG[g[j]]+i]:0;g=y;}const r=[...d,...Array(n).fill(0)];for(let i=0;i<d.length;i++){const k=r[i];if(k)for(let j=0;j<g.length;j++)if(g[j])r[i+j]^=US[LG[g[j]]+LG[k]];}return r.slice(d.length);};
  const bch=(v,g,n)=>{let r=v<<n;for(let b=32-Math.clz32(r);b>n;b=32-Math.clz32(r))r^=g<<b-n-1;return v<<n|r;};
  return yazi=>{
    const u=new TextEncoder().encode(yazi),s=BLK.findIndex(([,b],i)=>b.reduce((a,c)=>a+c,0)*8>=4+(i<9?8:16)+u.length*8);if(s<0)return null;
    const[ek,bl]=BLK[s],top=bl.reduce((a,c)=>a+c,0),bit=[],koy=(v,n)=>{while(n--)bit.push(v>>n&1);};koy(4,4);koy(u.length,s<9?8:16);u.forEach(x=>koy(x,8));koy(0,Math.min(4,top*8-bit.length));while(bit.length%8)bit.push(0);
    const d=[];for(let i=0;i<bit.length;i+=8)d.push(parseInt(bit.slice(i,i+8).join(""),2));for(let i=0;d.length<top;i++)d.push(i%2?17:236);
    let y=0;const pr=bl.map(n=>{const p=d.slice(y,y+n);y+=n;return[p,kalan(p,ek)];}),ak=[];for(let i=0;i<Math.max(...bl);i++)for(const[p]of pr)if(i<p.length)ak.push(p[i]);for(let i=0;i<ek;i++)for(const[,e]of pr)ak.push(e[i]);
    const N=21+4*s,M=Array.from({length:N},()=>Array(N).fill(null)),kare=(y,x)=>{for(let i=-1;i<8;i++)for(let j=-1;j<8;j++)if(M[y+i]&&x+j>=0&&x+j<N)M[y+i][x+j]=+(i>=0&&i<7&&j>=0&&j<7&&(i%6===0||j%6===0||i>1&&i<5&&j>1&&j<5));};
    kare(0,0);kare(0,N-7);kare(N-7,0);for(const a of HIZ[s])for(const b of HIZ[s])if(M[a][b]==null)for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)M[a+i][b+j]=+(Math.max(Math.abs(i),Math.abs(j))!==1);
    for(let i=8;i<N-8;i++){M[6][i]??=+(i%2===0);M[i][6]??=+(i%2===0);}
    const bicim=(K,m)=>{const f=bch(m,0x537,10)^0x5412;for(let i=0;i<15;i++){const b=f>>i&1;K[i<6?i:i<8?i+1:N-15+i][8]=b;K[8][i<8?N-1-i:i<9?7:14-i]=b;}K[N-8][8]=1;};bicim(M,0);
    if(s>5){const f=bch(s+1,0x1f25,12);for(let i=0;i<18;i++){const b=f>>i&1,a=i/3|0,c=i%3+N-11;M[a][c]=b;M[c][a]=b;}}
    const bos=[];for(let x=N-1,yn=-1,q=N-1;x>0;x-=2){if(x===6)x--;for(;q>=0&&q<N;q+=yn)for(const c of[x,x-1])if(M[q][c]==null)bos.push([q,c]);yn=-yn;q+=yn;}
    let en=null,ep=Infinity;
    for(let m=0;m<8;m++){
      const K=M.map(r=>[...r]);bos.forEach(([a,b],i)=>{K[a][b]=(ak[i>>3]>>7-i%8&1)^+(MS[m](a,b)===0);});bicim(K,m);let p=0,kr=0;
      for(const G of[K,K[0].map((_,j)=>K.map(r=>r[j]))])for(const r of G){let n=1;for(let i=1;i<=N;i++){if(i<N&&r[i]===r[i-1])n++;else{if(n>4)p+=n-2;n=1;}}const t=r.join("");for(const z of["10111010000","00001011101"])for(let i=t.indexOf(z);i>=0;i=t.indexOf(z,i+1))p+=40;}
      for(let a=0;a<N;a++)for(let b=0;b<N;b++){kr+=K[a][b];if(a&&b&&K[a][b]===K[a-1][b]&&K[a][b]===K[a][b-1]&&K[a][b]===K[a-1][b-1])p+=3;}p+=Math.floor(Math.abs(kr*20/N/N-10))*10;if(p<ep){ep=p;en=K;}
    }
    return en;
  };
})();
function karekodCiz(yazi){const K=KAREKOD(yazi);if(!K)return null;const N=K.length+8;return h("span",{class:"kkd",role:"img","aria-label":"Karekod",html:`<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges"><rect width="${N}" height="${N}" fill="#fff"/><path fill="#111" d="${K.flatMap((r,y)=>r.map((v,x)=>v?`M${x+4} ${y+4}h1v1h-1z`:"")).join("")}"/></svg>`});}

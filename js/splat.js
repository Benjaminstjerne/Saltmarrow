// ===== SPLAT: a tiny software renderer for set pieces =====
// Pieces are modelled in world space (x,y in tiles, z in screen pixels up) out of spheres,
// capsules (tubes) and flat polygons. Every pixel gets a depth and a normal, is lit from
// the upper left, then posterised with an ordered dither and outlined, so large objects
// read as solid, carved things instead of flat shapes.
// Projection matches the game: screen = (ax+(x-y)*16, ay+(x+y)*8-z).
const SPL_S=13.8564,SPL_Z=0.57735,SPL_L=(()=>{const v=[-0.62,-0.44,0.65],l=Math.hypot(...v);return v.map(a=>a/l)})();
const BAYER4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// materials: a ambient, d diffuse, s specular, p spec power, t texture amplitude, k texture kind
const MAT={
  bone:{a:70,d:175,s:30,p:14,t:16,k:'pore'},
  oldbone:{a:52,d:150,s:14,p:10,t:22,k:'pore'},
  ivory:{a:95,d:160,s:45,p:20,t:8,k:'pore'},
  wood:{a:26,d:84,s:10,p:8,t:20,k:'grain'},
  drywood:{a:44,d:110,s:8,p:6,t:24,k:'grain'},
  rot:{a:18,d:62,s:6,p:6,t:22,k:'grain'},
  rock:{a:46,d:130,s:8,p:6,t:26,k:'rock'},
  pale:{a:80,d:150,s:12,p:8,t:22,k:'rock'},
  dark:{a:18,d:60,s:10,p:10,t:14,k:'rock'},
  flesh:{a:34,d:120,s:70,p:22,t:18,k:'flesh'},
  heart:{a:58,d:150,s:120,p:26,t:16,k:'flesh'},
  gut:{a:22,d:96,s:90,p:30,t:14,k:'flesh'},
  metal:{a:20,d:90,s:120,p:28,t:10,k:'rock'},
  cloth:{a:96,d:120,s:0,p:1,t:14,k:'weave'},
  rag:{a:60,d:110,s:0,p:1,t:22,k:'weave'},
  pitch:{a:8,d:34,s:20,p:20,t:6,k:'rock'},
  salt:{a:120,d:130,s:60,p:16,t:16,k:'rock'},
  glass:{a:30,d:60,s:200,p:40,t:4,k:'rock'},
  shroud:{a:110,d:110,s:0,p:1,t:10,k:'weave'},
};
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function SPL(W,H,ax,ay){const N=W*H;
  const S={W,H,ax,ay,Z:new Float32Array(N).fill(-1e9),V:new Float32Array(N),A:new Uint8Array(N),I:new Uint16Array(N),id:1,ground:true};
  S.P=(x,y,z)=>[ax+(x-y)*16,ay+(x+y)*8-(z||0)];
  S.D=(x,y,z)=>(x+y)*SPL_S+(z||0)*SPL_Z;
  S.world=(sx,sy,d)=>{const A=(sx-ax)/16,q=sy-ay,Ss=(d+SPL_Z*q)/(SPL_S+8*SPL_Z);return [(Ss+A)/2,(Ss-A)/2,8*Ss-q]};
  S.tex=(m,x,y,z)=>{const k=m.k;let n=0;
    if(k==='pore'){n=vnoise(x*9+z*0.05,y*9-z*0.11,7)-0.5;if(hash(Math.floor(x*40),Math.floor(y*40)+Math.floor(z*1.3)*131,3)>0.93)n-=0.9}
    else if(k==='grain'){n=(vnoise((x+y)*2.5,z*0.9,11)-0.5)*1.2+(Math.sin(z*1.7+vnoise(x*3,y*3,2)*6)>0.75?-0.6:0)}
    else if(k==='rock'){n=vnoise(x*5+z*0.07,y*5,13)-0.5+(vnoise(x*14,y*14+z*0.2,5)-0.5)*0.6}
    else if(k==='flesh'){n=Math.sin((x*7+y*5)+z*0.3+vnoise(x*4,y*4,9)*5)*0.5}
    else if(k==='weave'){n=((Math.floor(z)+Math.floor((x-y)*16))&1)?0.2:-0.2;n+=vnoise(x*6,y*6+z*0.1,3)-0.5}
    return n*m.t};
  // write one shaded pixel
  S.put=(px,py,d,nx,ny,nz,m,id,x,y,z,flat)=>{if(px<0||py<0||px>=W||py>=H)return;const i=py*W+px;if(d<=S.Z[i])return;
    let v;if(flat!=null)v=flat;else{const lam=Math.max(0,nx*SPL_L[0]+ny*SPL_L[1]+nz*SPL_L[2]);
      const hz=nz*2*(nx*SPL_L[0]+ny*SPL_L[1]+nz*SPL_L[2])-SPL_L[2];// reflection toward viewer
      v=m.a+m.d*lam+(m.s?m.s*Math.pow(Math.max(0,hz),m.p):0);if(m.t)v+=S.tex(m,x,y,z);
      if(m.fn)v=m.fn(v,x,y,z,nx,ny,nz)}
    S.Z[i]=d;S.V[i]=v;S.A[i]=1;S.I[i]=id};
  // sphere; rough>0 makes a lumpy outline (stone, tumours); o.bury=false lets it hang below ground
  S.sphere=(x,y,z,r,m,o)=>{o=o||{};const [cx_,cy_]=S.P(x,y,z),dc=S.D(x,y,z),id=o.id||S.id,rough=o.rough||0,seed=o.seed||0,sq=o.sq||1;
    const R=r*(1+rough*0.6);for(let py=Math.floor(cy_-R*sq-1);py<=cy_+R*sq+1;py++)for(let px=Math.floor(cx_-R-1);px<=cx_+R+1;px++){
      const dx=(px+0.5-cx_)/r,dy=(py+0.5-cy_)/(r*sq);let d2=dx*dx+dy*dy;
      if(rough){const a=Math.atan2(dy,dx);const k=1+rough*(vnoise(a*2.2+seed,seed*1.7,seed+3)-0.5)*1.6;d2/=k*k}
      if(d2>1)continue;const nz=Math.sqrt(1-d2);
      const up=z/0.866+r*(-dy*0.866+nz*0.5);if(S.ground&&o.bury!==false&&up<-0.5)continue;
      const d=dc+nz*r,w=S.world(px+0.5,py+0.5,d);S.put(px,py,d,dx,dy,nz,m,id,w[0],w[1],w[2],o.flat)}};
  // tube from a to b, radius r0->r1
  S.tube=(a,b,r0,r1,m,o)=>{const pa=S.P(...a),pb=S.P(...b),len=Math.hypot(pb[0]-pa[0],pb[1]-pa[1]);const n=Math.max(1,Math.ceil(len/Math.max(0.6,Math.min(r0,r1)*0.45)));
    for(let i=0;i<=n;i++){const t=i/n;S.sphere(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r0+(r1-r0)*t,m,o)}};
  // a polyline of tubes: pts [[x,y,z,r],...]
  S.limb=(pts,m,o)=>{for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1];S.tube([a[0],a[1],a[2]],[b[0],b[1],b[2]],a[3],b[3],m,o)}};
  // flat convex polygon; verts [[x,y,z],...]; o.two lets back faces show (planks, sails)
  S.poly=(vs,m,o)=>{o=o||{};const id=o.id||S.id;const sp=vs.map(v=>{const p=S.P(...v);return [p[0],p[1],S.D(...v)]});
    const e1=[sp[1][0]-sp[0][0],sp[1][1]-sp[0][1],sp[1][2]-sp[0][2]],e2=[sp[2][0]-sp[0][0],sp[2][1]-sp[0][1],sp[2][2]-sp[0][2]];
    // depth plane d = A*sx + B*sy + C; its normal in camera space is (-A,-B,1)
    const det=e1[0]*e2[1]-e1[1]*e2[0];if(Math.abs(det)<1e-6)return;const Ad=(e1[2]*e2[1]-e2[2]*e1[1])/det,Bd=(e2[2]*e1[0]-e1[2]*e2[0])/det,Cd=sp[0][2]-Ad*sp[0][0]-Bd*sp[0][1];
    const nl=Math.hypot(Ad,Bd,1),nx=-Ad/nl,ny=-Bd/nl,nz=1/nl;
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of sp){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
    for(let py=Math.floor(y0);py<=Math.ceil(y1);py++)for(let px=Math.floor(x0);px<=Math.ceil(x1);px++){const X=px+0.5,Y=py+0.5;let inside=true,sg=0;
      for(let i=0;i<sp.length;i++){const a=sp[i],b=sp[(i+1)%sp.length],c=(b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]);if(Math.abs(c)<1e-9)continue;const s=c>0?1:-1;if(!sg)sg=s;else if(s!==sg){inside=false;break}}
      if(!inside)continue;const d=Ad*X+Bd*Y+Cd,w=S.world(X,Y,d);if(o.clip&&!o.clip(w[0],w[1],w[2]))continue;S.put(px,py,d+(o.bias||0),nx,ny,nz,m,id,w[0],w[1],w[2],o.flat)}};
  // quad strip surface: grid of points [i][j] -> world, holes(i,j) skips cells
  S.surf=(G,m,o)=>{o=o||{};for(let i=0;i+1<G.length;i++)for(let j=0;j+1<G[i].length;j++){if(o.hole&&o.hole(i,j))continue;
    const mm=o.mat?o.mat(i,j)||m:m;S.poly([G[i][j],G[i+1][j],G[i+1][j+1]],mm,o);S.poly([G[i][j],G[i+1][j+1],G[i][j+1]],mm,o)}};
  // thin line (rope, rigging) with depth, flat value
  S.line=(a,b,v,o)=>{o=o||{};const pa=S.P(...a),pb=S.P(...b),n=Math.ceil(Math.max(Math.abs(pb[0]-pa[0]),Math.abs(pb[1]-pa[1])))+1,sag=o.sag||0;
    for(let i=0;i<=n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t-sag*4*t*(1-t);const p=S.P(x,y,z);
      S.put(Math.floor(p[0]),Math.floor(p[1]),S.D(x,y,z)+0.3,0,0,1,null,o.id||S.id,x,y,z,v)}};
  // single flat pixel at world position (details: eyes, drips)
  S.dot=(x,y,z,v,w,h)=>{const p=S.P(x,y,z),d=S.D(x,y,z)+2;for(let j=0;j<(h||1);j++)for(let i=0;i<(w||1);i++)S.put(Math.floor(p[0])+i,Math.floor(p[1])+j,d,0,0,1,null,S.id,x,y,z,v)};
  // finish: inner contour lines at depth breaks, silhouette outline, posterise with ordered dither
  S.done=(c,o)=>{o=o||{};const g=c.getContext('2d'),img=g.createImageData(W,H),dd=img.data,Z=S.Z,V=S.V,A=S.A,I=S.I;const out=new Float32Array(V);
    const lv=o.levels||[10,34,62,92,124,158,194,230,252];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!A[i])continue;let v=V[i];
      // contour: a nearer neighbour above/left by a margin draws a dark seam on the far side
      const nb=[x>0?i-1:-1,x<W-1?i+1:-1,y>0?i-W:-1,y<H-1?i+W:-1];let edge=false,seam=false,rim=false;
      for(let k=0;k<4;k++){const j=nb[k];if(j<0||!A[j]){edge=true;if(k===2||k===0)rim=true;continue}if(Z[j]-Z[i]>(o.seam||5)&&(I[j]!==I[i]||Z[j]-Z[i]>12))seam=true}
      if(seam)v=v*0.42;else if(edge)v=rim&&v>120?Math.min(255,v+14):Math.min(v*0.5,40);
      out[i]=v}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!A[i])continue;let v=Math.max(0,Math.min(255,out[i]));
      // ordered dither between the two nearest levels
      let k=0;while(k<lv.length-2&&v>lv[k+1])k++;const a=lv[k],b=lv[k+1],f=(v-a)/(b-a),th=(BAYER4[(y&3)*4+(x&3)]+0.5)/16;v=f>th?b:a;
      const p=i*4;dd[p]=dd[p+1]=dd[p+2]=v;dd[p+3]=255}
    g.putImageData(img,0,0);return c};
  return S}
// make a set-piece canvas with the splat renderer; fn(S) models it. extra2d(g,P) may add 2D details after.
function splatCanvas(W,H,ax,ay,fn,extra2d,o){W=Math.ceil(W/16)*16;const c=mkC(W,H),S=SPL(W,H,ax,ay);fn(S);S.done(c,o);
  if(extra2d){const g=c.getContext('2d');extra2d(g,S.P,S)}
  c._ax=ax;c._ay=ay;c._strips=stripsOf(c);return c}

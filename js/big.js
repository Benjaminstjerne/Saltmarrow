// ===== BIG SET PIECES: ships, wrecks, the Rift, the Brow, a beached leviathan =====
// A set piece is drawn once into a canvas and rendered in 16px vertical strips, each strip
// depth-sorted against the world by the footprint tiles under it, so people can walk
// both in front of and behind it.
// Coordinates inside a piece: P(x,y,z) projects a world point relative to the anchor tile
// (o.x,o.y) — x,y in tiles (tile centre = +0.5), z in pixels up.
const BIG={};
function bigCanvas(W,H,ax,ay,fn,live){const c=mkC(W,H),g=c.getContext('2d');
  const P=(x,y,z)=>[ax+(x-y)*16,ay+(x+y)*8-(z||0)];
  fn(g,P);if(!live)crisp(c);c._ax=ax;c._ay=ay;c._strips=live?fullStrips(W,H):stripsOf(c);return c}
// hard alpha edges keep the pixel look
function crisp(c){const g=c.getContext('2d'),id=g.getImageData(0,0,c.width,c.height),d=id.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>110?255:0;g.putImageData(id,0,0)}
function stripsOf(c){const g=c.getContext('2d'),W=c.width,H=c.height,d=g.getImageData(0,0,W,H).data,out=[];
  for(let s=0;s*16<W;s++){let y0=H,y1=-1;for(let y=0;y<H;y++){for(let x=s*16;x<Math.min(W,s*16+16);x++)if(d[(y*W+x)*4+3]){if(y<y0)y0=y;y1=y;break}}
    out.push(y1<0?null:{y0,y1:y1+1})}return out}
function fullStrips(W,H){const out=[];for(let s=0;s*16<W;s++)out.push({y0:0,y1:H});return out}
const BP={// tiny drawing helpers shared by the pieces
  poly(g,pts,v){g.fillStyle=typeof v==='string'?v:gr(v);g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fill()},
  line(g,a,b,v,w){g.strokeStyle=gr(v);g.lineWidth=w||1;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()},
  px(g,p,v,w,h){g.fillStyle=gr(v);g.fillRect(Math.round(p[0]),Math.round(p[1]),w||1,h||1)}
};
function bigGet(o,part,t){// cached canvas for a piece part (live pieces redraw ~12 times a second)
  const K=BIG[o.k],key='B'+o.k+'_'+(o.v||0)+'_'+(o.seed||0)+'_'+part;
  if(K.anim){const n=K.anim.n,f=(Math.floor(t*K.anim.fps+(o.ph||0)*n)%n+n)%n,k=key+'_f'+f;return ART.cache[k]||ART.put(k,K.make(o,part,f))}
  if(K.live){let c=ART.cache[key];const f=Math.floor(t*12);if(c&&c._f===f)return c;
    if(c){const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);K.draw(g,o,part,t,c);c._f=f;return c}
    c=K.make(o,part,t);c._f=f;return ART.put(key,c)}
  return ART.cache[key]||ART.put(key,K.make(o,part,0))}

// build every set piece of the map just entered, one part at a time, while the title banner is up,
// so nothing has to be built mid-walk when it first comes into view
function bigWarm(){if(!M)return;const id=M.id,q=[];
  for(const o of M.def.big||[]){const K=BIG[o.k];if(!K||K.live)continue;
    for(const pp of K.parts(o)){if(K.anim)for(let f=0;f<K.anim.n;f++)q.push([o,pp.part,f/K.anim.fps]);else q.push([o,pp.part,0])}}
  const step=()=>{if(!M||M.id!==id||!q.length)return;const [o,part,t]=q.shift();try{bigGet(o,part,t)}catch(e){}setTimeout(step,12)};
  setTimeout(step,30)}

// ---------------------------------------------------------------- SHIPS
// A hull is modelled as a real surface: stations along the keel, each a U-shaped section,
// planked, waled and pierced with gunports. The same builder serves the moored ships and the wreck.
function hullModel(o){// o: L length, B half-beam, yc centre line, zg freeboard, zb keel depth, roll, pitch, px pivot x
  const L=o.L,B=o.B,yc=o.yc,zb=o.zb==null?-10:o.zb,roll=o.roll||0,pitch=o.pitch||0,pvx=o.px||0,NI=o.NI||Math.round(L*5),NJ=10;
  const w=t=>t<0.08?B*(0.78+t*2.4):t>0.56?B*Math.pow(Math.max(0,1-Math.pow((t-0.56)/0.44,2)),0.62):B*(0.97+0.03*Math.sin(t*3));
  const zg=t=>o.zg+(t<0.3?(0.3-t)*o.sternRise:0)+(t>0.7?Math.pow((t-0.7)/0.3,1.6)*o.bowRise:0);
  const T=(x,y,z)=>{// roll about the keel line, then pitch about the pivot
    let dy=y-yc,dz=z;const cr=Math.cos(roll),sr=Math.sin(roll);[dy,dz]=[dy*cr-dz*sr*0.0625,dy*sr*16+dz*cr];
    let dx=x-pvx;const cp=Math.cos(pitch),sp=Math.sin(pitch);[dx,dz]=[dx*cp-dz*sp/22,dx*sp*22+dz*cp];return [pvx+dx,yc+dy,dz]};
  const sec=(t,side,a)=>{const x=o.x0+t*L,wt=w(t),zt=zg(t),fa=Math.min(1,a*1.5);let y=yc+side*wt*Math.sin(fa*Math.PI/2)*(a>0.8?1-(a-0.8)*0.25:1);if(t>0.97)y=yc+side*wt*a;return [x,y,zb+(zt-zb)*a]};
  return {L,B,yc,w,zg,T,sec,NI,NJ,
    side(S,side,mat,op){const G=[];for(let i=0;i<=NI;i++){const t=i/NI,row=[];for(let j=0;j<=NJ;j++)row.push(T(...sec(t,side,j/NJ)));G.push(row)}S.surf(G,mat,op);return G},
    deck(S,mat,dz,op){for(let i=0;i<NI;i++){const t0=i/NI,t1=(i+1)/NI,a=sec(t0,-1,0.92),b=sec(t1,-1,0.92),c=sec(t1,1,0.92),d=sec(t0,1,0.92);
      const z0=zg(t0)-dz,z1=zg(t1)-dz;S.poly([T(a[0],a[1],z0),T(b[0],b[1],z1),T(c[0],c[1],z1),T(d[0],d[1],z0)],mat,op)}},
    transom(S,mat,op){const pts=[];for(let j=0;j<=NJ;j++)pts.push(T(...sec(0,-1,j/NJ)));for(let j=NJ;j>=0;j--)pts.push(T(...sec(0,1,j/NJ)));
      for(let j=0;j<NJ;j++){S.poly([pts[j],pts[j+1],pts[2*NJ+1-j-1],pts[2*NJ+1-j]],mat,op)}},
    rail(S,mat,r,op){for(const s of [-1,1]){const pts=[];for(let i=0;i<=NI;i++){const p=T(...sec(i/NI,s,1));pts.push([p[0],p[1],p[2]+1,r])}S.limb(pts,mat,op)}},
    at(t,side,a,dz){const p=sec(t,side,a);return T(p[0],p[1],p[2]+(dz||0))}}}
// hull planking: strakes, wales, gunports, grime at the waterline
function hullMat(base,o){o=o||{};return Object.assign({},base,{fn:(v,x,y,z)=>{
  const zz=z;if(((zz+60)%4.2)<0.9)v*=0.62;
  if(o.wales)for(const wz of o.wales)if(Math.abs(zz-wz)<1.6)v=v*0.35+6;
  if(o.ports&&Math.abs(zz-o.ports)<2.6&&o.x0!=null){const u=(x-o.x0)/o.L;const f=((x-o.x0)*1.7)%1;if(u>0.14&&u<0.82&&f>0.35&&f<0.72)v=Math.abs(zz-o.ports)<1.8?8:v*0.6}
  if(zz<5){v*=0.55+zz/11;if(hash(Math.floor(x*40),Math.floor(zz*2)+Math.floor(y*40)*7,5)>0.9)v=170}
  return v}})}
BIG.ship={
  parts(o){const L=o.len||12,blk=[];for(let x=0;x<=L;x++)for(let y=-1;y<=1;y++)blk.push([o.x+x,o.y+y]);return [{part:0,blk}]},
  lights(o){const L=o.len||12;return [{x:o.x,y:o.y,r:2.2,i:0.7},{x:o.x+Math.round(L*0.5),y:o.y,r:1.2,i:0.35},{x:o.x+Math.round(L*0.5),y:o.y,r:2.6,i:0.3,dy:-90,win:1}]},
  make(o){const L=o.len||12,v=o.v||0,sd=97+(o.seed||0)*13+v;
    const H=hullModel({L:L+0.4,B:v===2?1.15:1.3,yc:0.5,zg:v===2?26:32,zb:-6,x0:0.1,sternRise:v===2?20:34,bowRise:12});
    const masts=v===0?[[0.24,124],[0.5,150],[0.75,128]]:v===1?[[0.34,136],[0.66,124]]:[[0.55,118]];
    return splatCanvas((L+8)*16+64,420,128,300,S=>{const r=rnd(sd);
      const WOOD=v===2?MAT.rot:MAT.drywood,HM=hullMat(WOOD,{wales:v===2?[9,19]:[8,20,28],ports:v===0?15:v===1?14:null,x0:0.1,L:L+0.4});
      for(const s of [-1,1])H.side(S,s,HM,{id:10});H.transom(S,MAT.drywood,{id:11});H.deck(S,{a:40,d:90,s:4,p:4,t:14,k:'grain'},3,{id:12});H.rail(S,MAT.drywood,1.3,{id:13});
      // stern castle: a raised cabin with windows, a lantern
      const sc=v===2?0.14:0.2,cx0=0.1,cx1=0.1+(L+0.4)*sc,zt=H.zg(0)-3,ch=v===2?12:18;
      const CW=Object.assign({},MAT.drywood,{fn:(v,x,y,z)=>{const u=(x-cx0)/(cx1-cx0);if(z>zt+ch*0.45&&z<zt+ch*0.75&&((u*5)%1)>0.25&&((u*5)%1)<0.7)return z<zt+ch*0.55?150:14;if(((z+60)%4.2)<0.8)v*=0.7;return v}});
      for(const s of [-1,1]){const y=0.5+s*0.95;S.poly([[cx0,y,zt],[cx1,y,zt],[cx1,y,zt+ch],[cx0,y,zt+ch+4]],CW,{id:14})}
      S.poly([[cx1,-0.45,zt],[cx1,1.45,zt],[cx1,1.45,zt+ch],[cx1,-0.45,zt+ch]],MAT.wood,{id:14});
      S.poly([[cx0,-0.45,zt+ch+4],[cx1,-0.45,zt+ch],[cx1,1.45,zt+ch],[cx0,1.45,zt+ch+4]],{a:50,d:100,s:4,p:4,t:12,k:'grain'},{id:15});
      for(let i=0;i<=6;i++){const x=cx0+(cx1-cx0)*i/6;for(const y of [-0.42,1.42])S.tube([x,y,zt+ch+4-4*i/6],[x,y,zt+ch+9-4*i/6],0.7,0.7,MAT.drywood,{id:16})}for(const y of [-0.42,1.42])S.tube([cx0,y,zt+ch+9],[cx1,y,zt+ch+5],0.8,0.8,MAT.drywood,{id:16});
      // masts, tops, yards and canvas
      for(const [t,h] of masts){const x=0.1+t*(L+0.4),z0=H.zg(t)-3;S.tube([x,0.5,z0],[x,0.5,z0+h],2.8,1.3,MAT.drywood,{id:20});
        S.poly([[x-0.25,0.2,z0+h*0.56],[x+0.25,0.2,z0+h*0.56],[x+0.25,0.8,z0+h*0.56],[x-0.25,0.8,z0+h*0.56]],MAT.wood,{id:21});
        const yards=v===2?[0.5,0.78]:[0.42,0.64,0.84];yards.forEach((f,k)=>{const z=z0+h*f,sp=(v===2?1.5:1.7)-k*0.35;S.tube([x,0.5-sp,z],[x,0.5+sp,z],1.4,1.4,MAT.drywood,{id:22});
          if(v===1){// rotten canvas hanging in rags
            const G=[];const N=10,Mh=7,drop=(yards[k+1]?(yards[k+1]-f):0.2)*h*0.9+10;for(let i=0;i<=N;i++){const u=i/N,row=[];for(let j=0;j<=Mh;j++){const a=j/Mh;row.push([x+0.18*Math.sin(Math.PI*u)*a+0.05,0.5-sp*0.95+u*sp*1.9,z-1-a*drop])}G.push(row)}
            S.surf(G,MAT.rag,{id:23+k,hole:(i,j)=>hash(i,j+k*9,sd)>0.8||(j>=4&&hash(i,k,sd+1)>0.55)})}
          else{for(let i=0;i<=16;i++){const yy=0.5-sp*0.9+i/16*sp*1.8;S.sphere(x+0.05,yy,z-2.2,1.6+hash(i,k,sd)*1.0+Math.sin(i/16*Math.PI)*0.8,MAT.cloth,{id:24,bury:false})}}// sail furled on the yard
        });
        // shrouds: ladders of rope to the rails
        for(const s of [-1,1])for(let k=0;k<4;k++){const a=H.at(t-0.03+k*0.02,s,1,1);S.line([x,0.5,z0+h*0.58],a,62,{sag:0})}
      }
      // stays and bowsprit
      const bow=H.at(1,1,1,0),bs0=[bow[0]-0.2,0.5,bow[2]+2],bs1=[bow[0]+1.9,0.5,bow[2]+20];S.tube(bs0,bs1,2.2,1.0,MAT.drywood,{id:30});
      for(let k=0;k<masts.length;k++){const [t,h]=masts[k],x=0.1+t*(L+0.4),z0=H.zg(t)-3;S.line([x,0.5,z0+h],k+1<masts.length?[0.1+masts[k+1][0]*(L+0.4),0.5,H.zg(masts[k+1][0])+masts[k+1][1]*0.6]:bs1,70,{sag:3});
        S.line([x,0.5,z0+h*0.9],[0.15,0.5,H.zg(0)+ch],66,{sag:2})}
      // figurehead: a drowned woman, arms bound behind her, leaning out over the water
      {const fx=bow[0]+0.15,fz=bow[2]-2;S.tube([fx-0.2,0.5,fz-10],[fx+0.25,0.5,fz+2],2.4,2.0,MAT.ivory,{id:31});S.sphere(fx+0.33,0.5,fz+5,2.6,MAT.ivory,{id:31});
        S.tube([fx+0.3,0.5,fz+5],[fx+0.0,0.5,fz-6],1.4,0.8,MAT.rag,{id:32})}
      // deck furniture: hatches, a capstan, barrels, a ship's boat on davits
      for(let k=0;k<3;k++){const t=0.3+k*0.18,x=0.1+t*(L+0.4),z=H.zg(t)-3;S.poly([[x-0.3,0.25,z+1],[x+0.3,0.25,z+1],[x+0.3,0.75,z+1],[x-0.3,0.75,z+1]],MAT.pitch,{id:33})}
      {const x=0.1+0.62*(L+0.4),z=H.zg(0.62)-3;S.tube([x,0.5,z],[x,0.5,z+7],2.6,2.6,MAT.wood,{id:34})}
      for(let k=0;k<3;k++){const x=0.1+(0.82+k*0.035)*(L+0.4);S.tube([x,0.1+k*0.1,H.zg(0.82)-3],[x,0.1+k*0.1,H.zg(0.82)+5],2.4,2.4,MAT.wood,{id:35})}
      if(v===2){// the bone-whaler: great ribs lashed along her flank, skulls along the rail, a jawbone arch over the deck
        for(let k=0;k<9;k++){const t=0.18+k*0.08;const a=H.at(t,1,0.35),b=H.at(t,1,1,8),c=H.at(t+0.02,0.6,1,18);S.limb([[a[0],a[1]+0.1,a[2],2.4],[b[0],b[1]+0.15,b[2],2.0],[c[0],c[1],c[2],1.4]],k%3?MAT.bone:MAT.oldbone,{id:40+k})}
        for(let k=0;k<6;k++){const p=H.at(0.24+k*0.11,1,1,-2);S.sphere(p[0],p[1]+0.12,p[2],2.6,MAT.bone,{id:50,bury:false})}
        const x=0.1+0.35*(L+0.4),z=H.zg(0.35)-3;for(const s of [-1,1]){const pts=[];for(let i=0;i<=10;i++){const a=i/10;pts.push([x+Math.sin(a*Math.PI)*0.1,0.5+s*0.8*Math.cos(a*Math.PI/2),z+Math.sin(a*Math.PI/2)*46,2.6-a*0.8])}S.limb(pts,MAT.ivory,{id:51})}
        // try-works: the brick furnace where they boil it down
        {const x0=0.1+0.68*(L+0.4),z=H.zg(0.68)-3;S.poly([[x0-0.4,0.15,z+10],[x0+0.4,0.15,z+10],[x0+0.4,0.85,z+10],[x0-0.4,0.85,z+10]],MAT.dark,{id:52});
          for(const yy of [0.15]){S.poly([[x0-0.4,yy+0.7,z],[x0+0.4,yy+0.7,z],[x0+0.4,yy+0.7,z+10],[x0-0.4,yy+0.7,z+10]],MAT.rock,{id:52});S.poly([[x0+0.4,0.15,z],[x0+0.4,0.85,z],[x0+0.4,0.85,z+10],[x0+0.4,0.15,z+10]],MAT.rock,{id:52})}
          S.tube([x0,0.5,z+10],[x0,0.5,z+26],2,2,MAT.metal,{id:53})}}
    },(g,P)=>{const r=rnd(sd+5);
      // stern lantern and the cabin's lit window
      const sp=P(0.05,0.5,H.zg(0)+(v===2?14:22));g.fillStyle=gr(255);g.fillRect(Math.round(sp[0])-1,Math.round(sp[1])-3,3,4);g.fillStyle=gr(40);g.fillRect(Math.round(sp[0])-1,Math.round(sp[1])-4,3,1);
      const wp=P(0.1+(L+0.4)*0.1,1.46,H.zg(0)+4);g.fillStyle=gr(230);g.fillRect(Math.round(wp[0]),Math.round(wp[1])-6,3,3);g.fillRect(Math.round(wp[0])+5,Math.round(wp[1])-8,3,3);
      // the waterline: a broken seam of foam and floating weed
      for(let i=0;i<120;i++){const t=r(),s=r()<0.6?1:-1,p=H.at(t,s,0.62);const q=P(p[0],p[1]+s*0.06,0);g.fillStyle=gr(r()<0.6?210:60);g.fillRect(Math.round(q[0]),Math.round(q[1])+(r()<0.5?0:1),r()<0.3?2:1,1)}
      // gulls
      for(let i=0;i<3;i++){const p=P(0.1+(0.2+r()*0.6)*(L+0.4),0.5,H.zg(0.5)+20+r()*60);g.fillStyle=gr(235);g.fillRect(Math.round(p[0])-2,Math.round(p[1]),2,1);g.fillRect(Math.round(p[0])+1,Math.round(p[1]),2,1);g.fillRect(Math.round(p[0]),Math.round(p[1])+1,1,1)}
    })}
};

BIG.wreck={
  parts(o){const w=o.w,h=o.h,far=[],near=[];
    for(let x=-1;x<=w;x++)far.push([o.x+x,o.y-1]);for(let y=0;y<h;y++)far.push([o.x-1,o.y+y]);
    for(let x=-1;x<=w;x++){if(x>=2&&x<=6)continue;near.push([o.x+x,o.y+h])}
    for(let y=0;y<h;y++)near.push([o.x+w,o.y+y]);// bow end
    for(let x=1;x<=2;x++)for(let y=1;y<h-1;y++)near.push([o.x+w+x,o.y+y]);
    return [{part:'far',blk:far},{part:'near',blk:near}]},
  lights(o){return [{x:o.x+1,y:o.y+1,r:1.6,i:0.45}]},
  // the Merriwether: driven up the beach on her keel, her near side stove in so you can walk into her
  make(o,part){const w=o.w,h=o.h,sd=55;
    const H=hullModel({L:w+3.2,B:h/2+0.55,yc:h/2,zg:62,zb:-30,x0:-1.0,sternRise:14,bowRise:40,NI:Math.round((w+3)*4)});
    const gapA=(2-(-1.0))/(w+3.2),gapB=(7.2-(-1.0))/(w+3.2);
    const W=(w+h+8)*16+64,ax=(h+4)*16,ay=230;
    return splatCanvas(W,ay+(w+h+6)*8+40,ax,ay,S=>{const r=rnd(sd+(part==='far'?0:3)),clip={clip:(x,y,z)=>z>-0.5};
      const HM=hullMat({a:40,d:118,s:6,p:6,t:26,k:'grain'},{wales:[14,34,50],ports:24,x0:-1.0,L:w+3.2});
      const frame=(t,side,top,id)=>{const pts=[];for(let k=0;k<=10;k++){const a=k/10;if(a>top)break;const p=H.at(t,side,a);pts.push([p[0],p[1]-side*0.12,p[2],2.4-a*0.8])}if(pts.length>1)S.limb(pts,MAT.oldbone,{id,bury:true})};
      if(part==='far'){
        // the far side: tall, sprung, planks gone in patches so her frames show through
        H.side(S,-1,HM,Object.assign({id:10,hole:(i,j)=>{const t=i/H.NI;if(t>0.86)return true;return hash(i>>1,j>>1,sd)>0.8&&j>2&&j<9}},clip));
        for(let i=2;i<H.NI*0.86;i+=3)frame(i/H.NI,-1,0.98,11);
        H.transom(S,HM,{id:12,clip:(x,y,z)=>z>-0.5&&z<26+Math.abs(Math.sin(y*2.7))*22+hash(Math.floor(y*3),1,sd)*10});
        // the stern castle has slumped; its broken gallery still leans out
        {const p=H.at(0,-1,1),q=H.at(0,1,1);S.tube([p[0],p[1]+0.3,p[2]],[p[0]-0.3,p[1]+0.4,p[2]+26],2.6,1.8,MAT.rot,{id:13});S.tube([q[0],q[1]-0.6,q[2]-8],[q[0]-0.2,q[1]-0.8,q[2]+18],2.6,1.6,MAT.rot,{id:13})}
        // the mainmast, snapped, still standing at a drunken angle
        const mb=[-1+(w+3.2)*0.45,h/2,0],mt=[mb[0]+1.4,mb[1]-1.9,112];S.tube(mb,mt,3.6,2.4,MAT.drywood,{id:20});
        for(let i=0;i<5;i++)S.tube(mt,[mt[0]+(r()-0.5)*0.3,mt[1]+(r()-0.5)*0.3,mt[2]+4+r()*7],1.2,0.4,MAT.drywood,{id:20});
        const yd=[mb[0]+(mt[0]-mb[0])*0.72,mb[1]+(mt[1]-mb[1])*0.72,mb[2]+(mt[2]-mb[2])*0.72];S.tube([yd[0]+0.2,yd[1]-1.7,yd[2]-10],[yd[0]-0.2,yd[1]+1.7,yd[2]+8],1.7,1.7,MAT.drywood,{id:21});
        // torn sail hanging off the yard
        {const G=[];for(let i=0;i<=8;i++){const u=i/8,row=[];for(let j=0;j<=8;j++){const a=j/8;row.push([yd[0]+0.12*Math.sin(Math.PI*u)*a,yd[1]-1.6+u*3.2,yd[2]-10+u*18-2-a*(26+18*Math.sin(u*7))])}G.push(row)}
          S.surf(G,MAT.rag,{id:22,hole:(i,j)=>hash(i,j,sd+4)>0.78||(j>4&&hash(i,9,sd)>0.5)})}
        // the fallen foremast lying across the deck and over the far rail
        S.tube([-1+(w+3.2)*0.68,h-1.2,2],[-1+(w+3.2)*0.5,-1.5,58],2.8,2.2,MAT.rot,{id:23});
      } else {
        // the near side, stove in: low jagged planking with a breach you can walk through
        H.side(S,1,HM,Object.assign({id:30,hole:(i,j)=>{const t=i/H.NI;if(t>0.86)return false;if(t>gapA&&t<gapB)return j>1;const lim=3+Math.floor(hash(i,7,sd)*3);return j>lim}},clip));
        for(let i=2;i<H.NI*0.86;i+=3){const t=i/H.NI;if(t>gapA-0.03&&t<gapB+0.03){frame(t,1,0.22,31);continue}frame(t,1,0.6+hash(i,3,sd)*0.4,31)}
        // the bow: whole, raised at the sky, her far cheek too
        H.side(S,-1,HM,Object.assign({id:32,hole:(i,j)=>i/H.NI<0.86},clip));for(const sg of [-1,1]){const pts=[];for(let i=Math.floor(H.NI*0.84);i<=H.NI;i++){const p=H.at(i/H.NI,sg,1,1);pts.push([p[0],p[1],p[2],1.5])}S.limb(pts,MAT.drywood,{id:33})}
        const bow=H.at(1,1,1,0),bs0=[bow[0]-0.4,h/2,bow[2]],bs1=[bow[0]+1.6,h/2,bow[2]+34];S.tube(bs0,bs1,2.6,1.2,MAT.drywood,{id:34});
        for(let i=0;i<3;i++)S.tube(bs1,[bs1[0]+0.2+r()*0.2,bs1[1]+(r()-0.5)*0.3,bs1[2]+3+r()*5],0.9,0.3,MAT.drywood,{id:34});
        // figurehead: a saint with no face, hands folded, streaked with weed
        {const fx=bow[0]+0.1,fz=bow[2]-6;S.tube([fx-0.25,h/2,fz-14],[fx+0.25,h/2,fz+4],3.2,2.6,MAT.ivory,{id:35});S.sphere(fx+0.35,h/2,fz+9,3.2,MAT.ivory,{id:35})}
        // spilled cargo on the sand by the breach
        for(let i=0;i<5;i++){const x=1.8+r()*4.6,y=h+0.4+r()*0.6;S.tube([x,y,0],[x,y,6],2.6,2.6,MAT.wood,{id:36})}
        for(let i=0;i<4;i++){const x=1.6+r()*5,y=h+0.5+r()*0.5;S.tube([x,y,0.5],[x+0.6,y+0.2*(r()-0.5),0.5],1.2,1.0,MAT.drywood,{id:37})}
      }
    },(g,P)=>{const r=rnd(sd+11);
      if(part==='far'){// the hanged sailor on the yard, and gulls on the broken stern
        const mb=[-1+(w+3.2)*0.45,h/2,0],mt=[mb[0]+1.4,mb[1]-1.9,112],yd=[mb[0]+(mt[0]-mb[0])*0.72,mb[1]+(mt[1]-mb[1])*0.72,mb[2]+(mt[2]-mb[2])*0.72];
        const rp=P(yd[0]-0.1,yd[1]+1.2,yd[2]+3);g.fillStyle=gr(170);g.fillRect(Math.round(rp[0]),Math.round(rp[1]),1,26);
        const b=[Math.round(rp[0]),Math.round(rp[1])+26];g.fillStyle=gr(220);g.fillRect(b[0]-1,b[1],3,3);g.fillStyle=gr(90);g.fillRect(b[0]-2,b[1]+3,5,9);g.fillStyle=gr(140);g.fillRect(b[0]-1,b[1]+12,1,7);g.fillRect(b[0]+1,b[1]+12,1,6);g.fillStyle=gr(10);g.fillRect(b[0],b[1]+1,1,1);
        for(let i=0;i<4;i++){const p=P(-0.6+i*0.25,-0.2+i*0.6,72+i*3);g.fillStyle=gr(235);g.fillRect(Math.round(p[0])-1,Math.round(p[1])-2,3,2);g.fillRect(Math.round(p[0])+1,Math.round(p[1])-3,1,1)}}
      else{// kelp in the timbers
        for(let i=0;i<18;i++){const x=-0.8+r()*(w+2),p=P(x,h+0.55,10+r()*14);for(let k=0;k<4+r()*7;k++){g.fillStyle=gr(36+(k%2)*16);g.fillRect(Math.round(p[0]+Math.sin(k*0.6+i)),Math.round(p[1])+k,1,1)}}}
    })}
};


// ---------------------------------------------------------------- THE STATIC RIFT (live)
// A wound in the world standing in the cleft of the Brow: a jagged tear with glass-like fractures
// running off it, static boiling at its lips, another sky inside, and the beach falling upward into it.
BIG.rift={live:1,
  lights(o){return [{x:o.x,y:o.y,r:3.2,i:0.9,win:1},{x:o.x,y:o.y,r:3.4,i:0.55,dy:-70,win:1},{x:o.x,y:o.y,r:3.6,i:0.5,dy:-140,win:1},{x:o.x,y:o.y,r:3.2,i:0.45,dy:-205,win:1}]},
  parts(o){const blk=[[o.x-1,o.y],[o.x,o.y],[o.x+1,o.y],[o.x-2,o.y],[o.x+2,o.y]];for(let x=o.x-2;x<=o.x+2;x++)for(let y=o.y-2;y<o.y;y++)blk.push([x,y]);return [{part:0,blk}]},
  W:288,H:360,AX:144,AY:300,
  geo(){if(this._g)return this._g;const R=rnd(4242),H=268;
    // the lips of the tear: midpoint-displaced so they are jagged at every scale
    const lip=(sgn)=>{let pts=[[0,0],[1,0]];for(let it=0;it<6;it++){const n=[];for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1];n.push(a,[(a[0]+b[0])/2,(a[1]+b[1])/2+(R()-0.5)*0.55/Math.pow(1.8,it)])}n.push(pts[pts.length-1]);pts=n}
      return pts.map(([s,j])=>{const w=Math.pow(Math.sin(Math.PI*Math.pow(s,0.85)),0.9)*30+1;return [Math.sin(s*5.2)*7+sgn*(w+j*16),-s*H]})};
    const L=lip(-1),Rr=lip(1);
    // fractures: forked cracks running out of the lips into the air
    const cracks=[];for(let i=0;i<9;i++){const side=i%2?1:-1,s=0.12+R()*0.76,base=(side<0?L:Rr)[Math.floor(s*(L.length-1))];let p=[base[0],base[1]],a=(side<0?Math.PI:0)+(R()-0.5)*1.3;const pts=[p.slice()];
      const n=4+Math.floor(R()*6);for(let k=0;k<n;k++){a+=(R()-0.5)*0.9;const l=5+R()*12;p=[p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l*0.8];pts.push(p.slice());
        if(R()<0.35){let q=p.slice(),b=a+(R()<0.5?0.8:-0.8);const br=[q.slice()];for(let m=0;m<2+R()*3;m++){b+=(R()-0.5)*0.7;q=[q[0]+Math.cos(b)*(4+R()*8),q[1]+Math.sin(b)*(4+R()*8)];br.push(q.slice())}cracks.push({pts:br,w:0})}}
      cracks.push({pts,w:1,open:R()<0.35})}
    const stars=[];for(let i=0;i<120;i++)stars.push([(R()-0.5)*70,-R()*H,R(),R()]);
    const debris=[];for(let i=0;i<22;i++)debris.push({x:(R()-0.5)*110,ph:R(),sp:0.04+R()*0.06,k:Math.floor(R()*5),s:R()});
    const rocks=[];for(let i=0;i<26;i++)rocks.push([(R()-0.5)*4.6,-0.4-R()*2.2,R()]);
    return this._g={L,Rr,H,cracks,stars,debris,rocks}},
  // the ravine floor and its scree, rendered once with the splat renderer
  bed(){const k='riftbed';if(ART.cache[k])return ART.cache[k];const G=this.geo();
    return ART.put(k,splatCanvas(this.W,this.H,this.AX,this.AY,S=>{for(const [dx,dy,k] of G.rocks)S.sphere(0.5+dx,0.5+dy,-1,2+k*5,k>0.8?MAT.oldbone:MAT.dark,{rough:1.2,seed:Math.floor(k*99)})}))},
  make(o,part,t){const c=mkC(this.W,this.H);c._ax=this.AX;c._ay=this.AY;c._strips=fullStrips(this.W,this.H);this.draw(c.getContext('2d'),o,part,t,c);return c},
  draw(g,o,part,t,c){const G=this.geo(),P=(x,y,z)=>[this.AX+(x-y)*16,this.AY+(x+y)*8-(z||0)],base=P(0.5,0.5,0),f=Math.floor(t*12),r=rnd(f*7+3),H=G.H;
    const bx=base[0],by=base[1]-2;
    g.drawImage(this.bed(),0,0);
    // scorched, cracked ground with faint light in the cracks
    g.fillStyle='#000';g.beginPath();g.ellipse(bx,by+2,52,16,0,0,7);g.fill();
    g.strokeStyle=gr(150+60*Math.sin(t*2));g.lineWidth=1;for(let i=0;i<9;i++){const a=i/9*Math.PI*2+0.3,l=40+hash(i,4,9)*26;g.beginPath();g.moveTo(bx+Math.cos(a)*30,by+Math.sin(a)*9);
      g.lineTo(bx+Math.cos(a+0.15)*(30+l*0.5),by+Math.sin(a+0.15)*(9+l*0.15));g.lineTo(bx+Math.cos(a-0.05)*(30+l),by+Math.sin(a-0.05)*(9+l*0.3));g.stroke()}
    const J=(p,k)=>[bx+p[0]+(k?Math.sin(t*9+p[1]*0.3)*0.8:0),by+p[1]];
    const L=G.L.map(p=>J(p,1)),Rr=G.Rr.map(p=>J(p,1));
    // fractures in the air: black glass-cracks with white edges, a few pried open
    for(const cr of G.cracks){const pts=cr.pts.map(p=>J(p,0));
      if(cr.open){g.fillStyle='#000';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]-1.5):g.moveTo(p[0],p[1]-1.5));for(let i=pts.length-1;i>=0;i--)g.lineTo(pts[i][0],pts[i][1]+1.5);g.fill()}
      g.strokeStyle=gr(cr.w?235:170);g.lineWidth=1;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(Math.round(p[0])+0.5,Math.round(p[1])+0.5):g.moveTo(Math.round(p[0])+0.5,Math.round(p[1])+0.5));g.stroke()}
    // static boiling off the lips
    for(let i=0;i<520;i++){const s=r(),k=Math.floor(s*(L.length-1)),sd=r()<0.5,p=sd?L[k]:Rr[k],d=r()*r()*26;g.fillStyle=gr(r()<0.65?255:r()<0.5?150:60);g.fillRect(Math.round(p[0]+(sd?-d:d)),Math.round(p[1]+(r()-0.5)*6),r()<0.15?2:1,1)}
    // glitch blocks: torn copies of the world displaced sideways
    for(let i=0;i<5;i++){const y=by-r()*H,w=6+r()*20,x=bx+(r()-0.5)*80;g.fillStyle=gr(r()<0.5?220:30);g.fillRect(Math.round(x),Math.round(y),Math.round(w),1+(r()<0.3?1:0))}
    // the inside: black, with another sky
    g.save();g.fillStyle='#000';g.beginPath();g.moveTo(L[0][0],L[0][1]);for(const p of L)g.lineTo(p[0],p[1]);for(let i=Rr.length-1;i>=0;i--)g.lineTo(Rr[i][0],Rr[i][1]);g.closePath();g.fill();g.clip();
    for(const [x,y,b,ph] of G.stars){const yy=((y-t*4*(0.3+b))%H+H)%H;const tw=Math.sin(t*(2+b*3)+ph*9);if(tw<-0.4)continue;g.fillStyle=gr(110+b*145);g.fillRect(Math.round(bx+x),Math.round(by-yy),1,1)}
    // a slow spiral of other stars
    const gy=by-H*0.36;for(let i=0;i<140;i++){const a=i*0.21+t*0.25,rad=i*0.17;const x=bx+Math.cos(a)*rad*1.3,y=gy+Math.sin(a)*rad*0.55;g.fillStyle=gr(i<20?255:120+((i*37)%120));g.fillRect(Math.round(x),Math.round(y),1,1)}
    g.fillStyle='#fff';g.fillRect(bx-1,gy-1,3,2);
    // the eye: it opens rarely, and looks for you
    const ey=by-H*0.66,op=Math.max(0,Math.sin(t*0.35)*1.6-0.6);if(op>0){const ew=16,eh=6*Math.min(1,op);g.fillStyle=gr(225);g.beginPath();g.ellipse(bx,ey,ew,eh,0,0,7);g.fill();
      g.fillStyle='#000';g.beginPath();g.ellipse(bx+Math.sin(t*0.9)*5,ey,3.5,Math.min(eh,3.5),0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(Math.round(bx+Math.sin(t*0.9)*5)-2,Math.round(ey)-2,1,1)}
    // scanlines climbing up the dark
    for(let i=0;i<5;i++){const yy=by-((t*38+i*53)%H);g.fillStyle=gr(70);g.fillRect(bx-36,Math.round(yy),72,1)}
    g.restore();
    // the lips: white-hot edges with a dark burn just outside
    const edge=(A,dx)=>{g.beginPath();A.forEach((p,i)=>i?g.lineTo(Math.round(p[0]+dx)+0.5,Math.round(p[1])+0.5):g.moveTo(Math.round(p[0]+dx)+0.5,Math.round(p[1])+0.5));g.stroke()};
    g.lineWidth=1;g.strokeStyle=gr(40);edge(L,-2);edge(Rr,2);g.strokeStyle='#fff';edge(L,0);edge(Rr,0);g.strokeStyle=gr(200);edge(L,1);edge(Rr,-1);
    // the beach falls upward into it: sand, shells, a jawbone, a shoe
    for(const d of G.debris){const ph=(t*d.sp+d.ph)%1,x=bx+d.x*(1-ph*0.85)+Math.sin(t+d.s*9)*2,y=by-4-ph*H*0.85;if(ph>0.92)continue;const k=d.k;g.fillStyle=gr(k===0?230:k===1?120:190);
      if(k===0)g.fillRect(Math.round(x),Math.round(y),1,1);else if(k===1)g.fillRect(Math.round(x),Math.round(y),2,2);
      else if(k===2){const a=t*2+d.s*7;g.fillRect(Math.round(x+Math.cos(a)*2),Math.round(y+Math.sin(a)),3,1);g.fillRect(Math.round(x),Math.round(y),1,1)}
      else if(k===3){g.fillRect(Math.round(x)-1,Math.round(y)-1,3,3);g.fillStyle='#000';g.fillRect(Math.round(x)-1,Math.round(y),1,1);g.fillRect(Math.round(x)+1,Math.round(y),1,1)}
      else{g.fillRect(Math.round(x),Math.round(y),4,1);g.fillRect(Math.round(x),Math.round(y)-1,1,1)}}
  }};

// ---------------------------------------------------------------- THE BROW (the god's brow ridge, a cliff of skull)
// o.w tiles long, o.h rows deep; o.gap=[a,b] (relative x) is the cleft torn open where the Rift stands;
// o.door=x (relative) carves the doorway into the bone.
BIG.brow={
  parts(o){const blk=x0=>[],out=[];const segs=o.gap?[['L',0,o.gap[0]-1],['R',o.gap[1]+1,o.w-1]]:[['A',0,o.w-1]];
    for(const [k,a,b] of segs){const t=[];for(let x=a;x<=b;x++)for(let y=0;y<o.h;y++)t.push([o.x+x,o.y+y]);out.push({part:k,blk:t})}return out},
  lights(o){const out=[];if(o.door!=null)out.push({x:o.x+o.door,y:o.y+o.h,r:2,i:0.6,dy:-24,win:1});for(let x=4;x<o.w-2;x+=9)out.push({x:o.x+x,y:o.y+o.h-1,r:3.2,i:0.22,dy:-60,win:1});return out},
  make(o,part){const h=o.h,gap=o.gap,sd=31+(o.seed||0);
    const seg=gap?(part==='L'?[0,gap[0]-1]:[gap[1]+1,o.w-1]):[0,o.w-1],xa=seg[0],xb=seg[1]+1;
    const torn=x=>gap?Math.max(0,1-Math.abs(x-(part==='L'?xb:xa))/1.6):0;// 1 at the torn edge
    const ends=x=>Math.max(0,1-x/2.5)+Math.max(0,1-(o.w-x)/2.5);
    const top=x=>{let t=118+34*(vnoise(x*0.11,0.5,sd)-0.5)+16*(vnoise(x*0.37,1.5,sd)-0.5);
      for(const bx of [o.w*0.36,o.w*0.7])t+=26*Math.exp(-Math.pow((x-bx)/4,2));// the two great bosses of the brow
      t-=ends(x)*40;const tr=torn(x);if(tr>0)t-=tr*(46+34*Math.abs(Math.sin(x*7.3))+20*vnoise(x*3,2,sd));return t};
    const fy=(x,z)=>{const T=top(x),u=Math.min(1,z/T);let y=h-0.1+0.5*(vnoise(x*0.45,z*0.022,sd+2)-0.5)+0.16*(vnoise(x*2.1,z*0.09,sd+5)-0.5)+0.16*Math.pow(Math.max(0,Math.sin(x*1.7+vnoise(x*0.3,z*0.01,sd)*4)),6)-Math.pow(u,2.4)*0.8-0.18;
      y-=torn(x)*(part==='L'?1:0.4)*(h-0.6)*Math.pow(torn(x),1.5);return y};
    const door=o.door!=null&&o.door>=xa&&o.door<xb?o.door+0.5:null;
    const suture=x=>top(x)*0.6+Math.sin(x*1.3)*7+Math.sin(x*4.1+1)*3+(Math.abs(((x*9)%2)-1)-0.5)*4;
    const BONE={a:58,d:150,s:18,p:10,t:20,k:'rock',fn:(v,x,y,z)=>{const T=top(x);
      if(Math.abs(z-suture(x))<1.1)return 30;if(Math.abs(z-suture(x))<2.2)v-=26;// skull suture
      if(z<28)v=v*(0.55+z/28*0.45)-(hash(Math.floor(x*16),Math.floor(z),sd)>0.8?30:0);// tide stain and barnacle crust
      if(z>T*0.82)v+=12;// weathered white crown
      if(vnoise(x*4.3,z*0.3,sd+7)>0.8)v-=24;// pitting
      if(door&&Math.abs(x-door)<0.5&&z<34+Math.cos((x-door)/0.5*Math.PI/2)*10)return 6;// the doorway
      return v}};
    const W=(xb-xa+h+4)*16+64,ax=-(xa-h-2)*16,ay=-xa*8+250;
    return splatCanvas(W,ay+(xb+h+2)*8+24,ax,ay,S=>{const r=rnd(sd+(part==='R'?9:0));
      // the face: a heightfield of bone over (x,z)
      const G=[];for(let x=xa;x<=xb+0.001;x+=0.2){const T=top(x),col=[];for(let k=0;k<=24;k++){const z=T*k/24;col.push([x,fy(x,z),z])}
        // the rounded lip curling back over the top
        const lip=1-Math.min(1,torn(x)*1.6);for(let k=1;k<=9;k++){const a=k/9;col.push([x,fy(x,T)-Math.pow(a,1.3)*2.5*lip-a*0.3,T+Math.sin(a*Math.PI/2)*30*lip])}G.push(col)}
      S.surf(G,BONE,{id:1});
      // the torn end of the left segment: an inner wall facing into the cleft
      if(gap&&part==='L'){const x=xb,SP={a:26,d:80,s:0,p:1,t:46,k:'pore'};for(let k=0;k<12;k++){const z0=top(x)*k/12,z1=top(x)*(k+1)/12;S.poly([[x,0.2,z0],[x,fy(x,z0),z0],[x,fy(x,z1),z1],[x,0.2,z1]],SP,{id:2})}}
      // broken spurs of bone at the torn edge
      if(gap){const ex=part==='L'?xb-0.3:xa+0.3,dir=part==='L'?1:-1;for(let i=0;i<5;i++){const z=20+i*14+r()*8;S.tube([ex,fy(ex,z)-0.2,z],[ex+dir*(0.3+r()*0.5),fy(ex,z)+0.1,z+8+r()*16],3.2-i*0.3,1.0,MAT.bone,{id:3})}}
      // talus at the foot: fallen blocks of bone and dark rock
      for(let x=xa+0.3;x<xb-0.2;x+=0.35+r()*0.5){if(door&&Math.abs(x-door)<0.9)continue;const big=r();
        S.sphere(x,h+0.02+r()*0.3,-2+big*3,3+big*6,big>0.85?MAT.oldbone:MAT.dark,{rough:1.1,seed:Math.floor(x*7),id:4})}
      // the doorway: jambs of bone and a lintel of vertebrae
      if(door){for(const s of [-1,1]){const x=door+s*0.62;S.tube([x,h+0.05,0],[x,h+0.02,40],3.4,3,MAT.ivory,{id:5})}
        for(let i=0;i<7;i++){const x=door-0.62+i*0.207;S.sphere(x,h+0.06,44+Math.sin(i/6*Math.PI)*5,3.6,MAT.bone,{id:5})}}
    },(g,P)=>{const r=rnd(sd+77+(part==='R'?5:0));
      // cracks running down the face
      for(let i=0;i<(xb-xa)/5;i++){let x=xa+1+r()*(xb-xa-2),z=top(x)*(0.7+r()*0.25);if(door&&Math.abs(x-door)<1.5)continue;g.strokeStyle=gr(18);g.lineWidth=1;g.beginPath();let p=P(x,fy(x,z)+0.02,z);g.moveTo(p[0],p[1]);
        while(z>8){z-=4+r()*7;x+=(r()-0.5)*0.35;p=P(x,fy(x,z)+0.02,z);g.lineTo(Math.round(p[0])+0.5,Math.round(p[1])+0.5)}g.stroke()}
      // votive niches cut into the bone, each with a small skull and a candle stub
      for(let x=xa+2+r()*3;x<xb-2;x+=4+r()*6){if(door&&Math.abs(x-door)<2)continue;const z=36+r()*36,p=P(x,fy(x,z),z);
        g.fillStyle=gr(8);g.fillRect(p[0]-3,p[1]-9,7,9);g.fillRect(p[0]-2,p[1]-10,5,1);
        if(r()<0.7){g.fillStyle=gr(205);g.fillRect(p[0]-2,p[1]-5,4,3);g.fillRect(p[0]-1,p[1]-2,2,1);g.fillStyle=gr(20);g.fillRect(p[0]-2,p[1]-4,1,1);g.fillRect(p[0]+1,p[1]-4,1,1)}
        else{g.fillStyle=gr(230);g.fillRect(p[0],p[1]-4,1,3);g.fillStyle=gr(255);g.fillRect(p[0],p[1]-6,1,1)}}
      // kelp and weed hanging from the old high-water line
      for(let x=xa+0.2;x<xb;x+=0.25+r()*0.6){if(r()<0.5)continue;const z=24+r()*10,p=P(x,fy(x,z)+0.05,z);const n=4+r()*12;
        for(let k=0;k<n;k++){g.fillStyle=gr(k<2?60:26+k%2*14);g.fillRect(Math.round(p[0]+Math.sin(k*0.5+x)*1.2),Math.round(p[1]+k),1,1)}}
      // barnacles
      for(let i=0;i<(xb-xa)*14;i++){const x=xa+r()*(xb-xa),z=r()*r()*26,p=P(x,fy(x,z),z);g.fillStyle=gr(r()<0.55?215:60);g.fillRect(Math.round(p[0]),Math.round(p[1]),1,1)}
      // gulls on the lip
      for(let i=0;i<(xb-xa)/9;i++){const x=xa+2+r()*(xb-xa-4),p=P(x,fy(x,top(x))-0.5,top(x)+6);g.fillStyle=gr(240);g.fillRect(p[0]-1,p[1]-2,3,2);g.fillRect(p[0]+1,p[1]-3,1,1);g.fillStyle=gr(30);g.fillRect(p[0]+2,p[1]-2,1,1)}
      // over the doorway, an eye cut into the bone, weeping salt
      if(door){const p=P(door,fy(door,62),62);g.fillStyle=gr(10);g.beginPath();g.ellipse(p[0],p[1],7,3,0,0,7);g.fill();g.fillStyle=gr(235);g.fillRect(p[0]-1,p[1]-1,3,3);g.fillStyle=gr(0);g.fillRect(p[0],p[1],1,1);
        g.fillStyle=gr(200);for(let k=0;k<16;k++)g.fillRect(p[0]+2+(k>8?1:0),p[1]+3+k,1,1)}
    })}
};

// ---------------------------------------------------------------- BEACHED LEVIATHAN
// A baleen whale's skeleton as tall as a chapel, lying along +x with its ribs still standing
// over a sand corridor you can walk through. o.len is the ribcage length in tiles.
BIG.leviathan={
  parts(o){const L=o.len||10,far=[],near=[];for(let x=0;x<L;x+=1){far.push([o.x+x,o.y-1]);near.push([o.x+x,o.y+2])}
    far.push([o.x-1,o.y+1]);// tail
    for(let x=L;x<=L+2;x++)for(let y=0;y<=2;y++)far.push([o.x+x,o.y+y]);// skull and jaws
    return [{part:'far',blk:far},{part:'near',blk:near}]},
  make(o,part){const L=o.len||10,sd=(o.seed||0)*17;
    const HB=x=>40+30*Math.sin(Math.min(1,(x-0.8)/(L*0.45))*Math.PI/2)-Math.max(0,x-L*0.6)*5;
    const HS=x=>{// height of the spine above the sand: low at the tail, high over the chest, dipping into the skull
      if(x<0.8)return Math.max(5,40-(0.8-x)*16);if(x>L-2.4){const t=Math.min(1,(x-(L-2.4))/2.2);return HB(L-2.4)*(1-t)+24*t}return HB(x)};
    return splatCanvas(384,300,112,140,S=>{const rr=rnd(77+sd),B=MAT.bone,O=MAT.oldbone,SAND={a:70,d:120,s:0,p:1,t:20,k:'rock'};
      const ribX=[];for(let x=1.05;x<L-1.2;x+=0.62)ribX.push(x);
      const rib=(x,side,k)=>{// side -1 far, +1 near; whale ribs bow out wide and sweep back toward the tail
        const H=HS(x)-3,brk=rr(),len=k===0||k===ribX.length-1?0.62:brk<0.14?0.4+rr()*0.3:1,sweep=-0.35-rr()*0.2,belly=1.95+Math.sin(k/ribX.length*Math.PI)*0.25;
        const pts=[];const N=18;for(let s=0;s<=N*len;s++){const a=s/N;const y=1+side*(0.35+(belly-0.35)*Math.sin(a*Math.PI*0.62)/Math.sin(Math.PI*0.62)-(a>0.62?(a-0.62)*0.9:0));
          const z=H*Math.pow(Math.cos(a*Math.PI/2),0.8)+(1-a)*2,r=3.1-a*1.2;pts.push([x+a*sweep,y,z,r])}
        S.limb(pts,k%3===1?O:B,{id:2+k*2+(side>0?1:0)});
        const end=pts[pts.length-1];
        if(len<1){S.sphere(end[0],end[1],end[2],2.3,O);if(rr()<0.6){const fz=rr();S.tube([end[0]-0.2-rr()*0.3,end[1]+side*(0.3+rr()*0.4),1],[end[0]-0.9,end[1]+side*(0.1+rr()*0.5),1+fz*3],2.2,1.6,O)}}};
      if(part==='far'){
        // tail: vertebrae shrinking into the sand, the flukes' bones fanned out flat
        for(let x=-1.6;x<0.9;x+=0.3){const t=(x+1.6)/2.5,z=HS(x)*0.9,r=1.8+t*3.4;S.sphere(x,1+Math.sin(x*1.3)*0.15,z,r,O,{id:40});S.tube([x,1,z],[x-0.05,1,z+r+3*t],1.2,0.7,O,{id:40})}
        for(const s of [-1,1])for(let i=0;i<5;i++){const b=1+s*(0.25+i*0.22);S.tube([-1.4,1+s*0.1,2],[-1.75-i*0.08,b,1.5],2.0,1.4,O,{id:41});S.tube([-1.75-i*0.08,b,1.5],[-1.9-i*0.15,b+s*0.18,1],1.4,0.9,O,{id:41})}
        // the spine: centrum, dorsal spine and wings of every vertebra
        for(let x=0.8;x<=L-0.2;x+=0.55){const z=HS(x),big=Math.sin(Math.min(1,(x-0.8)/(L*0.55))*Math.PI/2)*(1-Math.max(0,x-L*0.75)/(L*0.4)),hh=6+big*16+hash(Math.floor(x*4),2,sd)*4;
          S.sphere(x,1,z,5.6+big*1.4,B,{id:50});S.sphere(x+0.25,1,z+0.5,3.4,O,{id:50});// centrum and disc
          S.tube([x,1,z+4],[x-0.35,1,z+4+hh],2.6,1.2,B,{id:51});
          for(const s of [-1,1])S.tube([x,1,z],[x-0.08,1+s*0.7,z-1],2.2,1.3,B,{id:52})}
        ribX.forEach((x,k)=>{if(k===4)return;rib(x,-1,k)});// one rib is missing; it lies in the sand
        {const x=ribX[4];S.limb([[x,-0.4,2,2.6],[x+0.6,-0.9,1.5,2.3],[x+1.3,-1.0,2.5,1.8]],O,{id:60})}
        // the skull: a broad brain-case tapering into a long arched rostrum
        const sx0=L-0.5;
        // flat, broad and triangular from above, a low dome behind: modelled as a smooth surface
        const hw=t=>t<0.12?0.82+t*1.6:1.0*Math.pow(1-(t-0.12)/0.88,0.8)+0.07,hh=t=>t<0.1?20+t*50:25-Math.pow((t-0.1)/0.9,0.7)*20;
        const G=[];for(let i=0;i<=30;i++){const t=i/30,row=[];for(let j=0;j<=16;j++){const u=j/8-1;row.push([sx0-0.1+t*3.1,1+hw(t)*u,1+hh(t)*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),1.7)),0.55)])}G.push(row)}
        S.surf(G,B,{id:70});
        {const back=G[0];for(let j=0;j+1<back.length;j++)S.poly([[back[j][0],back[j][1],0],back[j],back[j+1],[back[j+1][0],back[j+1][1],0]],MAT.oldbone,{id:70})}
        S.tube([sx0+0.3,1,26],[sx0+3.0,1,4],2.2,1.2,MAT.ivory,{id:70});// the rostrum's keel
        // supraorbital wings over the eyes, and the eyes themselves: deep empty sockets
        for(const s of [-1,1]){S.limb([[sx0+0.3,1+s*0.55,20,4.2],[sx0+0.55,1+s*1.05,14,3.6],[sx0+0.62,1+s*1.28,9,2.8]],B,{id:71});}
        S.ground=false;S.sphere(sx0+0.62,1-1.0,8,2.8,MAT.pitch,{id:72,flat:6});S.sphere(sx0+0.62,1+1.0,8,2.8,MAT.pitch,{id:72,flat:6});S.ground=true;
        S.sphere(sx0+0.55,1,25,2.2,MAT.pitch,{id:73,flat:8});S.sphere(sx0+0.55,1.12,24.5,2.0,MAT.pitch,{id:73,flat:8});// nostrils
        // lower jaws: two bowed beams fallen apart on the sand
        for(const s of [-1,1]){const pts=[];for(let i=0;i<=12;i++){const t=i/12,x=sx0-0.2+t*3.3,y=1+s*(0.95+Math.sin(t*Math.PI)*0.55-t*0.55),z=4+Math.sin(t*Math.PI)*4;pts.push([x,y,z,3.6-t*1.4])}S.limb(pts,s>0?B:O,{id:74+s})}
        // a few baleen plates still hang from the rostrum like a torn comb
        for(let i=0;i<9;i++){const t=0.25+i*0.07,x=sx0+t*3,z=26-(t-0.2)*28;S.tube([x,1.45,z-6],[x+0.05,1.5,z-14-hash(i,3,sd)*6],0.8,0.5,MAT.rag,{id:80})}
        // sand heaped against the skull
        for(let i=0;i<5;i++)S.sphere(sx0+0.3+i*0.6,-0.25+hash(i,1,sd)*0.3,0,8,SAND,{rough:0.35,seed:i,sq:0.5});
      } else {
        ribX.forEach((x,k)=>rib(x,1,k));
        // the flipper: arm and five long fingers, a hand the size of a boat
        const fx=L*0.66,fy=3.0;S.limb([[fx-1.9,fy-0.5,4,4.4],[fx-0.9,fy-0.15,3.5,3.8]],B,{id:90});S.limb([[fx-0.9,fy-0.15,3.5,3.2],[fx-0.15,fy+0.15,3,2.8]],O,{id:91});
        for(let f=0;f<4;f++){const a=-0.55+f*0.34;let x=fx-0.1,y=fy+0.15;for(let j=0;j<5+(f===1?2:f===2?1:0);j++){const nx=x+Math.cos(a+j*0.06)*0.3,ny=y+Math.sin(a+j*0.06)*0.3+0.05;S.tube([x,y,2.5],[nx,ny,2.3],2.6-j*0.25,2.2-j*0.25,B,{id:92});S.sphere(nx,ny,2.4,2.8-j*0.25,MAT.ivory,{id:93});x=nx;y=ny}}
        
      }},
      (g,P)=>{// kelp and rags hanging from the ribs, gulls, offerings
        const r=rnd(91+sd);
        if(part==='far'){for(let i=0;i<4;i++){const x=1.5+i*1.9,p=P(x,1,HS(x)+2);for(let k=0;k<10+r()*14;k++){g.fillStyle=gr(k%3?30:60);g.fillRect(Math.round(p[0]+Math.sin(k*0.6+i)*1.6),Math.round(p[1]+k),1,1)}}
          for(let i=0;i<3;i++){const x=2+i*2.7,p=P(x,1,HS(x)+14+i);g.fillStyle=gr(235);g.fillRect(p[0]-1,p[1]-2,3,2);g.fillRect(p[0]+1,p[1]-3,1,1);g.fillStyle=gr(20);g.fillRect(p[0]+2,p[1]-2,1,1)}}
        else{// a ring of candle-stubs and a doll at the foot of the near ribs
          const p=P(L*0.35,3.1,0);for(let i=0;i<5;i++){g.fillStyle=gr(225);g.fillRect(p[0]-8+i*4,p[1]-3-(i%2),1,3);g.fillStyle=gr(255);g.fillRect(p[0]-8+i*4,p[1]-4-(i%2),1,1)}
          const q=P(L*0.35+0.3,3.3,0);g.fillStyle=gr(180);g.fillRect(q[0],q[1]-5,3,5);g.fillStyle=gr(210);g.fillRect(q[0],q[1]-8,3,3);g.fillStyle=gr(10);g.fillRect(q[0],q[1]-7,1,1)}
      })}
};

// ---------------------------------------------------------------- THE DROWNED CHOIR
// The great organ: pipes of bone rising out of the abyss behind the altar, o.w tiles wide.
BIG.organ={
  parts(o){const blk=[];for(let x=0;x<o.w;x++)blk.push([o.x+x,o.y]);if(o.console)blk.push(o.console);return [{part:0,blk}]},
  lights(o){return [{x:o.x+Math.floor(o.w/2),y:o.y,r:3.4,i:0.45,dy:-90,win:1},{x:o.x+Math.floor(o.w/2),y:o.y+1,r:1.6,i:0.5}]},
  make(o){const w=o.w,sd=211;
    return splatCanvas((w+6)*16+64,520,64+32,380,S=>{S.ground=false;const r=rnd(sd);
      // pipes in a shallow curve, tallest at the centre, each a long bone with a voicing mouth
      const N=Math.round(w*2.4);for(let i=0;i<N;i++){const u=i/(N-1),x=0.2+u*(w-0.4),c=1-Math.pow(Math.abs(u-0.5)*2,1.6),y=0.55-c*0.35+(i%2)*0.22;
        const hgt=70+c*180+hash(i,1,sd)*24-(i%2)*30,rad=3+c*2.4+(i%2?0:0.8),M=i%3===1?MAT.oldbone:MAT.bone;
        S.tube([x,y,-140],[x,y,hgt],rad,rad*0.9,M,{id:10+i});
        S.sphere(x,y,hgt+rad*0.6,rad*1.35,MAT.ivory,{id:10+i});// knuckle cap
        S.sphere(x+0.08,y+0.12,-10+c*30+(i%2)*12,rad*0.85,MAT.pitch,{id:200,flat:6,sq:1.6});// the mouth
        if(i%4===0)for(let k=0;k<3;k++)S.sphere(x,y,hgt*(0.3+k*0.18),rad*1.15,MAT.oldbone,{id:10+i});// joints
      }
      // ribs arching between the towers
      for(const s of [-1,1]){const pts=[];for(let k=0;k<=16;k++){const a=k/16;pts.push([w/2+s*(w/2)*a,0.2,236-Math.pow(a,1.7)*190,3.4-a*1.4])}S.limb(pts,MAT.bone,{id:300})}
      // a skull at the crown, jaw open in the long note
      S.sphere(w/2,0.3,268,14,MAT.ivory,{id:301});S.sphere(w/2,0.5,252,10,MAT.bone,{id:301});
      for(const s of [-1,1])S.sphere(w/2+s*0.22,0.75,270,4.2,MAT.pitch,{id:302,flat:6});S.sphere(w/2+0.05,0.9,254,4,MAT.pitch,{id:302,flat:4});
      // the console: manuals of yellowed teeth, a bench of vertebrae
      if(o.console){const cx=o.console[0]-o.x+0.5,cy=o.console[1]-o.y+0.5;S.ground=true;
        S.poly([[cx-0.45,cy-0.2,18],[cx+0.45,cy-0.2,18],[cx+0.45,cy-0.2,0],[cx-0.45,cy-0.2,0]],MAT.wood,{id:400});
        for(let k=0;k<3;k++)S.poly([[cx-0.45,cy-0.2-k*0.12,18+k*4],[cx+0.45,cy-0.2-k*0.12,18+k*4],[cx+0.45,cy+0.1-k*0.12,18+k*4],[cx-0.45,cy+0.1-k*0.12,18+k*4]],MAT.ivory,{id:401+k});
        for(let k=0;k<4;k++)S.sphere(cx-0.3+k*0.2,cy+0.45,6,2.6,MAT.bone,{id:410})}
    },(g,P)=>{// candles along the pipes' feet and wax dripping
      const r=rnd(sd+3);for(let i=0;i<14;i++){const p=P(0.3+r()*(w-0.6),0.9,4+r()*30);g.fillStyle=gr(230);g.fillRect(Math.round(p[0]),Math.round(p[1])-3,1,3);g.fillStyle=gr(255);g.fillRect(Math.round(p[0]),Math.round(p[1])-5,1,1)}
      bigSink(g,P,o,{down:[-40,-135]})})}
};
// The Heart of Aum, hanging in its veins and beating (pre-rendered frames)
BIG.heart={anim:{n:8,fps:7},
  parts(o){const pass=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)pass.push([o.x+x,o.y+y]);return [{part:0,blk:[],pass}]},
  make(o,part,f){f=Math.floor(f||0)%8;const beat=[0,0.9,1,0.5,0.15,0.35,0.2,0][f],k=1+beat*0.07;
    return splatCanvas(224,760,112,670,S=>{S.ground=false;const cx=0.5,cy=0.5,cz=96;
      const F=MAT.heart,G=MAT.flesh;
      // veins and arteries hauling it up into the dark
      for(let i=0;i<7;i++){const a=i/7*Math.PI*2,rr=0.25+hash(i,1,5)*0.2;S.limb([[cx+Math.cos(a)*0.2,cy+Math.sin(a)*0.2,cz+30,5-i%3],[cx+Math.cos(a)*rr*1.6,cy+Math.sin(a)*rr*1.6,cz+110,4-i%3*0.8],[cx+Math.cos(a+0.4)*rr*2.4,cy+Math.sin(a+0.4)*rr*2.4,cz+260,3.5],[cx+Math.cos(a+0.7)*rr*3,cy+Math.sin(a+0.7)*rr*3-0.4,cz+560,3]],i%2?G:F,{id:20+i})}
      // the aortic arch
      {const pts=[];for(let i=0;i<=12;i++){const a=i/12;pts.push([cx-0.15+a*0.5,cy-0.1,cz+30+Math.sin(a*Math.PI)*36,7*k])}S.limb(pts,G,{id:30})}
      // ventricles and atria
      S.sphere(cx,cy,cz,34*k,F,{id:1,sq:1.15});S.sphere(cx+0.18,cy+0.25,cz-22,26*k,F,{id:1});S.sphere(cx+0.32,cy+0.4,cz-42,15*k,F,{id:1});
      S.sphere(cx-0.35,cy-0.1,cz+22,18*k,G,{id:2});S.sphere(cx+0.4,cy-0.3,cz+24,16*k,G,{id:3});
      // coronary vessels and the wounds where it was stitched shut
      for(let i=0;i<5;i++){const pts=[];for(let j=0;j<=6;j++){const a=j/6;pts.push([cx-0.2+i*0.12+Math.sin(a*3+i)*0.06,cy+0.55*a+0.2,cz+24-a*56,2.2*k])}S.limb(pts,G,{id:40+i})}
    },(g,P)=>{// sutures and dripping
      const c=P(0.5,0.5,96);g.fillStyle=gr(20);for(let i=0;i<8;i++){g.fillRect(Math.round(c[0])-10+i*3,Math.round(c[1])+4-i,1,4);}
      g.fillStyle=gr(200);for(let i=0;i<6;i++){const y=Math.round(c[1]+36+((f*5+i*13)%40));g.fillRect(Math.round(c[0])+8-i*3,y,1,2)}
      bigSink(g,P,o,{noMask:true,up:[330,620]})})}
};
// Tentacles rising out of the deep, swaying (pre-rendered frames); o.s scales them
// Set pieces that rise out of the abyss or hang into it: below the rim, any platform standing in front of the
// piece hides it (floor and rock face alike), and its far ends dissolve into the dark with the world's ordered
// dither instead of stopping at the edge of the picture. down/up: [z where the fade starts, z where it is gone].
function bigSink(g,P,o,opt){const W=g.canvas.width,H=g.canvas.height,[ax,ay]=P(0,0,0),im=g.getImageData(0,0,W,H),d=im.data;
  const hasMap=typeof M!=='undefined'&&M&&o.x!=null,front=(o.front!=null?o.front:o.x+o.y);
  const solid=(px,py)=>{if(!hasMap)return false;const u=(px-ax)/16,v=(py-ay)/8,tx=o.x+Math.floor((v+u)/2),ty=o.y+Math.floor((v-u)/2);
    if(tx+ty<=front||tx<0||ty<0||tx>=M.w||ty>=M.h)return false;const t=M.t[ty*M.w+tx];return !!t&&!t.void};
  if(!opt.noMask)for(let x=0;x<W;x++){let last=-99;for(let y=Math.max(0,ay|0);y<H;y++){if(solid(x+0.5,y+0.5))last=y;if(y-last<=34)d[(y*W+x)*4+3]=0}}
  const fade=(z0,z1,dir)=>{const y0=P(0.5,0.5,z0)[1]|0,y1=dir>0?Math.min(H-8,P(0.5,0.5,z1)[1]|0):Math.max(8,P(0.5,0.5,z1)[1]|0),n=Math.max(1,Math.abs(y1-y0));
    for(let y=0;y<H;y++){const f=dir>0?(y-y0)/n:(y0-y)/n;if(f<=0)continue;for(let x=0;x<W;x++){const q=(y*W+x)*4;if(d[q+3]&&Math.min(1,f)*16>BAYER[(y&3)*4+(x&3)]+0.5)d[q+3]=0}}};
  if(opt.down)fade(opt.down[0],opt.down[1],1);if(opt.up)fade(opt.up[0],opt.up[1],-1);
  g.putImageData(im,0,0)}
BIG.tentacle={anim:{n:10,fps:6},
  parts(o){return [{part:0,blk:[[o.x,o.y]]}]},
  make(o,part,f){f=Math.floor(f||0);const sc=(o.s||1),ph=f/10*Math.PI*2,sd=(o.seed||0);
    return splatCanvas(256,620,128,330,S=>{S.ground=false;
      const N=70,pts=[];let x=0.5,y=0.5;for(let i=0;i<=N;i++){const s=i/N;
        const bend=Math.sin(ph+s*4.5+sd)*0.035*s+Math.sin(ph*2-s*7+sd)*0.012;x+=bend*1.4+0.006*Math.cos(sd);y+=bend*0.5-0.004;
        const curl=s>0.7?Math.pow((s-0.7)/0.3,1.5):0;const z=(-120+s*250)*sc-curl*curl*70*sc;
        pts.push([x+curl*0.5*Math.cos(ph*0.5+sd),y-curl*0.35,z,Math.max(1,(11*Math.pow(1-s,0.9)+1.2)*sc)])}
      /* it rises out of the abyss: the limb carries on straight down into the dark below the platforms */
      const p0=pts[0];for(let k=1;k<=6;k++)pts.unshift([p0[0],p0[1],p0[2]-k*30*sc,p0[3]*(1+k*0.04)]);
      S.limb(pts,MAT.gut,{id:1});
      // suckers along the inner curve
      for(let i=10;i<N+4;i+=2){const p=pts[i],r=p[3];S.sphere(p[0]+r/22*0.35,p[1]+r/22*0.75,p[2]-r*0.15,Math.max(1,r*0.32),MAT.ivory,{id:2+i})}
    },(g,P)=>bigSink(g,P,o,{down:[-70*sc,-230*sc]}))}
};

// a colossal stone head, half-sunk in the Hush's lake: the face of someone the whole world once knew
// and then forgot. It lies on its back and to one side, eyes closed, the name on its brow chiselled out.
BIG.colossus={
  parts(o){const blk=[];for(let x=0;x<3;x++)for(let y=0;y<3;y++)blk.push([o.x+x,o.y+y]);return [{part:0,blk}]},
  lights(o){return [{x:o.x+1,y:o.y+1,r:1.5,i:0.35,dy:-40,win:1}]},
  make(o){const sd=o.seed||0;let NM,CN=[];
    return splatCanvas(208,220,104,140,S=>{
      const PX=1/22.6,C=[1.5,1.5,20],R=40,el=0.5,roll=0.22;
      const vx=[Math.SQRT1_2,Math.SQRT1_2];
      let n=[Math.cos(el)*vx[0],Math.cos(el)*vx[1],Math.sin(el)],u=[-Math.sin(el)*vx[0],-Math.sin(el)*vx[1],Math.cos(el)],w=[Math.SQRT1_2,-Math.SQRT1_2,0];
      const cr=Math.cos(roll),sr=Math.sin(roll),u2=u.map((k,i)=>k*cr+w[i]*sr),w2=w.map((k,i)=>w[i]*cr-u[i]*sr);u=u2;w=w2;
      const W3=(a,b,h)=>{const dx=w[0]*a*R+u[0]*b*R*1.22+n[0]*h,dy=w[1]*a*R+u[1]*b*R*1.22+n[1]*h,dz=w[2]*a*R+u[2]*b*R*1.22+n[2]*h;return [C[0]+dx*PX,C[1]+dy*PX,C[2]+dz]};
      const G2=(x,s)=>Math.exp(-(x/s)*(x/s));
      const relief=(a,b)=>{const aa=Math.abs(a);let h=0;
        h+=5*G2(b-0.3,0.08)*(aa<0.78?1:0)*(1-aa*0.6);// brow ridge
        h-=8*G2(aa-0.35,0.16)*G2(b-0.12,0.12);// eye sockets
        h+=4*G2(aa-0.35,0.12)*G2(b-0.1,0.07);// the closed lids
        h-=1.6*G2(aa-0.35,0.13)*G2(b-0.075,0.012);// the lash line
        const nb=Math.max(0,Math.min(1,(0.16-b)/0.5));h+=(4+10*nb*nb)*G2(a,0.075+0.05*nb)*(b<0.18&&b>-0.4?1:0);// nose bridge to tip
        h+=4*G2(aa-0.1,0.05)*G2(b+0.36,0.05);h-=3*G2(aa-0.06,0.03)*G2(b+0.4,0.03);// nostril wings
        h+=3*G2(aa-0.44,0.16)*G2(b+0.24,0.2);// cheeks
        h+=1.6*G2(a,0.03)*G2(b+0.48,0.06);// philtrum
        h+=3.4*G2(aa,0.24)*G2(b+0.56,0.04);h-=3.2*G2(aa,0.27)*G2(b+0.605,0.014);h+=3.6*G2(aa,0.2)*G2(b+0.66,0.05);// the lips, parted a hair
        h+=4*G2(a,0.22)*G2(b+0.93,0.1);// chin
        h+=(vnoise(a*7+sd,b*7,41)-0.5)*1.2;// weathering
        const ck=a-(b*0.35+0.08)+(vnoise(b*9,sd,5)-0.5)*0.12;if(Math.abs(ck)<0.018&&b>-0.7)h-=5;// the great crack
        return h*1.7};
      const base=(a,b)=>{const q=1-a*a-(b/1.06)*(b/1.06);return q>0?R*0.62*Math.sqrt(q):-1};
      const NA=56,NB=64,G=[];for(let i=0;i<=NA;i++){const a=-1+2*i/NA,row=[];for(let j=0;j<=NB;j++){const b=-1.06+2.12*j/NB,h0=base(a,b);row.push(W3(a,b,(h0<0?0:h0+relief(a,b))))}G.push(row)}
      const stone={a:50,d:170,s:18,p:8,t:9,k:'rock',fn:(v,x,y,z)=>{const tear=vnoise(x*30,z*0.05,sd+2);let k=v-(vnoise(x*6,y*6,77)>0.66?26:0);if(z<4)k-=18;if(tear>0.82)k-=20;return k}};
      const shade={a:20,d:80,s:6,p:8,t:8,k:'rock'},mid={a:36,d:120,s:10,p:8,t:8,k:'rock'};
      S.surf(G,stone,{id:1,clip:(x,y,z)=>z>-1,mat:(i,j)=>{const a=-1+2*(i+0.5)/NA,b=-1.06+2.12*(j+0.5)/NB,aa=Math.abs(a);
        if(G2(aa-0.35,0.15)*G2(b-0.12,0.1)>0.45&&!(G2(aa-0.35,0.11)*G2(b-0.1,0.06)>0.6))return shade;// the hollows round the shut eyes
        if(Math.abs(b-0.075)<0.02&&aa>0.24&&aa<0.47)return shade;// lash line
        if(G2(aa-0.06,0.035)*G2(b+0.4,0.035)>0.5)return shade;// nostrils
        if(Math.abs(b+0.605)<0.018&&aa<0.24)return shade;// the parted lips
        if(G2(aa-0.35,0.2)*G2(b-0.0,0.25)>0.5&&b<0.05&&b>-0.08)return mid;return null},hole:(i,j)=>{const a=-1+2*(i+0.5)/NA,b=-1.06+2.12*(j+0.5)/NB;return base(a,b)<0}});
      // the skull behind the face: weathered cranium and the far cheek, sunk into the lake
      const back=W3(0.0,0.25,-34);S.sphere(back[0],back[1],back[2],R*0.86,MAT.rock,{id:2,rough:0.12,seed:sd+3});
      const ear=W3(-0.98,0.02,-2);S.sphere(ear[0],ear[1],ear[2],8,MAT.rock,{id:3,rough:0.3,seed:sd+5});
      // stone hair fanning out into the water
      for(let i=0;i<11;i++){const a0=-0.95+i*0.19,p0=W3(a0*0.9,0.9-Math.abs(a0)*0.25,-8),dir=[-vx[0]*1.3+w[0]*a0*1.1,-vx[1]*1.3+w[1]*a0*1.1],pts=[];
        for(let k=0;k<=10;k++){const t=k/10,dz=p0[2]*(1-Math.sqrt(t))-1;pts.push([p0[0]+dir[0]*t+Math.sin(t*5+i*1.3)*0.06,p0[1]+dir[1]*t+Math.cos(t*4+i)*0.06,dz,3.2-t*1.8])}S.limb(pts,MAT.rock,{id:10+i})}
      NM=[W3(-0.2,0.6,base(-0.2,0.6)+relief(-0.2,0.6)),W3(0.2,0.6,base(0.2,0.6)+relief(0.2,0.6))];
      for(const [a,b] of [[-0.5,0.9],[-0.3,0.97],[0.55,0.84]])CN.push(W3(a,b,base(a,b)+1));
    },(g,P)=>{
      // where the water meets the stone: a pale scum line and slow rings
      g.fillStyle='rgba(200,200,200,0.16)';for(let i=0;i<3;i++){g.beginPath();g.ellipse(104,164,60+i*10,26+i*4,-0.12,0,7);g.lineWidth=1;g.strokeStyle='rgba(210,210,210,'+(0.14-i*0.04)+')';g.stroke()}
      // the name on the brow, chiselled out
      const A=P(...NM[0]),B=P(...NM[1]);g.fillStyle='rgb(40,40,40)';for(let i=0;i<8;i++){const t=i/7;g.fillRect(Math.round(A[0]+(B[0]-A[0])*t),Math.round(A[1]+(B[1]-A[1])*t)+(i%2),2,2)}
      // stubs of votive candles someone keeps lighting on the lip
      for(const q of CN){const p=P(...q);g.fillStyle='rgb(210,210,210)';g.fillRect(Math.round(p[0]),Math.round(p[1])-3,1,3);g.fillStyle='rgb(255,255,255)';g.fillRect(Math.round(p[0]),Math.round(p[1])-5,1,1)}
});
  }
};

// ---------------------------------------------------------------- engine side
// called by buildMap: turn map def big list into drawable parts and block their footprints
function bigParts(def,m){const out=[];if(!def.big)return out;
  for(const o of def.big){const K=BIG[o.k];if(!K)continue;
    for(const p of K.parts(o)){const blk=p.blk.filter(([x,y])=>x>=0&&y>=0&&x<m.w&&y<m.h),pass=(p.pass||[]).filter(([x,y])=>x>=0&&y>=0&&x<m.w&&y<m.h);
      for(const [x,y] of blk){const t=m.t[y*m.w+x];t.block=1;t.big=1;delete t.prop}
      const cd={};let lo=1e9,hi=-1e9;for(const [x,y] of blk.concat(pass))for(const j of [x-y,x-y-1]){cd[j]=Math.max(cd[j]??-1e9,x+y);lo=Math.min(lo,j);hi=Math.max(hi,j)}
      out.push({o,K,part:p.part,blk:blk.concat(pass),cd,lo,hi})}
    if(K.lights)for(const L of K.lights(o))m.lights.push(L)}
  return out}
function bigDepth(B,j){if(B.cd[j]!=null)return B.cd[j];if(j<B.lo)return B.cd[B.lo];if(j>B.hi)return B.cd[B.hi];
  for(let k=1;k<64;k++){if(B.cd[j-k]!=null)return B.cd[j-k];if(B.cd[j+k]!=null)return B.cd[j+k]}return B.cd[B.lo]}

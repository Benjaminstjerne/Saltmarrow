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
  if(K.live){let c=ART.cache[key];const f=Math.floor(t*12);if(c&&c._f===f)return c;
    if(c){const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);K.draw(g,o,part,t,c);c._f=f;return c}
    c=K.make(o,part,t);c._f=f;return ART.put(key,c)}
  return ART.cache[key]||ART.put(key,K.make(o,part,0))}

// ---------------------------------------------------------------- SHIP (moored, bow toward +x)
// o.v: 0 three-masted merchantman, 1 brig with rotten hanging sails, 2 bone-whaler
BIG.ship={
  parts(o){const L=o.len||12,blk=[];for(let x=0;x<=L;x++)for(let y=-1;y<=1;y++)blk.push([o.x+x,o.y+y]);return [{part:0,blk}]},
  lights(o){const L=o.len||12;return [{x:o.x,y:o.y,r:2.2,i:0.7},{x:o.x+Math.round(L*0.5),y:o.y,r:1.2,i:0.35},{x:o.x+Math.round(L*0.5),y:o.y,r:2.6,i:0.3,dy:-90,win:1}]},
  make(o){const L=o.len||12,v=o.v||0,r=rnd(97+(o.seed||0)*13+v);
    return bigCanvas(Math.ceil(((L+6)*16+96)/16)*16,330,96,210,(g,P)=>{
      const B=v===1?1.25:1.4;
      const beam=u=>u<0.68?B*(0.82+0.18*Math.sin(Math.min(1,u/0.25)*Math.PI/2)):B*Math.pow(Math.cos((u-0.68)/0.32*Math.PI/2),0.75);
      const zd=u=>22+16*Math.pow(1-u,5)+9*Math.pow(u,5);
      const X=u=>-0.2+u*(L+0.4),Y=(u,s,z)=>0.5+s*beam(u)*(0.84+0.16*Math.min(1,z/zd(u)));
      const N=72,us=[...Array(N+1)].map((_,i)=>i/N);
      // deck
      const deck=[...us.map(u=>P(X(u),Y(u,-1,zd(u)),zd(u))),...us.slice().reverse().map(u=>P(X(u),Y(u,1,zd(u)),zd(u)))];
      BP.poly(g,deck,v===2?128:96);
      for(let k=-3;k<=3;k++){const pts=us.filter(u=>u>0.04&&u<0.94).map(u=>P(X(u),0.5+k/3.6*beam(u),zd(u)));g.strokeStyle=gr(v===2?100:70);g.lineWidth=1;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
      // far bulwark (inner face visible)
      for(let i=0;i<N;i++){const u0=us[i],u1=us[i+1];BP.poly(g,[P(X(u0),Y(u0,-1,zd(u0)),zd(u0)),P(X(u1),Y(u1,-1,zd(u1)),zd(u1)),P(X(u1),Y(u1,-1,zd(u1)),zd(u1)+6),P(X(u0),Y(u0,-1,zd(u0)),zd(u0)+6)],v===2?150:(i%6?74:58))}
      // hatches, capstan, barrels on deck
      for(const u of [0.36,0.6]){const z=zd(u);BP.poly(g,[P(X(u),0.1,z+2),P(X(u)+1.2,0.1,z+2),P(X(u)+1.2,0.9,z+2),P(X(u),0.9,z+2)],40);BP.poly(g,[P(X(u),0.9,z),P(X(u)+1.2,0.9,z),P(X(u)+1.2,0.9,z+2),P(X(u),0.9,z+2)],110)}
      {const u=0.8,p=P(X(u),0.5,zd(u));BP.px(g,[p[0]-2,p[1]-7],140,5,7);BP.px(g,[p[0]-3,p[1]-8],170,7,2)}
      for(let i=0;i<3;i++){const p=P(X(0.45+i*0.03),0.5+B*0.55,zd(0.45));BP.px(g,[p[0]-2,p[1]-6],90+i*10,4,6);BP.px(g,[p[0]-2,p[1]-4],40,4,1)}
      // stern cabin / castle
      {const u0=0.0,u1=0.2,z0=zd(0.1),h=20,yl=Y(0.1,-1,z0)+0.15,yr=Y(0.1,1,z0)-0.15;
        BP.poly(g,[P(X(u0),yl,z0+h),P(X(u1),yl,z0+h),P(X(u1),yr,z0+h),P(X(u0),yr,z0+h)],v===2?170:120);
        BP.poly(g,[P(X(u1),yl,z0),P(X(u1),yr,z0),P(X(u1),yr,z0+h),P(X(u1),yl,z0+h)],v===2?110:66);
        BP.poly(g,[P(X(u0),yr,z0),P(X(u1),yr,z0),P(X(u1),yr,z0+h),P(X(u0),yr,z0+h)],v===2?140:84);
        for(let i=0;i<3;i++){const p=P(X(u0+0.03+i*0.055),yr,z0+12);BP.px(g,[p[0]-1,p[1]-1],i===1||v===0?250:30,3,4);BP.px(g,[p[0]-1,p[1]+3],40,3,1)}
        for(let i=0;i<2;i++){const p=P(X(u1),yl+0.35+i*0.7,z0+11);BP.px(g,[p[0],p[1]-1],v===1?20:235,3,4)}
        // rail on the castle roof
        for(let i=0;i<=6;i++){const p=P(X(u0+i*(u1-u0)/6),yr,z0+h);BP.px(g,[p[0],p[1]-4],150,1,4)}
        const a=P(X(u0),yr,z0+h+4),b=P(X(u1),yr,z0+h+4);BP.line(g,a,b,170);
        // stern lantern
        const lp=P(X(0)-0.3,0.5,z0+h+6);BP.px(g,[lp[0]-1,lp[1]-14],60,1,10);BP.px(g,[lp[0]-2,lp[1]-5],255,4,5);BP.px(g,[lp[0]-3,lp[1]-6],80,6,1)}
      // masts, yards, sails, rigging
      const masts=v===0?[[0.3,118],[0.52,138],[0.74,112]]:v===1?[[0.38,124],[0.66,118]]:[[0.5,112]];
      const tops=[];
      for(const [u,h] of masts){const z=zd(u),base=P(X(u),0.5,z),top=P(X(u),0.5,z+h);tops.push(top);
        g.fillStyle=gr(v===2?190:58);g.fillRect(base[0]-1,top[1],3,base[1]-top[1]);g.fillStyle=gr(v===2?230:96);g.fillRect(base[0]-1,top[1],1,base[1]-top[1]);
        BP.px(g,[top[0]-3,top[1]+16],50,7,3);// top
        for(const [k,f] of [[0,0.38],[1,0.62],[2,0.84]]){if(v===2&&k>1)continue;const zz=z+h*f,w=(k===0?2.3:k===1?1.9:1.4)*(v===1?0.95:1);
          const a=P(X(u),0.5-w,zz),b=P(X(u),0.5+w,zz);BP.line(g,a,b,v===2?200:46,2);
          if(v===0||(v===2)){// furled sail bundled on the yard
            g.strokeStyle=gr(200);g.lineWidth=3;g.beginPath();g.moveTo(a[0],a[1]+2);for(let i=1;i<=8;i++){const q=[a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8+2+((i%2)?1.5:0)];g.lineTo(q[0],q[1])}g.stroke();
            for(let i=1;i<8;i+=2){const q=[a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8];BP.px(g,[q[0],q[1]+3],120,1,2)}}
          else{// rotten sails hanging in long tatters
            const drop=(k===0?30:k===1?24:16);g.fillStyle=gr(170-k*14);g.beginPath();g.moveTo(a[0],a[1]+1);g.lineTo(b[0],b[1]+1);
            for(let i=12;i>=0;i--){const q=[a[0]+(b[0]-a[0])*i/12,a[1]+(b[1]-a[1])*i/12];const d=drop*(0.55+0.45*Math.sin(i*1.7+k))*(r()<0.25?0.4:1);g.lineTo(q[0]+((i%2)?1:-1),q[1]+d)}g.closePath();g.fill();
            for(let i=0;i<5;i++){const q=[a[0]+(b[0]-a[0])*(0.15+i*0.17),a[1]+(b[1]-a[1])*(0.15+i*0.17)];BP.px(g,[q[0],q[1]+5+r()*12],40,2,2+r()*4)}}}
        // shrouds
        for(const s of [-1,1])for(let i=-1;i<=1;i++){const d=P(X(u+i*0.025),Y(u,s,z),z+4);BP.line(g,[top[0],top[1]+18],d,s<0?70:120)}}
      for(let i=0;i+1<tops.length;i++)BP.line(g,tops[i],[tops[i+1][0],tops[i+1][1]+24],90);
      const bowTip=P(X(1)+2.6,0.5,zd(1)+16);BP.line(g,P(X(0.97),0.5,zd(0.97)+2),bowTip,v===2?220:70,2);
      BP.line(g,tops[tops.length-1],bowTip,110);if(v===1)BP.line(g,tops[0],P(X(0)-0.4,0.5,zd(0)+30),90);
      // the near hull side (+y): strakes, wales, gunports, grime
      const bands=9;
      for(let i=0;i<N;i++){const u0=us[i],u1=us[i+1];
        for(let k=0;k<bands;k++){const f0=k/bands,f1=(k+1)/bands,z00=zd(u0)*f0,z01=zd(u0)*f1,z10=zd(u1)*f0,z11=zd(u1)*f1;
          let val=v===2?(150+hash(i>>2,k,9)*40):(60+hash(Math.floor(i/(5+k%3)),k,3)*26);
          if(k===3||k===6)val=v===2?90:28;// wales
          if(k===0)val*=0.55;
          if(v!==2&&hash(i,k,5)>0.93)val-=18;
          val+=(1-u0)*6;
          BP.poly(g,[P(X(u0),Y(u0,1,z00),z00),P(X(u1),Y(u1,1,z10),z10),P(X(u1),Y(u1,1,z11),z11),P(X(u0),Y(u0,1,z01),z01)],val)}
        // bulwark top edge
        BP.poly(g,[P(X(u0),Y(u0,1,zd(u0)),zd(u0)),P(X(u1),Y(u1,1,zd(u1)),zd(u1)),P(X(u1),Y(u1,1,zd(u1)),zd(u1)+6),P(X(u0),Y(u0,1,zd(u0)),zd(u0)+6)],v===2?200:(i%6?88:120))}
      // rail cap highlight
      {g.strokeStyle=gr(v===2?235:150);g.lineWidth=1;g.beginPath();us.forEach((u,i)=>{const p=P(X(u),Y(u,1,zd(u)),zd(u)+6);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()}
      // gunports / portholes
      for(let i=0;i<(v===0?7:v===1?5:0);i++){const u=0.26+i*0.085,z=zd(u)*0.52,p=P(X(u),Y(u,1,z),z);BP.px(g,[p[0]-2,p[1]-3],10,4,4);BP.px(g,[p[0]-2,p[1]-4],110,4,1);if(hash(i,v,4)>0.6)BP.px(g,[p[0]-1,p[1]-2],200,2,2)}
      if(v===2){// the whaler: ribs of the leviathans it killed, lashed outside the hull, and a jawbone ram
        for(let i=0;i<9;i++){const u=0.15+i*0.085;g.strokeStyle=gr(236);g.lineWidth=2;g.beginPath();for(let s=0;s<=10;s++){const z=zd(u)*(1-s/10),p=P(X(u)+Math.sin(s/10*3)*0.25,Y(u,1,z)+0.12,z);s?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke()}
        for(let i=0;i<5;i++){const p=P(X(0.3+i*0.12),Y(0.3+i*0.12,1,zd(0.3)),zd(0.3+i*0.12)+8);BP.px(g,[p[0]-2,p[1]-4],230,4,4);BP.px(g,[p[0]-1,p[1]-3],10,1,1);BP.px(g,[p[0]+1,p[1]-3],10,1,1)}}
      // waterline grime + weed + drips
      for(let i=0;i<N;i+=1){const u=us[i],p=P(X(u),Y(u,1,0),0);if(hash(i,1,7)>0.45)BP.px(g,[p[0],p[1]-1-hash(i,2,7)*4],v===2?120:30,1,2+hash(i,3,7)*5);if(hash(i,4,7)>0.8)BP.px(g,[p[0],p[1]-zd(u)*0.9],v===2?100:40,1,6+hash(i,5,7)*10)}
      // bow: figurehead
      {const p=P(X(0.985),Y(0.985,1,zd(1)*0.7)-0.05,zd(1)*0.75);
        if(v===2){BP.px(g,[p[0]-2,p[1]-4],230,10,4);for(let i=0;i<5;i++)BP.px(g,[p[0]+i*2,p[1]],250,1,2)}// jaw
        else{BP.px(g,[p[0]-1,p[1]-10],200,4,5);BP.px(g,[p[0],p[1]-5],180,4,9);BP.px(g,[p[0]+3,p[1]-9],150,4,2);BP.px(g,[p[0]+1,p[1]-8],20,1,1);// a drowned woman, arms bound behind her
          for(let i=0;i<6;i++)BP.px(g,[p[0]-1-i*0.3,p[1]-5+i*2],120,1,2)}}
      // anchor chain into the water
      {const a=P(X(0.9),Y(0.9,1,zd(0.9)*0.8),zd(0.9)*0.8);for(let i=0;i<9;i++)BP.px(g,[a[0]+i*0.6,a[1]+i*2],i%2?60:140,2,1)}
      // ripples where hull meets water
      for(let i=0;i<N;i+=2){const u=us[i],p=P(X(u),Y(u,1,0)+0.15,0);BP.px(g,[p[0],p[1]+1],hash(i,8,9)>0.5?190:120,2+hash(i,9,9)*3,1)}
    })}
};

// ---------------------------------------------------------------- WRECK (beached, listing, broken open toward the viewer)
// o.x,o.y = first deck tile (stern-far corner); o.w,o.h deck size
BIG.wreck={
  parts(o){const w=o.w,h=o.h,far=[],near=[];
    for(let x=-1;x<=w;x++)far.push([o.x+x,o.y-1]);for(let y=0;y<h;y++)far.push([o.x-1,o.y+y]);
    for(let x=-1;x<=w;x++){if(x>=2&&x<=6)continue;near.push([o.x+x,o.y+h])}
    for(let y=0;y<h;y++)near.push([o.x+w,o.y+y]);// bow end
    for(let x=1;x<=2;x++)for(let y=1;y<h-1;y++)near.push([o.x+w+x,o.y+y]);
    return [{part:'far',blk:far},{part:'near',blk:near}]},
  lights(o){return [{x:o.x+1,y:o.y+1,r:1.6,i:0.45}]},
  make(o,part){const w=o.w,h=o.h,r=rnd(55);
    return bigCanvas(Math.ceil(((w+h+6)*16+64)/16)*16,150+(w+h+5)*8,Math.ceil(((h+2)*16+32)/16)*16,150,(g,P)=>{
      const yF=-0.55,yN=h+0.55,xS=-0.55,xB=w+0.55;
      const plank=(i,k)=>58+hash(i>>2,k,21)*30;
      if(part==='far'){
        // far hull side, tall and listing, jagged top
        const top=x=>58-Math.max(0,(x-w*0.55))*7+Math.sin(x*1.7)*3-(hash(Math.floor(x*2),1,5)>0.8?14:0);
        for(let i=0;i<(w+1)*4;i++){const x0=xS+i/4,x1=x0+0.25,t0=top(x0),t1=top(x1);
          for(let k=0;k<10;k++){const z0=t0*k/10,z1=t0*(k+1)/10,z2=t1*k/10,z3=t1*(k+1)/10;let val=plank(i,k)-(k<2?24:0);if(k===4||k===7)val=30;
            if(hash(i>>1,k,8)>0.86)continue;// missing planks: ribs show through
            BP.poly(g,[P(x0,yF,z0),P(x1,yF,z2),P(x1,yF,z3),P(x0,yF,z1)],val)}}
        for(let i=0;i<=w;i++){if(hash(i,5,3)<0.55)continue;const x=xS+i+0.5,t=top(x);// a few frames (the ship's ribs) stand proud of the broken edge
          g.strokeStyle=gr(150);g.lineWidth=2;g.beginPath();const a=P(x,yF+0.05,t*0.5),b=P(x+0.15,yF+0.25,t+4+hash(i,2,3)*10);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();BP.px(g,[b[0]-1,b[1]],200,2,1)}
        // stern castle (left end), tall with dead windows
        const sh=74;BP.poly(g,[P(xS,yF,0),P(xS,yN-1.5,0),P(xS,yN-1.5,sh-10),P(xS,yF,sh)],52);
        for(let k=1;k<8;k++)BP.line(g,P(xS,yF,k*9),P(xS,yN-1.5,k*9-1.3),36);
        for(let i=0;i<3;i++){const p=P(xS,yF+1+i*1.3,46);BP.px(g,[p[0]-3,p[1]-6],8,5,8);BP.px(g,[p[0]-3,p[1]-7],120,5,1);if(i===1)BP.px(g,[p[0]-1,p[1]-3],180,1,1)}
        {const p=P(xS,yF+0.5,sh);BP.px(g,[p[0]-2,p[1]-10],60,1,10);BP.px(g,[p[0]-4,p[1]-6],200,4,4)}
        // the mainmast, snapped, still standing at an angle with a hanged sailor's rope
        const mb=P(w*0.45,h*0.45,4),mt=[mb[0]-26,mb[1]-96];g.strokeStyle=gr(46);g.lineWidth=4;g.beginPath();g.moveTo(mb[0],mb[1]);g.lineTo(mt[0],mt[1]);g.stroke();
        g.strokeStyle=gr(90);g.lineWidth=1;g.beginPath();g.moveTo(mb[0]-1,mb[1]);g.lineTo(mt[0]-1,mt[1]);g.stroke();
        for(let i=0;i<5;i++)BP.px(g,[mt[0]-2+i,mt[1]-3+((i*7)%4)],60,1,4);// splinters
        const ya=[mb[0]-18,mb[1]-68];BP.line(g,[ya[0]-16,ya[1]+5],[ya[0]+18,ya[1]-4],54,2);
        // torn sail hanging from the yard
        g.fillStyle=gr(176);g.beginPath();g.moveTo(ya[0]-12,ya[1]+4);g.lineTo(ya[0]+12,ya[1]-3);for(let i=8;i>=0;i--){const x=ya[0]-12+i*3,y=ya[1]+4-i*0.9;g.lineTo(x+(i%2),y+16+Math.sin(i*2.1)*7+(i===3?14:0))}g.closePath();g.fill();
        for(let i=0;i<4;i++)BP.px(g,[ya[0]-8+i*6,ya[1]+8+i*2],40,2,3);
        // rope and the thing on it
        const rp=[ya[0]+15,ya[1]-3];BP.line(g,rp,[rp[0],rp[1]+30],150);
        BP.px(g,[rp[0]-1,rp[1]+30],210,3,3);BP.px(g,[rp[0]-2,rp[1]+33],120,5,9);BP.px(g,[rp[0]-1,rp[1]+42],150,1,7);BP.px(g,[rp[0]+1,rp[1]+42],140,1,6);BP.px(g,[rp[0],rp[1]+31],10,1,1);
        // rigging trailing to the sand
        BP.line(g,mt,P(xS,yF,sh),70);BP.line(g,[mt[0]+4,mt[1]+10],P(xB+1.5,yN+1,0),80);
        // gulls perched
        for(let i=0;i<3;i++){const p=P(2+i*2.6,yF,top(2+i*2.6)+2);BP.px(g,[p[0]-1,p[1]-3],230,3,2);BP.px(g,[p[0]+1,p[1]-4],230,1,1)}
      } else {
        // the bow, driven up the beach and tilted at the sky: two planked flanks meeting at the stem
        const tip=[xB+2.6,h/2],tz=58,flank=(y0,dark)=>{for(let i=0;i<24;i++){const a0=i/24,a1=(i+1)/24;
          const pa=[xB+(tip[0]-xB)*a0,y0+(tip[1]-y0)*a0],pb=[xB+(tip[0]-xB)*a1,y0+(tip[1]-y0)*a1];
          for(let k=0;k<7;k++){const z0=(14+a0*tz)*k/7,z1=(14+a0*tz)*(k+1)/7,z2=(14+a1*tz)*k/7,z3=(14+a1*tz)*(k+1)/7;
            let val=plank(i+80,k)-dark;if(k===2||k===5)val=26;if(k===0)val*=0.6;BP.poly(g,[P(pa[0],pa[1],z0),P(pb[0],pb[1],z2),P(pb[0],pb[1],z3),P(pa[0],pa[1],z1)],val)}}};
        flank(yF+0.3,28);flank(yN-0.3,0);
        {const st=P(tip[0],tip[1],tz+14);BP.line(g,P(tip[0],tip[1],0),st,40,3);
          BP.line(g,st,[st[0]+26,st[1]-30],60,3);BP.px(g,[st[0]+24,st[1]-32],200,3,3);
          const f=P(tip[0]-0.2,tip[1]+0.2,tz-4);BP.px(g,[f[0]-1,f[1]-12],190,5,12);BP.px(g,[f[0],f[1]-16],150,4,4);BP.px(g,[f[0]+1,f[1]-15],10,2,2);// figurehead, a faceless saint
          for(let i=0;i<10;i++)BP.px(g,[st[0]+2+i*2,st[1]-2-i*2+(i%3)],70,1,3)}// hanging weed
        // the near side: smashed open, low jagged teeth of planking with the frames standing proud
        for(let i=0;i<(w+1)*4;i++){const x0=xS+i/4,x1=x0+0.25,mid=x0>1.5&&x0<w-2.5;
          const tz=mid?3+hash(i,4,6)*9:16+hash(i,4,6)*14,tz1=mid?3+hash(i+1,4,6)*9:16+hash(i+1,4,6)*14;
          for(let k=0;k<5;k++){let val=plank(i+30,k)+6;if(k===2)val=30;if(k===0)val*=0.6;BP.poly(g,[P(x0,yN,tz*k/5),P(x1,yN,tz1*k/5),P(x1,yN,tz1*(k+1)/5),P(x0,yN,tz*(k+1)/5)],val)}}
        for(let i=0;i<=w;i++){const x=xS+i+0.5,t=x>1.5&&x<w-2.5?28+hash(i,7,2)*18:34;// ribs of the ship, curving inward
          g.strokeStyle=gr(170);g.lineWidth=2;g.beginPath();for(let s=0;s<=8;s++){const z=t*s/8,p=P(x,yN-Math.pow(s/8,2)*0.9,z);s?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke();
          const tp=P(x,yN-0.9,t);BP.px(g,[tp[0]-1,tp[1]-1],215,2,2)}
        // spilled cargo and kelp
        for(let i=0;i<14;i++){const p=P(1+r()*(w-2),yN+0.3+r()*0.6,0);BP.px(g,[p[0],p[1]],r()<0.5?40:150,2+r()*3,1)}
      }})}
};

// ---------------------------------------------------------------- THE STATIC RIFT (live)
BIG.rift={live:1,
  lights(o){return [{x:o.x,y:o.y,r:3.2,i:0.9,win:1},{x:o.x,y:o.y,r:3.4,i:0.55,dy:-70,win:1},{x:o.x,y:o.y,r:3.6,i:0.5,dy:-140,win:1},{x:o.x,y:o.y,r:3.2,i:0.45,dy:-205,win:1}]},
  parts(o){return [{part:0,blk:[[o.x-1,o.y],[o.x,o.y],[o.x+1,o.y]]}]},
  make(o,part,t){const c=mkC(224,320);c._ax=112;c._ay=280;c._strips=fullStrips(224,320);BIG.rift.draw(c.getContext('2d'),o,part,t,c);return c},
  draw(g,o,part,t,c){const ax=112,ay=280,P=(x,y,z)=>[ax+(x-y)*16,ay+(x+y)*8-(z||0)];
    const base=P(0.5,0.5,0),f=Math.floor(t*12);const r=rnd(f*7+3),R=rnd(4242);
    // the tear: a jagged vertical wound in the world
    const pts=[];const H=250;for(let i=0;i<=30;i++){const s=i/30,w=Math.sin(Math.pow(s,0.8)*Math.PI)*(26+8*Math.sin(t*0.9+s*5))+2;pts.push([s,w,(R()-0.5)*10])}
    const L=pts.map(([s,w,j])=>[base[0]-w+j*0.4+Math.sin(s*9+t*2)*2,base[1]-s*H]),Rr=pts.map(([s,w,j])=>[base[0]+w+j*0.3+Math.sin(s*7-t*1.7)*2,base[1]-s*H]);
    // outer corona of static
    for(let i=0;i<420;i++){const s=r(),k=Math.floor(s*30),side=r()<0.5?L[k]:Rr[k],d=(r()*r())*28;const x=side[0]+(side===L[k]?-d:d),y=side[1]+(r()-0.5)*8;g.fillStyle=gr(r()<0.7?255:120);g.fillRect(x|0,y|0,1+(r()<0.2?1:0),1)}
    // the dark inside, full of other skies
    g.fillStyle='#000';g.beginPath();g.moveTo(L[0][0],L[0][1]);for(const p of L)g.lineTo(p[0],p[1]);for(let i=Rr.length-1;i>=0;i--)g.lineTo(Rr[i][0],Rr[i][1]);g.closePath();g.fill();
    g.save();g.clip();
    for(let i=0;i<40;i++){const x=base[0]-34+R()*68,y=base[1]-R()*H,tw=Math.sin(t*3+i)>0.2;if(tw){g.fillStyle=gr(150+R()*105);g.fillRect(x|0,y|0,1,1)}else R()}
    // a slow eye-shaped geometry turning in there
    const ey=base[1]-H*0.55,rot=t*0.4;g.strokeStyle=gr(200);g.lineWidth=1;g.beginPath();g.ellipse(base[0],ey,18,7+Math.sin(t*0.7)*3,rot,0,7);g.stroke();
    g.beginPath();g.arc(base[0]+Math.cos(t*0.9)*4,ey+Math.sin(t*1.3)*2,2.5,0,7);g.fillStyle='#fff';g.fill();
    for(let i=0;i<6;i++){const yy=base[1]-((t*30+i*31)%H);g.fillStyle=gr(90);g.fillRect(base[0]-30,yy|0,60,1)}// scanlines falling upward
    g.restore();
    // burning white edges
    g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.beginPath();Rr.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
    g.strokeStyle=gr(150);g.lineWidth=1;g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0]-3,p[1]):g.moveTo(p[0]-3,p[1]));g.stroke();
    // shards of the world flaking off and falling up into it
    for(let i=0;i<9;i++){const ph=(t*0.35+i/9)%1,x=base[0]+(hash(i,1,7)-0.5)*90*(1-ph),y=base[1]-10-ph*H*0.9+(hash(i,2,7)-0.5)*30;const s=4*(1-ph)+1;
      g.fillStyle=gr(i%2?200:110);g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s,y);g.lineTo(x,y+s*0.6);g.lineTo(x-s*0.8,y);g.closePath();g.fill()}
    // scorched ground
    g.fillStyle='#000';g.beginPath();g.ellipse(base[0],base[1],48,15,0,0,7);g.fill();
    for(let i=0;i<30;i++){const a=R()*7,d=20+R()*22;g.fillStyle=gr(R()<0.5?255:60);g.fillRect((base[0]+Math.cos(a)*d)|0,(base[1]+Math.sin(a)*d*0.35)|0,1,1)}
  }};

// ---------------------------------------------------------------- THE BROW (the god's brow ridge, a cliff of skull)
BIG.brow={
  parts(o){const blk=[];for(let x=0;x<o.w;x++)for(let y=0;y<o.h;y++)blk.push([o.x+x,o.y+y]);return [{part:0,blk}]},
  make(o){const w=o.w,h=o.h,r=rnd(31);
    const W=Math.ceil(((w+h+4)*16)/16)*16,ax=Math.ceil(((h+2)*16)/16)*16,ay=190;
    return bigCanvas(W,ay+(w+h+2)*8+20,ax,ay,(g,P)=>{
      const fy=h-0.05,top=x=>118+Math.sin(x*0.21)*16+Math.sin(x*0.07+1)*22-Math.max(0,8-x)*6-Math.max(0,x-(w-9))*6;
      const step=0.25;
      // front face of bone, column by column
      for(let x=-0.4;x<w+0.4;x+=step){const tz=top(x),tz2=top(x+step);
        for(let z=0;z<tz;z+=4){const zz=Math.min(4,tz-z);const p0=P(x,fy,z),p1=P(x+step,fy,z),p2=P(x+step,fy,z+zz),p3=P(x,fy,z+zz);
          const u=z/tz;let v=150+70*Math.pow(u,0.6)+hash(Math.floor(x*2),Math.floor(z/4),5)*22-11;
          const suture=Math.abs(z-(tz*0.55+Math.sin(x*3.1)*6+(hash(Math.floor(x*4),0,3)-0.5)*6));if(suture<1.6)v=40;// skull suture
          v-=Math.pow(Math.abs(u-0.7),2)*60;const pit=hash(Math.floor(x*2),Math.floor(z/6),9);if(pit>0.985)v=34;else if(pit>0.96)v-=26;
          if(u<0.12)v*=0.55+u*3;// grime at the foot
          BP.poly(g,[p0,p1,p2,p3],v)}
        // lip of the ridge: overhang casting a dark band
        const a=P(x,fy,tz),b=P(x+step,fy,tz2);BP.poly(g,[a,b,[b[0],b[1]-6],[a[0],a[1]-6]],235);BP.poly(g,[[a[0],a[1]+1],[b[0],b[1]+1],[b[0],b[1]+5],[a[0],a[1]+5]],70)}
      // top of the ridge, receding
      for(let x=-0.4;x<w+0.4;x+=step){const tz=top(x);const a=P(x,fy,tz+6),b=P(x+step,fy,top(x+step)+6),c2=P(x+step,fy-1.2,top(x+step)+22),d=P(x,fy-1.2,tz+22);BP.poly(g,[a,b,c2,d],120+hash(Math.floor(x),3,3)*24)}
      // great cracks running down the bone
      for(let i=0;i<9;i++){let x=2+r()*(w-4),z=top(x);g.strokeStyle=gr(25);g.lineWidth=1+(i%2);g.beginPath();let p=P(x,fy,z);g.moveTo(p[0],p[1]);
        while(z>4){z-=6+r()*8;x+=(r()-0.5)*0.5;p=P(x,fy,z);g.lineTo(p[0],p[1])}g.stroke()}
      // barnacles and salt crust near the foot, kelp hanging from old tide marks
      for(let i=0;i<260;i++){const x=r()*w,z=r()*r()*40,p=P(x,fy,z);BP.px(g,p,r()<0.5?220:60,1+(r()<0.3?1:0),1)}
      for(let i=0;i<22;i++){const x=r()*w,z=30+r()*20,p=P(x,fy,z);for(let k=0;k<6+r()*10;k++)BP.px(g,[p[0]+Math.sin(k*0.7+i)*1.5,p[1]+k],50,1,1)}
      // carved votive niches with tiny skulls, old offerings
      for(let i=0;i<6;i++){const x=4+i*(w-8)/5+r()*2,z=26+r()*30,p=P(x,fy,z);BP.px(g,[p[0]-3,p[1]-8],14,7,8);BP.px(g,[p[0]-2,p[1]-4],200,3,3);BP.px(g,[p[0]-2,p[1]-3],20,1,1);BP.px(g,[p[0],p[1]-3],20,1,1)}
    })}
};

// ---------------------------------------------------------------- BEACHED LEVIATHAN (skeleton you can walk through)
// lies along +x; o.len tiles. Far ribs drawn behind walkers, near ribs in front.
BIG.leviathan={
  parts(o){const L=o.len||10,far=[],near=[];for(let x=0;x<L;x+=2){far.push([o.x+x,o.y-1]);near.push([o.x+x,o.y+2])}
    far.push([o.x+L,o.y],[o.x+L,o.y+1],[o.x+L+1,o.y],[o.x+L+1,o.y+1]);// skull
    return [{part:'far',blk:far},{part:'near',blk:near}]},
  make(o,part){const L=o.len||10;
    return bigCanvas(Math.ceil(((L+8)*16+64)/16)*16,320,64,170,(g,P)=>{
      const rr=rnd(77+(o.seed||0));
      const rib=(x,side,hgt)=>{const y0=side<0?-0.6:2.6,brk=rr()<0.22?0.45+rr()*0.3:1,lean=(rr()-0.5)*0.5;hgt*=0.8+rr()*0.35;g.strokeStyle=gr(18);g.lineWidth=5;g.beginPath();
        for(let s=0;s<=14*brk;s++){const a=s/14,yy=y0+(1.0-y0)*Math.sin(a*Math.PI/2)*0.9,z=Math.sin(a*Math.PI*0.95)*hgt,p=P(x+a*(0.3+lean),yy,z);s?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke();
        g.strokeStyle=gr(205);g.lineWidth=3;g.stroke();g.strokeStyle=gr(250);g.lineWidth=1;g.stroke();if(brk<1){const a=brk,p=P(x+a*(0.3+lean),y0+(1-y0)*Math.sin(a*Math.PI/2)*0.9,Math.sin(a*Math.PI*0.95)*hgt);BP.px(g,[p[0]-1,p[1]-1],255,3,2)}};
      if(part==='far'){
        // spine lying in the sand, vertebrae half buried
        for(let i=0;i<L+1;i+=0.5){const p=P(i,1,6+Math.sin(i)*2);BP.px(g,[p[0]-4,p[1]-5],8,9,7);BP.px(g,[p[0]-3,p[1]-4],200,7,5);BP.px(g,[p[0]-1,p[1]-10],180,2,6)}
        for(let x=0;x<L;x+=1)rib(x,-1,46+Math.sin(x/L*Math.PI)*26);
        // the skull, long as a boat, jaw agape
        const s=P(L+0.3,1,6);g.fillStyle=gr(10);g.beginPath();g.ellipse(s[0]+20,s[1]-12,44,20,0.42,0,7);g.fill();
        g.fillStyle=gr(214);g.beginPath();g.ellipse(s[0]+20,s[1]-14,42,18,0.42,0,7);g.fill();g.fillStyle=gr(240);g.beginPath();g.ellipse(s[0]+14,s[1]-20,26,8,0.42,0,7);g.fill();
        g.fillStyle=gr(6);g.beginPath();g.ellipse(s[0]+2,s[1]-20,8,6,0.3,0,7);g.fill();// eye socket
        g.fillStyle=gr(30);g.beginPath();g.ellipse(s[0]+26,s[1]-2,30,6,0.42,0,7);g.fill();// the gape
        g.strokeStyle=gr(200);g.lineWidth=3;g.beginPath();g.moveTo(s[0]-6,s[1]+2);g.quadraticCurveTo(s[0]+20,s[1]+14,s[0]+56,s[1]+12);g.stroke();// lower jaw, dropped open
        for(let i=0;i<12;i++)BP.px(g,[s[0]+2+i*4.4,s[1]-4+i*1.9],250,1,5);// baleen
        for(let i=0;i<4;i++)BP.px(g,[s[0]+8+i*9,s[1]-26+i*4],60,2,1);// cracks
        // something has been nesting in the eye
        BP.px(g,[s[0]+3,s[1]-17],255,1,1);
      } else {
        for(let x=0.5;x<L;x+=1)rib(x,1,34+Math.sin(x/L*Math.PI)*22);
        // one rib snapped, with offerings tied to it
        const p=P(L*0.5,2.6,22);for(let i=0;i<4;i++){BP.line(g,[p[0]+i*3,p[1]],[p[0]+i*3,p[1]+6+i*2],160);BP.px(g,[p[0]+i*3-1,p[1]+6+i*2],i%2?230:90,3,3)}
      }})}
};

// ---------------------------------------------------------------- engine side
// called by buildMap: turn map def big list into drawable parts and block their footprints
function bigParts(def,m){const out=[];if(!def.big)return out;
  for(const o of def.big){const K=BIG[o.k];if(!K)continue;
    for(const p of K.parts(o)){const blk=p.blk.filter(([x,y])=>x>=0&&y>=0&&x<m.w&&y<m.h);
      for(const [x,y] of blk){const t=m.t[y*m.w+x];t.block=1;t.big=1;delete t.prop}
      const cd={};let lo=1e9,hi=-1e9;for(const [x,y] of blk)for(const j of [x-y,x-y-1]){cd[j]=Math.max(cd[j]??-1e9,x+y);lo=Math.min(lo,j);hi=Math.max(hi,j)}
      out.push({o,K,part:p.part,blk,cd,lo,hi})}
    if(K.lights)for(const L of K.lights(o))m.lights.push(L)}
  return out}
function bigDepth(B,j){if(B.cd[j]!=null)return B.cd[j];if(j<B.lo)return B.cd[B.lo];if(j>B.hi)return B.cd[B.hi];
  for(let k=1;k<64;k++){if(B.cd[j-k]!=null)return B.cd[j-k];if(B.cd[j+k]!=null)return B.cd[j+k]}return B.cd[B.lo]}

// ===== LANDMARKS: the places the story turns on, drawn at the size the words give them =====
// The Four Hundred and Thirteenth Rib, the Drowning Pool, the Tithe Shaft, the Atlas Tower made of fog,
// the Well of Forgetting.
(function(){
const P2=(g,x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};

// ---------------------------------------------------------------- THE 413TH RIB
// "It came up through the floor of a tenement three weeks ago and kept going, through the ceiling,
//  through the roof, and now it arches over the ruins of Brine Row like a white bridge to nowhere."
BIG.rib413={
  lights(o){return [{x:o.x,y:o.y,r:3.4,i:0.75},{x:o.x,y:o.y-3,r:3,i:0.35,dy:-150}]},
  parts(o){return [{part:0,blk:[[o.x-1,o.y],[o.x,o.y],[o.x+1,o.y]],pass:[[o.x,o.y-1],[o.x+1,o.y-1],[o.x-1,o.y-1]]}]},
  make(o){const R=rnd(413);
    return splatCanvas(352,420,112,356,S=>{
      const B=MAT.ivory,O=MAT.bone,N=46;
      const at=a=>{const x=0.5+0.55*a+Math.sin(a*3.1)*0.12,y=0.5-7.4*a,z=262*Math.sin(Math.min(1,a)*Math.PI*0.84)+(a<0.05?-8*(0.05-a)/0.05:0);return [x,y,z]};
      const rad=a=>12.5-5.5*a+(a<0.08?(0.08-a)*40:0);
      // the bone itself: a broad flat blade (two edges swept densely), knotted, twisting a little as it climbs
      const tang=a=>{const p0=at(Math.max(0,a-0.01)),p1=at(Math.min(1,a+0.01));const dy=p1[1]-p0[1],dz=(p1[2]-p0[2])/30,l=Math.hypot(dy,dz)||1;return [dy/l,dz/l]};
      for(let a=0;a<=1;a+=0.0016){const [x,y,z]=at(a),r=rad(a)*(1+0.08*Math.sin(a*37)+0.05*Math.sin(a*91)),[ty,tz]=tang(a),w=(0.55+0.25*Math.sin(a*Math.PI))*r,tw=Math.sin(a*2.2)*0.08;
        // in-plane normal of the arch: across the blade
        const ny=-tz,nz=ty;for(const k of [-1,0,1]){const rr=k?r*0.62:r*0.8;S.sphere(x+tw*k,y+ny*w*k/30,z+nz*w*k,rr,k===1?B:k===0?B:O,{id:2})}}
      {const [x,y,z]=at(0.1);S.sphere(x+0.15,y+0.1,z-6,9,O,{id:2,rough:0.4,seed:2})}// the tubercle where it would have met the spine
      // the far end snapped off in the air: splinters and the dark of the marrow
      {const [x,y,z]=at(1),r=rad(1);S.sphere(x+0.05,y+0.08,z,r*0.85,MAT.pitch,{id:5});
        for(let k=0;k<6;k++){const a=k/6*Math.PI*2,l=4+R()*9;S.tube([x,y,z],[x+Math.cos(a)*0.18,y-0.15-R()*0.25,z+Math.sin(a)*r*0.9+(R()-0.5)*l],2.6,0.7,k%2?O:B,{id:6})}}
      // salt crust weeping along the underside, thickest where it was warm longest
      for(let i=0;i<30;i++){const a=0.04+R()*0.9,[x,y,z]=at(a),r=rad(a);S.sphere(x-0.05+R()*0.1,y+0.05,z-r*0.7,1.5+R()*3.4,MAT.salt,{id:7,rough:0.6,seed:i})}
      // where it came up: a swollen root, heaved flagstones, the snapped floorboards of the tenement
      S.sphere(0.5,0.5,6,19,O,{id:2,sq:0.8,rough:0.25,seed:4});S.sphere(0.62,0.45,16,15,B,{id:2});
      for(let i=0;i<9;i++){const a=i/9*Math.PI*2+R()*0.4,d0=0.55+R()*0.2,d1=d0+0.7+R()*0.8,lift=4+R()*14;
        S.tube([0.5+Math.cos(a)*d0,0.5+Math.sin(a)*d0,lift*0.9],[0.5+Math.cos(a)*d1,0.5+Math.sin(a)*d1,1],2.6,2.1,i%3?MAT.drywood:MAT.rot,{id:10+i})}
      for(let i=0;i<14;i++){const a=R()*Math.PI*2,d=0.8+R()*1.4;S.sphere(0.5+Math.cos(a)*d,0.5+Math.sin(a)*d,2+R()*3,3+R()*5,R()<0.3?MAT.pale:MAT.rock,{id:30+i,rough:0.7,seed:i})}
      // a stub of the old ceiling joist still caught on the bone, high up
      {const [x,y,z]=at(0.16);S.tube([x-0.7,y+0.2,z+4],[x+0.8,y-0.25,z-6],2.4,2.4,MAT.drywood,{id:40});S.tube([x+0.8,y-0.25,z-6],[x+1.1,y-0.3,z-16],2,1.4,MAT.rot,{id:40})}
    },(g,P)=>{// fresh cracks in the ground, a little light still in them
      const r=rnd(77);for(let i=0;i<11;i++){let a=i/11*Math.PI*2+r()*0.3,d=0.6;let p=P(0.5+Math.cos(a)*d,0.5+Math.sin(a)*d,0);
        for(let k=0;k<5;k++){a+=(r()-0.5)*0.8;d+=0.25+r()*0.3;const q=P(0.5+Math.cos(a)*d,0.5+Math.sin(a)*d,0);BP.line(g,p,q,k<2?235:150,1);p=q}}
      // salt flakes caught falling from the broken end
      for(let i=0;i<18;i++){const p=P(0.9+r()*0.5,-6.9+r()*0.8,100-r()*90);BP.px(g,p,r()<0.5?240:190)}})}
};

// ---------------------------------------------------------------- THE DROWNING POOL
// "A round pool of black water in a ring of drowned stones, perfectly still though the wind is tearing at
//  everything else. Steps lead down into it, and keep going. Candles stand on the steps underwater, still lit."
const POOLR=1.55;
BIG.pool={anim:{n:6,fps:5},
  lights(o){return [{x:o.x,y:o.y,r:2.8,i:0.55}]},
  parts(o){const pass=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)if(x||y)pass.push([o.x+x,o.y+y]);return [{part:0,blk:[[o.x,o.y]],pass}]},
  make(o,part,f){return bigCanvas(256,190,128,118,(g,P)=>{const r=rnd(31),C=P(0.5,0.5,0),rx=POOLR*22.6,ry=POOLR*11.3;
    const stones=[];for(let i=0;i<13;i++){const a=i/13*Math.PI*2+r()*0.15,d=POOLR+0.32+r()*0.1;if(Math.abs(((a-Math.PI*1.25)+Math.PI*3)%(Math.PI*2)-Math.PI)<0.5)continue;// the gap where the steps go down
      const fr_=Math.sin(a+Math.PI/4)>0.15;stones.push({a,x:0.5+Math.cos(a)*d,y:0.5+Math.sin(a)*d,h:(fr_?0.35:1)*(9+r()*14),w:0.2+r()*0.1,tilt:(r()-0.5)*3,kelp:r()<0.5,v:r()})}
    const stone=s=>{const p=P(s.x,s.y,0),w=s.w*22,h=s.h;// a squat drowned standing stone, black with wet
      BP.poly(g,[[p[0]-w,p[1]],[p[0]-w+s.tilt,p[1]-h],[p[0]+s.tilt*0.5,p[1]-h-w*0.45],[p[0]+w+s.tilt,p[1]-h],[p[0]+w,p[1]],[p[0],p[1]+w*0.45]],34+s.v*20);
      BP.poly(g,[[p[0]-w+s.tilt,p[1]-h],[p[0]+s.tilt*0.5,p[1]-h-w*0.45],[p[0]+w+s.tilt,p[1]-h],[p[0]+s.tilt*0.5,p[1]-h+w*0.45]],70+s.v*40);
      BP.px(g,[p[0]-w*0.4+s.tilt,p[1]-h+1],200);// a wet glint
      if(s.kelp)for(let k=0;k<3;k++)BP.line(g,[p[0]-w*0.6+k*w*0.6,p[1]-h*0.7],[p[0]-w*0.6+k*w*0.6+(k-1),p[1]+1],18,1);
      BP.poly(g,[[p[0]-w,p[1]],[p[0],p[1]+w*0.45],[p[0]+w,p[1]],[p[0],p[1]+2]],20)};
    const back=s=>Math.sin(s.a+Math.PI/4)<0.15;// stones on the far side of the ring
    for(const s of stones)if(back(s))stone(s);
    // the water: black, perfectly still, a mirror that shows only a band of sky
    g.fillStyle=gr(8);g.beginPath();g.ellipse(C[0],C[1],rx,ry,0,0,7);g.fill();
    g.save();g.beginPath();g.ellipse(C[0],C[1],rx-1,ry-1,0,0,7);g.clip();
    // steps going down from the near edge, and on, and on
    const ux=-0.7071,uy=-0.7071,px_=0.7071,py_=-0.7071;// u: into the pool (away from the viewer), p: across
    for(let k=0;k<=9;k++){const d=-(POOLR-0.2)+k*0.3,w=0.62-k*0.035,z=-k*3,bx=0.5+ux*(-d),by=0.5+uy*(-d);// from the far lip, down toward you, under the water
      const a1=P(bx+px_*w-ux*0.3,by+py_*w-uy*0.3,z),a2=P(bx-px_*w-ux*0.3,by-py_*w-uy*0.3,z),b1=P(bx+px_*w,by+py_*w,z),b2=P(bx-px_*w,by-py_*w,z);
      const v=Math.max(8,92-k*11);BP.poly(g,[b1,b2,[b2[0],b2[1]+3],[b1[0],b1[1]+3]],Math.max(6,v-50));BP.poly(g,[a1,a2,b2,b1],v);BP.line(g,a1,a2,Math.min(255,v+40),1);
      // candles at both ends of every step, still burning under the water
      if(k<8)for(const sd of [1,-1]){const q=P(bx+px_*w*0.8*sd+ux*0.12,by+py_*w*0.8*sd+uy*0.12,z),fl=hash(k*2+(sd>0?1:0),f,9),hv=Math.max(90,255-k*18);
        P2(g,q[0],q[1]-4,1,4,Math.max(40,200-k*18));P2(g,q[0],q[1]-6-(fl>0.6?1:0),1,2,hv);if(fl>0.3)P2(g,q[0]+(fl>0.7?1:-1),q[1]-6,1,1,hv-40);
        if(k<6){P2(g,q[0]-2,q[1]-6,1,1,hv*0.5);P2(g,q[0]+2,q[1]-6,1,1,hv*0.5);P2(g,q[0],q[1]-9,1,1,hv*0.4);P2(g,q[0]-1,q[1]-1,3,1,hv*0.35)}}}
    // far below, a warmth where the singing comes from
    {const q=P(0.5+0.35,0.5+0.35,-80);for(let i=0;i<10;i++)P2(g,q[0]-6+((i*7)%13),C[1]-ry*0.5+((i*5)%7),1,1,60+((i+f)%3)*12)}
    g.restore();
    // the mirror band: a thin arc of sky along the far lip
    g.strokeStyle=gr(70);g.lineWidth=1;g.beginPath();g.ellipse(C[0],C[1],rx-3,ry-2,0,Math.PI*1.08,Math.PI*1.92);g.stroke();
    g.strokeStyle=gr(150);g.beginPath();g.ellipse(C[0],C[1],rx-3,ry-2,0,Math.PI*1.35,Math.PI*1.6);g.stroke();
    // the lip of worn stone
    g.strokeStyle=gr(110);g.lineWidth=2;g.beginPath();g.ellipse(C[0],C[1]+1,rx+1,ry+1,0,0,Math.PI);g.stroke();
    for(const s of stones)if(!back(s))stone(s)})}
};

// ---------------------------------------------------------------- live dressing on the things themselves
const _thing=ART.thing;
ART.thing=function(g,type,cx,cy,t,seed){const P=(x,y,w,h,v)=>P2(g,x,y,w,h,v);
  switch(type){
  case 'rib':{// warmth rising off the root, salt dust drifting down, a crack that glows and fades
    for(let i=0;i<10;i++){const ph=(t*0.35+hash(i,1,7))%1,x=cx-10+hash(i,2,7)*20+Math.sin(t*2+i)*1.5;P(x,cy-6-ph*40,1,1,ph<0.7?200:120)}
    const gl=0.5+0.5*Math.sin(t*0.9);if(gl>0.4)for(let i=0;i<4;i++)P(cx-14+i*9,cy-1+(i%2),3,1,Math.round(120+gl*120));return}
  case 'hlamp':if(fl('hesper')){// the lamp after Hesper: cold glass, the little door hanging open, nobody home
    P(cx-1,cy-26,2,26,44);P(cx-3,cy-1,6,2,30);P(cx-4,cy-34,9,9,60);P(cx-3,cy-33,7,7,22);P(cx-3,cy-33,1,7,48);P(cx-4,cy-35,9,1,90);
    P(cx+5,cy-33,1,7,110);P(cx+6,cy-32,2,1,90);P(cx+6,cy-28,2,1,90);// the open door
    P(cx-1,cy-28,2,1,70);P(cx+1,cy-29,1,1,60);return}break;// a little moth-dust on the sill
  case 'bonegate':case 'bonegatey':{/* half of the portcullis in front of the Marrow Vault: long bones for bars, a lintel of jaws, knucklebone studs */
    const yy=type==='bonegatey',L=yy?[cx-8,cy+4]:[cx-8,cy-4],R=yy?[cx+8,cy-4]:[cx+8,cy+4],H=38,at=(k,h)=>[L[0]+(R[0]-L[0])*k,L[1]+(R[1]-L[1])*k-h];
    BP.poly(g,[at(0,0),at(1,0),at(1,H),at(0,H)],14);/* the dark of the vault behind */
    for(let i=0;i<5;i++){const k=(i+0.5)/5,[x,y]=at(k,0),bh=H-2-((i+seed)%2)*2;P(x-1,y-bh,2,bh,170+((i*37+seed)%3)*20);P(x-2,y-bh,4,2,210);P(x-2,y-2,4,2,190);P(x,y-bh+3,1,bh-6,120)}
    for(const h of [10,22]){g.strokeStyle=gr(140);g.lineWidth=2;g.beginPath();const a=at(0,h),b=at(1,h);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();for(let i=0;i<4;i++){const [x,y]=at((i+1)/5,h);P(x-1,y-1,2,2,225)}}
    const a=at(0,H),b=at(1,H);BP.poly(g,[[a[0],a[1]+1],[b[0],b[1]+1],[b[0],b[1]-5],[a[0],a[1]-5]],95);
    for(let i=0;i<3;i++){const [x,y]=at((i+0.5)/3,H+2);P(x-2,y-3,5,4,200);P(x-1,y-2,1,1,30);P(x+1,y-2,1,1,30);P(x-1,y+1,3,1,150)}/* a row of little skulls on the lintel */
    const gl=0.5+0.5*Math.sin(t*0.6+seed);if(gl>0.6){const [x,y]=at(0.5,16);P(x,y,1,1,Math.round(90+gl*60))}return}
  case 'pool':return;// the set piece is the pool; it keeps perfectly still
  case 'rockpool':{g.fillStyle=gr(30);g.beginPath();g.ellipse(cx,cy-2,14,7,0,0,7);g.fill();for(let i=0;i<3;i++){const r=((t*6+i*5)%15);g.strokeStyle=`rgba(200,200,200,${1-r/15})`;g.beginPath();g.ellipse(cx,cy-2,r,r/2,0,0,7);g.stroke()}return}
  case 'shaft':{// a square shaft into the god's cheek: iron rungs, brass plates, a winch, a heartbeat far down
    const s=20,A=[cx,cy-s*0.5-2],Bq=[cx+s,cy-2],Cq=[cx,cy+s*0.5-2],Dq=[cx-s,cy-2],dep=26;
    // coping stones round the lip, iron-edged
    BP.poly(g,[[A[0],A[1]-4],[Bq[0]+7,Bq[1]],[Cq[0],Cq[1]+4],[Dq[0]-7,Dq[1]]],105);BP.poly(g,[[Dq[0]-7,Dq[1]],[Cq[0],Cq[1]+4],[Cq[0],Cq[1]+7],[Dq[0]-7,Dq[1]+3]],66);BP.poly(g,[[Cq[0],Cq[1]+4],[Bq[0]+7,Bq[1]],[Bq[0]+7,Bq[1]+3],[Cq[0],Cq[1]+7]],48);
    BP.line(g,[Dq[0]-1,Dq[1]],[A[0],A[1]-1],150,1);BP.line(g,[A[0],A[1]-1],[Bq[0]+1,Bq[1]],130,1);
    // the hole; inside it, the two far walls going down into dark
    BP.poly(g,[A,Bq,Cq,Dq],4);
    g.save();g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(Bq[0],Bq[1]);g.lineTo(Cq[0],Cq[1]);g.lineTo(Dq[0],Dq[1]);g.closePath();g.clip();
    for(let k=0;k<8;k++){const y=k*3,v=Math.max(4,56-k*7);BP.poly(g,[[Dq[0],Dq[1]+y],[A[0],A[1]+y],[A[0],A[1]+y+3],[Dq[0],Dq[1]+y+3]],v);BP.poly(g,[[A[0],A[1]+y],[Bq[0],Bq[1]+y],[Bq[0],Bq[1]+y+3],[A[0],A[1]+y+3]],Math.max(4,v-14))}
    for(let k=0;k<6;k++){const y=k*4.5,v=Math.max(20,150-k*24);// rungs on the far right wall, brass plates on the left
      BP.line(g,[A[0]+5,A[1]+3+y+k*0.6],[A[0]+12,A[1]+6.5+y+k*0.6],v,1);if(k%2===0){P(Dq[0]+8+k,Dq[1]-2+y,4,2,Math.max(30,200-k*28))}}
    // the heartbeat: lub-dub, a warm light swelling up from far below
    const hb=(t*0.75)%1,beat=Math.max(0,1-Math.abs(hb-0.08)*9)+0.7*Math.max(0,1-Math.abs(hb-0.24)*9);
    if(beat>0.05){g.globalAlpha=Math.min(0.85,beat*0.7);g.fillStyle=gr(160);g.beginPath();g.ellipse(cx,cy+6,7+beat*4,3+beat*2,0,0,7);g.fill();g.globalAlpha=1}
    g.restore();
    // the winch: two posts, a drum, rope down into the dark, a crank
    P(Dq[0]-2,cy-34,2,32,60);P(Bq[0],cy-34,2,32,45);P(Dq[0]-3,cy-35,s*2+6,2,80);P(cx-6,cy-37,12,5,95);P(cx-6,cy-37,12,1,150);
    for(let i=0;i<4;i++)P(cx-5+i*3,cy-36,1,3,60);P(cx,cy-32,1,30+Math.sin(t*0.6),130);P(Bq[0]+2,cy-36,1,6,120);P(Bq[0]+2,cy-31,4,1,120);
    P(cx-4,cy-41,8,3,170);P(cx-3,cy-40,6,1,90);// the brass plate on the winch: COUNTED
    return}
  case 'tower':{// fog shaped like a tower, and in it a door-shaped place where the fog is thinner
    const fr=Math.floor(t*4)%8,img=fogTower(fr);g.drawImage(img,Math.round(cx-img.width/2),Math.round(cy-img.height+4));return}
  case 'fwell':{// a round well of black bone, rimmed with salt; the water does not reflect you
    const rx=17,ry=8.5;g.fillStyle=gr(4);g.beginPath();g.ellipse(cx,cy-5,rx-2,ry-1,0,0,7);g.fill();
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=cx+Math.cos(a)*rx,y=cy-4+Math.sin(a)*ry,front=Math.sin(a)>0;// vertebrae of black bone
      P(x-2,y-4,4,front?7:4,front?44:30);P(x-2,y-4,4,1,front?90:60);P(x-1,y-5,2,1,225);if(i%3===0)P(x,y-6,1,1,250)}// salt crust on the rim
    P(cx-4+Math.sin(t*0.7)*3,cy-6,2,1,40);return}
  }
  return _thing(g,type,cx,cy,t,seed)};

// fog tower frames: a tower's silhouette filled with drifting fog, crenels at the top, slits, a thinner door
const FT={};
function fogTower(fr){if(FT[fr])return FT[fr];const W=56,H=156,c=mkC(W,H),g=c.getContext('2d'),id=g.createImageData(W,H),d=id.data;
  const inside=(x,y)=>{const yy=H-1-y,half=17-yy*0.035;if(Math.abs(x-W/2)>half)return 0;
    if(yy>H-16){const k=Math.floor((x-W/2+half)/5.5);if(k%2===1&&yy>H-10)return 0}// crenels
    return 1};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const yy=H-1-y;let m=inside(x,y);
    // wisps leaking off the edges
    const n=vnoise(x*0.11,(y+fr*2.2)*0.07,23),n2=vnoise(x*0.3+fr*0.4,y*0.18,7);
    if(!m){const e=vnoise(x*0.2,(y+fr*3)*0.1,5);if(e>0.72&&Math.abs(x-W/2)<23)m=(e-0.72)*2.5;else continue}
    let a=m*(0.32+0.55*n+0.15*n2);
    if(yy<18&&Math.abs(x-W/2)<4.5)a*=0.25;// the door: thinner fog
    if(yy<21&&yy>=18&&Math.abs(x-W/2)<3)a*=0.35;
    if(((yy>60&&yy<70)||(yy>100&&yy<110))&&Math.abs(x-W/2)<1.5)a*=0.3;// slit windows
    if(yy<6)a*=yy/6;// it does not quite touch the ground
    const v=200+n2*40,i=(y*W+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=Math.max(0,Math.min(255,a*210))}
  g.putImageData(id,0,0);return FT[fr]=c}
})();

// ===== SIGNATURE DETAILS: things the words promise, made to stand on the map =====
// The Second Wind's bar is the hull of an upturned boat. Benedek's half-finished saints all share one face.
(function(){
const Pf=g=>(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
const shadow=(g,cx,cy,rx,ry)=>{g.fillStyle='rgba(0,0,0,0.45)';g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.fill()};

// ---- the upturned hull: one segment per tile, 'hull:0' (stern) to 'hull:3' (bow), lying along the y axis ----
PROPX.hull=(g,cx,cy,t,wind,seed)=>{const i=seed%60,N=4,Ax=-16,Ay=8,Wx=8.5,Wy=4.25,HM=14,BANDS=8,SL=8;
  const wOf=s=>s<0.5?0.78+0.22*s/0.5:s>2.3?Math.sqrt(Math.max(0,(N-s)/(N-2.3))):1;
  const pt=(u,th)=>{const s=i+u+0.5,w=wOf(s),h=HM*(0.45+0.55*Math.min(1,w));return [cx+Ax*u+Math.cos(th)*w*Wx,cy+Ay*u+Math.cos(th)*w*Wy-Math.sin(th)*h]};
  shadow(g,cx,cy+1,11,5);
  for(let k=0;k<SL;k++){const u0=-0.5+k/SL,u1=u0+1/SL;
    for(let j=0;j<BANDS;j++){const a=Math.PI*(1-j/BANDS),b=Math.PI*(1-(j+1)/BANDS),m=(a+b)/2;
      // light from the upper left: the keel catches it, the near flank is in shade
      let v=58+Math.max(0,Math.sin(m))*100-Math.max(0,Math.cos(m))*18+(j%2?0:10);
      const p=[pt(u0,a),pt(u0,b),pt(u1,b),pt(u1,a)];g.fillStyle=gr(v);g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let q=1;q<4;q++)g.lineTo(p[q][0],p[q][1]);g.closePath();g.fill()}}
  // plank seams, keel, tar line at the gunwale
  g.lineWidth=1;for(const th of [0.35,0.75,1.15,2.0,2.45]){g.strokeStyle=gr(th<1.57?40:70);g.beginPath();for(let k=0;k<=SL;k++){const [x,y]=pt(-0.5+k/SL,th);k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  g.strokeStyle=gr(205);g.beginPath();for(let k=0;k<=SL;k++){const [x,y]=pt(-0.5+k/SL,Math.PI/2);k?g.lineTo(x,y-0.5):g.moveTo(x,y-0.5)}g.stroke();
  g.strokeStyle=gr(18);g.beginPath();for(let k=0;k<=SL;k++){const [x,y]=pt(-0.5+k/SL,0.02);k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  const P=Pf(g);
  // barnacles low on the flank
  for(let q=0;q<5;q++){const u=-0.45+((seed*7+q*13)%9)/10,[x,y]=pt(u,0.18+(q%2)*0.2);P(x,y,1,1,190)}
  if(i===3){// the stem comes down to the ground at the bow
    const [x0,y0]=pt(0.5,Math.PI/2),[x1,y1]=pt(0.42,0.01);g.strokeStyle=gr(30);g.lineWidth=2;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(x0-1,y1-3,x1,y1+1);g.stroke()}
  // what stands on the keel: bottles, a mug, one bottle of something that glows
  const top=u=>pt(u,Math.PI/2);
  if(i===1){let [x,y]=top(-0.2);P(x-1,y-6,3,6,50);P(x,y-8,1,2,60);P(x,y-5,1,3,140);[x,y]=top(0.15);P(x-1,y-4,4,4,150);P(x+3,y-3,1,2,150);P(x-1,y-4,4,1,220)}
  if(i===2){let [x,y]=top(-0.25);P(x-1,y-7,3,7,90);P(x,y-9,1,2,90);P(x,y-6,1,4,170);[x,y]=top(0.1);
    const gl=0.75+0.25*Math.sin(t*2.1);P(x-1,y-7,3,7,70);P(x,y-9,1,2,80);P(x,y-6,1,5,Math.round(200+55*gl));P(x-2,y-4,1,1,Math.round(150*gl));P(x+2,y-5,1,1,Math.round(150*gl))}
};
ART.propH.hull=14;

// ---- a saint in salt, half out of the block; every face is the same face ----
const saintFace=(P,x,y)=>{P(x-2,y,5,6,228);P(x-2,y,1,6,196);P(x+2,y+1,1,5,176);// oval head
  P(x-1,y+2,1,1,120);P(x+1,y+2,1,1,120);// closed eyes, two short lids
  P(x,y+3,1,2,190);P(x,y+5,1,1,150);P(x-3,y-1,7,1,150);P(x-3,y,1,6,140);P(x+3,y,1,6,120);P(x-2,y+6,5,1,120)};// hair line, jaw shadow// long nose, small mouth
PROPX.saint=(g,cx,cy,t,wind,seed)=>{const P=Pf(g),s=seed%4;shadow(g,cx,cy,9,3.5);
  // a rough plinth
  P(cx-7,cy-4,14,4,150);P(cx-7,cy-4,14,1,200);P(cx+3,cy-4,4,4,110);
  if(s===0){// a raw block with the face only just come out of it
    P(cx-5,cy-20,10,16,206);P(cx+1,cy-20,4,16,160);P(cx-5,cy-20,10,1,236);for(let q=0;q<6;q++)P(cx-4+(q*3)%9,cy-17+q*2,2,1,170);
    saintFace(P,cx-1,cy-19);P(cx-3,cy-13,6,1,180)}
  else if(s===1){// head and shoulders finished, the rest still stone with chisel scars
    P(cx-5,cy-14,10,10,200);P(cx+1,cy-14,4,10,156);for(let q=0;q<5;q++)P(cx-4+q*2,cy-12+(q%2)*3,1,2,150);
    P(cx-4,cy-17,8,4,214);P(cx+1,cy-17,3,4,170);// shoulders
    saintFace(P,cx-0.5,cy-23);P(cx-3,cy-24,7,2,190)}// a veil line
  else if(s===2){// nearly done: robe folds, hands pressed together
    P(cx-4,cy-17,8,13,214);P(cx+1,cy-17,3,13,166);for(let q=0;q<3;q++)P(cx-3+q*2,cy-13,1,9,176);
    P(cx-1,cy-15,2,3,236);P(cx-1,cy-16,2,1,200);
    saintFace(P,cx-0.5,cy-24);P(cx-3,cy-25,7,1,200);P(cx-4,cy-24,1,8,196);P(cx+3,cy-24,1,8,160)}
  else{// fallen: the head alone, face up on the plinth
    P(cx-5,cy-7,10,3,170);P(cx-3,cy-11,7,5,224);P(cx+1,cy-11,3,5,180);P(cx-2,cy-9,1,1,120);P(cx+1,cy-9,1,1,120);P(cx-3,cy-8,7,1,196);
    for(let q=0;q<4;q++)P(cx-6+q*4,cy-1,2,1,220)}// salt chips
};
ART.propH.saint=26;
// salt chips and a little fish half-carved, where he works
PROPX.saltchips=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);for(let q=0;q<9;q++)P(cx-8+((seed*5+q*7)%16),cy-3+((seed+q*3)%6),q%3?1:2,1,q%2?230:190);
  P(cx-3,cy-3,6,2,215);P(cx+3,cy-4,2,1,200);P(cx+3,cy-2,2,1,200);P(cx-2,cy-3,1,1,90)};
ART.propPass.saltchips=1;ART.propH.saltchips=2;

// ---- what people sit and stand on ----
// drawn under the figure by drawEnt, so nobody hovers on nothing
ART.seat=(g,kind,sx,sy)=>{const P=Pf(g);
  if(kind==='block'){// an upturned block of salt
    P(sx-6,sy-6,12,6,196);P(sx-6,sy-6,12,1,232);P(sx+2,sy-6,4,6,150);P(sx-6,sy-1,12,1,110);for(let q=0;q<3;q++)P(sx-5+q*4,sy-4+(q%2),1,1,160)}
  else if(kind==='crate'){P(sx-6,sy-8,12,8,110);P(sx-6,sy-8,12,1,170);P(sx+2,sy-8,4,8,80);P(sx-6,sy-5,8,1,70);P(sx-6,sy-1,12,1,50);P(sx-4,sy-8,1,8,80);P(sx+1,sy-8,1,8,70)}
  else if(kind==='stool'){P(sx-4,sy-6,8,2,140);P(sx-4,sy-6,8,1,190);P(sx-3,sy-4,1,4,90);P(sx+2,sy-4,1,4,70);P(sx,sy-4,1,3,60)}
};
ART.seatH={block:6,crate:8,stool:6};

// ---- Mr. Teethe's stall, hung with masks: every face a different mood, none of them his ----
const MASKS=['grin','weep','blank','howl','sly','grin','sleep'];
const mask=(P,x,y,k,v)=>{P(x-2,y,5,6,v);P(x-1,y-1,3,1,v);P(x-1,y+6,3,1,v-30);P(x+2,y,1,6,v-40);// face
  const D=20;switch(k){
  case 'grin':P(x-1,y+1,1,1,D);P(x+1,y+1,1,1,D);P(x-2,y+3,5,1,D);P(x-1,y+4,3,1,D);for(let i=0;i<3;i++)P(x-1+i,y+3,1,1,i%2?D:235);break;
  case 'weep':P(x-1,y+2,1,1,D);P(x+1,y+2,1,1,D);P(x-1,y+3,1,2,150);P(x,y+5,1,1,D);break;
  case 'blank':P(x-1,y+2,1,1,D);P(x+1,y+2,1,1,D);break;
  case 'howl':P(x-1,y+1,1,2,D);P(x+1,y+1,1,2,D);P(x-1,y+4,3,2,D);break;
  case 'sly':P(x-1,y+2,2,1,D);P(x+1,y+1,1,1,D);P(x-1,y+4,2,1,D);P(x+1,y+3,1,1,D);break;
  case 'sleep':P(x-1,y+2,2,1,120);P(x+1,y+2,1,1,120);P(x,y+4,1,1,D);break}};
PROPX.maskstall=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);shadow(g,cx,cy,14,5);
  // counter: a low box, front face toward the viewer
  P(cx-12,cy-9,24,3,150);P(cx-12,cy-9,24,1,190);P(cx-12,cy-6,24,6,96);P(cx+4,cy-6,8,6,70);for(let i=0;i<4;i++)P(cx-10+i*6,cy-5,1,5,60);
  // trinkets on the counter: a dish of teeth, a small box
  P(cx-8,cy-11,5,2,200);for(let i=0;i<3;i++)P(cx-7+i,cy-12,1,1,240);P(cx+3,cy-12,4,3,120);P(cx+3,cy-12,4,1,170);
  // posts and a crossbar
  P(cx-13,cy-30,2,24,70);P(cx+11,cy-30,2,24,56);P(cx-14,cy-31,28,2,90);P(cx-14,cy-31,28,1,140);
  // the masks hang on strings and turn a little in the draught
  for(let i=0;i<4;i++){const x=cx-9+i*6,sw_=Math.round(Math.sin(t*1.3+i*1.7)*wind*0.6),k=MASKS[(seed+i)%MASKS.length];
    P(x,cy-29,1,2+(i%2)*2,130);mask(P,x+sw_,cy-27+(i%2)*2,k,i%2?196:228)}
};
ART.propH.maskstall=30;

// ---- growth: weeds at the foot of walls, sedge where there is water, salt-bloom in sheltered corners ----
// Placed by rule rather than by hand, so it is always somewhere a plant would choose to be. Never blocks a step.
PROPX.growth=(g,cx,cy,t,wind,seed)=>{const P=Pf(g),k=seed%60,h=s=>hash(seed,s,57),sw=(i,a)=>Math.round(Math.sin(t*1.6+i+seed)*wind*a);
  if(k===1){for(let i=0;i<6;i++){const x=cx-6+i*2+Math.round(h(i)*2),len=6+Math.round(h(i+9)*6),b=sw(i,1.2);g.strokeStyle=gr(i%2?120:160);g.lineWidth=1;g.beginPath();g.moveTo(x+0.5,cy-1);g.quadraticCurveTo(x+0.5,cy-len*0.6,x+0.5+b,cy-len);g.stroke()}
    if(h(20)>0.5)P(cx+1+sw(3,1.2),cy-11,1,3,90);return}// a bulrush head
  if(k===2){for(let i=0;i<3;i++){const x=cx-4+i*4,len=5+Math.round(h(i)*4),b=sw(i,0.8);P(x,cy-len,1,len,110);P(x-1+b,cy-len-2,3,2,i===1?245:225);P(x+b,cy-len-3,1,1,255)}
    P(cx-5,cy-1,10,1,90);return}
  if(k===3){for(let i=0;i<4;i++){const x=cx-3+i*2;P(x,cy-2-(i%2)*2,1,2+(i%2)*2,i%2?150:120)}return}
  // weeds: a ragged clump with a few broad leaves
  for(let i=0;i<5;i++){const x=cx-5+i*2+Math.round(h(i)*2),len=2+Math.round(h(i+5)*4);P(x,cy-len,1,len,100+((i*37)%60));if(i%2)P(x+1,cy-len+1,2,1,140)}
  P(cx-6,cy-1,12,1,70)};
ART.propPass.growth=1;ART.propH.growth=4;
const OUTF=new Set([',','.','g','s','n','m','a','w']),WET=new Set(['~','u']);
ART.growth=function(m,def){if(!def.cliffs)return;const W=m.w,H=m.h,T=(x,y)=>x<0||y<0||x>=W||y>=H?null:m.t[y*W+x];
  const taken=new Set(def.ents.concat(REACT.ENTS[m.id]||[]).map(d=>d.x+','+d.y));
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const t=T(x,y);if(!t||t.block||t.prop||t.void||!OUTF.has(t.ch)||taken.has(x+','+y))continue;
    let wet=0,wall=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=T(x+dx,y+dy);if(!n)continue;if(WET.has(n.ch))wet++;else if(n.w)wall++}
    const r=hash(x,y,211);let v=-1;
    if(wet&&r<0.3)v=1;else if(wall&&r<0.13)v=hash(x,y,223)<0.25?2:0;else if(t.ch==='n'&&r<0.06)v=3;
    if(v>=0){t.prop='growth';t.pv=v}}};
})();

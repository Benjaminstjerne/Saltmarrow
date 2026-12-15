// ===== PROP VARIETY: species of tree, many kinds of grave, real skeletons, harbour and beach things =====
// Wraps ART.prop: a variant drawer can return false to fall back to the original look.
const PROPX={};
(function(){
const _prop=ART.prop;
ART.prop=function(g,type,cx,cy,t,wind,seed,lit){const f=PROPX[type];if(f&&f(g,cx,cy,t,wind,seed,lit)!==false)return;_prop(g,type,cx,cy,t,wind,seed,lit)};
const Pf=g=>(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
const LN=(g,x0,y0,x1,y1,v,w)=>{g.strokeStyle=gr(v);g.lineWidth=w||1;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
const H=(seed,k)=>hash(seed,k,77);
// a small skull, facing the viewer
function skull(P,x,y,v){v=v||215;P(x-2,y-3,5,4,v);P(x-3,y-2,1,2,v-30);P(x+3,y-2,1,2,v-50);P(x-1,y+1,3,1,v-15);P(x-1,y-2,1,2,6);P(x+1,y-2,1,2,6);P(x,y,1,1,50);P(x-1,y+2,1,1,v-40);P(x+1,y+2,1,1,v-40)}
function ribs(P,x,y,v){P(x,y,1,9,v-30);for(let i=0;i<4;i++){P(x-3,y+1+i*2,3,1,v-i*8);P(x+1,y+1+i*2,3,1,v-20-i*8)}}

// ---------------- trees ----------------
PROPX.tree=(g,cx,cy,t,wind,seed)=>{const s=seed%4,P=Pf(g);
  if(s===0)return false;
  if(s===1){// a weeping tree: curtains of pale leaves
    LN(g,cx,cy,cx-2,cy-18,4,6);LN(g,cx-2,cy-18,cx+1,cy-32,4,5);LN(g,cx,cy,cx-2,cy-18,70,3);LN(g,cx-2,cy-18,cx+1,cy-32,74,2);P(cx-2,cy-28,1,18,130);
    for(let i=-3;i<=3;i++)LN(g,cx+1,cy-32,cx+i*5,cy-40+Math.abs(i)*2,i<0?60:52,2);
    for(let i=0;i<30;i++){const x=cx-17+i*1.2+(H(seed,i)-0.5)*2,y0=cy-41+Math.pow(Math.abs(i-15)/15,1.6)*12,len=14+H(seed,i+40)*18;
      P(x-1,y0,3,len+1,4);for(let k=0;k<len;k++){const v=k<3?150:100-k*1.5+((i+k)%4===0?40:0);P(x,y0+k,1,1,v)}}
    for(let i=0;i<8;i++)P(cx-14+i*4,cy-40+Math.abs(i-4),2,1,190);
    return}
  if(s===2){// cypress: a dark flame
    for(let y=0;y<60;y++){const u=y/60,w=Math.round(1+7*Math.sin(Math.min(1,u*1.25+0.05)*Math.PI)*(1-u*0.35));
      P(cx-w-1,cy-6-y,w*2+3,1,4)}
    for(let y=0;y<60;y++){const u=y/60,w=Math.round(1+7*Math.sin(Math.min(1,u*1.25+0.05)*Math.PI)*(1-u*0.35));
      for(let x=-w;x<=w;x++){const n=hash(x+cx,Math.floor(y/2),seed);let v=40+n*26;if(x<-w+2)v+=50;if(x>w-2)v-=16;if((x+y)%5===0&&n>0.6)v+=30;P(cx+x,cy-6-y,1,1,v)}}
    P(cx-1,cy-6,3,6,40);P(cx-1,cy-6,1,6,100);return}
  // pale blossom tree: the oak, flowering out of season
  _prop(g,'tree',cx,cy,t,wind,seed);const br=treeShape(seed,false);
  for(const [x1,y1,x2,y2,w,d] of br)if(d>=2)for(let k=0;k<7;k++){const a=H(seed,k+d*11+x2*3)*7,r=2+H(seed,k+50+d)*5;P(cx+x2+Math.cos(a)*r,cy+y2+Math.sin(a)*r*0.7,1,1,k%3?240:200)}
  for(let k=0;k<9;k++)P(cx-10+H(seed,k+90)*20,cy-1+H(seed,k+99)*4,1,1,230)};
PROPX.deadtree=(g,cx,cy,t,wind,seed)=>{const s=seed%5,P=Pf(g);if(s<3)return false;
  _prop(g,'deadtree',cx,cy,t,wind,seed);const br=treeShape(seed,true);
  if(s===3){// a hanged man, long past caring
    let best=null;for(const b of br)if(b[5]===1&&(!best||b[2]>best[2]))best=b;if(!best)return;
    const x=cx+best[2]-2,y=cy+best[3];LN(g,x,y,x,y+10,170);
    P(x-1,y+10,3,3,180);P(x,y+11,1,1,10);P(x-2,y+13,5,9,60);P(x-2,y+13,1,9,110);P(x-1,y+22,1,7,70);P(x+1,y+22,1,6,64);P(x-3,y+14,1,6,70);P(x+3,y+14,1,6,60);
    P(x-1,y+29,1,1,150);P(x+1,y+28,1,1,150);return}
  for(let i=0;i<3;i++){const b=br[(seed+i*5)%br.length];const x=cx+b[2],y=cy+b[3];P(x-2,y-3,4,3,10);P(x+1,y-4,2,2,10);P(x+3,y-3,1,1,140);P(x-3,y-2,1,1,10)}};// crows

// ---------------- graves ----------------
PROPX.grave=(g,cx,cy,t,wind,seed)=>{const s=seed%6,P=Pf(g);if(s===0)return false;
  P(cx-7,cy-1,14,2,50);
  if(s===1){// ringed cross
    P(cx-1,cy-22,4,22,150);P(cx+2,cy-22,1,22,100);P(cx-7,cy-17,14,3,150);P(cx-7,cy-15,14,1,96);
    g.strokeStyle=gr(165);g.lineWidth=2;g.beginPath();g.arc(cx+1,cy-16,5,0,7);g.stroke();P(cx-3,cy-1,9,2,120)}
  else if(s===2){// broken slab, leaning
    g.fillStyle=gr(124);g.beginPath();g.moveTo(cx-6,cy);g.lineTo(cx-8,cy-12);g.lineTo(cx-2,cy-15);g.lineTo(cx+1,cy-11);g.lineTo(cx+4,cy-13);g.lineTo(cx+5,cy);g.closePath();g.fill();
    g.fillStyle=gr(84);g.beginPath();g.moveTo(cx+5,cy);g.lineTo(cx+4,cy-13);g.lineTo(cx+7,cy-12);g.lineTo(cx+7,cy);g.fill();LN(g,cx-3,cy-14,cx-1,cy-4,40);
    P(cx+5,cy-2,4,2,110);P(cx+8,cy-1,2,1,100)}// fallen shard
  else if(s===3){// small obelisk with a chain
    for(let y=0;y<24;y++){const w=Math.round(3+(24-y)/8);P(cx-w,cy-2-y,w*2,1,165);P(cx,cy-2-y,w,1,120)}P(cx-5,cy-3,10,3,110);
    for(let i=0;i<6;i++)P(cx-4+i*1.5,cy-12+Math.abs(i-2.5)*1.2,1,1,60)}
  else if(s===4){// a weeping angel, hands over its eyes
    P(cx-5,cy-4,10,4,110);P(cx-3,cy-20,6,16,175);P(cx+1,cy-20,2,16,130);P(cx-2,cy-24,4,4,190);P(cx-2,cy-22,4,2,150);// hands over face
    g.fillStyle=gr(150);g.beginPath();g.moveTo(cx-3,cy-19);g.lineTo(cx-11,cy-26);g.lineTo(cx-9,cy-12);g.closePath();g.fill();g.fillStyle=gr(115);g.beginPath();g.moveTo(cx+3,cy-19);g.lineTo(cx+11,cy-25);g.lineTo(cx+9,cy-12);g.closePath();g.fill();
    for(let i=0;i<4;i++)P(cx-9+i,cy-23+i*3,1,2,95);P(cx-1,cy-18,1,4,70)}// streaks like tears
  else{// sunk stone; something is coming up through the earth in front of it
    P(cx-5,cy-9,10,8,118);P(cx-4,cy-10,8,1,118);P(cx+3,cy-9,2,8,82);P(cx-6,cy-2,12,2,40);
    P(cx-2,cy+1,5,2,30);P(cx-1,cy-3,1,4,210);P(cx+1,cy-4,1,5,215);P(cx+3,cy-3,1,4,205);P(cx-2,cy-2,1,3,200);P(cx-1,cy,4,1,190)}};

// ---------------- bones & skulls ----------------
PROPX.bones=(g,cx,cy,t,wind,seed)=>{const s=seed%4,P=Pf(g);if(s===0)return false;
  if(s===1){// a ribcage with its spine trailing away
    for(let i=0;i<6;i++)P(cx-6+i*2,cy-2+(i%2),2,1,170);for(let i=0;i<4;i++){g.strokeStyle=gr(205-i*10);g.lineWidth=1;g.beginPath();g.arc(cx-2+i*2.5,cy-1,3.2,Math.PI,0);g.stroke()}
    P(cx+6,cy-1,4,1,200)}
  else if(s===2){skull(P,cx-2,cy-2,205);P(cx-1,cy+1,4,1,180);for(let i=0;i<4;i++)P(cx+3+i*2,cy+i%2,1,1,170)}// skull, jaw knocked loose, vertebrae
  else{for(let i=0;i<5;i++){const a=H(seed,i)*3-1.5,l=5+H(seed,i+9)*4;LN(g,cx-l*Math.cos(a)+i,cy-1-l*Math.sin(a)*0.4,cx+l*Math.cos(a)+i,cy-1+l*Math.sin(a)*0.4,195-i*12)}skull(P,cx+1,cy-4,220)}};
PROPX.skull=(g,cx,cy,t,wind,seed)=>{const s=seed%3,P=Pf(g);if(s===0)return false;
  if(s===1){for(const [x,y] of [[-5,0],[0,0],[5,0],[-2,-5],[3,-5],[0,-10]])skull(P,cx+x,cy-3+y,220-Math.abs(x)*4+y)}// a little cairn of skulls
  else{P(cx,cy-24,1,24,80);P(cx+1,cy-24,1,24,40);skull(P,cx,cy-27,225);P(cx-1,cy-33,3,3,230);P(cx,cy-35,1,2,255)}};// on a stake, with a candle stub on the crown

// ---------------- crates, barrels, stones ----------------
PROPX.crate=(g,cx,cy,t,wind,seed)=>{const s=seed%3,P=Pf(g);if(s===0)return false;
  const box=(x,y,w,h)=>{P(x,y,w,h,92);P(x+w/2,y,w/2,h,64);P(x,y-2,w,2,124);P(x,y+h/2,w,1,48);P(x+w/2-1,y,1,h,40)};
  if(s===1){box(cx-8,cy-10,14,10);box(cx-5,cy-20,10,8)}
  else{P(cx-7,cy-8,14,8,84);P(cx,cy-8,7,8,58);P(cx-8,cy-10,5,2,120);P(cx+3,cy-11,6,2,110);// lid off
    for(let i=0;i<4;i++){P(cx-5+i*3,cy-9,3,1,200);P(cx-4+i*3,cy-10,1,1,30)}P(cx+7,cy,5,1,190);P(cx+11,cy-1,1,1,20)}};// fish spilling out
PROPX.barrel=(g,cx,cy,t,wind,seed)=>{const s=seed%3;if(s===0)return false;
  if(s===1){_prop(g,'barrel',cx-4,cy-1,t,wind,seed);_prop(g,'barrel',cx+5,cy+1,t,wind,seed);return}
  const P=Pf(g);g.fillStyle=gr(86);g.beginPath();g.ellipse(cx-1,cy-5,8,5,0,0,7);g.fill();g.fillStyle=gr(40);g.beginPath();g.ellipse(cx+6,cy-5,3,4,0,0,7);g.fill();
  P(cx-6,cy-8,1,7,40);P(cx-1,cy-9,1,8,40);P(cx+9,cy-3,5,2,30);P(cx+13,cy-2,3,1,60)};// tipped over, leaking tar
PROPX.boulder=(g,cx,cy,t,wind,seed)=>{const s=seed%3,P=Pf(g);if(s===0)return false;
  const stone=(x,y,rx,ry,v)=>{g.fillStyle=gr(8);g.beginPath();g.ellipse(x,y,rx+1,ry+1,0,0,7);g.fill();g.fillStyle=gr(v);g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.fillStyle=gr(v+40);g.beginPath();g.ellipse(x-rx*0.3,y-ry*0.4,rx*0.45,ry*0.35,0,0,7);g.fill()};
  if(s===1){stone(cx-3,cy-7,7,7,96);stone(cx+5,cy-6,5,6,84);for(let i=0;i<9;i++)P(cx-8+H(seed,i)*12,cy-12+H(seed,i+5)*8,1,1,160)}// split, lichened
  else{stone(cx-6,cy-3,4,3,92);stone(cx+5,cy-4,5,4,104);stone(cx,cy-8,4,4,120)}};

// ---------------- new things ----------------
PROPX.skeleton=(g,cx,cy,t,wind,seed)=>{const s=seed%4,P=Pf(g),v=200;
  if(s===0){// sat down against nothing and never got up
    LN(g,cx-1,cy-1,cx+7,cy,v-20,1);LN(g,cx,cy-1,cx+6,cy+1,v-40,1);P(cx+7,cy-1,2,1,v);
    ribs(P,cx-2,cy-12,v);skull(P,cx,cy-15,220);LN(g,cx-4,cy-11,cx-6,cy-3,v-30);LN(g,cx+2,cy-11,cx+4,cy-4,v-40);P(cx-7,cy-3,2,1,v);P(cx-3,cy-3,5,2,170)}
  else if(s===1){// kneeling, hands together, still praying
    P(cx-3,cy-2,7,2,170);LN(g,cx-2,cy-1,cx-6,cy,v-30);ribs(P,cx-1,cy-14,v);skull(P,cx+1,cy-18,215);LN(g,cx+2,cy-12,cx+4,cy-16,v-20);LN(g,cx-3,cy-12,cx+3,cy-16,v-40);P(cx+3,cy-17,2,2,230)}
  else if(s===2){// face down, one arm still reaching
    P(cx-9,cy-2,12,1,170);for(let i=0;i<4;i++)P(cx-8+i*3,cy-3,2,1,195);skull(P,cx+5,cy-3,210);LN(g,cx+3,cy-1,cx+11,cy-2,v);for(let i=0;i<4;i++)P(cx+11+i,cy-3+(i%2),1,1,v+20);
    LN(g,cx-9,cy-2,cx-14,cy-1,v-40);LN(g,cx-9,cy-1,cx-14,cy+1,v-50)}
  else{// chained upright to a stake
    P(cx-1,cy-30,3,30,60);P(cx-1,cy-30,1,30,110);ribs(P,cx,cy-21,v);skull(P,cx+1,cy-24,215);LN(g,cx-2,cy-20,cx-3,cy-12,v-20);LN(g,cx+3,cy-20,cx+4,cy-12,v-30);
    LN(g,cx,cy-12,cx-1,cy,v-20);LN(g,cx+1,cy-12,cx+2,cy,v-40);for(let i=0;i<7;i++)P(cx-3+i,cy-16+(i%2),1,1,i%2?140:80)}};
PROPX.gibbet=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);
  P(cx-6,cy-60,3,60,52);P(cx-6,cy-60,1,60,96);P(cx-6,cy-60,20,3,58);LN(g,cx-4,cy-46,cx+4,cy-58,58,2);P(cx-9,cy-2,9,2,40);
  LN(g,cx+11,cy-57,cx+11,cy-48,120);// chain
  const top=cy-48;for(let i=0;i<5;i++)P(cx+5+i*3,top,1,20,72+i*6);P(cx+4,top,14,2,90);P(cx+4,top+19,14,2,80);g.strokeStyle=gr(80);g.lineWidth=1;g.beginPath();g.arc(cx+11,top,7,Math.PI,0);g.stroke();
  skull(P,cx+11,top+5,210);ribs(P,cx+10,top+8,190);LN(g,cx+9,top+9,cx+7,top+18,180);LN(g,cx+13,top+9,cx+15,top+17,170);
  for(let i=0;i<3;i++)P(cx+6+i*4,top+20+i,1,2,150);// small bones fallen through the bars
  P(cx+7,cy-1,8,1,170)};
PROPX.bollard=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);P(cx-3,cy-9,6,9,60);P(cx-3,cy-9,2,9,110);P(cx-4,cy-11,8,2,90);P(cx-4,cy-11,8,1,150);
  for(let i=0;i<4;i++)P(cx-3,cy-7+i*2,6,1,i%2?170:120);if(seed%2){LN(g,cx+3,cy-6,cx+16,cy+2,130);LN(g,cx+3,cy-5,cx+16,cy+3,80)}};
PROPX.driftwood=(g,cx,cy,t,wind,seed)=>{const P=Pf(g),a=(H(seed,1)-0.5)*0.8;LN(g,cx-10*Math.cos(a),cy-1-5*Math.sin(a),cx+10*Math.cos(a),cy-1+5*Math.sin(a),8,4);
  LN(g,cx-10*Math.cos(a),cy-2-5*Math.sin(a),cx+10*Math.cos(a),cy-2+5*Math.sin(a),176,2);LN(g,cx+3,cy-2,cx+7,cy-7,160,1);P(cx-9,cy-3,2,1,220)};
PROPX.wrack=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);for(let i=0;i<12;i++){const x=cx-12+i*2,y=cy-1+Math.sin(i*0.9+seed)*1.5;P(x,y,2,1,i%3?40:70)}
  for(let i=0;i<4;i++)P(cx-10+H(seed,i)*20,cy-2+H(seed,i+4)*3,1,1,235);if(seed%3===0){P(cx+4,cy-3,3,2,200);P(cx+5,cy-3,1,1,40)}};// weed, shells, a crab shell
PROPX.dune=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);for(let i=0;i<9;i++){const x=cx-9+i*2+(H(seed,i)-0.5)*2,h=5+H(seed,i+20)*9,lean=(H(seed,i+40)-0.3)*4;
  LN(g,x,cy,x+lean,cy-h,i%2?110:150);P(x+lean,cy-h,1,1,190)}};
PROPX.ropecoil=(g,cx,cy,t,wind,seed)=>{g.strokeStyle=gr(150);g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.ellipse(cx,cy-2-i,6-i,3-i*0.5,0,0,7);g.stroke()}const P=Pf(g);P(cx+5,cy-1,6,1,130)};
PROPX.fishrack=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);P(cx-11,cy-20,2,20,56);P(cx+10,cy-20,2,20,50);P(cx-11,cy-20,23,2,70);P(cx-11,cy-12,23,1,60);
  for(let i=0;i<7;i++){const x=cx-9+i*3,l=5+((seed+i)%3);P(x,cy-18,2,l,i%2?190:160);P(x,cy-18+l,2,1,80);if(i===3){P(x,cy-11,2,7,220);P(x,cy-11,1,1,10)}}};// one of the fish is not a fish
PROPX.crane=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);P(cx-4,cy-46,5,46,58);P(cx-4,cy-46,1,46,100);P(cx-7,cy-3,11,3,46);LN(g,cx-2,cy-44,cx+20,cy-56,62,3);LN(g,cx-2,cy-30,cx+12,cy-50,62,2);
  LN(g,cx+19,cy-55,cx+19,cy-26,130);P(cx+17,cy-27,4,3,90);LN(g,cx+19,cy-24,cx+18,cy-20,90);// hook
  P(cx-8,cy-10,6,6,80);P(cx-7,cy-9,4,4,40)};// winch
PROPX.piling=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);for(let i=0;i<(seed%2?2:3);i++){const x=cx-5+i*5,h=14+((seed+i*7)%12);P(x,cy-h,3,h,64);P(x,cy-h,1,h,110);P(x-1,cy-h-1,5,1,130);P(x,cy-3,3,1,200)}};
PROPX.cairn=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);let y=cy;for(let i=0;i<5;i++){const w=10-i*2;g.fillStyle=gr(6);g.beginPath();g.ellipse(cx+(i%2),y-2,w/2+1,2.6,0,0,7);g.fill();g.fillStyle=gr(120+i*16);g.beginPath();g.ellipse(cx+(i%2),y-2,w/2,2,0,0,7);g.fill();y-=3.5}
  if(seed%2){P(cx-1,y-4,2,4,230)}};
PROPX.pots=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);for(let i=0;i<3;i++){const x=cx-8+i*6,y=cy-(i===1?4:0);P(x,y-7,6,7,90);for(let k=0;k<3;k++)P(x,y-6+k*2,6,1,40);P(x+1,y-8,4,1,130)}};

Object.assign(ART.propH,{skeleton:20,gibbet:62,bollard:11,driftwood:4,wrack:2,dune:12,ropecoil:4,fishrack:22,crane:58,piling:26,cairn:18,pots:12});
Object.assign(ART.propPass,{driftwood:1,wrack:1,dune:1,ropecoil:1});
})();

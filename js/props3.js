// ===== PROPS OF THE HUSH, THE CATACOMBS AND THE CHOIR =====
// The Hush is where forgotten things go: furniture of lost rooms, toys, letters, clocks.
(function(){
const Pf=g=>(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
const LN=(g,x0,y0,x1,y1,v,w)=>{g.strokeStyle=gr(v);g.lineWidth=w||1;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
const H=(seed,k)=>hash(seed,k,91);
const shadow=(g,cx,cy,rx,ry)=>{g.fillStyle='rgba(0,0,0,0.45)';g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.fill()};

// a kitchen chair; sometimes fallen, sometimes with a coat still over its back
PROPX.chair=(g,cx,cy,t,wind,seed)=>{const P=Pf(g),s=seed%3;shadow(g,cx,cy,7,2.5);
  if(s===2){// fallen on its back
    // seat stands on edge, legs pointing at the viewer, the back flat in the mud
    P(cx-10,cy-3,16,3,120);P(cx-10,cy-3,16,1,170);for(let i=0;i<4;i++)P(cx-9+i*4,cy-2,1,1,70);
    P(cx+3,cy-12,3,9,150);P(cx+3,cy-12,3,1,200);P(cx+5,cy-11,1,8,90);for(const [x,y] of [[4,-16],[8,-14],[5,-12],[9,-10]])P(cx+x,cy+y,1,5,130);return}
  P(cx-5,cy-9,10,2,130);P(cx-5,cy-9,10,1,190);// seat
  P(cx-5,cy-7,1,7,120);P(cx+4,cy-7,1,7,90);P(cx-3,cy-6,1,5,70);P(cx+2,cy-6,1,5,60);// legs
  P(cx+3,cy-22,2,14,110);P(cx-4,cy-22,2,14,160);P(cx-4,cy-22,8,2,180);P(cx-4,cy-17,8,1,140);P(cx-4,cy-13,8,1,130);// back
  if(s===1){// a coat left on it, for someone who did not come back
    P(cx-5,cy-22,10,3,70);P(cx-6,cy-19,12,11,52);P(cx-6,cy-19,2,11,96);P(cx+4,cy-18,2,13,34);P(cx-1,cy-18,1,7,120);P(cx-3,cy-9,4,3,46);P(cx-2,cy-15,1,1,180);P(cx-2,cy-12,1,1,180)}};

// a cradle on rockers, rocking by itself
PROPX.cradle=(g,cx,cy,t,wind,seed)=>{const P=Pf(g),a=Math.sin(t*1.3+seed)*0.12;shadow(g,cx,cy,9,3);
  g.save();g.translate(cx,cy-2);g.rotate(a);
  g.strokeStyle=gr(150);g.lineWidth=2;g.beginPath();g.arc(0,-14,14,0.35*Math.PI,0.65*Math.PI);g.stroke();
  P(-9,-13,18,8,130);P(-9,-13,18,1,190);for(let i=0;i<6;i++)P(-8+i*3,-12,1,6,70);// slats
  P(-10,-20,5,8,150);P(-10,-20,5,1,200);// hood
  P(-6,-15,12,3,200);P(-6,-15,12,1,236);// a shroud folded back
  P(-5,-17,3,2,180);P(-5,-17,1,1,10);// something small and pale looking out
  g.restore()};

// a long-case clock; its face has no hands
PROPX.clock=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);shadow(g,cx,cy,7,2.5);
  P(cx-5,cy-40,10,40,74);P(cx-5,cy-40,2,40,140);P(cx+3,cy-40,2,40,44);P(cx-6,cy-42,12,3,150);P(cx-4,cy-45,8,3,110);P(cx-1,cy-47,2,2,190);
  P(cx-4,cy-38,8,8,200);P(cx-4,cy-38,8,1,120);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;P(cx+Math.cos(a)*3-0.5,cy-34+Math.sin(a)*3-0.5,1,1,60)}
  P(cx-3,cy-26,6,18,14);// the window for the pendulum
  const sw=seed%2?Math.sin(t*2.2)*2:0;LN(g,cx,cy-25,cx+sw,cy-12,150);P(cx+sw-1,cy-13,3,3,190);
  P(cx-5,cy-4,10,4,100);P(cx-5,cy-4,10,1,150)};

// a rocking horse with one eye gone
PROPX.rockhorse=(g,cx,cy,t,wind,seed)=>{const P=Pf(g),a=Math.sin(t*0.9+seed)*0.06;shadow(g,cx,cy,10,3);g.save();g.translate(cx,cy-2);g.rotate(a);
  g.strokeStyle=gr(140);g.lineWidth=2;g.beginPath();g.arc(0,-20,20,0.3*Math.PI,0.7*Math.PI);g.stroke();
  P(-7,-12,1,10,150);P(6,-12,1,10,120);P(-5,-11,1,8,110);P(4,-11,1,8,90);
  P(-8,-17,15,6,210);P(-8,-17,15,1,240);P(-8,-12,15,1,150);// body
  P(4,-25,4,9,215);P(6,-27,6,4,220);P(11,-26,2,3,190);P(4,-26,2,1,60);P(3,-24,1,8,40);// neck, head, mane
  P(8,-26,1,1,10);// the one eye
  P(-10,-16,3,1,60);P(-11,-15,2,4,50);// tail
  P(-3,-19,6,2,60);// saddle
  g.restore()};

// a perambulator; there is something dark under the hood
PROPX.pram=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);shadow(g,cx,cy,9,3);
  for(const x of [-6,5]){g.strokeStyle=gr(110);g.lineWidth=1;g.beginPath();g.arc(cx+x,cy-3,3,0,7);g.stroke();P(cx+x,cy-3,1,1,140)}
  P(cx-8,cy-13,16,8,96);P(cx-8,cy-13,16,1,170);P(cx-8,cy-6,16,1,50);
  g.fillStyle=gr(70);g.beginPath();g.moveTo(cx-8,cy-13);g.quadraticCurveTo(cx-8,cy-24,cx+1,cy-22);g.lineTo(cx+1,cy-13);g.fill();
  for(let i=0;i<3;i++)LN(g,cx-8+i*3,cy-13,cx-4+i*2,cy-22+i,130);
  P(cx-5,cy-16,5,3,6);P(cx-3,cy-15,1,1,200);
  LN(g,cx+7,cy-12,cx+12,cy-19,150);P(cx+10,cy-20,5,1,190)};

// a birdcage on a stand, its door open
PROPX.birdcage=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);shadow(g,cx,cy,5,2);
  P(cx-4,cy-1,8,1,70);P(cx,cy-22,1,22,80);P(cx-1,cy-22,1,22,40);
  const top=cy-40;g.strokeStyle=gr(170);g.lineWidth=1;g.beginPath();g.arc(cx,top+6,7,Math.PI,0);g.stroke();
  for(let i=0;i<7;i++){P(cx-6+i*2,top+6,1,12,i%2?150:120)}P(cx-7,top+18,15,1,150);P(cx-7,top+6,15,1,120);P(cx,top-3,1,3,150);
  P(cx+7,top+9,1,7,170);P(cx+8,top+9,3,1,170);// the door, swung out
  for(let i=0;i<3;i++)P(cx-3+i*3+H(seed,i)*2,cy-2-H(seed,i+5)*2,2,1,230)};// feathers below

// a dressmaker's dummy, pinned
PROPX.mannequin=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);shadow(g,cx,cy,5,2);
  P(cx-4,cy-1,8,1,60);P(cx,cy-14,1,13,70);
  g.fillStyle=gr(190);g.beginPath();g.moveTo(cx-5,cy-34);g.quadraticCurveTo(cx-7,cy-26,cx-4,cy-20);g.lineTo(cx-3,cy-14);g.lineTo(cx+3,cy-14);g.lineTo(cx+4,cy-20);g.quadraticCurveTo(cx+7,cy-26,cx+5,cy-34);g.closePath();g.fill();
  P(cx+2,cy-33,3,19,140);P(cx-5,cy-35,10,2,170);P(cx-1,cy-38,2,3,110);P(cx-2,cy-39,4,1,150);
  for(let i=0;i<5;i++)P(cx-3+H(seed,i)*6,cy-31+H(seed,i+9)*14,1,1,20);// pins
  if(seed%2){P(cx-6,cy-30,12,1,40);P(cx-6,cy-30,1,10,40)}};// a tape measure hung on it

// an umbrella, open, upside down in the mud, full of rain
PROPX.umbrella=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);
  g.fillStyle=gr(60);g.beginPath();g.moveTo(cx-10,cy-8);g.quadraticCurveTo(cx,cy+1,cx+10,cy-8);g.lineTo(cx+8,cy-9);g.quadraticCurveTo(cx,cy-3,cx-8,cy-9);g.fill();
  for(let i=0;i<5;i++)LN(g,cx-9+i*4.5,cy-8+Math.abs(i-2)*0.5,cx,cy-2,50);
  g.fillStyle=gr(120);g.beginPath();g.ellipse(cx,cy-8,8,1.6,0,0,7);g.fill();P(cx-3,cy-9,4,1,190);
  LN(g,cx,cy-3,cx+3,cy-18,150,1);g.strokeStyle=gr(170);g.beginPath();g.arc(cx+5,cy-18,2,Math.PI,0);g.stroke()};

// an empty frame leaning on nothing; the portrait has walked out
PROPX.frame=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);shadow(g,cx,cy,7,2);
  P(cx-7,cy-26,14,24,150);P(cx-6,cy-25,12,22,40);P(cx-5,cy-24,10,20,14);P(cx-7,cy-26,14,1,200);P(cx-7,cy-26,1,24,190);
  for(let i=0;i<4;i++)P(cx-7+i*4,cy-27,2,1,200);
  P(cx-2,cy-19,4,4,24);P(cx-3,cy-15,6,10,24);// the outline of where someone sat
  LN(g,cx+4,cy-4,cx+9,cy,60)};

// unsent letters, some of them still trying to leave
PROPX.letters=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);
  for(let i=0;i<7;i++){const x=cx-8+H(seed,i)*14,y=cy-2+H(seed,i+7)*3;P(x,y-2,5,3,200+i*5);P(x,y-2,5,1,240);P(x+2,y-1,1,1,120)}
  for(let i=0;i<2;i++){const ph=(t*0.3+i*0.5+seed*0.1)%1,x=cx-4+i*6+Math.sin(t*2+i)*3,y=cy-4-ph*30;if(ph>0.9)continue;const f=Math.sin(t*6+i)>0;P(x,y,f?4:2,f?2:3,230)}};

// a child's shoes, set neatly side by side
PROPX.shoes=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);for(const dx of [-3,2]){P(cx+dx-1,cy-3,4,3,60);P(cx+dx-1,cy-3,4,1,150);P(cx+dx+2,cy-2,1,2,40);P(cx+dx,cy-4,2,1,120);P(cx+dx,cy-3,1,1,10)}
  if(seed%2){P(cx-3,cy-5,1,2,180);P(cx+5,cy-5,1,2,180)}};

// a piano sinking into the marsh, tilted, its lid open like a mouth
PROPX.piano=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);g.save();g.translate(cx,cy);g.rotate(-0.12);
  P(-12,-22,24,20,44);P(-12,-22,24,2,140);P(-12,-22,2,20,100);P(10,-22,2,20,24);
  P(-10,-12,20,3,210);for(let i=0;i<10;i++)P(-10+i*2+1,-12,1,2,i%3===1?30:180);// keys, some missing
  P(-11,-27,22,5,60);P(-11,-27,22,1,160);// lid raised
  P(-6,-19,1,6,150);P(3,-18,1,5,150);// candle sconces
  g.restore();P(cx-14,cy-2,28,3,40);P(cx-14,cy-2,28,1,110);P(cx-9,cy-3,4,1,150);P(cx+4,cy-3,6,1,140)};// the marsh closing over its feet

// salt grown into crystals where the Salt-Mother weeps
PROPX.saltcrystal=(g,cx,cy,t,wind,seed)=>{const P=Pf(g),n=3+seed%3;shadow(g,cx,cy,8,2.5);
  for(let i=0;i<n;i++){const x=cx-6+i*12/n+H(seed,i)*3,h=8+H(seed,i+3)*18,w=3+H(seed,i+6)*3,lean=(H(seed,i+9)-0.5)*4;
    g.fillStyle=gr(230);g.beginPath();g.moveTo(x,cy-1);g.lineTo(x+lean,cy-h);g.lineTo(x+w*0.5+lean,cy-h-3);g.lineTo(x+w,cy-1);g.closePath();g.fill();
    g.fillStyle=gr(150);g.beginPath();g.moveTo(x+w*0.5,cy-1);g.lineTo(x+w*0.5+lean,cy-h-3);g.lineTo(x+w,cy-1);g.closePath();g.fill();P(x+lean,cy-h,1,2,255)}};

// a pew of the drowned choir, built of long bones lashed with sinew
PROPX.bonepew=(g,cx,cy,t,wind,seed)=>{const P=Pf(g);shadow(g,cx,cy,12,3);
  for(let i=0;i<2;i++){const y=cy-8-i*4;P(cx-12,y,24,2,200-i*20);P(cx-12,y,24,1,230);P(cx-13,y-1,2,3,215);P(cx+11,y-1,2,3,200)}
  for(const x of [-10,9]){P(cx+x,cy-8,2,8,170);P(cx+x,cy-1,3,1,190)}
  P(cx-12,cy-19,24,3,180);P(cx-13,cy-20,3,4,210);P(cx+10,cy-20,3,4,200);for(let i=0;i<6;i++)P(cx-10+i*4,cy-16,1,4,150);
  if(seed%2)P(cx-3,cy-14,6,2,90)};// a hymnal left open

Object.assign(ART.propH,{chair:22,cradle:20,clock:47,rockhorse:27,pram:22,birdcage:40,mannequin:39,umbrella:18,frame:27,letters:4,shoes:3,piano:27,saltcrystal:24,bonepew:20});
Object.assign(ART.propPass,{letters:1,shoes:1,umbrella:1});
})();

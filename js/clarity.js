// ===== CLARITY PASS: every object should look like what its name says =====
// Props and things that read as smudges at phone size are redrawn larger, with a dark outline and one clear
// silhouette; things that borrowed another thing's picture (a shoe drawn as a sack, a ferry drawn as a stair,
// murals drawn as notes) get their own.
(function(){
const P_=g=>(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
const sh=(g,cx,cy,rx,ry,a)=>{g.fillStyle=`rgba(0,0,0,${a||0.4})`;g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.fill()};
const poly=(g,pts,v)=>{g.fillStyle=gr(v);g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.fill()};
const line=(g,x0,y0,x1,y1,v,w)=>{g.strokeStyle=gr(v);g.lineWidth=w||1;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};

// ---------------------------------------------------------------- props
PROPX.bollard=(g,cx,cy,t,wind,seed)=>{const P=P_(g);sh(g,cx,cy,7,3);
  P(cx-4,cy-11,8,11,26);P(cx-3,cy-10,6,10,72);P(cx-3,cy-10,2,10,118);P(cx+2,cy-10,1,10,48);/* iron post */
  P(cx-5,cy-14,10,4,26);P(cx-4,cy-13,8,2,96);P(cx-4,cy-13,8,1,150);/* mushroom cap */
  for(let k=0;k<3;k++){P(cx-4,cy-8+k*2,8,1,k%2?150:178);P(cx-4,cy-7+k*2,8,1,96)}/* rope turns */
  if(seed%2){g.strokeStyle=gr(150);g.lineWidth=1.4;g.beginPath();g.moveTo(cx+4,cy-5);g.quadraticCurveTo(cx+9,cy+1,cx+15,cy+2);g.stroke()}};
PROPX.books=(g,cx,cy,t,wind,seed)=>{const P=P_(g);sh(g,cx,cy,10,4);const n=3+seed%3;
  for(let i=0;i<n;i++){const w=14-(i%2)*3,x=cx-7+((i*5+seed)%4)-1,y=cy-3-i*3,c=[60,110,46,90,70][(i+seed)%5];
    P(x-1,y-1,w+2,4,24);P(x,y,w,3,c);P(x+1,y+1,w-3,1,214);P(x,y,1,3,c+40)}
  const y=cy-4-n*3;/* the one left open on top */
  poly(g,[[cx-8,y],[cx-1,y-1],[cx-1,y+3],[cx-8,y+4]],222);poly(g,[[cx,y-1],[cx+7,y],[cx+7,y+4],[cx,y+3]],200);
  P(cx-1,y-1,1,4,70);for(let k=0;k<2;k++){P(cx-7,y+1+k,5,1,120);P(cx+1,y+1+k,5,1,110)}};
PROPX.bed=(g,cx,cy,t,wind,seed)=>{const P=P_(g);sh(g,cx,cy,14,5);
  P(cx-13,cy-16,3,16,30);P(cx-12,cy-15,1,15,90);P(cx-13,cy-17,3,1,120);/* head post */
  P(cx-10,cy-13,1,10,40);P(cx+11,cy-10,3,10,30);P(cx+12,cy-9,1,9,80);/* foot post */
  P(cx-11,cy-9,23,6,26);P(cx-10,cy-8,21,4,206);/* mattress */
  P(cx-3,cy-9,14,5,26);P(cx-2,cy-8,12,4,124);P(cx-2,cy-8,12,1,160);P(cx+3,cy-8,1,4,96);/* blanket, folded */
  P(cx-10,cy-11,6,3,26);P(cx-9,cy-11,4,2,236);/* pillow */
  P(cx-10,cy-3,1,3,40);P(cx+10,cy-3,1,3,40)};
PROPX.letters=(g,cx,cy,t,wind,seed)=>{const P=P_(g);
  for(let i=0;i<4+seed%3;i++){const x=cx-10+hash(i,1,seed)*18,y=cy-4+hash(i,2,seed)*7-(i===0?Math.max(0,Math.sin(t*1.3+seed))*3*wind:0),r=hash(i,3,seed)>0.5;
    P(x-1,y-1,r?8:6,r?5:7,30);P(x,y,r?6:4,r?3:5,224);if(r){P(x+1,y,1,1,140);P(x+2,y+1,2,1,140);P(x+4,y,1,1,140)}else{P(x,y+1,4,1,150)}P(x+(r?2:1),y+1,2,1,i%2?40:70)}};/* wax seals */
PROPX.ropecoil=(g,cx,cy,t,wind,seed)=>{sh(g,cx,cy,9,4);
  for(let k=4;k>=0;k--){g.fillStyle=gr(k%2?96:150);g.beginPath();g.ellipse(cx,cy-2-k*0.6,3+k*1.4,1.6+k*0.7,0,0,7);g.fill();g.strokeStyle=gr(36);g.lineWidth=0.6;g.stroke()}
  g.fillStyle=gr(30);g.beginPath();g.ellipse(cx,cy-4.5,2,1,0,0,7);g.fill();
  g.strokeStyle=gr(150);g.lineWidth=1.3;g.beginPath();g.moveTo(cx+8,cy-2);g.quadraticCurveTo(cx+12,cy+2,cx+6+seed%5,cy+4);g.stroke()};
PROPX.shoes=(g,cx,cy,t,wind,seed)=>{const P=P_(g);sh(g,cx,cy,9,3);
  const shoe=(x,y,v)=>{P(x-1,y-4,9,5,24);P(x,y-3,7,3,v);P(x,y-4,3,1,v+20);P(x+1,y-3,2,1,30);P(x,y,8,1,190);P(x+3,y-3,1,1,200);P(x+5,y-2,1,1,200)};
  shoe(cx-8,cy+1,70);shoe(cx+1,cy-1,58)};
PROPX.stool=(g,cx,cy,t,wind,seed)=>{const P=P_(g);sh(g,cx,cy,7,3);
  line(g,cx-4,cy-6,cx-6,cy,40,1.5);line(g,cx+4,cy-6,cx+6,cy,40,1.5);line(g,cx,cy-6,cx+1,cy+1,60,1.5);
  g.fillStyle=gr(26);g.beginPath();g.ellipse(cx,cy-7,7,3,0,0,7);g.fill();g.fillStyle=gr(140);g.beginPath();g.ellipse(cx,cy-7.5,6,2.2,0,0,7);g.fill();P(cx-4,cy-9,5,1,178)};
PROPX.umbrella=(g,cx,cy,t,wind,seed)=>{const sw=Math.sin(t*0.8+seed)*wind*0.06;sh(g,cx,cy,11,4);
  g.save();g.translate(cx,cy-6);g.rotate(-0.5+sw);/* an open black umbrella, fallen on its side */
  g.fillStyle=gr(24);g.beginPath();g.moveTo(-11,0);g.quadraticCurveTo(0,-14,11,0);g.lineTo(7,1);g.lineTo(3,-1);g.lineTo(0,1);g.lineTo(-3,-1);g.lineTo(-7,1);g.closePath();g.fill();
  g.strokeStyle=gr(70);g.lineWidth=0.8;for(const x of [-7,-3,3,7]){g.beginPath();g.moveTo(0,-8);g.lineTo(x,0);g.stroke()}
  g.strokeStyle=gr(130);g.lineWidth=1.2;g.beginPath();g.moveTo(0,-9);g.lineTo(0,9);g.arc(2.5,9,2.5,Math.PI,0,true);g.stroke();g.restore()};
PROPX.frame=(g,cx,cy,t,wind,seed)=>{const P=P_(g);sh(g,cx,cy,9,3);
  line(g,cx-6,cy,cx-3,cy-18,50,1.4);line(g,cx+6,cy,cx+3,cy-18,50,1.4);line(g,cx,cy-2,cx+1,cy-14,40,1);/* easel */
  P(cx-9,cy-26,18,20,24);P(cx-8,cy-25,16,18,176);P(cx-6,cy-23,12,14,24);/* gilt frame */
  P(cx-5,cy-22,10,12,seed%2?58:48);/* nothing in it: whatever it framed has been forgotten */
  for(const [x,y] of [[-9,-26],[7,-26],[-9,-8],[7,-8]])P(cx+x,cy+y,2,2,230);P(cx-2,cy-26,4,1,230);
  P(cx-4,cy-21,1,10,70)};
PROPX.face=(g,cx,cy,t,wind,seed)=>{const a=0.55+0.25*Math.sin(t*0.7+seed),bob=Math.sin(t*0.9+seed*1.7)*1;
  g.globalAlpha=0.35*a;g.fillStyle=gr(220);g.beginPath();g.ellipse(cx,cy-1,9,3.5,0,0,7);g.fill();/* the ripple it makes */
  g.globalAlpha=a;g.fillStyle=gr(214);g.beginPath();g.ellipse(cx,cy-4+bob,5,6,0,0,7);g.fill();
  g.fillStyle=gr(150);g.fillRect(cx-5,cy-2+bob,10,2);/* the waterline across the chin */
  g.fillStyle=gr(40);g.fillRect(cx-3,cy-6+bob,2,1);g.fillRect(cx+1,cy-6+bob,2,1);g.fillRect(cx-1,cy-3+bob,2,1);/* eyes shut, mouth a line */
  g.fillStyle=gr(170);g.fillRect(cx,cy-5+bob,1,2);g.globalAlpha=1};
PROPX.bones=(g,cx,cy,t,wind,seed)=>{const P=P_(g);sh(g,cx,cy,9,3,0.3);
  const bone=(x0,y0,x1,y1)=>{line(g,x0,y0,x1,y1,30,3);line(g,x0,y0,x1,y1,206,1.6);for(const [x,y] of [[x0,y0],[x1,y1]]){P(x-1.5,y-1.5,3,3,30);P(x-1,y-1,2,2,226)}};
  bone(cx-8,cy-1,cx+5,cy-4);bone(cx-6,cy-5,cx+7,cy);if(seed%3!==1){P(cx-2,cy-9,7,6,30);P(cx-1,cy-8,5,4,214);P(cx,cy-7,1,1,30);P(cx+2,cy-7,1,1,30);P(cx,cy-5,3,1,150)}};
for(const [k,h] of [['bollard',14],['books',18],['bed',16],['letters',5],['ropecoil',6],['shoes',5],['stool',9],['umbrella',12],['frame',26],['face',8],['bones',8]])ART.propH[k]=h;

// ---------------------------------------------------------------- things
const _thing=ART.thing;
ART.thing=function(g,type,cx,cy,t,seed){const P=P_(g);let mk=0;if(/^mural\d$/.test(type)){mk=+type[5];type='mural'}
  switch(type){
  case 'shoe':{sh(g,cx,cy,7,3);/* a child's buttoned shoe, grey as paper */
    P(cx-6,cy-6,12,6,26);P(cx-5,cy-5,10,4,168);P(cx-5,cy-7,4,2,26);P(cx-4,cy-6,3,1,150);/* toe and heel */
    P(cx-1,cy-6,4,1,40);P(cx+1,cy-5,1,1,40);P(cx-5,cy-1,11,1,96);P(cx+2,cy-4,1,1,60);return}
  case 'ferry':{/* a flat grey punt tied to a stake, a pole across it, a lantern hung at the bow */
    sh(g,cx,cy+1,17,5,0.3);const bob=Math.sin(t*0.9)*0.8;
    poly(g,[[cx-17,cy-3+bob],[cx+15,cy-6+bob],[cx+18,cy-2+bob],[cx+9,cy+4+bob],[cx-14,cy+3+bob]],26);
    poly(g,[[cx-15,cy-3+bob],[cx+14,cy-5+bob],[cx+15,cy-2+bob],[cx+8,cy+2+bob],[cx-13,cy+1+bob]],110);
    poly(g,[[cx-12,cy-2+bob],[cx+11,cy-4+bob],[cx+8,cy+bob],[cx-10,cy+bob]],52);
    for(let k=-1;k<2;k++)P(cx+k*7-1,cy-3+bob-k,2,4,130);/* thwarts */
    line(g,cx-14,cy-6+bob,cx+13,cy-10+bob,170,1.2);/* the pole */
    line(g,cx+17,cy-3,cx+18,cy-16,60,1.5);P(cx+16,cy-17,4,4,26);const fl=0.75+0.25*Math.sin(t*5);P(cx+17,cy-16,2,2,Math.round(150+fl*90));/* stake and lantern */
    line(g,cx+15,cy-3+bob,cx+18,cy-8,140,0.8);return}
  case 'drawndoor':{/* a door drawn in ink on the air: four lines, a knob, a cartouche, and the light behind it */
    const gl=0.6+0.4*Math.sin(t*1.3);g.globalAlpha=0.25*gl;g.fillStyle=gr(240);g.beginPath();g.ellipse(cx,cy-16,11,18,0,0,7);g.fill();g.globalAlpha=1;
    P(cx-8,cy-32,16,32,212);P(cx-7,cy-31,14,30,232);/* paper-pale, lit from inside */
    g.strokeStyle=gr(20);g.lineWidth=1.4;g.beginPath();g.moveTo(cx-7,cy);g.lineTo(cx-7,cy-30);g.lineTo(cx+7,cy-31);g.lineTo(cx+7,cy);g.stroke();
    g.lineWidth=0.8;g.strokeRect(cx-5,cy-28,10,8);g.strokeRect(cx-5,cy-17,10,12);P(cx+4,cy-14,2,2,20);
    P(cx-3,cy-35,6,3,20);P(cx-2,cy-34,4,1,200);/* the cartouche: LANTERN ROW */
    for(let i=0;i<3;i++)P(cx-7+i*6,cy+1+((i+Math.floor(t*2))%2),1,2,30);/* ink still running off the bottom */
    return}
  case 'mural':{/* a carved slab: the god falling out of the Sky-Sea, a different moment on each */
    const k=mk%4;sh(g,cx,cy,13,4);P(cx-12,cy-30,24,30,26);P(cx-11,cy-29,22,28,104);P(cx-11,cy-29,22,2,150);P(cx-11,cy-29,2,28,130);
    P(cx-9,cy-26,18,22,74);for(let i=0;i<3;i++)P(cx-9,cy-25+i*3,18,1,90);/* the sky-sea, as waves carved overhead */
    g.fillStyle=gr(196);const fy=cy-22+k*4,fx=cx-4+k*2;g.beginPath();g.ellipse(fx,fy,4,2.5,0.6+k*0.4,0,7);g.fill();
    for(let i=0;i<4;i++)P(fx-3+i*2,fy+2+(i%2),1,3+k,170);/* the falling god, ribs trailing */
    if(k===3){P(cx-9,cy-7,18,3,150);for(let i=0;i<5;i++)P(cx-8+i*4,cy-10,1,3,186)}/* the shallows, and the city beginning on his bones */
    P(cx-12,cy-31,24,1,170);return}
  case 'cairnsalt':{/* salt blocks heaped and sealed, crystals growing out of the joins */
    sh(g,cx,cy,12,4);const blocks=[[-10,-5,8,5],[-2,-5,9,5],[6,-4,6,4],[-7,-10,8,5],[1,-10,7,5],[-3,-15,7,5]];
    for(const [x,y,w,h] of blocks){P(cx+x-1,cy+y-1,w+2,h+2,30);P(cx+x,cy+y,w,h,206);P(cx+x,cy+y,w,1,236);P(cx+x+w-1,cy+y,1,h,170)}
    for(let i=0;i<5;i++){const x=cx-9+hash(i,1,9)*18,y=cy-6-hash(i,2,9)*10;P(x,y-3,1,4,250);P(x+1,y-1,1,2,226)}
    const gl=Math.sin(t*0.7);if(gl>0.6)P(cx,cy-16,1,1,255);return}
  case 'nest':{/* the Ink-Queen's nest: a heap of eaten pages, ink pooled at the bottom, pale eggs half buried */
    sh(g,cx,cy,15,5,0.5);g.fillStyle=gr(18);g.beginPath();g.ellipse(cx,cy-1,14,5,0,0,7);g.fill();
    for(let i=0;i<22;i++){const x=cx-12+hash(i,1,seed)*24,y=cy-3-hash(i,2,seed)*9*(1-Math.abs(x-cx)/16),w=3+hash(i,3,seed)*4;P(x,y,w,2,hash(i,4,seed)>0.5?200:150);P(x,y+2,w,1,40)}
    for(const [x,y] of [[-4,-7],[1,-8],[5,-6]]){P(cx+x-1,cy+y-1,5,5,30);P(cx+x,cy+y,3,4,226);P(cx+x,cy+y,1,1,250)}
    for(let i=0;i<4;i++){const ph=(t*0.4+i*0.25)%1;P(cx-8+i*5,cy-1+ph*2,1,1,60)}return}
  case 'bottle':{/* a green bottle on its side, corked with candle-wax, a curl of paper inside */
    sh(g,cx,cy,9,3);poly(g,[[cx-9,cy-4],[cx+3,cy-6],[cx+3,cy-1],[cx-9,cy+1]],26);poly(g,[[cx-8,cy-3],[cx+2,cy-5],[cx+2,cy-2],[cx-8,cy]],96);
    P(cx+3,cy-5,5,3,26);P(cx+3,cy-4,4,1,110);P(cx+7,cy-5,2,3,200);/* neck, wax */
    P(cx-6,cy-3,6,1,226);P(cx-5,cy-2,4,1,190);P(cx-7,cy-3,8,1,150);/* the paper, and a glint */
    const gl=0.5+0.5*Math.sin(t*1.7+seed);if(gl>0.8)P(cx-2,cy-4,1,1,255);return}
  case 'book':{/* a great book open on a small stand, pages lifting */
    sh(g,cx,cy,9,3);P(cx-2,cy-9,4,9,26);P(cx-1,cy-8,2,8,80);P(cx-5,cy-1,10,2,40);
    poly(g,[[cx-11,cy-14],[cx,cy-12],[cx,cy-8],[cx-11,cy-10]],26);poly(g,[[cx,cy-12],[cx+11,cy-14],[cx+11,cy-10],[cx,cy-8]],26);
    poly(g,[[cx-10,cy-14],[cx-1,cy-12],[cx-1,cy-9],[cx-10,cy-11]],228);poly(g,[[cx+1,cy-12],[cx+10,cy-14],[cx+10,cy-11],[cx+1,cy-9]],210);
    for(let i=0;i<3;i++){line(g,cx-9,cy-13+i+0.5,cx-2,cy-11+i+0.5,120,0.6);line(g,cx+2,cy-11+i+0.5,cx+9,cy-13+i+0.5,110,0.6)}
    const fl=Math.max(0,Math.sin(t*1.1+seed))*3;if(fl>0.3)poly(g,[[cx,cy-12],[cx+6,cy-14-fl],[cx+6,cy-12-fl],[cx,cy-9]],244);return}
  case 'sand':{/* a low mound above the tide-line, a ring of gull feathers pushed in quill-down */
    sh(g,cx,cy,13,4,0.25);g.fillStyle=gr(120);g.beginPath();g.ellipse(cx,cy-2,12,5,0,Math.PI,0);g.lineTo(cx+12,cy-1);g.ellipse(cx,cy-1,12,3,0,0,Math.PI);g.fill();
    g.fillStyle=gr(168);g.beginPath();g.ellipse(cx-2,cy-4,8,3,0,Math.PI,0);g.fill();
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2,x=cx+Math.cos(a)*12,y=cy-1+Math.sin(a)*4.5,sw=Math.sin(t*2+i)*0.6;line(g,x,y,x+sw,y-6,30,2);line(g,x,y,x+sw,y-6,i%3?236:200,1);P(x-1+sw,y-7,2,2,240)}
    return}
  }
  return _thing(g,type,cx,cy,t,seed)};
})();

// ===== THE LIVING WORLD: a day every real hour, the sun across the sky, weather, birds, small lives =====
// Everything here is visual or ambient. Nothing is saved: the time of day is read from the real clock,
// so the world keeps turning while the game is closed, and old saves need nothing new.
const WORLD={DAY:3600e3,toff:0,wForce:null,crit:[],rip:[],flash:0,thunderAt:0,_k:-1,_wt:null,_folkT:0};
// maps with a sky. The catacombs are under the city and the Choir under the sea: their time does not show.
WORLD.sky=()=>!!(M&&M.def&&['ribs','skull','fog'].includes(M.def.bg));
// t: 0 = midnight, 0.25 = sunrise, 0.5 = noon, 0.75 = sunset
WORLD.time=()=>{const t=((Date.now()+WORLD.toff)/WORLD.DAY)%1,e=Math.sin((t-0.25)*Math.PI*2);
  const dl=Math.max(0,Math.min(1,(e+0.12)/0.42)),tw=Math.exp(-(e/0.16)*(e/0.16)),phi=(t-0.25)*2*Math.PI;
  return {t,e,dl:dl*dl*(3-2*dl),tw,phi,night:e<-0.1}};
WORLD.clockName=()=>{const h=Math.floor(WORLD.time().t*24);return ['the dead of night','the dead of night','the small hours','the small hours','the small hours','before dawn','dawn','morning','morning','morning','late morning','noon','noon','afternoon','afternoon','afternoon','late afternoon','evening','dusk','nightfall','night','night','night','midnight'][h]};
// ---- weather: one state per six real minutes, from a fixed table, crossfaded over a minute ----
const WEATHER={ribs:[['clear',4],['mist',2],['rain',2.5],['storm',0.6],['gale',1]],skull:[['clear',3.5],['gale',2.5],['rain',2],['mist',1.5],['storm',0.6]],fog:[['mist',4],['pages',3],['clear',2],['rain',0.8]]};
WORLD.pick=(blk,bg)=>{const L=WEATHER[bg];if(!L)return 'clear';let s=0;for(const [,w] of L)s+=w;let r=hash(blk,bg.length*7,91)*s;for(const [k,w] of L){r-=w;if(r<=0)return k}return L[0][0]};
WORLD.weather=()=>{if(!WORLD.sky())return {k:'none',w:{}};if(WORLD.wForce){const w={};w[WORLD.wForce]=1;return {k:WORLD.wForce,w}}const P=6*60e3,now=Date.now(),blk=Math.floor(now/P),f=(now%P)/P,bg=M.def.bg;
  const a=WORLD.pick(blk-1,bg),b=WORLD.pick(blk,bg),x=Math.min(1,f*6),w={};w[a]=(w[a]||0)+1-x;w[b]=(w[b]||0)+x;return {k:x>0.5?b:a,w}};
WORLD.wet=()=>{const W_=WORLD.weather().w;return (W_.rain||0)+(W_.storm||0)};
// ---- light ----
// the multiplier on a map's own ambient light: about half at night, daylight by day (each sky its own: the
// Rib Quarter lies in the god's shadow, the shore is open to the sky, the Hush is always under fog)
const DAYAMB={ribs:290,skull:330,fog:230};
WORLD.ambK=()=>{if(!WORLD.sky())return 1;const T0=WORLD.time(),W_=WORLD.weather().w,base=M.def.amb,day=DAYAMB[M.def.bg]||base*2;
  const v=base*0.55+(day-base*0.55)*T0.dl+base*0.15*T0.tw;return v/base*(1-0.18*((W_.rain||0)+(W_.mist||0)*0.6+(W_.storm||0)*1.6))};
WORLD.lightK=L=>{if(!WORLD.sky())return 1;const n=1-WORLD.time().dl;return L.win?0.35+0.85*n:0.75+0.45*n};
// ---- sun shadows: every standing thing throws one, turning through the day ----
WORLD.sunDir=()=>{const T0=WORLD.time();if(T0.e<=0.02)return null;
  const ex=[0.7071,-0.7071],nx=[-0.7071,-0.7071],c=Math.cos(T0.phi),s=Math.sin(T0.phi);// sun rises in the east (screen right), climbs behind the city, sets in the west
  const sx=c*ex[0]+s*nx[0],sy=c*ex[1]+s*nx[1],len=Math.min(3.2,Math.max(0.35,0.55/Math.tan(Math.max(0.12,Math.asin(Math.min(1,T0.e))))));
  return {dx:-sx,dy:-sy,len,a:Math.min(0.3,0.34*T0.dl)*(1-0.7*((WORLD.weather().w.mist||0)+(WORLD.weather().w.rain||0)+(WORLD.weather().w.storm||0)))}};
WORLD.shadows=(ox0,oy0,x0,x1,y0,y1)=>{if(!WORLD.sky())return;const sd=WORLD.sunDir();if(!sd||sd.a<0.03)return;
  cx.fillStyle=`rgba(0,0,0,${sd.a.toFixed(3)})`;const sv=(dx,dy)=>[(dx-dy)*16,(dx+dy)*8];
  const quad=(x,y,h,w)=>{const [wx,wy]=wpos(x,y),bx=wx+ox0,by=wy+oy0+8,L=h/22*sd.len,[vx_,vy_]=sv(sd.dx*L,sd.dy*L),pl=Math.hypot(vx_,vy_)||1,nx_=-vy_/pl*w,ny_=vx_/pl*w*0.5;
    cx.beginPath();cx.moveTo(bx+nx_,by+ny_);cx.lineTo(bx+vx_+nx_*0.6,by+vy_+ny_*0.6);cx.lineTo(bx+vx_-nx_*0.6,by+vy_-ny_*0.6);cx.lineTo(bx-nx_,by-ny_);cx.closePath();cx.fill()};
  const block=(x,y)=>{// a wall throws the shadow of a block: the base swept along the sun
    const L=WH/22*sd.len,ox=sd.dx*L,oy=sd.dy*L,P=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]],Q=P.concat(P.map(([a,b])=>[a+ox,b+oy])).map(([a,b])=>{const [wx,wy]=wpos(a,b);return [wx+ox0,wy+oy0]});
    const H=hull(Q);cx.beginPath();H.forEach(([a,b],i)=>i?cx.lineTo(a,b):cx.moveTo(a,b));cx.closePath();cx.fill()};
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=M.t[y*M.w+x];if(t.void||!isSeen(x,y))continue;
    if(t.w)block(x,y);else if(t.prop){const h=ART.propH[t.prop]||0;if(h>6)quad(x,y,h,t.prop==='tree'||t.prop==='deadtree'?6:h>30?4:3)}}
  for(const e of M.ents)if(!e.dead&&!e.hidden&&e.kind!=='item'&&isSeen(e.x,e.y))quad(e.rx,e.ry,e.fd&&e.fd.boss?44:30,3);
  if(PL)quad(PL.rx,PL.ry,30,3)};
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
  for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
  for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
  up.pop();lo.pop();return lo.concat(up)}
// ---- the sky behind everything: sun or moon, stars, birds crossing ----
WORLD.skyDraw=(g,w,h,par,behind)=>{if(!WORLD.sky())return;const T0=WORLD.time();
  const daySky=()=>{if(behind==='dark'||T0.dl<=0.01&&T0.tw<0.05)return;/* the ribs keep their black sky */const v=Math.round(40+110*T0.dl+30*T0.tw),a=Math.min(1,T0.dl+T0.tw*0.6);const gg=g.createLinearGradient(0,0,0,h);gg.addColorStop(0,`rgba(${v},${v},${v},${a.toFixed(3)})`);gg.addColorStop(0.7,`rgba(${v*0.6|0},${v*0.6|0},${v*0.6|0},${a.toFixed(3)})`);gg.addColorStop(1,`rgba(${v*0.35|0},${v*0.35|0},${v*0.35|0},${a.toFixed(3)})`);g.fillStyle=gg;g.fillRect(0,0,w,h)};
  if(!behind)daySky();
  // stars between the ribs at night
  if(T0.dl<0.6){const a=(0.6-T0.dl)/0.6;for(let i=0;i<70;i++){const x=((hash(i,1,5)*w*1.6-par*0.03)%w+w)%w,y=hash(i,2,5)*h*0.62,tw_=0.5+0.5*Math.sin(T*(1+hash(i,3,5)*3)+i);
    g.fillStyle=`rgba(255,255,255,${(a*(0.25+0.6*tw_)*hash(i,4,5)).toFixed(3)})`;g.fillRect(Math.round(x),Math.round(y),1,1)}}
  // the sun by day, a pale moon by night (the moon rises as the sun sets)
  const body=(ph,el,r,v,glow)=>{if(el<-0.05)return;const x=w*(0.92-0.84*((ph%(2*Math.PI))/Math.PI))-par*0.02,y=h*(0.62-0.56*Math.max(0,el));
    const gg=g.createRadialGradient(x,y,0,x,y,r*glow);gg.addColorStop(0,`rgba(${v},${v},${v},0.5)`);gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.beginPath();g.arc(x,y,r*glow,0,7);g.fill();
    g.fillStyle=gr(v);g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  body(T0.phi,T0.e,9,235,5);
  const me=-T0.e;if(me>0){body(T0.phi+Math.PI,me,6,200,3);const x=w*(0.92-0.84*(((T0.phi+Math.PI)%(2*Math.PI))/Math.PI))-par*0.02,y=h*(0.62-0.56*me);g.fillStyle=gr(30);g.beginPath();g.arc(x+3,y-1,5,0,7);g.fill()}
  // a flock crossing high up, now and then
  const fl_=Math.floor(Date.now()/40000),k=(Date.now()%40000)/40000;if(hash(fl_,3,7)<0.55&&T0.e>-0.2){const n=3+Math.floor(hash(fl_,4,7)*6),y0=h*(0.12+hash(fl_,5,7)*0.3),dir=hash(fl_,6,7)<0.5?1:-1;
    for(let i=0;i<n;i++){const bx=(dir>0?-40+k*(w+80):w+40-k*(w+80))-dir*Math.abs(i-n/2)*7,by=y0+Math.abs(i-n/2)*4+Math.sin(T*2+i)*1.5,f=Math.sin(T*9+i*1.7)>0;
      g.fillStyle=gr(T0.dl>0.3?40:120);g.fillRect(Math.round(bx)-2,Math.round(by)-(f?1:0),2,1);g.fillRect(Math.round(bx)+1,Math.round(by)-(f?1:0),2,1);g.fillRect(Math.round(bx),Math.round(by),1,1)}}
  if(behind)daySky()};
// tint for a sky-background canvas: darker at night, warm-pale at noon, light shafts between the ribs by day
WORLD.skyTint=(g,w,h)=>{if(!WORLD.sky())return;const T0=WORLD.time();g.globalCompositeOperation='source-atop';
  if(T0.dl<1){g.fillStyle=`rgba(0,0,0,${((1-T0.dl)*0.5).toFixed(3)})`;g.fillRect(0,0,w,h)}
  if(false&&T0.dl>0.05){g.globalCompositeOperation='lighter';/* light shafts greyed the ribs */const sp=w*(0.9-0.8*((T0.phi%(2*Math.PI))/Math.PI));
    for(let i=0;i<4;i++){const x=sp+(i-1.5)*w*0.22,a=0.05*T0.dl*(0.6+0.4*Math.sin(T*0.3+i));const gg=g.createLinearGradient(x,0,x-w*0.3,h);gg.addColorStop(0,`rgba(255,255,255,${a.toFixed(3)})`);gg.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gg;g.beginPath();g.moveTo(x-14,0);g.lineTo(x+14,0);g.lineTo(x-w*0.3+40,h);g.lineTo(x-w*0.3-40,h);g.closePath();g.fill()}}
  g.globalCompositeOperation='source-over'};
// ---- weather on screen ----
WORLD.drawWeather=(ox0,oy0)=>{if(!WORLD.sky())return;const W_=WORLD.weather().w,T0=WORLD.time();
  // cloud shadows: soft, ragged, slow; they drift with the world, not across the screen
  if(T0.dl>0.1){const a=0.16*T0.dl*(1-(W_.mist||0));if(a>0.01){cx.globalAlpha=a;for(let i=0;i<4;i++){const img=WORLD.blob('cloud',i%3),sc=2.2+hash(i,1,4)*1.4,w=img.width*sc,h=img.height*sc;
      const x=hash(i,2,4)*1800+T*(4+wind*3)-cam.x,y=hash(i,3,4)*1100-cam.y*0.9,X=((x%(W+w+400))+(W+w+400))%(W+w+400)-w-200,Y=((y%(H+h+300))+(H+h+300))%(H+h+300)-h-150;cx.drawImage(img,X,Y,w,h)}cx.globalAlpha=1}}
  const rain=(W_.rain||0)+(W_.storm||0);
  if(rain>0.02){const n=Math.round(150*rain*(W*H/90000)),sl=wind*6+2;cx.fillStyle='rgba(230,230,230,0.55)';
    for(let i=0;i<n;i++){const sp=260+hash(i,1,3)*120,x=((hash(i,2,3)*(W+80)+T*sl*30)%(W+80))-40,y=((hash(i,3,3)*(H+60)+T*sp)%(H+60))-30;cx.fillRect(Math.round(x),Math.round(y),1,5);cx.fillRect(Math.round(x+sl*0.25),Math.round(y-3),1,3)}
    cx.fillStyle='rgba(220,220,220,0.5)';for(let i=0;i<n/3;i++){const ph=(T*2+hash(i,5,3))%1,x=hash(i,6,3)*W,y=hash(i,7,3)*H;if(ph<0.3){const r=1+ph*6;cx.fillRect(Math.round(x-r),Math.round(y),Math.round(r*2),1)}}}
  const mist=(W_.mist||0)+(M.def.bg==='fog'?0:0)+0.4*T0.tw*(M.def.bg==='skull'?1:0.5);
  if(mist>0.03){for(let i=0;i<7;i++){const img=WORLD.blob('mist',i%3),sc=1.6+hash(i,4,6)*1.2,w=img.width*sc,h=img.height*sc;cx.globalAlpha=Math.min(0.55,0.42*mist)*(0.6+0.4*Math.sin(T*0.13+i*1.9));
    const fx=((i*397+T*(2.5+wind*3)-cam.x*0.7)%(W+w)+W+w)%(W+w)-w*0.7,fy=((i*151-cam.y*0.7)%(H+h)+H+h)%(H+h)-h*0.6+Math.sin(T*0.2+i)*6;cx.drawImage(img,fx,fy,w,h)}cx.globalAlpha=1}
  const pg=W_.pages||0;if(pg>0.03){for(let i=0;i<Math.round(40*pg);i++){const x=((hash(i,8,3)*(W+40)+T*(8+wind*14)+Math.sin(T+i)*10)%(W+40))-20,y=((hash(i,9,3)*(H+40)+T*(18+hash(i,1,9)*14))%(H+40))-20,f=Math.sin(T*6+i)>0;
    cx.fillStyle=gr(215);cx.fillRect(Math.round(x),Math.round(y),f?3:1,f?2:3)}}};
// soft, ragged blobs for cloud shadow and mist, built once from noise
WORLD._bl={};WORLD.blob=(k,v)=>{const key=k+v;if(WORLD._bl[key])return WORLD._bl[key];const mist=k==='mist',W=mist?220:200,H=mist?60:110,c=mkC(W,H),g=c.getContext('2d'),id=g.createImageData(W,H),d=id.data,sd=v*17+(mist?5:1);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const nx=(x/W-0.5)*2,ny=(y/H-0.5)*2,r=Math.hypot(nx,ny*(mist?1:1.1));
    const n=vnoise(x*(mist?0.035:0.03),y*(mist?0.12:0.035),sd)*0.65+vnoise(x*0.09,y*0.11,sd+9)*0.35;
    let a=Math.max(0,1-r*r)*(mist?n*1.4-0.25:n*1.6-0.35);if(mist)a*=0.7+0.3*Math.sin(x*0.05+n*4);a=Math.max(0,Math.min(1,a));
    const i=(y*W+x)*4;d[i]=d[i+1]=d[i+2]=mist?235:0;d[i+3]=a*255}
  g.putImageData(id,0,0);return WORLD._bl[key]=c};
// lightning: drawn after the light pass, over everything
WORLD.drawFlash=()=>{if(WORLD.flash>0){cx.fillStyle=`rgba(255,255,255,${Math.min(0.55,WORLD.flash).toFixed(3)})`;cx.fillRect(0,0,W,H)}};
// ---- small lives: gulls, crows, crabs, rats, cats, moths, fish ----
const CRIT={gull:{h:10},crow:{h:9},crab:{h:3},rat:{h:3},cat:{h:7},moth:{h:0},fish:{h:0},bat:{h:0}};
WORLD.critKinds=()=>{const T0=WORLD.time(),id=M.id,day=T0.dl>0.25,nt=T0.dl<0.15,out=[];
  if(id==='shore'){if(day){out.push(['gull',['sand','wetsand','bone','deck'],5]);out.push(['crab',['wetsand','sand'],3])}else out.push(['crab',['wetsand'],4]);out.push(['fish',['water'],2])}
  if(id==='saltmarrow'){if(day)out.push(['gull',['plank','cobble','deck'],4]);if(!day)out.push(['rat',['cobble','ash','dirt'],4]);out.push(['cat',['cobble','plank'],1]);out.push(['fish',['water'],2])}
  if(id==='hush'){if(T0.dl>0.1)out.push(['crow',['marsh','grass','dirt'],5]);out.push(['fish',['water'],1])}
  if(id==='catacombs'){out.push(['rat',['bone','salt'],5]);out.push(['bat',['bone'],2])}
  if(nt&&WORLD.sky())out.push(['moth',null,6]);
  return out};
WORLD.stepLife=dt=>{if(!M||!PL||MODE==='title')return;
  if(WORLD._mid!==M.id){WORLD._mid=M.id;WORLD.crit=[];WORLD.rip=[]}
  // keep a handful of creatures near the player, never in view when they appear
  WORLD._sp=(WORLD._sp||0)-dt;if(WORLD._sp<=0){WORLD._sp=0.7;for(const [k,floors,max] of WORLD.critKinds()){const have=WORLD.crit.filter(c=>c.k===k).length;if(have>=max)continue;
    if(k==='moth'){const lamps=M.lights.filter(L=>!L.e&&!L.win&&Math.hypot(L.x-PL.x,L.y-PL.y)<10);if(lamps.length){const L=lamps[ri(lamps.length)];WORLD.crit.push({k,x:L.x+0.5,y:L.y+0.5,z:20,cx:L.x+0.5,cy:L.y+0.5,ph:R()*7})}continue}
    for(let tries=0;tries<12;tries++){const x=PL.x+ri(25)-12,y=PL.y+ri(25)-12,t=T_(x,y);if(!t||t.void||t.block||!floors.includes(t.f))continue;const d=Math.hypot(x-PL.x,y-PL.y);if(d<5)continue;
      if(k!=='fish'&&isVis(x,y)&&d<8)continue;if(k==='fish'){WORLD.rip.push({x:x+0.5,y:y+0.5,t:0,jump:1});break}
      WORLD.crit.push({k,x:x+0.5,y:y+0.5,z:k==='bat'?24:0,vx:0,vy:0,st:'idle',ph:R()*7,face:R()<0.5?-1:1,tm:1+R()*4});break}}}
  // ripples rising on open water, more when it rains
  WORLD._rp=(WORLD._rp||0)-dt;if(WORLD._rp<=0){WORLD._rp=0.25/(1+WORLD.wet()*6);const x=PL.x+ri(17)-8,y=PL.y+ri(17)-8,t=T_(x,y);if(t&&(t.f==='water'||t.f==='shallow'||t.f==='ink')&&isVis(x,y))WORLD.rip.push({x:x+R(),y:y+R(),t:0})}
  for(const r of WORLD.rip)r.t+=dt;WORLD.rip=WORLD.rip.filter(r=>r.t<(r.jump?1.6:1.2));
  for(const c of WORLD.crit){c.ph+=dt;const d=Math.hypot(c.x-PL.x,c.y-PL.y);
    if(c.k==='moth'){c.x=c.cx+Math.sin(c.ph*2.3)*0.5+Math.sin(c.ph*5.1)*0.15;c.y=c.cy+Math.cos(c.ph*1.7)*0.4;c.z=22+Math.sin(c.ph*3.3)*6;if(WORLD.time().dl>0.25)c.gone=1;continue}
    if(c.k==='bat'){c.x+=Math.cos(c.ph*0.9)*dt*1.2;c.y+=Math.sin(c.ph*1.3)*dt*1.2;c.z=22+Math.sin(c.ph*6)*5;if(d>16)c.gone=1;continue}
    const fly=c.k==='gull'||c.k==='crow';
    if(c.st==='idle'||c.st==='walk'){
      if(d<(fly?2.6:c.k==='cat'?2:2.2)){// startled
        const ax=(c.x-PL.x)/(d||1),ay=(c.y-PL.y)/(d||1);c.st=fly?'fly':'flee';c.vx=ax*(fly?2.6:3.2);c.vy=ay*(fly?2.6:3.2);c.face=(c.vx-c.vy)>0?1:-1;
        if(fly&&isVis(c.x|0,c.y|0))sfx(c.k==='gull'?'gullup':'crowup');if(c.k==='rat'&&isVis(c.x|0,c.y|0))sfx('squeak')}
      else{c.tm-=dt;if(c.tm<=0){c.tm=1.5+R()*4;if(c.st==='idle'&&R()<0.6){c.st='walk';const a=R()*7;const sp=c.k==='crab'?0.5:c.k==='cat'?0.35:c.k==='rat'?1.2:0.4;c.vx=Math.cos(a)*sp;c.vy=Math.sin(a)*sp;c.face=(c.vx-c.vy)>0?1:-1}else{c.st='idle';c.vx=c.vy=0}}
        if(c.st==='walk'){const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt,t=T_(nx|0,ny|0);if(!t||t.block||t.void||t.f==='water'){c.st='idle';c.vx=c.vy=0}else{c.x=nx;c.y=ny}}}}
    else if(c.st==='fly'){c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=dt*(26+c.z*0.5);if(c.z>140)c.gone=1}
    else if(c.st==='flee'){const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt,t=T_(nx|0,ny|0);if(!t||t.block||t.void||t.f==='water'){c.gone=1}else{c.x=nx;c.y=ny}if(d>9)c.gone=1}
    if(d>18)c.gone=1}
  WORLD.crit=WORLD.crit.filter(c=>!c.gone);
  // folk keep hours: at night many go home, lamplighters come out; quest people never leave
  WORLD._folkT-=dt;if(WORLD._folkT<=0){WORLD._folkT=4;dirtyConds=true}
  // storms: lightning and the thunder after it
  const st=WORLD.weather().w.storm||0;if(st>0.3&&R()<dt*0.04*st){WORLD.flash=0.6;WORLD.thunderAt=T+0.6+R()*2.2}
  if(WORLD.flash>0)WORLD.flash=Math.max(0,WORLD.flash-dt*2.2);
  if(WORLD.thunderAt&&T>=WORLD.thunderAt){WORLD.thunderAt=0;sfx('thunder')}};
WORLD.folkAway=e=>{if(!e.folk||!WORLD.sky())return false;const T0=WORLD.time(),h=hash(e.x,e.y,77);
  if(e.def.fk==='lantern')return T0.dl>0.65&&h<0.5;// lamplighters sleep by day
  if(e.def.fk==='forgotten'||e.def.fk==='drowned')return false;
  return T0.dl<0.12&&h<0.45};
// draw creatures and ripples into the depth list
WORLD.addLife=(D,ox0,oy0)=>{
  for(const r of WORLD.rip){if(!isSeen(r.x|0,r.y|0))continue;D.push({d:r.x+r.y-0.6,k:0,f:()=>{const [wx,wy]=wpos(r.x,r.y),sx=wx+ox0,sy=wy+oy0+8,p=r.t/(r.jump?1.6:1.2);
    cx.strokeStyle=`rgba(230,230,230,${(0.5*(1-p)).toFixed(3)})`;cx.lineWidth=1;cx.beginPath();cx.ellipse(sx,sy,2+p*9,1+p*4.5,0,0,7);cx.stroke();
    if(r.jump&&r.t<0.6){const q=r.t/0.6,z=Math.sin(q*Math.PI)*12;cx.fillStyle=gr(200);cx.fillRect(Math.round(sx-2+q*5),Math.round(sy-z),3,1);cx.fillRect(Math.round(sx-1+q*5),Math.round(sy-z-1),1,1)}}})}
  for(const c of WORLD.crit){if(!isVis(c.x|0,c.y|0)&&c.k!=='moth')continue;D.push({d:c.x+c.y+(c.z>20?3:0.3),k:2,f:()=>drawCrit(c,ox0,oy0)})}};
function flyer(P,up,b,w,t){P(-1,0,4,2,b);P(3,0,2,1,b);if(up){P(-3,-1,2,1,w);P(-5,-2,2,1,w);P(-7,-3,2,1,t);P(3,-1,2,1,w);P(5,-2,2,1,w);P(7,-3,2,1,t)}else{P(-4,0,3,1,w);P(-6,1,2,1,w);P(-7,2,1,1,t);P(4,1,3,1,w);P(7,2,1,1,w);P(8,3,1,1,t)}}
function drawCrit(c,ox0,oy0){const [wx,wy]=wpos(c.x,c.y),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0+8-(c.z||0)),P=(x,y,w,h,v)=>{cx.fillStyle=gr(v);cx.fillRect(sx+x*c.face,sy+y,w,h)},f=c.face,flap=Math.sin(c.ph*16)>0;
  if(c.z>2&&(c.k==='gull'||c.k==='crow'||c.k==='bat')){cx.fillStyle='rgba(0,0,0,0.25)';cx.fillRect(sx-2,Math.round(wy+oy0+8),4,1)}
  switch(c.k){
    case 'gull':if(c.st==='fly'){flyer(P,flap,230,205,60)}
      else{const pk=c.st==='idle'&&Math.sin(c.ph*1.3)>0.85?1:0;P(-4,-7,8,4,228);P(-4,-7,6,1,250);P(-5,-6,2,2,90);P(-3,-5,5,1,150);P(3,-9-pk,3,3,236);P(6,-8-pk,2,1,190);P(4,-8-pk,1,1,20);P(-1,-3,1,3,120);P(1,-3,1,3,120)}break;
    case 'crow':if(c.st==='fly'){flyer(P,flap,22,18,10)}
      else{const hop=c.st==='walk'&&Math.sin(c.ph*12)>0?1:0;P(-3,-7-hop,7,4,22);P(-5,-6-hop,2,2,16);P(3,-9-hop,3,3,26);P(6,-8-hop,2,1,70);P(4,-8-hop,1,1,200);P(-1,-3-hop,1,3,40);P(1,-3-hop,1,3,40)}break;
    case 'crab':{const s=Math.sin(c.ph*10)>0&&c.st!=='idle';cx.fillStyle=gr(150);cx.fillRect(sx-2,sy-2,4,2);cx.fillStyle=gr(110);cx.fillRect(sx-3,sy-1+(s?1:0),1,1);cx.fillRect(sx+2,sy-1+(s?0:1),1,1);cx.fillRect(sx-3,sy-3,1,1);cx.fillRect(sx+2,sy-3,1,1)}break;
    case 'rat':P(-3,-3,6,3,60);P(-3,-3,5,1,84);P(3,-3,2,2,70);P(5,-2,1,1,110);P(-6,-1,3,1,90);P(-7,0,1,1,90);if(WORLD.time().dl<0.3||M.id==='catacombs')P(3,-3,1,1,230);break;
    case 'cat':{const sit=c.st==='idle';if(sit){P(-1,-6,3,5,40);P(1,-8,2,2,44);P(1,-9,1,1,40);P(2,-9,1,1,40);P(-2,-2,1,1,40);if(WORLD.time().dl<0.3){P(1,-7,1,1,235);P(2,-7,1,1,235)}}else{P(-3,-4,6,2,40);P(3,-6,2,2,44);P(-4,-5,1,2,40);P(-2,-2,1,2,36);P(2,-2,1,2,36)}}break;
    case 'moth':cx.fillStyle=gr(220);cx.fillRect(sx,sy,flap?2:1,1);break;
    case 'bat':cx.fillStyle=gr(20);cx.fillRect(sx-1,sy,3,1);cx.fillRect(sx-3,sy+(flap?-1:1),2,1);cx.fillRect(sx+2,sy+(flap?-1:1),2,1);break}}

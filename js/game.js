// ===== SALTMARROW engine =====
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S=null, M=null, PL=null, MODE='title';
const cv=$('game'), cx=cv.getContext('2d',{willReadFrequently:true});
const ov=$('ov'), ox=ov.getContext('2d');
const VC=mkC(1,1),vx=VC.getContext('2d'),GC=mkC(1,1),gx=GC.getContext('2d'),LC=mkC(1,1),lx=LC.getContext('2d');
let W=200,H=200,PS=2,DPR=1;
const cam={x:0,y:0};
let T=0, wind=0.6, gust=0, gustT=0;
const OPT={sound:true,dither:true,zoom:1};
try{Object.assign(OPT,JSON.parse(localStorage.getItem('saltmarrow.opt')||'{}'))}catch(e){}
const saveOpt=()=>{try{localStorage.setItem('saltmarrow.opt',JSON.stringify(OPT))}catch(e){}};

// ---------- rng / dice ----------
const R=Math.random, ri=n=>Math.floor(R()*n);
const roll=(n,d)=>{let s=0;for(let i=0;i<n;i++)s+=1+ri(d);return s};

// ---------- state helpers (used by dialogue) ----------
const PC=()=>S.pc;
const fl=k=>S.f[k]; const sf=(k,v=1)=>{S.f[k]=v};
const qs=id=>S.q[id]||0;
function sq(id,n){const old=S.q[id]||0;if(n<=old&&!(n===101&&old<100))return;S.q[id]=n;const qd=QUESTS[id];
  if(n>=100)toast((n===101?'Quest resolved: ':'Quest complete: ')+qd.n);else if(old===0)toast('New quest: '+qd.n);else toast('Journal updated: '+qd.n);}
const has=i=>S.inv.some(x=>x.id===i)||Object.values(S.eq).includes(i);
function give(i,q=1){const it=ITEMS[i];if(!it)return;const ex=S.inv.find(x=>x.id===i);if(ex&&it.slot==='use')ex.q+=q;else S.inv.push({id:i,q});toast('Received: '+it.n)}
function take(i){const k=S.inv.findIndex(x=>x.id===i);if(k<0){for(const s in S.eq)if(S.eq[s]===i)S.eq[s]=null;return}if(S.inv[k].q>1)S.inv[k].q--;else S.inv.splice(k,1)}
function lore(k){if(!S.lore.includes(k)){S.lore.push(k);toast('Codex: '+LORE[k].n)}}
function chits(n){S.chits=Math.max(0,S.chits+n);if(n)toast((n>0?'+':'')+n+' chits')}
function hurtPC(n){S.pc.hp=Math.max(1,S.pc.hp-n);float(PL,'-'+n,1)}
function addEnt(n){const m=S.pc.marks.includes('storm')?0.5:1;S.ent=Math.min(100,S.ent+Math.round(n*m));hud()}
function hideEnt(id){const e=M.ents.find(e=>e.id===id);if(e){e.hidden=1;es(e).hidden=1}}
function xp(n){S.pc.xp+=n;float(PL,'+'+n+' XP',2);checkLevel();hud()}

// ---------- derived stats ----------
function eqItems(){return Object.values(S.eq).filter(Boolean).map(i=>ITEMS[i])}
function stat(k){const p=S.pc;let v=p.base[k]+(p.tmp[k]||0);for(const it of eqItems())if(it.m&&it.m[k])v+=it.m[k];if(k==='int'&&p.marks.includes('page'))v++;return Math.max(1,v)}
function skillTotal(sk){const p=S.pc;let v=(p.sk[sk]||0)+mod(stat(SKILLS[sk].a))+(CREEDS[p.creed].sk[sk]||0)+(p.bonusSk[sk]||0);
  for(const it of eqItems()){if(it.m&&it.m.sk&&it.m.sk[sk])v+=it.m.sk[sk];if(it.m&&it.m.luck)v+=it.m.luck}
  if(sk==='perception'&&p.marks.includes('sight'))v+=2;if(sk==='persuade'&&p.marks.includes('tongue'))v+=2;if(sk==='lore'&&p.marks.includes('page'))v+=2;return v}
function maxHP(){const p=S.pc;return Math.max(4,p.hpBase+mod(stat('con'))*p.lvl+(p.marks.includes('iron')?8:0))}
function maxWill(){const p=S.pc,c=CLASSES[p.cls];let v=c.will+Math.max(0,mod(stat(c.prime==='str'||c.prime==='dex'?'wis':c.prime)))+(p.lvl-1)*2+(p.marks.includes('well')?4:0);for(const it of eqItems())if(it.m&&it.m.will)v+=it.m.will;return v}
function stMod(u,k){let v=0;const s=u.st||{};if(k==='ac'){if(s.ward)v+=3;if(s.luck)v+=2;if(s.rally)v+=2;if(s.named)v-=3}if(k==='atk'){if(s.luck)v+=4;if(s.rally)v+=3;if(s.named)v-=2}return v}
function pcAC(){let v=10+mod(stat('dex'))+(RACES[S.pc.race].ac||0)+(S.pc.marks.includes('skin')?1:0);for(const it of eqItems()){v+=it.ac||0;if(it.m&&it.m.ac)v+=it.m.ac}return v+stMod(PL,'ac')}
function weapon(){return ITEMS[S.eq.weapon]||{n:'Fists',dmg:[1,3],st:'str'}}
function pcAtk(){const w=weapon();let v=CLASSES[S.pc.cls].atk+Math.floor(S.pc.lvl/2)+mod(stat(w.st))+(S.pc.marks.includes('patience')?1:0);for(const it of eqItems())if(it.m&&it.m.atk)v+=it.m.atk;return v+stMod(PL,'atk')}
function pcDmg(crit){const w=weapon();let d=roll(w.dmg[0]*(crit?2:1),w.dmg[1])+mod(stat(w.st))+(S.pc.race==='cinderling'?1:0);for(const it of eqItems())if(it.m&&it.m.dmg)d+=it.m.dmg;return Math.max(1,d)}
function lightR(){let r=M.def.light+(fl('hesper')?1.4:0)+(S.pc.marks.includes('sight')?0.8:0);for(const it of eqItems())if(it.m&&it.m.light)r+=it.m.light;return r}

// ---------- map building ----------
function es(e){const m=S.maps[M.id]||(S.maps[M.id]={e:{},seen:''});return m.e[e.id]||(m.e[e.id]={})}
function buildMap(id){
  const def=MAPS[id],h=def.rows.length,w=Math.max(...def.rows.map(r=>r.length));
  const m={id,def,w,h,t:[],ents:[],seen:new Uint8Array(w*h),vis:new Uint8Array(w*h),lights:[]};
  const ms=S?(S.maps[id]||(S.maps[id]={e:{},seen:''})):null;
  if(ms&&ms.seen)for(let i=0;i<ms.seen.length&&i<w*h;i++)m.seen[i]=ms.seen.charCodeAt(i)===49?1:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const ch=def.rows[y][x]||' ';let tile={ch,var:(hash(x,y,7)*4)|0};
    if(TILE[ch])Object.assign(tile,TILE[ch]);
    else if(PROP[ch]){Object.assign(tile,TILE[def.floor]);tile.prop=PROP[ch];if(ch!=='b')tile.block=1;if(ch==='L')m.lights.push({x,y,r:3.4,i:0.9})}
    else if(ch===' '){tile.void=1;tile.block=1}
    else{Object.assign(tile,TILE[def.floor]);const ed=def.ents[ch];
      if(ed&&ed.kind!=='start'){const e=Object.assign({},ed,{def:ed,id:ed.id||(id+'_'+x+'_'+y),x,y,rx:x,ry:y,ph:hash(x,y,3)*7,st:{}});
        if(e.kind==='foe'){const f=FOES[e.foe];Object.assign(e,{name:f.n,maxhp:f.hp,hp:f.hp,undead:f.undead,truename:f.truename,fd:f})}
        m.ents.push(e)}
      if(ed&&ed.kind==='start')m.start={x,y}}
    tile.opaque=!!tile.w;m.t.push(tile)}
  // restore entity state
  if(ms)for(const e of m.ents){const s=ms.e[e.id];if(!s)continue;if(s.dead)e.dead=1;if(s.hidden)e.hidden=1;if(s.hp!=null)e.hp=s.hp;if(s.opened)e.opened=1;if(s.x!=null){e.x=e.rx=s.x;e.y=e.ry=s.y}
    if(s.hostile)makeHostile(e,true)}
  for(const e of m.ents)if(e.light)m.lights.push({e,r:e.light,i:1});
  return m;
}
const T_=(x,y)=>(x<0||y<0||x>=M.w||y>=M.h)?null:M.t[y*M.w+x];
const entAt=(x,y)=>M.ents.find(e=>!e.dead&&!e.hidden&&e.x===x&&e.y===y);
function blocked(x,y,ign){const t=T_(x,y);if(!t||t.block)return true;if(PL&&PL.x===x&&PL.y===y&&ign!==PL)return true;const e=entAt(x,y);return !!(e&&e!==ign&&e.kind!=='item')}
function makeHostile(e,silent){const f=FOES[e.def.foe];Object.assign(e,{kind:'foe',foe:e.def.foe,fd:f,name:f.n,maxhp:f.hp,hp:e.hp&&e.hp<f.hp?e.hp:f.hp,undead:f.undead,truename:f.truename,awake:silent?0:1});if(!silent)es(e).hostile=1}

// ---------- FOV ----------
function los(x0,y0,x1,y1){let dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx-dy,x=x0,y=y0;
  while(!(x===x1&&y===y1)){const e2=2*err;if(e2>-dy){err-=dy;x+=sx}if(e2<dx){err+=dx;y+=sy}if(x===x1&&y===y1)break;const t=T_(x,y);if(!t||t.opaque)return false}return true}
function computeFOV(){const R2=12;M.vis.fill(0);const px=PL.x,py=PL.y;
  for(let y=py-R2;y<=py+R2;y++)for(let x=px-R2;x<=px+R2;x++){if(x<0||y<0||x>=M.w||y>=M.h)continue;if((x-px)**2+(y-py)**2>R2*R2)continue;
    if(los(px,py,x,y)){M.vis[y*M.w+x]=1;M.seen[y*M.w+x]=1}}
  // walls adjacent to visible floors
}
const isVis=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h&&M.vis[y*M.w+x];
const isSeen=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h&&M.seen[y*M.w+x];

// ---------- particles ----------
let parts=[];
function spawnParts(){parts=[];for(let i=0;i<110;i++)parts.push(newPart(true))}
function newPart(init){const k=M?M.def.parts:'ash';return {x:cam.x+(R()-0.5)*W*1.4,y:cam.y+(R()-0.5)*H*1.4-(init?0:0),z:R()*30,v:0.5+R(),k,s:R(),life:R()*10}}
function stepParts(dt){for(const p of parts){
  if(p.k==='bubbles'){p.y-=dt*(10+p.v*10);p.x+=Math.sin(T*2+p.s*9)*dt*6+wind*dt*4}
  else if(p.k==='paper'){p.x+=wind*dt*(22+p.v*20);p.y+=Math.sin(T*1.5+p.s*7)*dt*8+dt*3}
  else if(p.k==='dust'){p.x+=Math.sin(T*0.3+p.s*5)*dt*3+wind*dt*2;p.y+=Math.cos(T*0.4+p.s*3)*dt*2}
  else{p.x+=wind*dt*(26+p.v*26);p.y+=dt*(6+p.v*5)+Math.sin(T*3+p.s*8)*dt*5}
  if(Math.abs(p.x-cam.x)>W*0.75||Math.abs(p.y-cam.y)>H*0.75){Object.assign(p,newPart());if(p.k!=='bubbles'&&p.k!=='dust')p.x=cam.x-W*0.7*Math.sign(wind||1)+R()*W*0.2;if(p.k==='bubbles')p.y=cam.y+H*0.7}}}

// ---------- rendering ----------
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,3);const w=innerWidth,h=innerHeight;
  PS=Math.max(1.4,Math.min(w,h)/210*OPT.zoom);W=Math.ceil(w/PS);H=Math.ceil(h/PS);
  for(const c of [cv,VC,GC,LC]){c.width=W;c.height=H}
  cx.imageSmoothingEnabled=false;
  ov.width=Math.round(w*DPR);ov.height=Math.round(h*DPR);
}
addEventListener('resize',resize);
const wpos=(x,y)=>[(x-y)*16,(x+y)*8];

function render(){
  const ox0=Math.round(W/2-cam.x),oy0=Math.round(H/2-cam.y);
  cx.globalCompositeOperation='source-over';cx.clearRect(0,0,W,H);
  vx.globalCompositeOperation='source-over';vx.clearRect(0,0,W,H);
  if(!M)return;
  const vis=(x,y)=>MODE==='title'||isVis(x,y), seen=(x,y)=>MODE==='title'||isSeen(x,y);
  // visible range
  const span=Math.ceil(Math.max(W,H)/16)+6, cxT=Math.round((cam.y/8+cam.x/16)/2), cyT=Math.round((cam.y/8-cam.x/16)/2);
  const x0=Math.max(0,cxT-span),x1=Math.min(M.w-1,cxT+span),y0=Math.max(0,cyT-span),y1=Math.min(M.h-1,cyT+span);
  const wframe=Math.floor(T*2.5)%4;
  // floors
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=M.t[y*M.w+x];if(t.void||!seen(x,y))continue;
    const [wx,wy]=wpos(x,y),sx=wx+ox0-16,sy=wy+oy0;if(sx<-34||sy<-20||sx>W+2||sy>H+2)continue;
    if(t.f){cx.drawImage(ART.floor(t.f,t.var,t.f==='water'?(wframe+t.var)%4:0),sx,sy);
      if(t.f==='ash'&&t.var<2){// swaying tufts
        cx.fillStyle=gr(96);for(let k=0;k<3;k++){const bx=sx+10+k*5+t.var*2,by=sy+6+((k*5+t.var)%5),sw=Math.round(Math.sin(T*2.4+x+k)*wind*1.3+wind);cx.fillRect(bx+sw,by-3,1,2);cx.fillRect(bx,by-1,1,2)}}}
    if(t.w){/*floor under wall*/}
    const v=vis(x,y);vx.globalCompositeOperation=v?'source-over':'destination-out';vx.fillStyle='#fff';vx.beginPath();vx.moveTo(sx+16,sy);vx.lineTo(sx+32,sy+8);vx.lineTo(sx+16,sy+16);vx.lineTo(sx,sy+8);vx.fill()}
  // drawables
  const D=[];
  const px=PL?PL.x:-99,py=PL?PL.y:-99;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=M.t[y*M.w+x];if(t.void||!seen(x,y))continue;
    if(t.w){const cut=MODE!=='title'&&x>=px&&y>=py&&(x-px)+(y-py)<=3&&(x-px)+(y-py)>0;D.push({d:x+y,k:0,f:()=>drawWall(t,x,y,ox0,oy0,cut,vis(x,y))})}
    else if(t.prop)D.push({d:x+y+0.4,k:1,f:()=>drawProp(t,x,y,ox0,oy0,vis(x,y))})}
  for(const e of M.ents){if(e.dead||e.hidden)continue;if(MODE!=='title'&&!vis(e.x,e.y)&&!(e.kind!=='foe'&&e.kind!=='npc'&&seen(e.x,e.y)))continue;
    D.push({d:e.rx+e.ry+0.5,k:2,f:()=>drawEnt(e,ox0,oy0,vis(e.x,e.y))})}
  if(PL&&MODE!=='title')D.push({d:PL.rx+PL.ry+0.5,k:3,f:()=>drawPlayer(ox0,oy0)});
  D.sort((a,b)=>a.d-b.d||a.k-b.k);
  // shadows first (on floor)
  if(PL&&MODE!=='title')drawShadows(ox0,oy0);
  for(const d of D)d.f();
  // particles
  for(const p of parts){const sx=Math.round(p.x+ox0),sy=Math.round(p.y+oy0-p.z);if(sx<0||sy<0||sx>=W||sy>=H)continue;
    if(p.k==='paper'){cx.fillStyle=gr(200);const f=Math.sin(T*8+p.s*20)>0;cx.fillRect(sx,sy,f?2:1,f?1:2)}
    else if(p.k==='bubbles'){cx.fillStyle=gr(150);cx.fillRect(sx,sy,1,1);if(p.s>0.7){cx.fillRect(sx+1,sy-1,1,1)}}
    else{cx.fillStyle=gr(p.k==='dust'?160:120+p.s*80);cx.fillRect(sx,sy,1,1)}}
  // hush fog
  if(M.def.bg==='fog'){cx.globalAlpha=0.07;cx.fillStyle='#fff';for(let i=0;i<7;i++){const fx=((i*97+T*6*(0.5+wind))%(W+160))-80,fy=(i*53)%H;cx.beginPath();cx.ellipse(fx,fy,70,18,0,0,7);cx.fill()}cx.globalAlpha=1}
  // marker
  if(tapMark&&tapMark.t>0){const [wx,wy]=wpos(tapMark.x,tapMark.y),sx=wx+ox0,sy=wy+oy0;cx.strokeStyle=gr(200*tapMark.t);cx.lineWidth=1;cx.beginPath();cx.moveTo(sx,sy+1);cx.lineTo(sx+14,sy+8);cx.lineTo(sx,sy+15);cx.lineTo(sx-14,sy+8);cx.closePath();cx.stroke()}
  if(S&&S.combat&&S.combat.turn==='player'&&MODE==='play')drawMoveRange(ox0,oy0);

  // ---- lighting ----
  const amb=M.def.amb;
  gx.globalCompositeOperation='source-over';gx.fillStyle=gr(amb*0.5);gx.fillRect(0,0,W,H);gx.globalCompositeOperation='lighter';
  const flick=1+0.035*Math.sin(T*7.3)+0.025*Math.sin(T*13.1);
  const addLight=(sx,sy,r,inten)=>{gx.save();gx.translate(sx,sy);gx.scale(1,0.55);const g=gx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,`rgba(255,255,255,${inten})`);g.addColorStop(0.45,`rgba(235,235,235,${inten*0.85})`);g.addColorStop(0.78,`rgba(140,140,140,${inten*0.38})`);g.addColorStop(1,'rgba(0,0,0,0)');gx.fillStyle=g;gx.beginPath();gx.arc(0,0,r,0,7);gx.fill();gx.restore()};
  if(MODE==='title')addLight(W/2,H/2+10,150,0.9);
  else if(PL){const [wx,wy]=wpos(PL.rx,PL.ry);addLight(wx+ox0,wy+oy0+8,lightR()*23*flick,1.1)}
  for(const L of M.lights){const lx_=L.e?L.e.rx:L.x,ly_=L.e?L.e.ry:L.y;if(L.e&&(L.e.dead||L.e.hidden))continue;
    if(MODE!=='title'&&!isSeen(lx_|0,ly_|0))continue;const [wx,wy]=wpos(lx_,ly_);const f=0.85+0.15*Math.sin(T*(5+lx_)+ly_);addLight(wx+ox0,wy+oy0+(L.e?0:-6),L.r*21,L.i*f)}
  gx.globalCompositeOperation='destination-in';gx.drawImage(VC,0,0);
  lx.globalCompositeOperation='source-over';lx.fillStyle=gr(amb*0.5);lx.fillRect(0,0,W,H);lx.globalCompositeOperation='lighter';lx.drawImage(GC,0,0);
  lx.globalCompositeOperation='destination-in';lx.drawImage(cv,0,0);
  cx.globalCompositeOperation='multiply';cx.drawImage(LC,0,0);
  // background behind everything
  cx.globalCompositeOperation='destination-over';drawBG();
  cx.globalCompositeOperation='source-over';
  // vignette
  const vg=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.35,W/2,H/2,Math.max(W,H)*0.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.6)');cx.fillStyle=vg;cx.fillRect(0,0,W,H);
  if(OPT.dither){const id=cx.getImageData(0,0,W,H);ditherData(id.data,W,H,RAMP);cx.putImageData(id,0,0)}
  // crisp overlays: hp bars, hesper
  if(MODE==='play'||MODE==='combat'){for(const e of M.ents){if(e.kind!=='foe'||e.dead||e.hidden||!isVis(e.x,e.y)||!e.awake)continue;const [wx,wy]=wpos(e.rx,e.ry),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0)-(e.fd.boss?34:28);
    cx.fillStyle='#000';cx.fillRect(sx-8,sy,16,3);cx.fillStyle='#ddd';cx.fillRect(sx-7,sy+1,Math.max(1,Math.round(14*e.hp/e.maxhp)),1);
    if(S.combat&&S.combat.target===e){cx.fillStyle='#fff';cx.fillRect(sx-1,sy-4,2,2)}}}
  if(PL&&fl('hesper')&&MODE!=='title'){const hx=Math.round(hes.x+ox0),hy=Math.round(hes.y+oy0);ART.moth(cx,hx,hy,T,235)}
  drawFloats();
}
function drawBG(){
  cx.fillStyle='#000';
  if(M.def.bg==='ribs'){for(let i=0;i<6;i++){const bx=((i*130-cam.x*0.25)%(W+260)+W+260)%(W+260)-130,by=-cam.y*0.15+H*0.55;
      cx.strokeStyle=gr(26+i%2*8);cx.lineWidth=7-i%3;cx.beginPath();cx.ellipse(bx,by+40,90,170,0.15,Math.PI*1.05,Math.PI*1.9);cx.stroke()}}
  if(M.def.bg==='deep'){for(let i=0;i<5;i++){cx.strokeStyle=gr(18);cx.lineWidth=2;cx.beginPath();cx.arc(W/2-cam.x*0.1,H*1.2-cam.y*0.1,120+i*40,Math.PI*1.1,Math.PI*1.9);cx.stroke()}}
  cx.fillRect(0,0,W,H);
  // ribs on top of black? we draw back-to-front: destination-over means first drawn is in front; so fill last.
}
function drawWall(t,x,y,ox0,oy0,cut,v){const [wx,wy]=wpos(x,y),sx=wx+ox0-16,sy=wy+oy0-WH;const img=ART.wall(t.w,t.var);
  const h=cut?8:WH;
  if(cut)cx.drawImage(img,0,WH-8,TW,TH+8,sx,sy+WH-8,TW,TH+8);else cx.drawImage(img,sx,sy);
  vx.globalCompositeOperation=v?'source-over':'destination-out';vx.fillStyle='#fff';vx.beginPath();
  vx.moveTo(sx+16,sy+WH-h);vx.lineTo(sx+32,sy+WH-h+8);vx.lineTo(sx+32,sy+WH+8);vx.lineTo(sx+16,sy+WH+16);vx.lineTo(sx,sy+WH+8);vx.lineTo(sx,sy+WH-h+8);vx.closePath();vx.fill()}
function drawProp(t,x,y,ox0,oy0,v){const [wx,wy]=wpos(x,y),sx=wx+ox0,sy=wy+oy0+8;
  ART.prop(cx,t.prop,sx,sy,T,wind,x*7+y*13,v);
  const h=ART.propH[t.prop]||20;vx.globalCompositeOperation=v?'source-over':'destination-out';vx.fillStyle='#fff';vx.fillRect(sx-12,sy-h-2,24,h+4)}
function spriteFor(e){
  if(e.kind==='foe'){const f=e.fd;const fr=e.moving?2+(Math.floor(T*7+e.ph)%2):Math.floor(T*1.6+e.ph)%2;
    if(['teethe','draft'].includes(f.spr))return ART.humFrame(f.spr,HUM[f.spr],fr,Math.floor(T*6)%4);return ART.foeFrame(f.spr,fr)}
  if(HUM[e.spr]){const fr=e.moving?2+(Math.floor(T*7+e.ph)%2):Math.floor(T*1.4+e.ph)%2;const flt=HUM[e.spr].cloak?Math.floor(T*(3+wind*5)+e.ph)%4:0;return ART.humFrame(e.spr,HUM[e.spr],fr,flt)}
  return null}
function drawEnt(e,ox0,oy0,v){const [wx,wy]=wpos(e.rx,e.ry),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0+8);
  let hgt=30;
  if(e.kind==='item'){const b=Math.sin(T*3+e.ph)*1;cx.fillStyle=gr(230);cx.fillRect(sx-1,sy-4+b,3,3);cx.fillStyle=gr(120);cx.fillRect(sx-2,sy-1,5,1);hgt=8}
  else{const img=spriteFor(e);
    if(img){cx.fillStyle='rgba(0,0,0,0.45)';cx.beginPath();cx.ellipse(sx,sy,6,2.5,0,0,7);cx.fill();
      const ghost=e.ghost||HUM[e.spr]&&HUM[e.spr].ghost;if(ghost)cx.globalAlpha=0.55+0.15*Math.sin(T*2);
      const fy=(e.kind==='foe'&&e.fd.spr==='eye'||e.fd&&e.fd.spr==='wraith')?Math.sin(T*2+e.ph)*1.5:0;
      cx.save();cx.translate(sx,0);if(e.face<0)cx.scale(-1,1);cx.drawImage(img,-Math.floor(img.width/2),sy-img.height+3+fy);cx.restore();cx.globalAlpha=1;hgt=img.height-4;
      if(e.st&&e.st.stun){cx.fillStyle=gr(230);for(let i=0;i<3;i++)cx.fillRect(sx-5+i*4+Math.round(Math.sin(T*4+i)*2),sy-hgt-2,1,1)}}
    else{ART.thing(cx,e.spr,sx,sy,T,e.ph*10|0);hgt=e.spr==='heart'?40:30}}
  vx.globalCompositeOperation=v?'source-over':'destination-out';vx.fillStyle='#fff';vx.fillRect(sx-12,sy-hgt-4,24,hgt+6)}
function drawPlayer(ox0,oy0){const [wx,wy]=wpos(PL.rx,PL.ry),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0+8);
  const sp=PL.spec,fr=PL.moving?2+(Math.floor(T*7)%2):Math.floor(T*1.4)%2,flt=sp.cloak?Math.floor(T*(3+wind*5))%4:0;
  const img=ART.humFrame('pc'+S.pc.look.v,sp,fr,flt);
  cx.fillStyle='rgba(0,0,0,0.5)';cx.beginPath();cx.ellipse(sx,sy,6,2.5,0,0,7);cx.fill();
  if(PL.st.vanish)cx.globalAlpha=0.4;
  cx.save();cx.translate(sx,0);if(PL.face<0)cx.scale(-1,1);cx.drawImage(img,-12,sy-img.height+3);cx.restore();cx.globalAlpha=1;
  vx.globalCompositeOperation='source-over';vx.fillStyle='#fff';vx.fillRect(sx-12,sy-40,24,44)}
function drawShadows(ox0,oy0){const [pwx,pwy]=wpos(PL.rx,PL.ry),lr=lightR();cx.fillStyle='rgba(0,0,0,0.42)';
  const cast=(x,y,rx_,ry_,h,w)=>{if(!isVis(x,y))return;const dx=rx_-PL.rx,dy=ry_-PL.ry,dist=Math.hypot(dx,dy);if(dist<0.6||dist>lr+1)return;
    const [wx,wy]=wpos(rx_,ry_),sx=wx+ox0,sy=wy+oy0+8;const vx_=(wx-pwx),vy_=(wy-pwy),vl=Math.hypot(vx_,vy_)||1,ux=vx_/vl,uy=vy_/vl;
    const len=Math.min(40,h*(0.35+dist*0.22)),nx=-uy*w,ny=ux*w*0.5;
    cx.beginPath();cx.moveTo(sx+nx,sy+ny);cx.lineTo(sx+ux*len+nx*1.4,sy+uy*len*0.55+ny*1.4);cx.lineTo(sx+ux*len-nx*1.4,sy+uy*len*0.55-ny*1.4);cx.lineTo(sx-nx,sy-ny);cx.closePath();cx.fill()};
  const r=Math.ceil(lr)+1;
  for(let y=PL.y-r;y<=PL.y+r;y++)for(let x=PL.x-r;x<=PL.x+r;x++){const t=T_(x,y);if(t&&t.prop&&t.prop!=='bones')cast(x,y,x,y,ART.propH[t.prop],t.prop==='pillar'?5:3)}
  for(const e of M.ents)if(!e.dead&&!e.hidden&&e.kind!=='item'&&Math.abs(e.x-PL.x)<=r&&Math.abs(e.y-PL.y)<=r)cast(e.x,e.y,e.rx,e.ry,26,3)}
function drawMoveRange(ox0,oy0){const c=S.combat;if(c.moveLeft<=0)return;cx.fillStyle='rgba(255,255,255,0.07)';
  for(const k of reachable(c.moveLeft)){const [x,y]=k;const [wx,wy]=wpos(x,y),sx=wx+ox0,sy=wy+oy0;cx.beginPath();cx.moveTo(sx,sy+2);cx.lineTo(sx+12,sy+8);cx.lineTo(sx,sy+14);cx.lineTo(sx-12,sy+8);cx.fill()}}
let _reachCache=null;
function reachable(n){const key=PL.x+','+PL.y+','+n+','+M.ents.filter(e=>!e.dead&&e.kind==='foe').map(e=>e.x+'.'+e.y).join();if(_reachCache&&_reachCache.k===key)return _reachCache.v;
  const out=[],seen=new Set([PL.x+','+PL.y]);let fr=[[PL.x,PL.y]];for(let i=0;i<n;i++){const nf=[];for(const [x,y] of fr)for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(seen.has(k)||blocked(nx,ny)||!cornerOK(x,y,dx,dy))continue;seen.add(k);nf.push([nx,ny]);out.push([nx,ny])}fr=nf}
  _reachCache={k:key,v:out};return out}

// ---------- floats ----------
const floats=[];
function float(e,txt,kind){if(!e)return;floats.push({e,txt,kind:kind||0,t:0,dx:(R()-0.5)*10})}
function drawFloats(){const w=ov.width,h=ov.height;ox.clearRect(0,0,w,h);if(!M)return;const ox0=W/2-cam.x,oy0=H/2-cam.y;
  ox.textAlign='center';ox.font=`${Math.round(11*DPR)}px Silkscreen, monospace`;
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=1/60;if(f.t>1.4){floats.splice(i,1);continue}
    const [wx,wy]=wpos(f.e.rx,f.e.ry);const sx=(wx+ox0+f.dx)*PS*DPR,sy=(wy+oy0-30-f.t*16)*PS*DPR;ox.globalAlpha=Math.min(1,(1.4-f.t)*2);
    ox.lineWidth=3*DPR;ox.strokeStyle='#000';ox.strokeText(f.txt,sx,sy);ox.fillStyle=f.kind===1?'#ff9f9f':f.kind===2?'#fff':'#e8e8e8';if(f.kind===1)ox.fillStyle='#bbb';ox.fillText(f.txt,sx,sy)}
  ox.globalAlpha=1}

// ---------- pathfinding ----------
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const cornerOK=(x,y,dx,dy)=>!(dx&&dy)||(!T_(x+dx,y).block&&!T_(x,y+dy).block);
function path(sx,sy,tx,ty,ent,adj){const K=(x,y)=>y*M.w+x,open=[[sx,sy,0,0]],g=new Map([[K(sx,sy),0]]),came=new Map();let n=0;
  const goal=(x,y)=>adj?Math.max(Math.abs(x-tx),Math.abs(y-ty))<=1&&!(x===tx&&y===ty)&&(x!==sx||y!==sy||true):x===tx&&y===ty;
  if(adj&&Math.max(Math.abs(sx-tx),Math.abs(sy-ty))<=1)return [];
  while(open.length&&n++<3000){let bi=0;for(let i=1;i<open.length;i++)if(open[i][3]<open[bi][3])bi=i;const [x,y,cg]=open.splice(bi,1)[0];
    if(goal(x,y)){const p=[];let k=K(x,y);while(came.has(k)){p.unshift([k%M.w,(k/M.w)|0]);k=came.get(k)}return p}
    for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy;if(!(nx===tx&&ny===ty&&!adj)&&blocked(nx,ny,ent))continue;if(!adj&&nx===tx&&ny===ty&&blocked(nx,ny,ent)&&!entAt(nx,ny))continue;if(!cornerOK(x,y,dx,dy))continue;
      const ng=cg+(dx&&dy?1.41:1),k=K(nx,ny);if(g.has(k)&&g.get(k)<=ng)continue;g.set(k,ng);came.set(k,K(x,y));open.push([nx,ny,ng,ng+Math.max(Math.abs(nx-tx),Math.abs(ny-ty))])}}
  return null}

// ---------- player / movement ----------
let tapMark=null, pending=null;
const hes={x:0,y:0};
function placePlayer(x,y){PL={isPlayer:1,x,y,rx:x,ry:y,path:[],face:1,st:PL?PL.st:{},spec:ART.playerSpec(S.pc),name:S.pc.name};S.px=x;S.py=y;const [wx,wy]=wpos(x,y);cam.x=wx;cam.y=wy;hes.x=wx;hes.y=wy-30;computeFOV()}
function stepMover(e,dt,speed){
  if(e._from==null){if(!e.path||!e.path.length){e.moving=0;return false}
    const [nx,ny]=e.path.shift();if(blocked(nx,ny,e)){e.path=[];e.moving=0;return false}
    e._from=[e.x,e.y];e._t=0;e.x=nx;e.y=ny;const sdx=(nx-e._from[0])-(ny-e._from[1]);if(sdx)e.face=sdx>0?1:-1;if(e.isPlayer)onPlayerTile()}
  e.moving=1;e._t+=dt*speed;const k=Math.min(1,e._t);e.rx=e._from[0]+(e.x-e._from[0])*k;e.ry=e._from[1]+(e.y-e._from[1])*k;
  if(k>=1){e._from=null;e.rx=e.x;e.ry=e.y;if(!e.path||!e.path.length){e.moving=0;return 'done'}}return true}
function onPlayerTile(){S.px=PL.x;S.py=PL.y;computeFOV();_reachCache=null;
  const it=M.ents.find(e=>e.kind==='item'&&!e.dead&&!e.hidden&&e.x===PL.x&&e.y===PL.y);if(it){give(it.item);it.dead=1;es(it).dead=1}
  if(!S.combat)checkAggro();
  // auto triggers
  const dr=M.ents.find(e=>e.id==='draft'&&!e.dead&&!e.hidden&&e.kind==='npc');if(dr&&!fl('draft_met')&&isVis(dr.x,dr.y)&&Math.hypot(dr.x-PL.x,dr.y-PL.y)<4){sf('draft_met');PL.path=[];pending=null;setTimeout(()=>openDlg('draft',dr),300)}
  if(S.combat&&S.combat.turn==='player'){S.combat.moveLeft--;if(S.combat.moveLeft<=0){PL.path=[]}}
}
function tapWorld(clientX,clientY){
  if(MODE!=='play')return;if(S.combat&&S.combat.turn!=='player')return;if(PL.moving)return;
  const mx=clientX/PS,my=clientY/PS,wx=mx-W/2+cam.x,wy=my-H/2+cam.y;
  // entity pick
  let best=null,bd=-1;for(const e of M.ents){if(e.dead||e.hidden)continue;if(!isVis(e.x,e.y)&&!(e.kind!=='foe'&&e.kind!=='npc'&&isSeen(e.x,e.y)))continue;const [ex,ey]=wpos(e.rx,e.ry);
    const h=e.kind==='item'?10:30;if(wx>=ex-9&&wx<=ex+9&&wy>=ey+8-h&&wy<=ey+14){const d=e.rx+e.ry;if(d>bd){bd=d;best=e}}}
  const tx=Math.floor((wx/16+wy/8)/2),ty=Math.floor((wy/8-wx/16)/2);
  if(!best){const e=entAt(tx,ty);if(e)best=e}
  if(S.combat){combatTap(best,tx,ty);return}
  if(best&&best.kind!=='item'){const p=path(PL.x,PL.y,best.x,best.y,PL,true);if(p===null){toast("You can't reach that.");return}PL.path=p;pending=best;tapMark={x:best.x,y:best.y,t:1};if(!p.length)doInteract(best);return}
  const t=T_(tx,ty);if(!t||!isSeen(tx,ty)||t.void)return;
  let p=path(PL.x,PL.y,tx,ty,PL,false);if(p===null&&t.block)p=path(PL.x,PL.y,tx,ty,PL,true);if(!p)return;
  PL.path=p;pending=null;tapMark={x:tx,y:ty,t:1};
}
function doInteract(e){pending=null;if(e.dead||e.hidden)return;
  const dx=(e.x-PL.x)-(e.y-PL.y);if(dx)PL.face=dx>0?1:-1;
  switch(e.kind){
    case 'npc':case 'thing':if(e.talk)openDlg(e.talk,e);break;
    case 'foe':startCombat();break;
    case 'portal':if(e.talk)openDlg(e.talk,e);else travel(e);break;
    case 'shrine':openRest(e);break;
    case 'chest':openChest(e);break;
  }}
function openChest(e){if(e.opened){toast('Empty.');return}e.opened=1;es(e).opened=1;for(const i of e.items)give(i);if(e.chits)chits(e.chits);xp(25);sfx('chest')}
function travel(e){const to=e.def.to,at=e.def.at;sfx('portal');fade(()=>{saveMapState();enterMap(to,at);autosave()})}
function saveMapState(){if(!M)return;const ms=S.maps[M.id]||(S.maps[M.id]={e:{}});let s='';for(let i=0;i<M.seen.length;i++)s+=M.seen[i]?'1':'0';ms.seen=s;
  for(const e of M.ents){if(e.kind==='foe'||e.kind==='npc'){const st=es(e);if(e.kind==='foe')st.hp=e.hp;if(e.x!==e.def.x)st.x=e.x,st.y=e.y}}}
function enterMap(id,atId){M=buildMap(id);S.map=id;let x,y;
  if(atId==='@'||!atId){x=S.px;y=S.py}else{const a=M.ents.find(e=>e.id===atId);if(a){[x,y]=freeNear(a.x,a.y)}else if(M.start){x=M.start.x;y=M.start.y}}
  if(x==null){x=M.start?M.start.x:1;y=M.start?M.start.y:1}
  placePlayer(x,y);spawnParts();S.combat=null;onEnterMap(id);hud();music(M.def.music)}
function freeNear(x,y){for(let r=1;r<4;r++)for(const [dx,dy] of [[0,1],[1,0],[1,1],[-1,1],[1,-1],[0,-1],[-1,0],[-1,-1]]){const nx=x+dx*r,ny=y+dy*r;if(!blocked(nx,ny))return [nx,ny]}return [x,y]}
function onEnterMap(id){if(!S.visited)S.visited=[];if(!S.visited.includes(id)){S.visited.push(id);
    if(id==='hush'){sq('main',40);lore('hush');banter("Oh. Oh, it's grey. Everything's grey. I'd write a poem about it but I think it's already been forgotten.")}
    if(id==='catacombs')banter("Bones. Wonderful. Nothing says 'welcome' like a corridor of people who didn't make it.");
    if(id==='choir'){sq('main',60);lore('choir');banter("Can you hear them? They've been singing the same note since before my great-great-grandmother was a rumour. I want to cry and I don't have tear ducts.")}}
  if(id==='choir'||id==='hush')S.pc.tmp={};
  const n=PLANES[id];showBanner(n.n,n.p)}

// ---------- aggro / combat ----------
function checkAggro(){let any=false;for(const e of M.ents){if(e.kind!=='foe'||e.dead||e.hidden)continue;
  const d=Math.max(Math.abs(e.x-PL.x),Math.abs(e.y-PL.y));if(!e.awake&&isVis(e.x,e.y)&&d<=7){e.awake=1}if(e.awake&&d<=11)any=true}
  if(any&&!S.combat)startCombat()}
function startCombat(){if(S.combat)return;for(const e of M.ents)if(e.kind==='foe'&&!e.dead&&!e.hidden&&isVis(e.x,e.y)&&Math.max(Math.abs(e.x-PL.x),Math.abs(e.y-PL.y))<=9)e.awake=1;
  if(!M.ents.some(e=>e.kind==='foe'&&e.awake&&!e.dead&&!e.hidden))return;
  PL.path=[];pending=null;S.combat={turn:'player',moveLeft:4,acted:false,queue:[],round:1,target:null,sel:null};
  for(const e of M.ents)if(e.kind==='foe'&&e.awake&&!S.seenFoes.includes(e.foe)){S.seenFoes.push(e.foe)}
  MODE='play';sfx('combat');log('— Combat —');beginPlayerTurn();cbar()}
function beginPlayerTurn(){const c=S.combat;c.turn='player';c.moveLeft=4;c.acted=false;c.sel=null;_reachCache=null;
  tickStatus(PL);if(S.pc.marks.includes('tide'))healU(PL,1);
  if(PL.st.stun){log('You are stunned.');setTimeout(endPlayerTurn,600)}cbar();hud()}
function tickStatus(u){for(const k in u.st){u.st[k]--;if(k==='burn'&&u.st[k]>=0)hurtU(u,roll(1,6),null,'fire');if(u.st[k]<=0)delete u.st[k]}}
function combatTap(e,tx,ty){const c=S.combat;if(c.turn!=='player')return;
  if(c.sel){const a=ABIL[c.sel];if(e&&e.kind==='foe'){const d=Math.max(Math.abs(e.x-PL.x),Math.abs(e.y-PL.y));if(d>(a.rng||1)){toast('Out of range.');return}if(a.rng>1&&!los(PL.x,PL.y,e.x,e.y)){toast('No line of sight.');return}useAbility(c.sel,e)}else{c.sel=null;cbar()}return}
  if(e&&e.kind==='foe'){if(c.acted){toast('You have already acted. End your turn.');return}const d=Math.max(Math.abs(e.x-PL.x),Math.abs(e.y-PL.y));
    if(d<=1){playerAttack(e);return}const p=path(PL.x,PL.y,e.x,e.y,PL,true);if(!p||p.length>c.moveLeft){toast('Too far to reach this turn.');return}PL.path=p;pending={attack:e};return}
  if(e&&e.kind!=='foe'){toast('Not now — you are in combat.');return}
  if(c.moveLeft<=0){toast('No movement left.');return}
  const p=path(PL.x,PL.y,tx,ty,PL,false);if(!p||!p.length)return;if(p.length>c.moveLeft)p.length=c.moveLeft;PL.path=p;tapMark={x:tx,y:ty,t:1}}
function playerAttack(e){S.combat.acted=true;S.combat.target=e;const dx=(e.x-PL.x)-(e.y-PL.y);if(dx)PL.face=dx>0?1:-1;attackU(PL,e);afterAction()}
function afterAction(){cbar();hud();if(checkCombatEnd())return;if(S.pc.hp<=0)return;if(S.combat.acted&&S.combat.moveLeft<=0)setTimeout(()=>{if(S.combat&&S.combat.turn==='player')endPlayerTurn()},500)}
function endPlayerTurn(){if(!S.combat)return;const c=S.combat;c.turn='foes';c.sel=null;cbar();
  const foes=M.ents.filter(e=>e.kind==='foe'&&e.awake&&!e.dead&&!e.hidden);let i=0;
  const next=()=>{if(!S.combat||S.pc.hp<=0)return;if(i>=foes.length){c.round++;if(!checkCombatEnd())beginPlayerTurn();return}const f=foes[i++];if(f.dead){next();return}foeTurn(f,next)};next()}
function foeTurn(f,done){tickStatus(f);if(f.dead){done();return}
  if(f.st.stun){float(f,'...');setTimeout(done,250);return}
  const d=()=>Math.max(Math.abs(f.x-PL.x),Math.abs(f.y-PL.y));
  if(PL.st.vanish){f.path=[];setTimeout(done,200);return}
  if(d()>13){f.awake=0;done();return}
  const rng=f.fd.rng||1;
  if(d()<=rng&&(rng===1||los(f.x,f.y,PL.x,PL.y))){setTimeout(()=>{attackU(f,PL);setTimeout(done,350)},200);return}
  let p=path(f.x,f.y,PL.x,PL.y,f,true);if(!p){setTimeout(done,150);return}p=p.slice(0,f.fd.spd);
  if(rng>1){const k=p.findIndex(([x,y])=>Math.max(Math.abs(x-PL.x),Math.abs(y-PL.y))<=rng&&los(x,y,PL.x,PL.y));if(k>=0)p=p.slice(0,k+1)}
  f.path=p;f._done=()=>{if(d()<=rng&&(rng===1||los(f.x,f.y,PL.x,PL.y))){attackU(f,PL);setTimeout(done,380)}else setTimeout(done,120)};if(!p.length)f._done(),f._done=null}
function unitAC(u){return u.isPlayer?pcAC():u.fd.ac+stMod(u,'ac')}
function unitAtk(u){return u.isPlayer?pcAtk():u.fd.atk+stMod(u,'atk')}
function attackU(a,t,o={}){const r=1+ri(20),tot=r+unitAtk(a)+(o.atk||0),ac=unitAC(t);sfx('swing');
  if(r===1||(tot<ac&&r!==20)){float(t,'miss');log(`${a.isPlayer?'You miss':a.name+' misses'} ${t.isPlayer?'you':t.name}. (${r}+${tot-r} vs ${ac})`);return false}
  const crit=r===20;let dmg=a.isPlayer?pcDmg(crit):roll(a.fd.dmg[0]*(crit?2:1),a.fd.dmg[1])+(a.fd.boss?1:0);if(o.mult)dmg*=o.mult;
  log(`${a.isPlayer?'You hit':a.name+' hits'} ${t.isPlayer?'you':t.name}${crit?' — CRITICAL':''} for ${dmg}.`);hurtU(t,dmg,a);return true}
function hurtU(t,n,src,kind){sfx('hit');if(t.isPlayer){S.pc.hp-=n;float(PL,'-'+n,1);shake=4;hud();if(S.pc.hp<=0)playerDeath();return}
  t.hp-=n;float(t,'-'+n);t.awake=1;if(t.hp<=0)killFoe(t,src)}
function healU(u,n){if(u.isPlayer){S.pc.hp=Math.min(maxHP(),S.pc.hp+n);float(PL,'+'+n,2);hud()}else{u.hp=Math.min(u.maxhp,u.hp+n);float(u,'+'+n,2)}}
function killFoe(f,src){f.dead=1;es(f).dead=1;log(`${f.name} is destroyed.`);xp(f.fd.xp);
  if(R()<0.35&&!f.fd.boss){const drop=['tonic','tonic','chalk','laughter'][ri(4)];give(drop)}if(R()<0.5)chits(1+ri(6));
  if(f.id==='queen'){sq('ink',100);toast('The names bleed back out as grey ink.')}
  if(f.id==='teethe'){sf('teethe_dead');give('facebook');log('His book of faces falls open in the mud.')}
  if(f.id==='draft'){sf('draft_dead');banter("It's... gone. It was you, wasn't it? A bit. I'm sorry.")}
  checkCombatEnd()}
function checkCombatEnd(){if(!S.combat)return true;const live=M.ents.filter(e=>e.kind==='foe'&&e.awake&&!e.dead&&!e.hidden&&Math.max(Math.abs(e.x-PL.x),Math.abs(e.y-PL.y))<=12);
  if(!live.length){S.combat=null;PL.st={};log('— The fighting stops —');cbar();hud();setTimeout(checkAggro,100);return true}return false}
function playerDeath(){S.combat=null;cbar();MODE='dead';S.coh--;sfx('death');
  setTimeout(()=>{if(S.coh<=0){showEnding('erased');return}
    pages([`*You come apart like wet paper. There is a long grey moment, full of the sound of a pen scratching.*`,
      `*Somewhere, something writes you again — a little less carefully than before.*\n\n**Coherence: ${S.coh}**`],()=>{
      const r=S.rest||{map:S.map,x:null};S.pc.hp=maxHP();S.pc.will=maxWill();S.ent=0;PL.st={};
      if(r.map!==M.id){saveMapState();enterMap(r.map,null);if(r.x!=null)placePlayer(r.x,r.y)}else{const [x,y]=r.x!=null?[r.x,r.y]:(M.start?[M.start.x,M.start.y]:[PL.x,PL.y]);placePlayer(x,y)}
      for(const e of M.ents)if(e.kind==='foe'){e.awake=0;if(!e.dead)e.hp=Math.min(e.maxhp,e.hp+Math.ceil(e.maxhp/2))}
      MODE='play';lore('coherence');hud()})},900)}

// ---------- abilities API (G) ----------
const G={get pc(){return S.pc},get S(){return S},get player(){return PL},roll,stat,
  heal:(u,n)=>healU(u,n),hurt:(t,n,src,k)=>{if(t)hurtU(t,n,src,k)},attack:(a,t,o)=>attackU(a,t,o),
  status:(u,k,n)=>{u.st[k]=n},float:(u,txt)=>float(u,txt,2),log:t=>log(t),
  save:(t,dc)=>1+ri(20)+(t.fd&&t.fd.boss?4:2)>=dc,
  adjFoes:u=>M.ents.filter(e=>e.kind==='foe'&&!e.dead&&!e.hidden&&Math.max(Math.abs(e.x-u.x),Math.abs(e.y-u.y))<=1),
  foesNear:(t,r)=>M.ents.filter(e=>e.kind==='foe'&&!e.dead&&!e.hidden&&Math.max(Math.abs(e.x-t.x),Math.abs(e.y-t.y))<=r),
  foesVisible:()=>M.ents.filter(e=>e.kind==='foe'&&!e.dead&&!e.hidden&&isVis(e.x,e.y)),
  nearestFoe:()=>{let b=null,bd=99;for(const e of G.foesVisible()){const d=Math.hypot(e.x-PL.x,e.y-PL.y);if(d<bd){bd=d;b=e}}return b},
  allUnits:()=>[PL,...G.foesVisible()],extraTurn:()=>{if(S.combat){S.combat.acted=false;S.combat.moveLeft=4;cbar()}},
  flag:(k,v)=>sf(k,v),xp:n=>xp(n),maxWill:()=>maxWill()};
function abilities(){return CLASSES[S.pc.cls].ab.filter(a=>ABIL[a].lvl<=S.pc.lvl)}
function useAbility(id,target){const a=ABIL[id],c=S.combat;if(S.pc.will<a.cost){toast('Not enough Will.');return}
  if(c&&c.acted){toast('You have already acted.');return}
  S.pc.will-=a.cost;if(c){c.acted=true;c.sel=null;if(target)c.target=target}sfx('spell');log(`You use ${a.n}.`);
  a.fx(G,PL,target);
  if(a.ent){addEnt(a.ent);if(R()*100<S.ent*0.8)surge()}
  hud();if(c)afterAction()}
function surge(){const s=SURGES[ri(SURGES.length)];showSurge(s[0]);s[1](G);S.ent=Math.max(0,S.ent-40);hud()}

// ---------- levels ----------
function checkLevel(){const p=S.pc;while(p.lvl<XP_T.length&&p.xp>=XP_T[p.lvl]){p.lvl++;const c=CLASSES[p.cls];const g=Math.max(1,Math.ceil(c.hd/2)+ri(Math.ceil(c.hd/2)));p.hpBase+=g;
  p.sp+=2+Math.max(0,mod(stat('int')));if([3,5,7].includes(p.lvl))p.pm++;p.hp=maxHP();p.will=maxWill();sfx('level');
  showBanner('Level '+p.lvl,'You feel more written.');const na=CLASSES[p.cls].ab.filter(a=>ABIL[a].lvl===p.lvl);for(const a of na)toast('New ability: '+ABIL[a].n)}}

// ---------- hesper ----------
const HES_IDLE={
  saltmarrow:["The ribs. Every time I look up I expect them to breathe out.","I once wrote an ode to that statue. It didn't respond. Typical critic.","Smell that? Salt, candle-fat and debt. Home.","Do you think the god can feel us walking around in him? I hope it tickles."],
  catacombs:["If I had lungs I would hold my breath.","These walls are made of names. I can hear them mumbling.","Mind the rats. They smile at you, which is the worst thing a rat can do."],
  hush:["Everything here was someone's 'I'll remember that later'.","I just saw my second-best poem float past. I let it go. It was time.","The wind keeps whispering half-sentences. One of them was about you."],
  choir:["The song is inside my wings.","We are inside the head of a god. Please don't think too loudly.","Something outside is listening. I can feel it leaning on the bone."]};
let hesTimer=40;
function hesperLine(){const a=HES_IDLE[M.id]||HES_IDLE.saltmarrow;return a[ri(a.length)]}
function hesperThink(){const m=qs('main');
  if(m<15)return "A gravestone with your name on it, and you're taking it so calmly. I'd have fainted. I DID faint, once, at a reading. My own.";
  if(m<30)return "A cartographer who maps things that aren't there. I've dated people like that.";
  if(m<50)return "Whatever she tells you, {name}, you've been very real to me. And I'm a moth. I have standards.".replace('{name}',S.pc.name);
  if(m<60)return "So you were dreamt. So what? I was a man, then a rhyme, then a moth. Nobody gets to be just one thing.";
  return "Whatever you choose in there, choose it the way you'd write a last line. Not clever. True.";}
function banter(t){if(!fl('hesper'))return;setTimeout(()=>speech('Hesper',t),900)}

// ---------- UI: HUD, log, toasts ----------
function hud(){if(!S)return;const p=S.pc;$('hname').textContent=p.name;$('hlvl').textContent='Level '+p.lvl+(p.sp||p.pm?' ✦':'');
  const mh=maxHP(),mw=maxWill();p.hp=Math.min(p.hp,mh);p.will=Math.min(p.will,mw);
  $('hpb').style.width=(100*Math.max(0,p.hp)/mh)+'%';$('hpt').textContent=Math.max(0,p.hp)+'/'+mh;
  $('wlb').style.width=(100*p.will/mw)+'%';$('wlt').textContent=p.will+'/'+mw;
  $('enb').style.width=S.ent+'%';$('ent').textContent=S.ent+'%';$('cohv').textContent='◆'.repeat(Math.max(0,S.coh))+'◇'.repeat(Math.max(0,7-S.coh));
  ART.portrait($('hport'),ART.playerPort(p))}
let logLines=[];
function log(t){logLines.push(t);if(logLines.length>40)logLines.shift();const el=$('log');el.innerHTML=logLines.slice(-4).map(l=>`<div>${esc(l)}</div>`).join('');el.classList.add('show');clearTimeout(log._t);log._t=setTimeout(()=>el.classList.remove('show'),4500)}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;$('toasts').appendChild(d);setTimeout(()=>d.remove(),3200)}
function showBanner(a,b){const el=$('banner');el.innerHTML=`<b>${esc(a)}</b><span>${esc(b||'')}</span>`;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
function showSurge(t){const el=$('surge');el.innerHTML=`<b>Wild Surge</b><span>${esc(t)}</span>`;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');sfx('surge')}
function speech(n,t){const el=$('speech');el.innerHTML=`<b>${esc(n)}</b> ${esc(t)}`;el.classList.add('show');clearTimeout(speech._t);speech._t=setTimeout(()=>el.classList.remove('show'),6500)}
function fade(fn){const f=$('fade');f.classList.add('on');setTimeout(()=>{fn();setTimeout(()=>f.classList.remove('on'),80)},380)}

function cbar(){const el=$('cbar');if(!S||!S.combat){el.hidden=true;$('bar').hidden=MODE!=='play';return}
  el.hidden=false;$('bar').hidden=true;const c=S.combat;
  const ab=abilities().map(id=>{const a=ABIL[id];return `<button data-ab="${id}" class="${c.sel===id?'sel':''}" ${S.pc.will<a.cost||c.acted||c.turn!=='player'?'disabled':''}>${esc(a.n)}<small>${a.cost} will${a.ent?' · +'+a.ent+' ent':''}</small></button>`}).join('');
  el.innerHTML=`<div class="cstat">${c.turn==='player'?`Your turn · move ${c.moveLeft} · ${c.acted?'action used':'action ready'}`:'Enemies act…'}${c.sel?' — tap a target':''}</div><div class="crow">${ab}<button data-act="citems" ${c.acted||c.turn!=='player'?'disabled':''}>Item</button><button data-act="endturn" class="end" ${c.turn!=='player'?'disabled':''}>End turn</button></div>`}

// ---------- dialogue ----------
let DLGST=null;
function interp(t){const p=S.pc;return t.replace(/\{(\w+)\?([^|}]*)\|([^}]*)\}/g,(m,k,a,b)=>(p.race===k||p.cls===k||p.creed===k||fl(k))?a:b)
  .replace(/\{name\}/g,p.name).replace(/\{NAME\}/g,p.name.toUpperCase()).replace(/\{race\}/g,RACES[p.race].n).replace(/\{class\}/g,CLASSES[p.cls].n)}
function fmt(t){return esc(interp(t)).split(/\n\n+/).map(par=>'<p>'+par.replace(/\*\*(.+?)\*\*/gs,'<strong>$1</strong>').replace(/\*(.+?)\*/gs,'<em>$1</em>').replace(/\n/g,'<br>')+'</p>').join('')}
function reqOK(r){if(!r)return true;const p=S.pc;for(const k in r){const v=r[k];
  if(k==='race'&&p.race!==v)return false;if(k==='cls'&&p.cls!==v)return false;if(k==='creed'&&p.creed!==v)return false;
  if(STATS.includes(k)&&stat(k)<v)return false;if(k==='sk')for(const s in v)if(skillTotal(s)<v[s])return false}return true}
function reqTag(r){const out=[];for(const k in r){const v=r[k];if(k==='race')out.push(RACES[v].n);else if(k==='cls')out.push(CLASSES[v].n);else if(k==='creed')out.push(CREEDS[v].n);
  else if(STATS.includes(k))out.push(STATN[k]+' '+v);else if(k==='sk')for(const s in v)out.push(SKILLS[s].n+' '+v[s])}return '['+out.join(', ')+']'}
function openDlg(id,ent){const D=DLG[id];if(!D)return;let node=D.entry?D.entry():(fl('met_'+id)&&D.hub&&D.hub.o.length?'hub':'start');
  DLGST={id,ent,extra:''};MODE='dlg';PL.path=[];const pk=ent&&(ART.PORT[ent.id]||ART.PORT[ent.spr])||{icon:ent&&ent.kind==='portal'?'stair':'book'};
  ART.portrait($('dport'),pk);$('dname').textContent=ent?ent.n||ent.name:'';$('dlg').hidden=false;$('bar').hidden=true;showNode(node);sfx('open')}
function showNode(nid){const D=DLG[DLGST.id];if(nid==='hub'&&D.hub&&!D.hub.o.length)nid='start';let n=D[nid];if(!n){closeDlg();return}
  DLGST.node=nid;sf('met_'+DLGST.id);
  if(n.on)n.on();const xk='x:'+DLGST.id+':'+nid;if(n.xp&&!fl(xk)){sf(xk);xp(n.xp)}
  const txt=typeof n.t==='function'?n.t():n.t;
  $('dtext').innerHTML=(DLGST.extra?`<div class="roll">${esc(DLGST.extra)}</div>`:'')+fmt(txt);DLGST.extra='';
  const opts=(n.o||[]).filter(o=>!o.if||o.if());
  if(!opts.length)opts.push({t:'*Leave.*',go:'END'});
  $('dopts').innerHTML=opts.map((o,i)=>{const ok=reqOK(o.req);const tag=o.req?`<span class="tag">${esc(reqTag(o.req))}</span> `:o.chk?`<span class="tag">[${esc(SKILLS[o.chk[0]].n)}]</span> `:'';
    return `<button data-o="${i}" ${ok?'':'disabled'}>${i+1}. ${tag}${fmt(o.t).replace(/^<p>|<\/p>$/g,'')}</button>`}).join('');
  DLGST.opts=opts;$('dtext').scrollTop=0;$('dbox').scrollTop=0}
function pickOpt(i){const o=DLGST.opts[i];if(!o||!reqOK(o.req))return;sfx('click');
  if(o.do)o.do();const xk='xo:'+DLGST.id+':'+DLGST.node+':'+i;if(o.xp&&!fl(xk)){sf(xk);xp(o.xp)}
  let go=o.go;
  if(o.chk){const [sk,dc,w,f]=o.chk,r=1+ri(20),tot=r+skillTotal(sk),ok=tot>=dc;go=ok?w:f;DLGST.extra=`${SKILLS[sk].n} check: rolled ${r} + ${skillTotal(sk)} = ${tot} vs ${dc} — ${ok?'success':'failure'}`;if(ok)xp(15)}
  if(go==='END'){closeDlg();return}
  if(go==='TRAVEL'){const e=DLGST.ent;closeDlg();travel(e);return}
  if(go==='FIGHT'){const e=DLGST.ent;closeDlg();makeHostile(e);startCombat();return}
  if(go==='SHOP'){closeDlg();openShop();return}
  if(go&&go.startsWith('ENDING:')){closeDlg();showEnding(go.slice(7));return}
  showNode(go)}
function closeDlg(){$('dlg').hidden=true;DLGST=null;MODE='play';cbar();hud()}

// ---------- panels ----------
function panel(title,html,tabs){MODE='panel';$('panel').hidden=false;$('ptitle').textContent=title;$('ptabs').innerHTML=tabs||'';$('pbody').innerHTML=html;$('bar').hidden=true;$('pbody').scrollTop=0}
function closePanel(){$('panel').hidden=true;MODE=S&&S.started?'play':'title';cbar();if(MODE==='title')$('title').hidden=false}
// inventory
let invSel=null;
function openInv(){const slots=[['weapon','Weapon'],['armor','Armour'],['t1','Trinket'],['t2','Trinket']];
  const eq=slots.map(([k,n])=>{const i=S.eq[k];return `<button class="slot ${i?'':'empty'}" data-eqs="${k}"><small>${n}</small>${i?esc(ITEMS[i].n):'—'}</button>`}).join('');
  const list=S.inv.map((x,k)=>{const it=ITEMS[x.id];return `<button class="item ${invSel===k?'sel':''}" data-inv="${k}"><span>${esc(it.n)}${x.q>1?' ×'+x.q:''}</span><small>${{weapon:'weapon',armor:'armour',trinket:'trinket',use:'consumable',key:'key item'}[it.slot]}</small></button>`}).join('')||'<p class="dim">Your pockets are full of lint and salt.</p>';
  let det='';if(invSel!=null&&S.inv[invSel]){const x=S.inv[invSel],it=ITEMS[x.id];det=`<div class="det"><h3>${esc(it.n)}</h3><p>${esc(it.d)}</p>${itemStats(it)}<div class="row">${
    ['weapon','armor','trinket'].includes(it.slot)?`<button data-act="equip">Equip</button>`:''}${it.slot==='use'?`<button data-act="use">Use</button>`:''}${it.slot!=='key'?`<button data-act="drop">Drop</button>`:''}</div></div>`}
  panel('Inventory',`<div class="eq">${eq}</div><p class="dim">${S.chits} chits · tap equipped items to remove</p><div class="inv">${list}</div>${det}`)}
function itemStats(it){const s=[];if(it.dmg)s.push(`Damage ${it.dmg[0]}d${it.dmg[1]} + ${STATN[it.st]}`);if(it.ac)s.push('Armour +'+it.ac);if(it.heal)s.push(`Heals ${it.heal[0]}d${it.heal[1]}`);if(it.will)s.push('Restores '+it.will+' Will');if(it.ent)s.push('Entropy '+it.ent);
  if(it.m)for(const k in it.m){if(k==='sk')for(const q in it.m.sk)s.push(SKILLS[q].n+' '+(it.m.sk[q]>0?'+':'')+it.m.sk[q]);else if(STATS.includes(k))s.push(STATN[k]+' '+(it.m[k]>0?'+':'')+it.m[k]);else if(k!=='light')s.push({atk:'Attack',dmg:'Damage',ac:'Armour',will:'Will',luck:'All checks'}[k]+' +'+it.m[k])}
  if(it.v&&it.slot!=='key')s.push('Worth '+it.v+' chits');return s.length?`<p class="stats">${esc(s.join(' · '))}</p>`:''}
function equip(k){const x=S.inv[k],it=ITEMS[x.id];let slot=it.slot==='trinket'?(!S.eq.t1?'t1':!S.eq.t2?'t2':'t1'):it.slot;if(S.combat&&S.combat.acted){toast('Not this turn.');return}
  const old=S.eq[slot];S.eq[slot]=x.id;S.inv.splice(k,1);if(old)S.inv.push({id:old,q:1});invSel=null;sfx('click');PL.spec=ART.playerSpec(S.pc);hud();openInv()}
function useItem(k,inCombat){const x=S.inv[k],it=ITEMS[x.id];if(it.heal)healU(PL,roll(it.heal[0],it.heal[1]));if(it.will){S.pc.will=Math.min(maxWill(),S.pc.will+it.will);float(PL,'+will',2)}if(it.ent){S.ent=Math.max(0,S.ent+it.ent);float(PL,'calm',2)}
  if(x.q>1)x.q--;else S.inv.splice(k,1);invSel=null;sfx('drink');hud();if(S.combat){S.combat.acted=true;afterAction()}}
// character
function openChar(){const p=S.pc,c=CLASSES[p.cls];
  const st=STATS.map(k=>`<div class="st"><small>${STATN[k]}</small><b>${stat(k)}</b><span>${mod(stat(k))>=0?'+':''}${mod(stat(k))}</span></div>`).join('');
  const maxR=p.lvl+3;
  const sk=Object.keys(SKILLS).map(k=>`<div class="skr"><span>${SKILLS[k].n} <small>(${STATN[SKILLS[k].a].slice(0,3)})</small></span><b>${skillTotal(k)>=0?'+':''}${skillTotal(k)}</b><small>rank ${p.sk[k]||0}</small>${p.sp>0&&(p.sk[k]||0)<maxR?`<button data-sk="${k}">+</button>`:''}</div>`).join('');
  const ab=abilities().map(a=>`<div class="ab"><b>${esc(ABIL[a].n)}</b> <small>${ABIL[a].cost} will${ABIL[a].ent?', +'+ABIL[a].ent+' entropy':''}</small><p>${esc(ABIL[a].d)}</p>${S.combat?'':ABIL[a].tgt==='self'?`<button data-useab="${a}">Use</button>`:''}</div>`).join('');
  const marks=p.marks.map(m=>`<div class="ab"><b>${MARKS[m].n}</b><p>${MARKS[m].d}</p></div>`).join('');
  const pm=p.pm>0?`<h3>Choose a Mark</h3><div class="marks">${Object.keys(MARKS).filter(m=>!p.marks.includes(m)).map(m=>`<button data-mark="${m}"><b>${MARKS[m].n}</b><small>${MARKS[m].d}</small></button>`).join('')}</div>`:'';
  const next=XP_T[p.lvl]||null;
  panel('Character',`<div class="chead"><canvas id="cport" class="port"></canvas><div><h2>${esc(p.name)}</h2><p>${RACES[p.race].n} ${c.n} · Level ${p.lvl}</p><p class="dim">${CREEDS[p.creed].n}</p>
  <div class="xpb"><i style="width:${next?100*(p.xp-XP_T[p.lvl-1])/(next-XP_T[p.lvl-1]):100}%"></i></div><small>${p.xp} XP${next?' · next level at '+next:''}</small></div></div>
  <div class="derived"><div><small>HP</small><b>${p.hp}/${maxHP()}</b></div><div><small>Will</small><b>${p.will}/${maxWill()}</b></div><div><small>Armour</small><b>${pcAC()}</b></div><div><small>Attack</small><b>+${pcAtk()}</b></div><div><small>Weapon</small><b>${weapon().dmg[0]}d${weapon().dmg[1]}${mod(stat(weapon().st))>=0?'+':''}${mod(stat(weapon().st))}</b></div><div><small>Entropy</small><b>${S.ent}%</b></div><div><small>Coherence</small><b>${S.coh}</b></div></div>
  ${pm}<h3>Attributes</h3><div class="stats6">${st}</div><h3>Skills ${p.sp>0?`<span class="pts">${p.sp} points to spend</span>`:''}</h3><div class="skills">${sk}</div>
  <h3>Abilities</h3>${ab}${marks?'<h3>Marks</h3>'+marks:''}<h3>${RACES[p.race].n}</h3><p class="dim">${esc(RACES[p.race].perk)}</p>`);
  ART.portrait($('cport'),ART.playerPort(p))}
// journal
let jTab='q';
function openJournal(){const tabs=`<button data-jt="q" class="${jTab==='q'?'sel':''}">Quests</button><button data-jt="c" class="${jTab==='c'?'sel':''}">Codex</button><button data-jt="b" class="${jTab==='b'?'sel':''}">Bestiary</button>`;let h='';
  if(jTab==='q'){const ids=Object.keys(S.q).filter(k=>S.q[k]>0);const act=ids.filter(k=>S.q[k]<100),done=ids.filter(k=>S.q[k]>=100);
    const qh=k=>{const qd=QUESTS[k],st=Object.keys(qd.s).map(Number).filter(n=>n<=S.q[k]&&(n<100||n===S.q[k]));return `<div class="q ${S.q[k]>=100?'done':''}"><h3>${esc(qd.n)}</h3>${st.map(n=>`<p>${esc(interp(qd.s[n]))}</p>`).join('')}</div>`};
    h=(act.map(qh).join('')||'<p class="dim">Nothing pressing. Suspicious.</p>')+(done.length?'<h3 class="dim">Completed</h3>'+done.map(qh).join(''):'')}
  if(jTab==='c')h=S.lore.map(k=>`<details><summary>${esc(LORE[k].n)}</summary><p>${esc(LORE[k].t)}</p></details>`).join('')||'<p class="dim">You know nothing yet. That is not unusual.</p>';
  if(jTab==='b')h=S.seenFoes.map(k=>{const f=FOES[k];return `<details><summary>${esc(f.n)}</summary><p>${esc(f.d)}</p><p class="stats">HP ${f.hp} · Armour ${f.ac} · Attack +${f.atk} · Damage ${f.dmg[0]}d${f.dmg[1]}${f.undead?' · undead':''}</p></details>`}).join('')||'<p class="dim">You have met nothing hostile. Yet.</p>';
  panel('Journal',h,tabs)}
// map
function openMap(){const planes=(S.visited||[]).map(k=>`<div class="plane ${k===M.id?'here':''}"><b>${esc(PLANES[k].n)}</b><small>${esc(PLANES[k].p)}</small><p>${esc(PLANES[k].d)}</p></div>`).join('');
  panel('Map',`<canvas id="mapc"></canvas><p class="dim">${esc(M.def.n)} — explored areas. The white dot is you.</p><h3>Planes visited</h3>${planes}`);
  const c=$('mapc'),sc=6,w=(M.w+M.h)*sc/2+8,h=(M.w+M.h)*sc/4+8;c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);
  const pt=(x,y)=>[(x-y)*sc/2+M.h*sc/2+4,(x+y)*sc/4+4];
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){if(!M.seen[y*M.w+x])continue;const t=M.t[y*M.w+x];if(t.void)continue;const [sx,sy]=pt(x,y);
    g.fillStyle=t.w?'#9a9a9a':t.f==='water'?'#1a1a1a':t.prop?'#6a6a6a':'#3c3c3c';g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+sc/2,sy+sc/4);g.lineTo(sx,sy+sc/2);g.lineTo(sx-sc/2,sy+sc/4);g.fill()}
  for(const e of M.ents){if(e.dead||e.hidden||!M.seen[e.y*M.w+e.x]||e.kind==='foe'||e.kind==='item')continue;const [sx,sy]=pt(e.x,e.y);g.fillStyle=e.kind==='portal'?'#fff':'#bbb';g.fillRect(sx-1.5,sy+sc/4-1.5,3,3)}
  const [px,py]=pt(PL.x,PL.y);g.fillStyle='#fff';g.beginPath();g.arc(px,py+sc/4,3,0,7);g.fill();g.strokeStyle='#000';g.stroke()}
// shop
const SHOP=['tonic','tonic','laughter','chalk','spoon','gambeson','lamellar','gut','mace','psalm'];
function openShop(){const buy=SHOP.filter((v,i,a)=>a.indexOf(v)===i).map(i=>{const it=ITEMS[i];return `<button class="item" data-buy="${i}" ${S.chits<it.v?'disabled':''}><span>${esc(it.n)}</span><small>${it.v} chits</small></button>`}).join('');
  const sell=S.inv.map((x,k)=>{const it=ITEMS[x.id];if(!it.v||it.slot==='key')return '';return `<button class="item" data-sell="${k}"><span>${esc(it.n)}${x.q>1?' ×'+x.q:''}</span><small>sell ${Math.ceil(it.v/2)}</small></button>`}).join('');
  panel('Quillon Brass — Unlikely Things',`<p class="dim">You have ${S.chits} chits.</p><h3>Buy</h3><div class="inv">${buy}</div><h3>Sell</h3><div class="inv">${sell||'<p class="dim">Nothing he wants.</p>'}</div>`)}
// rest
function openRest(e){if(S.combat)return;MODE='panel';S.rest={map:M.id,x:PL.x,y:PL.y};
  panel(e.n,`<p><em>You sit by the small flame. The wind drops. For a while nothing wants anything from you.</em></p><div class="row"><button data-act="rest">Rest (restore HP & Will, clear Entropy, save)</button></div><p class="dim">If you come apart, you will be rewritten here.</p>`)}
function doRest(){S.pc.hp=maxHP();S.pc.will=maxWill();S.ent=0;S.pc.tmp={};PL.st={};if(fl('noshadow')){sf('noshadow',0)}autosave();sfx('rest');closePanel();toast('You rest. Saved.');hud();
  if(fl('hesper')&&R()<0.6)banter(hesperLine())}
// menu
function openMenu(){const meta=saveMeta();if(!(S&&S.started)){const sl=['auto',1,2,3].map(n=>{const m=meta[n];return `<div class="slotrow"><span>${n==='auto'?'Autosave':'Slot '+n}: ${m?esc(m.name)+' · L'+m.lvl+' · '+esc(m.where):'empty'}</span><button data-load="${n}" ${m?'':'disabled'}>Load</button></div>`}).join('');panel('Load',sl+`<div class="row"><button data-act="import">Import code</button><button data-act="close">Back</button></div>`);return}const slots=[1,2,3].map(n=>{const m=meta[n];return `<div class="slotrow"><span>Slot ${n}: ${m?esc(m.name)+' · L'+m.lvl+' · '+esc(m.where)+' · '+new Date(m.t).toLocaleString():'empty'}</span><button data-save="${n}" ${S.combat?'disabled':''}>Save</button><button data-load="${n}" ${m?'':'disabled'}>Load</button></div>`}).join('');
  panel('Menu',`<h3>Save & load</h3>${slots}<div class="slotrow"><span>Autosave: ${meta.auto?esc(meta.auto.name)+' · '+new Date(meta.auto.t).toLocaleString():'none'}</span><button data-load="auto" ${meta.auto?'':'disabled'}>Load</button></div>
  <p class="dim">Saves live in this browser on this device. Copy a backup code to keep a save safe or move it elsewhere.</p>
  <div class="row"><button data-act="export">Copy backup code</button><button data-act="import">Import code</button></div>
  <h3>Settings</h3><div class="row"><button data-act="snd">Sound: ${OPT.sound?'on':'off'}</button><button data-act="dith">Dithering: ${OPT.dither?'on':'off'}</button><button data-act="zoom">Zoom: ${OPT.zoom}×</button><button data-act="fs">Fullscreen</button></div>
  <h3>Hesper</h3><div class="row"><button data-act="hes" ${fl('hesper')?'':'disabled'}>Talk to Hesper</button></div>
  <div class="row"><button data-act="quit">Quit to title</button></div>`)}

// ---------- saves ----------
const SK='saltmarrow.';
function saveMeta(){try{return JSON.parse(localStorage.getItem(SK+'meta')||'{}')}catch(e){return {}}}
function snapshot(){saveMapState();S.px=PL.x;S.py=PL.y;return JSON.stringify(S)}
function saveSlot(n){try{const data=snapshot();localStorage.setItem(SK+'slot'+n,data);const m=saveMeta();m[n]={name:S.pc.name,lvl:S.pc.lvl,where:PLANES[S.map].n,t:Date.now()};localStorage.setItem(SK+'meta',JSON.stringify(m));if(n!=='auto')toast('Saved to slot '+n);return true}catch(e){toast('Could not save on this device.');return false}}
function autosave(){if(S&&S.started&&!S.combat&&!S.ended)saveSlot('auto')}
function loadSlot(n){try{const d=localStorage.getItem(SK+'slot'+n);if(!d){toast('Nothing saved there.');return}loadData(d)}catch(e){toast('That save could not be read.')}}
function loadData(d){const s=JSON.parse(d);if(!s.pc)throw 0;S=s;S.pc.tmp=S.pc.tmp||{};S.pc.bonusSk=S.pc.bonusSk||{};S.started=1;M=null;
  $('panel').hidden=true;$('title').hidden=true;$('cc').hidden=true;MODE='play';enterMap(S.map,null);placePlayer(S.px,S.py);$('hud').hidden=false;cbar();hud();toast('Loaded.')}
function exportCode(){const code=btoa(unescape(encodeURIComponent(snapshot())));panel('Backup code',`<p class="dim">Keep this text somewhere safe. Paste it into Import to restore.</p><textarea id="codeta" readonly>${code}</textarea><div class="row"><button data-act="copycode">Copy</button><button data-act="menu">Back</button></div>`)}
function importCode(){panel('Import',`<p class="dim">Paste a backup code.</p><textarea id="codeta"></textarea><div class="row"><button data-act="doimport">Load it</button><button data-act="menu">Back</button></div>`)}

// ---------- pages (intro / endings) ----------
function pages(list,done){MODE='pages';const el=$('pages');el.hidden=false;let i=0;
  const show=()=>{el.innerHTML=`<div class="pg">${fmt(list[i])}<small>Tap to continue</small></div>`;el.firstChild.classList.add('in')};show();
  el.onclick=()=>{sfx('click');i++;if(i>=list.length){el.hidden=true;el.onclick=null;done&&done()}else show()}}
function showEnding(k){S.ended=1;MODE='pages';sfx('end');
  if(k==='erased'){pages([`*The last time you come apart, nothing writes you again.*`,`*In the Ossuary yard, the stone that said ${S.pc.name.toUpperCase()} — DIED TOMORROW is, in the morning, simply correct.*`,`**THE END** — Coherence lost.`],toTitle);return}
  const E=ENDINGS[k],epi=[];
  if(qs('kesh')===100)epi.push('Tobin grows up loud and pink-fingered and becomes, of all things, a sculptor of salt.');
  if(qs('kesh')===101)epi.push('Tobin walks out of the Tidewater a year later, chalk-white, and moves back in with his mother, who complains about the cold and never once lets him leave the room without a scarf.');
  if(fl('kesh_betray'))epi.push('Mother Kesh sold every pot she owned. It was not enough. The ledger records it neatly.');
  if(qs('face')===100)epi.push('Corvin never gambles again. He takes up portraiture. All his portraits are of faces he likes.');
  if(qs('face')===101)epi.push("Somewhere, a man with no face sits at a dice-table, practising frowning with nothing to frown with. You wore his face until the end.");
  if(fl('hesper'))epi.push('Hesper Vaunt writes a long poem about all of it. It is called "Draft". It is, for once, not about rain. People stay up all night reading it.');
  if(fl('sgt_truth')||fl('sgt_lie'))epi.push('In the Hush, a patch of marsh where a sergeant once marched stays dry, square, and very neat.');
  if(fl('pell_restored')&&k!=='pell')epi.push('Pell sits on its stone in a sixty-year scarf, and in the Rib Quarter, an old woman by the well sleeps through the night for the first time in decades.');
  if(qs('ink')===100)epi.push('Father Cauldwell copies the last eaten name back into the Register, puts down his quill, and finally, gratefully, stops.');
  if(fl('promised_choir')&&k!=='open')epi.push('The Drowned Choir stops singing. They lie down in the warm dark under the god and sleep, as you promised.');
  pages([...E.t,epi.length?epi.join('\n\n'):'*The city goes on, as cities do.*',`**${E.n}**\n\n*${S.pc.name}, ${RACES[S.pc.race].n} ${CLASSES[S.pc.cls].n}, level ${S.pc.lvl}.*\n\nThank you for playing Saltmarrow.`],toTitle)}
function toTitle(){S=null;M=null;PL=null;MODE='title';$('hud').hidden=true;$('bar').hidden=true;$('cbar').hidden=true;$('panel').hidden=true;showTitle()}

// ---------- title ----------
function showTitle(){MODE='title';$('title').hidden=false;$('hud').hidden=true;$('bar').hidden=true;const meta=saveMeta();const last=Object.entries(meta).sort((a,b)=>b[1].t-a[1].t)[0];
  $('tcont').hidden=!last;$('tcont').dataset.slot=last?last[0]:'';$('tload').hidden=!last;
  S={pc:{look:{}},maps:{},f:{},q:{}};M=buildMap('saltmarrow');S=null;spawnParts();music('title')}

// ---------- character creation ----------
let CC=null;
function newCC(){CC={step:0,name:'',race:'human',cls:'sellsword',creed:'none',base:null,pool:0,stored:null,sk:{},skp:0,look:{seed:ri(99999),hair:1,hairc:0,head:0,coat:1,cloak:1,skin:1,len:'long',scar:0,v:ri(1e6)}};ccRoll();ccSkillsReset()}
function ccRoll(){const b={};for(const k of STATS){const r=[0,0,0,0].map(()=>1+ri(6)).sort((a,b)=>a-b);b[k]=r[1]+r[2]+r[3]}CC.base=b;CC.pool=0}
function ccSkillsReset(){CC.sk={};for(const s of CLASSES[CC.cls].sk)CC.sk[s]=2;CC.skp=4+(RACES[CC.race].sp||0)}
const CCSTEPS=['Race','Class','Abilities','Skills','Creed','Appearance','Name'];
function ccFinal(k){return Math.min(18,CC.base[k]+(RACES[CC.race].mods[k]||0))}
function renderCC(){const el=$('cc'),s=CC.step;el.hidden=false;let h=`<div class="cctop"><span>${CCSTEPS.map((n,i)=>`<b class="${i===s?'on':i<s?'done':''}">${n}</b>`).join('')}</span></div><div class="ccbody">`;
  if(s===0)h+=`<h2>Choose your race</h2><div class="choices">${Object.entries(RACES).map(([k,r])=>`<button data-cc-race="${k}" class="${CC.race===k?'sel':''}">${r.n}</button>`).join('')}</div>
    <div class="desc"><p>${esc(RACES[CC.race].d)}</p><p class="stats">${Object.entries(RACES[CC.race].mods).map(([k,v])=>STATN[k]+' '+(v>0?'+':'')+v).join(' · ')||'No attribute changes'}${RACES[CC.race].ac?' · +2 armour':''}</p><p class="dim">${esc(RACES[CC.race].perk)}</p></div>`;
  if(s===1)h+=`<h2>Choose your calling</h2><div class="choices">${Object.entries(CLASSES).map(([k,c])=>`<button data-cc-cls="${k}" class="${CC.cls===k?'sel':''}">${c.n}</button>`).join('')}</div>
    <div class="desc"><p>${esc(CLASSES[CC.cls].d)}</p><p class="stats">Hit die d${CLASSES[CC.cls].hd} · Prime: ${STATN[CLASSES[CC.cls].prime]} · Skills: ${CLASSES[CC.cls].sk.map(x=>SKILLS[x].n).join(', ')}</p>
    ${CLASSES[CC.cls].ab.map(a=>`<p><b>${esc(ABIL[a].n)}</b>${ABIL[a].lvl>1?' <small>(level '+ABIL[a].lvl+')</small>':''} — ${esc(ABIL[a].d)}</p>`).join('')}</div>`;
  if(s===2){const tot=STATS.reduce((a,k)=>a+CC.base[k],0);h+=`<h2>Roll your abilities</h2><p class="dim">Roll as often as you like. Move points between attributes with − and +. Race modifiers are included in the final column.</p>
    <div class="abil">${STATS.map(k=>`<div class="arow"><span>${STATN[k]}</span><button data-cc-dn="${k}">−</button><b>${CC.base[k]}</b><button data-cc-up="${k}">+</button><i>${ccFinal(k)} (${mod(ccFinal(k))>=0?'+':''}${mod(ccFinal(k))})</i></div>`).join('')}</div>
    <p class="stats">Total ${tot} · Unassigned points: ${CC.pool}</p><div class="row"><button data-cc-act="roll">Reroll</button><button data-cc-act="store">Store</button><button data-cc-act="recall" ${CC.stored?'':'disabled'}>Recall${CC.stored?' ('+STATS.reduce((a,k)=>a+CC.stored[k],0)+')':''}</button></div>`}
  if(s===3)h+=`<h2>Train your skills</h2><p class="dim">Points left: <b>${CC.skp}</b>. Class skills start at rank 2. Max rank 4.</p><div class="skills">${Object.keys(SKILLS).map(k=>`<div class="skr"><span>${SKILLS[k].n} <small>${esc(SKILLS[k].d)}</small></span><button data-cc-skd="${k}">−</button><b>${CC.sk[k]||0}</b><button data-cc-sku="${k}">+</button></div>`).join('')}</div>`;
  if(s===4)h+=`<h2>What do you believe?</h2><div class="choices">${Object.entries(CREEDS).map(([k,c])=>`<button data-cc-creed="${k}" class="${CC.creed===k?'sel':''}">${c.n}</button>`).join('')}</div><div class="desc"><p>${esc(CREEDS[CC.creed].d)}</p><p class="stats">${Object.entries(CREEDS[CC.creed].sk).map(([k,v])=>SKILLS[k].n+' +'+v).join('')}. Opens unique dialogue.</p></div>`;
  if(s===5){const L=CC.look,opt=(k,label,n,names)=>`<div class="arow"><span>${label}</span><button data-cc-look="${k}" data-d="-1">‹</button><b>${names?names[L[k]]:L[k]+1}</b><button data-cc-look="${k}" data-d="1">›</button></div>`;
    h+=`<h2>Appearance</h2><div class="look"><div class="prev"><canvas id="ccport" class="port big"></canvas><canvas id="ccspr" class="spr"></canvas></div><div>
    ${opt('hair','Hair',5,['Bald','Short','Long','Bound','Wild'])}${opt('hairc','Hair shade',3,['Dark','Grey','White'])}${opt('head','Head',4,['Bare','Hood','Tricorne','Wide hat'])}${opt('coat','Clothes',3,['Black','Grey','Pale'])}${opt('cloak','Cloak',2,['None','Cloak'])}${CC.race==='human'||CC.race==='hollowkin'?opt('skin','Skin',4,['Olive','Fair','Dark','Pale']):''}${opt('scar','Scar',2,['None','Scar'])}
    <div class="row"><button data-cc-act="face">New face</button></div></div></div>`}
  if(s===6)h+=`<h2>Name</h2><input id="ccname" maxlength="18" placeholder="Your name" value="${esc(CC.name)}" autocomplete="off"><div class="desc"><p><b>${RACES[CC.race].n} ${CLASSES[CC.cls].n}</b>, ${CREEDS[CC.creed].n}</p><p class="stats">${STATS.map(k=>STATN[k].slice(0,3).toUpperCase()+' '+ccFinal(k)).join(' · ')}</p><p class="stats">${Object.entries(CC.sk).filter(([k,v])=>v).map(([k,v])=>SKILLS[k].n+' '+v).join(' · ')}</p></div>`;
  h+=`</div><div class="ccnav"><button data-cc-act="back">${s===0?'Cancel':'Back'}</button><button data-cc-act="next" class="pri">${s===6?'Begin':'Next'}</button></div>`;el.innerHTML=h;
  if(s===5)ccPreview()}
function ccPC(){return {name:CC.name||'Nameless',race:CC.race,cls:CC.cls,creed:CC.creed,look:CC.look}}
function ccPreview(){const p=ccPC();ART.portrait($('ccport'),ART.playerPort(p));const c=$('ccspr');c.width=24;c.height=42;const sp=ART.playerSpec(p);const g=c.getContext('2d');g.clearRect(0,0,24,42);drawHum(g,sp,0,1);outline(c)}
function ccNext(){const s=CC.step;if(s===2&&CC.pool>0){toast('Assign all points first.');return}if(s===3&&CC.skp>0){toast('Spend your skill points.');return}
  if(s===6){const n=($('ccname').value||'').trim();if(!n){toast('Give yourself a name.');return}CC.name=n;startGame();return}
  CC.step++;if(CC.step===3)ccSkillsReset();renderCC()}
function startGame(){const c=CLASSES[CC.cls],base={};for(const k of STATS)base[k]=ccFinal(k);
  S={v:1,started:1,pc:{name:CC.name,race:CC.race,cls:CC.cls,creed:CC.creed,base,sk:Object.assign({},CC.sk),bonusSk:{},lvl:1,xp:0,hpBase:c.hd+6,hp:1,will:1,marks:[],look:Object.assign({},CC.look),tmp:{},sp:0,pm:0},
    chits:15,inv:[],eq:{weapon:null,armor:null,t1:null,t2:null},map:'saltmarrow',px:0,py:0,f:{},q:{},lore:[],seenFoes:[],maps:{},coh:5,ent:0,rest:null,visited:[]};
  for(const i of c.kit){const it=ITEMS[i];if(it.slot==='weapon'&&!S.eq.weapon)S.eq.weapon=i;else if(it.slot==='armor'&&!S.eq.armor)S.eq.armor=i;else S.inv.push({id:i,q:1})}
  S.inv.push({id:'letter',q:1});S.pc.hp=maxHP();S.pc.will=maxWill();
  $('cc').hidden=true;$('title').hidden=true;
  pages([`*For three years you have dreamt of a city inside the ribs of a god.*\n\n*Every night the same: white arches over black roofs, lamps that whisper, and a voice under water saying your name — backwards, patiently, as if teaching it to you.*`,
    `*Then the letter came. No sender. Grey ink.*\n\n**"Come to the Ossuary of the Ribs. Your stone is ready."**`,
    `*You sold what you owned for passage. Now the ferry bumps against the dock of Saltmarrow. The wind smells of salt and old candles, and far above you, pale as moons, the ribs of Aum the Drowned curve across the sky.*`,
    `*Tap the ground to walk. Tap people and things to talk or act. Your journal, map, inventory and character sheet are on the bar below. Save from the menu — or rest at a lamp-shrine.*`],()=>{
      M=null;enterMap('saltmarrow',null);const st=M.start;placePlayer(st.x,st.y);S.rest={map:'saltmarrow',x:st.x,y:st.y};sq('main',1);$('hud').hidden=false;MODE='play';cbar();hud();autosave()})}

// ---------- audio ----------
let AC=null,AU={};
function audioInit(){if(AC||!OPT.sound)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();
  const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.5}
  const src=AC.createBufferSource();src.buffer=buf;src.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=400;f.Q.value=0.6;const g=AC.createGain();g.gain.value=0;
  src.connect(f);f.connect(g);g.connect(AC.destination);src.start();AU.wind={g,f};
  const dg=AC.createGain();dg.gain.value=0;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=600;lp.connect(dg);dg.connect(AC.destination);AU.drone={g:dg,o:[]};
  for(let i=0;i<3;i++){const o=AC.createOscillator();o.type=i===2?'triangle':'sine';o.frequency.value=55;const og=AC.createGain();og.gain.value=i===2?0.2:0.35;o.connect(og);og.connect(lp);o.start();AU.drone.o.push(o)}
  music(MODE==='title'?'title':M?M.def.music:'title')}catch(e){AC=null}}
const MUS={title:[55,82.4,110],city:[55,82.4,164.8],deep:[41.2,61.7,123.5],hush:[65.4,98,196],choir:[49,73.4,146.8]};
function music(k){if(!AC)return;const f=MUS[k]||MUS.city;AU.drone.o.forEach((o,i)=>o.frequency.setTargetAtTime(f[i]*(1+i*0.003),AC.currentTime,1.5));AU.drone.g.gain.setTargetAtTime(OPT.sound?0.05:0,AC.currentTime,2)}
function sfx(k){if(!AC||!OPT.sound)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);
  const P={click:[660,0.03,0.04,'square'],open:[220,0.06,0.18,'sine'],hit:[90,0.12,0.14,'sawtooth'],swing:[300,0.04,0.06,'triangle'],spell:[520,0.08,0.4,'sine'],surge:[140,0.12,0.9,'sawtooth'],
    level:[440,0.09,0.8,'triangle'],chest:[330,0.07,0.3,'triangle'],portal:[110,0.09,0.9,'sine'],death:[70,0.14,1.4,'sawtooth'],rest:[262,0.06,1.2,'sine'],drink:[500,0.05,0.2,'sine'],combat:[98,0.1,0.6,'square'],end:[196,0.07,2,'sine']}[k]||[400,0.03,0.05,'sine'];
  o.type=P[3];o.frequency.setValueAtTime(P[0],t);if(k==='spell'||k==='level')o.frequency.exponentialRampToValueAtTime(P[0]*2,t+P[2]);if(k==='hit'||k==='death'||k==='surge')o.frequency.exponentialRampToValueAtTime(P[0]*0.5,t+P[2]);
  g.gain.setValueAtTime(P[1],t);g.gain.exponentialRampToValueAtTime(0.001,t+P[2]);o.start(t);o.stop(t+P[2]+0.05)}

// ---------- main loop ----------
let last=performance.now(),shake=0;
function update(dt){T+=dt;
  gustT-=dt;if(gustT<=0){gust=R()<0.3?0.5+R()*0.9:0;gustT=1.5+R()*4}const base=M?M.def.wind:0.8;wind+=((base*(0.55+0.35*Math.sin(T*0.21))+gust*base)-wind)*Math.min(1,dt*1.2);
  if(AU.wind&&OPT.sound){AU.wind.g.gain.setTargetAtTime(0.02+wind*0.05,AC.currentTime,0.3);AU.wind.f.frequency.setTargetAtTime(300+wind*500,AC.currentTime,0.3)}
  if(tapMark){tapMark.t-=dt*1.5;if(tapMark.t<=0)tapMark=null}
  if(MODE==='title'&&M){cam.x=Math.sin(T*0.05)*120+40;cam.y=Math.cos(T*0.04)*60+230;stepParts(dt);return}
  if(!PL||!M)return;
  if(MODE==='play'){const r=stepMover(PL,dt,S.combat?6:5.6);if(r==='done'||(r===false&&pending)){if(pending){const p=pending;pending=null;if(p.attack){if(S.combat&&Math.max(Math.abs(p.attack.x-PL.x),Math.abs(p.attack.y-PL.y))<=1)playerAttack(p.attack)}else if(Math.max(Math.abs(p.x-PL.x),Math.abs(p.y-PL.y))<=1)doInteract(p)}
      if(S.combat&&S.combat.turn==='player')afterMove()}}
  for(const e of M.ents){if((e.path&&e.path.length)||e._from!=null){const r=stepMover(e,dt,5.5);if(r==='done'||r===false){if(e._done){const f=e._done;e._done=null;f()}}}}
  // npc idle wander
  if(!S.combat)for(const e of M.ents){if(e.kind!=='npc'||e.still||e.dead||e.hidden||e.path&&e.path.length)continue;e._w=(e._w||R()*6)-dt;if(e._w<=0){e._w=4+R()*6;if(e.hx==null){e.hx=e.x;e.hy=e.y}const hx=e.hx,hy=e.hy;
    const [dx,dy]=DIRS[ri(8)],nx=e.x+dx,ny=e.y+dy;if(Math.abs(nx-hx)<=1&&Math.abs(ny-hy)<=1&&!blocked(nx,ny,e)&&!(nx===PL.x&&ny===PL.y))e.path=[[nx,ny]]}}
  // camera
  const [wx,wy]=wpos(PL.rx,PL.ry);cam.x+=(wx-cam.x)*Math.min(1,dt*6);cam.y+=(wy-10-cam.y)*Math.min(1,dt*6);if(shake>0){cam.x+=(R()-0.5)*shake;shake=Math.max(0,shake-dt*20)}
  // hesper follow
  if(fl('hesper')){const tx=wx+Math.sin(T*1.3)*12+8,ty=wy-26+Math.sin(T*2.1)*5;hes.x+=(tx-hes.x)*Math.min(1,dt*3);hes.y+=(ty-hes.y)*Math.min(1,dt*3);
    hesTimer-=dt;if(hesTimer<=0&&!S.combat){hesTimer=70+R()*60;speech('Hesper',hesperLine())}}
  if(!S.combat&&S.ent>0){S._ed=(S._ed||0)+dt;if(S._ed>4){S._ed=0;S.ent--;hud()}}
  stepParts(dt)}
function afterMove(){if(!S.combat)return;cbar();if(S.combat.acted&&S.combat.moveLeft<=0)setTimeout(()=>{if(S.combat&&S.combat.turn==='player')endPlayerTurn()},300)}
function frame(now){const dt=Math.min(0.05,(now-last)/1000);last=now;try{update(dt);render()}catch(e){console.error(e)}requestAnimationFrame(frame)}

// ---------- input wiring ----------
cv.addEventListener('pointerup',e=>{audioInit();if(MODE==='play')tapWorld(e.clientX,e.clientY)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();const d=b.dataset;
  if(d.o!=null){pickOpt(+d.o);return}
  if(d.ab){const a=ABIL[d.ab];if(a.tgt==='self')useAbility(d.ab);else{S.combat.sel=S.combat.sel===d.ab?null:d.ab;cbar()}return}
  if(d.inv!=null){invSel=+d.inv===invSel?null:+d.inv;S.combat&&S.combat.citems?openCItems():openInv();return}
  if(d.eqs){const k=d.eqs;if(S.eq[k]){S.inv.push({id:S.eq[k],q:1});S.eq[k]=null;PL.spec=ART.playerSpec(S.pc);hud();openInv()}return}
  if(d.sk){S.pc.sk[d.sk]=(S.pc.sk[d.sk]||0)+1;S.pc.sp--;openChar();hud();return}
  if(d.mark){S.pc.marks.push(d.mark);S.pc.pm--;S.pc.hp=Math.min(maxHP(),S.pc.hp+(d.mark==='iron'?8:0));openChar();hud();return}
  if(d.useab){useAbility(d.useab);openChar();return}
  if(d.jt){jTab=d.jt;openJournal();return}
  if(d.buy){const it=ITEMS[d.buy];if(S.chits>=it.v){S.chits-=it.v;give(d.buy);sfx('chest');openShop()}return}
  if(d.sell!=null){const x=S.inv[+d.sell],it=ITEMS[x.id];S.chits+=Math.ceil(it.v/2);if(x.q>1)x.q--;else S.inv.splice(+d.sell,1);openShop();return}
  if(d.save){saveSlot(+d.save);openMenu();return}
  if(d.load){loadSlot(d.load);return}
  if(d.ciu!=null){const k=+d.ciu;closePanel();useItem(k,true);return}
  if(d.ccRace){CC.race=d.ccRace;renderCC();return}if(d.ccCls){CC.cls=d.ccCls;renderCC();return}if(d.ccCreed){CC.creed=d.ccCreed;renderCC();return}
  if(d.ccUp){if(CC.pool>0&&CC.base[d.ccUp]<18){CC.base[d.ccUp]++;CC.pool--;renderCC()}return}
  if(d.ccDn){if(CC.base[d.ccDn]>3){CC.base[d.ccDn]--;CC.pool++;renderCC()}return}
  if(d.ccSku){const k=d.ccSku;if(CC.skp>0&&(CC.sk[k]||0)<4){CC.sk[k]=(CC.sk[k]||0)+1;CC.skp--;renderCC()}return}
  if(d.ccSkd){const k=d.ccSkd,min=CLASSES[CC.cls].sk.includes(k)?2:0;if((CC.sk[k]||0)>min){CC.sk[k]--;CC.skp++;renderCC()}return}
  if(d.ccLook){const k=d.ccLook,n={hair:5,hairc:3,head:4,coat:3,cloak:2,skin:4,scar:2}[k];CC.look[k]=((CC.look[k]||0)+(+d.d)+n)%n;CC.look.v=ri(1e6);renderCC();return}
  if(d.ccAct){const a=d.ccAct;if(a==='next')ccNext();if(a==='back'){if(CC.step===0){$('cc').hidden=true;showTitle()}else{CC.step--;renderCC()}}
    if(a==='roll'){ccRoll();renderCC()}if(a==='store'){CC.stored=Object.assign({},CC.base);renderCC()}if(a==='recall'&&CC.stored){CC.base=Object.assign({},CC.stored);CC.pool=0;renderCC()}
    if(a==='face'){CC.look.seed=ri(99999);renderCC()}return}
  const act=d.act;if(!act)return;sfx('click');
  switch(act){
    case 'new':$('title').hidden=true;newCC();renderCC();break;
    case 'cont':loadSlot($('tcont').dataset.slot);break;
    case 'load':openMenu();break;
    case 'inv':invSel=null;openInv();break;case 'char':openChar();break;case 'jour':openJournal();break;case 'map':openMap();break;case 'menu':openMenu();break;
    case 'close':closePanel();break;
    case 'equip':equip(invSel);break;case 'use':useItem(invSel);openInv();break;
    case 'drop':{const x=S.inv[invSel];if(x.q>1)x.q--;else S.inv.splice(invSel,1);invSel=null;openInv();break}
    case 'endturn':if(S.combat&&S.combat.turn==='player'){PL.path=[];endPlayerTurn()}break;
    case 'citems':openCItems();break;
    case 'rest':doRest();break;
    case 'snd':OPT.sound=!OPT.sound;saveOpt();if(OPT.sound)audioInit();if(AU.drone)AU.drone.g.gain.value=OPT.sound?0.05:0;if(AU.wind&&!OPT.sound)AU.wind.g.gain.value=0;openMenu();break;
    case 'dith':OPT.dither=!OPT.dither;saveOpt();openMenu();break;
    case 'zoom':OPT.zoom=OPT.zoom===1?1.25:OPT.zoom===1.25?0.8:1;saveOpt();resize();openMenu();break;
    case 'fs':goFS();break;
    case 'export':exportCode();break;case 'import':importCode();break;
    case 'copycode':{const ta=$('codeta');ta.select();(navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).then(()=>toast('Copied.')).catch(()=>{try{document.execCommand('copy');toast('Copied.')}catch(e){toast('Select the text and copy it by hand.')}});break}
    case 'doimport':try{loadData(decodeURIComponent(escape(atob($('codeta').value.trim()))))}catch(e){toast('That code could not be read.')}break;
    case 'hes':closePanel();openDlg('hesper',{n:'Hesper Vaunt',id:'hesper',spr:'hesper'});break;
    case 'quit':autosave();toTitle();break;
  }});
function openCItems(){const list=S.inv.map((x,k)=>{const it=ITEMS[x.id];if(it.slot!=='use')return '';return `<button class="item" data-ciu="${k}"><span>${esc(it.n)}${x.q>1?' ×'+x.q:''}</span><small>${esc(itemStats(it).replace(/<[^>]+>/g,''))}</small></button>`}).join('');
  panel('Use an item',`<div class="inv">${list||'<p class="dim">Nothing usable.</p>'}</div>`)}
function goFS(){const el=document.documentElement;const f=el.requestFullscreen||el.webkitRequestFullscreen;if(f){try{const p=f.call(el);if(p&&p.catch)p.catch(()=>toast('Fullscreen is not allowed here. On iPhone, use Share → Add to Home Screen.'))}catch(e){toast('Fullscreen is not allowed here.')}}else toast('On iPhone, use Share → Add to Home Screen for fullscreen.')}
document.addEventListener('keydown',e=>{if(MODE==='dlg'&&/^[1-9]$/.test(e.key))pickOpt(+e.key-1);if(e.key==='Escape'&&MODE==='panel')closePanel();if(MODE==='pages'&&(e.key===' '||e.key==='Enter'))$('pages').click()});
addEventListener('pagehide',()=>{try{if(S&&S.started&&MODE!=='pages')autosave()}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)try{if(S&&S.started)autosave()}catch(e){}});

resize();showTitle();requestAnimationFrame(frame);

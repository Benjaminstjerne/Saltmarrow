// ===== ENGINE: rendering, lighting, movement, combat, dialogue, UI, saves =====
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S=null, M=null, PL=null, MODE='title';
const cv=$('game'), cx=cv.getContext('2d',{willReadFrequently:true});
const ov=$('ov'), ox=ov.getContext('2d');
const VC=mkC(1,1),vx=VC.getContext('2d'),GC=mkC(1,1),gx=GC.getContext('2d');
// The visibility mask (VC) decides where light may fall. Each thing marks exactly its own silhouette in it, lit when
// it stands in view and dark when not, so nothing out of view can black out what stands in front of it.
// (In view, a box is enough: it only lets light fall where the thing already stands.)
const SIL=mkC(160,320),sg=SIL.getContext('2d');
// the screen box of everything marked as in view so far this frame: out of it, there is nothing to darken
const VB=[1e9,1e9,-1e9,-1e9],vbAdd=(x,y,w,h)=>{if(x<VB[0])VB[0]=x;if(y<VB[1])VB[1]=y;if(x+w>VB[2])VB[2]=x+w;if(y+h>VB[3])VB[3]=y+h};
function visMark(v,x,y,w,h,draw){if(v){vx.globalCompositeOperation='source-over';vx.fillStyle='#fff';vx.fillRect(x,y,w,h);vbAdd(x,y,w,h);return}
  if(x>VB[2]||y>VB[3]||x+w<VB[0]||y+h<VB[1])return;x=Math.floor(x);y=Math.floor(y);w=Math.min(w,SIL.width);h=Math.min(h,SIL.height);
  sg.setTransform(1,0,0,1,0,0);sg.globalAlpha=1;sg.globalCompositeOperation='source-over';sg.clearRect(0,0,w,h);sg.translate(-x,-y);draw(sg);
  sg.setTransform(1,0,0,1,0,0);sg.globalAlpha=1;sg.globalCompositeOperation='source-over';
  vx.globalCompositeOperation=v?'source-over':'destination-out';vx.drawImage(SIL,0,0,w,h,x,y,w,h)}
function visImg(v,img,sx,sy,flip){if(v)vbAdd(sx-img.width/2,sy,img.width,img.height);vx.globalCompositeOperation=v?'source-over':'destination-out';vx.save();vx.translate(sx,0);if(flip)vx.scale(-1,1);vx.drawImage(img,-Math.floor(img.width/2),sy);vx.restore()}
let W=200,H=200,PS=2,DPR=1;
const cam={x:0,y:0};
let T=0, wind=0.6, gust=0, gustT=0, dirtyConds=false;

const R=Math.random, ri=n=>Math.floor(R()*n);
const roll=(n,d)=>{let s=0;for(let i=0;i<n;i++)s+=1+ri(d);return s};
const DF=()=>DIFF[(S&&S.diff)||'normal'];
const cheb=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));

// ---------- state helpers (used by dialogue) ----------
const PC=()=>S.pc;
const fl=k=>S&&S.f[k]; const sf=(k,v=1)=>{S.f[k]=v;dirtyConds=true};
const qs=id=>S?(S.q[id]||0):0;
function sq(id,n){const old=S.q[id]||0;if(n<=old)return;S.q[id]=n;const qd=QUESTS[id];dirtyConds=true;
  if(n>=100)toast((n>100?'Quest resolved: ':'Quest complete: ')+qd.n);else if(old===0)toast('New quest: '+qd.n);else toast('Journal updated: '+qd.n);sfx('quest');
  if(id==='main'&&n>=60&&!fl('act4')){sf('act4');sf('vesk_home')}
  if(!S.track||qs(S.track)>=100)S.track=id==='main'||n<100?id:'main';updateTrack()}
const has=i=>S.inv.some(x=>x.id===i)||Object.values(S.eq).includes(i);
function give(i,q=1){const it=ITEMS[i];if(!it)return;const ex=S.inv.find(x=>x.id===i);if(ex&&it.slot==='use')ex.q+=q;else S.inv.push({id:i,q});toast('Received: '+it.n);sfx(it.slot==='key'?'quest':'chest')}
function take(i){const k=S.inv.findIndex(x=>x.id===i);if(k<0){for(const s in S.eq)if(S.eq[s]===i)S.eq[s]=null;return}if(S.inv[k].q>1)S.inv[k].q--;else S.inv.splice(k,1)}
function lore(k){if(!S.lore.includes(k)&&LORE[k]){S.lore.push(k);toast('Codex: '+LORE[k].n);sfx('page')}}
function chits(n){S.chits=Math.max(0,S.chits+n);if(n){toast((n>0?'+':'')+n+' chits');sfx('coin')}}
function rep(f,n){S.rep[f]=(S.rep[f]||0)+n;const N={ledger:'The Ledger',choir:'The Hollow Choir',unwritten:'The Unwritten'}[f];toast(N+(n>0?' will remember that kindly.':' will remember that.'))}
function learn(id){if(!ABIL[id])return;if(!S.pc.ab[id]){S.pc.ab[id]=1;toast('New ability: '+ABIL[id].n);sfx('level')}}
function hurtPC(n){S.pc.hp=Math.max(1,S.pc.hp-n);float(PL,'-'+n,1);hud()}
function addEnt(n){const m=S.pc.marks.includes('storm')?0.5:1;S.ent=Math.min(100,S.ent+Math.round(n*m));hud()}
function hideEnt(id,map){if(!map||map===M.id){const e=M.ents.find(e=>e.id===id);if(e){e.gone=1;es(e).gone=1;e.hidden=1}}else{const ms=S.maps[map]||(S.maps[map]={e:{},seen:''});(ms.e[id]||(ms.e[id]={})).gone=1}}
function xp(n){n=Math.round(n*DF().xp);S.pc.xp+=n;float(PL,'+'+n+' XP',2);checkLevel();hud()}
const act=()=>fl('act4')?4:qs('main')>=45?3:qs('main')>=35?2:1;

// ---------- derived stats ----------
function eqItems(){return Object.values(S.eq).filter(Boolean).map(i=>ITEMS[i]).filter(Boolean)}
function stat(k){const p=S.pc;let v=p.base[k]+(p.tmp[k]||0);for(const it of eqItems())if(it.m&&it.m[k])v+=it.m[k];if(k==='int'&&p.marks.includes('page'))v++;return Math.max(1,v)}
function skillTotal(sk){const p=S.pc;let v=(p.sk[sk]||0)+mod(stat(SKILLS[sk].a))+(CREEDS[p.creed].sk[sk]||0)+(p.bonusSk[sk]||0)+((BACKGROUNDS[p.bg]||{sk:{}}).sk[sk]||0);
  for(const it of eqItems()){if(it.m&&it.m.sk&&it.m.sk[sk])v+=it.m.sk[sk];if(it.m&&it.m.luck)v+=it.m.luck}
  const mk=p.marks;if(sk==='perception'&&mk.includes('sight'))v+=2;if(sk==='persuade'&&mk.includes('tongue'))v+=2;if(sk==='lore'&&mk.includes('page'))v+=2;if(sk==='intimidate'&&mk.includes('dread'))v+=2;if(mk.includes('luck'))v+=1;return v}
function maxHP(){const p=S.pc;return Math.max(4,p.hpBase+mod(stat('con'))*p.lvl+(p.marks.includes('iron')?10:0))}
function maxWill(){const p=S.pc,c=CLASSES[p.cls];let v=c.will+Math.max(0,mod(stat(c.prime==='str'||c.prime==='dex'?'wis':c.prime)))+(p.lvl-1)*2+(p.marks.includes('well')?5:0);for(const it of eqItems())if(it.m&&it.m.will)v+=it.m.will;return v}
function stMod(u,k){let v=0;const s=u.st||{};
  if(k==='ac'){if(s.ward)v+=3;if(s.luck)v+=2;if(s.rally)v+=2;if(s.named)v-=3;if(s.root)v-=2;if(s.oath)v+=6}
  if(k==='atk'){if(s.luck)v+=4;if(s.rally)v+=3;if(s.named)v-=2;if(s.blind)v-=4;if(s.truth)v+=2}return v}
function pcAC(){let v=10+mod(stat('dex'))+(RACES[S.pc.race].ac||0)+(S.pc.marks.includes('skin')?1:0);for(const it of eqItems()){v+=it.ac||0;if(it.m&&it.m.ac)v+=it.m.ac}return v+stMod(PL||{},'ac')}
function weapon(){return ITEMS[S.eq.weapon]||{n:'Fists',dmg:[1,3],st:'str'}}
function pcAtk(){const w=weapon();let v=CLASSES[S.pc.cls].atk+Math.floor(S.pc.lvl/2)+mod(stat(w.st))+(S.pc.marks.includes('patience')?1:0);for(const it of eqItems())if(it.m&&it.m.atk)v+=it.m.atk;return v+stMod(PL||{},'atk')}
function pcDmg(crit){const w=weapon();let d=roll(w.dmg[0]*(crit?2:1),w.dmg[1])+mod(stat(w.st))+(S.pc.race==='cinderling'?1:0)+Math.floor(S.pc.lvl/4);for(const it of eqItems())if(it.m&&it.m.dmg)d+=it.m.dmg;if(PL&&PL.st.truth)d+=(PL.sv.truth||1);return Math.max(1,d)}
function lightR(){let r=M.def.light+(fl('hesper')?1.4:0)+(S.pc.marks.includes('sight')?0.8:0);for(const it of eqItems())if(it.m&&it.m.light)r+=it.m.light;return r}

// ---------- map building ----------
function es(e){const m=S.maps[M.id]||(S.maps[M.id]={e:{},seen:''});return m.e[e.id]||(m.e[e.id]={})}
function rleEnc(a){const o=[];let c=0,n=0;for(let i=0;i<a.length;i++){if(a[i]===c)n++;else{o.push(n);c=a[i];n=1}}o.push(n);return o.join(',')}
function rleDec(s,len){const a=new Uint8Array(len);if(!s)return a;if(/^[01]+$/.test(s)){for(let i=0;i<s.length&&i<len;i++)a[i]=s.charCodeAt(i)===49?1:0;return a}let i=0,c=0;for(const n of s.split(',').map(Number)){a.fill(c,i,Math.min(len,i+n));i+=n;c=1-c}return a}
const FOLKN={dock:['Docker','Fishwife','Net-mender','Gull-catcher','Barge hand','Eel-gutter'],market:['Hawker','Shopper','Tinker','Candle-seller','Knife-grinder','Pie-seller'],ledger:['Clerk','Junior Clerk','Auditor','Copyist'],
  lantern:['Lamplighter','Poet','Night-walker','Moth-catcher'],choir:['Choir Faithful','Pilgrim','Novice'],south:['Tenant','Washerwoman','Salt-sick Man','Ragpicker'],unwritten:['Pamphleteer','Typesetter','Unwritten Weaver'],
  forgotten:['Someone','A Villager','A Half-remembered Man','A Woman Without a Name'],drowned:['Drowned Singer']};
function buildMap(id){
  const def=MAPS[id],h=def.rows.length,w=def.rows[0].length;
  const ms=S?(S.maps[id]||(S.maps[id]={e:{},seen:''})):null;
  const m={id,def,w,h,t:new Array(w*h),ents:[],seen:rleDec(ms&&ms.seen,w*h),vis:new Uint8Array(w*h),lights:[]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const ch=def.rows[y][x];const tile={ch,var:(hash(x,y,7)*4)|0};
    if(TILE[ch])Object.assign(tile,TILE[ch]);else{tile.void=1;tile.block=1}
    if(def.wallmix&&tile.w&&def.wallmix[tile.w]){const mx=def.wallmix[tile.w],hh=hash(x,y,19);for(let i=0;i<mx.length;i+=2)if(hh<mx[i+1]){tile.w=mx[i];break}}
    let pr=def.props[x+','+y];if(pr){if(pr.includes(':')){const q=pr.split(':');pr=q[0];tile.pv=+q[1]}tile.prop=pr;if(!ART.propPass[pr])tile.block=1;const L=LIGHTPROP[pr];if(L)m.lights.push({x,y,r:L[0],i:L[1]})}
    if(tile.light)m.lights.push({x,y,r:1.8,i:0.5,win:1});
    tile.opaque=!!tile.w;m.t[y*w+x]=tile}
  ART.growth(m,def);m.big=bigParts(def,m);
  for(const d of def.ents.concat(REACT.ENTS[id]||[])){
    if(d.kind==='start'){m.start={x:d.x,y:d.y};continue}
    const e=Object.assign({},d,{def:d,id:d.id||(id+'_'+d.x+'_'+d.y),rx:d.x,ry:d.y,ph:hash(d.x,d.y,3)*7,st:{},sv:{},face:d.face||1,hx:d.x,hy:d.y});
    if(e.kind==='foe')setupFoe(e,d.foe);
    if(e.folk){e.spec=ART.folkSpec(d.seed,d.fk);const nm=FOLKN[d.fk]||['Stranger'];e.n=nm[d.seed%nm.length]}
    if(e.kind==='portal'&&!e.light)e.light=1.4;
    m.ents.push(e)}
  if(ms)for(const e of m.ents){const s=ms.e[e.id];if(!s)continue;if(s.dead)e.dead=1;if(s.gone)e.gone=1;if(s.opened)e.opened=1;if(s.hostile)makeHostile(e,true,m);if(s.hp!=null&&e.kind==='foe')e.hp=Math.min(e.maxhp,s.hp)}
  for(const e of m.ents)if(e.light&&!(e.id==='hesperlamp'&&fl('hesper')))m.lights.push({e,r:e.light,i:1});// Hesper's lamp goes dark once he is out
  return m;
}
function setupFoe(e,foeId){const f=FOES[foeId],D=DF();Object.assign(e,{kind:'foe',foe:foeId,fd:f,name:f.n,maxhp:Math.round(f.hp*D.hp),undead:f.undead,truename:f.truename,cd:0});e.hp=e.maxhp}
function refreshConds(){if(!M)return;dirtyConds=false;for(const e of M.ents){let h=!!e.gone;if(!h&&e.def.when){try{h=!e.def.when()}catch(err){h=false}}
    if(!h&&e.folk){const away=WORLD.folkAway(e);if(e._away==null||!(PL&&isVis(e.x,e.y)&&cheb(e,PL)<9))e._away=away;h=e._away}e.hidden=h}_reachCache=null}
const T_=(x,y)=>(x<0||y<0||x>=M.w||y>=M.h)?null:M.t[y*M.w+x];
const entAt=(x,y)=>M.ents.find(e=>!e.dead&&!e.hidden&&e.x===x&&e.y===y);
function blocked(x,y,ign){const t=T_(x,y);if(!t||t.block)return true;if(PL&&PL.x===x&&PL.y===y&&ign!==PL)return true;const e=entAt(x,y);return !!(e&&e!==ign&&e.kind!=='item')}
function makeHostile(e,silent,m){m=m||M;const fid=e.def.foe||e.foe;if(!fid)return;
  const grp=e.def.group?m.ents.filter(o=>o.def.group===e.def.group&&!o.dead&&!o.hidden):[e];
  for(const o of grp){if(o.kind==='foe')continue;const hp=o.hp;setupFoe(o,o.def.foe);if(hp&&hp<o.maxhp)o.hp=hp;o.awake=silent?0:1;if(!silent&&m===M)es(o).hostile=1}}

// ---------- FOV ----------
function los(x0,y0,x1,y1){let dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx-dy,x=x0,y=y0;
  while(!(x===x1&&y===y1)){const e2=2*err;if(e2>-dy){err-=dy;x+=sx}if(e2<dx){err+=dx;y+=sy}if(x===x1&&y===y1)break;const t=T_(x,y);if(!t||t.opaque)return false}return true}
function computeFOV(){const R2=13;M.vis.fill(0);const px=PL.x,py=PL.y;
  for(let y=py-R2;y<=py+R2;y++)for(let x=px-R2;x<=px+R2;x++){if(x<0||y<0||x>=M.w||y>=M.h)continue;if((x-px)**2+(y-py)**2>R2*R2)continue;
    if(los(px,py,x,y)){M.vis[y*M.w+x]=1;M.seen[y*M.w+x]=1}}}
const isVis=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h&&M.vis[y*M.w+x];
const isSeen=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h&&M.seen[y*M.w+x];

// ---------- particles & fx ----------
let parts=[];const FX=[];
function spawnParts(){parts=[];for(let i=0;i<120;i++)parts.push(newPart())}
function newPart(){const k=M?M.def.parts:'ash';return {x:cam.x+(R()-0.5)*W*1.4,y:cam.y+(R()-0.5)*H*1.4,z:R()*30,v:0.5+R(),k,s:R()}}
function stepParts(dt){for(const p of parts){
  if(p.k==='bubbles'){p.y-=dt*(10+p.v*10);p.x+=Math.sin(T*2+p.s*9)*dt*6+wind*dt*4}
  else if(p.k==='paper'){p.x+=wind*dt*(22+p.v*20);p.y+=Math.sin(T*1.5+p.s*7)*dt*8+dt*3}
  else if(p.k==='dust'){p.x+=Math.sin(T*0.3+p.s*5)*dt*3+wind*dt*2;p.y+=Math.cos(T*0.4+p.s*3)*dt*2}
  else{p.x+=wind*dt*(26+p.v*26);p.y+=dt*(6+p.v*5)+Math.sin(T*3+p.s*8)*dt*5}
  if(Math.abs(p.x-cam.x)>W*0.75||Math.abs(p.y-cam.y)>H*0.75){Object.assign(p,newPart());if(p.k!=='bubbles'&&p.k!=='dust')p.x=cam.x-W*0.7*Math.sign(wind||1)+R()*W*0.2;if(p.k==='bubbles')p.y=cam.y+H*0.7}}
  for(let i=FX.length-1;i>=0;i--){FX[i].t+=dt;if(FX[i].t>FX[i].life)FX.splice(i,1)}}
const wc=(u)=>{const [x,y]=wpos(u.rx,u.ry);return [x,y+8]};
function fx(k,a,b){FX.push({k,a:a?wc(a):null,b:b?wc(b):null,t:0,life:{bolt:0.35,ring:0.6,burst:0.7,spark:0.9,slash:0.25}[k]||0.5,seed:ri(999)})}
function drawFX(ox0,oy0){for(const f of FX){const p=f.t/f.life;
  if(f.k==='bolt'&&f.a&&f.b){cx.strokeStyle=`rgba(255,255,255,${1-p})`;cx.lineWidth=1;cx.beginPath();const [x0,y0]=f.a,[x1,y1]=f.b;cx.moveTo(x0+ox0,y0+oy0-14);
    for(let i=1;i<=6;i++){const k=i/6;cx.lineTo(x0+(x1-x0)*k+ox0+(i<6?(hash(i,f.seed,1)-0.5)*8:0),y0+(y1-y0)*k+oy0-14+(i<6?(hash(i,f.seed,2)-0.5)*8:0))}cx.stroke()}
  if(f.k==='ring'&&f.b){cx.strokeStyle=`rgba(255,255,255,${1-p})`;cx.beginPath();cx.ellipse(f.b[0]+ox0,f.b[1]+oy0-2,4+p*18,2+p*9,0,0,7);cx.stroke()}
  if(f.k==='burst'){const c=f.b||f.a;for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=p*28;cx.fillStyle=`rgba(255,255,255,${1-p})`;cx.fillRect(Math.round(c[0]+ox0+Math.cos(a)*r),Math.round(c[1]+oy0-10+Math.sin(a)*r*0.5),1,1)}}
  if(f.k==='spark'){const c=f.a;for(let i=0;i<8;i++){cx.fillStyle=`rgba(255,255,255,${1-p})`;cx.fillRect(Math.round(c[0]+ox0+(hash(i,f.seed,3)-0.5)*16),Math.round(c[1]+oy0-6-p*24-hash(i,f.seed,4)*14),1,1)}}
  if(f.k==='slash'&&f.b){cx.strokeStyle=`rgba(255,255,255,${1-p})`;cx.beginPath();cx.arc(f.b[0]+ox0,f.b[1]+oy0-14,8,-1.2+p*1.5,-0.2+p*1.5);cx.stroke()}}}

// ---------- rendering ----------
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,3);const w=innerWidth,h=innerHeight;
  PS=Math.max(1.3,Math.min(w,h)/215*OPT.zoom);W=Math.ceil(w/PS);H=Math.ceil(h/PS);
  for(const c of [cv,VC,GC]){c.width=W;c.height=H}
  cx.imageSmoothingEnabled=false;
  ov.width=Math.round(w*DPR);ov.height=Math.round(h*DPR);
}
addEventListener('resize',resize);
// throw away every cached sprite and rebuild on demand (after the tab was backgrounded, the GPU context was lost, or the cache got too big)
function flushArt(keepSize){try{ART.clearCache()}catch(e){}WHITE=new WeakMap();if(RIBC){RIBC.bg.width=0;RIBC=null}GULLET=null;if(!keepSize)resize()}
cv.addEventListener('contextlost',e=>{e.preventDefault()});cv.addEventListener('contextrestored',flushArt);
const wpos=(x,y)=>[(x-y)*16,(x+y)*8];
let WHITE=new WeakMap();
function whiteOf(img){let c=WHITE.get(img);if(c)return c;c=mkC(img.width,img.height);const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);WHITE.set(img,c);return c}

function render(){
  const ox0=Math.round(W/2-cam.x),oy0=Math.round(H/2-cam.y);
  // reset all context state: a single bad frame must never leave a stray transform/alpha behind
  for(const g of [cx,vx,gx]){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.lineCap='butt'}
  cx.clearRect(0,0,W,H);vx.clearRect(0,0,W,H);VB[0]=VB[1]=1e9;VB[2]=VB[3]=-1e9;
  if(!M)return;
  const title=MODE==='title';
  const vis=(x,y)=>title||isVis(x,y), seen=(x,y)=>title||isSeen(x,y);
  const span=Math.ceil(Math.max(W,H)/16)+6, cxT=Math.round((cam.y/8+cam.x/16)/2), cyT=Math.round((cam.y/8-cam.x/16)/2);
  const x0=Math.max(0,cxT-span),x1=Math.min(M.w-1,cxT+span),y0=Math.max(0,cyT-span),y1=Math.min(M.h-1,cyT+span);
  const wframe=Math.floor(T*2.5)%4;
  cx.fillStyle='#000';
  const CLF=[];
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=M.t[y*M.w+x];if(t.void)continue;
    const [wx,wy]=wpos(x,y),sx=wx+ox0-16,sy=wy+oy0;if(sx<-34||sy<-20||sx>W+2||sy>H+2)continue;
    // unexplored ground stays pitch dark (the sky must not show through it)
    if(!seen(x,y)){const h=t.w?WH:0;cx.fillStyle='#000';cx.beginPath();cx.moveTo(sx+16,sy-h-1);cx.lineTo(sx+33,sy+8-h);cx.lineTo(sx+33,sy+8);cx.lineTo(sx+16,sy+17);cx.lineTo(sx-1,sy+8);cx.lineTo(sx-1,sy+8-h);cx.closePath();cx.fill();continue}
    if(t.f){const an=t.f==='water'||t.f==='shallow'||t.f==='ink';cx.drawImage(ART.floor(t.f,t.var,an?(wframe+t.var)%4:0),sx,sy);
      if((t.f==='ash'||t.f==='grass'||t.f==='marsh')&&t.var<2){cx.fillStyle=gr(t.f==='grass'?120:96);for(let k=0;k<3;k++){const bx=sx+10+k*5+t.var*2,by=sy+6+((k*5+t.var)%5),sw=Math.round(Math.sin(T*2.4+x+k)*wind*1.3+wind);cx.fillRect(bx+sw,by-3,1,2);cx.fillRect(bx,by-1,1,2)}}}
    if(t.f==='shallow'&&M.def.foam){const a=T_(x,y-1),b=T_(x-1,y),sandy=q=>q&&(q.f==='sand'||q.f==='wetsand'),A=sandy(a),Bb=sandy(b);
      if(A||Bb){const ph=Math.sin(T*1.3+x*0.7+y*0.3);cx.fillStyle=gr(232);for(let k=0;k<8;k++){const u=(k+0.5)/8,off=2+ph*2+((k+x)%3);
        if(A)cx.fillRect(Math.round(sx+16+u*16-off*0.9),Math.round(sy+u*8+off*0.45),2,1);if(Bb)cx.fillRect(Math.round(sx+u*16+off*0.9),Math.round(sy+8-u*8+off*0.45),2,1)}}}
    const v=vis(x,y);
    if(M.def.cliffs){const nb=T_(x,y+1),nr=T_(x+1,y),cl=!nb||nb.void,cr=!nr||nr.void;const wet=t.f==='water'||t.f==='shallow';if(cl||cr)EDGE.draw(cx,t,x,y,sx,sy,cl,cr,T);
      if(v&&(cl||cr)){vx.globalCompositeOperation='source-over';vx.fillStyle='#fff';if(cl)vx.fillRect(sx,sy+8,16,118);if(cr)vx.fillRect(sx+16,sy+8,16,118);vbAdd(sx,sy+8,32,118);CLF.push([x,y,sx,sy,cl,cr])}}
if(v)vbAdd(sx,sy,32,16);vx.globalCompositeOperation=v?'source-over':'destination-out';vx.fillStyle='#fff';vx.beginPath();vx.moveTo(sx+16,sy);vx.lineTo(sx+32,sy+8);vx.lineTo(sx+16,sy+16);vx.lineTo(sx,sy+8);vx.fill()}
  // exits
  if(!title)for(const e of M.ents){if(e.kind!=='portal'||e.hidden||!isSeen(e.x,e.y))continue;const [wx,wy]=wpos(e.x,e.y),sx=wx+ox0,sy=wy+oy0;const a=0.25+0.2*Math.sin(T*3);
    cx.strokeStyle=`rgba(255,255,255,${a})`;cx.beginPath();cx.moveTo(sx,sy-1);cx.lineTo(sx+18,sy+8);cx.lineTo(sx,sy+17);cx.lineTo(sx-18,sy+8);cx.closePath();cx.stroke()}
  const D=[];const px=PL?PL.x:-99,py=PL?PL.y:-99;
  const off=(x,y)=>{const [wx,wy]=wpos(x,y),sx=wx+ox0,sy=wy+oy0;return sx<-44||sx>W+44||sy<-24||sy>H+84};
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=M.t[y*M.w+x];if(t.void||!seen(x,y)||(!t.w&&!t.prop)||off(x,y))continue;
    if(t.w){const cut=!title&&x>=px&&y>=py&&(x-px)+(y-py)<=3&&(x-px)+(y-py)>0;D.push({d:x+y,k:0,f:()=>drawWall(t,x,y,ox0,oy0,cut,vis(x,y))})}
    else if(t.prop)D.push({d:x+y+0.4,k:1,f:()=>drawProp(t,x,y,ox0,oy0,vis(x,y))})}
  for(const e of M.ents){if(e.dead||e.hidden||off(e.rx,e.ry))continue;if(!title&&!vis(e.x,e.y)&&!(e.kind!=='foe'&&e.kind!=='npc'&&seen(e.x,e.y)))continue;
    D.push({d:e.rx+e.ry+0.5,k:2,f:()=>drawEnt(e,ox0,oy0,vis(e.x,e.y))})}
  if(PL&&!title)D.push({d:PL.rx+PL.ry+0.5,k:3,f:()=>drawPlayer(ox0,oy0)});
  // big set pieces, cut into 16px strips that each sort against the world
  if(M.big&&M.big.length){const [pwx,pwy]=PL?wpos(PL.rx,PL.ry):[0,0],psx=pwx+ox0,psy=pwy+oy0+8,pd=PL?PL.rx+PL.ry+0.5:-1;
    for(const B of M.big){let sn=title,vv=title;if(!title)for(const [x,y] of B.blk){if(isSeen(x,y)){sn=true;if(isVis(x,y)){vv=true;break}}}if(!sn)continue;
      const c=bigGet(B.o,B.part,T),[wx,wy]=wpos(B.o.x,B.o.y),left=wx-c._ax,top=wy-c._ay,j0=left/16;
      if(left+ox0>W||left+ox0+c.width<0||top+oy0>H||top+oy0+c.height<0)continue;
      c._strips.forEach((st,s)=>{if(!st)return;const j=j0+s,dx=j*16+ox0;if(dx<-16||dx>W)return;const dy=top+oy0+st.y0,h=st.y1-st.y0;if(dy>H||dy+h<0)return;const d=bigDepth(B,j);
        D.push({d:d+0.45,k:1,f:()=>{const fade=PL&&!title&&pd<d&&psx>dx-12&&psx<dx+28&&psy>dy&&psy-46<dy+h;if(fade)cx.globalAlpha=0.45;cx.drawImage(c,s*16,st.y0,16,h,dx,dy,16,h);cx.globalAlpha=1;
          if(vv)vbAdd(dx,dy,16,h);vx.globalCompositeOperation=vv?'source-over':'destination-out';vx.drawImage(c,s*16,st.y0,16,h,dx,dy,16,h)}})})}}
  if(!title)WORLD.addLife(D,ox0,oy0);
  D.sort((a,b)=>a.d-b.d||a.k-b.k);
  if(!title)WORLD.shadows(ox0,oy0,x0,x1,y0,y1);
  if(PL&&!title)drawShadows(ox0,oy0);
  for(const d of D)d.f();
  for(const p of parts){const sx=Math.round(p.x+ox0),sy=Math.round(p.y+oy0-p.z);if(sx<0||sy<0||sx>=W||sy>=H)continue;
    if(p.k==='paper'){cx.fillStyle=gr(200);const f=Math.sin(T*8+p.s*20)>0;cx.fillRect(sx,sy,f?2:1,f?1:2)}
    else if(p.k==='bubbles'){cx.fillStyle=gr(150);cx.fillRect(sx,sy,1,1);if(p.s>0.7)cx.fillRect(sx+1,sy-1,1,1)}
    else{cx.fillStyle=gr(p.k==='dust'?160:120+p.s*80);cx.fillRect(sx,sy,1,1)}}
  if(M.def.bg==='fog'&&WORLD.blob){for(let i=0;i<9;i++){const img=WORLD.blob('mist',i%3),sc=1.3+hash(i,7,3)*1.6,w=img.width*sc,h=img.height*sc*(0.7+hash(i,8,3)*0.6),sp=3+hash(i,9,3)*7,fx_=((hash(i,5,3)*(W+w)+T*sp*(0.5+wind))%(W+w))-w,fy=hash(i,6,3)*(H+h)-h*0.6+Math.sin(T*0.05+i*2.3)*14;cx.globalAlpha=0.16+0.08*Math.sin(T*0.09+i*1.7);if(i%2){cx.save();cx.translate(fx_+w,fy);cx.scale(-1,1);cx.drawImage(img,0,0,w,h);cx.restore()}else cx.drawImage(img,fx_,fy,w,h)}cx.globalAlpha=1}
  if(!title)WORLD.drawWeather(ox0,oy0);
  if(tapMark&&tapMark.t>0){const [wx,wy]=wpos(tapMark.x,tapMark.y),sx=wx+ox0,sy=wy+oy0;cx.strokeStyle=gr(200*tapMark.t);cx.lineWidth=1;cx.beginPath();cx.moveTo(sx,sy+1);cx.lineTo(sx+14,sy+8);cx.lineTo(sx,sy+15);cx.lineTo(sx-14,sy+8);cx.closePath();cx.stroke()}
  if(S&&S.combat&&S.combat.turn==='player'&&MODE==='play')drawMoveRange(ox0,oy0);
  // ---- lighting ----
  const br=OPT.bright||1,amb=Math.min(255,M.def.amb*br*(title?1:WORLD.ambK()));
  gx.globalCompositeOperation='source-over';gx.fillStyle=gr(amb*0.5);gx.fillRect(0,0,W,H);gx.globalCompositeOperation='lighter';
  const flick=1+0.035*Math.sin(T*7.3)+0.025*Math.sin(T*13.1);
  const addLight=(sx,sy,r,inten)=>{if(sx<-r||sy<-r||sx>W+r||sy>H+r)return;gx.save();gx.translate(sx,sy);gx.scale(1,0.55);const g=gx.createRadialGradient(0,0,0,0,0,r);inten=Math.min(1.2,inten*br);
    g.addColorStop(0,`rgba(255,255,255,${inten})`);g.addColorStop(0.45,`rgba(235,235,235,${inten*0.85})`);g.addColorStop(0.78,`rgba(140,140,140,${inten*0.38})`);g.addColorStop(1,'rgba(0,0,0,0)');gx.fillStyle=g;gx.beginPath();gx.arc(0,0,r,0,7);gx.fill();gx.restore()};
  if(title)addLight(W/2,H/2+10,170,0.9);
  else if(PL){const [wx,wy]=wpos(PL.rx,PL.ry);addLight(wx+ox0,wy+oy0+8,lightR()*23*flick,1.1)}
  for(const L of M.lights){const lx_=L.e?L.e.rx:L.x,ly_=L.e?L.e.ry:L.y;if(L.e&&(L.e.dead||L.e.hidden))continue;
    if(!title&&!isSeen(lx_|0,ly_|0))continue;const [wx,wy]=wpos(lx_,ly_);const f=L.win?1:0.85+0.15*Math.sin(T*(5+lx_)+ly_);addLight(wx+ox0,wy+oy0+(L.dy!=null?L.dy:L.e?0:L.win?-8:-6),L.r*21,L.i*f*(title?1:WORLD.lightK(L)))}
  // cliff faces hang below the light pools: give each the light its lip receives
  if(CLF.length&&!title){const lr=lightR(),srcs=[[PL.rx,PL.ry,lr*0.95,1]];for(const L of M.lights){if(L.e)continue;srcs.push([L.x,L.y,L.r*1.1,L.i])}
    gx.globalCompositeOperation='lighter';for(const [x,y,sx,sy,cl,cr] of CLF){let k=0;for(const [lx_,ly_,r,i] of srcs){const d=Math.hypot(x-lx_,y-ly_);if(d<r)k+=(1-d/r)*i}
      if(k<=0.02)continue;k=Math.min(0.85,k*0.9*br);const gg=gx.createLinearGradient(0,sy+8,0,sy+100);gg.addColorStop(0,`rgba(255,255,255,${k})`);gg.addColorStop(1,'rgba(0,0,0,0)');gx.fillStyle=gg;
      if(cl)gx.fillRect(sx,sy+8,16,96);if(cr)gx.fillRect(sx+16,sy+4,16,96)}}
  gx.globalCompositeOperation='destination-in';gx.drawImage(VC,0,0);
  composeFrame(Math.min(255,amb*0.5|0),title?0:Math.min(0.55,WORLD.flash||0));
  // crisp overlays
  if(!title){
    for(const e of M.ents){if(e.kind!=='foe'||e.dead||e.hidden||!isVis(e.x,e.y)||!e.awake)continue;const [wx,wy]=wpos(e.rx,e.ry),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0)-(e.fd.boss?44:34);
      cx.fillStyle='#000';cx.fillRect(sx-8,sy,16,3);cx.fillStyle='#ddd';cx.fillRect(sx-7,sy+1,Math.max(1,Math.round(14*e.hp/e.maxhp)),1);
      if(S.combat&&S.combat.target===e){cx.fillStyle='#fff';cx.fillRect(sx-1,sy-4,2,2)}}
    CB.overlay(ox0,oy0);
    drawFX(ox0,oy0);
    const g=OPT.guide!==false?goalEnt():null;if(g&&!g.hidden&&!g.dead){const [wx,wy]=wpos(g.rx,g.ry),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0)-40+Math.round(Math.sin(T*4)*2);
      if(sx>0&&sy>0&&sx<W&&sy<H){cx.fillStyle='#000';cx.fillRect(sx-3,sy-1,7,5);cx.fillStyle='#fff';cx.fillRect(sx-2,sy,5,1);cx.fillRect(sx-1,sy+1,3,1);cx.fillRect(sx,sy+2,1,1)}}
    if(PL&&fl('hesper')){const hx=Math.round(hes.x+ox0),hy=Math.round(hes.y+oy0);ART.moth(cx,hx,hy,T,235)}}
  drawOverlay(ox0,oy0);
}
// ---------- the Rib Quarter sky: the inside of a dead god's ribcage ----------
let RIBC=null;
function ribSprite(sc,bright,seed){
  const Wd=Math.max(8,Math.round(150*sc)),Hd=Math.max(8,Math.round(340*sc)),c=mkC(Wd,Hd),g=c.getContext('2d'),id=g.createImageData(Wd,Hd),d=id.data;
  const P0=[0.08*Wd,Hd+4],P1=[0.0*Wd,0.22*Hd],P2=[0.97*Wd,0.03*Hd];
  const Lx=-0.55,Ly=-0.55,Lz=0.63;
  for(let i=0;i<=1600;i++){const t=i/1600,mt=1-t;
    const x=mt*mt*P0[0]+2*mt*t*P1[0]+t*t*P2[0],y=mt*mt*P0[1]+2*mt*t*P1[1]+t*t*P2[1];
    const dx=2*mt*(P1[0]-P0[0])+2*t*(P2[0]-P1[0]),dy=2*mt*(P1[1]-P0[1])+2*t*(P2[1]-P1[1]),L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
    const knob=t>0.9?Math.sin((t-0.9)/0.1*Math.PI)*10:0,w=(46-24*t+knob)*sc,crack=hash(Math.floor(t*70),3,seed)>0.86;
    for(let s=-w/2;s<=w/2;s+=0.4){const px=Math.round(x+nx*s),py=Math.round(y+ny*s);if(px<0||py<0||px>=Wd||py>=Hd)continue;
      const u=s/(w/2),vz=Math.sqrt(Math.max(0,1-u*u));
      let sh=Math.max(0,nx*u*Lx+ny*u*Ly+vz*Lz);sh=0.16+0.84*sh*sh;
      let v=bright*(34+170*sh)+(hash(px,py,seed)-0.5)*16;
      if(Math.abs(u)>0.9)v*=0.35;
      if(crack&&Math.abs(u)<0.55&&Math.abs(((t*70)%1)-0.5)<0.03)v*=0.45;
      if(hash(px>>1,py>>1,seed+7)>0.975)v*=0.55;// pits
      if(hash(Math.floor(t*40),Math.floor(u*3),seed+2)>0.93&&u<0)v+=bright*30;// salt crust
      const fog=Math.min(1,Math.max(0,(py/Hd-0.6)/0.4));v*=1-fog*0.5;
      const k=(py*Wd+px)*4;d[k]=d[k+1]=d[k+2]=Math.max(0,Math.min(255,v));d[k+3]=255}}
  g.putImageData(id,0,0);return c}
function spineSprite(sc,bright){const Wd=Math.round(60*sc),Hd=Math.round(44*sc),c=mkC(Wd,Hd),g=c.getContext('2d');
  // one vertebra of the god's backbone, seen from below; tiled edge to edge into one continuous column
  const cy=Hd*0.4,hh=Hd*0.2;
  const gv=(a,b)=>{const q=g.createLinearGradient(0,a,0,b);q.addColorStop(0,gr(bright*150));q.addColorStop(0.35,gr(bright*110));q.addColorStop(1,gr(bright*24));return q};
  // the body: a spool, flared at both ends where it meets its neighbours, pinched at the waist
  const body=(grow)=>{g.beginPath();g.moveTo(0,cy-hh-grow);g.quadraticCurveTo(Wd*0.5,cy-hh*0.72-grow,Wd,cy-hh-grow);g.lineTo(Wd,cy+hh+grow);g.quadraticCurveTo(Wd*0.5,cy+hh*0.74+grow,0,cy+hh+grow);g.closePath()};
  // spinous process hanging toward the viewer, and the stubs of the transverse processes
  g.fillStyle=gv(cy,Hd);g.beginPath();g.moveTo(Wd*0.36,cy+hh*0.6);g.quadraticCurveTo(Wd*0.5,cy+hh*0.9,Wd*0.66,cy+hh*0.6);g.lineTo(Wd*0.58,Hd*0.97);g.lineTo(Wd*0.5,Hd);g.closePath();g.fill();
  g.fillStyle=gr(bright*14);g.fillRect(Wd*0.53,cy+hh,Math.max(1,sc*0.8),Hd*0.97-cy-hh);
  for(const s of [-1,1]){g.fillStyle=gv(cy-hh,cy+hh);g.beginPath();g.moveTo(Wd*0.5+s*Wd*0.2,cy-hh*0.4);g.lineTo(Wd*0.5+s*Wd*0.32,cy-hh*1.7);g.lineTo(Wd*0.5+s*Wd*0.38,cy-hh*1.6);g.lineTo(Wd*0.5+s*Wd*0.3,cy);g.closePath();g.fill()}
  g.fillStyle=gr(4);body(sc*1.2);g.fill();
  g.fillStyle=gv(cy-hh,cy+hh);body(0);g.fill();
  // the discs between bodies: a dark seam at each end, a pale lip either side of it
  g.fillStyle=gr(bright*10);g.fillRect(0,cy-hh,Math.max(1,sc),hh*2);
  g.fillStyle=gr(bright*170);g.fillRect(Math.max(1,sc),cy-hh,Math.max(1,sc*0.8),hh*1.1);g.fillRect(Wd-Math.max(1,sc)*1.8,cy-hh,Math.max(1,sc*0.8),hh*1.1);
  // pitting and old cracks, so no two read as the same shape
  for(let i=0;i<14;i++){const x=Wd*(0.12+hash(i,1,Wd)*0.76),y=cy-hh*0.8+hash(i,2,Wd)*hh*1.5;g.fillStyle=gr(bright*(hash(i,3,Wd)>0.5?40:180));g.fillRect(Math.round(x),Math.round(y),1,1)}
  return c}
function drawRibs(){const key=W+'x'+H;
  if(!RIBC||RIBC.key!==key){const sn=H/340,sf=H*0.72/340;
    RIBC={key,bg:mkC(W,H),near:[ribSprite(sn,0.82,3),ribSprite(sn,0.72,11)],far:[ribSprite(sf,0.4,5),ribSprite(sf,0.34,17)],spN:spineSprite(sn,0.8),spF:spineSprite(sf,0.4)}}
  const R_=RIBC,g=R_.bg.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#0c0c0c');sky.addColorStop(0.5,'#050505');sky.addColorStop(1,'#000');g.fillStyle=sky;g.fillRect(0,0,W,H);WORLD.skyDraw(g,W,H,cam.x,'dark');
  const row=(arr,sp,par,top,spn,sy)=>{const sw_=arr[0].width,n=Math.ceil((W+sw_)/sp)+1,span=n*sp;
    for(let i=0;i<n;i++){const x=((i*sp-cam.x*par)%span+span)%span-sw_;const img=arr[i%2];g.drawImage(img,Math.round(x),Math.round(top))}
    const vw=spn.width,m=Math.ceil(W/vw)+2;for(let i=0;i<m;i++){const x=((i*vw-cam.x*par)%(m*vw)+m*vw)%(m*vw)-vw;g.drawImage(spn,Math.round(x),Math.round(sy))}};
  const py=-cam.y*0.04;
  row(R_.far,Math.round(H*0.2),0.08,H*0.1+py*0.5,R_.spF,H*0.1+py*0.5-R_.spF.height*0.45);
  row(R_.near,Math.round(H*0.36),0.2,py,R_.spN,py-R_.spN.height*0.5);
  WORLD.skyTint(g,W,H);
  cx.drawImage(R_.bg,0,0)}
// ---------- the Choir's deep: looking down the god's gullet, ring after ring of cartilage into the dark ----------
let GULLET=null;
function gulletSprite(){const Wd=480,Hd=560,c=mkC(Wd,Hd),g=c.getContext('2d'),id=g.createImageData(Wd,Hd),d=id.data,ox=Wd/2,oy=Hd*0.62;
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const dx=(x-ox)/Wd,dy=(y-oy)/(Hd*0.55),r=Math.hypot(dx,dy*1.15)+1e-4,a=Math.atan2(dy,dx);
    const z=Math.log(r)*9+vnoise(a*3,r*6,7)*0.5,band=z-Math.floor(z),ridge=band<0.18?band/0.18:band>0.72?(1-band)/0.28:1;
    const lit=0.55+0.45*Math.cos(a+2.3)*Math.min(1,r*1.6),fold=vnoise(a*14+z*0.7,z*2,3);
    let v=(6+46*Math.min(1,r*1.25))*ridge*lit*(0.75+0.5*fold);if(band<0.06)v*=0.35;v*=Math.min(1,r*2.6);
    const i=(y*Wd+x)*4;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v|0));d[i+3]=255}
  g.putImageData(id,0,0);return c}
function drawGullet(){if(!GULLET)GULLET=gulletSprite();const c=GULLET,px=Math.round(W/2-c.width/2-cam.x*0.06),py=Math.round(H*0.62-c.height*0.62-cam.y*0.05);
  /* drowned singers sinking through it, very slowly; drawn first so they lie above the rings */
  for(let i=0;i<5;i++){const u=((T*0.006+hash(i,3,9))%1),r=0.08+u*0.5,a=hash(i,4,9)*6.28+T*0.02,x=Math.round(W/2+Math.cos(a)*r*W*0.8-cam.x*0.06),y=Math.round(H*0.62+Math.sin(a)*r*H*0.45-cam.y*0.05),k=Math.max(1,Math.round(3*(1-u))),v=gr(18+u*26);
    cx.fillStyle=v;cx.fillRect(x,y-k*3,k,k*3);cx.fillRect(x-k,y-k*2,k*3,k);cx.fillRect(x,y-k*4,k,k)}
  const beat=Math.max(0,Math.sin(T*7/8*Math.PI*2));cx.globalAlpha=0.78+0.22*beat*beat;cx.drawImage(c,px,py);cx.globalAlpha=1}
function drawBG(){
  cx.fillStyle='#000';
  if(M.def.bg==='ribs'){drawRibs();return}
  if(M.def.bg==='skull'){const bx=W*0.5-cam.x*0.12,by=H*0.15-cam.y*0.1;cx.fillStyle=gr(22);cx.beginPath();cx.ellipse(bx,by,220,120,0,0,7);cx.fill();cx.fillStyle='#000';cx.beginPath();cx.ellipse(bx-80,by+40,40,30,0,0,7);cx.fill();cx.beginPath();cx.ellipse(bx+80,by+40,40,30,0,0,7);cx.fill();
    if(fl('watcher_up')&&!fl('watcher_dead')){cx.fillStyle=gr(60);cx.beginPath();cx.ellipse(bx,by-60,50,22,0,0,7);cx.fill();cx.fillStyle='#000';cx.beginPath();cx.arc(bx+Math.sin(T*0.5)*10,by-60,12,0,7);cx.fill()}cx.fillStyle='#000'}
  if(M.def.bg==='skull'||M.def.bg==='fog'){WORLD.skyDraw(cx,W,H,cam.x,true);cx.fillStyle='#000'}
  if(M.def.bg==='deep')drawGullet();
  cx.fillRect(0,0,W,H);
}
// ---------- the last pass, one loop over the pixels: light the world, lay it over the sky, darken the corners, dither ----------
const VIG={w:0,h:0,f:null};
function vignette(){if(VIG.w===W&&VIG.h===H)return VIG.f;const f=new Float32Array(W*H),r0=Math.min(W,H)*0.35,r1=Math.max(W,H)*0.75;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot(x+0.5-W/2,y+0.5-H/2);f[y*W+x]=1-(d<=r0?0:d>=r1?0.6:0.6*(d-r0)/(r1-r0))}
  VIG.w=W;VIG.h=H;return VIG.f=f}
function composeFrame(amb,flash){
  const A=cx.getImageData(0,0,W,H),a=A.data,G=gx.getImageData(0,0,W,H).data;
  cx.clearRect(0,0,W,H);cx.globalCompositeOperation='destination-over';drawBG();cx.globalCompositeOperation='source-over';
  const B=cx.getImageData(0,0,W,H).data,vg=vignette(),dith=OPT.dither,Lv=RAMP.length-1;
  for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){const i=p*4,ab=a[i+3];let v;
    if(ab){let L=amb+G[i]*G[i+3]/255;if(L>255)L=255;const lit=a[i]*L/255;v=ab===255?lit:(lit*ab+B[i]*(255-ab))/255}else v=B[i];
    v*=vg[p];if(flash)v=v*(1-flash)+255*flash;
    if(dith){let q=Math.round(v/255*Lv+(BAYER[(x&3)+((y&3)<<2)]/16-0.5)*0.9);q=q<0?0:q>Lv?Lv:q;v=RAMP[q]}
    a[i]=a[i+1]=a[i+2]=v;a[i+3]=255}
  cx.putImageData(A,0,0)}
function drawWall(t,x,y,ox0,oy0,cut,v){const [wx,wy]=wpos(x,y),sx=wx+ox0-16,sy=wy+oy0-WH;const img=ART.wall(t.w,t.var);
  const h=cut?8:WH;
  if(cut)cx.drawImage(img,0,WH-8,TW,TH+8,sx,sy+WH-8,TW,TH+8);else cx.drawImage(img,sx,sy);
  if(v)vbAdd(sx,sy+WH-h,32,h+16);vx.globalCompositeOperation=v?'source-over':'destination-out';vx.fillStyle='#fff';vx.beginPath();
  vx.moveTo(sx+16,sy+WH-h);vx.lineTo(sx+32,sy+WH-h+8);vx.lineTo(sx+32,sy+WH+8);vx.lineTo(sx+16,sy+WH+16);vx.lineTo(sx,sy+WH+8);vx.lineTo(sx,sy+WH-h+8);vx.closePath();vx.fill()}
function drawProp(t,x,y,ox0,oy0,v){const [wx,wy]=wpos(x,y),sx=wx+ox0,sy=wy+oy0+8;
  const near=PL&&x>=PL.x&&y>=PL.y&&(x-PL.x)+(y-PL.y)<=2&&(x-PL.x)+(y-PL.y)>0&&(ART.propH[t.prop]||0)>20;if(near)cx.globalAlpha=0.45;
  ART.propO(cx,t.prop,sx,sy,T,wind,t.pv!=null?t.pv+60*(x*7+y*13):x*7+y*13,v);cx.globalAlpha=1;
  const seed=t.pv!=null?t.pv+60*(x*7+y*13):x*7+y*13,h=ART.propH[t.prop]||20,B=ART.propBox[t.prop];
  if(v)visMark(true,sx-14,sy-h-2,28,h+4);
  else if(t.prop==='tree'||t.prop==='deadtree'||(!ART.propPass[t.prop]&&ART.propStatic[t.prop]===true)){vx.globalCompositeOperation='destination-out';ART.propO(vx,t.prop,sx,sy,T,wind,seed,v)}/* baked: one drawImage */
  else if(!ART.propPass[t.prop]){vx.globalCompositeOperation='destination-out';ART.propSil(vx,t.prop,sx,sy)}
  else if(B)visMark(false,sx-57+B.x,sy-89+B.y,B.w+2,B.h+2,g=>ART.propO(g,t.prop,sx,sy,T,wind,seed,v));else visMark(false,sx-32,sy-h-14,64,h+20,g=>ART.propO(g,t.prop,sx,sy,T,wind,seed,v))}
function humSpec(e){if(e.folk)return e.spec;if(HUM[e.spr])return HUM[e.spr];if(FOEHUM[e.spr])return FOEHUM[e.spr];if(e.kind==='foe'&&FOEHUM[e.fd.spr])return FOEHUM[e.fd.spr];return null}
function frameOf(u,beh){if(u.anim){const k=u.anim.k;return k==='atk'?6:k==='hurt'?7:0}if(u.moving)return 2+(Math.floor(T*8+u.ph)%4);if(beh==='sit')return 8;if(beh==='kneel')return 9;return Math.floor(T*1.2+u.ph)%2}
function spriteFor(e){const sp=humSpec(e);
  if(sp){const key=e.folk?'folk'+e.def.seed:(HUM[e.spr]?e.spr:'F'+(FOEHUM[e.spr]?e.spr:e.fd.spr));
    if(e.def.beh==='lie'&&!e.moving&&e.kind!=='foe')return ART.lying(key,sp);
    const flt=sp.cloak||sp.scarf||sp.hair==='long'?Math.floor(T*(3+wind*5)+e.ph)%4:0;return ART.humFrame(key,sp,frameOf(e,e.kind==='foe'?null:e.def.beh),flt,e.back)}
  const spr=e.kind==='foe'?e.fd.spr:(e.def.foe?FOES[e.def.foe].spr:null);if(!spr)return null;
  const fr=e.moving?2+(Math.floor(T*7+e.ph)%2):Math.floor(T*1.6+e.ph)%2;return ART.foeFrame(spr,fr)}
// how tall each kind of thing stands, so its name floats just above it
const THINGH={bonegate:44,bonegatey:44,shoe:8,ferry:18,drawndoor:36,mural0:32,mural1:32,mural2:32,mural3:32,cairnsalt:18,bottle:7,sand:9,heart:12,rib:14,tower:150,way:38,rift:36,cabinet:22,gate:28,grave_new:14,stair:10,shrine:26,hlamp:30,lectern:20,door:30,chest:12,sack:10,nest:10,book:8,note:6,fwell:14,pool:5,rockpool:5,shaft:42,mirror:30,
  archivist:34,ghostship:44,statue_glass:36,glow:6,scribble:14,spear:34,salt:8,cracks:6,ledger:16,dice:14,sand:8,bottle:8,nineseal:22,orrery:26,sign:22,net:10};
function spriteTop(img){try{const w=img.width,h=img.height,d=img.getContext?img.getContext('2d').getImageData(0,0,w,h).data:null;if(!d)return 0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40)return y}catch(err){}return 0}
function drawEnt(e,ox0,oy0,v){const [wx,wy]=wpos(e.rx,e.ry);let sx=Math.round(wx+ox0),sy=Math.round(wy+oy0+8);
  let hgt=30;
  if(e.kind==='item'){const b=Math.sin(T*3+e.ph)*1;cx.fillStyle=gr(240);cx.fillRect(sx-1,sy-5+b,3,3);cx.fillStyle=gr(120);cx.fillRect(sx-2,sy-1,5,1);cx.fillStyle=`rgba(255,255,255,${0.3+0.3*Math.sin(T*4)})`;cx.fillRect(sx,sy-8+b,1,1);hgt=8}
  else{const img=spriteFor(e);
    if(img){if(e.anim&&e.anim.k==='atk'&&e.anim.to){const p=Math.sin(Math.min(1,e.anim.t/e.anim.d)*Math.PI);const [tx,ty]=wpos(e.anim.to.rx,e.anim.to.ry);const d=Math.hypot(tx-wx,ty-wy)||1;sx+=Math.round((tx-wx)/d*4*p);sy+=Math.round((ty-wy)/d*2*p)}
      let alpha=1;if(e.dying){alpha=1-e.dying;sy+=Math.round(e.dying*4)}
      cx.fillStyle='rgba(0,0,0,0.45)';cx.beginPath();cx.ellipse(sx,sy,img.width>40?12:6,2.5,0,0,7);cx.fill();
      const ghost=e.ghost||e.def.ghost||(HUM[e.spr]&&HUM[e.spr].ghost);if(ghost)alpha*=0.55+0.15*Math.sin(T*2);
      const fy=(e.kind==='foe'&&['eye','wraith','bigeye'].includes(e.fd.spr))?Math.sin(T*2+e.ph)*1.5:0;
      // a seat under those who sit, a crate under the preacher: nobody hovers on nothing
      const sitting=e.kind==='npc'&&!e.moving&&!e.anim&&(e.def.beh==='sit'||e.def.stand),seat=sitting?(e.def.stand||e.def.seat||'stool'):null;let lift=0;
      if(seat&&!(T_(e.x,e.y)||{}).prop){ART.seat(cx,seat,sx-(e.def.stand?0:(e.face<0?-2:2)),sy+1);if(e.def.stand)lift=ART.seatH[seat]||0}
      cx.globalAlpha=alpha;cx.save();cx.translate(sx,0);if(e.face<0)cx.scale(-1,1);
      const lying=img.width===HUMH;cx.drawImage(img,-Math.floor(img.width/2),sy-img.height+(lying?6:4)+fy-lift);e._vimg=[img,sy-img.height+(lying?6:4)+fy-lift,e.face<0];
      if(e.flash>0){cx.globalAlpha=Math.min(1,e.flash*3)*alpha;cx.drawImage(whiteOf(img),-Math.floor(img.width/2),sy-img.height+4+fy-lift)}
      cx.restore();cx.globalAlpha=1;hgt=img.height-6+lift;
      // where the name sits: just above the highest drawn pixel of this sprite
      if(img._top===undefined)img._top=spriteTop(img);e._top=(lying?14:12)-img.height+img._top+fy-lift;
      if(e.st&&e.st.stun){cx.fillStyle=gr(230);for(let i=0;i<3;i++)cx.fillRect(sx-5+i*4+Math.round(Math.sin(T*4+i)*2),sy-hgt-2,1,1)}
      if(e.st&&e.st.burn&&ri(3)===0){cx.fillStyle=gr(255);cx.fillRect(sx-4+ri(8),sy-hgt*0.6+ri(8),1,1)}}
    else{if(!e.def.hidden)ART.thing(cx,e.spr,sx,sy,T,e.ph*10|0);hgt=THINGH[e.spr]||ART.propH[e.spr]||24;e._top=8-hgt;
      if(v)visMark(true,sx-14,sy-hgt-6,28,hgt+8);else if(!e.def.hidden){const hh=Math.min(316,hgt+48);visMark(false,sx-64,sy-hh+16,128,hh,g=>ART.thing(g,e.spr,sx,sy,T,e.ph*10|0))}return}}
  if(e.kind==='item'){vx.globalCompositeOperation=v?'source-over':'destination-out';vx.fillStyle='#fff';vx.fillRect(sx-2,sy-9,5,10);return}
  if(e._vimg){const [img,iy,flip]=e._vimg;e._vimg=null;visImg(v,img,sx,iy,flip)}}
function drawPlayer(ox0,oy0){const [wx,wy]=wpos(PL.rx,PL.ry);let sx=Math.round(wx+ox0),sy=Math.round(wy+oy0+8);
  const sp=PL.spec,fr=frameOf(PL),flt=sp.cloak||sp.scarf?Math.floor(T*(3+wind*5))%4:0;
  const img=ART.humFrame('pc'+S.pc.look.v,sp,fr,flt,PL.back);
  if(PL.anim&&PL.anim.k==='atk'&&PL.anim.to){const p=Math.sin(Math.min(1,PL.anim.t/PL.anim.d)*Math.PI);const [tx,ty]=wpos(PL.anim.to.rx,PL.anim.to.ry);const d=Math.hypot(tx-wx,ty-wy)||1;sx+=Math.round((tx-wx)/d*4*p);sy+=Math.round((ty-wy)/d*2*p)}
  cx.fillStyle='rgba(0,0,0,0.5)';cx.beginPath();cx.ellipse(sx,sy,6,2.5,0,0,7);cx.fill();
  if(PL.st.vanish)cx.globalAlpha=0.4;
  cx.save();cx.translate(sx,0);if(PL.face<0)cx.scale(-1,1);cx.drawImage(img,-HUMW/2,sy-img.height+4);
  if(PL.st.mirror){cx.globalAlpha=0.35;cx.drawImage(img,-HUMW/2+10,sy-img.height+4)}
  if(PL.flash>0){cx.globalAlpha=Math.min(1,PL.flash*3);cx.drawImage(whiteOf(img),-HUMW/2,sy-img.height+4)}
  cx.restore();cx.globalAlpha=1;
  visImg(true,img,sx-HUMW/2+Math.floor(img.width/2),sy-img.height+4,PL.face<0)}
function drawShadows(ox0,oy0){const [pwx,pwy]=wpos(PL.rx,PL.ry),lr=lightR();cx.fillStyle=`rgba(0,0,0,${(0.42*(WORLD.sky()?1-0.8*WORLD.time().dl:1)).toFixed(3)})`;
  const cast=(x,y,rx_,ry_,h,w)=>{if(!isVis(x,y))return;const dx=rx_-PL.rx,dy=ry_-PL.ry,dist=Math.hypot(dx,dy);if(dist<0.6||dist>lr+1)return;
    const [wx,wy]=wpos(rx_,ry_),sx=wx+ox0,sy=wy+oy0+8;const vx_=(wx-pwx),vy_=(wy-pwy),vl=Math.hypot(vx_,vy_)||1,ux=vx_/vl,uy=vy_/vl;
    const len=Math.min(44,h*(0.35+dist*0.22)),nx=-uy*w,ny=ux*w*0.5;
    cx.beginPath();cx.moveTo(sx+nx,sy+ny);cx.lineTo(sx+ux*len+nx*1.4,sy+uy*len*0.55+ny*1.4);cx.lineTo(sx+ux*len-nx*1.4,sy+uy*len*0.55-ny*1.4);cx.lineTo(sx-nx,sy-ny);cx.closePath();cx.fill()};
  const r=Math.ceil(lr)+1;
  for(let y=PL.y-r;y<=PL.y+r;y++)for(let x=PL.x-r;x<=PL.x+r;x++){const t=T_(x,y);if(t&&t.prop&&(ART.propH[t.prop]||0)>8)cast(x,y,x,y,ART.propH[t.prop],t.prop==='pillar'||t.prop==='tree'?5:3)}
  for(const e of M.ents)if(!e.dead&&!e.hidden&&e.kind!=='item'&&Math.abs(e.x-PL.x)<=r&&Math.abs(e.y-PL.y)<=r)cast(e.x,e.y,e.rx,e.ry,30,3)}
function drawMoveRange(ox0,oy0){const c=S.combat;if(c.moveLeft<=0||PL.st.root)return;cx.fillStyle='rgba(255,255,255,0.07)';
  for(const k of reachable(c.moveLeft)){const [x,y]=k;const [wx,wy]=wpos(x,y),sx=wx+ox0,sy=wy+oy0;cx.beginPath();cx.moveTo(sx,sy+2);cx.lineTo(sx+12,sy+8);cx.lineTo(sx,sy+14);cx.lineTo(sx-12,sy+8);cx.fill()}}
let _reachCache=null;
function reachable(n){const key=PL.x+','+PL.y+','+n+','+M.ents.filter(e=>!e.dead&&e.kind==='foe').map(e=>e.x+'.'+e.y).join();if(_reachCache&&_reachCache.k===key)return _reachCache.v;
  const out=[],seen=new Set([PL.x+','+PL.y]);let fr=[[PL.x,PL.y]];for(let i=0;i<n;i++){const nf=[];for(const [x,y] of fr)for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(seen.has(k)||blocked(nx,ny)||!cornerOK(x,y,dx,dy))continue;seen.add(k);nf.push([nx,ny]);out.push([nx,ny])}fr=nf}
  _reachCache={k:key,v:out};return out}

// ---------- overlay: floats, bubbles, labels, goal arrow ----------
const floats=[],bubbles=[];let lookT=0;
function float(e,txt,kind){if(!e)return;floats.push({e,txt,kind:kind||0,t:0,dx:(R()-0.5)*10})}
function bubble(e,txt,dur){for(let i=bubbles.length-1;i>=0;i--)if(bubbles[i].e===e)bubbles.splice(i,1);bubbles.push({e,txt,t:0,dur:dur||4})}
// hidden extras: loose items, chests and caches, notes and scrawls
const isSecret=e=>e.kind==='item'||e.kind==='chest'||e.spr==='note'||e.id==='note_shore';
const LOOKLV={all:'everything, secrets too',nosecret:'everything but secrets',off:'off'};
function applyLookOpt(){if(!LOOKLV[OPT.look])OPT.look='all';const b=document.querySelector('#bar [data-act="look"]');if(b)b.hidden=OPT.look==='off';if(OPT.look==='off')lookT=0}
function wrapText(g,t,maxw){const words=t.split(' '),lines=[];let cur='';for(const w of words){const n=cur?cur+' '+w:w;if(g.measureText(n).width>maxw&&cur){lines.push(cur);cur=w}else cur=n}if(cur)lines.push(cur);return lines}
function drawOverlay(ox0,oy0){const w=ov.width,h=ov.height;ox.clearRect(0,0,w,h);if(!M||MODE==='title')return;
  const sc=PS*DPR,toS=(u,dy)=>{const [wx,wy]=wpos(u.rx,u.ry);return [(wx+ox0)*sc,(wy+oy0+dy)*sc]};
  ox.textAlign='center';
  // labels: look mode, nearby exits
  ox.font=`${Math.round(10*DPR)}px Silkscreen, monospace`;
  for(const e of M.ents){if(e.dead||e.hidden||e.kind==='foe'&&!lookT)continue;const vis_=isVis(e.x,e.y)||(e.kind!=='npc'&&e.kind!=='foe'&&isSeen(e.x,e.y));if(!vis_)continue;
    const near=PL&&cheb(e,PL)<=6;let show=lookT>0&&(!e.folk||near)&&(OPT.look!=='nosecret'||!isSecret(e));if(e.kind==='portal'&&near)show=true;if(!show)continue;
    const nm=e.kind==='foe'?e.name:e.kind==='item'?ITEMS[e.item].n:(e.n||e.name||'');if(!nm)continue;
    const [sx,sy]=toS(e,e.kind==='item'?-10:e._top!=null?Math.min(-10,e._top-3):e.kind==='portal'?-30:-44);ox.globalAlpha=e.kind==='portal'&&!lookT?0.75:1;ox.lineWidth=3*DPR;ox.strokeStyle='#000';ox.strokeText(nm,sx,sy);ox.fillStyle=e.kind==='portal'?'#fff':e.kind==='foe'?'#bbb':'#e8e8e8';ox.fillText(nm,sx,sy)}
  ox.globalAlpha=1;
  // bubbles
  ox.font=`italic ${Math.round(13*DPR)}px 'IM Fell English', Georgia, serif`;
  for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];b.t+=1/60;if(b.t>b.dur||b.e.dead||b.e.hidden){bubbles.splice(i,1);continue}
    const [sx,sy]=toS(b.e,b.e._top!=null?Math.min(-14,b.e._top-6):-48);const lines=wrapText(ox,b.txt,170*DPR);const lh=15*DPR;let mw=0;for(const l of lines)mw=Math.max(mw,ox.measureText(l).width);
    const top=sy-lines.length*lh-6*DPR;ox.globalAlpha=Math.min(1,(b.dur-b.t)*2,b.t*6);ox.fillStyle='rgba(0,0,0,.78)';ox.fillRect(sx-mw/2-6*DPR,top-2*DPR,mw+12*DPR,lines.length*lh+8*DPR);
    ox.fillStyle='#e8e6e1';lines.forEach((l,k)=>ox.fillText(l,sx,top+lh*(k+1)-2*DPR))}
  ox.globalAlpha=1;
  // floats
  ox.font=`${Math.round(11*DPR)}px Silkscreen, monospace`;
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=1/60;if(f.t>1.4){floats.splice(i,1);continue}
    const [wx,wy]=wpos(f.e.rx,f.e.ry);const sx=(wx+ox0+f.dx)*sc,sy=(wy+oy0-34-f.t*16)*sc;ox.globalAlpha=Math.min(1,(1.4-f.t)*2);
    ox.lineWidth=3*DPR;ox.strokeStyle='#000';ox.strokeText(f.txt,sx,sy);ox.fillStyle=f.kind===1?'#bbb':'#fff';ox.fillText(f.txt,sx,sy)}
  ox.globalAlpha=1;
  // off-screen goal arrow
  const tgt=OPT.guide!==false?goalPoint():null;if(tgt&&PL){const [wx,wy]=wpos(tgt.x,tgt.y);let sx=(wx+ox0)*sc,sy=(wy+oy0-10)*sc;const m=34*DPR;
    if(sx<m||sy<m*2||sx>w-m||sy>h-m*2.2){const cxp=w/2,cyp=h/2,a=Math.atan2(sy-cyp,sx-cxp);const k=Math.min((w/2-m)/Math.abs(Math.cos(a)||1e-6),(h/2-m*2.2)/Math.abs(Math.sin(a)||1e-6));
      const ax=cxp+Math.cos(a)*k,ay=cyp+Math.sin(a)*k,s=9*DPR*(1+0.1*Math.sin(T*5));ox.save();ox.translate(ax,ay);ox.rotate(a);ox.fillStyle='rgba(0,0,0,.7)';ox.beginPath();ox.arc(0,0,s*1.6,0,7);ox.fill();
      ox.fillStyle='#fff';ox.beginPath();ox.moveTo(s,0);ox.lineTo(-s*0.7,-s*0.7);ox.lineTo(-s*0.3,0);ox.lineTo(-s*0.7,s*0.7);ox.closePath();ox.fill();ox.restore();
      if(tgt.via){ox.font=`${Math.round(9*DPR)}px Silkscreen, monospace`;ox.fillStyle='#ccc';ox.fillText(tgt.via,ax,ay+s*2.8)}}}}

// ---------- goal / navigation ----------
function goalFor(q){const qd=QUESTS[q];if(!qd||!qd.g)return null;const st=qs(q);if(!st||st>=100)return null;let best=null;for(const k in qd.g)if(+k<=st&&(!best||+k>+best))best=k;if(!best)return null;let g=qd.g[best];if(typeof g==='function')g=g();if(!g)return null;
  let e=typeof g.e==='function'?g.e():g.e;return {m:g.m,e}}
function mapLinks(id){const out=[];for(const d of MAPS[id].ents){if(d.kind==='portal'&&d.to)out.push({id:d.id,to:d.to})}
  if(id==='shore')out.push({id:(S&&S.f.wayEnt)||'browdoor',to:'choir'});if(id==='saltmarrow'&&fl('shortcut'))out.push({id:'cartdoor',to:'hush'});return out}
function routeStep(from,to){if(from===to)return null;const prev={[from]:null},q=[from];while(q.length){const m=q.shift();for(const l of mapLinks(m)){if(l.to in prev)continue;prev[l.to]={m,l};if(l.to===to){let cur=to,step=null;while(prev[cur]){step=prev[cur];cur=prev[cur].m}return step.l}q.push(l.to)}}return null}
let _goalCache={t:-1};
function goalInfo(){if(!S||!M)return null;if(_goalCache.t>T-0.5&&_goalCache.m===M.id)return _goalCache.v;const g=goalFor(S.track||'main')||goalFor('main');let v=null;
  if(g){if(g.m===M.id)v={id:g.e};else{const st=routeStep(M.id,g.m);if(st)v={id:st.id,via:'→ '+(PLANES[g.m]?PLANES[g.m].n.split(' —')[0]:g.m)}}}
  _goalCache={t:T,m:M.id,v};return v}
function goalEnt(){const g=goalInfo();if(!g)return null;return M.ents.find(e=>e.id===g.id)||null}
function goalPoint(){const g=goalInfo();if(!g)return null;const e=M.ents.find(e=>e.id===g.id);if(e&&!e.hidden)return {x:e.rx,y:e.ry,via:g.via};const d=MAPS[M.id].ents.find(d=>d.id===g.id);return d?{x:d.x,y:d.y,via:g.via}:null}
function updateTrack(){const el=$('track');if(!S||!S.started||MODE==='title'){el.hidden=true;return}const q=S.track||'main',st=qs(q);const qd=QUESTS[q];
  if(!qd||!st||st>=100){el.hidden=true;return}const keys=Object.keys(qd.s).map(Number).filter(n=>n<=st);const txt=interp(qd.s[Math.max(...keys)]);el.hidden=false;el.textContent=(txt.length>110?txt.slice(0,107)+'…':txt);_goalCache.t=-1}

// ---------- minimap ----------
const MINI=$('mini'),mg=MINI.getContext('2d');let miniT=0;
function drawMini(){if(!M||!PL||!OPT.mini||MODE==='title'){MINI.hidden=true;return}MINI.hidden=false;const w=118,h=88;MINI.width=w*2;MINI.height=h*2;mg.setTransform(2,0,0,2,0,0);mg.fillStyle='#000';mg.fillRect(0,0,w,h);
  const sc=2.4,cxp=w/2,cyp=h/2;const pt=(x,y)=>[cxp+((x-PL.rx)-(y-PL.ry))*sc,cyp+((x-PL.rx)+(y-PL.ry))*sc/2];
  const R2=34;for(let y=PL.y-R2;y<=PL.y+R2;y++)for(let x=PL.x-R2;x<=PL.x+R2;x++){if(!isSeen(x,y))continue;const t=T_(x,y);if(!t||t.void)continue;const [sx,sy]=pt(x,y);if(sx<-3||sy<-3||sx>w+3||sy>h+3)continue;
    mg.fillStyle=t.w?'#8a8a8a':t.f==='water'?'#0a0a0a':t.prop&&t.block?'#555':isVis(x,y)?'#3e3e3e':'#262626';mg.fillRect(sx-1.2,sy-0.6,2.6,1.4)}
  for(const e of M.ents){if(e.dead||e.hidden||!isSeen(e.x,e.y))continue;if(e.kind==='foe'&&!isVis(e.x,e.y))continue;const [sx,sy]=pt(e.rx,e.ry);
    mg.fillStyle=e.kind==='portal'?'#fff':e.kind==='foe'?'#999':e.folk?'#555':'#c8c8c8';const s=e.kind==='portal'?3:2;mg.fillRect(sx-s/2,sy-s/2,s,s)}
  const gp=OPT.miniGuide!==false?goalPoint():null;if(gp){let [sx,sy]=pt(gp.x,gp.y);sx=Math.max(3,Math.min(w-3,sx));sy=Math.max(3,Math.min(h-3,sy));if(Math.sin(T*6)>-0.3){mg.strokeStyle='#fff';mg.strokeRect(sx-2.5,sy-2.5,5,5)}}
  mg.fillStyle='#fff';mg.beginPath();mg.arc(cxp,cyp,2,0,7);mg.fill()}

// ---------- pathfinding (A*, binary heap) ----------
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const cornerOK=(x,y,dx,dy)=>{if(!(dx&&dy))return true;const a=T_(x+dx,y),b=T_(x,y+dy);return a&&b&&!a.block&&!b.block};
function path(sx,sy,tx,ty,ent,adj,limit){const Wm=M.w,K=(x,y)=>y*Wm+x;const hp=[],g=new Map(),came=new Map();
  const push=(n)=>{hp.push(n);let i=hp.length-1;while(i>0){const p=(i-1)>>1;if(hp[p][3]<=hp[i][3])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}};
  const pop=()=>{const top=hp[0],last=hp.pop();if(hp.length){hp[0]=last;let i=0;for(;;){const l=i*2+1,r=l+1;let m=i;if(l<hp.length&&hp[l][3]<hp[m][3])m=l;if(r<hp.length&&hp[r][3]<hp[m][3])m=r;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return top};
  const hh=(x,y)=>{const dx=Math.abs(x-tx),dy=Math.abs(y-ty);return Math.max(dx,dy)+0.41*Math.min(dx,dy)};
  const goal=(x,y)=>adj?Math.max(Math.abs(x-tx),Math.abs(y-ty))<=1&&!(x===tx&&y===ty):x===tx&&y===ty;
  if(adj&&Math.max(Math.abs(sx-tx),Math.abs(sy-ty))<=1)return [];
  push([sx,sy,0,hh(sx,sy)]);g.set(K(sx,sy),0);let n=0;limit=limit||9000;
  while(hp.length&&n++<limit){const [x,y,cg]=pop();if(cg>g.get(K(x,y)))continue;
    if(goal(x,y)){const p=[];let k=K(x,y);while(came.has(k)){p.unshift([k%Wm,(k/Wm)|0]);k=came.get(k)}return p}
    for(const [dx,dy] of DIRS){const nx=nx_=x+dx,ny=y+dy;if(blocked(nx,ny,ent))continue;if(!cornerOK(x,y,dx,dy))continue;
      const ng=cg+(dx&&dy?1.41:1),k=K(nx,ny);if(g.has(k)&&g.get(k)<=ng)continue;g.set(k,ng);came.set(k,K(x,y));push([nx,ny,ng,ng+hh(nx,ny)])}}
  return null}
var nx_;

// ---------- player / movement ----------
let tapMark=null, pending=null;
const hes={x:0,y:0};
function placePlayer(x,y){PL={isPlayer:1,x,y,rx:x,ry:y,path:[],face:1,st:PL?PL.st:{},sv:PL?PL.sv:{},spec:ART.playerSpec(S.pc),name:S.pc.name,ph:0};S.px=x;S.py=y;const [wx,wy]=wpos(x,y);cam.x=wx;cam.y=wy-10;hes.x=wx;hes.y=wy-30;computeFOV()}
function stepMover(e,dt,speed){
  if(e._from==null){if(!e.path||!e.path.length){e.moving=0;return false}
    const [nx,ny]=e.path.shift();if(blocked(nx,ny,e)){e.path=[];e.moving=0;return false}
    e._from=[e.x,e.y];e._t=0;e.x=nx;e.y=ny;if(!e.isPlayer)e.look=[nx-e._from[0],ny-e._from[1]];const sdx=(nx-e._from[0])-(ny-e._from[1]);if(sdx)e.face=sdx>0?1:-1;e.back=(nx-e._from[0])+(ny-e._from[1])<0;if(e.isPlayer)onPlayerTile()}
  e.moving=1;e._t+=dt*speed;const k=Math.min(1,e._t);e.rx=e._from[0]+(e.x-e._from[0])*k;e.ry=e._from[1]+(e.y-e._from[1])*k;
  if(k>=1){e._from=null;e.rx=e.x;e.ry=e.y;if(!e.path||!e.path.length){e.moving=0;return 'done'}}return true}
function onPlayerTile(){S.px=PL.x;S.py=PL.y;computeFOV();_reachCache=null;const t=T_(PL.x,PL.y);if(t)sfx('step',t.f);
  const it=M.ents.find(e=>e.kind==='item'&&!e.dead&&!e.hidden&&e.x===PL.x&&e.y===PL.y);if(it){give(it.item);it.dead=1;es(it).dead=1}
  if(!S.combat)checkAggro();
  if(!S.combat)for(const e of M.ents){if(e.dead||e.hidden||!e.def.auto||fl('auto_'+e.id))continue;if(isVis(e.x,e.y)&&cheb(e,PL)<=(e.def.autoR||4)){sf('auto_'+e.id);PL.path=[];pending=null;setTimeout(()=>{if(MODE==='play')openDlg(e.talk,e)},300);break}}
  if(S.combat&&S.combat.turn==='player'){if(PL._from)TX.onStep(PL._from[0],PL._from[1]);if(!S.combat||S.pc.hp<=0)return;if(TX.onEscape())return;S.combat.moveLeft--;if(S.combat.moveLeft<=0)PL.path=[]}}
function pickEnt(wx,wy){let best=null,bd=-1;for(const e of M.ents){if(e.dead||e.hidden)continue;if(!isVis(e.x,e.y)&&!(e.kind!=='foe'&&e.kind!=='npc'&&isSeen(e.x,e.y)))continue;const [ex,ey]=wpos(e.rx,e.ry);
    const h=e.kind==='item'?12:e.spr==='rib'||e.spr==='tower'?46:38;if(wx>=ex-10&&wx<=ex+10&&wy>=ey+8-h&&wy<=ey+15){const d=e.rx+e.ry;if(d>bd){bd=d;best=e}}}return best}
function tapWorld(clientX,clientY,long){
  if(MODE!=='play')return;if(S.combat&&S.combat.turn!=='player')return;if(PL.moving&&!S.combat){/*allow re-target*/}
  const mx=clientX/PS,my=clientY/PS,wx=mx-W/2+cam.x,wy=my-H/2+cam.y;
  let best=pickEnt(wx,wy);
  const tx=Math.floor((wx/16+wy/8)/2),ty=Math.floor((wy/8-wx/16)/2);
  if(!best){const e=entAt(tx,ty);if(e)best=e}
  if(long){if(best){const nm=best.kind==='item'?ITEMS[best.item].n:(best.n||best.name);bubble(best,nm+(best.kind==='foe'?' — '+best.fd.d:''),best.kind==='foe'?6:2.5)}return}
  if(S.combat){if(!PL.moving)combatTap(best,tx,ty);return}
  if(best&&best.kind!=='item'){const p=path(PL.x,PL.y,best.x,best.y,PL,true);if(p===null){toast("You can't reach that from here.");return}
    if(PL._from){PL.path=p;}else PL.path=p;pending=best;tapMark={x:best.x,y:best.y,t:1};if(!p.length&&!PL._from)doInteract(best);return}
  const t=T_(tx,ty);if(!t||!isSeen(tx,ty)||t.void)return;
  const sx=PL._from?PL.x:PL.x,sy=PL.y;let p=path(sx,sy,tx,ty,PL,false);if(p===null&&t.block)p=path(sx,sy,tx,ty,PL,true);if(!p)return;
  PL.path=p;pending=null;tapMark={x:tx,y:ty,t:1}}
function doInteract(e){pending=null;if(e.dead||e.hidden)return;
  const dx=(e.x-PL.x)-(e.y-PL.y);if(dx)PL.face=dx>0?1:-1;PL.back=(e.x-PL.x)+(e.y-PL.y)<0;
  if(e.kind==='npc'||e.kind==='thing'){if(e.kind==='npc'&&e.def.beh!=='lie'){const d2=(PL.x-e.x)-(PL.y-e.y);if(d2&&!e.def.fixface)e.face=d2>0?1:-1;if(!e.def.fixface)e.back=(PL.x-e.x)+(PL.y-e.y)<0}}
  switch(e.kind){
    case 'npc':case 'thing':if(e.talk&&DLG[e.talk])openDlg(e.talk,e);else if(e.folk)folkTalk(e);break;
    case 'foe':startCombat();break;
    case 'portal':if(e.talk&&DLG[e.talk])openDlg(e.talk,e);else travel(e);break;
    case 'shrine':openRest(e);break;
    case 'chest':openChest(e);break;
  }}
function openChest(e){if(e.opened){toast('Empty.');return}
  if(e.id==='vault'&&!fl('abbot_done')){const a=M.ents.find(o=>o.id==='abbot');toast('The Bone-Abbot stands between you and the vault.');if(a&&!a.dead&&a.kind!=='foe')openDlg('abbot',a);return}
  if(e.def.lock&&!fl('unlock_'+e.id)){const st=skillTotal('stealth'),key='lockfail_'+e.id;if(fl(key)&&fl(key)>=st){toast(`Locked. You'll need better Sleight than +${st} to try again.`);return}
    const dc=e.def.lock+DF().dc,r=1+ri(20),ok=r+st>=dc;log(`Sleight (lock): ${r} + ${st} = ${r+st} vs ${dc} — ${ok?'success':'failure'}`);
    if(!ok){sf(key,st);toast('The lock resists you.');sfx('miss');return}sf('unlock_'+e.id);xp(20)}
  e.opened=1;es(e).opened=1;for(const i of e.def.items||[])give(i);if(e.def.chits)chits(e.def.chits);xp(25);sfx('chest');
  if(e.def.theft){sf('stole_'+e.def.theft);if(e.def.theft==='choir'||e.def.theft==='ledger')rep(e.def.theft,-1);if(e.def.theft==='kesh')toast('These were Mother Kesh\'s.')}}
function travel(e,to,at){to=to||e.def.to;at=at||e.def.at;if(at&&at[0]==='@')at=S.f[at.slice(1)]||null;sfx('portal');
  fade(()=>{saveMapState();enterMap(to,at);autosave()})}
function saveMapState(){if(!M)return;const ms=S.maps[M.id]||(S.maps[M.id]={e:{}});ms.seen=rleEnc(M.seen);
  for(const e of M.ents){if(e.kind==='foe'&&!e.dead){const st=es(e);st.hp=e.hp}}}
function enterMap(id,atId){M=buildMap(id);S.map=id;refreshConds();let x,y;
  if(atId==='@'||!atId){x=S.px;y=S.py}else{const a=M.ents.find(e=>e.id===atId)||MAPS[id].ents.find(d=>d.id===atId);if(a){[x,y]=freeNear(a.x,a.y)}}
  if(x!=null&&blocked(x,y)&&!(PL&&PL.x===x&&PL.y===y)){for(let r=1;r<8&&blocked(x,y);r++){const f=freeNear(x,y);if(!blocked(f[0],f[1])){[x,y]=f;break}}}// save made before a map changed shape
  if(x==null||blocked(x,y)&&!(PL&&PL.x===x&&PL.y===y)){if(M.start){[x,y]=[M.start.x,M.start.y]}else{const p=M.ents.find(e=>e.kind==='portal');[x,y]=p?freeNear(p.x,p.y):[1,1]}}
  PL=null;placePlayer(x,y);spawnParts();S.combat=null;FX.length=0;bubbles.length=0;onEnterMap(id);hud();music(M.def.music);updateTrack();bigWarm()}
function freeNear(x,y){for(let r=1;r<5;r++)for(const [dx,dy] of [[0,1],[1,0],[1,1],[-1,1],[1,-1],[0,-1],[-1,0],[-1,-1]]){const nx=x+dx*r,ny=y+dy*r;if(!blocked(nx,ny))return [nx,ny]}return [x,y]}
function onEnterMap(id){if(!S.visited)S.visited=[];const first=!S.visited.includes(id);if(first)S.visited.push(id);
  if(first){if(id==='hush'){sq('main',45);lore('hush');banter("Oh. Oh, it's grey. Everything's grey. I'd write a poem about it but I think it's already been forgotten.")}
    if(id==='catacombs'){sq('main',35);banter("Bones. Wonderful. Nothing says 'welcome' like a corridor of people who didn't make it.")}
    if(id==='shore'){lore('skullshore');banter("That cliff is his brow. We're standing on his face. I'm going to be very quiet now.")}
    if(id==='choir'){lore('choir');banter("Can you hear them? They've been singing the same note since before my great-great-grandmother was a rumour. I want to cry and I don't have tear ducts.")}}
  if(id==='choir'){sq('main',80);S.pc.tmp={}}
  if(id==='hush')S.pc.tmp={};
  if(id==='shore'&&qs('main')>=70&&!fl('watcher_up')){sf('watcher_up');refreshConds();setTimeout(()=>{showBanner('An eye opens','Above the Brow, something from Outside is looking.');sfx('eye');lore('unmouthed');banter("Don't look at it. Don't look at it. It's looking at YOU, which is worse.")},900)}
  if(id==='saltmarrow'&&fl('act4')&&!fl('act4_seen')){sf('act4_seen');setTimeout(()=>{showBanner('The city has changed','Pale eyes have opened over the ribs. The Brine is spreading.')},1200)}
  const n=PLANES[id];if(!(id==='shore'&&qs('main')>=70&&!fl('watcher_dead')&&!fl('act4_seen_shore')))showBanner(n.n,n.p)}

// ---------- folk ----------
const FOLKBARK={
  dock:["Mind the planks — the god breathes out at low tide and they lift.","Eels are running thin. Something's eating them before we do.","Warden Hask counted my shadow twice yesterday. Charged me for both.","If you want the shore, the East Gate's at the end of the docks. Captain Greave won't let you through.","Saw a moth fly out of the sea this morning. Out of it.","Ferry's late. Ferry's always late. Ferry was late the day my mother drowned."],
  market:["Fresh salt! Fresher than yesterday's salt!","Old Ama by the well talks to a god nobody else can see. Harmless. Sweet, even.","Quillon Brass sells things that shouldn't exist. Don't haggle — he enjoys it.","The Ledger Hall's north of here. Everything in this city ends up there eventually.","Benedek the sculptor's lost his mind over a statue in the Choir chapel.","They say a new rib broke up through a house on Brine Row. Four hundred and thirteen, now. Count's still going up."],
  ledger:["Please queue. The queue is also recorded.","Columns, columns, columns. I dream in columns.","The Magistrate is in conference with himself. Wait.","Don't touch the archive door. People who touch the archive door get transferred.","Four hundred and twelve. No — thirteen. Don't tell anyone I said that."],
  lantern:["Keep the lamps lit, keep the names said.","That lamp up the row mutters in rhyme. The Lamplighters say it's a poet. I say it's bad wiring.","The Cartographer's shop has been shut for weeks. Her boy sits on the step and cries ink.","On Lantern Row nothing is forgotten. That's the rule. It's exhausting."],
  choir:["Sleep, the sea is over you. Sleep, the dark is kind.","The Deacon says drowning is the highest honour. He hasn't tried it yet.","Saint Ottilie asked to see the sea again this morning. Sister Undine wept.","Don't wake him. Whatever you do, don't wake him."],
  south:["The Brine took my brother's hands first. Then his voice. Then I stopped visiting.","Mother Kesh is selling her pots again. Poor woman. Poor boy.","That rib came up through the Narrows like a tooth. There's a woman asleep under it who won't wake up.","The Unwritten have a printshop past the canal. They print things that make the Ledger nervous. Good."],
  unwritten:["Every law is a rumour nobody's contradicted yet.","Calla says the city is a story being read aloud. We intend to heckle.","If the Ledger asks, you never saw me. If the Choir asks, you never saw me twice.","Ink is cheaper than blood and it lasts longer."],
  forgotten:["I had a name. It was something soft. Like a door closing.","Do you remember me? Anyone? Even a little?","The war ended. Didn't it? Somebody won. Somebody must have.","There's a boy here nobody named. He draws in the mud.","Ashby. Lesser Ashby. Or was it the other one."],
  drowned:["…sleep…","…the sea is over you…","…the dark is kind…","…don't wake…"],
  act4:["Did you see the eye? Over the Brow. It doesn't blink.","The Ledger's taxing prayers now. The Choir's drowning volunteers. And the Unwritten are cheering.","My daughter's tears came out as salt this morning.","They say someone's going into the god. Someone who was never born."]};
function folkTalk(e){const pool=(fl('act4')&&R()<0.4&&e.def.fk!=='drowned'&&e.def.fk!=='forgotten')?FOLKBARK.act4:FOLKBARK[e.def.fk]||FOLKBARK.market;const rb=R()<0.5?REACT.bark(e):null;const t=rb||pool[ri(pool.length)];bubble(e,t,5);sfx('bark');
  const d2=(PL.x-e.x)-(PL.y-e.y);if(d2)e.face=d2>0?1:-1;e.back=(PL.x-e.x)+(PL.y-e.y)<0}

// ---------- aggro / combat ----------
function checkAggro(){let any=false;for(const e of M.ents){if(e.kind!=='foe'||e.dead||e.hidden)continue;
  const d=cheb(e,PL);if(!e.awake&&isVis(e.x,e.y)&&d<=(e.fd.boss?9:7)&&!PL.st.vanish){e.awake=1}if(e.awake&&d<=12)any=true}
  if(any&&!S.combat)startCombat()}
function startCombat(){if(S.combat)return;for(const e of M.ents)if(e.kind==='foe'&&!e.dead&&!e.hidden&&isVis(e.x,e.y)&&cheb(e,PL)<=9)e.awake=1;
  if(!M.ents.some(e=>e.kind==='foe'&&e.awake&&!e.dead&&!e.hidden))return;
  PL.path=[];pending=null;S.combat={turn:'player',moveLeft:4,acted:false,round:1,target:null,sel:null};
  for(const e of M.ents)if(e.kind==='foe'&&e.awake&&!S.seenFoes.includes(e.foe))S.seenFoes.push(e.foe);
  MODE='play';sfx('combat');music('combat');log('— Combat —');beginPlayerTurn();cbar()}
const moveAllow=()=>4+(S.pc.marks.includes('stride')?1:0);
function beginPlayerTurn(){const c=S.combat;c.turn='player';c.moveLeft=PL.st.root?0:moveAllow();c.acted=false;c.sel=null;_reachCache=null;
  tickStatus(PL);if(S.pc.marks.includes('tide'))healU(PL,2);if(!S.combat)return;CB.playerTurn();CB.plan();TX.turnStart();
  if(PL.st.stun){log('You are stunned.');float(PL,'STUNNED');setTimeout(endPlayerTurn,700)}cbar();hud()}
function tickStatus(u){for(const k in u.st){u.st[k]--;
    if(k==='burn'&&u.st[k]>=0)hurtU(u,roll(1,6)+(u.sv.burn||0),null,'fire');
    if(k==='regen'&&u.st[k]>=0)healU(u,u.sv.regen||2);
    if(k==='lien'&&u.st[k]>=0){const d=roll(1,6)+(u.sv.lien||1);hurtU(u,d,PL,'lien');healU(PL,Math.ceil(d/2))}
    if(u.st[k]<=0){delete u.st[k];delete u.sv[k]}}}
function combatTap(e,tx,ty){const c=S.combat;if(c.turn!=='player')return;
  if(c.sel){const a=ABIL[c.sel];if(e&&e.kind==='foe'){const d=cheb(e,PL);if(d>(a.rng||1)){toast('Out of range.');return}if(a.rng>1&&!los(PL.x,PL.y,e.x,e.y)){toast('No line of sight.');return}useAbility(c.sel,e)}else{c.sel=null;cbar()}return}
  if(e&&e.kind==='foe'){if(c.acted){toast('You have already acted. End your turn.');return}const d=cheb(e,PL);
    if(d<=1){playerAttack(e);return}if(PL.st.root){toast('You cannot move.');return}const p=path(PL.x,PL.y,e.x,e.y,PL,true);if(!p||p.length>c.moveLeft){toast('Too far to reach this turn.');return}PL.path=p;pending={attack:e};return}
  if(e&&e.kind!=='foe'){if(TX.tapOther(e))return;toast('Not now: you are in combat.');return}
  if(c.moveLeft<=0||PL.st.root){toast('No movement left.');return}
  const p=path(PL.x,PL.y,tx,ty,PL,false);if(!p||!p.length)return;if(p.length>c.moveLeft)p.length=c.moveLeft;PL.path=p;tapMark={x:tx,y:ty,t:1}}
function playerAttack(e){S.combat.acted=true;S.combat.target=e;const dx=(e.x-PL.x)-(e.y-PL.y);if(dx)PL.face=dx>0?1:-1;attackU(PL,e);afterAction()}
function afterAction(){cbar();hud();if(checkCombatEnd())return;if(S.pc.hp<=0)return;if(S.combat.acted&&(S.combat.moveLeft<=0||PL.st.root))setTimeout(()=>{if(S.combat&&S.combat.turn==='player'&&!PL.moving)endPlayerTurn()},650)}
function endPlayerTurn(){if(!S.combat)return;const c=S.combat;c.turn='foes';c.sel=null;cbar();
  const foes=M.ents.filter(e=>e.kind==='foe'&&e.awake&&!e.dead&&!e.hidden);let i=0;
  const next=()=>{if(!S.combat||S.pc.hp<=0)return;if(i>=foes.length){c.round++;if(!checkCombatEnd())beginPlayerTurn();return}const f=foes[i++];if(f.dead||f.hidden){next();return}foeTurn(f,next)};CB.resolve();if(!S.combat||S.pc.hp<=0)return;setTimeout(next,250)}
function foeTurn(f,done){tickStatus(f);if(f.dead){done();return}
  if(f.st.stun){float(f,'...');setTimeout(done,300);return}
  f.cd=(f.cd||0)+1;const sp=f.fd.sp;
  if(sp==='summon'&&f.cd%3===0){const n=M.ents.filter(e=>e.summoned&&!e.dead).length;if(n<4){const [x,y]=freeNear(f.x,f.y);const e={def:{foe:f.fd.summon},id:'sum'+ri(1e9),x,y,rx:x,ry:y,ph:R()*7,st:{},sv:{},face:1,summoned:1,awake:1};setupFoe(e,f.fd.summon);e.awake=1;M.ents.push(e);fx('burst',e);float(f,'SUMMONS');log(f.name+' calls for help.');setTimeout(done,500);return}}
  if(sp==='heal'&&f.cd%3===0){const al=M.ents.filter(e=>e.kind==='foe'&&!e.dead&&!e.hidden&&e.awake&&e.hp<e.maxhp*0.7&&cheb(e,f)<=5).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];if(al){healU(al,roll(2,6)+2);fx('spark',al);log(f.name+' mends '+(al===f?'itself':al.name)+'.');setTimeout(done,500);return}}
  if(f.st.confuse){const o=M.ents.filter(e=>e!==f&&e.kind==='foe'&&!e.dead&&!e.hidden&&cheb(e,f)<=1)[0];if(o){float(f,'CONFUSED');attackU(f,o);setTimeout(done,450);return}if(R()<0.5){setTimeout(done,200);return}}
  const d=()=>cheb(f,PL);
  if(PL.st.vanish){f.path=[];setTimeout(done,200);return}
  if(d()>14){f.awake=0;done();return}
  if(f.intent&&CB.turn(f,done))return;
  const rng=f.fd.rng||1;
  const canHit=()=>d()<=rng&&(rng===1||los(f.x,f.y,PL.x,PL.y));
  if(canHit()){setTimeout(()=>{attackU(f,PL);setTimeout(done,420)},200);return}
  if(f.st.root){setTimeout(done,200);return}
  let p=path(f.x,f.y,PL.x,PL.y,f,true,4000);if(!p){setTimeout(done,150);return}p=p.slice(0,TX.spd(f));
  if(rng>1){const k=p.findIndex(([x,y])=>Math.max(Math.abs(x-PL.x),Math.abs(y-PL.y))<=rng&&los(x,y,PL.x,PL.y));if(k>=0)p=p.slice(0,k+1)}
  f.path=p;f._done=()=>{if(canHit()){attackU(f,PL);setTimeout(done,420)}else setTimeout(done,120)};if(!p.length){const fn=f._done;f._done=null;fn()}}
function unitAC(u){return u.isPlayer?pcAC():u.fd.ac+stMod(u,'ac')+TX.ac(u)}
function unitAtk(u){return u.isPlayer?pcAtk():u.fd.atk+DF().atk+stMod(u,'atk')-(S.pc.marks.includes('dread')?1:0)}
function anim(u,k,to){u.anim={k,t:0,d:k==='atk'?0.32:0.3,to}}
function attackU(a,t,o={}){const o0=o;o=TX.atkMod(a,t,CB.preAttack(a,t,o));if(!a.isPlayer)a.look=[sgn(t.x-a.x),sgn(t.y-a.y)];const r=1+ri(20),tot=r+unitAtk(a)+(o.atk||0),ac=unitAC(t);anim(a,'atk',t);const dx=(t.x-a.x)-(t.y-a.y);if(dx)a.face=dx>0?1:-1;a.back=(t.x-a.x)+(t.y-a.y)<0;
  if(a.fd&&a.fd.rng)fx('bolt',a,t);else fx('slash',null,t);
  if(!o.auto&&(r===1||(tot<ac&&r!==20))){if(a.isPlayer&&!o0._rr&&TX.reroll())return attackU(a,t,Object.assign({},o0,{_rr:1}));sfx('miss');float(t,'miss');log(`${a.isPlayer?'You miss':a.name+' misses'} ${t.isPlayer?'you':t.name}. (${r}+${tot-r} vs ${ac})`);return false}
  if(t.isPlayer&&PL.st.mirror&&R()<0.5){float(t,'mirror');log(`${a.name} strikes your reflection. It shatters, politely.`);sfx('miss');return false}
  const crit=r===20;let dmg=a.isPlayer?pcDmg(crit):Math.round((roll(a.fd.dmg[0]*(crit?2:1),a.fd.dmg[1])+(a.fd.boss?1:0))*DF().dmg);if(o.dmg)dmg+=o.dmg;if(o.mult)dmg*=o.mult;dmg=Math.max(1,dmg);
  log(`${a.isPlayer?'You hit':a.name+' hits'} ${t.isPlayer?'you':t.name}${crit?' — CRITICAL':''} for ${dmg}.`);sfx(crit?'crit':'hit');hurtU(t,dmg,a,TX.hitKind(a));TX.afterHit(a,t,dmg,crit);if(!a.isPlayer)TX.onFoeHit(a,t);
  if(!a.isPlayer&&t.isPlayer&&!t.dead){if(a.fd.sp==='drain'&&!TX.noDrain()){S.pc.will=Math.max(0,S.pc.will-2);float(PL,'-2 will',1)}if(a.fd.sp==='stun'&&R()<0.22&&!PL.st.stun){PL.st.stun=1;float(PL,'STUNNED',1);log('You are frozen rigid.')}}
  return true}
function hurtU(t,n,src,kind){if(t.isPlayer){n=TX.absorb(n,src);if(PL.st.laststand&&S.pc.hp-n<1)n=S.pc.hp-1;S.pc.hp-=n;float(PL,'-'+n,1);PL.flash=0.35;anim(PL,'hurt');shake=4;hud();if(S.pc.hp<=0)playerDeath();return}
  t=CB.redirect(t,src);n=CB.dmgMod(t,n,src,kind);if(t.dead||t.dying)return;t.hp-=n;float(t,'-'+n);t.flash=0.35;CB.phase(t);if(!t.anim||t.anim.k!=='atk')anim(t,'hurt');t.awake=1;if(t.hp<=0)killFoe(t,src)}
function healU(u,n){if(u.isPlayer){S.pc.hp=Math.min(maxHP(),S.pc.hp+n);float(PL,'+'+n,2);hud()}else{u.hp=Math.min(u.maxhp,u.hp+n);float(u,'+'+n,2)}}
function killFoe(f,src){if(f.dead||f.dying)return;TX.onKill(f,src);f.dying=0.001;sfx('foedie');log(`${f.name} is destroyed.`);xp(f.fd.xp);
  setTimeout(()=>{f.dead=1;f.dying=0;if(!f.summoned)es(f).dead=1;_reachCache=null},500);
  if(!f.summoned){if(R()<0.35&&!f.fd.boss){const drop=['tonic','tonic','eelpie','chalk','laughter','smellingsalts'][ri(6)];give(drop)}if(R()<0.5)chits(1+ri(6))}
  if(f.fd.sp==='surge'&&R()<0.5)setTimeout(surge,300);
  if(f.def&&f.def.group){const g=f.def.group;if(!fl('slew_'+g)){sf('slew_'+g);if(g==='tally')rep('ledger',-2);if(g==='choir')rep('choir',-2)}}
  const id=f.id;sf('killed_'+id);
  if(id==='queen'){sq('ink',100);toast('The names bleed back out as grey ink.')}
  if(id==='teethe'){sf('teethe_dead');give('facebook');log('His book of faces falls open in the mud.')}
  if(id==='draft'){sf('draft_dead');sq('main',90);banter("It's... gone. It was you, wasn't it? A bit. I'm sorry.")}
  if(id==='saltmother'){sq('salt',100);sf('salt_killed')}
  if(id==='abbot'){sf('abbot_done');sf('abbot_killed')}
  if(id==='sirnobody'){sf('nobody_killed');give('yspen');give('nobodyblade');toast('The Pen was in his gauntlet all along.')}
  if(id==='watcher'){sf('watcher_dead');sq('main',75);showBanner('The eye closes','The way into the god is clear.')}
  checkCombatEnd()}
function checkCombatEnd(){if(!S.combat)return true;const live=M.ents.filter(e=>e.kind==='foe'&&e.awake&&!e.dead&&!e.dying&&!e.hidden&&cheb(e,PL)<=13);
  if(!live.length){TX.onEnd();S.combat=null;PL.st={};PL.sv={};log('— The fighting stops —');cbar();hud();music(M.def.music);setTimeout(()=>{if(S&&!S.combat)checkAggro()},600);return true}return false}
function playerDeath(){S.combat=null;cbar();MODE='dead';S.coh--;sfx('death');music(M.def.music);
  setTimeout(()=>{if(S.coh<=0){showEnding('erased');return}
    pages([`*You come apart like wet paper. There is a long grey moment, full of the sound of a pen scratching.*`,
      `*Somewhere, something writes you again — a little less carefully than before.*\n\n**Coherence: ${S.coh}**`],()=>{
      const r=S.rest||{map:S.map,x:null};S.pc.hp=maxHP();S.pc.will=maxWill();S.ent=0;
      if(r.map!==M.id){saveMapState();enterMap(r.map,null)}const [x,y]=r.x!=null?[r.x,r.y]:(M.start?[M.start.x,M.start.y]:[PL.x,PL.y]);PL.st={};PL.sv={};placePlayer(x,y);
      for(const e of M.ents)if(e.kind==='foe'){e.awake=0;if(!e.dead)e.hp=Math.min(e.maxhp,e.hp+Math.ceil(e.maxhp/2))}
      M.ents=M.ents.filter(e=>!e.summoned);MODE='play';lore('coherence');hud()})},900)}

// ---------- abilities API (G) ----------
const G={get pc(){return S.pc},get S(){return S},get player(){return PL},roll,stat,
  heal:(u,n)=>{healU(u,n);fx('spark',u);sfx('heal')},hurt:(t,n,src,k)=>{if(t&&!t.dead)hurtU(t,n,src,k)},attack:(a,t,o)=>attackU(a,t,o),
  status:(u,k,n,v)=>{u.st[k]=n;if(v!=null)u.sv[k]=v;if(k==='named'&&u.foe&&CB.WEAK[u.foe]){CB.know(u.foe);log(u.name+': '+CB.weakText(u.foe)+'.')}},float:(u,txt)=>float(u,txt,2),log:t=>log(t),
  save:(t,dc)=>1+ri(20)+(t.fd&&t.fd.boss?5:2)+(TX._haste?2:0)>=dc,
  adjFoes:u=>M.ents.filter(e=>e.kind==='foe'&&!e.dead&&!e.hidden&&cheb(e,u)<=1),
  foesNear:(t,r)=>M.ents.filter(e=>e.kind==='foe'&&!e.dead&&!e.hidden&&cheb(e,t)<=r).sort((a,b)=>cheb(a,t)-cheb(b,t)),
  foesVisible:()=>M.ents.filter(e=>e.kind==='foe'&&!e.dead&&!e.hidden&&isVis(e.x,e.y)),
  nearestFoe:()=>{let b=null,bd=99;for(const e of G.foesVisible()){const d=Math.hypot(e.x-PL.x,e.y-PL.y);if(d<bd){bd=d;b=e}}return b},
  allUnits:()=>[PL,...G.foesVisible()],extraTurn:()=>{if(S.combat){S.combat.acted=false;S.combat.moveLeft=moveAllow();cbar()}},
  flag:(k,v)=>sf(k,v),xp:n=>xp(n),maxWill:()=>maxWill(),addWill:n=>{S.pc.will=Math.min(maxWill(),S.pc.will+n);float(PL,'+'+n+' will',2)},
  chits:n=>chits(n),cleanse:u=>{for(const k of ['stun','burn','blind','confuse','root','named'])delete u.st[k]},
  blink:(u,t)=>{const [x,y]=freeNear(t.x,t.y);u.x=u.rx=x;u.y=u.ry=y;u._from=null;fx('burst',u);computeFOV();_reachCache=null},
  blinkRandom:()=>{for(let i=0;i<30;i++){const x=PL.x+ri(9)-4,y=PL.y+ri(9)-4;if(!blocked(x,y)&&path(PL.x,PL.y,x,y,PL,false,600)){PL.x=PL.rx=x;PL.y=PL.ry=y;computeFOV();break}}}};
function abilities(){return Object.keys(S.pc.ab)}
function abRank(id){return S.pc.ab[id]||0}
function useAbility(id,target){const a=ABIL[id],c=S.combat,r=abRank(id);if(!r)return;const hs=TX.haste(id),cost=a.cost+hs;if(S.pc.will<cost){toast('Not enough Will.');return}
  if(c&&c.acted){toast('You have already acted.');return}
  S.pc.will-=cost;if(hs){float(PL,'RUSHED',1);log('You cast on the run. It costs more and lands worse.')}if(c){c.acted=true;c.sel=null;if(target)c.target=target}
  sfx(a.ent?'bolt':id==='rebuke'||id==='gate'||id==='names'||id==='censure'?'holy':a.tgt==='self'?'heal':'spell');log(`You use ${a.n}${r>1?' ('+['','I','II','III'][r]+')':''}.`);
  anim(PL,'atk',target||null);if(a.fxk&&target)fx(a.fxk,PL,target);else if(a.fxk)fx(a.fxk,PL);else if(a.tgt==='self')fx('spark',PL);
  TX._haste=hs;try{a.fx(G,PL,target,r)}finally{TX._haste=0}
  if(a.ent){addEnt(a.ent);if(R()*100<S.ent*0.8)setTimeout(surge,400)}
  hud();if(c)afterAction()}
function surge(){const s=SURGES[ri(SURGES.length)];showSurge(s[0]);try{s[1](G)}catch(e){}S.ent=Math.max(0,S.ent-40);hud()}

// ---------- levels ----------
function checkLevel(){const p=S.pc;while(p.lvl<XP_T.length&&p.xp>=XP_T[p.lvl]){p.lvl++;const c=CLASSES[p.cls];const g=Math.max(1,Math.ceil(c.hd/2)+ri(Math.ceil(c.hd/2)+1));p.hpBase+=g;
  const sp=Math.max(1,1+Math.max(0,mod(stat('int'))));p.sp+=sp;p.ip=(p.ip||0)+1;if(MARK_LV.includes(p.lvl))p.pm++;p.hp=maxHP();p.will=maxWill();sfx('level');
  showBanner('Level '+p.lvl,'You feel more written.');toast(`+${g} HP · +${sp} skill points · +1 Insight${MARK_LV.includes(p.lvl)?' · choose a Mark':''}`)}
  $('bchar').classList.toggle('glow',!!(p.sp||p.pm||p.ip))}

// ---------- hesper ----------
const HES_IDLE={
  saltmarrow:["The ribs. Every time I look up I expect them to breathe out.","I once wrote an ode to that statue. It didn't respond. Typical critic.","Smell that? Salt, candle-fat and debt. Home.","Do you think the god can feel us walking around in him? I hope it tickles.","The Ledger Hall has no windows on the north side. Nothing they count wants to be seen counted."],
  catacombs:["If I had lungs I would hold my breath.","These walls are made of names. I can hear them mumbling.","Mind the rats. They smile at you, which is the worst thing a rat can do."],
  hush:["Everything here was someone's 'I'll remember that later'.","I just saw my second-best poem float past. I let it go. It was time.","The wind keeps whispering half-sentences. One of them was about you."],
  shore:["The tide comes in twice as often as it should. The sea is breathing for him.","I don't like the gulls here. They're too quiet. Gulls should complain.","Look at the Brow. You could carve a whole city into a frown like that."],
  choir:["The song is inside my wings.","We are inside the head of a god. Please don't think too loudly.","Something outside is listening. I can feel it leaning on the bone."]};
let hesTimer=40;
function hesperLine(){const a=HES_IDLE[M.id]||HES_IDLE.saltmarrow;return a[ri(a.length)]}
function hesperThink(){const m=qs('main');
  if(m<15)return "A gravestone with your name on it, and you're taking it so calmly. I'd have fainted. I DID faint, once, at a reading. My own.";
  if(m<30)return "Magistrates, writs, ribs. Bureaucracy is just theology with better filing.";
  if(m<50)return "A cartographer who maps things that aren't there. I've dated people like that.";
  if(m<60)return "Whatever she tells you, {name}, you've been very real to me. And I'm a moth. I have standards.".replace('{name}',S.pc.name);
  if(m<70)return "So you were dreamt. So what? I was a man, then a rhyme, then a moth. Nobody gets to be just one thing.";
  return "Whatever you choose in there, choose it the way you'd write a last line. Not clever. True.";}
function banter(t){if(!fl('hesper'))return;setTimeout(()=>speech('Hesper',t),900)}

// ---------- UI: HUD, log, toasts ----------
function hud(){if(!S||!S.pc||!S.started)return;const p=S.pc;$('hname').textContent=p.name;$('hlvl').textContent='Level '+p.lvl+(p.sp||p.pm||p.ip?' ✦':'')+' · '+DIFF[S.diff].n;
  const mh=maxHP(),mw=maxWill();p.hp=Math.min(p.hp,mh);p.will=Math.min(p.will,mw);
  $('hpb').style.width=(100*Math.max(0,p.hp)/mh)+'%';$('hpt').textContent=Math.max(0,p.hp)+'/'+mh;
  $('wlb').style.width=(100*p.will/mw)+'%';$('wlt').textContent=p.will+'/'+mw;
  $('enb').style.width=S.ent+'%';$('ent').textContent=S.ent+'%';$('cohv').textContent='◆'.repeat(Math.max(0,S.coh))+'◇'.repeat(Math.max(0,DIFF[S.diff].coh-S.coh));
  if(!hud._p||hud._p!==p.look.v+'|'+S.eq.armor){hud._p=p.look.v+'|'+S.eq.armor;ART.portrait($('hport'),ART.playerPort(p))}
  $('bchar').classList.toggle('glow',!!(p.sp||p.pm||p.ip))}
let logLines=[];
function log(t){logLines.push(t);if(logLines.length>60)logLines.shift();const el=$('log');el.innerHTML=logLines.slice(-4).map(l=>`<div>${esc(l)}</div>`).join('');el.classList.add('show');clearTimeout(log._t);log._t=setTimeout(()=>el.classList.remove('show'),4500)}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;$('toasts').appendChild(d);setTimeout(()=>d.remove(),3200)}
function showBanner(a,b){const el=$('banner');el.innerHTML=`<b>${esc(a)}</b><span>${esc(b||'')}</span>`;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
function showSurge(t){const el=$('surge');el.innerHTML=`<b>Wild Surge</b><span>${esc(t)}</span>`;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');sfx('surge')}
function speech(n,t){const el=$('speech');el.innerHTML=`<b>${esc(n)}</b> ${esc(t)}`;el.classList.add('show');clearTimeout(speech._t);speech._t=setTimeout(()=>el.classList.remove('show'),6500)}
function fade(fn){const f=$('fade');f.classList.add('on');setTimeout(()=>{fn();setTimeout(()=>f.classList.remove('on'),80)},380)}
function cbar(){const el=$('cbar'),inPlay=MODE==='play'&&S&&S.started;if(!S||!S.combat){el.hidden=true;$('bar').hidden=!inPlay;$('track').hidden=!inPlay||$('track').textContent==='';return}
  el.hidden=false;$('bar').hidden=true;$('track').hidden=true;const c=S.combat;
  const ab=abilities().map(id=>{const a=ABIL[id],r=abRank(id);return `<button data-ab="${id}" class="${c.sel===id?'sel':''}" ${S.pc.will<a.cost+TX.haste(id)||c.acted||c.turn!=='player'?'disabled':''}>${esc(a.n)}${r>1?' '+['','I','II','III'][r]:''}<small>${a.cost+TX.haste(id)} will${a.ent?' · +'+a.ent+' ent':''}${TX.castNote(id)}</small></button>`}).join('');
  el.innerHTML=`<div class="cstat">${c.turn==='player'?`Round ${c.round} · Your turn · move ${PL.st.root?0:c.moveLeft} · ${c.acted?'action used':'action ready'}`:'Enemies act…'}${c.sel?' · tap a target':''}</div>${(()=>{const ob=TX.objLine();return ob?`<div class="cstat" style="color:#d8d4c8;margin-top:-3px">${esc(ob)}</div>`:''})()}${(()=>{const sm=CB.summary();return sm?`<div class="cstat" style="color:#9a978f;margin-top:-3px">${esc(sm)}</div>`:''})()}<div class="crow">${ab}${(()=>{const pt=c.turn==='player'?CB.parleyTarget():null;return pt?`<button data-act="parley">Parley<small>${esc(pt.name)}</small></button>`:''})()}<button data-act="citems" ${c.acted||c.turn!=='player'?'disabled':''}>Item<small>uses action</small></button><button data-act="endturn" class="end" ${c.turn!=='player'?'disabled':''}>End turn</button></div>`}

// ---------- dialogue ----------
let DLGST=null;
const matchKey=k=>{const p=S.pc;return p.race===k||p.cls===k||p.creed===k||p.bg===k||!!fl(k)};
function interp(t){const p=S.pc;return t.replace(/\{(\w+)\?([^|}]*)\|([^}]*)\}/g,(m,k,a,b)=>matchKey(k)?a:b)
  .replace(/\{name\}/g,p.name).replace(/\{NAME\}/g,p.name.toUpperCase()).replace(/\{race\}/g,RACES[p.race].n).replace(/\{class\}/g,CLASSES[p.cls].n).replace(/\{bg\}/g,(BACKGROUNDS[p.bg]||{n:''}).n)}
function fmt(t){return esc(interp(t)).split(/\n\n+/).map(par=>'<p>'+par.replace(/\*\*(.+?)\*\*/gs,'<strong>$1</strong>').replace(/\*(.+?)\*/gs,'<em>$1</em>').replace(/\n/g,'<br>')+'</p>').join('')}
function reqOK(r){if(!r)return true;const p=S.pc;for(const k in r){const v=r[k];
  if(k==='race'&&p.race!==v)return false;if(k==='cls'&&p.cls!==v)return false;if(k==='creed'&&p.creed!==v)return false;if(k==='bg'&&p.bg!==v)return false;
  if(k==='flag'&&!fl(v))return false;if(k==='item'&&!has(v))return false;if(k==='lvl'&&p.lvl<v)return false;if(k==='chits'&&S.chits<v)return false;
  if(k==='rep')for(const f in v)if((S.rep[f]||0)<v[f])return false;
  if(STATS.includes(k)&&stat(k)<v)return false;if(k==='sk')for(const s in v)if(skillTotal(s)<v[s])return false}return true}
function reqTag(r){const out=[];for(const k in r){const v=r[k];if(k==='race')out.push(RACES[v].n);else if(k==='cls')out.push(CLASSES[v].n);else if(k==='creed')out.push(CREEDS[v].n);else if(k==='bg')out.push(BACKGROUNDS[v].n);
  else if(STATS.includes(k))out.push(STATN[k]+' '+v);else if(k==='sk')for(const s in v)out.push(SKILLS[s].n+' '+v[s]);else if(k==='chits')out.push(v+' chits');else if(k==='lvl')out.push('Level '+v);
  else if(k==='rep')for(const f in v)out.push({ledger:'Ledger',choir:'Choir',unwritten:'Unwritten'}[f]+' trust '+v[f])}return out.length?'['+out.join(', ')+']':''}
function chance(sk,dc){const need=dc+DF().dc-skillTotal(sk);return Math.max(5,Math.min(95,Math.round((21-need)/20*100)))}
function portFor(ent){if(!ent)return {icon:'book'};let p=ART.PORT[ent.id]||ART.PORT[ent.spr];if(ent.id==='corvin'&&qs('face')===100)p=ART.PORT.corvin2;if(p)return p;
  if(ent.folk){const s=ent.spec;return {seed:ent.def.seed,skin:s.skin,coat:s.coat,coat2:s.coat2,hair:s.hair,hairc:s.hairc,beard:s.beard,hat:s.hat,hood:s.hood,acc:s.acc,scarf:s.scarf,scarfc:s.scarfc,race:s.race,eyes:ent.def.fk==='drowned'?'hollow':null}}
  if(HUM[ent.spr]){const s=HUM[ent.spr];return {seed:7,skin:s.skin,coat:s.coat,hair:s.hair,hairc:s.hairc,hat:s.hat,hood:s.hood}}
  return {icon:ent.kind==='portal'?'stair':ent.kind==='chest'?'chest':'book'}}
// the portrait follows the mood of what is being said: read from the narration, not set by hand
const EXPR=[['angry',/\b(snarl|snaps|snapped|glares?|glaring|scowl|furious|anger|angry|hiss(es)?|spits|bares|slams|growls?|jaw tightens|teeth clenched|livid)\b/],
  ['afraid',/\b(flinch(es)?|pales|goes pale|trembl\w*|shaking|afraid|fear(ful)?|terrif\w*|frighten\w*|backs away|swallows hard|wide-eyed|panic\w*)\b/],
  ['sad',/\b(tears?|weep\w*|cries|crying|sobs?|grief|griev\w*|mourn\w*|eyes are wet|sorrow\w*|bows (his|her|their) head)\b/],
  ['happy',/\b(smiles?|smiling|laugh\w*|grins?|grinning|beams|chuckles?|delight\w*|warmly|brightens)\b/]];
function exprOf(t){t=String(t||'').toLowerCase();for(const [k,re] of EXPR)if(re.test(t))return k;return null}
function openDlg(id,ent){const D=DLG[id];if(!D)return;let node=D.entry?D.entry():(fl('met_'+id)&&D.hub&&D.hub.o.length?'hub':'start');
  DLGST={id,ent,extra:'',port:portFor(ent),ex:null};MODE='dlg';if(PL)PL.path=[];
  ART.portrait($('dport'),DLGST.port);$('dname').textContent=ent?ent.n||ent.name:'';$('dlg').hidden=false;$('bar').hidden=true;$('track').hidden=true;showNode(node);sfx('open')}
function showNode(nid){const D=DLG[DLGST.id];if(nid==='hub'&&D.hub&&!D.hub.o.length)nid='start';let n=D[nid];if(!n){closeDlg();return}
  DLGST.node=nid;sf('met_'+DLGST.id);
  if(n.on)n.on();if(!DLGST)return;const xk='x:'+DLGST.id+':'+nid;if(n.xp&&!fl(xk)){sf(xk);xp(n.xp)}
  const txt=typeof n.t==='function'?n.t():n.t;
  {const ex=n.ex!==undefined?n.ex:exprOf(txt);if(ex!==DLGST.ex&&!DLGST.port.icon){DLGST.ex=ex;ART.portrait($('dport'),ex?Object.assign({},DLGST.port,{expr:ex}):DLGST.port)}}
  $('dtext').innerHTML=(DLGST.extra?`<div class="roll">${esc(DLGST.extra)}</div>`:'')+fmt(txt);DLGST.extra='';
  const opts=(n.o||[]).filter(o=>{try{return !o.if||o.if()}catch(e){return false}});
  if(!opts.length)opts.push({t:'*Leave.*',go:'END'});
  $('dopts').innerHTML=opts.map((o,i)=>{const ok=reqOK(o.req);const fk=failKey(o);const failed=o.chk&&!o.retry&&fl(fk);
    let tag='';if(o.req){const rt=reqTag(o.req);if(rt)tag=`<span class="tag">${esc(rt)}</span> `}
    if(o.chk)tag+=`<span class="tag">${esc(SKILLS[o.chk[0]].n)} ${failed?'· failed':chance(o.chk[0],o.chk[1])+'%'+(TX.wear('opinion')?' · DC '+(o.chk[1]+DF().dc):'')}</span> `;
    return `<button data-o="${i}" ${ok&&!failed?'':'disabled'}>${i+1}. ${tag}${fmt(typeof o.t==='function'?o.t():o.t).replace(/^<p>|<\/p>$/g,'')}</button>`}).join('');
  DLGST.opts=opts;$('dtext').scrollTop=0;$('dbox').scrollTop=0}
function failKey(o){const t=typeof o.t==='function'?'f':o.t;return 'cf:'+DLGST.id+':'+DLGST.node+':'+t.slice(0,30)}
function pickOpt(i){if(!DLGST)return;const o=DLGST.opts[i];if(!o||!reqOK(o.req))return;if(o.chk&&!o.retry&&fl(failKey(o)))return;sfx('click');
  const xk='xo:'+DLGST.id+':'+DLGST.node+':'+i;
  if(o.do)o.do();if(!DLGST)return;if(o.xp&&!fl(xk)){sf(xk);xp(o.xp)}
  let go=typeof o.go==='function'?o.go():o.go;
  if(o.chk){const [sk,dc0,w,f]=o.chk,dc=dc0+DF().dc,r=1+ri(20),tot=r+skillTotal(sk),ok=r===20||(r!==1&&tot>=dc);go=ok?w:f;
    DLGST.extra=`${SKILLS[sk].n} check: rolled ${r} + ${skillTotal(sk)} = ${tot} vs ${dc} — ${ok?'success':'failure'}`;if(ok)xp(15);else if(!o.retry)sf(failKey(o))}
  const ent=DLGST.ent;
  if(!go||go==='END'){closeDlg();return}
  if(go==='TRAVEL'){closeDlg();travel(ent);return}
  if(go.startsWith('TRAVEL:')){const [,m,a]=go.split(':');closeDlg();if(ent&&ent.id&&m==='choir'){S.f.wayEnt=ent.id}travel(null,m,a);return}
  if(go.startsWith('GOTO:')){const tid=go.slice(5);closeDlg();fade(()=>{const t=M.ents.find(e=>e.id===tid);if(t){const [x,y]=freeNear(t.x,t.y);placePlayer(x,y)}});return}
  if(go==='FIGHT'){closeDlg();makeHostile(ent);startCombat();return}
  if(go.startsWith('FIGHT:')){const g=go.slice(6);closeDlg();const t=M.ents.find(e=>e.def.group===g&&!e.dead&&!e.hidden);if(t){makeHostile(t);for(const o of M.ents)if(o.def.group===g&&!o.dead)o.awake=1}startCombat();return}
  if(go.startsWith('SHOP')){const who=go.split(':')[1]||'quillon';closeDlg();openShop(who);return}
  if(go==='REST'){closeDlg();openRest(ent);return}
  if(go.startsWith('ENDING:')){closeDlg();showEnding(go.slice(7));return}
  showNode(go)}
function closeDlg(){$('dlg').hidden=true;DLGST=null;if(MODE==='dlg')MODE='play';refreshConds();cbar();hud();updateTrack();autosaveSoon()}
let _as=null;function autosaveSoon(){clearTimeout(_as);_as=setTimeout(()=>{if(MODE==='play'&&S&&!S.combat)autosave()},1500)}

// ---------- panels ----------
function panel(title,html,tabs){MODE='panel';$('panel').hidden=false;$('ptitle').textContent=title;$('ptabs').innerHTML=tabs||'';$('pbody').innerHTML=html;$('bar').hidden=true;$('track').hidden=true;$('pbody').scrollTop=0}
function closePanel(){$('panel').hidden=true;MODE=S&&S.started?'play':'title';cbar();if(MODE==='title')$('title').hidden=false;else updateTrack()}
let invSel=null,invTab='all';
function openInv(){const slots=[['weapon','Weapon'],['armor','Armour'],['t1','Trinket'],['t2','Trinket']];
  const eq=slots.map(([k,n])=>{const i=S.eq[k];return `<button class="slot ${i?'':'empty'}" data-eqs="${k}"><small>${n}</small>${i?esc(ITEMS[i].n):'—'}</button>`}).join('');
  const CAT={weapon:'w',armor:'a',trinket:'t',use:'c',key:'c'},tabs=['all:All','w:Weapons','a:Armour','t:Trinkets','c:Consumables'].map(q=>{const [k,n]=q.split(':');return `<button data-it="${k}" class="${invTab===k?'sel':''}">${n}</button>`}).join('');
  const list=S.inv.map((x,k)=>[x,k]).filter(([x])=>invTab==='all'||CAT[ITEMS[x.id].slot]===invTab).sort((A,B)=>invTab==='c'?(ITEMS[A[0].id].slot==='key')-(ITEMS[B[0].id].slot==='key'):0).map(([x,k])=>{const it=ITEMS[x.id];return `<button class="item ${invSel===k?'sel':''}" data-inv="${k}"><span>${esc(it.n)}${x.q>1?' ×'+x.q:''}</span><small>${{weapon:'weapon',armor:'armour',trinket:'trinket',use:it.teach?'scroll':'consumable',key:'key item'}[it.slot]}${it.fx?' · relic':''}</small></button>`}).join('')||`<p class="dim">${invTab==='all'?'Your pockets are full of lint and salt.':'Nothing of that kind. Lint, salt.'}</p>`;
  let det='';if(invSel!=null&&S.inv[invSel]){const x=S.inv[invSel],it=ITEMS[x.id];det=`<div class="det"><h3>${esc(it.n)}</h3><p>${esc(it.d)}</p>${itemStats(it)}<div class="row">${
    ['weapon','armor','trinket'].includes(it.slot)?`<button data-act="equip">Equip</button>`:''}${it.slot==='use'&&!it.bomb?`<button data-act="use">${it.teach?'Read':'Use'}</button>`:''}${it.slot!=='key'?`<button data-act="drop">Drop</button>`:''}</div></div>`}
  panel('Inventory',`<div class="eq">${eq}</div><p class="dim">${S.chits} chits · tap an equipped item to take it off</p>${det}<div class="inv">${list}</div>`,tabs)}
function itemStats(it){const s=[];if(it.dmg)s.push(`Damage ${it.dmg[0]}d${it.dmg[1]} + ${STATN[it.st]}`);if(it.ac)s.push('Armour +'+it.ac);if(it.heal)s.push(`Heals ${it.heal[0]}d${it.heal[1]}`);if(it.will)s.push('Restores '+it.will+' Will');if(it.ent)s.push('Entropy '+it.ent);if(it.bomb)s.push(`${it.bomb[0]}d${it.bomb[1]} damage (combat only)`);if(it.teach)s.push('Teaches '+ABIL[it.teach].n);
  if(it.m)for(const k in it.m){if(k==='sk')for(const q in it.m.sk)s.push(SKILLS[q].n+' '+(it.m.sk[q]>0?'+':'')+it.m.sk[q]);else if(STATS.includes(k))s.push(STATN[k]+' '+(it.m[k]>0?'+':'')+it.m[k]);else if(k==='light')s.push('Light +');else s.push({atk:'Attack',dmg:'Damage',ac:'Armour',will:'Will',luck:'All checks'}[k]+' +'+it.m[k])}
  if(it.v&&it.slot!=='key')s.push('Worth '+it.v+' chits');return s.length?`<p class="stats">${esc(s.join(' · '))}</p>`:''}
function equip(k){const x=S.inv[k],it=ITEMS[x.id];let slot=it.slot==='trinket'?(!S.eq.t1?'t1':!S.eq.t2?'t2':'t1'):it.slot;if(S.combat&&S.combat.acted){toast('Not this turn.');return}
  const old=S.eq[slot];S.eq[slot]=x.id;S.inv.splice(k,1);if(old)S.inv.push({id:old,q:1});invSel=null;sfx('click');PL.spec=ART.playerSpec(S.pc);hud();openInv()}
function useItem(k){const x=S.inv[k],it=ITEMS[x.id];
  if(it.bomb){if(!S.combat){toast('Only in combat.');return}const f=G.nearestFoe();if(f){fx('burst',null,f);hurtU(f,roll(it.bomb[0],it.bomb[1]),PL,'fire');sfx('crit')}}
  if(it.teach){if(S.pc.ab[it.teach]){toast('You already know this.');return}learn(it.teach)}
  if(it.heal)healU(PL,roll(it.heal[0],it.heal[1]));if(it.will){S.pc.will=Math.min(maxWill(),S.pc.will+it.will);float(PL,'+will',2)}if(it.ent){S.ent=Math.max(0,S.ent+it.ent);float(PL,'calm',2)}
  if(it.cleanse)G.cleanse(PL);
  if(x.q>1)x.q--;else S.inv.splice(k,1);invSel=null;sfx('drink');hud();if(S.combat){S.combat.acted=true;afterAction()}}
// character
function rankReq(id,r){const a=ABIL[id];if(r===1)return a.lvl;if(r===2)return Math.max(3,a.lvl+2);return Math.max(6,a.lvl+4)}
function openChar(){const p=S.pc,c=CLASSES[p.cls];
  const st=STATS.map(k=>`<div class="st"><small>${STATN[k]}</small><b>${stat(k)}</b><span>${mod(stat(k))>=0?'+':''}${mod(stat(k))}</span></div>`).join('');
  const maxR=Math.min(8,p.lvl+3);
  const sk=Object.keys(SKILLS).map(k=>`<div class="skr"><span>${SKILLS[k].n} <small>(${STATN[SKILLS[k].a].slice(0,3)}) ${esc(SKILLS[k].d)}</small></span><b>${skillTotal(k)>=0?'+':''}${skillTotal(k)}</b><small>rank ${p.sk[k]||0}</small>${p.sp>0&&(p.sk[k]||0)<maxR?`<button data-sk="${k}">+</button>`:''}</div>`).join('');
  const pool=[...new Set([...c.ab,...Object.keys(p.ab)])];
  const ab=pool.map(id=>{const a=ABIL[id],r=p.ab[id]||0,next=r+1,req=next<=3?rankReq(id,next):99,can=p.ip>0&&next<=3&&p.lvl>=req;
    if(!r&&a.taught)return '';
    const rn=r?`<span class="rk">rank ${['','I','II','III'][r]}</span>`:`<span class="rk">unlearned · level ${a.lvl}</span>`;
    return `<div class="abl ${r?'':'unk'}"><b>${esc(a.n)}</b>${rn}<small> · ${a.cost} will${a.ent?', +'+a.ent+' entropy':''}${a.taught?' · taught':''}</small><p>${esc(a.d(Math.max(1,r)))}</p>${r&&r<3?`<p class="dim">Next rank: ${esc(a.d(r+1))} <small>(level ${req})</small></p>`:''}
      <div>${can?`<button data-learn="${id}">${r?'Improve':'Learn'} (1 Insight)</button>`:''}${r&&!S.combat&&a.tgt==='self'?`<button data-useab="${id}">Use</button>`:''}</div></div>`}).join('');
  const marks=p.marks.map(m=>`<div class="ab"><b>${MARKS[m].n}</b><p>${MARKS[m].d}</p></div>`).join('');
  const pm=p.pm>0?`<h3>Choose a Mark</h3><div class="marks">${Object.keys(MARKS).filter(m=>!p.marks.includes(m)).map(m=>`<button data-mark="${m}"><b>${MARKS[m].n}</b><small>${MARKS[m].d}</small></button>`).join('')}</div>`:'';
  const next=XP_T[p.lvl]||null,bg=BACKGROUNDS[p.bg];
  panel('Character',`<div class="chead"><canvas id="cport" class="port"></canvas><div><h2>${esc(p.name)}</h2><p>${RACES[p.race].n} ${c.n} · Level ${p.lvl}</p><p class="dim">${CREEDS[p.creed].n} · ${bg?esc(bg.n):''} · ${DIFF[S.diff].n}</p>
  <div class="xpb"><i style="width:${next?100*(p.xp-XP_T[p.lvl-1])/(next-XP_T[p.lvl-1]):100}%"></i></div><small>${p.xp} XP${next?' · next level at '+next:''}</small></div></div>
  <div class="derived"><div><small>HP</small><b>${p.hp}/${maxHP()}</b></div><div><small>Will</small><b>${p.will}/${maxWill()}</b></div><div><small>Armour</small><b>${pcAC()}</b></div><div><small>Attack</small><b>${pcAtk()>=0?"+":""}${pcAtk()}</b></div><div><small>Weapon</small><b>${weapon().dmg[0]}d${weapon().dmg[1]}${mod(stat(weapon().st))>=0?'+':''}${mod(stat(weapon().st))}</b></div><div><small>Entropy</small><b>${S.ent}%</b></div><div><small>Coherence</small><b>${S.coh}</b></div><div><small>Chits</small><b>${S.chits}</b></div></div>
  ${pm}<h3>Abilities ${p.ip>0?`<span class="pts">${p.ip} Insight to spend</span>`:''}</h3><p class="dim">Insight comes with each level. Learn new abilities or raise known ones to rank II (level 3+) and III (level 6+).</p>${ab}
  <h3>Skills ${p.sp>0?`<span class="pts">${p.sp} points to spend</span>`:''}</h3><div class="skills">${sk}</div>
  <h3>Attributes</h3><div class="stats6">${st}</div>${marks?'<h3>Marks</h3>'+marks:''}<h3>${RACES[p.race].n}</h3><p class="dim">${esc(RACES[p.race].perk)}</p>${bg?`<h3>Memories</h3><p class="dim">${esc(fl('draft_known')?bg.d+' — or so you were written to remember.':bg.d)}</p>`:''}`);
  ART.portrait($('cport'),ART.playerPort(p))}
let jTab='q';
function openJournal(){const tabs=['q:Quests','f:Factions','c:Codex','b:Bestiary'].map(s=>{const [k,n]=s.split(':');return `<button data-jt="${k}" class="${jTab===k?'sel':''}">${n}</button>`}).join('');let h='';
  if(jTab==='q'){const ids=Object.keys(S.q).filter(k=>S.q[k]>0&&QUESTS[k]);const act=ids.filter(k=>S.q[k]<100).sort((a,b)=>a==='main'?-1:b==='main'?1:0),done=ids.filter(k=>S.q[k]>=100);
    const qh=k=>{const qd=QUESTS[k],st=Object.keys(qd.s).map(Number).filter(n=>n<=S.q[k]&&(n<100||n===S.q[k]));const tr=(S.track||'main')===k;
      return `<div class="q ${S.q[k]>=100?'done':''}"><h3>${esc(qd.n)}${tr&&S.q[k]<100?' <small>· tracked</small>':''}</h3>${st.map(n=>`<p>${esc(interp(qd.s[n]))}</p>`).join('')}${S.q[k]<100&&!tr&&qd.g?`<button data-track="${k}">Track</button>`:''}</div>`};
    h=(act.map(qh).join('')||'<p class="dim">Nothing pressing. Suspicious.</p>')+(done.length?'<h3 class="dim">Completed</h3>'+done.map(qh).join(''):'')}
  if(jTab==='f'){const F=[['ledger','The Ledger','Magistrate Thrane, the Ledger Hall'],['choir','The Hollow Choir','Deacon Vesk, the Choir chapel'],['unwritten','The Unwritten','Calla Ashgrave, the printshop on Brine Row']];
    const word=v=>v>=4?'devoted':v>=2?'trusting':v>=0?'neutral':v>=-2?'wary':'hostile';
    h=F.map(([k,n,w])=>`<div class="rep"><span><b>${n}</b><br><small>${w}</small></span><i>${word(S.rep[k]||0)} (${(S.rep[k]||0)>=0?'+':''}${S.rep[k]||0})</i></div>`).join('')+`<p class="dim">What you do is remembered. Factions open doors — and close them.</p>`+(()=>{const fx=[];const r=REACT.r;if(r('ledger')>=3)fx.push('Tallymen will accept that your account is in good standing.');if(r('ledger')<=-3)fx.push('The Ledger has posted a notice about you in the market.');if(r('choir')>=3)fx.push('The drowned acolytes will let you pass in peace, if you ask.');if(r('unwritten')!==0)fx.push(r('unwritten')>0?'Quillon Brass gives you the Unwritten price.':'Quillon Brass charges you extra.');if(r('unwritten')>=3)fx.push('Quillon keeps a few things under the counter for you.');
      const ti=REACT.title();return (ti?`<h3>In the streets</h3><p>They call you <em>${esc(ti)}</em>.</p>`:'')+(fx.length?`<h3>What it means</h3><ul class="dim">${fx.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul>`:'')})()}
  if(jTab==='c')h=S.lore.map(k=>`<details><summary>${esc(LORE[k].n)}</summary><p>${esc(LORE[k].t)}</p></details>`).join('')||'<p class="dim">You know nothing yet. That is not unusual.</p>';
  if(jTab==='b')h=S.seenFoes.map(k=>{const f=FOES[k];return `<details><summary>${esc(f.n)}</summary><p>${esc(f.d)}</p><p class="stats">HP ${Math.round(f.hp*DF().hp)} · Armour ${f.ac} · Attack +${f.atk+DF().atk} · Damage ${f.dmg[0]}d${f.dmg[1]}${f.undead?' · undead':''}${f.rng?' · ranged':''}</p>${CB.known(k)&&CB.weakText(k)?`<p class="stats">${esc(CB.weakText(k))}</p>`:CB.WEAK[k]?'<p class="dim">Weaknesses unknown. Name it, or find out the hard way.</p>':''}</details>`}).join('')||'<p class="dim">You have met nothing hostile. Yet.</p>';
  panel('Journal',h,tabs)}
function openMap(){const planes=(S.visited||[]).map(k=>`<div class="plane ${k===M.id?'here':''}"><b>${esc(PLANES[k].n)}</b><small>${esc(PLANES[k].p)}</small><p>${esc(PLANES[k].d)}</p></div>`).join('');
  panel('Map',`<canvas id="mapc"></canvas><p class="dim">${esc(M.def.n)} — explored areas.${WORLD.sky()?` It is ${WORLD.clockName()}${({clear:'',mist:', misty',rain:', raining',storm:', storming',gale:', a gale blowing',pages:', and pages are falling'})[WORLD.weather().k]||''}.`:' No sky reaches here.'} The white dot is you; the square is your tracked goal; white squares are ways in and out.</p><div class="row">${guideBtns()}</div><h3>Planes visited</h3>${planes}`);
  const c=$('mapc'),sc=Math.max(3,Math.min(7,Math.floor(1100/(M.w+M.h)))),w=(M.w+M.h)*sc/2+8,h=(M.w+M.h)*sc/4+8;c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);
  const pt=(x,y)=>[(x-y)*sc/2+M.h*sc/2+4,(x+y)*sc/4+4];
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){if(!M.seen[y*M.w+x])continue;const t=M.t[y*M.w+x];if(t.void)continue;const [sx,sy]=pt(x,y);
    g.fillStyle=t.w?'#9a9a9a':t.f==='water'?'#141414':t.prop&&t.block?'#6a6a6a':'#3c3c3c';g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+sc/2,sy+sc/4);g.lineTo(sx,sy+sc/2);g.lineTo(sx-sc/2,sy+sc/4);g.fill()}
  for(const e of M.ents){if(e.dead||e.hidden||!M.seen[e.y*M.w+e.x]||e.kind==='foe'||e.kind==='item'||e.folk)continue;const [sx,sy]=pt(e.x,e.y);g.fillStyle=e.kind==='portal'?'#fff':'#bbb';const s=e.kind==='portal'?4:3;g.fillRect(sx-s/2,sy+sc/4-s/2,s,s)}
  const gp=OPT.miniGuide!==false?goalPoint():null;if(gp){const [sx,sy]=pt(gp.x,gp.y);g.strokeStyle='#fff';g.lineWidth=1.5;g.strokeRect(sx-4,sy+sc/4-4,8,8)}
  const [px,py]=pt(PL.x,PL.y);g.fillStyle='#fff';g.beginPath();g.arc(px,py+sc/4,3.5,0,7);g.fill();g.strokeStyle='#000';g.stroke()}
let shopWho='quillon';
function openShop(who){shopWho=who||shopWho;const list=(SHOP[shopWho]||SHOP.quillon).concat(REACT.extraStock(shopWho));const buy=list.filter((v,i,a)=>a.indexOf(v)===i&&ITEMS[v]).map(i=>{const it=ITEMS[i],pr=REACT.price(it,shopWho);return `<button class="item" data-buy="${i}" ${S.chits<pr?'disabled':''}><span>${esc(it.n)}</span><small>${pr} chits</small></button>`}).join('');
  const sell=S.inv.map((x,k)=>{const it=ITEMS[x.id];if(!it.v||it.slot==='key')return '';return `<button class="item" data-sell="${k}"><span>${esc(it.n)}${x.q>1?' ×'+x.q:''}</span><small>sell ${Math.ceil(it.v/2)}</small></button>`}).join('');
  panel(shopWho==='oddny'?'The Second Wind — Bar':'Quillon Brass — Unlikely Things',`<p class="dim">You have ${S.chits} chits.${REACT.priceNote(shopWho)}</p><h3>Buy</h3><div class="inv">${buy}</div><h3>Sell</h3><div class="inv">${sell||'<p class="dim">Nothing worth selling.</p>'}</div>`)}
function openRest(e){if(S.combat)return;MODE='panel';S.rest={map:M.id,x:PL.x,y:PL.y};S.atShrine=1;
  panel(e.n||'Shrine',`<p><em>You sit by the small flame. The wind drops. For a while nothing wants anything from you.</em></p><div class="row"><button data-act="rest">Rest (restore HP & Will, clear Entropy, save)</button></div><p class="dim">If you come apart, you will be rewritten here.</p>`)}
function doRest(){S.pc.hp=maxHP();S.pc.will=maxWill();S.ent=0;S.pc.tmp={};PL.st={};PL.sv={};saveSlot('auto');sfx('rest');closePanel();toast('You rest. Saved.');hud();
  if(fl('hesper')&&R()<0.6)banter(hesperLine())}
function guideBtns(){return `<button data-act="minit">Minimap: ${OPT.mini?'on':'off'}</button><button data-act="guide">Goal marker &amp; arrow: ${OPT.guide!==false?'on':'off'}</button><button data-act="miniguide">Goal on minimap: ${OPT.miniGuide!==false?'on':'off'}</button>`}
function volRow(k,n){return `<div class="slider"><span>${n}</span><input type="range" min="0" max="100" value="${Math.round(OPT.vol[k]*100)}" data-vol="${k}"><b id="vv_${k}">${Math.round(OPT.vol[k]*100)}</b></div>`}
function settingsHTML(){return `<h3>Sound</h3>${volRow('master','Master')}${volRow('music','Music')}${volRow('sfx','Effects')}${volRow('amb','Ambience')}
  <div class="row"><button data-act="snd">Sound: ${OPT.sound!==false?'on':'off'}</button></div>
  <h3>Display</h3><div class="slider"><span>Brightness</span><input type="range" min="70" max="150" value="${Math.round((OPT.bright||1)*100)}" data-opt="bright"><b id="vv_bright">${Math.round((OPT.bright||1)*100)}</b></div>
  <div class="slider"><span>Zoom</span><input type="range" min="70" max="200" value="${Math.round(OPT.zoom*100)}" data-opt="zoom"><b id="vv_zoom">${Math.round(OPT.zoom*100)}</b></div>
  <div class="row"><button data-act="dith">Dithering: ${OPT.dither?'on':'off'}</button><button data-act="fs">Fullscreen</button></div>
  <h3>Map &amp; guidance</h3><div class="row">${guideBtns()}</div>
  <div class="row"><button data-act="looklv">Look: ${LOOKLV[OPT.look]||LOOKLV.all}</button></div>
  <p class="dim">Tip: pinch with two fingers to zoom. Press and hold on someone to see who they are.</p>`}
function openSettings(){panel('Settings',settingsHTML()+`<div class="row"><button data-act="${S&&S.started?'menu':'close'}">Back</button></div>`)}
function openMenu(){const meta=saveMeta();if(!(S&&S.started)){const sl=['auto',1,2,3].map(n=>{const m=meta[n];return `<div class="slotrow"><span>${n==='auto'?'Autosave':'Slot '+n}: ${m?esc(m.name)+' · L'+m.lvl+' · '+esc(m.where)+(m.diff?' · '+DIFF[m.diff].n:''):'empty'}</span><button data-load="${n}" ${m?'':'disabled'}>Load</button></div>`}).join('');panel('Load',sl+`<div class="row"><button data-act="backups">Backups &amp; save files</button><button data-act="import">Import code</button><button data-act="close">Back</button></div>`);return}
  const shrineOnly=DF().shrineOnly;
  const slots=[1,2,3].map(n=>{const m=meta[n];return `<div class="slotrow"><span>Slot ${n}: ${m?esc(m.name)+' · L'+m.lvl+' · '+esc(m.where)+' · '+new Date(m.t).toLocaleString():'empty'}</span><button data-save="${n}" ${S.combat||shrineOnly?'disabled':''}>Save</button><button data-load="${n}" ${m?'':'disabled'}>Load</button></div>`}).join('');
  panel('Menu',`<h3>Save & load</h3>${shrineOnly?'<p class="dim">Godlike: the game saves only when you rest at a shrine.</p>':''}${slots}<div class="slotrow"><span>Autosave: ${meta.auto?esc(meta.auto.name)+' · '+new Date(meta.auto.t).toLocaleString():'none'}</span><button data-load="auto" ${meta.auto?'':'disabled'}>Load</button></div>
  <p class="dim">Saves live in this browser on this device. Backups keep earlier copies; a save file keeps one safe anywhere.</p>
  <div class="row"><button data-act="backups">Backups &amp; save files</button></div>
  ${settingsHTML()}
  <h3>Hesper</h3><div class="row"><button data-act="hes" ${fl('hesper')?'':'disabled'}>Talk to Hesper</button></div>
  <div class="row"><button data-act="quit">Save & quit to title</button></div>`)}

// ---------- saves ----------
const SK='saltmarrow.';
function saveMeta(){try{return JSON.parse(localStorage.getItem(SK+'meta')||'{}')}catch(e){return {}}}
function snapshot(){saveMapState();S.px=PL.x;S.py=PL.y;const c=S.combat;S.combat=null;const d=JSON.stringify(S);S.combat=c;return d}
function saveSlot(n){try{const data=snapshot();localStorage.setItem(SK+'slot'+n,data);backupPush(data);const m=saveMeta();m[n]={name:S.pc.name,lvl:S.pc.lvl,where:PLANES[S.map].n,t:Date.now(),diff:S.diff};localStorage.setItem(SK+'meta',JSON.stringify(m));if(n!=='auto')toast('Saved to slot '+n);return true}catch(e){toast('Could not save on this device.');return false}}
function autosave(){if(S&&S.started&&!S.combat&&!S.ended&&MODE!=='dead'&&(!DF().shrineOnly||S.atShrine))saveSlot('auto')}
function loadSlot(n){try{const d=localStorage.getItem(SK+'slot'+n);if(!d){toast('Nothing saved there.');return}loadData(d)}catch(e){toast('That save could not be read.')}}
function loadData(d){const s=JSON.parse(d);if(!s.pc)throw 0;if(!s.v||s.v<2){toast('That save is from an older version of Saltmarrow and cannot be loaded.');return}
  S=s;S.pc.tmp=S.pc.tmp||{};S.pc.bonusSk=S.pc.bonusSk||{};S.rep=S.rep||{};S.started=1;S.combat=null;M=null;PL=null;
  $('panel').hidden=true;$('title').hidden=true;$('cc').hidden=true;$('pages').hidden=true;MODE='play';enterMap(S.map,'@');$('hud').hidden=false;cbar();hud();toast('Loaded.')}
// rolling backups: every save also keeps a copy; the newest few are kept, at most one per ten minutes after the first
function backupList(){try{return JSON.parse(localStorage.getItem(SK+'baks')||'[]')}catch(e){return []}}
function backupPush(data){try{const L=backupList(),now=Date.now();
  if(L.length&&now-L[0].t<10*60e3){localStorage.setItem(SK+'bak'+L[0].id,data);L[0].t=now;L[0].lvl=S.pc.lvl;L[0].where=PLANES[S.map].n}
  else{const id=(now%1e9).toString(36);localStorage.setItem(SK+'bak'+id,data);L.unshift({id,t:now,name:S.pc.name,lvl:S.pc.lvl,where:PLANES[S.map].n});
    while(L.length>5){const o=L.pop();localStorage.removeItem(SK+'bak'+o.id)}}
  localStorage.setItem(SK+'baks',JSON.stringify(L))}catch(e){}}
function openBackups(){const L=backupList();panel('Backups',`<p class="dim">Saltmarrow keeps copies of your last saves, one every ten minutes of play. You can also download your save as a file and keep it in Files or iCloud.</p>`+
  (L.length?L.map(b=>`<div class="slotrow"><span>${esc(b.name)} · L${b.lvl} · ${esc(b.where)} · ${new Date(b.t).toLocaleString()}</span><button data-bak="${b.id}">Restore</button></div>`).join(''):'<p class="dim">No backups yet. They appear after the next save.</p>')+
  `<div class="row">${S&&S.started?'<button data-act="savefile">Download save file</button>':''}<button data-act="loadfile">Load save file</button></div><div class="row">${S&&S.started?'<button data-act="export">Copy backup code</button>':''}<button data-act="import">Import code</button></div><div class="row"><button data-act="${S&&S.started?'menu':'close'}">Back</button></div>`)}
function saveFile(){try{const blob=new Blob([snapshot()],{type:'application/json'}),a=document.createElement('a'),d=new Date();
  a.href=URL.createObjectURL(blob);a.download=`saltmarrow-${S.pc.name.replace(/[^\w-]+/g,'_')}-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}.json`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Save file made.')}catch(e){toast('Could not make the file here. Use the backup code instead.')}}
function loadFile(){const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json,text/plain';
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{let t=String(r.result).trim();if(t[0]!=='{')t=decodeURIComponent(escape(atob(t)));loadData(t)}catch(e){toast('That file could not be read.')}};r.readAsText(f)};inp.click()}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
function exportCode(){const code=btoa(unescape(encodeURIComponent(snapshot())));panel('Backup code',`<p class="dim">Keep this text somewhere safe. Paste it into Import to restore.</p><textarea id="codeta" readonly>${code}</textarea><div class="row"><button data-act="copycode">Copy</button><button data-act="menu">Back</button></div>`)}
function importCode(){panel('Import',`<p class="dim">Paste a backup code.</p><textarea id="codeta"></textarea><div class="row"><button data-act="doimport">Load it</button><button data-act="${S&&S.started?'menu':'close'}">Back</button></div>`)}

// ---------- pages (intro / endings) ----------
function pages(list,done){MODE='pages';const el=$('pages');el.hidden=false;let i=0;$('track').hidden=true;
  const show=()=>{el.innerHTML=`<div class="pg">${fmt(list[i])}<small>Tap to continue</small></div>`;requestAnimationFrame(()=>el.firstChild.classList.add('in'))};show();
  el.onclick=()=>{sfx('page');i++;if(i>=list.length){el.hidden=true;el.onclick=null;done&&done()}else show()}}
function showEnding(k){S.ended=1;MODE='pages';sfx('end');music('ending');
  if(k==='erased'){pages([`*The last time you come apart, nothing writes you again.*`,`*In the Ossuary yard, the stone that said ${S.pc.name.toUpperCase()} — DIED TOMORROW is, in the morning, simply correct.*`,`**THE END** — Coherence lost.`],toTitle);return}
  const E=ENDINGS[k],epi=typeof buildEpilogue==='function'?buildEpilogue(k):[];
  try{const m=saveMeta();delete m.auto;localStorage.setItem(SK+'meta',JSON.stringify(m));localStorage.removeItem(SK+'slotauto')}catch(e){}
  pages([...E.t,...(epi.length?epi:['*The city goes on, as cities do.*']),`**${E.n}**\n\n*${S.pc.name}, ${RACES[S.pc.race].n} ${CLASSES[S.pc.cls].n}, level ${S.pc.lvl} — ${DIFF[S.diff].n}.*\n\nThank you for playing Saltmarrow.`],toTitle)}
function toTitle(){S=null;M=null;PL=null;MODE='title';$('hud').hidden=true;$('bar').hidden=true;$('cbar').hidden=true;$('panel').hidden=true;$('track').hidden=true;MINI.hidden=true;showTitle()}

// ---------- title ----------
function showTitle(){MODE='title';$('title').hidden=false;$('hud').hidden=true;$('bar').hidden=true;$('track').hidden=true;MINI.hidden=true;const meta=saveMeta();const last=Object.entries(meta).sort((a,b)=>b[1].t-a[1].t)[0];
  $('tcont').hidden=!last;$('tcont').dataset.slot=last?last[0]:'';$('tload').hidden=!last;
  S={pc:{look:{}},maps:{},f:{},q:{},diff:'normal'};M=buildMap('saltmarrow');S=null;spawnParts();music('title')}

// ---------- character creation ----------
let CC=null;
const NAMES=['Ansel','Bryony','Corwen','Dace','Elske','Fenn','Grisel','Hollis','Ines','Jory','Kestrel','Lio','Maud','Nell','Orrin','Petra','Quill','Rook','Sabine','Tamsin','Ulric','Vey','Wren','Yarrow','Zell','Ashe','Brannock','Cass','Dunstan','Emer'];
function newCC(){CC={step:0,name:'',diff:'normal',race:'human',cls:'sellsword',bg:'sailor',creed:'none',base:null,pool:0,stored:null,sk:{},skp:0,
  look:{seed:ri(99999),body:0,hair:2,hairc:0,beard:0,head:0,dress:0,coat:0,acc:0,cloak:1,skin:1,marks:0,v:ri(1e6)}};ccRoll();ccSkillsReset()}
function ccRoll(){const b={};for(const k of STATS){const r=[0,0,0,0].map(()=>1+ri(6)).sort((a,b)=>a-b);b[k]=r[1]+r[2]+r[3]}CC.base=b;CC.pool=0}
function ccSkillsReset(){CC.sk={};for(const s of CLASSES[CC.cls].sk)CC.sk[s]=2;CC.skp=4+(RACES[CC.race].sp||0)}
const CCSTEPS=['Difficulty','Race','Class','Memories','Abilities','Skills','Creed','Appearance','Name'];
function ccFinal(k){return Math.min(18,CC.base[k]+(RACES[CC.race].mods[k]||0))}
function renderCC(){const el=$('cc'),s=CC.step;el.hidden=false;let h=`<div class="cctop"><span>${CCSTEPS.map((n,i)=>`<b class="${i===s?'on':i<s?'done':''}">${n}</b>`).join('')}</span></div><div class="ccbody">`;
  if(s===0)h+=`<h2>How cruel should the dream be?</h2><div class="diffs">${Object.entries(DIFF).map(([k,d])=>`<button data-cc-diff="${k}" class="${CC.diff===k?'sel':''}">${d.n}</button>`).join('')}</div>
    <div class="desc"><p>${esc(DIFF[CC.diff].d)}</p><p class="stats">Enemy health ×${DIFF[CC.diff].hp} · enemy damage ×${DIFF[CC.diff].dmg} · enemy attack ${DIFF[CC.diff].atk>=0?'+':''}${DIFF[CC.diff].atk} · skill checks ${DIFF[CC.diff].dc>=0?'+':''}${DIFF[CC.diff].dc} DC · Coherence ${DIFF[CC.diff].coh}${DIFF[CC.diff].xp>1?' · +20% XP':''}</p><p class="dim">Coherence is how many times you can die and be rewritten before the end. Difficulty cannot be changed later.</p></div>`;
  if(s===1)h+=`<h2>Choose your race</h2><div class="choices">${Object.entries(RACES).map(([k,r])=>`<button data-cc-race="${k}" class="${CC.race===k?'sel':''}">${r.n}</button>`).join('')}</div>
    <div class="desc"><p>${esc(RACES[CC.race].d)}</p><p class="stats">${Object.entries(RACES[CC.race].mods).map(([k,v])=>STATN[k]+' '+(v>0?'+':'')+v).join(' · ')||'No attribute changes'}${RACES[CC.race].ac?' · +2 armour':''}</p><p class="dim">${esc(RACES[CC.race].perk)}</p></div>`;
  if(s===2){const c=CLASSES[CC.cls];h+=`<h2>Choose your calling</h2><div class="choices">${Object.entries(CLASSES).map(([k,c])=>`<button data-cc-cls="${k}" class="${CC.cls===k?'sel':''}">${c.n}</button>`).join('')}</div>
    <div class="desc"><p>${esc(c.d)}</p><p class="dim">${esc(c.tip)}</p><p class="stats">Hit die d${c.hd} · Prime: ${STATN[c.prime]} · Skills: ${c.sk.map(x=>SKILLS[x].n).join(', ')}</p>
    ${c.ab.map(a=>`<p><b>${esc(ABIL[a].n)}</b>${c.start.includes(a)?' <small>(known)</small>':' <small>(learnable from level '+ABIL[a].lvl+')</small>'} — ${esc(ABIL[a].d(1))}</p>`).join('')}</div>`}
  if(s===3){const b=BACKGROUNDS[CC.bg];h+=`<h2>What do you remember?</h2><p class="dim">Your past. Or the past you were given.</p><div class="choices">${Object.entries(BACKGROUNDS).map(([k,b])=>`<button data-cc-bg="${k}" class="${CC.bg===k?'sel':''}">${b.n}</button>`).join('')}</div>
    <div class="desc"><p>${esc(b.d)}</p><p class="stats">${Object.entries(b.sk).map(([k,v])=>SKILLS[k].n+' +'+v).join(' · ')}${b.item?' · starts with '+ITEMS[b.item].n:''}${b.chits?' · +'+b.chits+' chits':''}</p><p class="dim">Some people will recognise what you were. Some doors open for it.</p></div>`}
  if(s===4){const tot=STATS.reduce((a,k)=>a+CC.base[k],0);h+=`<h2>Roll your abilities</h2><p class="dim">Roll as often as you like. Move points between attributes with − and +. Race modifiers are included in the final column. ${esc(CLASSES[CC.cls].n)}s rely on ${STATN[CLASSES[CC.cls].prime]}.</p>
    <div class="abil">${STATS.map(k=>`<div class="arow"><span>${STATN[k]}<br><small>${esc(STATD[k])}</small></span><button data-cc-dn="${k}">−</button><b>${CC.base[k]}</b><button data-cc-up="${k}">+</button><i>${ccFinal(k)} (${mod(ccFinal(k))>=0?'+':''}${mod(ccFinal(k))})</i></div>`).join('')}</div>
    <p class="stats">Total ${tot} · Unassigned points: ${CC.pool}</p><div class="row"><button data-cc-act="roll">Reroll</button><button data-cc-act="store">Store</button><button data-cc-act="recall" ${CC.stored?'':'disabled'}>Recall${CC.stored?' ('+STATS.reduce((a,k)=>a+CC.stored[k],0)+')':''}</button></div>`}
  if(s===5)h+=`<h2>Train your skills</h2><p class="dim">Points left: <b>${CC.skp}</b>. Class skills start at rank 2. Max rank 4. Skill checks roll d20 + rank + attribute modifier.</p><div class="skills">${Object.keys(SKILLS).map(k=>`<div class="skr"><span>${SKILLS[k].n} <small>${esc(SKILLS[k].d)}</small></span><button data-cc-skd="${k}">−</button><b>${CC.sk[k]||0}</b><button data-cc-sku="${k}">+</button></div>`).join('')}</div>`;
  if(s===6)h+=`<h2>What do you believe?</h2><div class="choices">${Object.entries(CREEDS).map(([k,c])=>`<button data-cc-creed="${k}" class="${CC.creed===k?'sel':''}">${c.n}</button>`).join('')}</div><div class="desc"><p>${esc(CREEDS[CC.creed].d)}</p><p class="stats">${Object.entries(CREEDS[CC.creed].sk).map(([k,v])=>SKILLS[k].n+' +'+v).join('')}. Opens unique dialogue.</p></div>`;
  if(s===7){const L=CC.look,opt=(k,label,names)=>`<div class="arow"><span>${label}</span><button data-cc-look="${k}" data-d="-1">‹</button><b>${names[L[k]||0]}</b><button data-cc-look="${k}" data-d="1">›</button></div>`;
    h+=`<h2>Appearance</h2><div class="look"><div class="prev"><canvas id="ccport" class="port big"></canvas><canvas id="ccspr" class="spr"></canvas></div><div>
    ${opt('body','Build',LOOK.body)}${opt('hair','Hair',LOOK.hair)}${opt('hairc','Hair shade',LOOK.hairc)}${opt('beard','Beard',LOOK.beard)}${opt('head','Head',LOOK.head)}${opt('dress','Clothes',LOOK.dress)}${opt('coat','Shade',LOOK.coat)}${opt('acc','Accessory',LOOK.acc)}${opt('cloak','Cloak',LOOK.cloak)}${CC.race==='human'||CC.race==='hollowkin'?opt('skin','Skin',LOOK.skin):''}${opt('marks','Marks',LOOK.marks)}
    <div class="row"><button data-cc-act="face">New face</button><button data-cc-act="rlook">Randomise</button></div></div></div>`}
  if(s===8)h+=`<h2>Name</h2><input id="ccname" maxlength="18" placeholder="Your name" value="${esc(CC.name)}" autocomplete="off"><div class="row"><button data-cc-act="rname">Random name</button></div><div class="desc"><p><b>${RACES[CC.race].n} ${CLASSES[CC.cls].n}</b>, ${CREEDS[CC.creed].n} · ${esc(BACKGROUNDS[CC.bg].n)} · ${DIFF[CC.diff].n}</p><p class="stats">${STATS.map(k=>STATN[k].slice(0,3).toUpperCase()+' '+ccFinal(k)).join(' · ')}</p><p class="stats">${Object.entries(CC.sk).filter(([k,v])=>v).map(([k,v])=>SKILLS[k].n+' '+v).join(' · ')}</p></div>`;
  h+=`</div><div class="ccnav"><button data-cc-act="back">${s===0?'Cancel':'Back'}</button><button data-cc-act="next" class="pri">${s===8?'Begin':'Next'}</button></div>`;el.innerHTML=h;
  if(s===7)ccPreview()}
function ccPC(){return {name:CC.name||'Nameless',race:CC.race,cls:CC.cls,creed:CC.creed,look:CC.look}}
let ccSpec=null;
function ccPreview(){const p=ccPC();ART.portrait($('ccport'),ART.playerPort(p));ccSpec=ART.playerSpec(p)}
function ccAnim(){if(!CC||CC.step!==7||!ccSpec)return;const c=$('ccspr');if(!c)return;c.width=HUMW;c.height=HUMH;const g=c.getContext('2d');const ph=Math.floor(T*2)%8,fr=ph<4?2+Math.floor(T*8)%4:Math.floor(T*1.5)%2;
  const im=ART.humFrame('cc'+CC.look.v,ccSpec,fr,Math.floor(T*5)%4);g.clearRect(0,0,HUMW,HUMH);g.drawImage(im,0,0)}
function ccNext(){const s=CC.step;if(s===4&&CC.pool>0){toast('Assign all points first.');return}if(s===5&&CC.skp>0){toast('Spend your skill points.');return}
  if(s===8){const n=($('ccname').value||'').trim();if(!n){toast('Give yourself a name.');return}CC.name=n;startGame();return}
  CC.step++;if(CC.step===5&&!CC._skset){ccSkillsReset();CC._skset=1}renderCC()}
function startGame(){const c=CLASSES[CC.cls],base={};for(const k of STATS)base[k]=ccFinal(k);const D=DIFF[CC.diff],bg=BACKGROUNDS[CC.bg];
  const ab={};for(const a of c.start)ab[a]=1;
  S={v:2,started:1,diff:CC.diff,pc:{name:CC.name,race:CC.race,cls:CC.cls,creed:CC.creed,bg:CC.bg,base,sk:Object.assign({},CC.sk),bonusSk:{},lvl:1,xp:0,hpBase:c.hd+6,hp:1,will:1,marks:[],look:Object.assign({},CC.look),tmp:{},sp:0,pm:0,ip:0,ab},
    chits:15+(bg.chits||0),inv:[],eq:{weapon:null,armor:null,t1:null,t2:null},map:'saltmarrow',px:0,py:0,f:{},q:{},lore:[],seenFoes:[],maps:{},coh:D.coh,ent:0,rest:null,visited:[],
    rep:{ledger:CC.creed==='ledger'?1:0,choir:CC.creed==='choir'?1:0,unwritten:CC.creed==='unwritten'?1:0},track:'main'};
  for(const i of c.kit){const it=ITEMS[i];if(it.slot==='weapon'&&!S.eq.weapon)S.eq.weapon=i;else if(it.slot==='armor'&&!S.eq.armor)S.eq.armor=i;else{const ex=S.inv.find(x=>x.id===i);if(ex)ex.q++;else S.inv.push({id:i,q:1})}}
  if(bg.item){const it=ITEMS[bg.item];if(it.slot==='trinket')S.eq.t1=bg.item;else S.inv.push({id:bg.item,q:1})}
  S.inv.push({id:'letter',q:1});S.pc.hp=maxHP();S.pc.will=maxWill();
  $('cc').hidden=true;$('title').hidden=true;CC=null;
  pages([`*For three years you have dreamt of a city inside the ribs of a god.*\n\n*Every night the same: white arches over black roofs, lamps that whisper, and a voice under water saying your name — backwards, patiently, as if teaching it to you.*`,
    `*You remember your life before the dream, clearly. ${esc(bg.d.split('.')[0])}. You remember it the way you remember a painting.*`,
    `*Then the letter came. No sender. Grey ink.*\n\n**"Come to the Ossuary of the Ribs. Your stone is ready."**`,
    `*You sold what you owned for passage. Now the ferry bumps against the dock of Saltmarrow. The wind smells of salt and old candles, and far above you, pale as moons, the ribs of Aum the Drowned curve across the sky.*`,
    `*Tap the ground to walk; tap people and things to talk or act. Press and hold to look at something. Pinch to zoom.*\n\n*The arrow at the edge of the screen and the blinking square on the minimap point to your current goal. **Look** shows everything you can interact with nearby.*\n\n*Rest at lamp-shrines to heal and save.*`],()=>{
      M=null;PL=null;enterMap('saltmarrow',null);S.rest={map:'saltmarrow',x:PL.x,y:PL.y};sq('main',1);$('hud').hidden=false;MODE='play';cbar();hud();updateTrack();autosave()})}

// ---------- main loop ----------
let last=performance.now(),shake=0;
function update(dt){T+=dt;
  gustT-=dt;if(gustT<=0){gust=R()<0.3?0.5+R()*0.9:0;gustT=1.5+R()*4}const base=M?M.def.wind:0.8;wind+=((base*(0.55+0.35*Math.sin(T*0.21))+gust*base)-wind)*Math.min(1,dt*1.2);
  audioTick(wind);
  if(tapMark){tapMark.t-=dt*1.5;if(tapMark.t<=0)tapMark=null}
  if(lookT>0)lookT-=dt;
  ccAnim();
  if(MODE==='title'&&M){cam.x=Math.sin(T*0.05)*160+40;cam.y=Math.cos(T*0.04)*90+330;stepParts(dt);return}
  if(!PL||!M)return;
  if(dirtyConds)refreshConds();
  for(const u of [PL,...M.ents]){if(u.anim){u.anim.t+=dt;if(u.anim.t>=u.anim.d)u.anim=null}if(u.flash>0)u.flash-=dt;if(u.dying){u.dying=Math.min(1,u.dying+dt*2)}}
  if(MODE==='play'){const r=stepMover(PL,dt,S.combat?6:5.8);if(r==='done'||(r===false&&pending)){if(pending){const p=pending;pending=null;if(p.attack){if(S.combat&&cheb(p.attack,PL)<=1&&!S.combat.acted)playerAttack(p.attack)}else if(cheb(p,PL)<=1)doInteract(p)}
      if(S.combat&&S.combat.turn==='player')afterMove()}}
  for(const e of M.ents){if((e.path&&e.path.length)||e._from!=null){const r=stepMover(e,dt,e.kind==='foe'?5.5:2.6);if(r==='done'||r===false){if(e._done){const f=e._done;e._done=null;f()}}}}
  if(!S.combat&&MODE!=='dead')for(const e of M.ents){const b=e.def.beh;if(e.kind!=='npc'||e.dead||e.hidden||(e.path&&e.path.length)||e._from!=null)continue;
    if(b==='wander'){e._w=(e._w==null?R()*6:e._w)-dt;if(e._w<=0){e._w=4+R()*6;const [dx,dy]=DIRS[ri(8)],nx=e.x+dx,ny=e.y+dy;if(Math.abs(nx-e.hx)<=2&&Math.abs(ny-e.hy)<=2&&!blocked(nx,ny,e)&&cornerOK(e.x,e.y,dx,dy)&&cheb({x:nx,y:ny},PL)>0)e.path=[[nx,ny]]}}
    else if(b==='march'&&e.def.route){e._w=(e._w==null?1:e._w)-dt;if(e._w<=0){e._w=2.5+R()*2;e._ri=((e._ri||0)+1)%e.def.route.length;const [tx,ty]=e.def.route[e._ri];const p=path(e.x,e.y,tx,ty,e,false,1500);if(p)e.path=p}}}
  // folk barks
  if(!S.combat&&MODE==='play'){update._b=(update._b||6)-dt;if(update._b<=0){update._b=7+R()*9;const near=M.ents.filter(e=>e.folk&&!e.hidden&&isVis(e.x,e.y)&&cheb(e,PL)<=7&&!e.def.singer);if(near.length){folkTalkAmbient(near[ri(near.length)])}}}
  const [wx,wy]=wpos(PL.rx,PL.ry);cam.x+=(wx-cam.x)*Math.min(1,dt*6);cam.y+=(wy-10-cam.y)*Math.min(1,dt*6);if(shake>0){cam.x+=(R()-0.5)*shake;shake=Math.max(0,shake-dt*20)}
  if(fl('hesper')){const tx=wx+Math.sin(T*1.3)*12+8,ty=wy-30+Math.sin(T*2.1)*5;hes.x+=(tx-hes.x)*Math.min(1,dt*3);hes.y+=(ty-hes.y)*Math.min(1,dt*3);
    hesTimer-=dt;if(hesTimer<=0&&!S.combat&&MODE==='play'){hesTimer=80+R()*70;speech('Hesper',hesperLine())}}
  if(!S.combat&&S.ent>0){S._ed=(S._ed||0)+dt;if(S._ed>4){S._ed=0;S.ent--;hud()}}
  miniT-=dt;if(miniT<=0){miniT=0.25;drawMini()}
  stepParts(dt);WORLD.stepLife(dt)}
function folkTalkAmbient(e){if(R()<0.4){const rb=REACT.bark(e);if(rb){bubble(e,rb,4.5);return}}const pool=(fl('act4')&&R()<0.5&&e.def.fk!=='drowned'&&e.def.fk!=='forgotten')?FOLKBARK.act4:FOLKBARK[e.def.fk]||FOLKBARK.market;bubble(e,pool[ri(pool.length)],4.5)}
function afterMove(){if(!S.combat)return;cbar();if(S.combat.acted&&S.combat.moveLeft<=0)setTimeout(()=>{if(S.combat&&S.combat.turn==='player'&&!PL.moving)endPlayerTurn()},350)}
// on slow phones: if a frame takes too long to draw, draw every other frame (the game still updates every frame)
let rEMA=0,rSkip=0;
function frame(now){const dt=Math.min(0.05,(now-last)/1000);last=now;if(ART.flushReq)flushArt(true);
  try{update(dt);if(rEMA>13&&(rSkip^=1)&&MODE!=='title'){}else{const t0=performance.now();render();rEMA=rEMA*0.92+(performance.now()-t0)*0.08}}catch(e){console.error(e)}requestAnimationFrame(frame)}

// ---------- input wiring ----------
const ptrs=new Map();let pinch=null,downInfo=null,longTimer=null;
cv.addEventListener('pointerdown',e=>{audioInit();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:OPT.zoom};downInfo=null;clearTimeout(longTimer);return}
  downInfo={x:e.clientX,y:e.clientY,t:performance.now(),moved:false,long:false};clearTimeout(longTimer);
  longTimer=setTimeout(()=>{if(downInfo&&!downInfo.moved&&MODE==='play'){downInfo.long=true;tapWorld(downInfo.x,downInfo.y,true)}},480)});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const z=Math.max(0.7,Math.min(2,pinch.z*d/pinch.d));if(Math.abs(z-OPT.zoom)>0.02){OPT.zoom=Math.round(z*100)/100;resize()}return}
  if(downInfo&&Math.hypot(e.clientX-downInfo.x,e.clientY-downInfo.y)>14)downInfo.moved=true});
const endPtr=e=>{ptrs.delete(e.pointerId);clearTimeout(longTimer);if(pinch){if(ptrs.size===0){pinch=null;saveOpt()}return}
  if(downInfo&&!downInfo.moved&&!downInfo.long&&MODE==='play')tapWorld(e.clientX,e.clientY);downInfo=null};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);pinch=ptrs.size?pinch:null;downInfo=null});
cv.addEventListener('wheel',e=>{e.preventDefault();OPT.zoom=Math.max(0.7,Math.min(2,OPT.zoom*(e.deltaY<0?1.08:0.93)));resize();saveOpt()},{passive:false});
MINI.addEventListener('click',()=>{if(MODE==='play'&&!S.combat)openMap()});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.vol){OPT.vol[t.dataset.vol]=t.value/100;$('vv_'+t.dataset.vol).textContent=t.value;setVol();saveOpt()}
  if(t.dataset.opt==='bright'){OPT.bright=t.value/100;$('vv_bright').textContent=t.value;saveOpt()}
  if(t.dataset.opt==='zoom'){OPT.zoom=t.value/100;$('vv_zoom').textContent=t.value;resize();saveOpt()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();const d=b.dataset;
  if(d.o!=null){pickOpt(+d.o);return}
  if(d.ab){const a=ABIL[d.ab];if(a.tgt==='self')useAbility(d.ab);else{S.combat.sel=S.combat.sel===d.ab?null:d.ab;cbar()}return}
  if(d.inv!=null){invSel=+d.inv===invSel?null:+d.inv;openInv();return}
  if(d.eqs){const k=d.eqs;if(S.eq[k]){S.inv.push({id:S.eq[k],q:1});S.eq[k]=null;PL.spec=ART.playerSpec(S.pc);hud();openInv()}return}
  if(d.sk){S.pc.sk[d.sk]=(S.pc.sk[d.sk]||0)+1;S.pc.sp--;sfx('click');openChar();hud();return}
  if(d.learn){const id=d.learn,r=S.pc.ab[id]||0;S.pc.ab[id]=r+1;S.pc.ip--;sfx('level');toast((r?'Improved: ':'Learned: ')+ABIL[id].n);openChar();hud();return}
  if(d.mark){S.pc.marks.push(d.mark);S.pc.pm--;if(d.mark==='iron')S.pc.hp+=10;openChar();hud();return}
  if(d.useab){useAbility(d.useab);openChar();return}
  if(d.jt){jTab=d.jt;openJournal();return}
  if(d.it){invTab=d.it;invSel=null;openInv();return}
  if(d.track){S.track=d.track;_goalCache.t=-1;updateTrack();openJournal();return}
  if(d.buy){const it=ITEMS[d.buy],pr=REACT.price(it,shopWho);if(S.chits>=pr){S.chits-=pr;give(d.buy);openShop()}return}
  if(d.sell!=null){const x=S.inv[+d.sell],it=ITEMS[x.id];S.chits+=Math.ceil(it.v/2);sfx('coin');if(x.q>1)x.q--;else S.inv.splice(+d.sell,1);openShop();return}
  if(d.save){saveSlot(+d.save);openMenu();return}
  if(d.load){loadSlot(d.load);return}
  if(d.bak){try{const t=localStorage.getItem(SK+'bak'+d.bak);if(!t){toast('That backup is gone.');return}loadData(t)}catch(e){toast('That backup could not be read.')}return}
  if(d.ciu!=null){const k=+d.ciu;closePanel();useItem(k);return}
  if(d.ccDiff){CC.diff=d.ccDiff;renderCC();return}if(d.ccRace){CC.race=d.ccRace;CC._skset=0;renderCC();return}if(d.ccCls){CC.cls=d.ccCls;CC._skset=0;renderCC();return}if(d.ccCreed){CC.creed=d.ccCreed;renderCC();return}if(d.ccBg){CC.bg=d.ccBg;renderCC();return}
  if(d.ccUp){if(CC.pool>0&&CC.base[d.ccUp]<18){CC.base[d.ccUp]++;CC.pool--;renderCC()}return}
  if(d.ccDn){if(CC.base[d.ccDn]>3){CC.base[d.ccDn]--;CC.pool++;renderCC()}return}
  if(d.ccSku){const k=d.ccSku;if(CC.skp>0&&(CC.sk[k]||0)<4){CC.sk[k]=(CC.sk[k]||0)+1;CC.skp--;renderCC()}return}
  if(d.ccSkd){const k=d.ccSkd,min=CLASSES[CC.cls].sk.includes(k)?2:0;if((CC.sk[k]||0)>min){CC.sk[k]--;CC.skp++;renderCC()}return}
  if(d.ccLook){const k=d.ccLook,n=LOOK[k].length;CC.look[k]=((CC.look[k]||0)+(+d.d)+n)%n;CC.look.v=ri(1e6);renderCC();return}
  if(d.ccAct){const a=d.ccAct;if(a==='next')ccNext();if(a==='back'){if(CC.step===0){$('cc').hidden=true;CC=null;showTitle()}else{CC.step--;renderCC()}}
    if(a==='roll'){ccRoll();renderCC()}if(a==='store'){CC.stored=Object.assign({},CC.base);renderCC()}if(a==='recall'&&CC.stored){CC.base=Object.assign({},CC.stored);CC.pool=0;renderCC()}
    if(a==='face'){CC.look.seed=ri(99999);CC.look.v=ri(1e6);renderCC()}
    if(a==='rlook'){for(const k in LOOK)CC.look[k]=ri(LOOK[k].length);CC.look.seed=ri(99999);CC.look.v=ri(1e6);renderCC()}
    if(a==='rname'){CC.name=NAMES[ri(NAMES.length)];renderCC()}return}
  const act_=d.act;if(!act_)return;sfx('click');
  switch(act_){
    case 'new':$('title').hidden=true;newCC();renderCC();break;
    case 'cont':loadSlot($('tcont').dataset.slot);break;
    case 'load':openMenu();break;
    case 'settings':$('title').hidden=true;openSettings();break;
    case 'look':if(OPT.look!=='off')lookT=4;break;
    case 'looklv':{const o=['all','nosecret','off'];OPT.look=o[(o.indexOf(OPT.look)+1)%3];saveOpt();applyLookOpt();toast('Look: '+LOOKLV[OPT.look]+'.');S&&S.started?openMenu():openSettings();break}
    case 'inv':invSel=null;openInv();break;case 'char':openChar();break;case 'jour':openJournal();break;case 'map':openMap();break;case 'menu':openMenu();break;
    case 'close':closePanel();break;
    case 'equip':equip(invSel);break;case 'use':useItem(invSel);if(MODE==='panel')openInv();break;
    case 'drop':{const x=S.inv[invSel];if(x.q>1)x.q--;else S.inv.splice(invSel,1);invSel=null;openInv();break}
    case 'parley':if(S.combat&&S.combat.turn==='player'&&!PL.moving)CB.parley();break;
    case 'endturn':if(S.combat&&S.combat.turn==='player'&&!PL.moving){PL.path=[];endPlayerTurn()}break;
    case 'citems':openCItems();break;
    case 'rest':doRest();break;
    case 'snd':OPT.sound=OPT.sound===false;saveOpt();audioInit();setVol();S&&S.started?openMenu():openSettings();break;
    case 'dith':OPT.dither=!OPT.dither;saveOpt();S&&S.started?openMenu():openSettings();break;
    case 'minit':OPT.mini=!OPT.mini;saveOpt();toast('Minimap '+(OPT.mini?'on':'off')+'.');if($('mapc'))openMap();else S&&S.started?openMenu():openSettings();break;
    case 'guide':case 'miniguide':{const k=d.act==='guide'?'guide':'miniGuide';OPT[k]=OPT[k]===false;saveOpt();toast(k==='guide'?`Goal marker ${OPT.guide?'on':'off'}.`:`Minimap goal ${OPT.miniGuide?'on':'off'}.`);
      if($('mapc'))openMap();else S&&S.started?openMenu():openSettings();break}
    case 'fs':goFS();break;
    case 'export':exportCode();break;case 'backups':openBackups();break;case 'savefile':saveFile();break;case 'loadfile':loadFile();break;case 'import':importCode();break;
    case 'copycode':{const ta=$('codeta');ta.select();(navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).then(()=>toast('Copied.')).catch(()=>{try{document.execCommand('copy');toast('Copied.')}catch(e){toast('Select the text and copy it by hand.')}});break}
    case 'doimport':try{loadData(decodeURIComponent(escape(atob($('codeta').value.trim()))))}catch(e){toast('That code could not be read.')}break;
    case 'hes':closePanel();openDlg('hesper',{n:'Hesper Vaunt',id:'hesper',spr:'hesper'});break;
    case 'quit':autosave();toTitle();break;
  }});
function openCItems(){const list=S.inv.map((x,k)=>{const it=ITEMS[x.id];if(it.slot!=='use'||it.teach)return '';return `<button class="item" data-ciu="${k}"><span>${esc(it.n)}${x.q>1?' ×'+x.q:''}</span><small>${esc(itemStats(it).replace(/<[^>]+>/g,''))}</small></button>`}).join('');
  panel('Use an item',`<div class="inv">${list||'<p class="dim">Nothing usable.</p>'}</div>`)}
function goFS(){const el=document.documentElement;const f=el.requestFullscreen||el.webkitRequestFullscreen;if(f){try{const p=f.call(el);if(p&&p.catch)p.catch(()=>toast('Fullscreen is not allowed here. On iPhone, use Share → Add to Home Screen.'))}catch(e){toast('Fullscreen is not allowed here.')}}else toast('On iPhone, use Share → Add to Home Screen for fullscreen.')}
document.addEventListener('keydown',e=>{if(MODE==='dlg'&&/^[1-9]$/.test(e.key))pickOpt(+e.key-1);if(e.key==='Escape'&&MODE==='panel')closePanel();if(MODE==='pages'&&(e.key===' '||e.key==='Enter'))$('pages').click();
  if(MODE==='play'&&S&&S.combat&&e.key==='e')$('cbar').querySelector('.end')?.click();if(MODE==='play'&&e.key==='l'&&OPT.look!=='off')lookT=4});
addEventListener('pagehide',()=>{try{if(S&&S.started&&MODE!=='pages')autosave()}catch(e){}audioPause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{if(S&&S.started)autosave()}catch(e){}audioPause()}else{flushArt();audioResume()}});
addEventListener('pageshow',()=>{flushArt();audioResume()});addEventListener('blur',()=>audioPause());addEventListener('focus',()=>{if(!document.hidden)audioResume()});

resize();applyLookOpt();showTitle();requestAnimationFrame(frame);

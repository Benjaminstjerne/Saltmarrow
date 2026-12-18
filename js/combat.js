// ===== COMBAT DEPTH: intents, guards, weaknesses, combos, boss phases, parley =====
// Everything here lives in S.combat (never saved) or in optional new keys (S.weak) so old saves load untouched.
const CB={};
// ---- weaknesses & resistances, by damage kind ----
// kinds: blade (weapons), knife, fire, holy, verse, static, surge, lien, bargain
CB.KIND={blade:'blades',knife:'knives',fire:'fire',holy:'holy light',verse:'verse',static:'the Static',surge:'surges',lien:'liens',bargain:'bargains'};
CB.WEAK={
  grinrat:{w:['fire'],r:[]}, bonecrab:{w:['static'],r:['blade','knife']}, saltghoul:{w:['holy','fire'],r:['lien']},
  inkworm:{w:['fire'],r:['verse']}, inkqueen:{w:['fire'],r:['verse']}, saltmother:{w:['verse','holy'],r:['blade']},
  boneabbot:{w:['static'],r:['holy']}, forgetting:{w:['verse'],r:['blade','knife']}, heron:{w:['static'],r:[]},
  sirnobody:{w:['verse'],r:['blade','knife']}, tallyman:{w:['static'],r:['knife','bargain']}, acolyte:{w:['static'],r:['holy']},
  unravelled:{w:['holy'],r:['static','surge']}, choirspawn:{w:['verse'],r:['surge']}, paleeye:{w:['knife','fire'],r:['static']},
  watcher:{w:['verse'],r:['static']}, teethe:{w:['holy'],r:['bargain','verse']}, draft:{w:['verse'],r:[]}};
CB.weakText=f=>{const W=CB.WEAK[f];if(!W)return '';const a=W.w.map(k=>CB.KIND[k]),b=W.r.map(k=>CB.KIND[k]);return (a.length?'Weak to '+a.join(' and '):'')+(b.length?(a.length?'; resists ':'Resists ')+b.join(' and '):'')};
CB.know=f=>{S.weak=S.weak||{};if(!S.weak[f]){S.weak[f]=1}};
CB.known=f=>!!(S.weak&&S.weak[f]);
const cbFoes=()=>M.ents.filter(e=>e.kind==='foe'&&e.awake&&!e.dead&&!e.dying&&!e.hidden);
const onWater=u=>{const t=T_(u.x,u.y);return !!(t&&(t.f==='water'||t.f==='shallow'||t.f==='wet'))};
CB.hz=()=>S.combat?(S.combat.hz||(S.combat.hz={})):{};
CB.tele=()=>S.combat?(S.combat.tele||(S.combat.tele=[])):[];

// ---- damage modifier: called by hurtU for every hit on a foe ----
CB.dmgMod=(t,n,src,kind)=>{if(t.isPlayer||!t.fd)return n;const k=kind||(src&&src.isPlayer?'blade':null);if(!k)return n;const W=CB.WEAK[t.foe];let m=1;
  if(W&&W.w.includes(k)){m=t.st.named?2:1.5;float(t,t.st.named?'EXPOSED':'WEAK',1);if(!CB.known(t.foe)){CB.know(t.foe);log(`${t.name} is weak to ${CB.KIND[k]}.`)}}
  else if(W&&W.r.includes(k)){m=0.5;float(t,'resists');if(!CB.known(t.foe)){CB.know(t.foe);log(`${t.name} shrugs off ${CB.KIND[k]}.`)}}
  if(CB._chain)return Math.max(1,Math.round(n*m));
  // combos
  if(k==='static'&&(onWater(t)||WORLD.wet()>0.5)){const adj=cbFoes().filter(o=>o!==t&&cheb(o,t)<=1);if(adj.length){float(t,'ARC',1);log('The Static leaps through the wet.');CB._chain=1;for(const o of adj){fx('bolt',t,o);hurtU(o,Math.ceil(n*m/2),src,'static')}CB._chain=0}}
  if(k==='verse'&&t.st.confuse){const adj=cbFoes().filter(o=>o!==t&&cheb(o,t)<=1&&!o.st.confuse);if(adj.length){float(t,'ECHO',1);log('The words echo into its neighbours.');for(const o of adj){o.st.confuse=1;float(o,'CONFUSED')}}}
  if(k==='fire'){const h=CB.hz();const ink=Object.keys(h).filter(q=>h[q].k==='ink');if(ink.length&&ink.some(q=>{const [x,y]=q.split(',').map(Number);return cheb({x,y},t)<=1})){CB.ignite(src)}}
  return Math.max(1,Math.round(n*m))};
CB.ignite=src=>{const h=CB.hz();const tiles=Object.keys(h).filter(q=>h[q].k==='ink');if(!tiles.length)return;log('The ink catches. It burns the way old letters burn: fast and bright.');sfx('crit');
  CB._chain=1;for(const q of tiles){const [x,y]=q.split(',').map(Number);delete h[q];fx('burst',null,{rx:x,ry:y});const u=PL.x===x&&PL.y===y?PL:entAt(x,y);if(u&&(u===PL||u.kind==='foe'))hurtU(u,roll(1,6)+1,src,'fire')}CB._chain=0};
// a stunned foe cannot dodge: melee hits shatter
CB.preAttack=(a,t,o)=>{if(a.isPlayer&&t&&!t.isPlayer&&t.st&&t.st.stun){o=Object.assign({},o,{auto:1,mult:(o.mult||1)*1.5});float(t,'SHATTER',1)}return o};
// guards take blows meant for their wards
CB.redirect=(t,src)=>{if(!S.combat||t.isPlayer||!src||!src.isPlayer||CB._chain)return t;const g=cbFoes().find(o=>o.guarding===t&&o!==t&&cheb(o,t)<=1&&!o.st.stun&&!o.st.confuse&&o._icpt!==S.combat.round);
  if(!g)return t;g._icpt=S.combat.round;float(t,'GUARDED');log(`${g.name} takes the blow meant for ${t.name}.`);fx('spark',g);return g};

// ---- intents: every awake foe shows what it means to do next ----
CB.plan=()=>{if(!S.combat)return;const foes=cbFoes();for(const f of foes){if(f.guarding&&(f.guarding.dead||cheb(f,f.guarding)>1))f.guarding=null;f.intent=CB.decide(f,foes)}};
CB.decide=(f,foes)=>{if(f.st.stun)return 'stun';if(f.st.confuse)return 'confused';const nc=(f.cd||0)+1,sp=f.fd.sp,d=cheb(f,PL);
  if(sp==='summon'&&nc%3===0&&M.ents.filter(e=>e.summoned&&!e.dead).length<4)return 'summon';
  if(sp==='heal'&&nc%3===0&&foes.some(e=>e.hp<e.maxhp*0.7&&cheb(e,f)<=5))return 'heal';
  if(f.fd.boss&&CB.BOSS[f.foe]){const ph2=f.hp<=f.maxhp/2,busy=CB.tele().some(t=>t.src===f);if(!busy&&(ph2||nc%2===0))return 'tele'}
  if(!f.fd.boss){
    // protect a weaker friend the player is closing on
    const tough=f.fd.ac>=14||f.maxhp>=20;if(tough&&d>1){const w=foes.filter(o=>o!==f&&!o.fd.boss&&cheb(o,f)<=5&&(o.fd.rng>1||o.fd.sp==='heal'||o.hp/o.maxhp<0.55)&&cheb(o,PL)<=4&&!foes.some(g=>g.ward===o&&g!==f)).sort((a,b)=>cheb(a,PL)-cheb(b,PL))[0];
      if(w&&((f.id.length+(f.cd||0))%3!==0)){f.ward=w;return 'guard'}}
    if((f.fd.rng||1)<=1&&f.fd.dmg[1]>=8&&d<=2&&hash(f.x,f.y,(S.combat.round||0)+(f.cd||0))<0.33)return 'heavy'}
  f.ward=null;return (f.fd.rng||1)>1?'shoot':'atk'};
CB.INTENT={atk:'will attack',shoot:'will shoot',guard:'will guard',heavy:'winds up a crushing blow',summon:'will call for help',heal:'will mend an ally',tele:'is gathering something',stun:'is stunned',confused:'is confused'};
CB.summary=()=>{if(!S.combat)return '';const foes=cbFoes().filter(f=>isVis(f.x,f.y));const tg=S.combat.target;const imp=foes.filter(f=>['guard','heavy','tele','summon','heal'].includes(f.intent));
  if(tg&&!tg.dead&&tg.intent&&!imp.includes(tg))imp.unshift(tg);return imp.slice(0,2).map(f=>f.name+' '+(f.intent==='guard'&&f.ward?'will guard '+f.ward.name:f.intent==='tele'&&CB.BOSS[f.foe]?CB.BOSS[f.foe].warn:CB.INTENT[f.intent]||'')).join(' · ')};

// ---- executing intents on the foe's turn; returns true if handled ----
CB.turn=(f,done)=>{const it=f.intent;f.intent=null;f.guarding=null;
  if(it==='guard'&&f.ward&&!f.ward.dead&&!f.ward.hidden){const w=f.ward;if(cheb(f,w)<=1||f.st.root){f.guarding=w;float(f,'GUARDS');setTimeout(done,250);return true}
    let p=path(f.x,f.y,w.x,w.y,f,true,3000);if(!p){return false}p=p.slice(0,f.fd.spd);const k=p.findIndex(([x,y])=>Math.max(Math.abs(x-w.x),Math.abs(y-w.y))<=1);if(k>=0)p=p.slice(0,k+1);
    f.path=p;f._done=()=>{if(cheb(f,w)<=1){f.guarding=w;float(f,'GUARDS');log(`${f.name} moves to shield ${w.name}.`)}setTimeout(done,150)};if(!p.length){const fn=f._done;f._done=null;fn()}return true}
  if(it==='heavy'){if(cheb(f,PL)<=1){setTimeout(()=>{float(f,'CRUSH',1);attackU(f,PL,{mult:2,atk:1});shake=7;setTimeout(done,500)},250);return true}
    float(f,'overreaches');log(`${f.name} swings at where you were.`);let p=path(f.x,f.y,PL.x,PL.y,f,true,3000);if(p){f.path=p.slice(0,Math.max(1,f.fd.spd-1));f._done=()=>setTimeout(done,120)}else setTimeout(done,200);return true}
  if(it==='tele'&&CB.BOSS[f.foe]){const B=CB.BOSS[f.foe];const tiles=B.tiles(f).filter(([x,y])=>{const t=T_(x,y);return t&&!t.void});
    if(tiles.length){CB.tele().push({src:f,tiles,dmg:B.dmg,kind:B.kind,name:B.name,after:B.after});float(f,B.name.toUpperCase());log(B.cast(f));sfx('combat')}
    if(B.move&&cheb(f,PL)>1){return false}setTimeout(done,450);return true}
  return false};
// telegraphed blows land at the start of the enemies' turn: one turn to get out of the way
CB.resolve=()=>{const T=CB.tele();if(!T.length)return;const list=T.splice(0);for(const tl of list){const f=tl.src;if(f.dead||f.dying)continue;let hitAny=false;
    for(const [x,y] of tl.tiles){fx('burst',null,{rx:x,ry:y});if(PL.x===x&&PL.y===y){hurtU(PL,roll(tl.dmg[0],tl.dmg[1]),f,tl.kind);hitAny=true}
      const e=M.ents.find(o=>o.kind==='foe'&&!o.dead&&!o.dying&&!o.hidden&&o!==f&&o.x===x&&o.y===y);if(e){CB._chain=1;hurtU(e,roll(tl.dmg[0],tl.dmg[1]),f,tl.kind);CB._chain=0;float(e,'caught')}}
    if(!hitAny)log(`The ${tl.name.toLowerCase()} finds only empty ground.`);if(tl.after)tl.after(f,tl);if(S.pc.hp<=0)return}
  sfx('hit');shake=5};
// hazards that linger (ink pools)
CB.playerTurn=()=>{const h=CB.hz();for(const q in h){if(--h[q].t<=0)delete h[q]}const q=PL.x+','+PL.y;if(h[q]&&h[q].k==='ink'&&S.pc.will>0&&!TX.wear('brolly')&&!TX.noDrain()){S.pc.will=Math.max(0,S.pc.will-2);float(PL,'-2 will',1);log('The ink drinks at your Will.')}};
CB.phase=t=>{if(!t.fd||!t.fd.boss||t._ph2||t.hp>t.maxhp/2||t.hp<=0)return;t._ph2=1;const B=CB.BOSS[t.foe];if(B){showBanner(t.name,B.ph2);log(B.ph2);sfx('combat');if(B.onPh2)B.onPh2(t)}};

// ---- boss patterns: each uses the ground, and the player can use it back ----
const lineFrom=(f,tx,ty,len)=>{const out=[];let dx=Math.sign(tx-f.x),dy=Math.sign(ty-f.y);if(!dx&&!dy)dx=1;let x=f.x,y=f.y;
  // walk a bresenham line through the target and beyond; walls and solid props stop it (hide behind them)
  const ddx=Math.abs(tx-f.x),ddy=Math.abs(ty-f.y);let err=ddx-ddy;for(let i=0;i<len;i++){const e2=2*err;if(e2>-ddy){err-=ddy;x+=dx}if(e2<ddx){err+=ddx;y+=dy}const t=T_(x,y);if(!t||t.opaque||(t.block&&!(PL.x===x&&PL.y===y)&&!entAt(x,y)))break;out.push([x,y])}return out};
const around=(cx_,cy_,r)=>{const o=[];for(let y=cy_-r;y<=cy_+r;y++)for(let x=cx_-r;x<=cx_+r;x++){const t=T_(x,y);if(t&&!t.block)o.push([x,y])}return o};
const cross=(x,y)=>[[x,y],[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>{const t=T_(a,b);return t&&!t.block});
CB.BOSS={
  inkqueen:{name:'Ink flood',warn:'is about to spill ink',kind:'lien',dmg:[2,4],tiles:f=>around(PL.x+ri(3)-1,PL.y+ri(3)-1,1),cast:f=>`${f.name} heaves. Black ink wells up around you.`,
    after:(f,tl)=>{const h=CB.hz();for(const [x,y] of tl.tiles)h[x+','+y]={k:'ink',t:4}},ph2:'The Ink-Queen splits her own belly and the floor goes black. Fire would take it.',onPh2:f=>{const h=CB.hz();for(const [x,y] of around(f.x,f.y,2))h[x+','+y]={k:'ink',t:5}}},
  saltmother:{name:'Salt spires',warn:'is raising salt from the floor',kind:'lien',dmg:[2,6],tiles:f=>{const o=[[PL.x,PL.y]];for(let i=0;i<(f._ph2?7:4);i++){const x=PL.x+ri(5)-2,y=PL.y+ri(5)-2,t=T_(x,y);if(t&&!t.block)o.push([x,y])}return o},
    cast:f=>'Crystal creaks under the floor around you.',ph2:'The Salt-Mother weeps. Her children crowd close to shield her.',onPh2:f=>{for(const o of cbFoes())if(o!==f&&cheb(o,f)<=6){o.ward=f;o.intent='guard'}}},
  boneabbot:{name:'Bone rain',warn:'is calling down the ossuary',kind:'blade',dmg:[2,6],tiles:f=>{const o=around(PL.x,PL.y,1);if(f._ph2)o.push(...around(PL.x+ri(5)-2,PL.y+ri(5)-2,1));return o},
    cast:f=>'The Abbot lifts his hands. Above you, the walls of skulls begin to loosen.',ph2:'The Bone-Abbot steps back among his pews. The ceiling is his now.'},
  sirnobody:{name:'Lance charge',warn:'lowers his lance',kind:'blade',dmg:[3,6],move:0,tiles:f=>{if(cheb(f,PL)<=2){let best=null,bs=-1;for(let i=0;i<60;i++){const x=f.x+ri(11)-5,y=f.y+ri(11)-5,dd=cheb({x,y},PL);if(dd<3||dd>6||blocked(x,y,f)||!los(x,y,PL.x,PL.y))continue;const sc=dd+R();if(sc>bs){bs=sc;best=[x,y]}}
      if(best){f.x=f.rx=best[0];f.y=f.ry=best[1];f.path=[];fx('burst',f);_reachCache=null;log('Sir Nobody wheels away across the shallows to take a run at you.')}}return lineFrom(f,PL.x,PL.y,9)},cast:f=>'Sir Nobody lowers his lance and fixes on you. Get out of the line — or put something solid in it.',
    after:(f,tl)=>{let end=null;for(const [x,y] of tl.tiles){if(blocked(x,y,f))break;end=[x,y]}if(end){f.path=[];f.x=f.rx=end[0];f.y=f.ry=end[1];fx('burst',f);_reachCache=null}},ph2:'Sir Nobody\'s helm cracks. There is no one inside, and that no one is angry.'},
  watcher:{name:'Lidless gaze',warn:'is opening wider',kind:'static',dmg:[3,6],tiles:f=>{const a=lineFrom(f,PL.x,PL.y,13);if(f._ph2){const b=lineFrom(f,PL.x+(ri(2)?2:-2),PL.y+(ri(2)?2:-2),13);a.push(...b)}return a},
    cast:f=>'The vast eye fixes on you. A line of grey light crawls across the sand — anything solid between you will block it.',ph2:'The Watcher splits its gaze in two.'},
  teethe:{name:'Snap',warn:'is grinning wider',kind:'bargain',dmg:[2,6],tiles:f=>around(f.x,f.y,1).concat(f._ph2?cross(PL.x,PL.y):[]),cast:f=>'Mr. Teethe\'s smile opens all the way back to his ears.',
    after:f=>{for(let i=0;i<30;i++){const x=f.x+ri(11)-5,y=f.y+ri(11)-5;if(!blocked(x,y,f)&&cheb({x,y},PL)>2){f.x=f.rx=x;f.y=f.ry=y;f.path=[];fx('burst',f);log('Mr. Teethe is suddenly somewhere else, tipping his hat.');break}}_reachCache=null},
    ph2:'Mr. Teethe stops smiling. That is worse.'},
  draft:{name:'Echo',warn:'is copying your stance',kind:'surge',dmg:[2,8],tiles:f=>{const o=cross(PL.x,PL.y);if(f._ph2&&f._lastPl)o.push(...cross(f._lastPl[0],f._lastPl[1]));f._lastPl=[PL.x,PL.y];return o},
    cast:f=>'The Other Draft mirrors you exactly. The air where you stand goes thin.',ph2:'The Other Draft starts to move a moment before you do.'}};

// ---- drawing: intent glyphs, guard links, telegraphed tiles, ink ----
const GL={atk:['..#..','..#..','..#..','.###.','..#..'],shoot:['.###.','#...#','#.#.#','#...#','.###.'],guard:['#####','#...#','#...#','.#.#.','..#..'],heavy:['#.#..','#.#..','#.#..','.....','#.#..'],
  summon:['..#..','.#.#.','#.#.#','.#.#.','..#..'],heal:['.....','..#..','.###.','..#..','.....'],tele:['#...#','.#.#.','..#..','.#.#.','#...#'],stun:['####.','..#..','.#...','####.','.....'],confused:['.##..','#..#.','..#..','.....','..#..']};
function glyph(g,x,y,k){const P=GL[k];if(!P)return;g.fillStyle='#000';g.fillRect(x-1,y-1,7,7);g.fillStyle=k==='heavy'||k==='tele'?'#fff':'#ccc';for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(P[j][i]==='#')g.fillRect(x+i,y+j,1,1)}
CB.overlay=(ox0,oy0)=>{if(!S||!S.combat)return;const g=cx,pulse=0.55+0.45*Math.sin(T*7);
  const dia=(x,y,fill,str)=>{const [wx,wy]=wpos(x,y),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0);g.beginPath();g.moveTo(sx,sy+1);g.lineTo(sx+15,sy+8);g.lineTo(sx,sy+15);g.lineTo(sx-15,sy+8);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(str){g.strokeStyle=str;g.stroke()}};
  const h=CB.hz();for(const q in h){const [x,y]=q.split(',').map(Number);if(!isSeen(x,y))continue;dia(x,y,'rgba(0,0,0,0.55)',null);const [wx,wy]=wpos(x,y);g.fillStyle='rgba(40,40,40,.9)';g.fillRect(Math.round(wx+ox0)-3,Math.round(wy+oy0)+7,6,2)}
  g.lineWidth=1;for(const tl of CB.tele()){for(const [x,y] of tl.tiles){if(!isSeen(x,y))continue;dia(x,y,`rgba(255,255,255,${(0.10+0.12*pulse).toFixed(3)})`,`rgba(255,255,255,${(0.5+0.4*pulse).toFixed(3)})`);
      const [wx,wy]=wpos(x,y),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0);g.fillStyle='rgba(255,255,255,.55)';for(let i=-9;i<=9;i+=6)g.fillRect(sx+i,sy+8,2,1)}}
  for(const f of cbFoes()){if(!isVis(f.x,f.y))continue;const [wx,wy]=wpos(f.rx,f.ry),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0)-(f.fd.boss?44:34);
    if(f.intent)glyph(g,sx+10,sy-2,f.intent);
    const w=f.guarding||(f.intent==='guard'?f.ward:null);if(w&&!w.dead){const [ax,ay]=wpos(w.rx,w.ry),tx=Math.round(ax+ox0),ty=Math.round(ay+oy0)-(w.fd&&w.fd.boss?44:34);
      if(f.guarding){glyph(g,tx-17,ty-2,'guard')}g.fillStyle='rgba(255,255,255,.5)';const n=8;for(let i=1;i<n;i++){if(i%2)continue;g.fillRect(Math.round(sx+(tx-sx)*i/n),Math.round(sy+6+(ty-sy)*i/n),1,1)}}}};

// ---- parley: talk, play or bargain your way out of a fight ----
// id → dialogue that offers the way out. Bosses first; a few ordinary foes can be talked down too.
CB.PARLEY={inkqueen:'p_queen',watcher:'p_watcher',saltmother:'p_salt',boneabbot:'p_abbot',sirnobody:'p_nobody',teethe:'p_teethe',draft:'p_draft',tallyman:'p_tally',acolyte:'p_acolyte',forgetting:'p_forget'};
CB.parleyTarget=()=>{if(!S.combat||S.combat.turn!=='player'||S.combat.acted)return null;const P=S.combat.parleyed||{};const c=cbFoes().filter(f=>CB.PARLEY[f.foe]&&!P[f.id]&&isVis(f.x,f.y)&&cheb(f,PL)<=6&&!f.summoned);
  c.sort((a,b)=>(b.fd.boss?1:0)-(a.fd.boss?1:0)||cheb(a,PL)-cheb(b,PL));return c[0]||null};
CB.parley=()=>{const f=CB.parleyTarget();if(!f)return;const c=S.combat;(c.parleyed||(c.parleyed={}))[f.id]=1;c.acted=true;PL.path=[];CB.cur=f;openDlg(CB.PARLEY[f.foe],f)};
// end the fight with this foe without killing it
CB.spare=(f,how)=>{if(!f)return;f.awake=0;f.intent=null;f.guarding=null;CB.tele().splice(0,99,...CB.tele().filter(t=>t.src!==f));
  if(f.def.kind==='npc'){f.kind='npc';const s=es(f);delete s.hostile;delete s.hp}else{f.gone=1;es(f).gone=1;f.hidden=1}
  for(const o of M.ents)if(o.summoned&&!o.dead&&o.kind==='foe'){o.dead=1}
  const kin={inkqueen:'inkworm',saltmother:'saltghoul',watcher:'paleeye'}[f.foe];if(kin)for(const o of M.ents)if(o.kind==='foe'&&o.foe===kin&&!o.dead&&!o.gone&&cheb(o,f)<=12){o.awake=0;o.gone=1;es(o).gone=1;o.hidden=1;fx('burst',o)}
  if(how)log(how);xp(Math.round(f.fd.xp*0.9));sf('spared_'+f.id);_reachCache=null;setTimeout(()=>{if(S&&S.combat)checkCombatEnd()},50)};
// a whole group stands down (for ordinary foes)
CB.spareGroup=(f,how)=>{const grp=f.def.group?cbFoes().filter(o=>o.def.group===f.def.group):cbFoes().filter(o=>o.foe===f.foe&&cheb(o,f)<=6);for(const o of grp)CB.spare(o);if(how)log(how)};
// hand over to the boss's own dialogue at a peaceful node, so all the usual rewards and flags apply
CB.handoff=(f,dlg,node)=>{CB.spare(f);setTimeout(()=>{if(MODE==='play'||MODE==='dlg'){if(DLGST)closeDlg();openDlg(dlg,f);showNode(node)}},80)};
CB.game=(kind,o,win,lose)=>{setTimeout(()=>MG.play(kind,o,ok=>{const f=CB.cur;if(ok)win(f);else lose(f)}),80)};
CB.punish=(f,n,txt)=>{if(txt)log(txt);if(S.combat&&!f.dead){hurtU(PL,n,f);hud()}};

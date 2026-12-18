// ===== TACTICS: where you stand matters =====
// Leaving melee gives an opening, casting on the run costs, backs and flanks, shoves over edges, cover and dark,
// enemies that close distance or shoot, and fights with a goal other than "kill everything".
// All state lives in S.combat (never saved) or in flags, so old saves load untouched.
const TX={};
const txFoes=()=>M.ents.filter(e=>e.kind==='foe'&&e.awake&&!e.dead&&!e.dying&&!e.hidden);
const sgn=v=>v>0?1:v<0?-1:0;

// ---- what each kind of enemy does about distance ----
// leap: jumps the gap and bites. pull: hooks you in. spit: ink at range. blink: comes apart and arrives beside you.
// shell: friends beside it are harder to hit. eater: swallows spells. salt: its touch drags at your feet.
TX.ROLE={grinrat:'leap',heron:'leap',tallyman:'pull',inkworm:'spit',unravelled:'blink',bonecrab:'shell',choirspawn:'shell',forgetting:'eater',saltghoul:'salt'};
TX.ROLEN={leap:'Leaps the gap to bite.',pull:'Hooks you from a distance and drags you in.',spit:'Spits ink from a few paces off.',blink:'Comes apart and arrives beside you.',
  shell:'Shelters whoever stands beside it.',eater:'Swallows the Static, and other borrowed magic, cast at it.',salt:'Its touch leaves salt in your boots.'};
TX.SPELLS=null;// abilities that count as casting: everything a Sellsword or Gloamwalker would not call a spell
TX.isSpell=id=>{const phys=['secondwind','cleave','bash','rally','execute','laststand','backstab','vanish','knives','poison','hamstring','shadowstep','fate'];return !phys.includes(id)};

// ---- light: who can be seen well enough to shoot ----
TX.lit=u=>{if(WORLD.sky&&WORLD.sky()&&WORLD.time().dl>0.45)return true;if(cheb(u,PL)<=Math.max(2,lightR()*0.75))return true;
  for(const L of M.lights){const lx=L.e?L.e.x:L.x,ly=L.e?L.e.y:L.y;if(Math.hypot(lx-u.x,ly-u.y)<=L.r*0.8)return true}return false};
// ---- cover: a crate, a pillar or a body between shooter and target ----
TX.cover=(a,t)=>{let x=a.x,y=a.y;const dx=Math.abs(t.x-x),dy=Math.abs(t.y-y),sx=x<t.x?1:-1,sy=y<t.y?1:-1;let err=dx-dy;
  for(let i=0;i<40;i++){const e2=2*err;if(e2>-dy){err-=dy;x+=sx}if(e2<dx){err+=dx;y+=sy}if(x===t.x&&y===t.y)break;const tl=T_(x,y);if(!tl)break;
    if(tl.block&&!tl.opaque&&tl.f!=='water')return true;const e=entAt(x,y);if(e&&(e.kind==='foe'||e.kind==='npc')&&e!==a&&e!==t)return true;if(PL.x===x&&PL.y===y&&a!==PL&&t!==PL)return true}return false};

// ---- modifiers on every attack roll ----
TX.atkMod=(a,t,o)=>{if(!S.combat)return o;let atk=0,dmg=0;const d=cheb(a,t);
  if(a.isPlayer&&t.fd&&d<=1&&t.look){const vx=a.x-t.x,vy=a.y-t.y;if(vx*t.look[0]+vy*t.look[1]<0&&!t.st.stun){atk+=2;dmg+=S.pc.cls==='gloam'?4:2;float(t,'FROM BEHIND',1)}}
  if(!a.isPlayer&&t.isPlayer&&d<=1){const vx=a.x-PL.x,vy=a.y-PL.y;if(txFoes().some(o=>o!==a&&cheb(o,PL)<=1&&!o.st.stun&&(o.x-PL.x)*vx+(o.y-PL.y)*vy<0)){atk+=2;float(PL,'FLANKED',1)}}
  if(d>1){if(TX.cover(a,t)){atk-=3;float(t,'cover')}if(!t.isPlayer&&!TX.lit(t)&&a.foe!=='paleeye'){atk-=2;float(t,'in the dark')}}
  if(a.isPlayer&&TX._haste)atk-=2;
  if(!atk&&!dmg)return o;return Object.assign({},o,{atk:(o.atk||0)+atk,dmg:(o.dmg||0)+dmg})};
// shelter: a crab or a spawn beside you makes you harder to hit
TX.ac=u=>{if(!S.combat||u.isPlayer||!u.fd)return 0;return txFoes().some(o=>o!==u&&TX.ROLE[o.foe]==='shell'&&cheb(o,u)<=1&&!o.st.stun)?2:0};

// ---- after a melee hit lands: the shove ----
TX.afterHit=(a,t,dmg,crit)=>{if(!a.isPlayer||t.isPlayer||t.dead||t.dying||!t.fd||t.fd.boss||cheb(a,t)>1||t.ward)return;
  const w=weapon(),str=mod(stat('str'));let ch=crit?0.6:(w.st==='str'?0.12+0.05*Math.max(0,str):0.05);if(S.pc.cls==='sellsword')ch+=0.08;if(R()>=ch)return;
  const dx=sgn(t.x-a.x),dy=sgn(t.y-a.y),nx=t.x+dx,ny=t.y+dy,tl=T_(nx,ny);
  if(!tl||tl.void){float(t,'OVER THE EDGE',1);log(`You shove ${t.name} backwards. There is no floor there. It goes down into the dark and does not come back up.`);sfx('crit');
    t.st.stun=9;const f=t;f.path=[];f._from=[f.x,f.y];f._t=0;f.x=nx;f.y=ny;setTimeout(()=>{if(!f.dead&&!f.dying){f.hp=0;killFoe(f,a)}},260);return}
  if(tl.f==='water'){float(t,'DUNKED',1);log(`You drive ${t.name} back into the water.`);t.st.stun=Math.max(t.st.stun||0,1);CB._chain=1;hurtU(t,roll(1,6)+1,a,'blade');CB._chain=0;return}
  const o=entAt(nx,ny);
  if(o&&o.kind==='foe'){float(t,'CRASH',1);log(`${t.name} crashes into ${o.name}.`);CB._chain=1;hurtU(t,roll(1,4),a,'blade');if(!o.dead)hurtU(o,roll(1,4),a,'blade');CB._chain=0;return}
  if(tl.block||o||(PL.x===nx&&PL.y===ny))return;
  float(t,'SHOVED');t.path=[[nx,ny]];_reachCache=null;
  setTimeout(()=>{const h=CB.hz()[nx+','+ny];if(h&&h.k==='ink'&&!t.dead){float(t,'inked');t.st.named=Math.max(t.st.named||0,1)}},300)};

// ---- leaving melee: every enemy you walk away from gets a free swing ----
TX.onStep=(fx_,fy_)=>{const c=S.combat;if(!c||c.turn!=='player')return;c.moved=(c.moved||0)+1;if(c.moved===3&&TX.anySpell())setTimeout(cbar,0);
  if(PL.st.vanish)return;const oa=c.oa||(c.oa={});
  for(const f of txFoes()){if(oa[f.id]||(f.fd.rng||1)>1||f.st.stun||f.st.confuse||f.intent==='chant')continue;if(cheb(f,{x:fx_,y:fy_})>1||cheb(f,PL)<=1)continue;
    oa[f.id]=1;if(S.pc.cls==='gloam'&&!c.slipped){c.slipped=1;float(PL,'slips away',2);log(`You slip out of ${f.name}'s reach before it can swing.`);continue}
    float(f,'OPENING',1);log(`You turn your back on ${f.name}. It takes the opening.`);attackU(f,PL,{atk:0});if(S.pc.hp<=0){PL.path=[];return}}};
TX.anySpell=()=>abilities().some(id=>TX.isSpell(id));
// ---- casting on the run ----
TX.haste=id=>{const c=S.combat;if(!c||c.turn!=='player'||(c.moved||0)<=2||!TX.isSpell(id))return 0;return 1};
TX.castNote=id=>TX.haste(id)?' · rushed':'';

// ---- start of your turn: salt underfoot, salt in your boots ----
TX.turnStart=()=>{const c=S.combat;c.moved=0;c.oa={};c.slipped=0;const t=T_(PL.x,PL.y);let slow=0;
  if(t&&t.f==='salt'&&!TX.wear('salt')){slow++;if(!c.saltSaid){c.saltSaid=1;log('The salt floor crunches and drags at your boots.')}}
  if(PL.st.salted){slow+=1;float(PL,'SALTED',1)}
  if(slow)c.moveLeft=Math.max(1,c.moveLeft-slow);
  if(c.steal){c.steal=0;c.acted=true;c.moveLeft=0;log('You reach for your turn. It is not where you left it.');setTimeout(()=>{if(S.combat&&S.combat.turn==='player')endPlayerTurn()},900)}
  TX.objTurn()};
TX.spd=f=>{const t=T_(f.x,f.y);return Math.max(1,f.fd.spd-(t&&t.f==='salt'&&f.foe!=='saltghoul'&&f.foe!=='saltmother'?1:0))};

// ---- spell-eaters and shelter on damage ----
const _dmg=CB.dmgMod;CB.dmgMod=(t,n,src,kind)=>{let v=_dmg(t,n,src,kind);if(t.isPlayer||!t.fd||!src||!src.isPlayer)return v;const k=kind||'blade';
  const spell=!['blade','knife'].includes(k),W=CB.WEAK[t.foe];
  if(['static','surge','lien','bargain'].includes(k)&&TX.ROLE[t.foe]==='eater'&&!(W&&W.w.includes(k))&&!CB._chain){const eat=Math.floor(v/2);if(eat>0){v-=eat;t.hp=Math.min(t.maxhp,t.hp+Math.ceil(eat/2));float(t,'SWALLOWS');if(!TX._eatSaid){TX._eatSaid=1;log(`${t.name} swallows half the spell. It looks, briefly, more like someone.`)}}}
  if(spell&&TX.ac(t)&&!CB._chain){v=Math.max(1,Math.round(v*0.75));float(t,'sheltered')}
  if(spell&&TX._haste){v=Math.max(1,Math.round(v*0.75));float(t,'RUSHED')}
  return v};

// ---- new intents ----
TX.landing=(f,near)=>{near=near||PL;let best=null,bd=1e9;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const x=near.x+dx,y=near.y+dy;if(blocked(x,y,f))continue;const t=T_(x,y);if(!t||t.void)continue;
  const d=Math.hypot(x-f.x,y-f.y);if(d<bd){bd=d;best=[x,y]}}return best};
const _dec=CB.decide;CB.decide=(f,foes)=>{if(TX.chanting(f))return 'chant';const it=_dec(f,foes);if(it!=='atk'&&it!=='shoot')return it;
  const r=TX.ROLE[f.foe],d=cheb(f,PL),nc=(f.cd||0)+1,sees=()=>los(f.x,f.y,PL.x,PL.y);
  if(r==='leap'&&d>=2&&d<=4&&!f.st.root&&nc%2===1&&sees()&&TX.landing(f))return 'leap';
  if(r==='pull'&&d>=2&&d<=4&&nc%2===0&&sees())return 'pull';
  if(r==='spit'&&d>=2&&d<=3&&nc%2===0&&sees())return 'spit';
  if(r==='blink'&&d>=3&&d<=9&&nc%2===1&&TX.landing(f))return 'blink';
  return it};
Object.assign(CB.INTENT,{leap:'is crouching to leap',pull:'is swinging a hook',spit:'is filling its mouth with ink',blink:'is coming apart at the edges',chant:'is chanting'});
Object.assign(GL,{leap:['..#..','.#.#.','#...#','.....','#####'],pull:['.##..','#..#.','...#.','..#..','.###.'],spit:['.....','.#.#.','#.#.#','.#.#.','.....'],
  blink:['#.#.#','.....','#.#.#','.....','#.#.#'],chant:['..#..','..##.','..#.#','###..','##...']});
TX.hop=(f,L)=>{f.path=[];f._from=[f.x,f.y];f._t=0;f.x=L[0];f.y=L[1];const sdx=(L[0]-f._from[0])-(L[1]-f._from[1]);if(sdx)f.face=sdx>0?1:-1;f.look=[sgn(PL.x-f.x),sgn(PL.y-f.y)];_reachCache=null};
TX.movePlayer=(x,y)=>{PL.path=[];pending=null;PL._from=null;PL.x=PL.rx=x;PL.y=PL.ry=y;S.px=x;S.py=y;computeFOV();_reachCache=null};
const _turn=CB.turn;CB.turn=(f,done)=>{const it=f.intent;
  if(it==='chant'){f.intent=null;if(TX.chanting(f)){float(f,'CHANTS');setTimeout(done,260);return true}}
  if(it==='leap'){f.intent=null;const L=TX.landing(f);if(L&&cheb(f,PL)<=4&&!f.st.root){float(f,'LEAPS');log(`${f.name} leaps the gap.`);TX.hop(f,L);setTimeout(()=>{if(!f.dead&&cheb(f,PL)<=1)attackU(f,PL,{atk:-1});setTimeout(done,420)},360);return true}}
  if(it==='pull'){f.intent=null;if(cheb(f,PL)<=4&&los(f.x,f.y,PL.x,PL.y)){const L=TX.landing(PL,f);fx('bolt',f,PL);anim(f,'atk',PL);
      const r=1+ri(20)+unitAtk(f);if(TX.wear('iron')){float(PL,'too heavy',2);log(`${f.name}'s hook catches on your iron plates and slides off.`)}else if(L&&!PL.st.root&&r>=pcAC()){float(PL,'HOOKED',1);log(`${f.name} hooks you and hauls you in like an overdue account.`);sfx('hit');TX.movePlayer(L[0],L[1]);hurtU(PL,roll(1,4),f,'blade')}
      else{float(PL,'miss');log(`${f.name}'s hook rattles past you.`);sfx('miss')}setTimeout(done,450);return true}}
  if(it==='spit'){f.intent=null;if(cheb(f,PL)<=3&&los(f.x,f.y,PL.x,PL.y)){fx('bolt',f,PL);anim(f,'atk',PL);const r=1+ri(20)+unitAtk(f);
      if(r>=pcAC()){float(PL,'INKED',1);log(`${f.name} spits. Ink spreads where you stand.`);hurtU(PL,roll(1,4),f,'lien');CB.hz()[PL.x+','+PL.y]={k:'ink',t:3}}else{float(PL,'miss');CB.hz()[PL.x+','+PL.y]={k:'ink',t:2};log(`${f.name} spits and misses. The floor takes the ink instead.`)}
      setTimeout(done,450);return true}}
  if(it==='blink'){f.intent=null;const L=TX.landing(f);if(L){fx('burst',f);f.path=[];f._from=null;f.x=f.rx=L[0];f.y=f.ry=L[1];f.look=[sgn(PL.x-f.x),sgn(PL.y-f.y)];fx('burst',f);_reachCache=null;float(f,'UNRAVELS');log(`${f.name} comes apart and is suddenly beside you.`);
      setTimeout(()=>{if(!f.dead)attackU(f,PL,{atk:-2});setTimeout(done,420)},300);return true}}
  if(TX.objFoeTurn(f,done))return true;
  return _turn(f,done)};
// salt ghouls leave salt in your boots
TX.onFoeHit=(a,t)=>{if(t.isPlayer&&TX.ROLE[a.foe]==='salt'&&!PL.st.salted&&!TX.wear('salt')){PL.st.salted=2;log('Salt crusts on your boots. Moving will be slow.')}};

// ---- richer bosses: a third act at a quarter health ----
const BOSS3={
  inkqueen:{t:'The Ink-Queen tears open her egg-sacs.',f:b=>{for(let i=0;i<2;i++)TX.spawn('inkworm',b)}},
  saltmother:{t:'The Salt-Mother hardens. Salt grows over her like armour, and it is still growing.',f:b=>{b.st.ward=3;b.st.regen=3;b.sv.regen=3}},
  boneabbot:{t:'The Bone-Abbot rings the ossuary bell. It rings inside your skull.',f:b=>{if(1+ri(20)+mod(stat('wis'))<14){PL.st.stun=1;float(PL,'STUNNED',1)}else float(PL,'steady',2)}},
  sirnobody:{t:'Sir Nobody drops his lance and draws a sword nobody remembers forging.',f:b=>{b.st.rally=4}},
  watcher:{t:'The Watcher weeps. Where its tears land, the sand goes black and drinks.',f:b=>{const h=CB.hz();for(let i=0;i<7;i++){const x=PL.x+ri(7)-3,y=PL.y+ri(7)-3,t=T_(x,y);if(t&&!t.block)h[x+','+y]={k:'ink',t:6}}}},
  teethe:{t:'Mr. Teethe takes something out of your pocket. Your next turn, mostly.',f:b=>{if(S.combat)S.combat.steal=1}},
  draft:{t:'The Other Draft remembers being you. It mends where you would have mended.',f:b=>{healU(b,roll(3,8))}}};
const _ph=CB.phase;CB.phase=t=>{_ph(t);if(!t.fd||!t.fd.boss||t._ph3||t.hp>t.maxhp/4||t.hp<=0)return;const B=BOSS3[t.foe];if(!B)return;t._ph3=1;showBanner(t.name,B.t);log(B.t);sfx('combat');B.f(t)};
TX.spawn=(foe,near,extra)=>{const [x,y]=freeNear(near.x,near.y);const e=Object.assign({def:{foe},id:'sum'+ri(1e9),x,y,rx:x,ry:y,ph:R()*7,st:{},sv:{},face:1,summoned:1,awake:1},extra||{});setupFoe(e,foe);e.awake=1;if(extra&&extra.group)e.def={foe,group:extra.group};M.ents.push(e);fx('burst',e);return e};

// ================= fights with a goal =================
// protect: keep someone alive. ritual: stop the chant before it ends. exit: get out, because the bones do not run out.
TX.ENC={
  adahunt:{k:'protect',ward:'ada',hp:30,line:w=>`Keep ${w.n||'her'} alive · ${Math.max(0,w.whp)}/${w.whpMax}`,win:()=>{},lose:()=>{}},
  ritchant:{k:'ritual',circle:'ritpilgrim',rounds:5,line:c=>c.ritDone?'The drowning is finished.':c.ritCut?'She is free. Now the acolytes.':`Stop the drowning · ${5-(c.rit||0)} chant${5-(c.rit||0)===1?'':'s'} left · cut her free or silence them`,
    win:()=>{}},
  bonetide:{k:'exit',tiles:[[26,28],[27,28],[26,29],[27,29],[18,22],[18,23],[17,22],[17,23]],spawns:6,line:c=>'The bones keep coming · get out of the hall (south passage or west door)',win:()=>{}}};
// (who they are and what happens after: content2.js)
TX.cur=()=>{if(!S.combat)return null;if(S.combat.enc)return S.combat.enc;
  const g=txFoes().map(f=>f.def&&f.def.group).find(g=>g&&TX.ENC[g]);if(g)S.combat.enc=g;return g||null};
TX.wardEnt=E=>M.ents.find(e=>e.id===E.ward&&!e.dead&&!e.hidden);
TX.objLine=()=>{const k=TX.cur();if(!k)return '';const E=TX.ENC[k],c=S.combat;if(E.k==='protect'){const w=TX.wardEnt(E);return w?E.line(w):''}return E.line(c)};
TX.chanting=f=>{const k=TX.cur();if(k!=='ritchant'||!f.def||f.def.group!=='ritchant')return false;const c=S.combat;if(c.ritCut||c.ritDone||f.st.stun||f.st.confuse)return false;
  const p=M.ents.find(e=>e.id==='ritpilgrim'&&!e.hidden);return !!p&&cheb(f,p)<=2};
TX.objTurn=()=>{const k=TX.cur();if(!k)return;const E=TX.ENC[k],c=S.combat;
  if(E.k==='protect'){const w=TX.wardEnt(E);if(w&&w.whp==null){w.whp=w.whpMax=E.hp}
    /* she keeps behind you if she can */if(w&&w.whp>0&&cheb(w,PL)>1&&!(w.path&&w.path.length)){const p=path(w.x,w.y,PL.x,PL.y,w,true,2000);if(p&&p.length)w.path=p.slice(0,2)}}
  if(E.k==='ritual'&&c.round>1&&!c.ritCut&&!c.ritDone){const any=txFoes().some(f=>f.def.group==='ritchant'&&TX.chanting(f));
    if(any){c.rit=(c.rit||0)+1;if(c.rit>=E.rounds){c.ritDone=1;sf('rit_lost');const p=M.ents.find(e=>e.id==='ritpilgrim');showBanner('The drowning','The chant ends. The water closes over her.');log('The last verse ends. The tide goes over the woman in the ring and does not give her back. Something comes up in her place.');
        if(p){hideEnt('ritpilgrim');TX.spawn('choirspawn',p,{group:'ritchant'})}sfx('combat')}else log(`The acolytes chant. The water in the ring rises. (${E.rounds-c.rit} left)`)}
    else if(!c.ritQuiet){c.ritQuiet=1;log('The chant falters. Nobody in the ring is singing.')}}
  if(E.k==='exit'){c.spawned=c.spawned||0;if(c.round>1&&c.spawned<E.spawns){const n=Math.min(2,E.spawns-c.spawned);for(let i=0;i<n;i++){let s=null;for(let j=0;j<40&&!s;j++){const x=PL.x+ri(9)-4,y=PL.y+ri(9)-4;const d=cheb({x,y},PL);if(d>=3&&d<=5&&!blocked(x,y)&&T_(x,y)&&!T_(x,y).void)s=[x,y]}
      if(s){const e=TX.spawn('bonecrab',{x:s[0],y:s[1]},{group:'bonetide'});e.x=e.rx=s[0];e.y=e.ry=s[1];c.spawned++}}if(n)log('More bones climb out of the walls.')}}};
// hunters go for the ward
TX.objFoeTurn=(f,done)=>{const k=TX.cur();if(k!=='adahunt'||f.def.group!=='adahunt')return false;const E=TX.ENC[k],w=TX.wardEnt(E);if(!w||w.whp<=0)return false;
  const dw=cheb(f,w),dp=cheb(f,PL);if(dp<=1||!(dw<dp||(dw<=dp+1&&hash(f.x,f.y,S.combat.round)<0.4)))return false;
  if(dw<=1){setTimeout(()=>{TX.hitWard(f,w,E);setTimeout(done,420)},200);return true}
  let p=path(f.x,f.y,w.x,w.y,f,true,3000);if(!p)return false;p=p.slice(0,TX.spd(f));f.path=p;f._done=()=>{if(cheb(f,w)<=1)TX.hitWard(f,w,E);setTimeout(done,200)};if(!p.length){const fn=f._done;f._done=null;fn()}return true};
TX.hitWard=(f,w,E)=>{if(w.whp<=0||f.dead)return;anim(f,'atk',w);fx('slash',null,w);const r=1+ri(20)+unitAtk(f);if(r<15){float(w,'miss');log(`${f.name} grasps at ${w.n} and closes on nothing.`);return}
  const d=Math.max(1,roll(f.fd.dmg[0],f.fd.dmg[1]));w.whp-=d;w.flash=0.35;float(w,'-'+d);sfx('hit');log(`${f.name} tears at ${w.n} for ${d}.`);
  if(w.whp<=0){w.whp=0;E.lose();hideEnt(w.id);for(const o of txFoes())if(o.def.group==='adahunt'){o.awake=0;o.gone=1;es(o).gone=1;o.hidden=1}setTimeout(()=>{if(S.combat)checkCombatEnd()},60)}};
// cutting the pilgrim loose, in the middle of a fight
TX.tapOther=e=>{const c=S.combat;if(!c||c.turn!=='player')return false;if(e.id!=='ritpilgrim'||TX.cur()!=='ritchant'||c.ritCut||c.ritDone)return false;
  if(c.acted){toast('You have already acted.');return true}if(cheb(e,PL)>1){toast('Get beside her to cut the ropes.');return true}
  c.acted=true;c.ritCut=1;sf('rit_cut');float(e,'FREE',2);log('You saw through the wet rope. She comes up coughing and does not stop coughing. The chant breaks off into shouting.');sfx('chest');
  for(const f of txFoes())if(f.def.group==='ritchant')f.intent=CB.decide(f,txFoes());cbar();afterAction();return true};
// stepping out of the bone hall ends it
TX.onEscape=()=>{const k=TX.cur();if(k!=='bonetide')return false;const E=TX.ENC[k];if(!E.tiles.some(([x,y])=>x===PL.x&&y===PL.y))return false;
  for(const o of M.ents)if(o.kind==='foe'&&o.def&&o.def.group==='bonetide'&&!o.dead){o.awake=0;o.hidden=1;if(!o.summoned){o.gone=1;es(o).gone=1}else o.dead=1}
  E.win();xp(150);showBanner('Out','Behind you the bones settle back into the walls, rattling, offended.');PL.path=[];setTimeout(()=>{if(S.combat)checkCombatEnd()},60);return true};
TX.onEnd=()=>{const k=S.combat&&S.combat.enc;if(!k||!TX.ENC[k])return;const E=TX.ENC[k];
  if(E.k==='protect'){const w=M.ents.find(e=>e.id===E.ward);if(w&&!w.hidden&&w.whp>0&&!fl('ada_lost'))E.win()}
  else if(E.k==='ritual')E.win();
  else if(E.k==='exit'&&!M.ents.some(o=>o.kind==='foe'&&o.def&&o.def.group==='bonetide'&&!o.dead&&!o.hidden))E.win()};

// ================= relics: each magic item does one strange thing =================
TX.wear=k=>!!S&&eqItems().some(it=>it.fx===k);
TX.fight=()=>S.combat?(S.combat.it||(S.combat.it={})):{};
TX.hitKind=a=>a.isPlayer&&TX.wear('rift')&&R()<0.25?'static':undefined;
// on attack rolls: the item side
const _am=TX.atkMod;TX.atkMod=(a,t,o)=>{o=_am(a,t,o);if(!S.combat)return o;let atk=0,dmg=0;const F=TX.fight(),d=cheb(a,t);
  if(a.isPlayer){if(TX.wear('count'))dmg+=F.count||0;if(TX.wear('notch'))atk+=F.notch||0;
    if(TX.wear('gut')&&t.look&&d<=1&&(a.x-t.x)*t.look[0]+(a.y-t.y)*t.look[1]<0)dmg+=2}
  else if(t.isPlayer){if(d>1&&TX.wear('brolly'))atk-=2;if(a.undead&&TX.wear('bones'))atk-=1;if(d<=1&&TX.wear('unremember'))atk-=1;if(a.foe==='paleeye'&&TX.wear('eye'))atk-=3}
  if(!atk&&!dmg)return o;return Object.assign({},o,{atk:(o.atk||0)+atk,dmg:(o.dmg||0)+dmg})};
// after a hit lands: the weapon's habit
const _ah=TX.afterHit;TX.afterHit=(a,t,dmg,crit)=>{if(a.isPlayer&&!t.isPlayer&&t.fd&&S.combat){const F=TX.fight();
    if(TX.wear('count')&&(F.count||0)<4){F.count=(F.count||0)+1;float(t,'notch '+F.count)}
    if(TX.wear('weep')&&!t.dead){t.st.salted=2;float(t,'SALTED')}
    if(TX.wear('hook')&&!t.dead&&!t.fd.boss){t.st.root=Math.max(t.st.root||0,2);float(t,'HOOKED')}
    if(TX.wear('smoke')&&!t.dead&&R()<0.3){t.st.blind=2;float(t,'CHOKING')}
    if(TX.wear('pulse'))healU(PL,1);
    if(TX.wear('hymn')&&crit){for(const o of txFoes())if(o!==t&&cheb(o,PL)<=1&&!o.fd.boss){o.st.confuse=2;float(o,'CONFUSED')}log('The blade sings the hymn etched on it. The ones beside you forget which side they are on.')}
    if(TX.wear('sign')&&!t.dead){t._sig=(t._sig||0)+1;if(t._sig>=3){t._sig=0;t.st.named=2;float(t,'SIGNED',1);log(`Three signatures. ${t.name} is witnessed, and weaker for it.`)}}}
  _ah(a,t,dmg,crit)};
TX.onKill=(f,src)=>{if(src&&src.isPlayer&&TX.wear('notch')&&S.combat){const F=TX.fight();if((F.notch||0)<3){F.notch=(F.notch||0)+1;float(PL,'+1 notch',2)}}};
// taking a hit: glass that breaks instead of you, a breath that is not finished
TX.absorb=(n,src)=>{if(!S.combat)return n;const F=TX.fight();
  if(TX.wear('glass')&&!F.glass&&n>0){F.glass=1;float(PL,'SHATTERS',2);log("The saint's mantle rings like a struck glass and takes the blow. It mends itself, slowly, with a sound like ice.");return 0}
  if(TX.wear('breath')&&!F.breath&&S.pc.hp-n<=0){F.breath=1;float(PL,'ONE MORE BREATH',2);log('The jar at your belt uncorks itself. Somebody else\'s last breath goes into you, and you do not fall.');return Math.max(0,S.pc.hp-1)}return n};
TX.noDrain=()=>TX.wear('home')||TX.wear('names');
TX.reroll=()=>{if(!S.combat||!TX.wear('reroll'))return false;const F=TX.fight();if(F.rr)return false;F.rr=1;float(PL,'TWO TAILS',2);log('You flip the coin. It lands tails, which is the only thing it can do. You try again.');return true};
// start of turn: the item side
const _ts=TX.turnStart;TX.turnStart=()=>{_ts();const c=S.combat,F=TX.fight();if(!c)return;
  if(TX.wear('wind')&&!PL.st.root)c.moveLeft++;
  if(TX.wear('wet')){const t=T_(PL.x,PL.y);if((t&&['water','shallow','wetsand','marsh'].includes(t.f))||WORLD.wet()>0.5){S.pc.will=Math.min(maxWill(),S.pc.will+1);float(PL,'+1 will',2)}}
  if(TX.wear('grief')&&!F.grief){F.grief=1;for(const f of txFoes())if(CB.WEAK[f.foe]&&!CB.known(f.foe)){CB.know(f.foe);log(`Through the lens: ${f.name}. ${CB.weakText(f.foe)}.`)}}
  if(PL.st.stun&&TX.wear('ribbon')&&!F.ribbon){F.ribbon=1;delete PL.st.stun;float(PL,'REMEMBERED',2);log('Somebody, somewhere, says your name. You come back to yourself.')}
  if(TX.wear('conch')&&!F.conch&&CB.tele().length){F.conch=1;c.moveLeft+=2;float(PL,'you hear it coming',2)}};
// salt in your boots does not bother a salted crown
const _spd=TX.spd;TX.spd=f=>Math.max(1,_spd(f)-(f.st&&f.st.salted?1:0));
const _ac=TX.ac;TX.ac=u=>{if(!u.isPlayer&&u.st&&u.st.salted)return _ac(u)-1;return _ac(u)};
const _dm2=CB.dmgMod;CB.dmgMod=(t,n,src,kind)=>{let v=_dm2(t,n,src,kind);if(src&&src.isPlayer&&!t.isPlayer){if(kind==='holy'&&TX.wear('knuckle'))v+=2;if(kind==='static'&&TX.wear('storm')&&(WORLD.wet()>0.3||onWater(PL)))v+=1}return v};
const _rd=CB.redirect;CB.redirect=(t,src)=>src&&src.isPlayer&&TX.wear('unparried')?t:_rd(t,src);

// the goal, drawn on the ground: exits glow, the one you protect gets a ring
const _ov=CB.overlay;CB.overlay=(ox0,oy0)=>{_ov(ox0,oy0);const k=TX.cur();if(!k)return;const E=TX.ENC[k],g=cx,pulse=0.5+0.5*Math.sin(T*4);
  const dia=(x,y,a)=>{const [wx,wy]=wpos(x,y),sx=Math.round(wx+ox0),sy=Math.round(wy+oy0);g.beginPath();g.moveTo(sx,sy+2);g.lineTo(sx+13,sy+8);g.lineTo(sx,sy+14);g.lineTo(sx-13,sy+8);g.closePath();g.strokeStyle=`rgba(255,255,255,${a.toFixed(3)})`;g.lineWidth=1;g.stroke()};
  if(E.k==='exit')for(const [x,y] of E.tiles)if(isSeen(x,y))dia(x,y,0.35+0.4*pulse);
  const w=E.k==='protect'?TX.wardEnt(E):E.k==='ritual'&&!S.combat.ritCut&&!S.combat.ritDone?M.ents.find(e=>e.id===E.circle&&!e.hidden):null;if(w&&isVis(w.x,w.y))dia(w.x,w.y,0.45+0.45*pulse)};

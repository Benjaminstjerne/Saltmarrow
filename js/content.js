// ===== SIDE CONTENT: a murder at the well, a breath in a jar, two puzzles, games in taverns and on piers, drowned coins, secrets =====
// Quests, items, entities, dialogues and lore that hang off the main story. Every entity has its own id, so saves stay valid.

// ---------------- minigames: the Ninefold Seal, fishing, knucklebones ----------------
(function(){const {plate,open,finish,say,loop,dith,at,note,thud,scrape,vn,H_,snd}=MG._h;
// ---- LIGHTS: nine skulls; waking one wakes its neighbours ----
MG.kinds.lights=o=>{const P=plate(100,100),g=P.g;let st=[1,1,1,1,1,1,1,1,1],moves=0,fl_=new Array(9).fill(0),won=false;
  /* the seal follows the difficulty: how far it is scrambled, how many moves the candles allow, and on Godlike a skull wakes its corners too */
  const dc=(S&&DF().dc)||0,king=dc>=2,NB=king?[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]:[[0,0],[1,0],[-1,0],[0,1],[0,-1]];
  const mask=i=>{let m=0;const x=i%3,y=(i/3)|0;for(const [dx,dy] of NB){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<3&&Y<3)m|=1<<(Y*3+X)}return m};
  const M9=[...Array(9)].map((_,i)=>mask(i)),bits=v=>{let n=0;while(v){n+=v&1;v>>=1}return n};
  const press=i=>{for(let k=0;k<9;k++)if(M9[i]>>k&1){st[k]^=1;fl_[k]=1}};
  /* fewest presses that wake every skull from a given state (the set of dark skulls) */
  const best=dark=>{let b=99;for(let s=0;s<512;s++){let m=0;for(let i=0;i<9;i++)if(s>>i&1)m^=M9[i];if(m===dark)b=Math.min(b,bits(s))}return b};
  const want=dc<=-3?[2,3]:dc<=0?[5,6]:dc===1?[6,7]:[5,7],slack=dc<=-3?99:dc<=0?4:2;let opt=0;
  for(let tries=0;tries<400;tries++){const s=(Math.random()*512)|0;let m=0;for(let i=0;i<9;i++)if(s>>i&1)m^=M9[i];if(!m)continue;const b=best(m);if(b>=want[0]&&b<=want[1]){opt=b;st=[...Array(9)].map((_,k)=>m>>k&1?0:1);break}}
  if(!opt){st=[0,1,0,1,1,1,0,1,0];opt=best(0b101000101)}
  const limit=slack>50?0:opt+slack,ml=()=>'MOVES '+moves+(limit?' / '+limit:'');fl_.fill(0);
  open(o.title||'The Ninefold Seal',P);say(o.text||(king?'Wake each sleeper. Every skull you wake wakes every skull that touches it, corners too.':'Wake each sleeper. But every skull you wake wakes its neighbours too.')+(limit?' The candles will only take '+limit+' lightings.':''),ml());
  const wall=new Float32Array(100*100);for(let y=0;y<100;y++)for(let x=0;x<100;x++){const row=(y/12)|0,off=row%2?6:0,m=(y%12===0)||((x+off)%16===0);wall[y*100+x]=m?10:22+vn(x/5,y/4,2)*20+H_(x,y,3)*6}
  const id=g.createImageData(100,100),d=id.data;
  loop((dt,t)=>{for(let i=0;i<9;i++)fl_[i]=Math.max(0,fl_[i]-dt*3);
    for(let y=0;y<100;y++)for(let x=0;x<100;x++){let v=wall[y*100+x];const ci=Math.floor((x-5)/31),cj=Math.floor((y-5)/31);
      if(ci>=0&&ci<3&&cj>=0&&cj<3){const k=cj*3+ci,lx=x-5-ci*31-15,ly=y-5-cj*31-14,lit=st[k];
        // the niche
        if(Math.abs(lx)<14&&ly>-14&&ly<15)v=8+(ly+14)*0.3;
        // a skull: cranium, cheekbones, jaw
        const cr=(lx*lx)/(8.5*8.5)+((ly+2)*(ly+2))/(8*8),jaw=Math.abs(lx)<5.5&&ly>4&&ly<10;
        if(cr<1||jaw){v=lit?172+(-lx-ly)*2.2:92+(-lx-ly)*1.6;if(jaw&&ly===7&&lx%2===0)v-=60;
          const eL=((lx+3.5)**2)/5+((ly-1)**2)/4,eR=((lx-3.5)**2)/5+((ly-1)**2)/4;if(eL<1||eR<1)v=lit?250-(eL<1?eL:eR)*40:6;
          if(Math.abs(lx)<1.2&&ly>3&&ly<6)v=lit?60:4}
        if(lit){const fl=Math.hypot(lx,(ly+15)*0.6);if(fl<3.5&&ly<-10)v=Math.max(v,240-fl*30+Math.sin(t*14+k)*20);const gl=Math.hypot(lx,ly+2);if(gl<15&&!(cr<1||jaw))v+=Math.max(0,(15-gl)*2.2)}
        v+=fl_[k]*60}
      const j=(y*100+x)*4;d[j]=d[j+1]=d[j+2]=Math.max(0,Math.min(255,v));d[j+3]=255}
    g.putImageData(id,0,0);dith(P)});
  P.c.onpointerdown=e=>{e.preventDefault();if(won||root_())return;const [px,py]=at(P,e);const ci=Math.floor((px-5)/31),cj=Math.floor((py-5)/31);if(ci<0||cj<0||ci>2||cj>2)return;press(cj*3+ci);moves++;scrape();note(220+st.filter(v=>v).length*40);say(null,ml());
    if(st.every(v=>v)){won=true;say(o.win||'All nine are awake. Something behind the wall unlatches.');finish(true)}
    else if(limit&&moves>=limit){won=true;thud();say('The candles gutter out, all at once. The skulls close their eyes. You may try again.');finish(false)}}};
const root_=()=>!document.getElementById('mg')||document.getElementById('mg')._end;
// ---- FISH: watch the float; ignore nibbles; strike on the bite ----
MG.kinds.fish=o=>{const P=plate(128,72),g=P.g;let T0=0,phase='wait',nextEv=2+Math.random()*3,dip=0,bite=0,done_=false,ring=0,nibs=0;
  open(o.title||'Fishing',P);say(o.text||'Watch the float. Nibbles are only nibbles. Strike when it goes under.','');
  const id=g.createImageData(128,72),d=id.data;
  loop((dt,t)=>{T0+=dt;if(!done_){if(phase==='wait'){nextEv-=dt;if(nextEv<=0){if(Math.random()<0.55&&nibs<4){phase='nib';dip=0.35;nibs++;nextEv=0.4;say('…a nibble…')}else{phase='bite';bite=0.5+0.15*(o.ease||0);dip=1;ring=1;snd(180,0.2,'sine',0.25,90);say('!!')}}}
      else if(phase==='nib'){nextEv-=dt;if(nextEv<=0){phase='wait';nextEv=1+Math.random()*2.5;say('')}}
      else if(phase==='bite'){bite-=dt;if(bite<=0){done_=true;say(o.lose||'The float bobs back up. Whatever it was has gone.');finish(false)}}}
    dip=Math.max(phase==='bite'?1:0,dip-dt*1.5);ring=Math.max(0,ring-dt*0.8);
    const bx=78,by=34+Math.sin(T0*2.2)*0.8+dip*5;
    for(let y=0;y<72;y++)for(let x=0;x<128;x++){let v;if(y<10)v=40+y*2+vn(x/8,y/3,5)*10;else{const w=Math.sin(x*0.25+T0*1.6+Math.sin(y*0.7)*2)*Math.sin(y*0.9-T0);v=26+(y-10)*0.4+w*10+vn(x/10,y/4+T0*0.3,9)*16;
        const rr=Math.hypot(x-bx,(y-by-2)*2.2);if(ring>0&&Math.abs(rr-(1-ring)*22)<1.2)v+=70*ring;if(Math.abs(rr-6-Math.sin(T0*3)*1)<0.8)v+=18}
      if(y>62)v=y===63?120:70+((x+((y*3)|0))%9===0?-30:vn(x/3,y,3)*30);
      const j=(y*128+x)*4;d[j]=d[j+1]=d[j+2]=Math.max(0,Math.min(255,v));d[j+3]=255}
    g.putImageData(id,0,0);
    // the line and the float
    g.strokeStyle=gr(150);g.lineWidth=1;g.beginPath();g.moveTo(6,66);g.quadraticCurveTo(40,8,bx,by-3);g.stroke();
    if(dip<0.95){g.fillStyle=gr(240);g.fillRect(bx-1,Math.round(by-4),3,3);g.fillStyle=gr(30);g.fillRect(bx-1,Math.round(by-1),3,2);g.fillStyle=gr(200);g.fillRect(bx,Math.round(by-6),1,2)}
    g.fillStyle=gr(110);g.fillRect(2,64,6,8);dith(P)});
  P.c.onpointerdown=e=>{e.preventDefault();if(done_)return;done_=true;if(phase==='bite'){note(520);say(o.win||'You strike — and there is weight on the line.');finish(true)}else{thud();say(o.early||'Too soon. The water goes very still, and stays still.');finish(false)}}};
// ---- BONES: knucklebones against the house ----
MG.kinds.bones=o=>{const P=plate(120,60),g=P.g,target=o.target||30,maxR=o.rolls||6;let dice=[3,4,5],bank=0,pot=0,rolls=0,shake_=0,over=false;
  open(o.title||'Knucklebones',P,`<div class="mgb"><button data-b="roll">Roll</button><button data-b="bank">Bank</button></div>`);
  const stat=()=>say(null,`BANKED ${bank}/${target}  ·  POT ${pot}  ·  ROLLS ${maxR-rolls}`);say(o.text||`Two faces of every bone are carved with a skull. Roll two skulls and you lose the pot. Bank ${target} to win.`);stat();
  const felt=g.createImageData(120,60);for(let y=0;y<60;y++)for(let x=0;x<120;x++){const j=(y*120+x)*4,v=34+vn(x/5,y/5,8)*18+(x%23===0?-8:0)-Math.hypot(x-60,y-30)*0.25;felt.data[j]=felt.data[j+1]=felt.data[j+2]=v;felt.data[j+3]=255}
  const PIPS={3:[[0,0],[-4,-4],[4,4]],4:[[-4,-4],[4,-4],[-4,4],[4,4]],5:[[0,0],[-4,-4],[4,-4],[-4,4],[4,4]],6:[[-4,-5],[4,-5],[-4,0],[4,0],[-4,5],[4,5]]};
  const die=(v,cx,cy,j)=>{const x=Math.round(cx-9+j),y=Math.round(cy-9-Math.abs(j));g.fillStyle=gr(10);g.fillRect(x+2,y+3,18,18);g.fillStyle=gr(214);g.fillRect(x,y,18,18);g.fillStyle=gr(240);g.fillRect(x,y,18,2);g.fillRect(x,y,2,18);g.fillStyle=gr(150);g.fillRect(x+16,y+2,2,16);g.fillRect(x+2,y+16,16,2);
    if(v<=2){g.fillStyle=gr(20);g.fillRect(x+5,y+4,8,7);g.fillRect(x+6,y+11,6,3);g.fillStyle=gr(214);g.fillRect(x+6,y+6,2,2);g.fillRect(x+10,y+6,2,2);g.fillRect(x+7,y+12,1,2);g.fillRect(x+10,y+12,1,2)}
    else for(const [px,py] of PIPS[v]){g.fillStyle=gr(24);g.fillRect(x+8+px,y+8+py,3,3)}};
  loop((dt,t)=>{shake_=Math.max(0,shake_-dt*2.5);g.putImageData(felt,0,0);dice.forEach((v,i)=>die(shake_>0?1+((t*30+i*7)|0)%6:v,30+i*30,32,shake_>0?Math.sin(t*40+i)*3:0));dith(P)});
  const btn=root_el=>root_el;const rb=document.querySelector('#mg [data-b="roll"]'),bb=document.querySelector('#mg [data-b="bank"]');
  const end=()=>{over=true;rb.disabled=bb.disabled=true;if(bank>=target){say(o.win||'The table goes quiet. Then someone buys you a drink.');finish(true)}else{say(o.lose||'The house rakes in your chits with a bone hook.');finish(false)}};
  rb.onclick=()=>{if(over||shake_>0)return;rolls++;shake_=0.6;scrape();setTimeout(()=>{if(over)return;dice=dice.map(()=>1+((Math.random()*6)|0));const sk=dice.filter(v=>v<=2).length;
      if(sk>=2){pot=0;thud();say('Two skulls. The pot is gone.')}else{const gain=dice.filter(v=>v>2).reduce((a,b)=>a+b,0);pot+=gain;note(300+pot*6);say(`+${gain}. ${sk?'One skull grins at you.':'No skulls.'}`)}
      stat();if(rolls>=maxR&&bank+pot<target){if(pot){bank+=pot;pot=0}stat();end()}},600)};
  bb.onclick=()=>{if(over||shake_>0||!pot)return;bank+=pot;pot=0;note(660);stat();if(bank>=target||rolls>=maxR)end()}};
})();

// ---------------- items, quests, lore ----------------
Object.assign(ITEMS,{
  redpencil:{n:'Red Pencil Stub',slot:'key',d:"A stub of Ledger-issue red pencil, stamped AUDIT. Red is for corrections. Only auditors may correct."},
  vanememo:{n:"Sefton Vane's Memo",slot:'key',d:"\"Tide-tax, quarter three: 4,000 chits unaccounted. Auditor Grell has signed BOTH columns. I must tell someone. Who do you tell, when the one you'd tell is him?\""},
  lastbreath:{n:'A Breath in a Jar',slot:'trinket',m:{will:1,sk:{persuade:1}},v:0,fx:'breath',d:"A drowned man's last breath, corked. The cork hums sometimes. Once per fight, a blow that would drop you leaves you standing on 1 HP instead. +1 Will, +1 Persuade."},
  ninering:{n:'Ring of the Ninefold Seal',slot:'trinket',m:{wis:1,sk:{lore:1}},v:60,d:"Nine tiny skulls around a band of yellowed bone, all of them awake. +1 Wisdom, +1 Lore."},
  starlens:{n:'Orrery Lens',slot:'trinket',m:{int:1,light:1},v:50,d:"A disc of smoky crystal that shows the stars even at noon. +1 Intelligence, and a little more light."},
  coinchain:{n:'Chain of Drowned Coins',slot:'trinket',m:{luck:1,cha:1},v:70,d:"Seven coins nobody spent, strung on fishing line. They clink like a very small applause. +1 Charisma, +1 to every skill check."},
  oddfish:{n:'Fish With a Human Eye',slot:'use',heal:6,v:4,d:"It looks at you with a mild, disappointed expression. Edible. Restores a little health."},
  seftonletter:{n:"Sefton's Letter",slot:'key',d:"\"Io. If anything happens it was not the Choir. Look at who signs for the tide-tax. Then look higher.\""},
  tidepage:{n:'A Page of the Tide-Tax',slot:'key',d:"Two columns, both signed by Grell. Four thousand chits walking from one to the other and never arriving. At the bottom, one heavy initial: T. Approved."},
  keeperletter:{n:"Lighthouse Keeper's Letter",slot:'key',d:"\"If you find this, the light still works. I just can't remember which way the sea is.\""}});
Object.assign(QUESTS,{
  wellclerk:{n:'The Clerk in the Well',s:{10:"A junior Ledger clerk, Sefton Vane, was pulled out of the market well this morning. The Ledger blames the Hollow Choir — drowning is what they do. Constable Pim of the Lamplighters asks me to look before someone hangs for it. I should examine the body, the well, Sefton's desk in the Ledger Hall, and find anyone who saw something.",
      20:"I think I know who drowned Sefton Vane. Constable Pim is waiting by the well for an accusation.",
      100:"Auditor Grell drowned Sefton Vane to hide four thousand missing chits. The Constable marched him through the market in chains, in front of everyone.",
      101:"Auditor Grell drowned Sefton Vane. I handed him quietly to the Magistrate. The Ledger has thanked me in writing, in triplicate.",
      102:"I named the wrong culprit. A drowned acolyte was taken in chains while Auditor Grell watched from the Ledger steps.",
      103:"I took Grell's money. Sefton Vane's death goes on the Choir's account.",
      104:"Grell is in the cells. The tide-tax page, with the Magistrate's initial on it, is pasted on every wall in the city. Nobody can say they didn't know now."},g:{10:{m:'saltmarrow',e:'sefton'},20:{m:'saltmarrow',e:'pim'}}},
  breath:{n:'A Breath in a Jar',s:{10:"On the Skull-Shore, Widow Marl holds her husband's last breath in a corked jar. A Choir brother wants it for the god's song. She cannot decide what to do with it, and she has asked me.",
      100:"Harl's last breath was given to the Hollow Choir, to be sung into the god.",101:"Marl and I opened the jar at the water's edge. Harl said what he had to say.",102:"I bought the jar from Marl. She did not look at me when she took the money.",103:"Marl kept the jar. Some things aren't for deciding."},g:{10:{m:'shore',e:'marl'}}},
  coins:{n:'Seven Drowned Coins',s:{10:"Saffi the mudlark collects drowned coins — the old ones, from before the city, that wash up in odd corners of every place the god dreams. She says there are seven worth having. I should look in the quiet, empty places.",
      100:"I brought Saffi seven drowned coins. She strung them on fishing line and, after a long and visible struggle, gave them to me."},g:{10:{m:'saltmarrow',e:'saffi'}}}});
Object.assign(LORE,{
  case_body:{n:'Casebook: The Body',t:"Sefton Vane's lungs hold fresh well-water — no salt crust at all. The Choir only ever drowns in the sea. His wrists are bruised: he was held down. Under his nails, a smear of red ink, not the Ledger's usual blue-black."},
  case_rim:{n:'Casebook: The Well-Rim',t:"Wedged in a crack of the well-rim: a stub of red pencil, Ledger-issue, stamped AUDIT. Only auditors carry red."},
  case_memo:{n:'Casebook: The Memo',t:"In Sefton's desk: a memo about four thousand chits missing from the tide-tax. Auditor Grell signed both columns."},
  case_witness:{n:'Casebook: The Lamplighter',t:"Fennick the lamplighter saw a tall man at the well in the small hours — grey coat, sleeve-guards, no Choir robe. He was counting under his breath."},
  case_kell:{n:'Casebook: Brother Kell',t:"A Choir acolyte met Sefton at the well at midnight to buy his memo. Sefton sent him away, alive, saying someone was coming who would help him. On the steps Kell passed a tall man in a grey coat, counting."},
  case_guards:{n:'Casebook: The Sleeve-Guards',t:"On the stove rail in the Ledger Hall: Grell's sleeve-guards, his name stitched in red, soaked to the elbow in well-water."},
  case_letter:{n:'Casebook: The Letter',t:"Sefton left a letter with Iolanthe Marsh, the singer at the Second Wind: it was not the Choir; look at who signs for the tide-tax, then look higher; there is an initial at the bottom of the page that shouldn't be there."},
  case_page:{n:'Casebook: The Page',t:"Torn from the tide-tax book in the Magistrate's back room: two columns, both signed by Grell, four thousand chits between them, and at the bottom one initial, T., marked approved."},
  case_grell:{n:'Casebook: Auditor Grell',t:"Grell wears a grey coat and the sleeve-guards of a clerk who never gets ink on himself. He counts under his breath when he is nervous. His red pencil is missing."},
  orrery:{n:'The Drowned Orrery',t:"Before the city, the fishers steered by five stars: the Fish, the Lamp, the Hook, the Eye and the Hand. The Hand was struck from the charts when it pointed, one night, at the god."},
  coinlore:{n:'Drowned Coins',t:"Coins from before Saltmarrow: stamped with a face that is neither king nor god, and worn smooth by a sea that wasn't there yet. Nobody knows who minted them. Mudlarks say they turn up wherever the god is dreaming hardest."}});
const CASE=['ev_body','ev_rim','ev_memo','ev_witness','ev_grell','ev_kell','ev_guards','ev_letter','ev_page'];
const caseN=()=>CASE.filter(k=>fl(k)).length;
const caseUp=k=>{if(fl(k))return;sf(k);lore({ev_body:'case_body',ev_rim:'case_rim',ev_memo:'case_memo',ev_witness:'case_witness',ev_grell:'case_grell',ev_kell:'case_kell',ev_guards:'case_guards',ev_letter:'case_letter',ev_page:'case_page'}[k]);if(qs('wellclerk')<10)sq('wellclerk',10);if(caseN()>=3)sq('wellclerk',20)};
const coinN=()=>S.f.dcoins|0;
const coinTake=id=>{sf('dcoin_'+id);S.f.dcoins=coinN()+1;hideEnt(id);lore('coinlore');toast(`Drowned coin (${coinN()}/7)`);sfx('chest')};

// ---------------- the people ----------------
Object.assign(HUM,{
  pim:{skin:150,coat:40,coat2:200,len:'long',hair:'cropped',hairc:150,hat:'cap',h:31,body:'slight',prop:'lamp',belt:200},
  grell:{skin:185,coat:150,coat2:60,len:'long',hair:'bald',h:38,body:'tall',acc:'specs',prop:'ledger',belt:40},
  fennick:{skin:130,coat:60,len:'long',hair:'wild',hairc:210,hat:'top',h:36,body:'stooped',prop:'staff',scarf:1,scarfc:200},
  marl:{skin:165,coat:30,len:'dress',hair:'bound',hairc:20,h:31,body:'avg',prop:'jar',scarf:1,scarfc:120,apron:60},
  ossian:{skin:120,coat:200,len:'robe',hair:'shaved',h:35,body:'thin',prop:'censer'},
  saffi:{skin:150,coat:90,len:'short',hair:'braided',hairc:40,h:25,body:'slight',prop:'rod',legc:150},
  sefton:{skin:118,coat:70,coat2:200,len:'long',hair:'short',hairc:30,h:33,body:'thin'},
  iolanthe:{skin:95,coat:110,len:'dress',hair:'bound',hairc:20,h:34,body:'tall',scarf:1,scarfc:210},
  kell:{skin:175,coat:200,len:'robe',hair:'shaved',h:32,body:'slight'}});
Object.assign(ART.PORT,{
  pim:{seed:301,skin:150,coat:40,hair:'cropped',hairc:150,hat:'cap'},
  grell:{seed:302,skin:185,coat:150,hair:'bald',acc:'specs'},
  fennick:{seed:303,skin:130,coat:60,hair:'wild',hairc:210,hat:'top',scarf:1,scarfc:200},
  marl:{seed:304,skin:165,coat:30,hair:'bound',hairc:20,scarf:1,scarfc:120},
  ossian:{seed:305,skin:120,coat:200,hair:'shaved'},
  saffi:{seed:306,skin:150,coat:90,hair:'braided',hairc:40,freckles:1},
  sefton:{seed:307,skin:118,coat:70,hair:'short',hairc:30},
  iolanthe:{seed:308,skin:95,coat:110,hair:'bound',hairc:20,scarf:1,scarfc:210},
  kell:{seed:309,skin:175,coat:200,hair:'shaved'}});

// ---------------- where it all is ----------------
const ENTS3={
  saltmarrow:[
    {x:36,y:25,id:'sefton',kind:'npc',n:'Sefton Vane (drowned)',spr:'sefton',talk:'c_body',beh:'lie',when:()=>qs('wellclerk')<100},
    {x:37,y:27,id:'pim',kind:'npc',n:'Constable Pim',spr:'pim',talk:'c_pim',beh:'still',face:-1},
    {x:35,y:24,id:'wellrim',kind:'thing',n:'The Well-Rim',spr:'cracks',talk:'c_rim',when:()=>!fl('ev_rim')&&qs('wellclerk')<100},
    {x:34,y:9,id:'vanedesk',kind:'thing',n:"Sefton Vane's Desk",spr:'ledger',talk:'c_desk'},
    {x:33,y:6,id:'grell',kind:'npc',n:'Auditor Grell',spr:'grell',talk:'c_grell',beh:'still',when:()=>qs('wellclerk')<100||qs('wellclerk')===102||qs('wellclerk')===103},
    {x:60,y:26,id:'iolanthe',kind:'npc',n:'Iolanthe Marsh',spr:'iolanthe',talk:'c_iolanthe',beh:'sit',face:-1},
    {x:47,y:23,id:'kell',kind:'npc',n:'Brother Kell',spr:'kell',talk:'c_kell',beh:'still',when:()=>qs('wellclerk')>=10&&qs('wellclerk')<100&&!fl('ev_kell')},
    {x:42,y:12,id:'cloakstove',kind:'thing',n:'The Cloakroom Stove',spr:'stove',talk:'c_cloak'},
    {x:39,y:3,id:'tidebook',kind:'thing',n:'The Tide-Tax Book',spr:'ledger',talk:'c_tidebook',when:()=>qs('wellclerk')>=10},
    {x:55,y:10,id:'fennick',kind:'npc',n:'Fennick the Lamplighter',spr:'fennick',talk:'c_fennick',beh:'still'},
    {x:31,y:51,id:'saffi',kind:'npc',n:'Saffi the Mudlark',spr:'saffi',talk:'c_saffi',beh:'wander'},
    {x:30,y:52,id:'fish_dock',kind:'thing',n:'A Good Spot for Fishing',spr:'net',talk:'c_fish'},
    {x:63,y:21,id:'bonestable',kind:'thing',n:'Knucklebones Table',spr:'dice',talk:'c_bones'},
    {x:45,y:17,id:'sec_bottle',kind:'thing',n:'A Bottle in the Gutter',spr:'bottle',talk:'c_bottle',when:()=>!fl('sec_bottle')},
    {x:8,y:58,id:'dc_s1',kind:'thing',n:'Something Glinting',spr:'glow',talk:'c_coin',when:()=>!fl('dcoin_dc_s1')},
    {x:50,y:58,id:'dc_s2',kind:'thing',n:'Something Glinting',spr:'glow',talk:'c_coin',when:()=>!fl('dcoin_dc_s2')},
    {x:21,y:2,id:'dc_s3',kind:'thing',n:'Something Glinting',spr:'glow',talk:'c_coin',when:()=>!fl('dcoin_dc_s3')}],
  shore:[
    {x:30,y:34,id:'marl',kind:'npc',n:'Widow Marl',spr:'marl',talk:'c_marl',beh:'sit',face:-1},
    {x:31,y:33,id:'ossian',kind:'npc',n:'Brother Ossian',spr:'ossian',talk:'c_ossian',beh:'still',when:()=>qs('breath')<100},
    {x:40,y:20,id:'orrery',kind:'thing',n:'The Drowned Orrery',spr:'orrery',talk:'c_orrery'},
    {x:10,y:28,id:'fish_shore',kind:'thing',n:'A Rock Pool',spr:'rockpool',talk:'c_fish'},
    {x:13,y:16,id:'sec_sand',kind:'thing',n:'A Mound in the Sand',spr:'sand',talk:'c_sand',when:()=>!fl('sec_sand')},
    {x:10,y:37,id:'harlcache',kind:'chest',n:"Harl's Hidden Box",spr:'chest',items:['tonic','saltbrandy','liartooth'],chits:40,when:()=>!!fl('harl_spoke')},
    {x:1,y:39,id:'dc_h1',kind:'thing',n:'Something Glinting',spr:'glow',talk:'c_coin',when:()=>!fl('dcoin_dc_h1')},
    {x:53,y:4,id:'dc_h2',kind:'thing',n:'Something Glinting',spr:'glow',talk:'c_coin',when:()=>!fl('dcoin_dc_h2')}],
  hush:[
    {x:22,y:26,id:'sec_shoe',kind:'thing',n:"A Child's Shoe",spr:'shoe',talk:'c_shoe',when:()=>!fl('sec_shoe')},
    {x:58,y:2,id:'dc_u1',kind:'thing',n:'Something Glinting',spr:'glow',talk:'c_coin',when:()=>!fl('dcoin_dc_u1')},
    {x:73,y:28,id:'dc_u2',kind:'thing',n:'Something Glinting',spr:'glow',talk:'c_coin',when:()=>!fl('dcoin_dc_u2')}],
  catacombs:[
    {x:38,y:16,id:'nineseal',kind:'thing',n:'The Ninefold Seal',spr:'nineseal',talk:'c_seal'},
    {x:34,y:31,id:'sec_skull',kind:'thing',n:'A Skull, Holding Something',spr:'skull',talk:'c_skull',when:()=>!fl('sec_skull')},
    {x:56,y:21,id:'dc_c1',kind:'thing',n:'Something Glinting',spr:'glow',talk:'c_coin',when:()=>!fl('dcoin_dc_c1')}],
  choir:[
    {x:16,y:16,id:'sec_hymn',kind:'thing',n:'A Waterlogged Hymnbook',spr:'book',talk:'c_hymn',when:()=>!fl('sec_hymn')},
    {x:22,y:41,id:'dc_o1',kind:'thing',n:'Something Glinting',spr:'glow',talk:'c_coin',when:()=>!fl('dcoin_dc_o1')}]};
for(const k in ENTS3)REACT.ENTS[k]=(REACT.ENTS[k]||[]).concat(ENTS3[k]);
// quest markers for the new quests' later goals
QUESTS.wellclerk.g[20]={m:'saltmarrow',e:'pim'};

// ---------------- THE CLERK IN THE WELL ----------------
// A noir in nine pieces of evidence. Three are enough to name a killer. All nine show who signed for him.
DLG.c_body={start:{t:()=>`*Sefton Vane lies on the cobbles beside the well under a borrowed sail-cloth. Twenty-two, maybe. Ink on his fingers, the cheap blue-black the junior clerks buy by the gallon. His mouth is a little open, like he had one more correction to make and nobody let him.*

*The market goes on around him. Fish, candles, gossip. A dead clerk is a slow morning's entertainment in Saltmarrow, and the morning is nearly over.*${fl('ev_body')?'\n\n*You have already been over him. He has nothing more to tell you, which makes two of you.*':''}`,
  on:()=>{if(qs('wellclerk')<10)sq('wellclerk',10)},
  o:[{t:`*Examine him properly.*`,if:()=>!fl('ev_body'),go:'exam'},{t:`*Cover his face again.*`,go:'END'}]},
 exam:{t:`*You kneel on the wet stone and do it properly. Dead men don't lie, people say. They just leave a lot out.*

*His mouth and throat: fresh water. Sweet, cold, well-water. No salt crust anywhere. The Choir does its drowning in the sea and it is proud of the salt.*

*His wrists: bruised, both of them, in the shape of long fingers. Somebody held him under and took their time.*

*His nails: under them, a smear of red ink. The clerks write in blue-black. Red is for corrections, and only auditors carry it.*`,on:()=>caseUp('ev_body'),xp:30,o:[{t:`*Stand up. Your knees are wet. So is everything.*`,go:'END'}]}};
DLG.c_rim={start:{t:`*The old stone rim of the market well, worn smooth by a few hundred years of buckets. On the inside lip, in a crack, something small and red is wedged where a man might have braced himself with his hip while he leaned over.*`,
  o:[{t:`*Work it loose.*`,go:'got'},{t:`*Leave it.*`,go:'END'}]},
 got:{t:`*A stub of red pencil, chewed at the end by someone who thinks with his teeth. Down the side in tiny capitals: AUDIT.*

*Somebody lost this here. People lose things when they are busy with both hands.*`,on:()=>{give('redpencil');caseUp('ev_rim')},xp:20,o:[{t:`*Pocket it.*`,go:'END'}]}};
DLG.c_desk={start:{t:()=>`*A clerk's desk like every other clerk's desk in the Ledger Hall, except this one is empty and the clerks either side are working very hard at not looking at it. Dead men's desks get cleared fast in the Ledger. Paper is expensive.*${fl('ev_memo')?'\n\n*You have already been through it.*':''}`,
  o:[{t:`*Search the drawers while nobody looks.*`,if:()=>!fl('ev_memo'),chk:['stealth',12,'memo','caught'],retry:1},
     {t:`"Constable's business. Open it."`,if:()=>!fl('ev_memo')&&qs('wellclerk')>=10,chk:['intimidate',13,'memo','caught'],retry:1},
     {t:`*Leave it.*`,go:'END'}]},
 memo:{t:`*Under a stack of tide-tax returns, folded small, a memo in a careful young hand. The kind of hand they teach you at the counting-school, before the work wears it down.*

*"Tide-tax, quarter three: 4,000 chits unaccounted. Auditor Grell has signed BOTH columns. I must tell someone. Who do you tell, when the one you'd tell is him?"*

*You read it twice. The second time it reads like a note left on a door.*`,on:()=>{give('vanememo');caseUp('ev_memo')},xp:30,o:[{t:`*Take it.*`,go:'END'}]},
 caught:{t:`*A senior clerk clears his throat at you with great precision. You step away from the desk. He goes back to his figures. You can try again when he stops looking, and he will.*`,o:[{t:`*Step away.*`,go:'END'}]}};
DLG.c_fennick={start:{t:()=>`*A stooped old man in a tall battered hat, a lamp-pole over his shoulder like a fishing rod. He smells of lamp-oil and lavender, in that order.*

"Fennick. I light 'em and I snuff 'em, and in between I see everything the city does when it thinks nobody's got a light on it." ${qs('wellclerk')>=10&&!fl('ev_witness')?'*He glances toward the market.* "That poor lad at the well."':'"Mind the third lamp. It bites."'}`,
  o:[{t:`"Were you at the market last night?"`,if:()=>qs('wellclerk')>=10&&!fl('ev_witness'),go:'saw'},
     {t:`"Anything strange on your rounds?"`,go:'rounds'},{t:`*Leave.*`,go:'END'}]},
 saw:{t:`"Small hours. Second round." *He squints back at it.* "A man at the well. Tall, thin as a tally-stick. Grey coat. Them sleeve-guards the counting-clerks wear so the ink don't spoil the cuffs. No robe on him. He weren't Choir."

*He rubs his jaw.*

"And he was counting. Under his breath. One-two-three-four, one-two-three-four. Like he was keeping time." *A pause.* "I didn't go over. I've got sixty lamps and one neck. You understand."`,on:()=>caseUp('ev_witness'),xp:25,o:[{t:`"I understand. Thank you, Fennick."`,go:'END'}]},
 rounds:{t:()=>{const T0=WORLD.time();return T0.night?`"Lamps lit, names said. Quiet night. Too quiet, my mother used to say. She said it every night for ninety years and then she died in her sleep, so maybe she had a point."`:`"Daytime. Nothing to light. I walk the row and look at the lamps and they look back." *He pats the pole.* "Come after dark. It's a different street at night. Most of 'em are."`},o:[{t:`*Nod.*`,go:'END'}]}};

// a singer who knew him
DLG.c_iolanthe={entry:()=>fl('ev_letter')?'after':'start',
 start:{t:`*She sings at the Second Wind three nights a week and on the other four she sits where she is sitting now, at the end of the bar with a glass of something brown, in a green dress that has been mended so well you'd need a lens to find it. Iolanthe Marsh. The barman says her name like it costs extra.*

"You've got the look," *she says without turning round.* "The one people get when they've been asking about Sefton. Sit down. You're making the drunks nervous."`,
  o:[{t:`"You knew him."`,go:'knew'},{t:`*Leave her to her drink.*`,go:'END'}]},
 knew:{t:`"Every Thursday. He'd sit at the front, drink one small beer for three hours and clap in the wrong places." *She turns the glass.* "He wasn't in love with me. He was in love with being twenty-two in a city that has a singer in it. It's different. It's nicer."

*She looks at you properly for the first time.*

"He gave me something to keep. The night before. Said if anything happened, I should give it to someone who wasn't the Ledger and wasn't the Choir." *She almost smiles.* "You're neither. You're not much of anything yet, are you."`,
  o:[{t:`"I'm working for Constable Pim. I want whoever did it."`,chk:['persuade',13,'give','nogive'],retry:1},
     {t:`"I know he found the four thousand chits."`,if:()=>fl('ev_memo'),go:'give'},
     {t:`*Leave her to it.*`,go:'END'}]},
 nogive:{t:`"Everyone wants whoever did it. Then they find out who it was and they want something else." *She turns back to the bar.* "Come back when you know more than I do."`,o:[{t:`*Leave.*`,go:'END'}]},
 give:{t:`*She reaches into her glove and hands you an envelope, warm, folded twice.*

*Inside, in Sefton's careful hand:* "Io. If anything happens it was not the Choir, whatever the Ledger says. Look at who signs for the tide-tax. Then look higher. There's an initial on the bottom of the page that shouldn't be there. I'm going to show it to someone at the well tonight. I think he wants to help. S."

*Iolanthe finishes her drink.*

"He thought somebody wanted to help him. That's what twenty-two looks like." *She stands, smoothing the dress.* "I'm on in ten minutes. I'll sing something for him. It'll be the wrong song, he'd like that."`,on:()=>{give('seftonletter');caseUp('ev_letter')},xp:40,o:[{t:`*Stay for the song.*`,go:'END'}]},
 after:{t:`*Iolanthe raises her glass an inch when she sees you, which from her is a speech.*`,o:[{t:`*Nod back.*`,go:'END'}]}};

// the Choir's man at the well, who did not do it
DLG.c_kell={entry:()=>fl('ev_kell')?'after':'start',
 start:{t:`*A young acolyte of the Hollow Choir stands in the lee of a wall with his hood up, wet to the knees, the way they all are. He is watching the well from a distance, the way people watch a place they were at when they shouldn't have been.*

"Brother Kell. If you're here to say the Choir did it, the Ledger said it first and louder."`,
  o:[{t:`"You were at the well last night."`,if:()=>caseN()>=2,chk:['perception',12,'admit','deny'],retry:1},
     {t:`"Did the Choir drown Sefton Vane?"`,go:'deny'},{t:`*Leave.*`,go:'END'}]},
 deny:{t:`"The Choir drowns people in the sea, with singing, and everyone comes to watch. That's the whole point." *He pulls his hood further down.* "Whoever did this did it in the dark, in fresh water, alone. That's not us. That's someone who's ashamed."`,o:[{t:`*Leave.*`,go:'END'}]},
 admit:{t:`*He looks at you for a while, then at his own wet hands.*

"Yes. Midnight. The Deacon sent me to buy the boy's memo. The Choir has its own accounts the Ledger would like to see, and we thought he might be... persuadable." *A thin laugh.* "He wasn't. He told me to go home. He said someone else was coming who would actually help him."

"I left. I was halfway down the steps when I passed him. Tall, grey coat, those sleeve-guards. Counting under his breath. He didn't even look at me." *Kell swallows.* "I should have gone back. I've been standing here all morning because I didn't go back."`,on:()=>caseUp('ev_kell'),xp:35,o:[{t:`"Tell Constable Pim what you told me."`,go:'pim'},{t:`*Leave him to it.*`,go:'END'}]},
 pim:{t:`"And have the Ledger say the Choir bought a witness?" *He shakes his head, then stops.* "No. You're right. I'll go. Someone should be braver than me today and it might as well be me."`,o:[{t:`*Leave.*`,go:'END'}]},
 after:{t:`*Brother Kell is gone from the wall. There is a wet patch where he stood all morning.*`,o:[{t:`*Leave.*`,go:'END'}]}};

// the cloakroom stove in the Ledger Hall
DLG.c_cloak={start:{t:()=>`*A cast-iron stove in the corner of the hall, where the clerks dry their gloves and their sleeve-guards on wet mornings. It is a wet morning. It is always a wet morning.*${fl('ev_guards')?'\n\n*Grell\'s sleeve-guards are still hanging there. Nobody has moved them. Nobody will.*':''}`,
  o:[{t:`*Look along the rail.*`,if:()=>!fl('ev_guards'),chk:['perception',11,'guards','noguards'],retry:1},{t:`*Warm your hands and go.*`,go:'END'}]},
 guards:{t:`*One pair of sleeve-guards is longer than the rest, made for very long arms. Stitched inside the cuff, in red thread: GRELL.*

*They are soaked to the elbow. You put one to your nose. No salt. Just the flat cold smell of well-water, and under it, faintly, red ink.*`,on:()=>caseUp('ev_guards'),xp:30,o:[{t:`*Hang them back up, exactly as they were.*`,go:'END'}]},
 noguards:{t:`*Gloves, cuffs, a scarf someone will miss. Nothing that talks to you. Yet.*`,o:[{t:`*Go.*`,go:'END'}]}};

// the tide-tax book in the Magistrate's back room
DLG.c_tidebook={start:{t:()=>`*A tall book chained to a lectern in the back room of the Magistrate's office. TIDE-TAX, QUARTER THREE, in gold that has mostly worn off. The chain is long enough to read it and short enough to remind you whose it is.*${fl('ev_page')?'\n\n*There is a neat gap in the binding where a page used to be.*':''}`,
  o:[{t:`*Find the page Sefton meant.*`,if:()=>!fl('ev_page'),chk:['lore',13,'page','nopage'],retry:1},{t:`*Leave it.*`,go:'END'}]},
 page:{t:`*It takes a while. Every figure on every page is right, in the way that only figures nobody checks are right. Then you find it. Two columns on one page, both signed by Grell, and four thousand chits that walk out of one and never arrive in the other.*

*At the bottom, in a different ink, in a heavy confident hand, one initial: T. And beside it the word* approved.

*You take the page. It comes away from the binding very quietly, as if it had been waiting.*`,on:()=>{give('tidepage');caseUp('ev_page');sf('knows_t')},xp:50,o:[{t:`*Fold it into your coat.*`,go:'END'}]},
 nopage:{t:`*Columns, columns, columns. After a while the numbers stop being numbers. You'll need a clearer head, or a better idea of what you're looking for.*`,o:[{t:`*Step back.*`,go:'END'}]}};

DLG.c_grell={start:{t:()=>`*A very tall, very thin auditor with a bald head and round spectacles, sleeve-guards pulled up to the elbow over a grey coat. His desk is the tidiest object in Saltmarrow. His fingers drum on it: one-two-three-four.*${qs('wellclerk')>=100?'\n\n*He does not look up. He has learned not to.*':''}

"Yes? Appointments are made in writing."`,
  on:()=>{if(qs('wellclerk')>=10&&!fl('ev_grell'))caseUp('ev_grell')},
  o:[{t:`"Did you know Sefton Vane?"`,if:()=>qs('wellclerk')>=10&&qs('wellclerk')<100,go:'vane'},
     {t:`"Your sleeve-guards are still wet, Auditor."`,if:()=>fl('ev_guards')&&qs('wellclerk')<100&&!fl('grell_sweated'),go:'sweat'},
     {t:`*Put the red pencil on his desk.*`,if:()=>has('redpencil')&&qs('wellclerk')<100,go:'pencil'},
     {t:`*Leave.*`,go:'END'}]},
 vane:{t:`"Vane. Junior. Adequate penmanship." *Drum, drum, drum, drum.* "A tragedy. The Choir, I'm told. They have always been careless with other people's lungs."`,o:[{t:`*Leave.*`,go:'END'}]},
 sweat:{t:`*For the first time his fingers stop. He looks at his own cuffs, which are dry, and then at you.*

"The stove in this building has not worked properly since the flood of eighty-one." *A long breath through the nose.* "You think this is theft. Four thousand chits. It is a rounding. Every quarter there are roundings, and every quarter somebody above me initials them, and the city goes on. Vane could not understand that a column can be right and also wrong. He wanted to show the page to the one man in the building who..."

*He stops. Takes his spectacles off. Puts them back on.*

"Appointments," *he says, "are made in writing."*`,on:()=>{sf('grell_sweated');sf('knows_t')},xp:40,o:[{t:`*Leave him counting.*`,go:'END'}]},
 pencil:{t:()=>`*He looks at the pencil for a long moment. His fingers stop drumming.*

"I lose a great many pencils."${caseN()>=3?` *Then, very quietly, without looking up:* "Sixty chits. Today. And the Choir pays for it, the way the Choir pays for everything. That is how accounts balance in this city. Ask anyone who signs them."`:''}`,
  o:[{t:`*Take the sixty chits.*`,if:()=>caseN()>=3,do:()=>{chits(60);sq('wellclerk',103);sf('took_grell');rep('choir',-2);rep('ledger',1)},go:'END'},
     {t:`"Keep your money. Pim will want to meet you."`,if:()=>caseN()>=3,go:'END'},
     {t:`*Take the pencil back and leave.*`,go:'END'}]}};
DLG.c_pim={start:{t:()=>{const q=qs('wellclerk');if(q>=100)return `*Constable Pim touches the brim of their cap to you.* "${q===100?'Saw him walked through the market myself. First Ledger man the Lamplighters ever put in irons. Won\'t be the last, if I have anything to do with it. I probably won\'t.':q===101?'The Magistrate handled it. Very quiet. Very tidy. I\'m sure justice was done somewhere I\'m not allowed to see.':q===102?'They took the acolyte this morning. He didn\'t struggle. They never struggle. That\'s what I can\'t stand.':q===104?'Grell\'s in the cells and that initial is on every wall in the city. The Magistrate hasn\'t been seen in two days. I\'ve never slept better or worse.':'Sefton Vane. Drowned by the Choir, the record says. The record is very clear. The record usually is.'}"`;
   return `*A slight, sharp-eyed Lamplighter in a peaked cap, a lit lamp hanging from their belt at noon because the Watch never knows when it'll need one. Constable Pim of the Lamplighters' Watch. They have the face of someone who has been told how a story ends before it starts, many times.*

"The Ledger wants an acolyte for this by sundown. Drowning's what the Choir does, they say. Neat." *Pim does not like neat.* "If it's going to be anything I'd like it to be true. Look at him. Look at the well. Ask around. Come back and tell me who. And bring me more than a feeling. I've got plenty of those."`},
  on:()=>{if(qs('wellclerk')<10)sq('wellclerk',10)},
  o:[{t:`"Here's what I have so far."`,if:()=>qs('wellclerk')>=10&&qs('wellclerk')<100,go:'case'},
     {t:`"Where would you look next?"`,if:()=>qs('wellclerk')>=10&&qs('wellclerk')<100,go:'hint'},
     {t:`*Leave.*`,go:'END'}]},
 hint:{t:()=>{const h=[];if(!fl('ev_body'))h.push('the body, properly, on your knees');if(!fl('ev_rim'))h.push('the well itself');if(!fl('ev_witness'))h.push('Fennick, who lights the market lamps');if(!fl('ev_memo'))h.push('the boy\'s desk in the Ledger Hall');if(!fl('ev_letter'))h.push('the singer at the Second Wind. He went every Thursday');if(!fl('ev_kell'))h.push('the Choir boy who\'s been staring at the well all morning');if(!fl('ev_guards'))h.push('anything wet in that Ledger Hall');if(!fl('ev_page')&&(fl('ev_letter')||fl('knows_t')))h.push('the tide-tax book in the Magistrate\'s back room. Carefully');
   return h.length?`"If I were you, which nobody pays me to be..." *Pim counts on their fingers.* "${h.slice(0,3).join('. ')}."`:`"You've turned over every stone in this city that'll turn. Now the hard part. Deciding what to do with what's underneath."`},o:[{t:`*Nod.*`,go:'start'}]},
 case:{t:()=>{const L=[];if(fl('ev_body'))L.push('well-water in his lungs, bruised wrists, red ink under his nails');if(fl('ev_rim'))L.push('an auditor\'s red pencil wedged in the well-rim');if(fl('ev_memo'))L.push('a memo about four thousand chits and two columns with Grell\'s name on both');if(fl('ev_witness'))L.push('Fennick\'s tall clerk at the well, counting');if(fl('ev_grell'))L.push('Grell himself: grey coat, sleeve-guards, drumming one-two-three-four');if(fl('ev_kell'))L.push('a Choir boy who left Sefton alive at midnight and passed the tall man on the steps');if(fl('ev_guards'))L.push('Grell\'s sleeve-guards, soaked in well-water');if(fl('ev_letter'))L.push('Sefton\'s letter: look at who signs, then look higher');if(fl('ev_page'))L.push('the tide-tax page, initialled T., approved');
   return L.length?`*You lay it out on the edge of the well. Pim listens and writes nothing down. Pim never writes anything down. Things written down go missing in this city.*\n\n*${L.join('; ')}.*\n\n"${L.length>=6?'That\'s not a case any more. That\'s a map. So. Who, and how far up?':L.length>=3?'That\'s a case. So. Who?':'That\'s a start. It isn\'t a case. Not yet.'}"`:`"Nothing yet? Then go and look."`},
  o:[{t:`"The Hollow Choir drowned him."`,if:()=>caseN()>=1,go:'choir'},{t:`"A Tallyman. The Ledger's own muscle."`,if:()=>caseN()>=1,go:'tally'},
     {t:`"Auditor Grell. He was stealing from the tide-tax, and Sefton found out."`,if:()=>caseN()>=3,go:'grell'},
     {t:`"Grell held him under. Somebody higher signed for it."`,if:()=>caseN()>=3&&(fl('ev_page')||fl('knows_t')),go:'higher'},{t:`"I need more."`,go:'END'}]},
 choir:{t:`"The Choir." *Pim looks at you for a long moment, like they're memorising your face for later.* "That's what they wanted. All right. I'll tell them."

*By evening a drowned acolyte is led through the market in chains. He does not struggle. On the Ledger steps a tall man in a grey coat watches with his hands behind his back, and his fingers drum on his own wrist.*`,on:()=>{sq('wellclerk',102);rep('choir',-2);rep('ledger',1)},o:[{t:`*Watch. You helped build this.*`,go:'END'}]},
 tally:{t:`"A Tallyman?" *Pim shakes their head.* "Tallymen don't drown people. They itemise them. And they don't carry red pencil." *A pause.* "Think again. Somebody hangs for this either way. I'd like it to be the right somebody, for a change."`,o:[{t:`*Think again.*`,go:'case'}]},
 grell:{t:`*Pim goes quiet. Then lets out a long breath, the kind you keep for funerals and pay-day.* "Grell. Of course it's Grell. Counting the strokes while he held the boy under."

*They look up the hill at the Ledger Hall, where a few windows are lit at noon.*

"I can walk in there with a lamp and a pair of irons and march him through the market in front of everyone. The Ledger won't love me for it. Or you. Or you can take it to the Magistrate, quiet as a closed book. He'll be dealt with. Probably. Somewhere nobody sees. Your call. You did the finding."`,
  o:[{t:`"In public. Let them see."`,go:'pub'},{t:`"Quietly. Take it to Thrane."`,go:'quiet'}]},
 higher:{t:()=>`*Pim reads ${has('tidepage')?'the page':'your face'} for a long time.*

"T." *They say it like a bad tooth.* "Thrane. The Magistrate who's going to hear this case. Who signs the writs that let me carry a lamp." *A laugh with nothing in it.* "You can't arrest a signature. You know that? I've tried. You put irons on a man and the signature walks out the back and initials the paperwork for his release."

*They tuck their thumbs in their belt.*

"So. Grell in irons, in public, and the T. stays in the book where it lives. Or Grell to Thrane, quietly, and we both know what that means now.${has('tidepage')?' Or. You give that page to the Unwritten and their little press on Lantern Row, and by morning every wall in Saltmarrow has a T. on it. I lose my lamp. Probably. You lose friends you didn\'t know you had.':''}"`,
  o:[{t:`"Grell. In public. It's the most we can carry."`,go:'pub'},{t:`"Take it to Thrane. Let him know that we know."`,go:'quiet'},
     {t:`"Give the page to the Unwritten. Let them print it."`,if:()=>has('tidepage'),go:'print'}]},
 pub:{t:`*Within the hour the market watches a Lamplighter with a lamp on their belt walk Auditor Grell down the Ledger steps in irons. He counts under his breath all the way down. Somebody starts to clap. Then everybody does. On the top step, behind a window, a heavier shape watches and does not clap.*`,on:()=>{sq('wellclerk',100);rep('unwritten',2);rep('ledger',-1);rep('choir',1)},xp:250,o:[{t:`*Watch him go.*`,go:'END'}]},
 quiet:{t:()=>`*Pim takes the memo and the pencil up the hill. That evening a letter arrives for you, sealed in Ledger wax: "The Magistrate's office acknowledges your assistance in a matter of internal accounting. The matter is closed." Grell's desk is empty in the morning. Nobody mentions it.*${fl('knows_t')?'\n\n*You read the letter twice. It is signed with a single heavy initial. You put it in the stove.*':''}`,on:()=>{sq('wellclerk',101);rep('ledger',2);rep('unwritten',-1);chits(40)},xp:250,o:[{t:`*Fold the letter away.*`,go:'END'}]},
 print:{t:`*Quillon's press on Lantern Row runs all night. By morning the page is on every wall in the Rib Quarter: two columns, four thousand chits, and a single heavy initial with* approved *beside it. Someone has drawn a little crown on the T.*

*Pim arrests Grell at nine, in the market, in front of everyone. Nobody claps this time. They are too busy reading.*

*The Magistrate does not come to court that day, or the next.*`,on:()=>{sq('wellclerk',104);sf('t_printed');rep('unwritten',3);rep('ledger',-3);rep('choir',1);take('tidepage')},xp:320,o:[{t:`*Go and read it on a wall, like everybody else.*`,go:'END'}]}};
REACT.NEWS.push([()=>qs('wellclerk')===100,["Did you see? A Lamplighter walked an auditor down the Ledger steps in irons!","Grell drowned that poor clerk. Counted while he did it, they say."]],
  [()=>qs('wellclerk')===104,["Have you seen the walls? A T. with a crown on it. Everyone knows whose.","The Magistrate's carriage went out the east gate at dawn with the blinds down."]],
  [()=>qs('wellclerk')===102||qs('wellclerk')===103,["They hanged a drowned acolyte for the clerk in the well. The Choir hasn't sung since.","Funny thing. That auditor, Grell, bought a new coat."]],
  [()=>qs('breath')===101,["Widow Marl laughed out loud on the shore yesterday. First time in a year."]],[()=>qs('breath')===100,["The Choir sang a new verse last night. A fisherman's voice, they say."]]);

// ---------------- A BREATH IN A JAR ----------------
DLG.c_marl={entry:()=>qs('breath')>=100?'after':'start',
 after:{t:()=>({100:`*Marl sits on her upturned boat, hands empty in her lap.* "They say he's in the song now. I go and listen sometimes. I can't pick him out. That's all right."`,101:`*Marl is mending a net and humming something you recognise.* "He always said I talked too much. Turns out he had a lot saved up." *She smiles.* "Did you find the box?"`,102:`*Marl doesn't look up when you pass.*`,103:`*Marl holds the jar against her cheek, eyes closed, listening to nothing.* "Still here," *she says.* "Both of us."`})[qs('breath')]||'…',o:[{t:`*Leave her be.*`,go:'END'}]},
 start:{t:`*A woman in a black fishing-veil sits on an upturned boat at the tide-line, a corked jar in her lap. Inside the jar there is nothing at all, and she holds it as if it might spill.*

"Harl's. His last breath. We catch them, on the Shore — old custom. The Choir man wants it for the god's song." *She nods at the robed figure standing patiently nearby.* "And I could open it. They say if you open it right, at the water, you hear what they meant to say." *Her thumb rubs the cork.* "And Quillon's man offered forty chits for it, which is a lot of chits. I don't know. You decide. I'm tired of deciding."`,
  on:()=>{if(qs('breath')<10)sq('breath',10)},
  o:[{t:`"Give it to the Choir. Let him be part of something."`,go:'choir'},
     {t:`"Open it. At the water. I'll help."`,go:'open'},
     {t:`"I'll give you forty chits for it myself."`,if:()=>S.chits>=40,go:'buy'},
     {t:`"Keep it. It's yours. Nobody gets to decide that but you."`,go:'keep'},
     {t:`"Let me think."`,go:'END'}]},
 choir:{t:`*She looks at the jar a long time. Then she stands up and walks it over to Brother Ossian, who receives it with both hands and bows so low his censer touches the sand.*

"He'll be sung," *says Ossian.* "Every night, a little. Forever, a little."`,on:()=>{sq('breath',100);rep('choir',2);sf('breath_choir')},xp:150,o:[{t:`*Watch Ossian carry it into the surf.*`,go:'END'}]},
 open:{t:`*You walk together to the water's edge. Marl kneels where the foam runs out thinnest and holds the jar low.*

"You have to sort of… catch the tune of it as it comes out. Otherwise it's just wind." *She works the cork with her thumb.*`,
  o:[{t:`*Listen for the tune.*`,do:()=>setTimeout(()=>MG.play('echo',{title:"Harl's Breath",text:'The breath comes out as a tune. Catch it, note by note, and give it back.',listen:'It sighs out…',answer:'Answer it.',win:'The tune turns into words.',rounds:[3,4,5]},ok=>{setTimeout(()=>{openDlg('c_marl',M.ents.find(e=>e.id==='marl'));showNode(ok?'spoke':'wind')},80)}),80),go:'END'},{t:`*Not yet.*`,go:'END'}]},
 spoke:{t:`*For a moment, quite clearly, under the wash of the waves, a man's voice — rough, embarrassed, fond:*

"Marl. Don't sell the boat. There's a box under the third rock past the gull-bones, west end. It's for you. I wasn't saving it for anything. I was saving it for you." *And then, softer:* "You talk too much. I liked it."

*Marl sits down in the wet sand and laughs until she cries.*`,on:()=>{sq('breath',101);sf('harl_spoke');rep('unwritten',1)},xp:200,o:[{t:`*Sit with her a while.*`,go:'END'}]},
 wind:{t:`*The cork comes out. There is a sound like a long sigh, and the sea takes it, and it is just wind.*

*Marl holds the empty jar a moment.* "Well," *she says.* "He never did say much." *She puts the jar in her pocket and doesn't look at you.*`,on:()=>{sq('breath',103);sf('breath_lost')},xp:60,o:[{t:`*Leave her.*`,go:'END'}]},
 buy:{t:`*She looks at the coins, and at you, and at the jar. Then she takes the money without touching your hand, and puts the jar in it.*

"Forty," *she says.* "He'd have laughed. He never was worth forty of anything."`,on:()=>{chits(-40);give('lastbreath');sq('breath',102);rep('choir',-1)},xp:80,o:[{t:`*Take the jar.*`,go:'END'}]},
 keep:{t:`*Something in her shoulders comes down an inch.* "Mine." *She holds the jar against her cheek.* "Yes. All right. Mine." *Brother Ossian bows to you both, unoffended, and walks away down the shore.*`,on:()=>{sq('breath',103);sf('breath_kept')},xp:120,o:[{t:`*Leave her with it.*`,go:'END'}]}};
DLG.c_ossian={start:{t:`*A thin, shaven Choir brother in sea-grey robes, a censer smoking at his side. He smells of wet stone.* "Peace. I am only waiting. Last breaths are precious to the god — every one is a note. But it is hers to give." *He swings the censer gently.* "Or not."`,o:[{t:`*Nod and leave.*`,go:'END'}]}};

// ---------------- SEVEN DROWNED COINS ----------------
DLG.c_coin={start:{t:`*In the dirt, half-buried, something round catches what light there is: a coin, green-black, stamped with a face that is neither king nor god, worn smooth by a sea that wasn't there yet.*`,o:[{t:`*Take it.*`,do:()=>{const e=DLGST&&DLGST.ent;if(e)coinTake(e.id)},go:'END'}]}};
DLG.c_saffi={start:{t:()=>{const n=coinN();return `*A small mudlark with braids tied up in fishing-line and a net over one shoulder, knees black with harbour mud.* "Saffi. I find things." *She eyes your pockets.* ${n>=7&&qs('coins')<100?'"…You\'ve got SEVEN. Show me. SHOW me."':n?`"You've got drowned ones. ${n}! I can hear them. Seven's a set. Seven's worth something."`:'"Drowned coins — the old ones, from before. They turn up in quiet places, where nobody goes. Seven makes a set. Bring me seven and I\'ll make you something."'}`},
  on:()=>{if(qs('coins')<10)sq('coins',10)},
  o:[{t:`*Give her the seven coins.*`,if:()=>coinN()>=7&&qs('coins')<100,go:'seven'},{t:`"Where should I look?"`,if:()=>qs('coins')<100,go:'hint'},{t:`*Leave.*`,go:'END'}]},
 hint:{t:`"Where nobody goes. Ends of things. The far corner of the harbour, the cold end of the shore, the top of the Hush where the paper stops. Under the god's eyelids. Wherever it's very quiet." *She sniffs.* "And they glint. Look for the glint."`,o:[{t:`*Leave.*`,go:'END'}]},
 seven:{t:`*She strings them on a length of fishing-line with enormous care, holds the chain up so the coins turn and clink, and then — visibly, painfully — hands it to you.*

"It's yours. You found 'em." *Pause.* "You could give it back sometime. If you get tired of it. No hurry."`,on:()=>{give('coinchain');sq('coins',100);S.f.dcoins=coinN()-7},xp:250,o:[{t:`"Thank you, Saffi."`,go:'END'}]}};

// ---------------- fishing & knucklebones ----------------
DLG.c_fish={start:{t:()=>{const w=(Date.now()-(S.f.fish_t||0))/60000;return w<3?`*The water here is still settling from last time. Give it a few minutes.*`:`*Dark water, slow swell. Something down there is thinking about you.*`},
  o:[{t:`*Cast a line.*`,if:()=>(Date.now()-(S.f.fish_t||0))/60000>=3,do:()=>{S.f.fish_t=Date.now();setTimeout(()=>MG.play('fish',{ease:WORLD.time().tw>0.3?1:0},ok=>{if(!ok)return;const r=R();if(r<0.08&&!fl('dcoin_fish')){sf('dcoin_fish');S.f.dcoins=coinN()+1;lore('coinlore');toast(`A drowned coin on the hook! (${coinN()}/7)`)}else if(r<0.35)give('oddfish');else if(r<0.55){chits(2+ri(6));toast('A rusted tin with chits in it.')}else give('eelpie')}),80)},go:'END'},
     {t:`*Not now.*`,go:'END'}]}};
DLG.c_bones={start:{t:`*A sticky table at the back of the Second Wind. Three old dockers play knucklebones with real knuckles, polished yellow. One of them pushes the bones toward you.* "Five chits to play. Bank thirty and the house pays fifteen."`,
  o:[{t:`*Play. (5 chits)*`,if:()=>S.chits>=5,do:()=>{chits(-5);setTimeout(()=>MG.play('bones',{},ok=>{if(ok){chits(15);toast('The house pays fifteen.')}}),80)},go:'END'},{t:`*Watch a round and leave.*`,go:'END'}]}};

// ---------------- the puzzles ----------------
DLG.c_seal={entry:()=>fl('seal_open')?'open_':'start',
 open_:{t:`*The Ninefold Seal stands open, all nine skulls awake and watching the corridor with polite interest.*`,o:[{t:`*Leave.*`,go:'END'}]},
 start:{t:`*A wall of the ossuary is set with nine skulls in three rows of three, each in its own niche, each with a stub of candle above it. Some of the candles are lit. Some are not. An inscription runs along the top in old Ossuary letters:*

**WAKE EACH SLEEPER — BUT WHO WAKES ONE, WAKES THE ONE BESIDE.**

*Behind the wall, faintly, you can hear something waiting to be found.*`,
  o:[{t:`*Light the candles.*`,do:()=>setTimeout(()=>MG.play('lights',{},ok=>{if(ok){sf('seal_open');give('ninering');xp(150);lore('ossuary');setTimeout(()=>{openDlg('c_seal',M.ents.find(e=>e.id==='nineseal'));showNode('won')},900)}}),80),go:'END'},{t:`*Leave it.*`,go:'END'}]},
 won:{t:`*With the last candle, all nine skulls are awake. There is a click behind the wall, and the central skull's jaw drops open. Inside, on a tongue of yellowed bone, lies a ring of nine tiny skulls — each one, you notice, with its eyes open.*`,o:[{t:`*Take the ring.*`,go:'END'}]}};
/* the orrery's verse: on Novice the answer is simply the one left out; above that every constellation is named
   and the answer is the one nothing in the verse points at; on Hard and Godlike a sixth constellation joins in */
const ORRERY_VERSE=()=>{const dc=DF().dc;
  if(dc<0)return `**THE FISH SWIMS WEST OF THE LAMP.**\n**THE LAMP HANGS OVER THE HOOK.**\n**THE HOOK IS CAUGHT IN THE EYE.**\n**TURN TO THE ONE THE OTHERS FORGOT.**`;
  if(dc===0)return `**THE LAMP HANGS OVER THE HOOK.**\n**THE HAND HOLDS UP THE LAMP.**\n**THE FISH SWIMS INTO THE EYE.**\n**THE HOOK IS CAUGHT IN THE FISH.**\n**THE EYE WATCHES THE LAMP.**\n**TURN TO THE ONE THAT NOTHING POINTS AT.**`;
  return `**THE EYE WATCHES THE CROWN.**\n**THE HOOK IS CAUGHT IN THE FISH.**\n**THE CROWN SITS ON THE LAMP.**\n**THE HAND HOLDS UP THE HOOK.**\n**THE LAMP HANGS OVER THE EYE.**\n**THE FISH SWIMS UNDER THE CROWN.**\n**THE EYE ONCE FED THE HAND — OR SO THE HAND SAYS; THE HAND LIES.**\n**TURN TO THE ONE THAT NOTHING POINTS AT.**`};
DLG.c_orrery={entry:()=>fl('orrery_open')?'open_':'start',
 open_:{t:`*The Drowned Orrery's disc stands turned to the Hand. Even by day, faint lines of stars glimmer in it now.*`,o:[{t:`*Leave.*`,go:'END'}]},
 start:{t:()=>WORLD.time().night?`*At night the great stone disc is alive with pale points of light — ${DF().dc>=1?'six':'five'} constellations drawn in drowned silver, and a ring you can turn by hand. Around the rim, a verse is cut:*

${ORRERY_VERSE()}`:`*A tall disc of sea-worn stone, carved with five sets of tiny holes. In daylight it is just stone. Barnacles have grown in some of the holes.*

*There is a ring around the rim that might turn — but whatever it is meant to show, it does not show it by day.*`,
  on:()=>lore('orrery'),
  o:[{t:`*Turn the ring to the Fish.*`,if:()=>WORLD.time().night,go:'wrong'},{t:`*Turn it to the Lamp.*`,if:()=>WORLD.time().night,go:'wrong'},{t:`*Turn it to the Hook.*`,if:()=>WORLD.time().night,go:'wrong'},
     {t:`*Turn it to the Eye.*`,if:()=>WORLD.time().night,go:'wrong'},{t:`*Turn it to the Crown.*`,if:()=>WORLD.time().night&&DF().dc>=1,go:'wrong'},{t:`*Turn it to the Hand.*`,if:()=>WORLD.time().night,go:'right'},{t:`*Come back after dark.*`,if:()=>!WORLD.time().night,go:'END'},{t:`*Leave.*`,go:'END'}]},
 wrong:{t:`*The ring grinds round. The stars on the disc dim, one by one, as if embarrassed for you, then brighten again.*`,o:[{t:`*Try again.*`,go:'start'},{t:`*Leave.*`,go:'END'}]},
 right:{t:`*You turn the ring to the one constellation nothing in the verse points at — five stars in the shape of an open hand. The disc shudders. All the other stars go out, and the Hand burns white, pointing up the beach at the dark shape of the god's Brow.*

*A drawer slides out of the stone at knee height. In it, wrapped in oilcloth, a lens of smoky crystal.*`,on:()=>{sf('orrery_open');give('starlens')},xp:200,o:[{t:`*Take the lens.*`,go:'END'}]}};

// ---------------- secrets ----------------
DLG.c_bottle={start:{t:`*A green bottle in the gutter, corked and sealed with candle-wax, a curl of paper inside. It has come a long way to land in a gutter.*`,o:[{t:`*Break it open.*`,go:'read'},{t:`*Leave it.*`,go:'END'}]},
 read:{t:`*"To whoever. The light still works. I polish the lens every day. I just can't remember which way the sea is. The god turned over in his sleep and now the sea is on every side. If you are a ship: I am sorry. I am still shining. — the Keeper, Sorrow Point."*`,on:()=>{sf('sec_bottle');give('keeperletter');hideEnt('sec_bottle')},xp:30,o:[{t:`*Keep the letter.*`,go:'END'}]}};
DLG.c_sand={start:{t:`*A low mound in the sand above the tide-line, too regular to be natural. Gull-feathers have been pushed into it in a ring, quills down.*`,o:[{t:`*Dig.*`,go:'dig'},{t:`*Leave it.*`,go:'END'}]},
 dig:{t:`*A forearm down, your fingers find a tin box with a child's handwriting on the lid: TREZHUR. Inside: three chits, a perfect shell, a gull's skull, and a drawing of a tall person with a sword, labelled ME WHEN I AM BIG.*`,on:()=>{sf('sec_sand');chits(3);give('gullskull');hideEnt('sec_sand')},xp:30,o:[{t:`*Take the skull. Leave the drawing.*`,go:'END'}]}};
DLG.c_shoe={start:{t:`*A child's shoe, buttoned, the leather gone grey and papery like everything in the Hush. Inside it, written in ink on the insole, a name: "BENJY — if found, he lives on Cooper's Row."*

*Cooper's Row hasn't existed for sixty years. But you read the name aloud, and for a moment the shoe looks less grey.*`,o:[{t:`*Say the name again, louder.*`,do:()=>{sf('sec_shoe');xp(40);hideEnt('sec_shoe');toast('Somewhere, a name is a little less forgotten.')},go:'END'},{t:`*Leave it.*`,go:'END'}]}};
DLG.c_skull={start:{t:`*A skull set apart from the others on its shelf, jaw tied shut with a faded ribbon. Something is folded in its mouth.*`,o:[{t:`*Untie the ribbon.*`,go:'read'},{t:`*Leave it be.*`,go:'END'}]},
 read:{t:`*A letter, very old: "My dearest — they say we must give our bones to the Ossuary, so I am giving you mine. Here it is: the whole of me, minus one letter. Look after it. Visit sometimes. Bring the good bread. — M."*

*Tucked in with the letter, payment for the bread, presumably: a little purse.*`,on:()=>{sf('sec_skull');chits(25);hideEnt('sec_skull')},xp:30,o:[{t:`*Retie the ribbon. Gently.*`,go:'END'}]}};
DLG.c_hymn={start:{t:`*A hymnbook swollen with seawater, open at the last hymn. The last page has been torn out, carefully, along a ruler.*

*In the margin beside the tear, in a different hand: "The verse they cut out was the one about waking up."*`,o:[{t:`*Read the hymn above it.*`,do:()=>{sf('sec_hymn');xp(30);lore('hymnal');hideEnt('sec_hymn')},go:'END'},{t:`*Leave it.*`,go:'END'}]}};
Object.assign(LORE,{ossuary:LORE.ossuary||{n:'The Ninefold Seal',t:"The Ossuary sealed its treasures behind riddles that only the patient could solve. The monks believed patience was the only virtue the dead could recognise."},
  hymnal:{n:'The Cut Verse',t:"Every Choir hymnal ends one verse early. The missing verse, it is said, was about waking up — about the god opening his eyes, and the sea draining out of the world like water from a tipped bowl. The Choir removed it. Some say for good reason."}});

// ---------------- sprites for the new things (and a fallback to the prop painter) ----------------
(function(){const base=ART.thing;
ART.thing=function(g,type,cx,cy,t,seed){const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
  switch(type){
    case 'glow':{// a drowned coin, half in the dirt, catching the light
      P(cx-3,cy-2,6,3,60);P(cx-2,cy-3,4,1,90);P(cx-2,cy-2,4,2,150);P(cx-1,cy-2,1,1,200);const tw=(Math.sin(t*3+seed)+1)/2;if(tw>0.7){P(cx+1,cy-6,1,3,255);P(cx,cy-5,3,1,255)}P(cx-4,cy,8,1,40);return}
    case 'scribble':{// a chalked slate propped against the wall
      P(cx-8,cy-20,16,18,34);P(cx-8,cy-20,16,1,90);P(cx-8,cy-20,1,18,70);P(cx+7,cy-20,1,18,20);
      for(let i=0;i<4;i++){const w=6+((seed*7+i*5)%7);P(cx-6,cy-17+i*4,w,1,215);if(i%2)P(cx-6+w+1,cy-17+i*4,2,1,200)}P(cx-9,cy-2,18,2,20);P(cx-6,cy,2,2,60);P(cx+4,cy,2,2,60);return}
    case 'spear':{// a lance planted in the shallows, pennant stirring
      P(cx,cy-44,1,44,150);P(cx+1,cy-44,1,44,100);P(cx-1,cy-48,3,4,220);P(cx,cy-51,1,3,240);const f=Math.sin(t*2+seed)*2;for(let i=0;i<9;i++){P(cx+2+i,cy-43+Math.round(f*i/9),1,7-Math.floor(i/2),i%3?200:170)}
      P(cx-3,cy-1,7,2,70);return}
    case 'salt':{// salt-dead curled asleep, breathing
      const br=Math.sin(t*0.9+seed)*0.5;for(const [dx,dy,r] of [[-6,0,5],[2,-1,6],[8,1,4]]){g.fillStyle=gr(205);g.beginPath();g.ellipse(cx+dx,cy-r+dy,r+br,r*0.7+br*0.5,0,0,7);g.fill();g.fillStyle=gr(240);g.fillRect(cx+dx-r+2,cy-r*1.5+dy,r,1);g.fillStyle=gr(120);g.fillRect(cx+dx-1,cy-r+dy+1,2,1)}
      P(cx-12,cy+1,24,1,90);return}
    case 'cracks':{// something small and red in the well-rim
      P(cx-3,cy-2,6,1,90);P(cx-2,cy-3,4,1,60);P(cx-1,cy-4,4,1,40);P(cx+2,cy-5,1,1,250);return}
    case 'ledger':{// a clerk's desk with an open ledger
      P(cx-10,cy-12,20,3,110);P(cx-10,cy-9,20,1,60);P(cx-9,cy-9,2,9,70);P(cx+7,cy-9,2,9,70);P(cx-7,cy-15,14,3,220);P(cx-7,cy-15,14,1,250);P(cx,cy-15,1,3,120);for(let i=0;i<3;i++){P(cx-6,cy-14+i,5,1,i%2?180:150);P(cx+2,cy-14+i,4,1,170)}P(cx+6,cy-19,1,5,30);return}
    case 'dice':{// a sticky table, knucklebones on it
      P(cx-11,cy-12,22,3,100);P(cx-11,cy-9,22,1,50);P(cx-10,cy-9,2,9,60);P(cx+8,cy-9,2,9,60);for(let i=0;i<3;i++){const x=cx-6+i*5,y=cy-15+(i%2);P(x,y,3,3,225);P(x+1,y+1,1,1,30)}P(cx+6,cy-16,2,4,60);return}
    case 'sand':{// a mound ringed with gull-feathers
      g.fillStyle=gr(170);g.beginPath();g.ellipse(cx,cy-2,10,4,0,Math.PI,0);g.fill();P(cx-10,cy-2,20,2,140);for(let i=0;i<7;i++){const a=i/7*Math.PI*2,x=cx+Math.cos(a)*11,y=cy-2+Math.sin(a)*4;P(x,y-5,1,5,245);P(x,y-6,1,1,200)}return}
    case 'nineseal':{// nine skulls in a slab of ossuary wall, candles over the awake ones
      const open_=fl('seal_open');P(cx-13,cy-34,26,34,70);P(cx-13,cy-34,26,2,120);P(cx-13,cy-34,2,34,100);P(cx+11,cy-34,2,34,40);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=cx-10+i*8,y=cy-30+j*10,lit=open_||((i+j*3+seed)%3===0);P(x,y,6,7,20);P(x+1,y+1,4,4,lit?205:120);P(x+2,y+5,2,1,lit?180:100);P(x+1,y+2,1,1,lit?255:10);P(x+3,y+2,1,1,lit?255:10);
        if(lit){P(x+2,y-2,1,2,200);if(Math.sin(t*9+i+j*3)>-0.3)P(x+2,y-3,1,1,255)}}
      if(open_){P(cx-3,cy-18,6,4,8)}P(cx-14,cy-1,28,2,40);return}
    case 'orrery':{// a stone disc on a pedestal; at night its stars wake
      const night=WORLD.time().night;P(cx-3,cy-14,6,14,100);P(cx-3,cy-14,2,14,130);P(cx-6,cy-2,12,2,80);
      g.fillStyle=gr(110);g.beginPath();g.arc(cx,cy-26,13,0,7);g.fill();g.fillStyle=gr(80);g.beginPath();g.arc(cx,cy-26,10,0,7);g.fill();g.strokeStyle=gr(150);g.lineWidth=1;g.beginPath();g.arc(cx,cy-26,12,0,7);g.stroke();
      const st=[[-6,-4],[-3,-6],[0,-3],[4,-5],[6,-1],[-5,2],[-1,4],[3,3],[5,6],[-2,-1],[1,0]];for(const [dx,dy] of st){const v=night?(fl('orrery_open')&&dx<0&&dy>0?255:150+Math.sin(t*3+dx*dy)*90):70;P(cx+dx,cy-26+dy,1,1,v)}
      if(fl('orrery_open')){P(cx-1,cy-14,3,2,30)}return}
    case 'bottle':{// a green bottle in the gutter, paper curled inside
      P(cx-6,cy-4,10,4,70);P(cx-6,cy-4,10,1,140);P(cx+4,cy-3,3,2,90);P(cx+7,cy-3,1,2,180);P(cx-4,cy-3,5,1,225);P(cx-3,cy-2,3,1,200);return}
  }
  base(g,type,cx,cy,t,seed);
  if(!['grave_new','stair','gate','shrine','hlamp','lectern','door','cabinet','chest','sack','nest','book','note','fwell','rib','pool','rift','shaft','way','mirror','archivist','heart','tower','ghostship','statue_glass'].includes(type)){try{ART.prop(g,type,cx,cy,t,0,seed)}catch(e){}}};
})();

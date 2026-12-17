// ===== THE WORLD REMEMBERS: reputation effects, news that travels, things that change after what you did =====
const REACT={};
REACT.FN={ledger:'The Ledger',choir:'The Hollow Choir',unwritten:'The Unwritten'};
REACT.r=f=>(S&&S.rep&&S.rep[f])||0;
// renown: how many great, merciful things the city has heard about
REACT.renown=()=>['salt_peace','queen_sated','watcher_closed','nobody_peace','draft_peace','abbot_done','pell_restored','sgt_home','rift_fixed'].filter(k=>fl(k)).length+(qs('kesh')===100?1:0)+(qs('ink')===100?1:0);
REACT.dread=()=>['killed_saltmother','killed_abbot','killed_sirnobody','teethe_dead','kesh_betray'].filter(k=>fl(k)).length;
REACT.title=()=>{const r=REACT.renown(),d=REACT.dread();if(d>=3&&d>r)return 'the one they cross the street to avoid';if(r>=5)return 'the one who closed the eye';if(r>=3)return 'the stranger who helps';if(d>=2)return 'the stranger with the blade';return ''};

// ---- prices: friends pay less, enemies pay more ----
REACT.priceK=who=>{const v=who==='quillon'?REACT.r('unwritten'):who==='oddny'?Math.min(4,REACT.renown())-REACT.dread():0;return Math.max(0.7,Math.min(1.3,1-0.06*v))};
REACT.price=(it,who)=>Math.max(1,Math.round(it.v*REACT.priceK(who)));
REACT.priceNote=who=>{const k=REACT.priceK(who);return k<0.97?(who==='quillon'?' Quillon gives you the price he gives the Unwritten.':' Oddny waves a hand: "For you, friend\'s price."'):k>1.03?(who==='quillon'?' Quillon adds a surcharge he calls "the cost of discretion".':' Oddny charges you what she charges strangers she does not trust.'):''};
// the Unwritten keep a few things under the counter for friends
REACT.extraStock=who=>who==='quillon'&&REACT.r('unwritten')>=3?['scroll_inkblot','emberjar','gullskull']:[];

// ---- what people say: news about your deeds, and how their faction feels about you ----
REACT.NEWS=[
  [()=>fl('watcher_closed'),["They say someone stared the eye down. Stared down the SKY.","The eye over the Brow blinked. Then it closed. My nan wept."]],
  [()=>fl('watcher_dead')&&!fl('watcher_closed'),["The eye over the Brow is gone. Bled out across the sky, they say.","Nobody's looking at us from Outside any more. I almost miss it."]],
  [()=>fl('salt_peace'),["My cousin went down into the Warrens. Says the salt-dead are asleep. Asleep! Curled up like cats.","Nobody's been taken by the salt-dead in weeks. The Ossuary calls it a miracle."]],
  [()=>fl('killed_saltmother'),["The salt-dead wail all night now. Somebody killed their mother.","They found a crown of tears in the Warrens. Nobody wants to touch it."]],
  [()=>qs('ink')===100,["Grandad's name came back on his stone this morning. Grey ink, but it's there.","The clerks are crying in the archive. The old records have words in them again."]],
  [()=>qs('kesh')===100,["Kesh's boy was out on the steps today. Hands like hands again!","Mother Kesh bought back her pans. All of them. She's insufferable. It's wonderful."]],
  [()=>fl('tobin_salt')||fl('kesh_betray'),["Poor Kesh. The boy's all salt now. She sits by the window with him.","Kesh doesn't sell pans any more. Doesn't sell anything."]],
  [()=>fl('nobody_peace'),["There's a knight in the Hush who's stopped fighting. Just stands there, holding nothing.","They say someone told Sir Nobody his own story. Took all night."]],
  [()=>fl('killed_abbot'),["The Ossuary bells won't stop. Somebody broke the Bone-Abbot.","The monks say the Abbot will be reassembled. They say it like a threat."]],
  [()=>fl('teethe_dead'),["No more bargains in the Narrows. Mr. Teethe's hat turned up in a gutter, still grinning.","My smile came back! It was in a jar. In a JAR."]],
  [()=>fl('sgt_home'),["The old Sergeant's home. Sits by his door and salutes the tide.","Somebody finally told the Sergeant the war was over."]],
  [()=>fl('draft_peace'),["The god turned over in his sleep last night. Gently, for once."]]];
REACT.FACTION={
  ledger:{hi:["Ah. The one with the clean account. Do go ahead of the queue.","The Magistrate mentioned you. Favourably. He has never done that.","Your column balances. It's beautiful."],
    lo:["That's the one. Don't make eye contact. It's on file.","You are in arrears, you know. With interest.","The Tallymen have your name. Underlined. Twice."]},
  choir:{hi:["Sleep well, sibling. The sea is over you.","The Deacon says you will drown beautifully. It's a compliment.","We sang for you last night. You didn't hear. That's how it should be."],
    lo:["You woke the drowned. You will not be sung for.","The Choir does not forget a wrong note.","Go away. The sea is listening."]},
  unwritten:{hi:["Psst — the cat's still out of the bag. Thanks to you.","Calla says you're an improvisation. Highest praise.","We wrote your name on the Ledger door. Upside down. In soup."],
    lo:["You're a full stop, friend. We don't like full stops.","The Unwritten don't owe you a word.","Don't heckle us. We heckle."]}};
REACT.GREET={hi:["You're {name}, aren't you? The one everyone's talking about.","{Name}! Mind if I shake your hand? I'll wash it after. Kidding.","My kids play at being you now."],
  dread:["Please — I haven't done anything.","*steps out of your way without looking at you*","You're the one with the blade. Aren't you."]};
const FK_F={ledger:'ledger',choir:'choir',drowned:'choir',unwritten:'unwritten'};
REACT.bark=e=>{const fk=e.def&&e.def.fk;if(fk==='forgotten'||fk==='drowned')return null;const pool=[];
  const f=FK_F[fk];if(f){const r=REACT.r(f);if(r>=3)pool.push(...REACT.FACTION[f].hi);else if(r<=-2)pool.push(...REACT.FACTION[f].lo)}
  for(const [c,L] of REACT.NEWS){try{if(c())pool.push(...L)}catch(err){}}
  const rn=REACT.renown(),dr=REACT.dread();if(rn>=3&&dr<rn)pool.push(...REACT.GREET.hi);if(dr>=2&&dr>=rn)pool.push(...REACT.GREET.dread);
  if(!pool.length)return null;const name=S.pc.name;return pool[ri(pool.length)].replace(/\{name\}/g,name).replace(/\{Name\}/g,name)};

// ---- things in the world that only appear because of what you did ----
// (new entities with their own ids: old saves have no state for them, so nothing breaks)
REACT.ENTS={
  saltmarrow:[
    {x:6,y:44,id:'tobin_well',kind:'npc',n:'Tobin',spr:'tobin',talk:'r_tobin',beh:'wander',when:()=>qs('kesh')===100},
    {x:9,y:6,id:'r_gravecandles',kind:'thing',n:'Candles on the Graves',spr:'candles',talk:'r_gravecandles',when:()=>qs('ink')===100},
    {x:34,y:26,id:'r_wanted',kind:'thing',n:'Notice of Arrears',spr:'sign',talk:'r_wanted',when:()=>REACT.r('ledger')<=-3},
    {x:42,y:44,id:'r_scrawl',kind:'thing',n:'Fresh Graffiti',spr:'scribble',talk:'r_scrawl',when:()=>REACT.r('unwritten')>=3},
    {x:66,y:24,id:'r_toast',kind:'thing',n:'A Chalked Board',spr:'sign',talk:'r_toast',when:()=>REACT.renown()>=3}],
  shore:[{x:25,y:6,id:'r_browoffer',kind:'thing',n:'Offerings at the Brow',spr:'candles',talk:'r_browoffer',when:()=>!!fl('watcher_dead')}],
  hush:[{x:57,y:31,id:'r_lance',kind:'thing',n:'A Lance in the Shallows',spr:'spear',talk:'r_lance',when:()=>!!fl('nobody_peace')}],
  catacombs:[{x:10,y:37,id:'r_sleepers',kind:'thing',n:'Sleeping Salt-Dead',spr:'salt',talk:'r_sleepers',when:()=>!!fl('salt_peace')}]};

DLG.r_tobin={start:{t:`*Tobin is out on the steps with a ball made of knotted net, throwing it at the wall and catching it, throwing it and catching it, as though catching were a thing he invented this morning.*

"Watch!" *He throws. He catches.* "Mum says I'm not to be a nuisance to you. Am I being a nuisance?" *He throws.* "I'm going to be a fisherman. Or a god. Haven't decided."`,o:[{t:`*Catch the ball when he throws it to you.*`,go:'catch'},{t:`*Leave him to it.*`,go:'END'}]},
  catch:{t:`*You catch it. He whoops as though you had done a miracle, which, you suppose, is fair.*`,xp:10,o:[{t:`*Throw it back.*`,go:'END'}]}};
DLG.r_gravecandles={start:{t:`*Someone has lit candles on every grave in the row. The names on the stones are back — grey and faint, as if written in ash, but there. A child is tracing one with her finger, reading it out loud, very slowly.*`,o:[{t:`*Read one of the names with her.*`,xp:10,go:'END'},{t:`*Leave them to it.*`,go:'END'}]}};
DLG.r_wanted={start:{t:()=>`*A notice nailed to the post, in the Ledger's careful hand:*

**ARREARS — NOTICE OF INTEREST**
*The party known as ${S.pc.name} is hereby informed that their account is IN DEFAULT. Interest accrues by the hour. Settlement is expected. Settlement is always expected.*

*Someone has drawn a small, rude moth in the corner.*`,o:[{t:`*Tear it down.*`,do:()=>{hideEnt('r_wanted');rep('unwritten',1)},go:'END'},{t:`*Leave it.*`,go:'END'}]}};
DLG.r_scrawl={start:{t:()=>`*Fresh chalk on the old wall, big letters, very pleased with themselves:*

**${S.pc.name.toUpperCase()} WAS HERE. ${S.pc.name.toUpperCase()} IS STILL HERE. THE LEDGER CAN'T COUNT TO ${S.pc.name.toUpperCase()}.**

*Underneath, smaller: "meeting thursday, bring soup".*`,o:[{t:`*Add a flourish.*`,xp:10,go:'END'},{t:`*Leave it.*`,go:'END'}]}};
DLG.r_toast={start:{t:()=>{const L=[];if(fl('watcher_dead'))L.push('THE EYE — CLOSED');if(fl('salt_peace'))L.push('THE SALT-DEAD — SLEEPING');if(qs('kesh')===100)L.push('KESH\'S BOY — WELL');if(qs('ink')===100)L.push('THE NAMES — BACK');if(fl('nobody_peace'))L.push('THE KNIGHT — AT REST');if(fl('sgt_home'))L.push('THE SERGEANT — HOME');
  return `*A board outside the Second Wind, chalked in Oddny's square hand:*

**TONIGHT'S TOASTS**
${L.map(s=>'*'+s+'*').join('\n')}

*At the bottom, underlined twice: "The one who did it drinks for half."*`},o:[{t:`*Go in.*`,go:'END'}]}};
DLG.r_browoffer={start:{t:()=>`*At the foot of the Brow, where the eye used to look down, someone has left offerings: stubs of candle, a fish-hook, a child's drawing of a big eye with an X through it. And a shell with a name scratched on it.*

*The name is yours. Spelled slightly wrong.*`,o:[{t:`*Leave them be.*`,xp:10,go:'END'}]}};
DLG.r_lance={start:{t:`*Sir Nobody's lance stands planted in the shallows where he fought, pennant hanging limp. Something has been written on the pennant since — in the Hush's own fading ink — and it is slowly becoming more legible every day.*

*It is the beginning of a story.*`,o:[{t:`*Read what there is of it.*`,xp:10,go:'END'},{t:`*Leave it.*`,go:'END'}]}};
DLG.r_sleepers={start:{t:`*Three of the salt-dead lie curled together against the crystal, breathing in long, slow, salt-crackling breaths. One of them has its thumb in its mouth. None of them wake as you pass.*`,o:[{t:`*Tread softly.*`,go:'END'}]}};

// ===== FIGHTS WITH A GOAL: a woman to keep alive, a drowning to stop, a hall to get out of =====
// New ids only. The fights themselves run in tactics.js (TX.ENC); this file holds the people, the words and the rewards.

Object.assign(ITEMS,{
  saintknuckle:{n:'Knuckle of an Unnamed Saint',slot:'trinket',m:{wis:1},v:45,fx:'knuckle',d:"A finger-bone wired to a loop of tarnished silver. The reliquary's label was eaten by damp, so nobody knows whose it was, and the knuckle seems fine with that. Holy light you call down hits 2 harder. +1 Wisdom."},
  bettribbon:{n:"Bett's Ribbon",slot:'trinket',m:{will:1,cha:1},v:0,fx:'ribbon',d:"A blue hair ribbon, washed grey. A girl in Saltmarrow tied it on her mother so she would be easy to find. Once per fight, when you are stunned, someone remembers you and you shake it off. +1 Will, +1 Charisma."},
  wennaconch:{n:"Wenna's Conch",slot:'trinket',m:{sk:{persuade:1,perception:1}},v:0,fx:'conch',d:"A whelk shell with a hole worn in the side. Put it to your ear and you hear the sea a moment before it does anything. Once per fight, when an enemy winds up a blow you can see coming, you get 2 extra moves to get out of the way. +1 Persuade, +1 Perception."}});

Object.assign(QUESTS,{
  ada:{n:'The Remembered Woman',s:{10:"A girl called Bett, in the Rib Quarter, says her mother walked into the fog after her grandmother and hasn't come back. Her name is Ada Pellow. She went into the Hush.",
      20:"I found Ada Pellow in the Hush. The Forgettings are circling her because somebody still remembers her, and to them that smells like supper.",
      100:"Ada Pellow is home. Bett has stopped standing in the doorway.",101:"The Forgettings got Ada Pellow. Somewhere in the Hush a coat with nobody in it is wearing her shawl."},g:{10:{m:'hush',e:'ada'},20:{m:'hush',e:'ada'}}},
  wenna:{n:'A Wrong Note',s:{10:"Three acolytes of the Hollow Choir are drowning a woman in the shallows of the Skull-Shore, slowly, to music.",
      100:"Wenna Crale is alive. She mends nets on the beach again and sings, a little off-key, on purpose.",101:"I talked the acolytes out of it. Wenna Crale walked away up the beach and did not look back.",
      102:"Wenna Crale was given to the god. The acolytes said thank you."},g:{10:{m:'shore',e:'ritpilgrim'}}}});

Object.assign(LORE,{
  bonetide:{n:'The Bone-Tide',t:"Not every bone in the catacombs stayed where it was put. The monks call it the bone-tide: when a sealed reliquary is opened without the proper prayers, the walls give up what they hold, and they keep giving. The monks do not fight it. They walk out briskly and come back next week."},
  wrongnote:{n:'Wrong Notes',t:"The Hollow Choir teaches that a wrong note sung at service is a crack in the god's dream, and that the singer must be returned to the sea to be tuned. In practice they mean whoever sang loudest and worst. The fishermen sing badly on purpose, in their own boats, where nobody from the Choir can hear."}});

Object.assign(HUM,{
  ada:{skin:160,coat:110,len:'dress',hair:'bound',hairc:60,h:32,body:'avg',apron:200,scarf:1,scarfc:170},
  bett:{skin:165,coat:150,len:'dress',hair:'braided',hairc:50,h:22,body:'slight'},
  wenna:{skin:135,coat:80,len:'dress',hair:'wild',hairc:30,h:31,body:'thin',apron:120}});
Object.assign(ART.PORT,{
  ada:{seed:311,skin:160,coat:110,hair:'bound',hairc:60,scarf:1,scarfc:170},
  bett:{seed:312,skin:165,coat:150,hair:'braided',hairc:50,freckles:1},
  wenna:{seed:313,skin:135,coat:80,hair:'wild',hairc:30}});

const ENTS4={
  hush:[
    {x:18,y:34,id:'ada',kind:'npc',n:'Ada Pellow',spr:'ada',talk:'c_ada',beh:'still',face:-1,when:()=>!fl('ada_home')&&!fl('ada_lost')},
    {x:13,y:31,id:'adah1',kind:'foe',foe:'forgetting',group:'adahunt',when:()=>!!fl('ada_hunt')&&!fl('ada_saved')&&!fl('ada_lost')},
    {x:16,y:29,id:'adah2',kind:'foe',foe:'forgetting',group:'adahunt',when:()=>!!fl('ada_hunt')&&!fl('ada_saved')&&!fl('ada_lost')},
    {x:12,y:38,id:'adah3',kind:'foe',foe:'forgetting',group:'adahunt',when:()=>!!fl('ada_hunt')&&!fl('ada_saved')&&!fl('ada_lost')&&DF().dc>0}],
  saltmarrow:[
    {x:23,y:33,id:'bett',kind:'npc',n:'Bett',spr:'bett',talk:'c_bett',beh:'still'},
    {x:24,y:34,id:'adahome',kind:'npc',n:'Ada Pellow',spr:'ada',talk:'c_adahome',beh:'still',face:-1,when:()=>!!fl('ada_home')}],
  shore:[
    {x:14,y:38,id:'ritpilgrim',kind:'npc',n:'Wenna Crale',spr:'wenna',talk:'c_wenna',beh:'sit',auto:1,autoR:7,when:()=>!fl('rit_lost')&&!fl('wenna_gone')},
    {x:12,y:37,id:'ritc1',kind:'npc',n:'Drowned Acolyte',spr:'acolyte',talk:'c_ritacolyte',foe:'acolyte',group:'ritchant',beh:'kneel',when:()=>!fl('rit_spared')&&!fl('rit_lost')},
    {x:16,y:37,id:'ritc2',kind:'npc',n:'Drowned Acolyte',spr:'acolyte',talk:'c_ritacolyte',foe:'acolyte',group:'ritchant',beh:'kneel',when:()=>!fl('rit_spared')&&!fl('rit_lost')},
    {x:14,y:39,id:'ritc3',kind:'npc',n:'Drowned Acolyte',spr:'acolyte',talk:'c_ritacolyte',foe:'acolyte',group:'ritchant',beh:'kneel',when:()=>!fl('rit_spared')&&!fl('rit_lost')}],
  catacombs:[
    {x:30,y:19,id:'bonereliq',kind:'thing',n:'A Sealed Reliquary',spr:'chest',talk:'c_reliq',when:()=>!fl('bonetide')},
    {x:22,y:20,id:'bt1',kind:'foe',foe:'bonecrab',group:'bonetide',when:()=>!!fl('bonetide')&&!fl('bonetide_done')},
    {x:29,y:24,id:'bt2',kind:'foe',foe:'bonecrab',group:'bonetide',when:()=>!!fl('bonetide')&&!fl('bonetide_done')},
    {x:24,y:25,id:'bt3',kind:'foe',foe:'bonecrab',group:'bonetide',when:()=>!!fl('bonetide')&&!fl('bonetide_done')},
    {x:32,y:22,id:'bt4',kind:'foe',foe:'bonecrab',group:'bonetide',when:()=>!!fl('bonetide')&&!fl('bonetide_done')}]};
for(const k in ENTS4)REACT.ENTS[k]=(REACT.ENTS[k]||[]).concat(ENTS4[k]);

// after the fights: who comes to talk
TX.ENC.adahunt.win=()=>{sf('ada_saved');sq('ada',20);log('The Forgettings come apart into grey thread. Ada is still here, and still herself.');setTimeout(()=>{const a=M.ents.find(e=>e.id==='ada');if(a&&!S.combat&&MODE==='play'){openDlg('c_ada',a)}},900)};
TX.ENC.adahunt.lose=()=>{sf('ada_lost');sq('ada',101);log('Ada goes grey at the edges, then all the way through. A coat with nobody in it walks off into the fog.')};
TX.ENC.ritchant.win=()=>{if(fl('rit_lost'))return;sf('rit_saved');setTimeout(()=>{const w=M.ents.find(e=>e.id==='ritpilgrim');if(w&&!w.hidden&&!S.combat&&MODE==='play')openDlg('c_wenna',w)},900)};
TX.ENC.bonetide.win=()=>{sf('bonetide_done');lore('bonetide')};

// ---------------- Bett, in the Rib Quarter ----------------
DLG.c_bett={entry:()=>fl('ada_home')?'home':fl('ada_lost')?'lost':fl('met_c_bett')?'again':'start',
  start:{t:`*A girl of about nine stands in a doorway with her arms folded, watching the street like she's been paid to.*

"You're not her." *She says it flatly, the way you'd tell someone it's raining.* "I'm waiting for my mum. Ada Pellow. If you see her you can tell her I'm not cross."`,
    o:[{t:`"Where did she go?"`,go:'where'},{t:`"I'll keep an eye out."`,go:'END'}]},
  where:{t:`"Gran went into the fog. The grey stuff, past the Cartographer's. People do that when they get old and nobody visits. Mum said that's rubbish and went after her with a lamp and a pie."

*She chews her lip.*

"That was Tuesday. I tied my ribbon on her so she'd be easy to find. Blue. You can't miss it. Well, you can. But try not to."`,on:()=>sq('ada',10),
    o:[{t:`"I'll look for her in the Hush."`,go:'promise'},{t:`"I can't promise anything."`,go:'honest'}]},
  promise:{t:`"Good." *She nods once, like a magistrate.* "Tell her the pie was for Gran. Don't let her eat it on the way."`,o:[{t:`*Go.*`,go:'END'}]},
  honest:{t:`"Nobody can. That's why I'm standing here." *She goes back to watching the street.*`,o:[{t:`*Go.*`,go:'END'}]},
  again:{t:`"Still not her," *Bett says, without looking at you.* "Blue ribbon. Fog. Pie."`,o:[{t:`*Go.*`,go:'END'}]},
  home:{t:`*Bett is sitting on the step now, which is new. Her mother is inside, singing something with all the words wrong.*

"She came back with the ribbon and no pie. Gran wasn't there. Mum says Gran was already a bit fog before she went, so it's all right." *A pause.* "It isn't all right. But Mum's back."`,o:[{t:`*Leave them to it.*`,go:'END'}]},
  lost:{t:`*Bett is still in the doorway. Somebody has brought her a stool and she has refused to sit on it.*

"Somebody said you went in the fog." *She doesn't ask. She waits to see if you'll tell her. After a while she nods, and goes on watching the street.*`,o:[{t:`*Stay a moment with her.*`,go:'END'}]}};
DLG.c_adahome={start:{t:`*Ada Pellow is hanging washing on a line across the alley, very slowly, as if checking that each sheet is still there.*

"I keep forgetting little things. Where I put the pegs. What my gran's voice was like. Bett tells me, though. She's got a list."`,o:[{t:`*Leave her to it.*`,go:'END'}]}};

// ---------------- Ada, in the Hush ----------------
DLG.c_ada={entry:()=>fl('ada_saved')?'saved':fl('ada_hunt')?'hunt':'start',
  start:{t:`*A woman with a cold pie in a cloth and a blue ribbon tied round her wrist is standing very still on the grey grass. All around her, at the edge of the fog, things in empty coats are not quite walking closer.*

"Don't wave. They come when you wave." *Her voice is steady and her hands are not.* "I'm Ada. I came after my mother. They can smell that somebody remembers me. My girl. I think that's what they want."`,on:()=>sq('ada',20),
    o:[{t:`"Stay behind me. Let them come."`,do:()=>sf('ada_hunt'),go:'FIGHT:adahunt'},
      {t:`"Run for it. I'll follow."`,go:'run'},{t:`"Did you find your mother?"`,go:'gran'}]},
  gran:{t:`"No. Yes. There was an old woman by the water who looked at me like I was a stranger she quite liked." *Ada swallows.* "I gave her a slice of pie. She said thank you, love, very politely. So."`,
    o:[{t:`"Stay behind me."`,do:()=>sf('ada_hunt'),go:'FIGHT:adahunt'},{t:`"Run for it."`,go:'run'}]},
  run:{t:`"Run where? It's all the same grey. They'd have me in ten steps." *She holds up her wrist and the ribbon.* "Bett tied this on so I'd be easy to find. Turns out that works on everyone."`,
    o:[{t:`"Then we fight. Stay close."`,do:()=>sf('ada_hunt'),go:'FIGHT:adahunt'}]},
  hunt:{t:`"Are they gone? They're not gone." *She is holding the pie like a shield.*`,o:[{t:`"Stay close."`,go:'FIGHT:adahunt'}]},
  saved:{t:`*Ada lets out a breath she seems to have been holding since Tuesday.*

"You came in after a stranger. In here. That's either very kind or very stupid and I'm too tired to tell which."

*She unties the blue ribbon from her wrist and presses it into your hand.*

"Give it back to Bett if you see her first. No. Keep it. She'll want to know it was useful. I'm going home. I know the way now. You just keep thinking about the people who'd miss you."`,
    on:()=>{give('bettribbon');sq('ada',100);sf('ada_home')},xp:120,o:[{t:`"Go home, Ada."`,go:'END'}]}};

// ---------------- Wenna, in the shallows ----------------
const wennaSpare=()=>{sf('rit_spared');sf('wenna_gone');for(const e of M.ents)if(e.def&&e.def.group==='ritchant')hideEnt(e.id);hideEnt('ritpilgrim')};
DLG.c_wenna={entry:()=>fl('rit_saved')?(fl('wenna_thanked')?'after':'saved'):'start',
  start:{t:`*Knee-deep in the shallows, a woman sits tied to a post with wet rope. The tide is coming in around her, one small wave at a time. Three acolytes of the Hollow Choir kneel in the water and chant, eyes closed, perfectly in tune.*

*The woman spits out seawater.* "They say I sang a wrong note. At service. I did. I'd do it again, it was a rotten hymn."`,on:()=>sq('wenna',10),
    o:[{t:`*Wade in and stop it.*`,go:'FIGHT:ritchant'},
      {t:`"Acolytes. This is a murder, whatever the hymn says." (Persuade)`,chk:['persuade',15,'talked','talkfail']},
      {t:`*Say nothing. Let the Choir have her.*`,go:'leave'}]},
  talked:{t:`*The chant falters. One of the acolytes opens her eyes, and for a second she looks about fourteen.*

"The Deacon said she'd be tuned," *she says.* "He didn't say it would take this long."

*They untie the rope without looking at each other, and wade back up the beach in single file. Wenna watches them go, then picks a strand of weed off her sleeve.*

"Well. I'll be on the beach. Mending nets. Singing badly."`,on:()=>{sq('wenna',101);wennaSpare();lore('wrongnote')},xp:120,o:[{t:`*Let her go.*`,go:'END'}]},
  talkfail:{t:`*The acolytes keep chanting. One of them, without opening her eyes, says:* "The god is listening. Are you?"

*The water rises another inch.*`,o:[{t:`*Wade in and stop it.*`,go:'FIGHT:ritchant'},{t:`*Walk away.*`,go:'leave'}]},
  leave:{t:`*You turn your back. Behind you the chant goes on, patient and lovely, and then it stops, and the sea is very quiet.*`,on:()=>{sf('rit_lost');sq('wenna',102);rep('choir',1);for(const e of M.ents)if(e.def&&e.def.group==='ritchant')hideEnt(e.id);hideEnt('ritpilgrim')},o:[{t:`*Keep walking.*`,go:'END'}]},
  saved:{t:`*Wenna Crale coughs up a good deal of the Skull-Shore and sits on the wet sand with her head between her knees.*

"I've mended their nets for nine years," *she says eventually.* "Free. For the god. You'd think that would buy you one bad note."

*She digs in her apron and holds out a whelk shell with a hole in its side.*

"My dad's. You hold it to your ear and you hear the wave before it comes. Didn't help me much today. Maybe it'll like you better."`,
    on:()=>{give('wennaconch');sf('wenna_thanked');sq('wenna',100);rep('choir',-1);lore('wrongnote')},xp:150,o:[{t:`"Stay away from the Choir's services."`,go:'END'}]},
  after:{t:`*Wenna is mending a net on the sand, singing. She is flat on every third note, and clearly enjoying it.*`,o:[{t:`*Leave her to it.*`,go:'END'}]}};
DLG.c_ritacolyte={start:{t:`*The acolyte does not open her eyes. Her lips keep moving. The chant is very beautiful, which does not help.*`,o:[{t:`*Step back.*`,go:'END'}]}};

// ---------------- the sealed reliquary ----------------
DLG.c_reliq={start:{t:`*A small lead chest on a stone shelf, sealed with black wax and a skull stamped in it. Someone has scratched DO NOT on the lid, and then given up before finishing the sentence.*

*The walls of the hall are made of bones, stacked very neatly. A lot of them.*`,
  o:[{t:`*Break the seal.*`,go:'open'},{t:`"Do not what?" (Lore)`,chk:['lore',13,'know','dunno']},{t:`*Leave it.*`,go:'END'}]},
  know:{t:`*You remember an Ossuary rule from somewhere: never open a relic in a room built of the dead. They take it as an invitation. The south passage and the west door are the only ways out of this hall.*

*Knowing that, you could still open it.*`,o:[{t:`*Break the seal. Then run.*`,go:'open'},{t:`*Leave it.*`,go:'END'}]},
  dunno:{t:`*No idea. Probably "do not lose". Monks are like that.*`,o:[{t:`*Break the seal.*`,go:'open'},{t:`*Leave it.*`,go:'END'}]},
  open:{t:`*The wax cracks. Inside, on a bed of rotten velvet: a saint's knuckle wired to silver, and a purse of very old coins.*

*Behind you, the walls clear their throats.*`,on:()=>{give('saintknuckle');chits(35);sf('bonetide');lore('bonetide')},o:[{t:`*Run.*`,go:'FIGHT:bonetide'}]}};

// what people say about it afterwards
REACT.NEWS.push(
  [()=>fl('ada_home'),["Ada Pellow came back out of the fog! Without the pie, mind.","The Pellow girl's stopped standing in the doorway. Someone fetched her mum back."]],
  [()=>fl('ada_lost'),["The Pellow girl's still in the doorway. Somebody should tell her. Nobody wants to."]],
  [()=>fl('rit_saved')||fl('rit_spared'),["Wenna Crale's back on the beach mending nets. The Choir's furious. She's singing louder than ever."]],
  [()=>fl('rit_lost'),["They tuned Wenna Crale. The nets on the Skull-Shore are going unmended."]],
  [()=>fl('bonetide_done'),["The monks say someone opened a reliquary in the Lower Charnel. They had to stack the whole hall again. They are not happy."]]);

// a clerks' stove with sleeve-guards drying on the rail
(function(){const base=ART.thing;ART.thing=function(g,type,cx,cy,t,seed){if(type!=='stove')return base(g,type,cx,cy,t,seed);
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
  P(cx-9,cy-3,18,4,18);P(cx-7,cy-20,14,18,40);P(cx-7,cy-20,14,1,90);P(cx-7,cy-20,1,18,70);P(cx+6,cy-20,1,18,22);
  P(cx-4,cy-13,8,6,12);const f=0.5+0.5*Math.sin(t*6+seed);P(cx-3,cy-10,6,3,120+f*120|0);P(cx-1,cy-12,2,2,170+f*80|0);
  P(cx-2,cy-30,4,10,34);P(cx-2,cy-30,1,10,70);
  P(cx-12,cy-22,24,1,110);P(cx-10,cy-21,3,7,175);P(cx-6,cy-21,3,9,160);P(cx+5,cy-21,3,6,150);P(cx-6,cy-12,3,1,60);
  const d=((t*1.3+seed)%1);P(cx-5,cy-12+d*10,1,1,200)}})();

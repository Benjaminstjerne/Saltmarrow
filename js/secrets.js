// ===== WEIRD SECRETS: things that only work if you do something odd =====
// A door you back into, a puddle with somebody else in it, ground that rewards standing still, a sleeper's dream,
// a letter that knows what time it is where you are, a gull that counts. New ids and flags only.

Object.assign(ITEMS,{
  backkey:{n:'A Key Worn on the Wrong Side',slot:'trinket',m:{dex:1,sk:{stealth:1}},v:30,d:"It only turns anticlockwise. You've stopped trying it in locks. Holding it, you notice exits before entrances. +1 Dexterity, +1 Sleight."},
  waitstone:{n:'A Stone That Waited',slot:'trinket',m:{will:2,wis:1},v:40,d:"Grey, smooth, slightly warm, as if somebody has been holding it for a very long time and only just put it down. +2 Will, +1 Wisdom."},
  dreamthread:{n:'A Thread From Somebody Else\'s Dream',slot:'trinket',m:{sk:{persuade:1,lore:1}},v:35,d:"Silver, very fine, and when you wind it round a finger you remember a kitchen you have never stood in. +1 Persuade, +1 Lore."}});
Object.assign(LORE,{
  backwards:{n:'Doors in the Dream',t:"In a dead god's dream some doors are only drawn from the inside. They open for people who are leaving. The trick, Wick says, is to leave in the right direction."},
  gullcount:{n:'The Counting Gull',t:"There is a gull on the Skull-Shore that keeps count of every time you come apart and are written again. Nobody knows who it reports to. It does not seem to be in a hurry."}});

const ENTS6={
  catacombs:[{x:43,y:12,id:'s_backdoor',kind:'thing',n:'A Door Standing on Its Own',spr:'door',talk:'s_backdoor'}],
  saltmarrow:[{x:22,y:10,id:'s_puddle',kind:'thing',n:'A Puddle',spr:'puddle',talk:'s_puddle'},
    {x:50,y:48,id:'s_dreamer',kind:'thing',n:'A Man Asleep in a Doorway',spr:'dreamer',talk:'s_dreamer'}],
  hush:[{x:36,y:14,id:'s_quiet',kind:'thing',n:'A Patch of Very Quiet Ground',spr:'none',talk:'s_quiet',when:()=>!fl('s_waited')},
    {x:36,y:14,id:'s_waitroom',kind:'chest',n:'Something That Was Waiting',spr:'chest',items:['waitstone','spoon'],chits:20,when:()=>!!fl('s_waited')}],
  choir:[{x:23,y:13,id:'s_letter',kind:'thing',n:'A Letter Pinned to the Flesh',spr:'note',talk:'s_letter'}],
  shore:[{x:20,y:13,id:'s_gull',kind:'thing',n:'A Gull',spr:'gull',talk:'s_gull'}]};
for(const k in ENTS6)REACT.ENTS[k]=(REACT.ENTS[k]||[]).concat(ENTS6[k]);

// remember the tile you came from, for the door that only opens backwards
let S_PREV=null;{const _opt=onPlayerTile;onPlayerTile=function(){if(PL&&PL._from)S_PREV=[PL._from[0],PL._from[1]];_opt()}}
const backingIn=e=>S_PREV&&cheb({x:S_PREV[0],y:S_PREV[1]},e)<cheb(PL,e);

DLG.s_backdoor={entry:()=>fl('s_backdoor')?'done':backingIn(M.ents.find(o=>o.id==='s_backdoor'))?'back':'start',
  start:{t:`*A plain wooden door in a plain wooden frame, standing in the middle of the passage with nothing on either side of it. You can walk all the way round it. From the back it is the same door.*

*Someone has carved on the lintel, small:* ENTER AS YOU LEAVE.

*You try the handle. It turns. The door does not open, politely, the way a person doesn't laugh at a joke.*`,o:[{t:`*Leave it.*`,go:'END'}]},
  back:{t:`*You've just stepped away from it, and with your back half-turned you reach behind you for the handle. It opens like it was waiting for exactly that.*

*Inside is a narrow room that cannot be there. A bed, made. A coat on a hook. A window looking out on a street in daylight that you almost recognise. On the pillow a key, worn smooth on the wrong side.*

*You take the key. When you step out and look back, the door is shut, and from the back it is still the same door.*`,on:()=>{sf('s_backdoor');give('backkey');lore('backwards')},xp:60,o:[{t:`*Don't look back again.*`,go:'END'}]},
  done:{t:`*The door stands in the passage. It has nothing more for you. It seems pleased about that.*`,o:[{t:`*Leave it.*`,go:'END'}]}};

const PUDDLE=["*In the puddle there is a woman in a fisherman's coat, about your age, looking up at you with mild surprise. She waves. You do not wave back fast enough, and she shrugs and walks off out of the edge of the water.*",
  "*In the puddle there is an old man doing up his shoelaces. He takes a long time about it. When he finally stands, he looks straight up at you and says something you can't hear, and points over your shoulder.*\n\n*There is nothing over your shoulder. You check twice.*",
  "*In the puddle there is a child holding a jar with a moth in it. The child holds the jar up so you can see. The moth is reading.*",
  "*In the puddle there is you. Same coat. Same face. It is standing very still, which you are not. After a moment it notices, and catches up.*"];
DLG.s_puddle={start:{t:()=>{const n=(S.f.s_puddle|0);S.f.s_puddle=n+1;return `*A puddle between the cobbles, wider than it ought to be, very still even though the wind is moving everything else.*\n\n${PUDDLE[n%PUDDLE.length]}`},
  on:()=>{if((S.f.s_puddle|0)>=4&&!fl('s_puddle_xp')){sf('s_puddle_xp');xp(50)}},o:[{t:`*Look again later.*`,go:'END'}]}};

DLG.s_dreamer={entry:()=>fl('s_dreamt')?'after':'start',
  start:{t:`*A big man in a docker's coat asleep across a doorway, hat over his face, breathing slow. His lips are moving. Close up you can hear him: he's giving directions. Left at the chandler's, past the blue door, mind the step.*`,
    o:[{t:`*Lie down on the step beside him and close your eyes.*`,go:'dream'},{t:`*Step over him.*`,go:'END'}]},
  dream:{t:`*You lie down on cold stone. The directions go on in your ear. Left at the chandler's. Past the blue door. Mind the step.*

*Then you are walking them. A warm street, not Saltmarrow. A blue door. A step you mind. A kitchen with a pot on and a woman at the table who looks up and says "You're late, Ben," and you are not Ben, and you sit down anyway.*

*She pushes a bowl across. It is the best soup you have ever had and you will never taste it again.*`,
    o:[{t:`*Tell her you're not Ben.*`,go:'truth'},{t:`*Eat the soup and say nothing.*`,go:'stay'}]},
  truth:{t:`*"I know, love," she says. "He hasn't been home in years. He just dreams the way back. Somebody ought to eat it."*

*She reaches over and pulls a silver thread off your sleeve, and winds it round your finger.*

*You wake on the step. The docker is snoring now, properly, no more directions. There is a thread round your finger.*`,on:()=>{sf('s_dreamt');give('dreamthread')},xp:60,o:[{t:`*Get up quietly.*`,go:'END'}]},
  stay:{t:`*You eat. She talks about the neighbours, the price of fish, a cat called Admiral. It is very peaceful. When the bowl is empty she says "Off you go, then," as if you'd asked.*

*You wake on the step with the taste of it in your mouth. The docker is smiling in his sleep. Your hands are warm. You feel better than you have in days.*`,on:()=>{sf('s_dreamt');S.pc.hp=maxHP();S.pc.will=maxWill();hud()},xp:60,o:[{t:`*Get up quietly.*`,go:'END'}]},
  after:{t:`*The docker sleeps on, mouth shut, giving no directions to anyone.*`,o:[{t:`*Let him sleep.*`,go:'END'}]}};

// standing still in the Hush long enough
DLG.s_quiet={start:{t:`*The fog is thinner over this patch of grass, and the grass is pressed flat in a circle as if somebody stood here for a very long time. It is quiet even for the Hush. It is the kind of quiet that is waiting for you to stop fidgeting.*`,o:[{t:`*Stand here a while.*`,go:'END'}]}};
let S_IDLE=0;setInterval(()=>{if(!S||!M||M.id!=='hush'||MODE!=='play'||S.combat||fl('s_waited')||!PL){S_IDLE=0;return}
  if(PL.moving||cheb(PL,{x:36,y:14})>2){S_IDLE=0;return}if(++S_IDLE>=60){S_IDLE=0;sf('s_waited');refreshConds();for(let y=11;y<=17;y++)for(let x=33;x<=39;x++)if(x>=0&&y>=0&&x<M.w&&y<M.h)M.seen[y*M.w+x]=1;sfx('chest');toast('Something on your map has changed.');log('You stood still long enough. Something that was waiting for you stops waiting.')}},1000);

// a letter that knows what time it is where you are
DLG.s_letter={start:{t:()=>{const d=new Date(),h=d.getHours(),m=String(d.getMinutes()).padStart(2,'0');
   const when=h<5?`It is ${h}:${m} where you are. That is very late. Whoever you are reading this to, they are asleep.`:h<9?`It is ${h}:${m} where you are. Early. Have you eaten? You haven't. Nobody does, at ${h}:${m}.`:h<17?`It is ${h}:${m} where you are, in the middle of the day, and you are standing inside a dead god's head reading a letter. I'm not judging.`:h<22?`It is ${h}:${m} where you are. Evening. The light where you are is going the colour of weak tea.`:`It is ${h}:${m} where you are. You should be in bed. So should I. I'm a letter.`;
   return `*A letter pinned to the soft wall with a fish-bone, the paper gone translucent with damp. The handwriting is unhurried.*\n\n*"To whoever is reading this.\n\n${when}\n\nI don't know how I know. I just do, the way you know when someone's behind you. I think the god is dreaming you from somewhere with clocks. Look after it."*\n\n*It isn't signed.*`},
  on:()=>{if(!fl('s_letter')){sf('s_letter');xp(40)}},o:[{t:`*Pin it back up.*`,go:'END'}]}};

// a gull that counts
DLG.s_gull={start:{t:()=>{const n=Math.max(0,(DF().coh||6)-S.coh);lore('gullcount');
   return `*A herring gull on a post, one leg tucked up, looking at you with one yellow eye and then the other, as if comparing notes.*\n\n*It opens its beak.* "${n===0?'None,':n===1?'One,':['Two','Three','Four','Five','Six','Seven','Eight','Nine'][n-2]+','}" *it says, in a perfectly clear voice, and then, after some thought:* "${n===0?'yet.':n<3?'so far.':'and counting.'}"\n\n*It goes back to looking out to sea. You have the strong impression of having been audited.*`},o:[{t:`*Leave the gull to its arithmetic.*`,go:'END'}]}};

// the sprites these need: a still puddle, a gull on a post, a sleeper under a hat
(function(){const base=ART.thing;ART.thing=function(g,type,cx,cy,t,seed){
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
  if(type==='puddle'){for(let y=-4;y<=4;y++){const w=Math.round(13*Math.sqrt(1-(y/4.6)**2));P(cx-w,cy+y,w*2,1,y<0?36:28)}
    P(cx-9,cy-3,6,1,120);P(cx+2,cy-1,7,1,90);P(cx-3,cy+1,3,1,160);const r=((t*0.4+seed)%1);if(r<0.6){const w=Math.round(3+r*14);P(cx-w,cy+2,1,1,140);P(cx+w,cy+2,1,1,140)}
    P(cx-1,cy-2,2,4,12);P(cx-2,cy-3,4,1,20);return}
  if(type==='gull'){P(cx-1,cy-14,2,14,60);P(cx-3,cy-15,6,2,80);const b=Math.sin(t*1.3+seed)>0.92?1:0;
    P(cx-4,cy-22+b,8,6,215);P(cx-5,cy-21+b,2,4,200);P(cx+3,cy-21+b,3,3,150);P(cx+2,cy-25+b,4,4,230);P(cx+5,cy-24+b,3,1,170);P(cx+3,cy-24+b,1,1,20);P(cx-1,cy-16+b,1,1,90);return}
  if(type==='dreamer'){/* a docker asleep across a step, hat over his face */P(cx-14,cy-1,28,3,22);P(cx-15,cy-8,10,6,70);P(cx-15,cy-8,10,1,110);
    const br=Math.sin(t*1.6+seed)>0?1:0;P(cx-6,cy-9-br,13,7+br,48);P(cx-6,cy-9-br,13,1,85);P(cx-3,cy-6,2,4,30);P(cx+7,cy-8,5,5,150);P(cx+6,cy-11,8,3,34);P(cx+5,cy-8,10,1,26);
    P(cx-13,cy-4,3,3,15);P(cx-9,cy-4,3,3,18);const z=((t*0.5)%1);P(cx+13,cy-14-z*9,3,1,210-z*160|0);P(cx+14,cy-15-z*9,1,1,210-z*160|0);return}
  return base(g,type,cx,cy,t,seed)}})();

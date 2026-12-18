// ===== SALTMARROW — rules & world data =====
const STATS=['str','dex','con','int','wis','cha'];
const STATN={str:'Strength',dex:'Dexterity',con:'Constitution',int:'Intelligence',wis:'Wisdom',cha:'Charisma'};
const STATD={str:'Heavy weapons hit harder. Intimidation.',dex:'Armour class. Light weapons and knives.',con:'Hit points per level.',int:'Lore and Static. Skill points per level. Will for Weavers.',wis:'Perception and Medicine. Will for Priests and fighters.',cha:'Persuasion. Will for Witnesses.'};
const mod=v=>Math.floor((v-10)/2);

const DIFF={
  novice:{n:'Novice',hp:0.6,dmg:0.6,atk:-2,dc:-3,coh:9,xp:1.2,d:'For those who are here for the story. Fights are gentle, checks are kind, and the dream rewrites you often.'},
  normal:{n:'Normal',hp:1,dmg:1,atk:0,dc:0,coh:6,xp:1,d:'As the dream intended. Fights need thought; failure has a cost.'},
  hard:{n:'Hard',hp:1.3,dmg:1.2,atk:1,dc:1,coh:4,xp:1,d:'Saltmarrow does not care about you. Enemies are tougher, checks harder, and you will not be rewritten many times.'},
  godlike:{n:'Godlike',hp:1.6,dmg:1.4,atk:2,dc:2,coh:2,xp:1,shrineOnly:1,d:'For those who wish to suffer like a god. Brutal fights, hard checks, two Coherence — and you may only save at shrines.'}
};

const RACES={
  human:{n:'Human',mods:{},sp:2,d:"The ordinary children of Saltmarrow, who were here before the god fell and intend to be here after. Humans learn quickly and forget quickly, which the Hollowkin consider a kind of genius.",perk:"+2 skill points at creation. Everyone assumes you belong here."},
  saltborn:{n:'Saltborn',mods:{con:2,cha:-1},d:"Those who drowned in the Tidewater and walked back out. Their skin is wet chalk; their blood tastes of the god. They do not dream, and they are never quite warm.",perk:"Immune to the Brine. Remembers drowning. The dead and the drowned speak to you as kin."},
  hollowkin:{n:'Hollowkin',mods:{int:1,wis:1,con:-1},d:"Where a heart should be, a Hollowkin has a small cage of rib, and in it lives a moth. When the moth dies, another arrives. Nobody knows from where. They read the ink of things: writing others cannot see.",perk:"Sees hidden writing. Your moth talks to other moths."},
  cinderling:{n:'Cinderling',mods:{dex:1,cha:1,wis:-1},d:"Descended from the sparks that fell when Ivrel the Burned God was put out. Their eyes are coals and their tempers short. They are beautiful in the way a house fire is beautiful.",perk:"+1 damage on every hit. Fire answers when spoken to."},
  glasswight:{n:'Glasswight',mods:{str:2,dex:-1,cha:-1},ac:2,d:"Statues that one day were simply awake. Each Glasswight remembers the hands of the sculptor and nothing before. They are hard to break and very hard to mend.",perk:"+2 natural armour. Stone and glass speak to you."}
};

const BACKGROUNDS={
  sailor:{n:'Deckhand of the Long Salt',sk:{perception:1,intimidate:1},d:"You remember twelve years before the mast on the salt-barges: knots, storms, a captain who sang to the fog. Your hands still know rope.",item:'saltbrandy'},
  scribe:{n:'Ledger Scribe',sk:{lore:1,persuade:1},d:"You remember a desk in a counting-house, ink to the elbow, columns that never balanced. You left the day a number looked back at you.",item:'quillpen'},
  resurrectionist:{n:'Resurrectionist',sk:{stealth:1,medicine:1},d:"You remember digging up the recently dead for the anatomists, by lantern, in the rain. You are not proud. You are not ashamed. You are careful.",item:'tonic'},
  acolyte:{n:'Lapsed Acolyte',sk:{lore:1,medicine:1},d:"You remember the cloister, the bells, the god you prayed to who never once answered. You stopped praying. Something else may have started listening.",item:'candlestub'},
  urchin:{n:'Gutter Child',sk:{stealth:1,perception:1},d:"You remember roofs and gutters and the smell of the bread you stole. You remember everyone who tried to catch you. None of them did.",item:'eelpie'},
  exile:{n:'Noble in Exile',sk:{persuade:2},d:"You remember a house with a name, a scandal, a carriage at night. You still hold your fork correctly. It has not yet helped.",chits:20},
  pit:{n:'Pit Fighter',sk:{intimidate:2},d:"You remember sand, blood, the roar of a crowd that wanted you to lose. You did not lose often. Your knuckles remember better than you do.",item:'tonic'}
};

const CLASSES={
  sellsword:{n:'Sellsword',hd:10,atk:2,will:3,prime:'str',sk:['intimidate','perception'],start:['secondwind','cleave'],ab:['secondwind','cleave','bash','rally','execute','laststand'],kit:['cleaver','gambeson','tonic','tonic'],
    d:"You have sold your arm to whoever could pay, and occasionally to whoever could not. Steel, endurance and the dull confidence of someone who has been stabbed before.",tip:'Easiest to play. Many hit points, strong attacks.'},
  weaver:{n:'Static Weaver',hd:5,atk:0,will:7,prime:'int',sk:['static','lore'],start:['bolt','luck'],ab:['bolt','luck','unmake','colors','mirror','rewrite','collapse'],kit:['staff','coat','chalk','tonic'],
    d:"You pull raw possibility through the wound in the world. Spells of the Static are strong and wrong; every casting raises your Entropy, and at high Entropy the world begins to improvise.",tip:'Fragile, devastating. Manage your Entropy.'},
  gloam:{n:'Gloamwalker',hd:7,atk:1,will:4,prime:'dex',sk:['stealth','perception'],start:['backstab','vanish'],ab:['backstab','vanish','knives','poison','hamstring','shadowstep','fate'],kit:['gut','coat','tonic','tonic'],
    d:"Thief, spy, walker of the hour between lamps. You know which shadows are rented and which are free, and you do not pay for either.",tip:'Quick, sneaky, dangerous up close.'},
  priest:{n:'Ossuary Priest',hd:8,atk:1,will:5,prime:'wis',sk:['medicine','lore'],start:['rites','rebuke'],ab:['rites','rebuke','ward','censure','mercy','litany','gate'],kit:['mace','lamellar','tonic'],
    d:"You serve a god that has died. The Ossuary teaches that the dead gods still listen, just slower. Your rites mend flesh and quiet the restless.",tip:'Sturdy healer. Excellent against the dead.'},
  witness:{n:'Witness',hd:6,atk:0,will:6,prime:'cha',sk:['persuade','lore'],start:['name','verse'],ab:['name','verse','testimony','lullaby','contradiction','elegy','lastword'],kit:['quill','coat','tonic'],
    d:"Witnesses are sworn to see a thing truly and say it aloud. A thing correctly named is a thing weakened; a lie correctly told is a door.",tip:'Talks its way through. Weakens and confuses enemies.'}
};

const SKILLS={
  lore:{n:'Lore',a:'int',d:"Gods, planes, histories, the names of things."},
  persuade:{n:'Persuade',a:'cha',d:"Changing minds without changing their shape."},
  intimidate:{n:'Intimidate',a:'str',d:"Changing minds by threatening their shape."},
  perception:{n:'Perception',a:'wis',d:"Noticing. Mostly noticing what is wrong."},
  stealth:{n:'Sleight',a:'dex',d:"Locks, pockets, shadows, quiet feet."},
  static:{n:'Static',a:'int',d:"Attunement to raw chaos. Opens strange doors."},
  medicine:{n:'Medicine',a:'wis',d:"Mending bodies, reading wounds, delaying the inevitable."}
};

const CREEDS={
  none:{n:'Gutterborn',sk:{stealth:1},d:"You believe in nothing in particular, which is cheaper."},
  unwritten:{n:'The Unwritten',sk:{static:1},d:"Nothing is fixed. Every law is a rumour that has not yet been contradicted. (The Unwritten will trust you sooner.)"},
  ledger:{n:'The Ledger',sk:{intimidate:1},d:"Everything is owed. The Ledger-King counts every debt, even the ones between stars. (The Ledger will trust you sooner.)"},
  choir:{n:'The Hollow Choir',sk:{lore:1},d:"Aum is not dead, only sleeping, and his dream is the world. Sing softly. (The Hollow Choir will trust you sooner.)"},
  lamplighters:{n:'The Lamplighters',sk:{perception:1},d:"What is forgotten is killed twice. Keep the lamps lit; keep the names said."}
};

const XP_T=[0,300,800,1500,2500,3800,5400,7400,9800,12600,16000,20000];
const MARK_LV=[3,5,7,9,11];

const MARKS={
  iron:{n:'Iron in the Marrow',d:'+10 maximum HP.'},
  sight:{n:'Second Sight',d:'+2 Perception, your light reaches further.'},
  tongue:{n:'Silver Tongue',d:'+2 Persuade.'},
  storm:{n:'Eye of the Storm',d:'Entropy gains are halved.'},
  patience:{n:"Killer's Patience",d:'+1 to attack rolls.'},
  skin:{n:'Thick Skin',d:'+1 armour class.'},
  well:{n:'Deep Well',d:'+5 maximum Will.'},
  page:{n:'The Unread Page',d:'+2 Lore and +1 Intelligence.'},
  tide:{n:'Tide-Touched',d:'Regain 2 HP at the start of each combat turn.'},
  stride:{n:'Long Stride',d:'+1 movement in combat.'},
  dread:{n:'Dreadful Presence',d:'+2 Intimidate; enemies have -1 to hit you.'},
  luck:{n:'Gambler\'s Draft',d:'+1 to every skill check.'}
};

// ---------- abilities (rank r = 1..3) ----------
const ABIL={
  // Sellsword
  secondwind:{n:'Second Wind',cost:2,tgt:'self',lvl:1,d:r=>`Heal 1d10 + level + ${r*3}.`,fx:(G,u,t,r)=>G.heal(u,G.roll(1,10)+G.pc.lvl+r*3)},
  cleave:{n:'Cleave',cost:2,tgt:'self',lvl:1,d:r=>`Attack every adjacent enemy${r>1?' at +'+(r-1):''}.`,fx:(G,u,t,r)=>{const a=G.adjFoes(u);if(!a.length)G.log('Nothing within reach.');a.forEach(f=>G.attack(u,f,{atk:r-1,dmg:r>2?2:0}))}},
  bash:{n:'Shield Bash',cost:2,tgt:'foe',rng:1,lvl:2,d:r=>`Attack; on hit the target is stunned ${r>2?2:1} turn(s) unless it resists (DC ${11+r*2}).`,fx:(G,u,t,r)=>{if(G.attack(u,t)&&!G.save(t,11+r*2))G.status(t,'stun',r>2?2:1)}},
  rally:{n:'Bloody-Minded',cost:3,tgt:'self',lvl:3,d:r=>`+3 attack and +2 armour for ${2+r} turns.`,fx:(G,u,t,r)=>{G.status(u,'rally',2+r);G.float(u,'RALLY')}},
  execute:{n:'Executioner',cost:3,tgt:'foe',rng:1,lvl:5,d:r=>`Attack at +2. Against a target below half health, deal ×${r>2?3:2} damage.`,fx:(G,u,t,r)=>G.attack(u,t,{atk:2,mult:t.hp<t.maxhp/2?(r>2?3:2):1})},
  laststand:{n:'Last Stand',cost:4,tgt:'self',lvl:7,d:r=>`For 3 turns you cannot fall below 1 HP and regain ${1+r} HP each turn.`,fx:(G,u,t,r)=>{G.status(u,'laststand',3);G.status(u,'regen',3,1+r)}},
  // Weaver
  bolt:{n:'Static Bolt',cost:1,ent:10,tgt:'foe',rng:7,lvl:1,fxk:'bolt',d:r=>`${1+r}d6 + Intelligence damage. The bolt is never the same shape twice.`,fx:(G,u,t,r)=>G.hurt(t,G.roll(1+r,6)+Math.max(0,mod(G.stat('int'))),u,'static')},
  luck:{n:'Borrowed Luck',cost:1,ent:10,tgt:'self',lvl:1,d:r=>`+4 attack and +2 armour for ${2+r} turns. Someone, somewhere, trips.`,fx:(G,u,t,r)=>{G.status(u,'luck',2+r);G.float(u,'LUCKY')}},
  unmake:{n:'Unmake',cost:2,ent:15,tgt:'foe',rng:6,lvl:2,fxk:'ring',d:r=>`The target forgets how to exist: stunned ${r>2?3:2} turns unless it resists (DC ${11+r+'+INT'}).`,fx:(G,u,t,r)=>{if(G.save(t,11+r+mod(G.stat('int'))))G.float(t,'RESISTS');else{G.status(t,'stun',r>2?3:2);G.float(t,'UNMADE')}}},
  colors:{n:'Scream of Colours',cost:3,ent:20,tgt:'foe',rng:6,lvl:3,fxk:'burst',d:r=>`1d8+${r*2} to the target and every enemy within 2 tiles. In a black and white world, it hurts to see.`,fx:(G,u,t,r)=>G.foesNear(t,2).forEach(f=>G.hurt(f,G.roll(1,8)+r*2,u,'static'))},
  mirror:{n:'Mirror-Self',cost:2,ent:15,tgt:'self',lvl:4,d:r=>`A second you appears. For ${1+r} turns, half of all attacks strike the wrong one.`,fx:(G,u,t,r)=>{G.status(u,'mirror',1+r);G.float(u,'MIRRORED')}},
  rewrite:{n:'Rewrite',cost:3,ent:25,tgt:'self',lvl:5,d:r=>`Heal ${2+r}d8 by editing your wounds out of the draft.`,fx:(G,u,t,r)=>G.heal(u,G.roll(2+r,8))},
  collapse:{n:'Collapse',cost:3,ent:0,tgt:'self',lvl:7,fxk:'burst',d:r=>`Release all your Entropy at once: every visible enemy takes Entropy ÷ 3 + ${r*3} damage. Entropy falls to zero.`,fx:(G,u,t,r)=>{const d=Math.floor(G.S.ent/3)+r*3;G.foesVisible().forEach(f=>G.hurt(f,d,u,'static'));G.S.ent=0}},
  // Gloamwalker
  backstab:{n:'Backstab',cost:2,tgt:'foe',rng:1,lvl:1,d:r=>`An attack at +3 that deals ×${r>2?3:2} damage.`,fx:(G,u,t,r)=>G.attack(u,t,{atk:3,mult:r>2?3:2,dmg:r>1?2:0})},
  vanish:{n:'Vanish',cost:2,tgt:'self',lvl:1,d:r=>`Step into a rented shadow. Enemies lose you for ${1+r} turns.`,fx:(G,u,t,r)=>{G.status(u,'vanish',1+r);G.float(u,'GONE')}},
  knives:{n:'Knife Fan',cost:2,tgt:'foe',rng:4,lvl:2,fxk:'bolt',d:r=>`Throw knives at up to ${1+r} nearby enemies: 1d6 + Dexterity each.`,fx:(G,u,t,r)=>G.foesNear(t,3).slice(0,1+r).forEach(f=>G.hurt(f,G.roll(1,6)+Math.max(0,mod(G.stat('dex'))),u,'knife'))},
  poison:{n:'Black Lamp Oil',cost:2,tgt:'foe',rng:1,lvl:3,d:r=>`Attack; on hit the target burns for 1d6+${r-1} for 3 turns.`,fx:(G,u,t,r)=>{if(G.attack(u,t))G.status(t,'burn',3,r-1)}},
  hamstring:{n:'Hamstring',cost:2,tgt:'foe',rng:1,lvl:4,d:r=>`Attack; on hit the target cannot move and has -2 armour for ${1+r} turns.`,fx:(G,u,t,r)=>{if(G.attack(u,t))G.status(t,'root',1+r)}},
  shadowstep:{n:'Shadowstep',cost:3,tgt:'foe',rng:6,lvl:5,d:r=>`Step through the dark to the target and strike at +${1+r} for double damage.`,fx:(G,u,t,r)=>{G.blink(u,t);G.attack(u,t,{atk:1+r,mult:2})}},
  fate:{n:'Pickpocket Fate',cost:3,tgt:'foe',rng:1,lvl:7,d:r=>`Steal the target's luck: it suffers -4 attack for 3 turns, you gain +4 attack and +2 armour for ${1+r} turns, and some coins.`,fx:(G,u,t,r)=>{G.status(t,'blind',3);G.status(u,'luck',1+r);G.chits(2+G.roll(1,6))}},
  // Priest
  rites:{n:'Last Rites',cost:2,tgt:'self',lvl:1,d:r=>`Heal 1d8 + Wisdom + ${r*3}. The dead gods are slow, but they answer.`,fx:(G,u,t,r)=>G.heal(u,G.roll(1,8)+Math.max(1,mod(G.stat('wis')))+r*3)},
  rebuke:{n:'Rebuke the Dead',cost:2,tgt:'foe',rng:5,lvl:1,fxk:'ring',d:r=>`${1+r}d8 to the undead and the forgotten, 1d6+${r} to others.`,fx:(G,u,t,r)=>G.hurt(t,t.undead?G.roll(1+r,8):G.roll(1,6)+r,u,'holy')},
  ward:{n:'Bone Ward',cost:2,tgt:'self',lvl:2,d:r=>`+3 armour for ${2+r} turns.`,fx:(G,u,t,r)=>{G.status(u,'ward',2+r);G.float(u,'WARDED')}},
  censure:{n:'Censure',cost:2,tgt:'foe',rng:5,lvl:3,fxk:'ring',d:r=>`The target is stunned ${r>2?2:1} turn(s) (the undead always ${r>2?3:2}) unless it resists.`,fx:(G,u,t,r)=>{if(t.undead)G.status(t,'stun',r>2?3:2);else if(!G.save(t,12+r))G.status(t,'stun',r>2?2:1);else G.float(t,'RESISTS')}},
  mercy:{n:'Grave Mercy',cost:4,tgt:'self',lvl:4,d:r=>`Heal 2d8 + level + ${r*2} and cleanse all ailments.`,fx:(G,u,t,r)=>{G.heal(u,G.roll(2,8)+G.pc.lvl+r*2);G.cleanse(u)}},
  litany:{n:'Litany of Names',cost:3,tgt:'self',lvl:5,d:r=>`Recite the names of the dead: regain ${2+r} HP at the start of each of the next 4 turns.`,fx:(G,u,t,r)=>G.status(u,'regen',4,2+r)},
  gate:{n:'Ossuary Gate',cost:5,tgt:'self',lvl:7,fxk:'burst',d:r=>`Open the Ossuary for a heartbeat: every visible enemy takes ${2+r}d8 (×1.5 against the undead).`,fx:(G,u,t,r)=>G.foesVisible().forEach(f=>{let d=G.roll(2+r,8);if(f.undead)d=Math.floor(d*1.5);G.hurt(f,d,u,'holy')})},
  // Witness
  name:{n:'Name the Thing',cost:1,tgt:'foe',rng:6,lvl:1,d:r=>`Say what it truly is. -3 armour and -2 attack for ${2+r} turns.`,fx:(G,u,t,r)=>{G.status(t,'named',2+r);G.float(t,'NAMED');G.log('You name it: '+(t.truename||'a thing that should not be')+'.')}},
  verse:{n:'Verse of Ruin',cost:2,tgt:'foe',rng:6,lvl:1,fxk:'bolt',d:r=>`1d10 + Charisma + ${(r-1)*4} damage, spoken.`,fx:(G,u,t,r)=>G.hurt(t,G.roll(1,10)+Math.max(0,mod(G.stat('cha')))+(r-1)*4,u,'verse')},
  testimony:{n:'Testimony',cost:2,tgt:'self',lvl:2,d:r=>`Speak a true thing aloud. +2 attack and +${r+1} damage for 3 turns.`,fx:(G,u,t,r)=>{G.status(u,'truth',3,r+1);G.float(u,'TRUTH')}},
  lullaby:{n:'Ossuary Lullaby',cost:3,tgt:'foe',rng:5,lvl:3,fxk:'ring',d:r=>`The target and those beside it may fall asleep for ${1+r} turns (DC ${11+r}+CHA).`,fx:(G,u,t,r)=>G.foesNear(t,1).forEach(f=>{if(!G.save(f,11+r+mod(G.stat('cha')))){G.status(f,'stun',1+r);G.float(f,'ASLEEP')}})},
  contradiction:{n:'Contradiction',cost:3,tgt:'foe',rng:6,lvl:4,d:r=>`Tell it a truth that cannot be true. Confused for ${1+r} turns: it attacks whatever is nearest, friend or foe.`,fx:(G,u,t,r)=>{if(!G.save(t,12+r)){G.status(t,'confuse',1+r);G.float(t,'CONFUSED')}else G.float(t,'RESISTS')}},
  elegy:{n:'Elegy',cost:4,tgt:'self',lvl:5,fxk:'burst',d:r=>`Mourn them in advance. Every visible enemy takes 1d6 + Charisma + ${r*2}.`,fx:(G,u,t,r)=>G.foesVisible().forEach(f=>G.hurt(f,G.roll(1,6)+Math.max(0,mod(G.stat('cha')))+r*2,u,'verse'))},
  lastword:{n:'The Last Word',cost:4,tgt:'foe',rng:5,lvl:7,d:r=>`If the target has less than ${25+r*5}% health left, it simply ends. Otherwise 2d6.`,fx:(G,u,t,r)=>{if(t.hp<=t.maxhp*(0.25+r*0.05)&&!t.fd.boss||t.hp<=t.maxhp*0.12)G.hurt(t,t.hp,u,'verse');else G.hurt(t,G.roll(2,6),u,'verse')}},
  // learned from others
  hymn:{n:'Hymn of the Drowned',cost:3,tgt:'self',lvl:1,taught:1,d:r=>`Sing the lullaby. Heal ${1+r}d6 and calm 20 Entropy.`,fx:(G,u,t,r)=>{G.heal(u,G.roll(1+r,6));G.S.ent=Math.max(0,G.S.ent-20)}},
  names:{n:'Rite of Names',cost:2,tgt:'foe',rng:5,lvl:1,taught:1,fxk:'ring',d:r=>`Read the dead their own names: ${1+r}d6 to undead and forgotten things, which are also Named.`,fx:(G,u,t,r)=>{if(t.undead){G.hurt(t,G.roll(1+r,6),u,'holy');G.status(t,'named',2)}else G.hurt(t,G.roll(1,4),u,'holy')}},
  bargain:{n:'A Small Bargain',cost:0,tgt:'self',lvl:1,taught:1,d:r=>`Trade 4 HP for ${3+r} Will. Honest terms.`,fx:(G,u,t,r)=>{G.hurt(u,4,null,'bargain');G.addWill(3+r)}},
  inkblot:{n:'Inkblot',cost:1,tgt:'foe',rng:5,lvl:1,taught:1,d:r=>`Throw map-ink in its eyes. -4 attack for ${1+r} turns.`,fx:(G,u,t,r)=>{G.status(t,'blind',1+r);G.float(t,'BLINDED')}},
  nightlight:{n:"Pell's Nightlight",cost:2,tgt:'self',lvl:1,taught:1,d:r=>`Keep the bad dreams out: heal 1d6+${r*2} and +3 armour for 2 turns.`,fx:(G,u,t,r)=>{G.heal(u,G.roll(1,6)+r*2);G.status(u,'ward',2)}},
  lien:{n:"Ledger's Lien",cost:2,tgt:'foe',rng:5,lvl:1,taught:1,d:r=>`Place a lien on its life: 1d6+${r} each turn for 3 turns, half of it repaid to you.`,fx:(G,u,t,r)=>{G.status(t,'lien',3,r)}},
  unwrite:{n:'Unwriting',cost:2,ent:25,tgt:'foe',rng:6,lvl:1,taught:1,fxk:'bolt',d:r=>`Calla's trick: rub a creature partly out of the page. ${2+r}d6 damage.`,fx:(G,u,t,r)=>G.hurt(t,G.roll(2+r,6),u,'static')},
  oath:{n:'Oath of Nobody',cost:2,tgt:'self',lvl:1,taught:1,d:r=>`No one can strike Nobody: +6 armour for ${r} turn(s).`,fx:(G,u,t,r)=>{G.status(u,'oath',r);G.float(u,'NOBODY')}}
};

// ---------- chaos surges ----------
const SURGES=[
  ["A rain of small, warm teeth. Everyone heals 1d6.",G=>G.allUnits().forEach(u=>G.heal(u,G.roll(1,6)))],
  ["You are briefly a moth. You are briefly very happy. (+1d4 Will)",G=>G.addWill(G.roll(1,4))],
  ["The nearest enemy is struck by its own shadow. 2d6.",G=>{const f=G.nearestFoe();if(f)G.hurt(f,G.roll(2,6),null,'surge')}],
  ["Your shadow hits YOU. 1d6.",G=>G.hurt(G.player,G.roll(1,6),null,'surge')],
  ["Time stutters. You may act again.",G=>G.extraTurn()],
  ["Every enemy hears your inner monologue. They are disturbed: -2 attack for 2 turns.",G=>G.foesVisible().forEach(f=>G.status(f,'named',2))],
  ["The floor forgets it is a floor. You fall a few inches. Nothing else happens. Embarrassing.",G=>{}],
  ["Black lightning: every visible enemy takes 1d8.",G=>G.foesVisible().forEach(f=>G.hurt(f,G.roll(1,8),null,'surge'))],
  ["A door opens in the air; something with too many fingers waves at you, then closes it.",G=>G.flag('saw_fingers',1)],
  ["Your Entropy pours out of you like smoke.",G=>{G.S.ent=0}],
  ["You remember a life you never lived. +60 XP.",G=>G.xp(60)],
  ["The nearest enemy falls in love with its own reflection. Stunned 2 turns.",G=>{const f=G.nearestFoe();if(f)G.status(f,'stun',2)}],
  ["Everything goes silent. You hear the god breathing. -1d6 HP, +1 Lore permanently.",G=>{G.hurt(G.player,G.roll(1,6),null,'surge');G.pc.bonusSk.lore=(G.pc.bonusSk.lore||0)+1}],
  ["Your hands are briefly made of glass. +3 armour for 3 turns.",G=>G.status(G.player,'ward',3)],
  ["Every light gutters. Enemies are blinded: -4 attack for 1 turn.",G=>G.foesVisible().forEach(f=>G.status(f,'blind',1))],
  ["You hear your own grave being dug. Somewhere, a spade pauses. +1 Coherence.",G=>{G.S.coh=Math.min(G.S.cohMax,G.S.coh+1)}],
  ["Moths pour out of your sleeves and smother the nearest enemy. 3d4.",G=>{const f=G.nearestFoe();if(f)G.hurt(f,G.roll(3,4),null,'surge')}],
  ["For one round, everyone is somebody else. Nobody can tell. All enemies are confused for 1 turn.",G=>G.foesVisible().forEach(f=>G.status(f,'confuse',1))],
  ["The world blinks and you are standing somewhere slightly different.",G=>G.blinkRandom()],
  ["Salt crystallises across your skin. -1d4 HP, but +2 armour for the rest of the fight.",G=>{G.hurt(G.player,G.roll(1,4),null,'surge');G.status(G.player,'ward',9)}]
];

// ---------- items ----------
// slot: weapon | armor | trinket | use | key
const ITEMS={
  cleaver:{n:'Rusted Cleaver',slot:'weapon',dmg:[1,8],st:'str',v:12,d:"A butcher's cleaver from the Gutting Steps. The rust is mostly rust."},
  staff:{n:'Lightning-Struck Staff',slot:'weapon',dmg:[1,6],st:'str',m:{will:1},v:15,fx:'storm',d:"Blackened driftwood from a lightning strike. It hums before the weather turns. In rain, or with your feet in water, your Static hits 1 harder. +1 Will."},
  gut:{n:'Gut-Hook',slot:'weapon',dmg:[1,6],st:'dex',m:{atk:1},v:14,fx:'gut',d:"A curved eel-gutter's knife. Fast and close and nasty. Behind an enemy it does 2 more damage. +1 attack."},
  mace:{n:'Weeping Mace',slot:'weapon',dmg:[1,8],st:'str',v:16,fx:'weep',d:"Its iron head sweats salt water all the time, as if it were sorry about something. Whatever it hits gets salted: one point easier to hit, and a step slower on its next move."},
  quill:{n:"Witness's Quill-Blade",slot:'weapon',dmg:[1,6],st:'dex',m:{sk:{persuade:1}},v:16,fx:'sign',d:"A steel nib as long as a forearm. Every cut is a signature, and after three of them the enemy counts as Named for two turns. +1 Persuade."},
  harpoon:{n:'Rusted Harpoon',slot:'weapon',dmg:[1,10],st:'str',v:24,fx:'hook',d:"Off a whaler that went after things bigger than whales. When it bites, it holds: a struck enemy cannot walk away on its next turn."},
  rapier:{n:'Counted Edge',slot:'weapon',dmg:[1,8],st:'dex',m:{atk:1,sk:{lore:1}},v:45,fx:'count',d:"A Ledger officer's rapier with ninety-nine notches on the guard. It keeps count during a fight: each hit adds 1 damage to the next, up to +4. +1 attack, +1 Lore."},
  censer:{n:'Censer-Flail',slot:'weapon',dmg:[1,8],st:'str',m:{will:2},v:40,fx:'smoke',d:"A Choir thurible on a chain. The smoke smells of the harbour at low water. Now and then a struck enemy chokes on it and fights half-blind for two turns. +2 Will."},
  ribknife:{n:'Rib-Knife of Aum',slot:'weapon',dmg:[1,8],st:'dex',m:{atk:1,dmg:1},v:60,fx:'pulse',d:"Carved from a splinter of the god. It is warm and has a slow pulse. Every hit it lands gives you back 1 HP. +1 attack, +1 damage."},
  psalm:{n:'Psalm Blade',slot:'weapon',dmg:[1,10],st:'str',m:{dmg:1},v:90,fx:'hymn',d:"A long blade etched with a hymn in a language without vowels. On a critical hit it sings, and the enemies next to you lose track of which side they are on. +1 damage."},
  umbrella:{n:'Umbrella of the Drowned',slot:'weapon',dmg:[1,6],st:'dex',m:{ac:1,sk:{static:1}},v:55,fx:'brolly',d:"Black silk on whalebone. Open it and it rains underneath, softly. Shots and thrown things land badly on you (-2 to hit), and spilled ink cannot get at your Will. +1 armour, +1 Static."},
  nobodyblade:{n:"Nobody's Sword",slot:'weapon',dmg:[1,10],st:'str',m:{atk:2},v:120,fx:'unparried',d:"The sword of a knight nobody remembers. Nobody remembers to parry it, either: guards cannot step in front of its blows. +2 attack."},
  riftknife:{n:'Knife of the Rift',slot:'weapon',dmg:[1,6],st:'dex',m:{dmg:2,sk:{static:2}},v:110,fx:'rift',d:"Calla's knife, ground from a piece of the Static that set hard. One cut in four is made of Static instead of steel, and it arcs through water like Static does. +2 damage, +2 Static."},
  tallyrod:{n:"Tallyman's Rod",slot:'weapon',dmg:[1,8],st:'str',m:{dmg:1},v:35,fx:'notch',d:"Iron, notched for counting. It keeps the count for you: each enemy you kill in a fight gives +1 attack for the rest of it, up to +3. +1 damage."},
  gambeson:{n:'Salt-Stiff Gambeson',slot:'armor',ac:2,v:10,d:"Padded cloth stiff with dried brine. It crackles."},
  coat:{n:'Tidewrapped Coat',slot:'armor',ac:1,m:{sk:{stealth:1}},v:12,d:"Long, dark, smelling faintly of low tide. Very good for standing dramatically in wind. +1 Sleight."},
  lamellar:{n:'Bone Lamellar',slot:'armor',ac:3,m:{sk:{stealth:-1}},v:30,fx:'bones',d:"Plates of carved rib laced with gut. It clicks like an abacus. The dead recognise the bone and hit you a little less often (-1)."},
  ledgercoat:{n:'Counting-House Coat',slot:'armor',ac:2,m:{sk:{persuade:1,lore:1}},v:50,d:"Black wool, brass buttons each stamped with a number. Clerks step aside for it. +1 Persuade, +1 Lore."},
  sailcloth:{n:'Sailcloth Cloak',slot:'armor',ac:2,m:{sk:{perception:2}},v:45,fx:'wind',d:"Cut from the topsail of the Patient Mary. It still leans into a wind that isn't blowing. +1 move in every combat turn. +2 Perception."},
  tallyplate:{n:"Tallyman's Plate",slot:'armor',ac:5,m:{sk:{stealth:-2}},v:85,fx:'iron',d:"Black iron plates engraved with columns of figures. Heavy and loud. Nothing can hook you or drag you anywhere while you wear it."},
  vestments:{n:'Choir Vestments',slot:'armor',ac:3,m:{will:3,sk:{lore:1}},v:90,fx:'wet',d:"Robes of the Drowned Choir. They never dry and they hum under their breath. Standing in water or rain, you regain 1 Will each turn. +3 Will."},
  namemail:{n:'Mail of a Thousand Names',slot:'armor',ac:4,m:{sk:{lore:2}},v:120,fx:'names',d:"Every ring is stamped with a forgotten name. Wearing it feels like a crowd remembering you, and nothing can eat your Will while they do. +2 Lore."},
  saintglass:{n:"Saint Ottilie's Mantle",slot:'armor',ac:4,m:{wis:1,cha:1},v:0,fx:'glass',d:"A cloak of glass thread, light as rain. The first blow each fight breaks on it instead of on you, and the cloak mends itself afterwards. +1 Wisdom, +1 Charisma."},
  coin:{n:'Coin With Two Tails',slot:'trinket',m:{luck:1},v:30,fx:'reroll',d:"Both faces show the back of a woman walking away. Once per fight, a missed attack gets flipped again. +1 to every skill check."},
  coin_c:{n:"Corvin's Lucky Coin",slot:'trinket',m:{luck:1,sk:{persuade:1}},v:30,d:"Corvin swears it never brought him luck, which is how he knows it's saving it all up. +1 to every skill check, +1 Persuade."},
  liartooth:{n:'Tooth of a Liar',slot:'trinket',m:{sk:{persuade:2},wis:-1},v:25,d:"A canine on a string. It aches when someone tells the truth. +2 Persuade, -1 Wisdom."},
  lens:{n:'Grief-Glass Lens',slot:'trinket',m:{sk:{perception:3}},v:45,fx:'grief',d:"Ground from a widow's window. Through it you see what people have lost, and what your enemies are afraid of: at the start of a fight it shows their weaknesses. +3 Perception."},
  hat:{n:'Hat of the Ninth Opinion',slot:'trinket',m:{int:1},v:40,fx:'opinion',d:"A battered tricorne that clears its throat now and then. It tells you exactly how hard every skill check in a conversation is. +1 Intelligence."},
  medal:{n:'Medal of an Unremembered War',slot:'trinket',m:{ac:1,atk:1},v:50,d:"Awarded for valour in a war no one recalls. +1 attack, +1 armour."},
  candle:{n:"Pell's Birthday Candle",slot:'trinket',m:{wis:2,light:1.5},v:0,d:"Lit once, sixty years ago, for a god. It has not gone out. +2 Wisdom, your light reaches further."},
  face:{n:"Corvin's Face",slot:'trinket',m:{cha:2},v:0,d:"A face, slightly used. You can wear it over your own. +2 Charisma. It smiles when you don't."},
  lantern:{n:'Lantern of Unremembering',slot:'trinket',m:{light:2,sk:{static:1}},v:80,fx:'unremember',d:"A lamp that burns forgetting instead of oil. Anything close enough to hit you is no longer sure why it wanted to (-1 to hit). +1 Static, and your light reaches much further."},
  eyestone:{n:'Pale Eye, Petrified',slot:'trinket',m:{sk:{perception:1,static:1}},v:35,fx:'eye',d:"A petrified eye that is still looking. It looks wherever you look. The Pale Eyes can tell, and they miss you more often (-3). +1 Perception, +1 Static."},
  gullskull:{n:'Gull-Skull Charm',slot:'trinket',m:{sk:{perception:1},dex:1},v:30,d:"Dockers wear them for luck. The gull disagrees. +1 Dexterity, +1 Perception."},
  compass:{n:'Compass That Points Home',slot:'trinket',m:{wis:1,sk:{static:1}},v:55,fx:'home',d:"It does not point north. It points at you, with total confidence. Nothing in the Hush or anywhere else can drain your Will while it does. +1 Wisdom, +1 Static."},
  ottilieshard:{n:'Shard of Saint Ottilie',slot:'trinket',m:{ac:1,cha:1},v:0,d:"A sliver of the saint's glass hand, given freely. +1 armour, +1 Charisma."},
  lusktally:{n:"Lusk's Tally-Stick",slot:'trinket',m:{sk:{lore:2},int:1},v:40,d:"A clerk's counting stick, notched four hundred and thirteen times. +1 Intelligence, +2 Lore."},
  saltcrown:{n:'Crown of Brine',slot:'trinket',m:{con:2},v:60,fx:'salt',d:"The Salt-Mother's gift: a ring of crystallised tears. Salt does not slow you. +2 Constitution."},
  drownedring:{n:"Drowned Sailor's Ring",slot:'trinket',m:{will:3,sk:{static:1}},v:50,d:"Green with the sea. Its owner went down singing. +3 Will, +1 Static."},
  quillpen:{n:'Old Steel Pen',slot:'trinket',m:{sk:{lore:1}},v:6,d:"From your desk at the counting-house. You remember the desk very clearly. +1 Lore."},
  candlestub:{n:'Cloister Candle-Stub',slot:'trinket',m:{will:1},v:6,d:"From the cloister. You remember lighting it every night for a god who did not answer. +1 Will."},
  tonic:{n:'Brine Tonic',slot:'use',v:8,heal:[2,6],d:"Salted, bitter, effective. Restores 2d6 HP."},
  eelpie:{n:'Eel Pie',slot:'use',v:4,heal:[1,8],d:"Grey, warm, sold by the dozen on the docks. Restores 1d8 HP."},
  saltbrandy:{n:'Salt Brandy',slot:'use',v:10,heal:[2,4],will:2,d:"Burns twice: going down, and in the memory. Restores 2d4 HP and 2 Will."},
  laughter:{n:"Jar of Someone Else's Laughter",slot:'use',v:20,heal:[3,6],d:"Uncork it. Restores 3d6 HP. The laughter is not yours, and it does not stop for a while."},
  chalk:{n:'Static Chalk',slot:'use',v:15,ent:-30,d:"Draw a circle, sit in it. Reduces Entropy by 30."},
  spoon:{n:'The Spoon That Remembers',slot:'use',v:25,will:5,d:"It still tastes of every meal it has served. Restores 5 Will."},
  emberjar:{n:'Jar of Embers',slot:'use',v:22,bomb:[3,6],d:"A Cinderling's party trick. Thrown at the nearest enemy: 3d6 fire damage."},
  smellingsalts:{n:'Smelling Salts',slot:'use',v:12,will:3,cleanse:1,d:"Restores 3 Will and clears stun, blindness and confusion."},
  // scrolls that teach
  scroll_inkblot:{n:'Scroll: Inkblot',slot:'use',v:40,teach:'inkblot',d:"Wick's handwriting. Read it to learn the Inkblot trick."},
  scroll_names:{n:'Scroll: Rite of Names',slot:'use',v:50,teach:'names',d:"Copied by Father Cauldwell. Read it to learn the Rite of Names."},
  // key items
  marrow:{n:'Living Marrow',slot:'key',d:"A sliver of the god's marrow, still alive, glowing faintly under the skin of the bone. Said to cure the Brine."},
  absmap:{n:'Map of Absences',slot:'key',d:"A map of things that are not there: a missing street, an unbuilt tower, a person who was never born. In the corner, in your handwriting: your name."},
  prayer:{n:"Ama's Prayer",slot:'key',d:"'Pell, Pell, keep the bad dreams out, and the good ones in.' Written by an old woman who remembered every word."},
  facebook:{n:'Ledger of Faces',slot:'key',d:"Mr. Teethe's account book. Every page is a face, pressed like a flower."},
  letter:{n:'A Letter',slot:'key',d:"'Come to the Ossuary of the Ribs. Your stone is ready.' Unsigned. The ink is grey. You have read it a hundred times."},
  writ:{n:'Writ of Descent',slot:'key',d:"Sealed by Magistrate Thrane of the Ledger: the bearer may descend into the Ossuary catacombs, at their own risk and expense."},
  forgedwrit:{n:'Writ of Descent (forged)',slot:'key',d:"Very nearly identical to a real one. The seal is drawn in map-ink and is only slightly sweating."},
  gatekey:{n:'Catacomb Key',slot:'key',d:"Black iron, salt-crusted. Ophel's."},
  luskfile:{n:"File: The Matter of Clerk Lusk",slot:'key',d:"A Ledger file stamped CLOSED. Inside: a rib count in Lusk's hand — four hundred and thirteen — and an order, signed with a Magistrate's seal, to 'correct the clerk'."},
  queenink:{n:"Vial of the Queen's Ink",slot:'key',d:"Grey ink drained from the Ink-Queen: ten thousand epitaphs, dissolved. It writes by itself if you let it."},
  ysname:{n:"Ysmay's Name",slot:'key',d:"A slip of paper from the Archive, folded small. On it, in a child's hand: Ysmay Orrow."},
  yspen:{n:"Ysmay's Pen",slot:'key',d:"A drafting pen with a nib of bone. It is still wet."},
  ysreason:{n:"Ysmay's Reason",slot:'key',d:"A small drawing, folded many times: a boy, and beside him the outline of a brother who was never born. 'So that someone draws the ones who are missing.'"},
  reliquary:{n:'The Reliquary Ledger',slot:'key',d:"The Hollow Choir's secret account book: every drowning they have 'assisted', every tithe they have hidden from the Ledger."},
  tally:{n:'The Great Tally',slot:'key',d:"The Ledger's master count of the god's body. The last line reads 431 ribs, and has been corrected eleven times."},
  bell:{n:'The Drowned Bell',slot:'key',d:"The ship's bell of the Patient Mary, crusted with salt. When rung underwater, the Choir answers."},
  crewnames:{n:'The Crew of the Patient Mary',slot:'key',d:"Nineteen names copied from the Ossuary Register, in your own hand."},
  ottilie:{n:'Saint Ottilie (permission)',slot:'key',d:"A Choir chit releasing 'one glass saint, slightly cracked' into your custody."},
  gap:{n:'The Gap Between the Notes',slot:'key',d:"You cannot hold it. You carry it anyway: the silence inside the Choir's song, which has a shape."}
};

// ---------- foes ----------
// sp: special behaviour
const FOES={
  grinrat:{n:'Grin-Rat',hp:7,ac:11,atk:2,dmg:[1,4],spd:5,xp:25,spr:'rat',truename:'a hunger that learned to smile',d:"Rats of the Gutting Steps, born with human teeth. The teeth keep growing. The rats keep smiling."},
  bonecrab:{n:'Bone-Crab',hp:12,ac:14,atk:3,dmg:[1,6],spd:3,xp:40,spr:'crab',truename:'a ribcage that learned to walk',d:"Crabs that live in the bones of the drowned, wearing them like shells. They are not hungry. They are curious."},
  saltghoul:{n:'Salt Ghoul',hp:16,ac:12,atk:3,dmg:[1,8],spd:3,xp:60,spr:'ghoul',undead:1,sp:'stun',truename:'a drowning that never ended',d:"The Brine, finished. What remains walks the catacombs licking the walls for more salt. Their touch can freeze you rigid."},
  inkworm:{n:'Inkworm',hp:11,ac:10,atk:3,dmg:[1,6],spd:3,xp:35,spr:'worm',sp:'drain',truename:'an appetite for names',d:"Fat white worms that eat written words. Their bite eats your Will."},
  inkqueen:{n:'The Ink-Queen',hp:56,ac:13,atk:4,dmg:[2,6],spd:2,xp:450,spr:'queen',boss:1,sp:'summon',summon:'inkworm',truename:'the place where the records go to die',d:"The mother of inkworms, bloated on ten thousand epitaphs. She lays more as she fights."},
  saltmother:{n:'The Salt-Mother',hp:60,ac:13,atk:5,dmg:[2,6],spd:2,xp:450,spr:'mother',boss:1,undead:1,sp:'heal',truename:'grief, crystallised',d:"The first of the salt-dead, vast and patient, crowned with tears. She keeps her children close."},
  boneabbot:{n:'The Bone-Abbot',hp:52,ac:15,atk:5,dmg:[1,10],spd:2,xp:450,spr:'abbot',boss:1,undead:1,sp:'stun',truename:'a vow that outlived its reason',d:"Keeper of the Marrow Vault, three hundred years dead and still on duty."},
  forgetting:{n:'A Forgetting',hp:18,ac:13,atk:4,dmg:[1,8],spd:4,xp:80,spr:'wraith',undead:1,sp:'drain',truename:'a person no one thought of again',d:"In the Hush, those who are entirely forgotten become this: a coat with nobody inside, looking for anyone who might remember."},
  heron:{n:'Grey Heron',hp:20,ac:14,atk:5,dmg:[1,8],spd:5,xp:90,spr:'heron',truename:'patience with a beak',d:"Enormous wading birds of the Hush that spear forgotten things out of the marsh. They have recently started to wonder about remembered ones."},
  sirnobody:{n:'Sir Nobody',hp:70,ac:16,atk:6,dmg:[2,6],spd:3,xp:600,spr:'knight',boss:1,undead:1,truename:'a hero whose story was lost',d:"A knight in full armour, empty inside, guarding a pen in the middle of the Mere of Faces."},
  tallyman:{n:'Tallyman',hp:24,ac:15,atk:5,dmg:[1,8],spd:4,xp:110,spr:'tallyman',truename:'a debt with legs',d:"The Ledger's enforcers: iron plate, notched rods, and an exact count of how much you owe."},
  acolyte:{n:'Drowned Acolyte',hp:20,ac:12,atk:4,dmg:[1,8],spd:4,xp:90,spr:'acolyte',sp:'heal',truename:'devotion that forgot to breathe',d:"Zealots of the Hollow Choir who drowned themselves for the song and were sent back up to guard it."},
  unravelled:{n:'The Unravelled',hp:22,ac:12,atk:5,dmg:[1,10],spd:4,xp:110,spr:'unravel',sp:'surge',truename:'a person the Static was writing over',d:"Those who stood too close to the Rift. They come apart at the edges as they move, and when they die, possibility spills out."},
  choirspawn:{n:'Choir-Spawn',hp:28,ac:13,atk:5,dmg:[2,6],spd:3,xp:140,spr:'spawn',truename:'a note Aum regrets',d:"Tangles of drowned flesh that sing in harmony. Every one is a wrong note in the god's dream."},
  paleeye:{n:'Pale Eye',hp:16,ac:14,atk:5,dmg:[1,10],spd:2,xp:120,spr:'eye',rng:5,truename:'the attention of something outside',d:"Floating eyes without lids. They are not Aum's. They are looking in from Outside, and where they look, things go thin."},
  watcher:{n:'The Lidless Watcher',hp:64,ac:15,atk:6,dmg:[2,6],spd:2,xp:700,spr:'bigeye',boss:1,rng:6,sp:'summon',summon:'paleeye',truename:'the first glance of the Unmouthed',d:"A vast eye that opened in the sky above the Skull-Shore. Where it looks, the world goes thin as paper."},
  teethe:{n:'Mr. Teethe',hp:48,ac:14,atk:5,dmg:[2,6],spd:3,xp:400,spr:'teethe',boss:1,truename:'a bargain with no bottom',d:"A Devil of Small Bargains. He buys smiles, faces, first kisses. He does not haggle."},
  draft:{n:'The Other Draft',hp:76,ac:15,atk:7,dmg:[2,8],spd:4,xp:900,spr:'draft',boss:1,truename:'you, wrong',d:"An earlier attempt at you. The god crossed it out. It did not stay crossed out."}
};

// ---------- quests ----------
// s: stage text, g: goal per stage {m:map, e:entity id} (for markers)
function factionGoal(){const f=S.f.faction;
  if(f==='ledger')return has('reliquary')?{m:'saltmarrow',e:'thrane'}:{m:'shore',e:'reliqchest'};
  if(f==='choir')return has('tally')?{m:'saltmarrow',e:'vesk2'}:{m:'shore',e:'tallychest'};
  if(f==='unwritten')return fl('rift_fixed')?{m:'saltmarrow',e:'calla'}:{m:'shore',e:'rift'};
  if(f==='ysmay')return has('queenink')?{m:'shore',e:'browdoor'}:{m:'catacombs',e:'nest'};
  return {m:'saltmarrow',e:'thrane'}}
function towerGoal(){if(!has('ysname'))return {m:'hush',e:'archivist'};if(!has('ysreason'))return {m:'hush',e:'nameless'};if(!has('yspen'))return {m:'hush',e:fl('on_island')?'sirnobody':'ferryman'};return {m:'hush',e:'towerdoor'}}
const QUESTS={
  main:{n:'The Grave Dated Tomorrow',main:1,s:{
    1:"A letter brought me to Saltmarrow: 'Come to the Ossuary of the Ribs. Your stone is ready.' The Ossuary lies in the north-west of the Rib Quarter.",
    10:"In the Ossuary yard there is a fresh gravestone with my name on it. It says I died tomorrow. The gravekeeper should know who ordered it.",
    15:"Ophel the gravekeeper says the stone was paid for by the Cartographer of Absences, whose shop is on Lantern Row in the north-east.",
    20:"The Cartographer has gone into the Hush, the plane where forgotten things go, by way of the Well of Forgetting in the catacombs beneath the Ossuary. Ophel keeps the catacomb gate.",
    22:"The catacombs are sealed by edict of the Ledger since the ink-plague. Ophel will open the gate for a Writ of Descent from Magistrate Thrane at the Ledger Hall, north of the market. There may be other ways.",
    25:"Magistrate Thrane will sign a Writ if I settle 'the Matter of the Four Hundred and Thirteenth Rib': a new rib of the god has broken up through a tenement on Brine Row, in the South Ward across the canal.",
    28:"I found what the new rib was hiding: a sleeper dreaming the god's dream. I should report to Magistrate Thrane.",
    30:"I have a way through the catacomb gate. Ophel will open it.",
    35:"I am in the catacombs. Father Cauldwell, the Ossuary's ghost-priest, may know the way to the Well.",
    38:"The Well of Forgetting lies deep in the south-east of the catacombs, beyond the Scriptorium.",
    40:"I found the Well of Forgetting. To pass, it wants a memory — or a light that burns forgetfulness.",
    45:"I am in the Hush. I should find someone who knows where the Cartographer went.",
    48:"The Archivist of Lost Names says the Cartographer's Atlas Tower stands in the far south-east of the Hush — but a tower that has been forgotten cannot be entered.",
    50:"To enter the Atlas Tower I must remember Ysmay Orrow for her: her Name (lost in the Archive), her Pen (somewhere in the Mere of Faces) and her Reason (with the forgotten village of Lesser Ashby).",
    55:"The tower remembers itself. Ysmay Orrow is inside.",
    60:"I know what I am. The way into the Drowned Choir must be anchored at the Skull-Shore, beyond Saltmarrow's east gate. Three powers each hold a way in: the Ledger (Magistrate Thrane), the Hollow Choir (Deacon Vesk) and the Unwritten (Calla Ashgrave). Ysmay drew me a shortcut home through her shop.",
    65:"I have chosen whose way to take. They want something first.",
    68:"I have what was asked of me. I should return.",
    70:"The way into the god is open to me at the Skull-Shore, beyond the east gate of the Docks. Something above the Brow is watching it.",
    75:"The Lidless Watcher is dead. The way into the god is clear.",
    80:"I am inside the Drowned Choir, the dreaming inside a dead god's skull.",
    85:"The Choirmaster says the Heart lies beyond the Gallery of the Fall — past the one who came before me.",
    90:"Nothing now stands between me and the Heart of Aum.",
    100:"It is finished. Tomorrow came."},
    g:{1:{m:'saltmarrow',e:'mygrave'},10:{m:'saltmarrow',e:'ophel'},15:{m:'saltmarrow',e:'wick'},20:{m:'saltmarrow',e:'ophel'},22:{m:'saltmarrow',e:'thrane'},25:{m:'saltmarrow',e:'edda'},28:{m:'saltmarrow',e:'thrane'},30:{m:'saltmarrow',e:'catgate'},
      35:{m:'catacombs',e:'cauldwell'},38:{m:'catacombs',e:'well'},40:{m:'catacombs',e:'well'},45:{m:'hush',e:'archivist'},48:()=>towerGoal(),50:()=>towerGoal(),55:{m:'hush',e:'cartographer'},
      60:{m:'saltmarrow',e:'thrane'},65:()=>factionGoal(),68:()=>factionGoal(),70:()=>({m:'shore',e:S.f.wayEnt||'browdoor'}),75:()=>({m:'shore',e:S.f.wayEnt||'browdoor'}),80:{m:'choir',e:'choirmaster'},85:{m:'choir',e:'draft'},90:{m:'choir',e:'heart'}}},
  hesper:{n:'A Moth in a Lamp',s:{10:"On Lantern Row one of the street lamps contains a talking moth who claims to be the poet Hesper Vaunt. He would like to be let out.",100:"I freed Hesper. He now flutters about my head, shedding light and opinions."},g:{10:{m:'saltmarrow',e:'hesperlamp'}}},
  kesh:{n:'Salt in the Blood',s:{10:"Mother Kesh's son Tobin has the Brine: he is slowly turning to salt. Living Marrow from the god's bones could cure him — the Ossuary keeps some in the Marrow Vault beneath the catacombs.",20:"I have a sliver of Living Marrow. Tobin is waiting in the South Ward.",100:"Tobin will live. Mother Kesh has run out of words, which her neighbours say has never happened before.",101:"Tobin chose the salt. He will walk back out of the water one day, chalk-white, and never be warm again — but he will walk."},g:{10:{m:'catacombs',e:'vault'},20:{m:'saltmarrow',e:'tobin'}}},
  face:{n:'A Face, Slightly Used',s:{10:"Corvin the gambler lost his face to Mr. Teethe, a Smile-Merchant in the alley behind the tavern. Corvin would very much like it back.",20:"I have Mr. Teethe's Ledger of Faces. Corvin is in the tavern.",100:"Corvin has his face again. He keeps touching it.",101:"I am wearing Corvin's face. It suits me better than it suited him, or so Mr. Teethe says."},g:{10:{m:'saltmarrow',e:'teethe'},20:{m:'saltmarrow',e:'corvin'}}},
  pell:{n:'The God of One Child',s:{10:"In the Hush sits Pell, a very small god who was worshipped by exactly one child sixty years ago in Saltmarrow. Pell wants to know if the child still remembers.",20:"Old Ama, by the market well, was Pell's only worshipper. She remembers. She wrote the prayer down for me.",100:"Pell has been remembered. A small god, but no longer a forgotten one."},g:{10:{m:'saltmarrow',e:'ama'},20:{m:'hush',e:'pell'}}},
  ink:{n:'The Ink-Queen',s:{10:"Father Cauldwell says the Ink-Queen is devouring the Ossuary's records — the names of the dead. Her nest is in the Scriptorium, east in the catacombs.",100:"The Ink-Queen is dead. The names she ate leaked out of her as grey ink, and Cauldwell has started copying them back."},g:{10:{m:'catacombs',e:'queen'}}},
  soldier:{n:'The War Nobody Remembers',s:{10:"Sergeant Ninety marches in circles in the Hush, still fighting a war no one remembers. He wants to know who won.",20:"I know the truth of Sergeant Ninety's war — and that his village, Lesser Ashby, still exists in the Hush, south of him.",100:"Sergeant Ninety has stopped marching."},g:{10:{m:'hush',e:'archivist'},20:{m:'hush',e:'sergeant'}}},
  lusk:{n:'Last Orders',s:{10:"Every night the ghost of a clerk called Lusk orders a drink in the Second Wind tavern and never finishes it. He says he was 'corrected' by the Ledger. His file should be in the Ledger Hall archive.",20:"I found Clerk Lusk's file. He was drowned on a Magistrate's order for counting one rib too many. What I do with this is up to me.",100:"Lusk finished his drink.",101:"Lusk finished his drink. His file is in the Unwritten's hands, and the whole Rib Quarter is reading it.",102:"Lusk finished his drink. His file went back into the Ledger's vault, and the Ledger owes me."},g:{10:{m:'saltmarrow',e:'luskcab'},20:{m:'saltmarrow',e:'lusk'}}},
  saint:{n:'The Glass Saint',s:{10:"Saint Ottilie, a Glasswight statue in the Hollow Choir chapel, woke up during a sermon and has not stopped asking to see the sea. The Choir keeps her chained.",20:"Ottilie is free and walking, very slowly, toward the sea. I may find her again at the Skull-Shore.",100:"Saint Ottilie stood in the sea.",101:"Saint Ottilie stays in the chapel, silent, as the Choir wishes."},g:{10:{m:'saltmarrow',e:'ottilie'},20:{m:'shore',e:'ottilie2'}}},
  mary:{n:'The Crew of the Patient Mary',s:{10:"The ghost of Captain Merriwether haunts the wreck of the Patient Mary on the Skull-Shore. His crew can't rest because nobody remembers their names. The Ossuary Register might.",20:"I copied the crew's names from the Ossuary Register. The captain is waiting.",100:"The crew of the Patient Mary have been named, and have gone below."},g:{10:{m:'catacombs',e:'register'},20:{m:'shore',e:'captain'}}},
  jem:{n:"The Gap Between the Notes",s:{10:"Sallow Jem, the drunk prophet, heard the gap between the notes of the Choir's song and has been drinking ever since. He wants someone to go and see what is in it.",20:"I have heard the gap. I should tell Jem.",100:"Jem knows what is in the gap. He has stopped drinking, mostly."},g:{10:{m:'choir',e:'choirmaster'},20:{m:'saltmarrow',e:'jem'}}},
  salt:{n:'Mother of Salt',s:{10:"Deep in the Salt Warrens of the catacombs lives the Salt-Mother, first of the salt-dead. The ghouls are her children.",100:"I have dealt with the Salt-Mother."},g:{10:{m:'catacombs',e:'saltmother'}}},
  edda:{n:'The Sleeper in the Rib',s:{10:"Inside the new rib on Brine Row, a woman named Edda sleeps and speaks with the god's voice.",100:"Edda's fate is decided."},g:{10:{m:'saltmarrow',e:'edda'}}}
};

// ---------- codex ----------
const LORE={
  saltmarrow:{n:'Saltmarrow',t:"A city built inside the ribcage of a god. When Aum fell from the Sky-Sea four thousand years ago he landed on his back in the shallows, and the fishing villages crept into him like hermit crabs into a shell. The Rib Quarter lies under the seventh and eighth ribs. Rain here tastes of salt; so does the bread; so, eventually, do the people."},
  aum:{n:'Aum the Drowned',t:"A god of tides and depths who drowned — impossibly — in the Sky-Sea, fleeing something. The Hollow Choir teaches that he is not dead but dreaming. The Ossuary teaches that he is dead, and that a dead god still dreams the way a severed hand still grips. Both agree: do not wake him."},
  static:{n:'The Static',t:"Where Aum's skull cracked against the sea floor, raw possibility leaks into the world: the Static. It is not magic but what magic is made from before it has been told what to be. Weavers drink it. Too much and the world begins to improvise around you — the surges."},
  ledger:{n:'The Ledger-King',t:"Oss, the Ledger-King, a god of debts and counting, whose priests run Saltmarrow's tolls, courts and graves. It is said the Ledger-King is the only god who has never been owed anything, which the Ledger considers the definition of holiness."},
  ivrel:{n:'Ivrel the Burned',t:"A god of hearths and arson, put out by the other gods in a war no one is allowed to describe. Its sparks became the Cinderlings. On cold nights, Cinderlings say, they can hear Ivrel asking to be let back in."},
  hush:{n:'The Hush',t:"A grey plane beneath the planes, where forgotten things go: lost names, unmourned soldiers, songs no one hums. Things that are forgotten slowly become Forgettings. Things that are remembered, even by one person, keep their shape."},
  unmouthed:{n:'The Unmouthed',t:"The Hollow Choir will not say its name because it has no name, only an appetite. It lives Outside — beyond the planes, beyond the Sky-Sea. Aum was fleeing it when he fell. If the god ever wakes, the Unmouthed will find the world inside him. Sallow Jem says it is shaped like the moment before you remember something terrible."},
  hollowkin:{n:'The Hollowkin',t:"No Hollowkin has ever been born. They are found: in the cribs of the dead, in empty houses, once in a cathedral bell. Each has a cage of rib where a heart should be and a moth inside it."},
  saltborn:{n:'The Saltborn',t:"Some who drown in the Tidewater walk back out three days later, white as chalk. They remember the bottom of the sea, and something singing down there. They cannot dream."},
  glasswight:{n:'The Glasswights',t:"Statues that wake. The Ledger once taxed all statues in Saltmarrow in case they woke up owing money; three of them did, and have been paying instalments for two centuries."},
  choir:{n:'The Drowned Choir',t:"Inside Aum's skull, below the waterline, a choir of the drowned sings without breath. Their song is a lullaby. It has been going for four thousand years."},
  hollowchoir:{n:'The Hollow Choir',t:"The church that serves the Drowned Choir above the water. Its deacons teach that the god must sleep forever, and that drowning in his service is the highest honour. Many of its faithful have been so honoured. Not all of them volunteered."},
  unwritten:{n:'The Unwritten',t:"A loose, loud, hungry movement of Static Weavers, printers, thieves and poets. They believe Saltmarrow is a story the Ledger is writing and the Choir is reading aloud, and that both should be interrupted."},
  cartographer:{n:'The Cartographer of Absences',t:"Ysmay Orrow maps what is not there: the street that was never built, the brother who was never born, the door a city forgot. Several of the places on her maps have since begun to exist."},
  moths:{n:'The Moths of Saltmarrow',t:"Moths are everywhere in Saltmarrow, drawn to lamps, to Hollowkin, to the dying. The Lamplighters say a moth is a memory looking for someone to belong to."},
  pell:{n:'Pell',t:"A god of one child. Sixty years ago a little girl in the Rib Quarter, frightened of the dark, invented a god to keep her bad dreams out. She prayed to it every night for nine years, and it existed, a little. Then she grew up."},
  coherence:{n:'Coherence',t:"When you die you do not die. You come apart like wet paper, and then — somewhere — you are written again, a little less carefully each time. Coherence is how much of you is left to rewrite."},
  teethe:{n:'Devils of Small Bargains',t:"Not true fiends, which would be too expensive, but the small change of damnation. They trade in smiles, faces and first kisses. Their contracts are honest. That is the trick: nobody reads an honest contract."},
  draft:{n:'Drafts',t:"The Cartographer's word for people the god has dreamed. A Draft has memories that were written rather than lived. A Draft casts a shadow, eats, bleeds, loves, and on the last day of the dream simply stops, like a sentence without its full stop."},
  ribs:{n:'The Count of Ribs',t:"The Ledger has counted the god's ribs since the Fall. The count began at 404. It has never gone down. The Ledger does not discuss this. Clerks who discuss it are transferred."},
  brine:{n:'The Brine',t:"A sickness of Saltmarrow: salt in the tears, then the joints, then the blood. The Ossuary says it is the god coming through. The Choir calls it a blessing. The Brine-dead become salt ghouls if they are not burned."},
  ashby:{n:'Ashby and Lesser Ashby',t:"Two villages on the Tidewater coast that fought an eleven-year war over a spring. Both emptied out to fight it. Nobody remembers either of them, which is why both of them are now in the Hush."},
  skullshore:{n:'The Skull-Shore',t:"East of Saltmarrow, where the god's head lies in the shallows, the beach is made of ground bone and the tide comes in twice as often as it should. The god's brow rises out of the sand like a white cliff. Below it, the skull."},
  mary:{n:'The Patient Mary',t:"A salt-barge wrecked on the Skull-Shore in a fog forty years ago. Nineteen crew and a captain who sang to the fog. Their names were lost when the Ink-Queen ate that page of the Register."},
  fall:{n:'The Fall of Aum',t:"In the Gallery of the Fall you saw it: the Sky-Sea, black and full of stars; a god of the depths swimming upward, faster and faster; and behind him, not a shape, but an absence of shape that took the stars out one by one as it passed. He did not fall. He dived. Into the sea. Into himself. Into a dream so deep that nothing could find him there."},
  ottilie:{n:'Saint Ottilie',t:"A glass statue of a drowned saint in the Hollow Choir chapel, made by the sculptor Benedek Varr. She woke up in the middle of a sermon three years ago and said: 'I would like to see the sea.' Three years ago. The same week you were written."}
};

const PLANES={
  saltmarrow:{n:'Saltmarrow — the Rib Quarter',p:'The Prime',d:'A city in the ribcage of a drowned god.'},
  catacombs:{n:'The Ossuary Catacombs',p:'The Prime, beneath',d:'Where the city keeps its dead, and its dead keep their names.'},
  hush:{n:'The Hush',p:'The Plane of Forgotten Things',d:'A grey marsh where whatever is forgotten goes.'},
  shore:{n:'The Skull-Shore',p:'The Prime, east',d:"A beach of ground bone beneath the god's brow."},
  choir:{n:'The Drowned Choir',p:'The Dream of Aum',d:'Inside the skull of a god, below the waterline.'}
};

const SHOP={quillon:['tonic','eelpie','saltbrandy','laughter','chalk','spoon','smellingsalts','emberjar','gullskull','compass','harpoon','tallyrod','lamellar','psalm','scroll_inkblot'],
  oddny:['eelpie','saltbrandy','tonic','smellingsalts']};

// Appearance options (character creation)
const LOOK={
  body:['Lean','Average','Broad','Tall','Slight','Stooped'],
  hair:['Bald','Cropped','Long','Bound','Wild','Braided','Shaved sides'],
  hairc:['Black','Ash','Grey','White'],
  beard:['None','Stubble','Full beard','Long beard'],
  head:['Bare','Hood','Tricorne','Wide hat','Bandana','Veil'],
  dress:['Long coat','Robe','Jerkin','Wrap dress','Rags'],
  coat:['Black','Grey','Pale'],
  acc:['Nothing','Scarf','Spectacles','Eyepatch','Amulet','Plague mask'],
  cloak:['None','Cloak'],
  skin:['Olive','Fair','Dark','Pale','Deep brown'],
  marks:['None','Scar','Tattoos','Freckles']
};

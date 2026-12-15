// ===== SALTMARROW — rules & world data =====
const STATS = ['str','dex','con','int','wis','cha'];
const STATN = {str:'Strength',dex:'Dexterity',con:'Constitution',int:'Intelligence',wis:'Wisdom',cha:'Charisma'};
const mod = v => Math.floor((v-10)/2);

const RACES = {
  human:{n:'Human',mods:{},sp:2,
    d:"The ordinary children of Saltmarrow, who were here before the god fell and intend to be here after. Humans learn quickly and forget quickly, which the Hollowkin consider a kind of genius.",
    perk:"+2 skill points at creation."},
  saltborn:{n:'Saltborn',mods:{con:2,cha:-1},
    d:"Those who drowned in the Tidewater and walked back out. Their skin is wet chalk; their blood tastes of the god. They do not dream, and they are never quite warm.",
    perk:"Resists the Brine. Remembers drowning. Unique dialogue with the dead and the drowned."},
  hollowkin:{n:'Hollowkin',mods:{int:1,wis:1,con:-1},
    d:"Where a heart should be, a Hollowkin has a small cage of rib, and in it lives a moth. When the moth dies, another arrives. Nobody knows from where. They read the ink of things: writing others cannot see.",
    perk:"Sees hidden writing. Their moth talks to other moths."},
  cinderling:{n:'Cinderling',mods:{dex:1,cha:1,wis:-1},
    d:"Descended from the sparks that fell when Ivrel the Burned God was put out. Their eyes are coals and their tempers short. They are beautiful in the way a house fire is beautiful.",
    perk:"+1 damage. Fire answers when spoken to."},
  glasswight:{n:'Glasswight',mods:{str:2,dex:-1,cha:-1},ac:2,
    d:"Statues that one day were simply awake. Each Glasswight remembers the hands of the sculptor and nothing before. They are hard to break and very hard to mend.",
    perk:"+2 natural armour. Stone and glass speak to them."}
};

const CLASSES = {
  sellsword:{n:'Sellsword',hd:10,atk:2,will:2,prime:'str',sk:['intimidate','perception'],ab:['secondwind','cleave','rally'],
    kit:['cleaver','gambeson','tonic'],
    d:"You have sold your arm to whoever could pay, and occasionally to whoever could not. Steel, endurance and the dull confidence of someone who has been stabbed before."},
  weaver:{n:'Static Weaver',hd:5,atk:0,will:7,prime:'int',sk:['static','lore'],ab:['bolt','unmake','luck','colors','rewrite'],
    kit:['staff','coat','chalk'],
    d:"You pull raw possibility through the wound in the world. Spells of the Static are strong and wrong; every casting raises your Entropy, and at high Entropy the world begins to improvise."},
  gloam:{n:'Gloamwalker',hd:7,atk:1,will:3,prime:'dex',sk:['stealth','perception'],ab:['backstab','vanish','poison'],
    kit:['gut','coat','tonic'],
    d:"Thief, spy, walker of the hour between lamps. You know which shadows are rented and which are free, and you do not pay for either."},
  priest:{n:'Ossuary Priest',hd:8,atk:1,will:5,prime:'wis',sk:['medicine','lore'],ab:['rites','ward','rebuke','mercy'],
    kit:['mace','lamellar','tonic'],
    d:"You serve a god that has died. The Ossuary teaches that the dead gods still listen, just slower. Your rites mend flesh and quiet the restless."},
  witness:{n:'Witness',hd:6,atk:0,will:5,prime:'cha',sk:['persuade','lore'],ab:['name','verse','lullaby'],
    kit:['quill','coat','tonic'],
    d:"Witnesses are sworn to see a thing truly and say it aloud. A thing correctly named is a thing weakened; a lie correctly told is a door."}
};

const SKILLS = {
  lore:{n:'Lore',a:'int',d:"Gods, planes, histories, the names of things."},
  persuade:{n:'Persuade',a:'cha',d:"Changing minds without changing their shape."},
  intimidate:{n:'Intimidate',a:'str',d:"Changing minds by threatening their shape."},
  perception:{n:'Perception',a:'wis',d:"Noticing. Mostly noticing what is wrong."},
  stealth:{n:'Sleight',a:'dex',d:"Locks, pockets, shadows, quiet feet."},
  static:{n:'Static',a:'int',d:"Attunement to raw chaos. Lowers surge damage; opens strange doors."},
  medicine:{n:'Medicine',a:'wis',d:"Mending bodies, reading wounds, delaying the inevitable."}
};

const CREEDS = {
  none:{n:'Gutterborn',sk:{stealth:1},d:"You believe in nothing in particular, which is cheaper."},
  unwritten:{n:'The Unwritten',sk:{static:1},d:"Nothing is fixed. Every law is a rumour that has not yet been contradicted."},
  ledger:{n:'The Ledger',sk:{intimidate:1},d:"Everything is owed. The Ledger-King counts every debt, even the ones between stars."},
  choir:{n:'The Hollow Choir',sk:{lore:1},d:"Aum is not dead, only sleeping, and his dream is the world. Sing softly."},
  lamplighters:{n:'The Lamplighters',sk:{perception:1},d:"What is forgotten is killed twice. Keep the lamps lit; keep the names said."}
};

// level n requires XP_T[n-1]
const XP_T = [0,250,700,1400,2500,4000,6000,9000,13000];

const MARKS = {
  iron:{n:'Iron in the Marrow',d:'+8 maximum HP.'},
  sight:{n:'Second Sight',d:'+2 Perception, your light reaches further.'},
  tongue:{n:'Silver Tongue',d:'+2 Persuade.'},
  storm:{n:'Eye of the Storm',d:'Entropy gains are halved.'},
  patience:{n:"Killer's Patience",d:'+1 to attack rolls.'},
  skin:{n:'Thick Skin',d:'+1 armour class.'},
  well:{n:'Deep Well',d:'+4 maximum Will.'},
  page:{n:'The Unread Page',d:'+2 Lore and +1 Intelligence.'},
  tide:{n:'Tide-Touched',d:'Regain 1 HP at the start of each combat turn.'}
};

// ---------- abilities ----------
// fx(G, user, target) — G is the game API
const ABIL = {
  secondwind:{n:'Second Wind',cost:2,tgt:'self',lvl:1,d:'Heal 1d10 + level.',
    fx:(G,u)=>G.heal(u,G.roll(1,10)+G.pc.lvl)},
  cleave:{n:'Cleave',cost:2,tgt:'self',lvl:1,d:'Attack every adjacent enemy.',
    fx:(G,u)=>{const a=G.adjFoes(u);if(!a.length)G.log('Nothing within reach.');a.forEach(f=>G.attack(u,f))}},
  rally:{n:'Bloody-Minded',cost:3,tgt:'self',lvl:3,d:'+3 attack and +2 armour for 3 turns.',
    fx:(G,u)=>{G.status(u,'rally',3);G.float(u,'RALLY')}},
  bolt:{n:'Static Bolt',cost:1,ent:10,tgt:'foe',rng:7,lvl:1,d:'2d6 damage. The bolt is never the same shape twice.',
    fx:(G,u,t)=>G.hurt(t,G.roll(2,6)+Math.max(0,mod(G.stat('int'))),u,'static')},
  unmake:{n:'Unmake',cost:2,ent:15,tgt:'foe',rng:6,lvl:1,d:'Target forgets how to exist for a moment: stunned 2 turns unless it resists (WIS).',
    fx:(G,u,t)=>{if(G.save(t,12+mod(G.stat('int'))))G.float(t,'RESISTS');else{G.status(t,'stun',2);G.float(t,'UNMADE')}}},
  luck:{n:'Borrowed Luck',cost:1,ent:10,tgt:'self',lvl:1,d:'+4 attack, +2 armour for 3 turns. Someone, somewhere, trips.',
    fx:(G,u)=>{G.status(u,'luck',3);G.float(u,'LUCKY')}},
  colors:{n:'Scream of Colours',cost:3,ent:20,tgt:'foe',rng:6,lvl:3,d:'1d8+2 to target and every enemy within 2 tiles of it. In a black and white world, it hurts to see.',
    fx:(G,u,t)=>G.foesNear(t,2).forEach(f=>G.hurt(f,G.roll(1,8)+2,u,'static'))},
  rewrite:{n:'Rewrite',cost:3,ent:25,tgt:'self',lvl:5,d:'Heal 3d8 by editing your wounds out of the draft.',
    fx:(G,u)=>G.heal(u,G.roll(3,8))},
  backstab:{n:'Backstab',cost:2,tgt:'foe',rng:1,lvl:1,d:'An attack at +3 that deals double damage.',
    fx:(G,u,t)=>G.attack(u,t,{atk:3,mult:2})},
  vanish:{n:'Vanish',cost:2,tgt:'self',lvl:1,d:'Step into a rented shadow. Enemies lose you for 2 turns.',
    fx:(G,u)=>{G.status(u,'vanish',2);G.float(u,'GONE')}},
  poison:{n:'Black Lamp Oil',cost:2,tgt:'foe',rng:1,lvl:3,d:'Attack; on hit the target burns for 1d6 for 3 turns.',
    fx:(G,u,t)=>{if(G.attack(u,t))G.status(t,'burn',3)}},
  rites:{n:'Last Rites',cost:2,tgt:'self',lvl:1,d:'Heal 1d8 + Wisdom. The dead gods are slow, but they answer.',
    fx:(G,u)=>G.heal(u,G.roll(1,8)+Math.max(1,mod(G.stat('wis'))))},
  ward:{n:'Bone Ward',cost:2,tgt:'self',lvl:1,d:'+3 armour for 3 turns.',
    fx:(G,u)=>{G.status(u,'ward',3);G.float(u,'WARDED')}},
  rebuke:{n:'Rebuke the Dead',cost:2,tgt:'foe',rng:5,lvl:1,d:'2d8 to the undead and the forgotten, 1d6 to others.',
    fx:(G,u,t)=>G.hurt(t,t.undead?G.roll(2,8):G.roll(1,6),u,'holy')},
  mercy:{n:'Grave Mercy',cost:4,tgt:'self',lvl:3,d:'Heal 2d8+level and cleanse all ailments.',
    fx:(G,u)=>{G.heal(u,G.roll(2,8)+G.pc.lvl);u.st={}}},
  name:{n:'Name the Thing',cost:1,tgt:'foe',rng:6,lvl:1,d:'Say what it truly is. -3 armour, -2 attack for 3 turns.',
    fx:(G,u,t)=>{G.status(t,'named',3);G.float(t,'NAMED');G.log('You name it: '+(t.truename||'a thing that should not be')+'.')}},
  verse:{n:'Verse of Ruin',cost:2,tgt:'foe',rng:6,lvl:1,d:'1d10 + Charisma psychic damage.',
    fx:(G,u,t)=>G.hurt(t,G.roll(1,10)+Math.max(0,mod(G.stat('cha'))),u,'verse')},
  lullaby:{n:'Ossuary Lullaby',cost:3,tgt:'foe',rng:5,lvl:3,d:'Target and those near it may fall asleep for 2 turns.',
    fx:(G,u,t)=>G.foesNear(t,1).forEach(f=>{if(!G.save(f,12+mod(G.stat('cha')))){G.status(f,'stun',2);G.float(f,'ASLEEP')}})}
};

// ---------- chaos surges ----------
const SURGES = [
  ["A rain of small, warm teeth. Everyone heals 1d6.", G=>G.allUnits().forEach(u=>G.heal(u,G.roll(1,6)))],
  ["You are briefly a moth. You are briefly very happy. (+1d4 Will)", G=>{G.pc.will=Math.min(G.maxWill(),G.pc.will+G.roll(1,4))}],
  ["The nearest enemy is struck by its own shadow. 2d6.", G=>{const f=G.nearestFoe();if(f)G.hurt(f,G.roll(2,6),null,'surge')}],
  ["Your shadow hits YOU. 1d6.", G=>G.hurt(G.player,G.roll(1,6),null,'surge')],
  ["Time stutters. You may act again.", G=>G.extraTurn()],
  ["Every enemy speaks your inner monologue aloud. They are disturbed; -2 attack for 2 turns.", G=>G.foesVisible().forEach(f=>G.status(f,'named',2))],
  ["The floor forgets it is a floor. You fall a few inches. Nothing else happens. Embarrassing.", G=>{}],
  ["Black lightning: every visible enemy takes 1d8.", G=>G.foesVisible().forEach(f=>G.hurt(f,G.roll(1,8),null,'surge'))],
  ["A door opens in the air; something with too many fingers waves at you, then closes it.", G=>{G.flag('saw_fingers',1)}],
  ["Your Entropy pours out of you like smoke. (Entropy reset)", G=>{G.S.ent=0}],
  ["You remember a life you never lived. +40 XP.", G=>G.xp(40)],
  ["The nearest enemy falls in love with its own reflection. Stunned 2 turns.", G=>{const f=G.nearestFoe();if(f)G.status(f,'stun',2)}],
  ["Everything goes silent. For a moment you hear the god breathing. -1d6 HP, +1 Lore permanently.", G=>{G.hurt(G.player,G.roll(1,6),null,'surge');G.pc.bonusSk.lore=(G.pc.bonusSk.lore||0)+1}],
  ["Your hands are briefly made of glass. +3 armour for 3 turns.", G=>G.status(G.player,'ward',3)],
  ["A gust of wind from no direction blows out every light. Enemies are blinded: -4 attack for 1 turn.", G=>G.foesVisible().forEach(f=>G.status(f,'named',1))],
  ["You hear your own grave being dug. Somewhere, a spade pauses. +1 Coherence.", G=>{G.S.coh=Math.min(7,G.S.coh+1)}]
];

// ---------- items ----------
// slot: weapon | armor | trinket | use | key
const ITEMS = {
  cleaver:{n:'Rusted Cleaver',slot:'weapon',dmg:[1,8],st:'str',v:12,d:"A butcher's cleaver from the Gutting Steps. The rust is mostly rust."},
  staff:{n:'Lightning-Struck Staff',slot:'weapon',dmg:[1,6],st:'str',m:{will:1},v:15,d:"Blackened driftwood. It hums when the weather is about to change its mind."},
  gut:{n:'Gut-Hook',slot:'weapon',dmg:[1,6],st:'dex',m:{atk:1},v:14,d:"A curved knife used by eel-gutters. Fast, intimate, unpleasant."},
  mace:{n:'Weeping Mace',slot:'weapon',dmg:[1,8],st:'str',v:16,d:"Its iron head sweats salt water, constantly, as if grieving something it hit."},
  quill:{n:"Witness's Quill-Blade",slot:'weapon',dmg:[1,6],st:'dex',m:{sk:{persuade:1}},v:16,d:"A steel nib the length of a forearm. Every wound it makes is a signature."},
  ribknife:{n:'Rib-Knife of Aum',slot:'weapon',dmg:[1,8],st:'dex',m:{atk:1,dmg:1},v:60,d:"Carved from a splinter of the god. It is warm. It has a pulse, if you hold it long enough. +1 attack, +1 damage."},
  psalm:{n:'Psalm Blade',slot:'weapon',dmg:[1,10],st:'str',m:{dmg:1},v:90,d:"A long blade etched with a hymn in a language with no vowels. Undead flinch from it."},
  umbrella:{n:'Umbrella of the Drowned',slot:'weapon',dmg:[1,6],st:'dex',m:{ac:1,sk:{static:1}},v:55,d:"Black silk, whalebone ribs. When opened, it rains underneath it, gently. +1 armour."},
  gambeson:{n:'Salt-Stiff Gambeson',slot:'armor',ac:2,v:10,d:"Padded cloth stiff with dried brine. It crackles."},
  coat:{n:'Tidewrapped Coat',slot:'armor',ac:1,m:{sk:{stealth:1}},v:12,d:"Long, dark, smelling faintly of low tide. Very good for standing dramatically in wind."},
  lamellar:{n:'Bone Lamellar',slot:'armor',ac:3,m:{sk:{stealth:-1}},v:30,d:"Plates of carved rib, laced with gut. It clicks like a counting-frame."},
  vestments:{n:'Choir Vestments',slot:'armor',ac:2,m:{will:3,sk:{lore:1}},v:70,d:"Waterlogged robes of the Drowned Choir. They are always wet. They are always singing, very quietly."},
  coin:{n:'Coin With Two Tails',slot:'trinket',m:{luck:1},v:30,d:"Both sides show the back of a woman walking away. +1 to every skill check."},
  liartooth:{n:'Tooth of a Liar',slot:'trinket',m:{sk:{persuade:2},wis:-1},v:25,d:"A canine on a string. It aches when someone tells the truth. +2 Persuade, -1 Wisdom."},
  lens:{n:'Grief-Glass Lens',slot:'trinket',m:{sk:{perception:3}},v:45,d:"Ground from a widow's window. Through it, you see what people have lost. +3 Perception."},
  hat:{n:'Hat of the Ninth Opinion',slot:'trinket',m:{int:1},v:40,d:"A battered tricorne that occasionally clears its throat. +1 Intelligence."},
  medal:{n:'Medal of an Unremembered War',slot:'trinket',m:{ac:1,atk:1},v:50,d:"Awarded for valour in a war no one recalls, between two villages no one can find. +1 attack, +1 armour."},
  candle:{n:"Pell's Birthday Candle",slot:'trinket',m:{wis:2,light:1.5},v:0,d:"Lit once, sixty years ago, for a god. It has not gone out. +2 Wisdom, your light reaches further."},
  face:{n:"Corvin's Face",slot:'trinket',m:{cha:2},v:0,d:"A face, slightly used. You can wear it over your own. +2 Charisma. It smiles when you don't."},
  lantern:{n:'Lantern of Unremembering',slot:'trinket',m:{light:2,sk:{static:1}},v:80,d:"A lamp that burns forgetting instead of oil. Things in its light are briefly unsure of themselves. Your light reaches far further."},
  eyestone:{n:'Pale Eye, Petrified',slot:'trinket',m:{sk:{perception:1,static:1}},v:35,d:"It is still looking. It is looking at whatever you are looking at."},
  tonic:{n:'Brine Tonic',slot:'use',v:8,heal:[2,6],d:"Salted, bitter, effective. Restores 2d6 HP."},
  laughter:{n:"Jar of Someone Else's Laughter",slot:'use',v:20,heal:[3,6],d:"Uncork it. Restores 3d6 HP. The laughter is not yours, and it does not stop for a while."},
  chalk:{n:'Static Chalk',slot:'use',v:15,ent:-30,d:"Draw a circle, sit in it. Reduces Entropy by 30."},
  spoon:{n:'The Spoon That Remembers',slot:'use',v:25,will:4,d:"Eat nothing with it. It still tastes of every meal it has served. Restores 4 Will."},
  marrow:{n:'Living Marrow',slot:'key',v:200,d:"A sliver of the god's marrow, still alive, glowing faintly under the skin of the bone. Said to cure the Brine."},
  absmap:{n:'Map of Absences',slot:'key',v:0,d:"A map of things that are not there: a missing street, an unbuilt tower, a person who was never born. In the corner, in your handwriting: your name."},
  prayer:{n:"Ama's Prayer",slot:'key',v:0,d:"A child's prayer, written by an old woman who remembered every word. 'Pell, Pell, keep the bad dreams out, and the good ones in.'"},
  facebook:{n:'Ledger of Faces',slot:'key',v:0,d:"Mr. Teethe's account book. Every page is a face, pressed like a flower."},
  letter:{n:'A Letter',slot:'key',v:0,d:"'Come to the Ossuary of the Ribs. Your stone is ready.' Unsigned. The ink is grey. You have read it a hundred times."}
};

// ---------- foes ----------
const FOES = {
  grinrat:{n:'Grin-Rat',hp:7,ac:11,atk:2,dmg:[1,4],spd:5,xp:25,spr:'rat',truename:'a hunger that learned to smile',
    d:"Rats of the Gutting Steps, born with human teeth. The teeth keep growing. The rats keep smiling."},
  saltghoul:{n:'Salt Ghoul',hp:16,ac:12,atk:3,dmg:[1,8],spd:3,xp:60,spr:'ghoul',undead:1,truename:'a drowning that never ended',
    d:"The Brine, finished. What remains walks the catacombs licking the walls for more salt."},
  inkworm:{n:'Inkworm',hp:11,ac:10,atk:3,dmg:[1,6],spd:3,xp:35,spr:'worm',truename:'an appetite for names',
    d:"Fat white worms that eat written words. Their bellies are full of grey, half-digested sentences."},
  inkqueen:{n:'The Ink-Queen',hp:48,ac:13,atk:4,dmg:[2,6],spd:2,xp:350,spr:'queen',boss:1,truename:'the place where the records go to die',
    d:"The mother of inkworms, bloated on ten thousand epitaphs. She speaks only in stolen names."},
  forgetting:{n:'A Forgetting',hp:18,ac:13,atk:4,dmg:[1,8],spd:4,xp:80,spr:'wraith',undead:1,truename:'a person no one thought of again',
    d:"In the Hush, those who are entirely forgotten become this: a coat with nobody inside, looking for anyone who might remember."},
  choirspawn:{n:'Choir-Spawn',hp:26,ac:13,atk:5,dmg:[2,6],spd:3,xp:140,spr:'spawn',truename:'a note Aum regrets',
    d:"Tangles of drowned flesh that sing in harmony. Every one is a wrong note in the god's dream."},
  paleeye:{n:'Pale Eye',hp:16,ac:14,atk:5,dmg:[1,10],spd:2,xp:120,spr:'eye',rng:5,truename:'the attention of something outside',
    d:"Floating eyes without lids. They are not Aum's. They are looking in from Outside, and where they look, things go thin."},
  teethe:{n:'Mr. Teethe',hp:44,ac:14,atk:5,dmg:[2,6],spd:3,xp:400,spr:'teethe',boss:1,truename:'a bargain with no bottom',
    d:"A Devil of Small Bargains. He buys smiles, faces, first kisses. He does not haggle. He has never needed to."},
  draft:{n:'The Other Draft',hp:72,ac:15,atk:6,dmg:[2,8],spd:4,xp:700,spr:'draft',boss:1,truename:'you, wrong',
    d:"An earlier attempt at you. The god crossed it out. It did not stay crossed out."}
};

// ---------- quests ----------
const QUESTS = {
  main:{n:'The Grave Dated Tomorrow',s:{
    1:"A letter brought me to Saltmarrow: 'Come to the Ossuary of the Ribs. Your stone is ready.' The Ossuary lies in the north-west of the Rib Quarter.",
    10:"In the Ossuary yard there is a fresh gravestone with my name on it. It says I died tomorrow. Someone should explain this. The gravekeeper, perhaps.",
    15:"Ophel the gravekeeper says the stone was commissioned and paid for by the Cartographer of Absences, whose shop is on Lantern Row, east of the market.",
    20:"The Cartographer has gone into the Hush, the plane where forgotten things go. The way is the Well of Forgetting, deep in the catacombs beneath the Ossuary. Ophel holds the key to the catacomb gate.",
    30:"I found the Well of Forgetting. To pass, it wants a memory — or a light that burns forgetfulness.",
    40:"I am in the Hush. The Cartographer's Atlas Tower stands somewhere in the grey marsh, to the east.",
    50:"The Cartographer told me what I am. Aum the Drowned dreamed me, three years ago, and tomorrow the dream ends. Her Atlas Door leads into the Drowned Choir, inside the god's skull. The Heart is there.",
    60:"I am inside the Drowned Choir. The Heart of Aum beats somewhere at its center, beyond the choir-stalls.",
    100:"It is finished. Tomorrow came."}},
  hesper:{n:'A Moth in a Lamp',s:{
    10:"On Lantern Row one of the street lamps contains a talking moth who claims to be the poet Hesper Vaunt. He would like to be let out.",
    100:"I freed Hesper. He now flutters about my head, shedding light and opinions."}},
  kesh:{n:'Salt in the Blood',s:{
    10:"Mother Kesh's son Tobin has the Brine: he is slowly turning to salt. She has heard that Living Marrow from the god's bones could cure him. The catacombs are said to hold some.",
    20:"I have a sliver of Living Marrow. Tobin is waiting.",
    100:"Tobin will live. Mother Kesh has run out of words, which her neighbours say has never happened before.",
    101:"Tobin chose the salt. He will walk back out of the water one day, chalk-white, and never be warm again — but he will walk."}},
  face:{n:'A Face, Slightly Used',s:{
    10:"Corvin the gambler lost his face to Mr. Teethe, a Smile-Merchant who keeps a stall in the alley south of the market. Corvin would very much like it back.",
    100:"Corvin has his face again. He does not know what to do with it yet. He keeps touching it.",
    101:"I am wearing Corvin's face. It suits me better than it suited him, or so Mr. Teethe says."}},
  pell:{n:'The God of One Child',s:{
    10:"In the Hush sits Pell, a very small god who was worshipped by exactly one child, sixty years ago, in Saltmarrow. Pell wants to know if the child still remembers.",
    20:"Old Ama, by the well in the market, was Pell's only worshipper. She remembers. She wrote the prayer down for me.",
    100:"Pell has been remembered. A small god, but no longer a forgotten one."}},
  ink:{n:'The Ink-Queen',s:{
    10:"The ghost of Father Cauldwell says the Ink-Queen is devouring the Ossuary's records — the names of the dead — and the dead are being forgotten one by one. Her nest is at the eastern end of the catacombs.",
    100:"The Ink-Queen is dead. The names she ate leaked out of her as grey ink, and Cauldwell has started copying them back."}},
  soldier:{n:'The War Nobody Remembers',s:{
    10:"Sergeant Ninety marches in circles in the Hush, still fighting a war no one remembers. He wants to know who won.",
    20:"The Archivist of Lost Names told me the truth about Sergeant Ninety's war.",
    100:"Sergeant Ninety has stopped marching."}}
};

// ---------- codex ----------
const LORE = {
  saltmarrow:{n:'Saltmarrow',t:"A city built inside the ribcage of a god. When Aum fell from the Sky-Sea four thousand years ago he landed on his back in the shallows, and the fishing villages crept into him like hermit crabs into a shell. The Rib Quarter lies under the seventh and eighth ribs. Rain here tastes of salt; so does the bread; so, eventually, do the people."},
  aum:{n:'Aum the Drowned',t:"A god of tides and depths who drowned — impossibly — in the Sky-Sea, fleeing something. The Hollow Choir teaches that he is not dead but dreaming. The Ossuary teaches that he is dead, and that a dead god still dreams the way a severed hand still grips. Both agree: do not wake him."},
  static:{n:'The Static',t:"Where Aum's skull cracked against the sea floor, raw possibility leaks into the world: the Static. It is not magic but what magic is made from before it has been told what to be. Weavers drink it. Too much and the world begins to improvise around you — the surges. The Unwritten worship it. Everyone else keeps a jar of chalk handy."},
  ledger:{n:'The Ledger-King',t:"Oss, the Ledger-King, a god of debts and counting, whose priests run Saltmarrow's tolls, courts and graves. It is said that the Ledger-King is the only god who has never been owed anything, which the Ledger considers the definition of holiness."},
  ivrel:{n:'Ivrel the Burned',t:"A god of hearths and arson, put out by the other gods in a war no one is allowed to describe. Its sparks fell on the Material Plane and became the Cinderlings. On cold nights, Cinderlings say, they can still hear Ivrel asking to be let back in."},
  hush:{n:'The Hush',t:"A grey plane beneath the planes, where forgotten things go: lost names, unmourned soldiers, songs no one hums. It is a marsh, mostly. Things that are forgotten slowly become Forgettings. Things that are remembered, even by one person, keep their shape. Walk softly; the marsh remembers footsteps for exactly as long as it takes to sink."},
  unmouthed:{n:'The Unmouthed',t:"The Hollow Choir will not say its name because it has no name, only an appetite. It lives Outside — beyond the planes, beyond the Sky-Sea. Aum was fleeing it when he fell. The Choir believes that the god's dream is a hiding place, and that if he ever wakes, the Unmouthed will find the world inside him. Sallow Jem says it is shaped like the moment before you remember something terrible."},
  hollowkin:{n:'The Hollowkin',t:"No Hollowkin has ever been born. They are found: in the cribs of the dead, in empty houses, once in a cathedral bell. Each has a cage of rib where a heart should be and a moth inside it. Hollowkin scholars claim the moths are fragments of Aum's dreaming attention, sent out to watch the world. The moths have not commented."},
  saltborn:{n:'The Saltborn',t:"Some who drown in the Tidewater walk back out three days later, white as chalk. They remember the bottom of the sea, and something singing down there. They cannot dream, and they make excellent sailors, gravediggers and widows."},
  glasswight:{n:'The Glasswights',t:"Statues that wake. Nobody knows why. The Ledger once taxed all statues in Saltmarrow in case they woke up owing money; three of them did, and have been paying instalments for two centuries."},
  choir:{n:'The Drowned Choir',t:"Inside Aum's skull, below the waterline, a choir of the drowned sings without breath. Their song is a lullaby. It has been going for four thousand years. Those who hear it in dreams wake with salt on their lips and a word they cannot say."},
  cartographer:{n:'The Cartographer of Absences',t:"Ysmay Orrow maps what is not there: the street that was never built, the brother who was never born, the door a city forgot. Her maps are expensive and accurate. Several of the places on them have since begun to exist."},
  moths:{n:'The Moths of Saltmarrow',t:"Moths are everywhere in Saltmarrow, drawn to lamps, to Hollowkin, to the dying. The Lamplighters say a moth is a memory looking for someone to belong to. The Ledger keeps a count of them; the count is never the same twice."},
  pell:{n:'Pell',t:"A god of one child. Sixty years ago a little girl in the Rib Quarter, frightened of the dark, invented a god to keep her bad dreams out. She prayed to it every night for nine years, and it existed, a little. Then she grew up. Gods that are forgotten go to the Hush, and sit, and wait."},
  coherence:{n:'Coherence',t:"When you die you do not die. You come apart like wet paper, and then — somewhere — you are written again, a little less carefully each time. Coherence is how much of you is left to rewrite. At zero, the draft is discarded."},
  teethe:{n:'Devils of Small Bargains',t:"Not true fiends, which would be too expensive, but the small change of damnation. They trade in smiles, faces, first kisses and the memory of a mother's voice. Their contracts are honest. That is the trick: they are always, always honest."},
  draft:{n:'Drafts',t:"The Cartographer's word for people the god has dreamed. A Draft has memories that were written rather than lived. A Draft casts a shadow, eats, bleeds, loves, and on the last day of the dream simply stops, like a sentence without its full stop."}
};

const PLANES = {
  saltmarrow:{n:'Saltmarrow — the Rib Quarter',p:'The Prime',d:'A city in the ribcage of a drowned god.'},
  catacombs:{n:'The Ossuary Catacombs',p:'The Prime, beneath',d:'Where the city keeps its dead, and its dead keep their names.'},
  hush:{n:'The Hush',p:'The Plane of Forgotten Things',d:'A grey marsh where whatever is forgotten goes.'},
  choir:{n:'The Drowned Choir',p:'The Dream of Aum',d:'Inside the skull of a god, below the waterline.'}
};

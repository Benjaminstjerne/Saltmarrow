// ===== DIALOGUE: the Skull-Shore, the Choir, endings & epilogues (Acts IV–V) =====

const watcherUp=()=>fl('watcher_up')&&!fl('watcher_dead');
function wayDlg(id,desc,mine,other){return {
  entry:()=>S.f.wayEnt===id&&qs('main')>=70?(watcherUp()?'watched':'go'):'closed',
  closed:{t:()=>desc()+'\n\n'+other(),o:[{t:`*Step back.*`,go:'END'}]},
  watched:{t:()=>desc()+`\n\n*This is your way in. But high over the Brow the pale eye hangs open, and its gaze lies on this place like a hand on a door. Nothing will open while it watches. The Lidless Watcher has to be put out.*`,o:[{t:`*Step back.*`,go:'END'}]},
  go:{t:()=>desc()+'\n\n'+mine(),o:[{t:`*Go down into the god.*`,go:'TRAVEL:choir:arrive'},{t:`*Not yet.*`,go:'END'}]}}}

// ---------------- THE FOUR WAYS ----------------
DLG.shaft = wayDlg('shaft',()=>`*A square shaft, lined with iron rungs, sinks straight down into the bone of the god's cheek. Brass plates are bolted every few feet: COUNTED. COUNTED. COUNTED. From very far down comes a faint, slow sound, like a heartbeat heard through a wall.*`,
 ()=>`*The tallymen have stepped back from the rungs. Thrane's order is nailed to the winch: THE BEARER IS TO BE ALLOWED PAST THE LAST LADDER. Below the last ladder there is nothing but warm dark, and singing.*`,
 ()=>S.f.faction==='ledger'?`*The Ledger will open this to you, once Thrane has the Reliquary.*`:`*It belongs to the Ledger. Tallymen watch it day and night.*`);
DLG.pool = wayDlg('pool',()=>`*A round pool of black water in a ring of drowned stones, perfectly still though the wind is tearing at everything else. Steps lead down into it, and keep going. Candles stand on the steps underwater, still lit.*`,
 ()=>`*The acolytes have stepped aside. The candles on the underwater steps lead down and down. If you listen, the singing comes up through the water like warmth through a floor.*`,
 ()=>S.f.faction==='choir'?`*The Choir will open this to you, once Vesk has the Great Tally.*`:`*It belongs to the Hollow Choir. Its acolytes stand waist-deep, singing, white-eyed.*`);
DLG.rift = {
 entry:()=>S.f.wayEnt==='rift'&&qs('main')>=70?(watcherUp()?'watched':'go'):'start',
 start:{t:()=>`*A crack in the air, taller than a door, its edges fizzing like a struck match. Through it you can see — not the beach behind it — but a jumble of other places, flickering: a kitchen, a battlefield, a white room, the inside of a skull.*${fl('rift_fixed')?' *Since you pinned it, it holds steady, humming like a tuned wire.*':' *It is fraying. Bits of it come loose and fall on the sand as grey lint. Where they fall, the sand forgets to be sand.*'}`,
  o:[{t:`*Pin the edges with Static, thread by thread.*`,if:()=>S.f.faction==='unwritten'&&!fl('rift_fixed'),chk:['static',14,'fix','fix_f'],retry:1},
     {t:`*Draw a ring of Static chalk around it.*`,if:()=>S.f.faction==='unwritten'&&!fl('rift_fixed')&&has('chalk'),do:()=>take('chalk'),go:'fix'},
     {t:`*Weave it shut at the edges — you know how this works.*`,if:()=>S.f.faction==='unwritten'&&!fl('rift_fixed'),req:{cls:'weaver'},go:'fix'},
     {t:`*The Unravelled are dead. Without them pulling, it should settle.*`,if:()=>S.f.faction==='unwritten'&&!fl('rift_fixed')&&M.ents.filter(e=>(e.foe==='unravelled'||e.def.foe==='unravelled')&&!e.dead).length===0,go:'fix'},
     {t:`*Step back.*`,go:'END'}]},
 fix:{t:`*The edges stop fizzing. The rift draws itself in, a long breath, and then holds — a clean bright seam in the air, steady as a doorframe. Behind you, Vane whoops through the mask.*`,on:()=>{sf('rift_fixed');addEnt(15)},xp:200,o:[{t:`*Step back.*`,go:'END'}]},
 fix_f:{t:`*A thread snaps and whips back across your hand. The rift spits grey lint in your face; for a moment you forget your own left hand, which is unpleasant.*`,on:()=>{hurtPC(3);addEnt(15)},o:[{t:`*Try again.*`,go:'start'},{t:`*Step back.*`,go:'END'}]},
 watched:{t:`*The rift hums, steady. But the pale eye over the Brow is open, and while it watches, the seam stays shut. The Lidless Watcher has to be put out.*`,o:[{t:`*Step back.*`,go:'END'}]},
 go:{t:`*The rift hangs open, steady and bright, and through it, at last, only one place: dark water, and a slow song, and ribs like the vault of a cathedral.*`,o:[{t:`*Step through into the god.*`,go:'TRAVEL:choir:arrive'},{t:`*Not yet.*`,go:'END'}]}};
DLG.browdoor = wayDlg('browdoor',()=>`*The Brow of the god: a cliff of pale bone a hundred feet high, furrowed like a frown. Gulls do not land on it.*${fl('ys_door')?' *In the middle of the deepest furrow, at the height of a person, there is a small ordinary door with a brass knocker, drawn in grey ink so well that it is a door.*':''}`,
 ()=>`*You lift the knocker. It is warm. From the other side, a long way off, the singing answers.*`,
 ()=>fl('ys_door')?'':(S.f.faction==='ysmay'?`*Ysmay could draw a door here — if you brought her the Ink-Queen's ink.*`:`*It is only bone. Enormous, patient, frowning bone.*`));

// ---------------- VANE (the Unwritten courier) ----------------
DLG.vane = {
start:{t:()=>`*A wiry figure in a long patched coat sits on a crate by the rift, legs crossed, wearing a porcelain mask painted with a question mark. Their voice is cheerful, muffled, and impossible to place.*

"Vane. Courier for the Unwritten. I carry things that aren't supposed to arrive." ${fl('rift_fixed')?'*They tap the steady seam in the air.* "Look at that. Holding. You do good work for a figment."':S.f.faction==='unwritten'?'"Calla sent you? Thank the press. The rift is coming apart and the Unravelled keep crawling out of it, minus bits. Pin it — Static, chalk, or just kill whatever\'s pulling at it."':'"Not one of ours, are you. That\'s all right. Nobody is, really."'}`,
 o:[{t:`"What are the Unravelled?"`,go:'unr'},{t:`"Why the mask?"`,go:'mask'},{t:`"Goodbye."`,go:'END'}]},
unr:{t:`"People who went through the rift before it was steady. Came back with bits rubbed out — a face, a reason, the end of a sentence." *The mask tilts.* "They're not angry. They're trying to find the missing bits. In you, mostly. Don't let them."`,on:()=>lore('static'),xp:20,o:[{t:`*Return.*`,go:'start'}]},
mask:{t:`"So nobody can write down what I look like." *A laugh behind porcelain.* "Also I have no face. Long story. Involves a small devil in an alley. Never gamble with anyone whose smile is bigger than their head."`,xp:20,o:[{t:`*Return.*`,go:'start'}]}
};

// ---------------- THE TITHE SHAFT: TALLYMEN ----------------
DLG.overseer = {
start:{t:()=>`*A tallyman twice the size of the others, plated in black iron engraved with columns, stands before the counting-office door. Its face is an abacus. When it speaks the beads slide.*

"TALLYMAN PRIME. COUNTING-HOUSE OF THE TITHE SHAFT. STATE YOUR NUMBER." *Beads slide. Stop.* "…NO NUMBER FOUND. PROVISIONAL. ONE. ${S.f.faction==='ledger'?'MAGISTRATE THRANE HAS ENTERED YOU IN THE COLUMN OF THE PERMITTED.':'PLEASE WAIT TO BE COUNTED.'}"`,
 o:[{t:`"I'm here for an audit. Hand me the Great Tally."`,if:()=>S.f.faction==='choir'&&!has('tally')&&!fl('tally_taken'),chk:['persuade',16,'audit_w','audit_f']},
    {t:`*Recite the auditor's formula you learned at your old desk.*`,if:()=>S.f.faction==='choir'&&!has('tally')&&!fl('tally_taken'),req:{bg:'scribe'},go:'audit_w'},
    {t:`"What do you count?"`,go:'count'},
    {t:`*Attack.*`,go:'FIGHT'},
    {t:`"Goodbye."`,go:'END'}]},
count:{t:`"THE GOD. RIBS: FOUR HUNDRED AND THIRTY-ONE. CORRECTED. CORRECTED. VERTEBRAE: UNCOUNTABLE. MARROW: WARM. DREAMS: NOT A COLUMN." *Beads click.* "EVERY MORNING THE NUMBER IS LARGER. WE ARE COUNTING FASTER. THE MAGISTRATE SAYS THIS IS FINE."`,on:()=>lore('ribs'),xp:30,o:[{t:`*Return.*`,go:'start'}]},
audit_w:{t:`*The beads slide, stop, slide back.* "AUDIT. AUTHORISED. HOW WONDERFUL. NOBODY HAS EVER AUDITED US." *It unlocks the counting-office door and stands aside, quivering with something that might be joy.*`,on:()=>{sf('unlock_tallychest');sf('tally_taken')},xp:120,o:[{t:`*Go in.*`,go:'END'}]},
audit_f:{t:`"DISCREPANCY." *Every bead on its face goes still.* "YOU ARE NOT IN THE COLUMN OF AUDITORS. YOU ARE IN THE COLUMN OF THIEVES."`,o:[{t:`*Fight.*`,go:'FIGHT'}]}
};
DLG.tallyman = {
start:{t:`*A tallyman: a lanky figure in black iron plate, its face a small abacus whose beads click constantly. It walks a short line back and forth, counting its own steps out loud.*

"FOUR THOUSAND AND TWELVE. FOUR THOUSAND AND THIRTEEN. YOU ARE IN THE WAY OF FOUR THOUSAND AND FOURTEEN."`,o:[{t:`*Step aside.*`,go:'END'},{t:`*Attack.*`,go:'FIGHT'}]}
};

// ---------------- THE POOL: ACOLYTES ----------------
DLG.acolyte = {
start:{t:`*A Drowned Acolyte stands waist-deep in the black water, singing, eyes open and white. Water runs from its mouth between the notes. It does not look at you. It does not need to.*

"…sleep, the sea is over you… sleep, the dark is kind…"`,o:[{t:`*Leave it singing.*`,go:'END'},{t:`*Attack.*`,go:'FIGHT'}]}
};

// ---------------- THE PATIENT MARY ----------------
DLG.captain = {
entry:()=>qs('mary')>=100?'done':(fl('met_captain')?'hub':'start'),
done:{t:`*The wreck is quiet. On the canted deck, the ghost of Captain Merriwether stands alone at the wheel, smiling, and lifts his hat to you, and is not there.*`,o:[{t:`*Lift your hand.*`,go:'END'}]},
start:{t:`*On the tilted deck of a wreck half sunk in the sand stands a ghost in a captain's coat, one hand on a wheel that steers nothing. Around him, faint as breath on a window, the outlines of a crew: hauling ropes, coiling lines, faceless.*

"Ahoy. Captain Merriwether, the Patient Mary, out of Saltmarrow, eighty years aground." *He touches his hat.* "My crew can't go below. Nobody remembers their names. You can't rest without a name; the sea won't take you. It's in the articles."`,
 on:()=>{if(qs('mary')<10)sq('mary',10);lore('mary')},xp:30,
 o:[{t:`"Where would their names be?"`,go:'where'},{t:`"What happened to the ship?"`,go:'ship'},{t:`"I'll find them."`,go:'END'}]},
hub:{t:`*The captain watches the sea.* "Any word, friend?"`,
 o:[{t:`*Read him the names you copied from the Register.*`,if:()=>has('crewnames'),go:'names'},{t:`"Where would their names be?"`,go:'where'},{t:`"What happened to the ship?"`,go:'ship'},{t:`"Not yet."`,go:'END'}]},
where:{t:`"The Ossuary Register, under the city. Every death in the Rib Quarter goes in it. We drowned within sight of the Ossuary bell-tower; they'll have written us down." *He grimaces.* "If the worms haven't had us."`,o:[{t:`*Return.*`,go:'hub'}]},
ship:{t:`"Caught in the Great Swell the night the god turned over in his sleep, eighty years back. The sea stood up like a wall. I had nineteen souls aboard and a cargo of candles." *He laughs.* "Candles! We lit the whole beach when we broke. People came down to see. Nobody came to look for us."`,xp:20,o:[{t:`*Return.*`,go:'hub'}]},
names:{t:`*You read them out, one by one, into the wind. Ottar Brine. Little Seren. Fen Hollowell, who could not cook. Hask the Elder. Annet. Nineteen names.*

*At each name, one of the faint figures on the deck stops hauling. Turns. Has a face, suddenly — weathered, young, surprised. Fen Hollowell grins at you with three teeth. Little Seren waves. And one by one they walk to the rail and step over it and go down into the sand as though it were water, and are gone.*

*When you finish, the captain is weeping, which a ghost should not be able to do.* "The articles are satisfied," *he says.* "Take the locker. Take the bell. Ring it under the sea, and my lads will answer. They always did love a bell."`,
 on:()=>{take('crewnames');give('bell');sq('mary',100)},xp:300,o:[{t:`*Salute the captain.*`,go:'END'}]}
};

// ---------------- SAINT OTTILIE AT THE SEA ----------------
DLG.ottilie2 = {
entry:()=>qs('saint')>=100?'gone':'start',
gone:{t:`*There is only the sea here now, and the light going through it.*`,o:[{t:`*Step back.*`,go:'END'}]},
start:{t:`*At the edge of the water stands Saint Ottilie, ankle-deep, the waves breaking around her glass feet and the light of the grey sky going straight through her and coming out green. She has been standing here a long time, looking.*

"It's bigger than the window," *she says.* "Benedek never said it was this big."`,
 o:[{t:`"Do you want to go in?"`,go:'in'},{t:`"Come back to the city. People will want to see you."`,go:'back'}]},
in:{t:`"Yes." *She doesn't move.* "Will you walk with me? Just to the knees. I'm frightened of the first part. Everyone is."`,
 o:[{t:`*Walk with her into the sea.*`,go:'walk'},{t:`"You don't need me. Go on."`,go:'alone'}]},
walk:{t:`*You walk with her. The water is cold and then not cold. At your knees you stop. She goes on — to the waist, the shoulders — and the light goes through her and through the water and you can't tell, after a while, which is glass and which is sea.*

*Before her head goes under she turns, and breaks off the smallest finger of her left hand, with a sound like a bell, and puts it in yours.* "Thank you. Tell Benedek it's bigger than the window."`,
 on:()=>{give('ottilieshard');sq('saint',100);hideEnt('ottilie2')},xp:300,o:[{t:`*Wade back to shore.*`,go:'END'}]},
alone:{t:`*She nods. She goes. You watch from the sand as the green light walks out into the grey and is gone. On the wet sand where she stood lies a single sliver of glass, left on purpose.*`,on:()=>{give('ottilieshard');sq('saint',100);hideEnt('ottilie2')},xp:250,o:[{t:`*Pick it up.*`,go:'END'}]},
back:{t:`"No." *Gently.* "I've been seen. Three years, by everyone, every evening. I'd like to see, now." *She looks back at the water.*`,o:[{t:`"Do you want to go in?"`,go:'in'}]}
};

// ---------------- THE CHOIR: MURALS ----------------
const MURAL=(n,t,lk)=>({start:{t,on:()=>{sf('mural'+n);if(lk)lore(lk);if(fl('mural1')&&fl('mural2')&&fl('mural3')&&fl('mural4')&&!fl('murals_all')){sf('murals_all');xp(200);toast('You have seen the whole Fall.')}},xp:50,o:[{t:`*Step back.*`,go:'END'}]}});
DLG.mural1=MURAL(1,`*Scratched into the inside of the skull by four thousand years of drowned fingernails: a vast figure made of ears, lying in a sea that is also a sky. Around it, other gods — a god of hours, a god of doors, a god shaped like a burning ship. All of them listening to Aum. He is listening to everything.*

*THE SKY-SEA, says the scratching. WHEN ALL THE GODS WERE NEIGHBOURS.*`,'aum');
DLG.mural2=MURAL(2,`*The second panel: something enters the Sky-Sea from the edge. It is not drawn. It is a place where the scratching stops — a smooth patch of bone, carefully left blank, the shape of an absence. Around it, the other gods are going out, one by one, like lamps. The god of doors is half gone. The burning ship has no flame.*

*IT HAD NO MOUTH, says the scratching. IT DID NOT NEED ONE.*`,'unmouthed');
DLG.mural3=MURAL(3,`*The third panel: Aum, running. A god made of ears does not run well. He tumbles down through the layers of the Sky-Sea, trailing water, and in his fall he is curling up, smaller and smaller, eyes shut — not dying. Hiding. Dreaming himself somewhere else.*

*HE FELL INTO HIS OWN SLEEP, says the scratching. AND HELD HIS BREATH.*`,'fall');
DLG.mural4=MURAL(4,`*The fourth panel: the shallows, the great body, and tiny figures climbing into its ribs with ropes and lamps and tape-measures. The first houses. The first lamp. The first ledger.*

*And in the corner — much fresher, the scratches still white — a single small figure walking up the beach toward the ribs, alone, with a letter in its hand.*

*Someone has scratched beside it, in a different hand, very carefully: HELLO.*`,'saltmarrow');

// ---------------- NOTE ----------------
DLG.note_shore = {
start:{t:`*A green bottle half-buried in the sand, a scroll inside. You break the neck. The paper is dry, and the hand is a sailor's:*

*"To my wife Brita, Narrows, Saltmarrow. We are aground and the sea is standing up. Captain says we'll float off at dawn. I don't think we will. I'm putting this in a bottle so you know I was thinking of you and not of the water. Don't let them write me down as voluntary. — Ottar."*`,on:()=>{if(qs('mary')<10)sq('mary',10)},xp:30,o:[{t:`*Keep it.*`,go:'END'}]}
};

// ---------------- CHOIRMASTER: the Drowned Bell ----------------
DLG.choirmaster.start.o.push({t:`*Ring the Drowned Bell of the Patient Mary.*`,if:()=>has('bell')&&!fl('rang_bell'),go:'bell'});
DLG.choirmaster.bell={t:`*You ring it. Underwater, inside a skull, a ship's bell should not carry. This one does: a clear bright clang that cuts across the slow song like a sail across fog.*

*And out of the dark come nineteen voices, rough and cheerful and badly in tune, singing a capstan shanty over the lullaby. The Choirmaster's arms falter. The drowned, all of them, all the thousands, turn their white eyes toward the sailors — and some of them, for the first time in centuries, smile.*

"…That," *says the Choirmaster, after a long while,* "is not in the score." *He does not stop them.*`,
 on:()=>{sf('rang_bell');PC().hp=maxHP();PC().will=maxWill();S.ent=0;hud()},xp:200,o:[{t:`*Listen.*`,go:'start'}]};

// ---------------- ENDINGS (faction) ----------------
Object.assign(ENDINGS,{
 audit:{n:'The Audit',t:[
  `*You say: count. And the Heart of Aum — which has never once been counted — slows to the rhythm of beads on a wire.*`,
  `*Above, in the Ledger Hall, every drawer opens at once. Thrane, standing, watches a new column write itself across the great book in grey ink: AUM, THE DROWNED. ONE GOD, SLEEPING. PROPERTY OF THE CITY OF SALTMARROW. INVENTORY NUMBER 1.*`,
  `*Outside the skull, the silence with no mouth comes looking for a god, and finds instead an entry in a ledger. Gods are hunted. Assets are only owned. It hesitates, and passes on, as hunger passes a locked warehouse.*`,
  `*You are entered too, on the line below: {NAME} — ONE DRAFT — RETAINED. You go on, a line in a column, which is more than most people get. The Ledger keeps everything very well. That is the gift, and that is the price.*`]},
 lullaby:{n:'The Last Lullaby',t:[
  `*You open your mouth and the song is in it. The Choirmaster lowers his arms for the first time in four thousand years, and the drowned, one by one, stop singing, and listen to you.*`,
  `*"Sleep, the sea is over you. Sleep, the dark is kind." The Heart slows, deep and safe. Outside the skull, the silence leans close against the bone, hears nothing but a lullaby, and moves on.*`,
  `*The drowned go down into real sleep at last, thousands of them, like lamps being turned down in a long hall. Up in Saltmarrow the Brine stops spreading. The Choir's chapel grows very quiet. Vesk, it is said, weeps for a week, and then takes up gardening.*`,
  `*You sing. You will always sing. It is not a prison, mostly. And sometimes, between the notes, there is a small gap, and a woman in it humming a tavern song, and you hum along.*`]},
 flood:{n:'The Flood of Dreams',t:[
  `*You open the Heart the way a printer opens a press, and the dream pours out — not into you. Into everyone.*`,
  `*That night in Saltmarrow, forty thousand people dream the same dream: the Sky-Sea, the fall, a child throwing pebbles that turn into moths. Fishwives wake knowing the god's true name. Clerks wake weeping. Calla's press runs until dawn and then simply keeps running, by itself.*`,
  `*Outside the skull, the silence with no mouth comes looking for a god, and finds forty thousand people each holding a splinter of one, all arguing. It cannot find the whole. It cannot eat an argument.*`,
  `*You thin out across the city like ink in water: a little of you in every dreamer. Not dead. Distributed. Some nights a child in the South Ward says something you would have said, and laughs, and does not know why.*`]}
});

// ---------------- EPILOGUES ----------------
function buildEpilogue(k){
  if(k==='open')return [`*There is no one left to tell what became of anyone. The Archivist files it all under one heading, very neatly.*`];
  const L=[],P=[];const add=t=>L.push(t);
  // Ysmay & Wick
  if(k==='rewrite')add(`*Ysmay Orrow comes home through her own drawn door and finds you on her step. She does not say anything. She draws you, there and then, eyes open for once. It is the only map she ever makes of something that is there.*`);
  else if(fl('tower_open'))add(`*Ysmay Orrow comes home to Lantern Row. She takes Wick on as a full cartographer. Above her desk she pins a single plate: a small figure walking out of the edge of the map. She never labels it.*`);
  if(fl('wick_told'))add(`*Wick's eyes never clear of ink. He says he prefers it. He can see where you aren't, he says, and it's a nice shape.*`);
  // Edda
  if(fl('edda_woke'))add(`*Edda of Brine Row goes back to gutting eels. She is a little famous. She tells anyone who asks that the god dreamed of somebody once, and it wasn't her, and she was glad to be near it.*`);
  else if(fl('edda_ledger'))add(k==='audit'?`*Edda sleeps on in Drawer 7709. Under the new inventory she is listed as an accessory of the god, and kept beautifully. Mira visits on Tuesdays.*`:`*Edda sleeps on in a drawer of the Ledger archive. One morning the drawer is found empty, and a woman is seen walking south along the canal in a nightgown, very slowly, toward the Narrows. The Ledger records it as a clerical error.*`);
  else if(fl('edda_choir'))add(k==='lullaby'?`*Somewhere in the Choir's last sleep is Edda, who gutted eels for thirty years. When you sing, you sing her down gently. It is the least you can do and it is not enough.*`:`*Mira of Brine Row never forgives the Choir. She becomes, in time, the loudest voice in the Unwritten, and her pamphlets begin: My sister was not voluntary.*`);
  else if(fl('edda_left'))add(`*Edda wakes on her own, the morning after, as the god's voice leaves her. She doesn't remember anything, except your face, and she isn't sure where she saw it.*`);
  // Kesh
  if(qs('kesh')===100)add(`*Tobin Kesh grows up with pink hands and a habit of flexing them when he's nervous. His mother never sells another pot.*`);
  else if(qs('kesh')===101)add(`*Tobin walks out of the Tidewater a year later, chalk-white and smiling, and takes over his mother's stall. He never feels the cold. He says he can hear the sea in his joints, and that it's singing something new.*`);
  else if(fl('salt_marrow'))add(`*The marrow that might have saved Tobin Kesh gave the Salt-Mother one hour as a woman. Tobin turns to salt that winter. His mother does not blame you. That is worse.*`);
  else if(qs('kesh')>=10)add(`*Mother Kesh sells everything. It is not enough. They say Tobin stands now on the shore, white as a pillar, facing the water.*`);
  // Hesper
  if(fl('hesper'))add(k==='wake'||k==='open'?`*Hesper Vaunt writes one last poem, about a friend who was a dream, and reads it to an empty lamp on Lantern Row. It rhymes perfectly. It is the only one that ever did.*`:`*Hesper Vaunt becomes, at last, a famous poet. His collected works are dedicated to "the only listener who never once asked me to be quieter."*`);
  // Lusk
  if(qs('lusk')===101)add(`*HE COUNTED RIGHT is painted on every wall in the Rib Quarter. The Ledger whitewashes it. It is painted again. Thrane, people say, has stopped sending the whitewash.*`);
  else if(qs('lusk')===102)add(`*Lusk's file sits in Thrane's desk drawer. Every morning the Magistrate takes it out and reads it before he signs anything. The Ledger becomes, slightly, slowly, less sure of itself.*`);
  else if(qs('lusk')===100)add(`*At the Second Wind, Oddny keeps one stool empty at the end of the bar, with a small beer on it, finished.*`);
  // Corvin
  if(qs('face')===100)add(`*Corvin goes on losing at cards, but he does it with his own face, which turns out to be a terrible one for bluffing.*`);
  else if(qs('face')===101)add(`*You keep Corvin's face. He keeps his blank one. Mr. Teethe sends you a card every year on the anniversary of the sale.*`);
  // Saint & Benedek
  if(qs('saint')===100)add(`*On clear days, fishers off the Skull-Shore see a green light far down in the water, walking. Benedek Varr carves no more saints. He carves the sea.*`);
  else if(qs('saint')===101)add(`*Saint Ottilie stands by the chapel window, silent, and never asks again.*`);
  // Pell, Ama
  if(qs('pell')===100&&k!=='pell')add(`*Old Ama finishes the scarf at last, and does not unravel it. She dies that spring in her sleep, smiling, and the Archivist of Lost Names notes that her file arrives warm.*`);
  // Sergeant
  if(fl('sgt_home'))add(`*In Lesser Ashby, in the Hush, there is a very small parade every evening. One sergeant marches in it. Forty-one women watch from the doors. Nobody remembers who won, and nobody minds.*`);
  else if(fl('sgt_truth'))add(`*Sergeant Ninety sleeps in the grey water of the Hush, at peace, a war over at last that nobody won.*`);
  else if(fl('sgt_lie'))add(`*Sergeant Ninety marches home to a parade that does not exist, singing. Somewhere in the Hush, he is still marching toward it. He seems happy.*`);
  if(fl('boy_named'))add(`*A boy called ${fl('boy_named')} draws in the mud of Lesser Ashby. Each year, up on Lantern Row, an old woman draws him one year older.*`);
  // Mary, Jem, Salt, Nobody
  if(qs('mary')===100)add(`*The wreck of the Patient Mary is quiet now. Children dare each other to touch it, and nothing answers, and the dare goes out of fashion.*`);
  if(qs('jem')===100)add(`*Sallow Jem stays sober, mostly, and founds a very small church whose only doctrine is that you don't have to sing along.*`);
  if(fl('salt_peace')&&!fl('salt_marrow'))add(`*Nobody is taken by the salt-dead again. The Ossuary records it as a miracle. Ophel knows better, and so does the moth.*`);
  if(fl('nobody_peace'))add(`*Sir Nobody of the Kingdom that Wasn't keeps his island. When Ysmay finally maps his hill, she draws a small castle on it, very lightly, in pencil.*`);
  // Factions
  const f=S.f.faction;
  if(f==='ledger'&&k!=='audit')add(`*Thrane is disappointed in you, in a measured way, and enters it in the accounts. The Ledger audits the Choir anyway. Several elders hang. The Pool is filled in.*`);
  if(f==='choir'&&k!=='lullaby')add(`*Deacon Vesk calls your choice a betrayal of the song, then, a year later, a different kind of hymn. The Choir sings less, and in more keys.*`);
  if(f==='unwritten'&&k!=='flood')add(`*Calla Ashgrave prints your story, with three different endings, and lets the reader choose. It sells very well.*`);
  if(fl('ledger_way'))add(`*The Reliquary is read aloud in the Ledger Hall, every name. Sister Undine stands at the back and says each of them with the clerk.*`);
  if(fl('choir_way'))add(`*Without the Great Tally the Ledger loses count of the god's ribs. They try to start again from one, and keep getting different answers, and in the end stop counting. The god seems to sleep easier.*`);
  if(fl('unwritten_way'))add(`*Vane keeps the rift as a doorway for couriers, and charges nothing to go through it, which the Ledger finds more offensive than anything else.*`);
  // Grave
  const grave={wake:`DIED TOMORROW`,carry:`GONE WALKING`,pell:`KEPT`,rewrite:`DID NOT DIE`,audit:`RETAINED`,lullaby:`SINGING`,flood:`EVERYWHERE`}[k]||'DIED TOMORROW';
  add(`*In the Ossuary yard the stone still stands, and the dew on it has finally dried. It reads: {NAME}. ${grave}. Leonie the moth makes Ophel stop and read it to her every morning, and every morning she laughs.*`);
  // split into pages of ~4 paragraphs
  for(let i=0;i<L.length;i+=4)P.push(L.slice(i,i+4).join('\n\n'));
  return P;
}

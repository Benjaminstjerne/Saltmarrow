// ===== DIALOGUE: the city (Act I, factions, city side quests) =====

// ---------------- MAGISTRATE THRANE (the Ledger) ----------------
DLG.thrane = {
entry:()=>fl('forged_used')&&!fl('thrane_forged')&&qs('main')>=30?'forged':(fl('met_thrane')?'hub':'start'),
start:{t:`*Behind a desk built like a pulpit sits a long grey man. His beard is braided with abacus beads, and as he listens his fingers move through them, counting what you say. Behind him, floor to ceiling, drawers. Thousands of drawers. One of them is breathing.*

"Magistrate Thrane, Third Chair of the Ledger. State your matter in as few words as possible. Words are billed."`,
 o:[{t:`"I need a Writ of Descent into the catacombs."`,if:()=>qs('main')>=20&&!fl('gate_open')&&!fl('writ_given'),go:'writ'},
    {t:`"What is the Ledger?"`,go:'ledger'},
    {t:`"What's in the drawers?"`,go:'drawers'},
    {t:`"Nothing. Goodbye."`,go:'END'}]},
hub:{t:()=>fl('act4')?`*Thrane's beads click faster than they used to. Through the high window, over the Brow, the pale eye of the sky is open.* "Speak. Quickly. The sky is auditing us."`:`*The beads click.* "Petitioner. Again."`,
 o:[{t:`"I need a Writ of Descent into the catacombs."`,if:()=>qs('main')>=20&&!fl('gate_open')&&!fl('writ_given')&&qs('main')<25,go:'writ'},
    {t:`"About the Four Hundred and Thirteenth Rib…"`,if:()=>qs('main')>=25&&qs('main')<30&&!fl('writ_given'),go:'settled'},
    {t:`"What's behind the archive door?"`,if:()=>!fl('arch_open'),go:'archq'},
    {t:`"I found this in your archive. The Matter of Clerk Lusk."`,if:()=>has('luskfile'),go:'lusk'},
    {t:`"Ysmay Orrow says the Ledger holds a way into the god."`,if:()=>qs('main')>=60&&!S.f.faction,go:'way'},
    {t:`"I want to reconsider. I'll take the Ledger's way."`,if:()=>qs('main')>=60&&S.f.faction&&S.f.faction!=='ledger'&&qs('main')<70,go:'way'},
    {t:`"I have the Reliquary Ledger."`,if:()=>S.f.faction==='ledger'&&has('reliquary')&&qs('main')<70,go:'reliq'},
    {t:`"What is the Ledger?"`,go:'ledger'},
    {t:`"Goodbye."`,go:'END'}]},
ledger:{t:`"The Ledger is the memory of the city that does not forgive. Births, deaths, debts, tolls, ribs. When the god fell, the Ledger-King Oss was first into the body with a tape-measure." *Click.* "Everything that is counted, is. Everything that is not counted is a rumour. We do not tolerate rumours. They have no column."`,on:()=>lore('ledger'),xp:20,
 o:[{t:`"And the people in the columns?"`,go:'people'},{t:`*Return.*`,go:'hub'}]},
people:{t:`*He looks at you for the first time as if you were not a sum.* "The people in the columns are kept. Their debts are kept. Their names are kept. Do you know how many places in this world will keep your name, petitioner? Not the sea. Not the Choir. The Ledger." *Click.* "It is not love. It is better. It is reliable."`,xp:20,o:[{t:`*Return.*`,go:'hub'}]},
drawers:{t:`"Records. Some are paper. Some are people. The Ledger keeps sleepers, debtors who cannot pay and witnesses who should not speak. They sleep very well. We feed them on carbon-paper and lamp-oil." *The breathing drawer sighs.* "That one snores. We are considering a fine."`,xp:15,o:[{t:`*Return.*`,go:'hub'}]},
writ:{t:`"A Writ. For the catacombs. Where the plague was, and the Queen, and the salt-dead." *Click. Click.* "Writs are not given, petitioner. They are exchanged. The Ledger has an open matter. Close it, and I will sign."

"The Matter of the Four Hundred and Thirteenth Rib. Three weeks ago a new rib of the god broke up through a tenement on Brine Row, in the South Ward, across the canal. Gods do not grow ribs. Under the rib a woman is sleeping, and speaking, and the voice that comes out of her is not hers. The Hollow Choir wants her. The Unwritten want her. The South Ward wants her to stop. I want the column to balance."`,
 on:()=>{sq('main',25);if(qs('edda')<10)sq('edda',10)},xp:30,
 o:[{t:`"Balance how?"`,go:'how'},{t:`"I'll see to it."`,go:'END'}]},
how:{t:`"Any way the Ledger can record." *He ticks options off on his beads.* "Bring her to be filed: our archive keeps sleepers indefinitely, in perfect condition. Or let the Choir drown her; voluntary drowning is a sacrament and therefore legal. Or wake her, if anyone can, and let her sign a statement." *Click.* "I do not care which. Open matters attract rumours. Rumours attract the Unwritten. The Unwritten attract printing presses."`,
 o:[{t:`"I'll see to it."`,go:'END'}]},
settled:{t:()=>fl('edda_ledger')?`"Filed." *He opens a drawer behind him. Inside, small as a doll and sleeping peacefully, a woman lies on a bed of index cards. He closes it gently.* "Excellent. The column balances. Your Writ."`:fl('edda_choir')?`"Drowned. Recorded. The Choir sang. Mira of Brine Row has lodged eleven complaints, all of which balance." *Click.* "Your Writ."`:fl('edda_woke')?`"Awake." *His beads stop.* "And she gave a statement?" *You tell him: the god is dreaming of someone. Not her. She was just near. Thrane looks at you for a long moment over the beads.* "Near what, I wonder." *Click.* "Your Writ."`:fl('edda_left')?`"You left her." *The beads stop dead.* "You were asked to close a matter, and you have left it open, and come to me for payment." *A long silence.* "Persuade me that an open matter is worth a Writ."`:`"The matter is not closed. Close it."`,
 o:[{t:`*Take the Writ.*`,if:()=>fl('edda_ledger')||fl('edda_choir')||fl('edda_woke'),go:'give'},
    {t:`"Some matters close themselves. She'll wake, or she won't. Either way your column fills in."`,if:()=>fl('edda_left'),chk:['persuade',14,'give','nogive']},
    {t:`"She is the god talking in his sleep. Nobody can file that. Not even you."`,if:()=>fl('edda_left'),chk:['lore',14,'give','nogive']},
    {t:`*Leave.*`,go:'END'}]},
give:{t:`*He writes without looking down — a Writ of Descent, the bearer at their own risk and expense — and presses his seal into it. The seal is a counting-wheel. It is warm.*

"The Ossuary gate, petitioner. Ophel will open it. What happens below is not my department." *Click.* "Come back alive. The paperwork for the other thing is tedious."`,
 on:()=>{give('writ');sf('writ_given');rep('ledger',1);sq('main',30)},xp:120,o:[{t:`*Take it.*`,go:'END'}]},
nogive:{t:`"No." *Click.* "Open matters get no Writs. There are other ways into the catacombs, I am told. I do not recommend them, and I will not know about them."`,on:()=>sf('thrane_refused'),o:[{t:`*Leave.*`,go:'END'}]},
archq:{t:`"Closed records. Corrections. Things the Ledger counted once and later decided it had not." *His beads still.* "It is not a library."`,
 o:[{t:`"I'd like to see it."`,go:'archask'},{t:`*Return.*`,go:'hub'}]},
archask:{t:`"Of course you would. Everybody would. That's why there is a door."`,
 o:[{t:`"I've served the Ledger. Let me in."`,req:{rep:{ledger:2}},go:'archyes'},
    {t:`"I was a scribe. I know how the archive works — let me prove it."`,req:{bg:'scribe'},go:'archyes'},
    {t:`"An inspection. The Ledger must be seen to audit itself."`,chk:['persuade',16,'archyes','archno']},
    {t:`*Drop it.*`,go:'hub'}]},
archyes:{t:`*He scribbles a chit and slides it across. ARCHIVE — ONE VISIT — DO NOT TOUCH THE SNORING DRAWER.* "Show it to the door."`,on:()=>sf('arch_pass'),xp:40,o:[{t:`*Take the chit.*`,go:'END'}]},
archno:{t:`"No." *Click.* "But I admire the attempt. It has been noted."`,o:[{t:`*Return.*`,go:'hub'}]},
lusk:{t:`*He doesn't open the file. He doesn't need to. The beads go still in his beard, all of them at once.*

"Lusk." *A long pause.* "He was a good clerk. Too good. Three years ago he counted the god's ribs and came up with four hundred and thirteen. There were four hundred and twelve. He insisted. He re-counted forty times. He said the god was growing one." *Thrane looks at the high window.* "The Ledger cannot have numbers that run ahead of the world. That is how panics begin. I signed the correction. I am told it was quick."

"And three weeks ago, a rib broke up through Brine Row." *Click.* "He was right. That is the worst thing a clerk can be."`,
 on:()=>{lore('ribs');sf('thrane_confessed')},xp:80,
 o:[{t:`*Hand him the file.* "Then close it properly. Put it back."`,go:'luskback'},
    {t:`"The whole city should read this."`,go:'luskthreat'},
    {t:`*Keep the file and leave.*`,go:'END'}]},
luskback:{t:`*He takes the file with both hands, as if it were heavier than paper. He does not file it. He puts it in his own desk, in the top drawer, where he will see it every morning.*

"The Ledger owes you." *He means it as a statement of accounts, and also, you think, as something else.* "Here. A Ledger technique; we teach it to bailiffs. A lien on a life. You'll find it useful in the dark."`,
 on:()=>{take('luskfile');sq('lusk',102);rep('ledger',2);learn('lien');chits(40)},xp:150,o:[{t:`*Leave.*`,go:'END'}]},
luskthreat:{t:`"Then take it to Calla Ashgrave and her printing press, and the South Ward will burn effigies of me by Sunday." *Click.* "I would, in your position. I am telling you so that you know I am not afraid. I am only tired."`,o:[{t:`*Leave with the file.*`,go:'END'}]},
forged:{t:`*Thrane does not look up.* "Petitioner. A Writ of Descent was presented at the Ossuary gate bearing my seal." *Click.* "I did not sign it. The seal was drawn in map-ink. It blinked at my clerk."`,
 on:()=>sf('thrane_forged'),
 o:[{t:`"I forged it. I needed to get below. I'm not sorry."`,go:'fconfess'},
    {t:`"I have no idea what you're talking about."`,chk:['persuade',16,'flie_w','flie_f']},
    {t:`"Your Writ would have cost me a woman's life. I chose the cheaper sin."`,if:()=>!fl('edda_done'),go:'fconfess'}]},
fconfess:{t:`*The beads click once.* "Honest. Inconvenient, but honest." *He writes something in a small black book.* "The Ledger fines you thirty chits, or the equivalent in future goodwill. It will be collected one way or the other."`,
 o:[{t:`*Pay 30 chits.*`,if:()=>S.chits>=30,do:()=>chits(-30),go:'fpaid'},{t:`"Put it on my account."`,do:()=>rep('ledger',-1),go:'fpaid'}]},
fpaid:{t:`"Noted." *Click.* "Now. What else."`,o:[{t:`*Return.*`,go:'hub'}]},
flie_w:{t:`*He looks at you for a long time. Then, with visible effort, he writes: UNRESOLVED.* "Very well. A clerical error. They happen. I hate them."`,xp:40,o:[{t:`*Return.*`,go:'hub'}]},
flie_f:{t:`"You are lying, and badly, which is an insult on top of a forgery." *Click.* "The Ledger will remember both."`,on:()=>rep('ledger',-2),o:[{t:`*Return.*`,go:'hub'}]},
way:{t:`*He is quiet for a while. Then he unlocks a drawer and takes out a plan: a long vertical shaft drawn in neat black ink, from a counting-house on the Skull-Shore straight down into the bone.*

"The Tithe Shaft. The Ledger sank it a century ago, to count the marrow. It reaches the inside of the skull. We have never sent anyone down past the last ladder. Nobody has wanted to go." *Click.* "You want to."

"The Ledger will open it for you. In exchange: the Hollow Choir keeps a secret account — the Reliquary Ledger — at their Drowning Pool on the shore. Every drowning they have 'assisted'. Every tithe they hid from us. Bring it to me, and I will audit the Choir, and the shaft is yours." *He leans forward.* "And when you reach the Heart, you will remember who held the door. The Ledger can keep a god. We have kept stranger things."`,
 o:[{t:`"Agreed. The Reliquary for the shaft."`,do:()=>{S.f.faction='ledger';sf('gate_east');sq('main',65)},go:'wayok'},
    {t:`"I'll think about it."`,go:'END'}]},
wayok:{t:`"Good." *He writes an order and seals it.* "The east gate is opened on my authority; Captain Greave will let you through. The Pool is past the Drowning Steps on the shore, north of the wreck. The Choir's acolytes guard it. They are very devout and very wet."`,xp:50,o:[{t:`*Leave.*`,go:'END'}]},
reliq:{t:`*He opens the Reliquary Ledger and reads, page after page, the beads in his beard going click, click, click, slower and slower, until they stop.*

"Children," *he says.* "They drowned children and wrote it down as joy." *He closes the book.* "The Ledger will collect on this. Every column." *He stands — you have never seen him stand — and he is very tall.*

"The Tithe Shaft is yours, {name}. Go down past the last ladder. The tallymen will not stop you. And at the Heart — " *Click.* "Count it. Let the Ledger keep it. Owned things are not stolen."`,
 on:()=>{take('reliquary');rep('ledger',2);rep('choir',-2);S.f.wayEnt='shaft';sq('main',70);learn('lien');sf('ledger_way')},xp:300,o:[{t:`*Leave.*`,go:'END'}]}
};

// ---------------- ARCHIVE DOOR & LUSK'S CABINET ----------------
DLG.archdoor = {
entry:()=>fl('arch_pass')?'pass':'start',
start:{t:`*A door of black iron, riveted with counting-beads that click softly by themselves, as if the door were keeping a tally of everyone who looks at it. A brass plate: CORRECTIONS. NO ADMITTANCE. A smaller plate under it: REALLY.*`,
 o:[{t:`*Pick the lock while the beads are busy.*`,chk:['stealth',16,'pick_w','pick_f']},
    {t:`*Recite the clerk's catechism: "Nothing is lost that is counted."*`,req:{bg:'scribe'},go:'scribe'},
    {t:`*Leave it.*`,go:'END'}]},
pass:{t:`*You hold up Thrane's chit. The beads count it, approve it, and the door swings open with a sigh of old paper.*`,on:()=>{sf('arch_open')},xp:20,o:[{t:`*Go in.*`,go:'END'}]},
scribe:{t:`*The beads stop. Then, one by one, they click in the rhythm of the old catechism — your old catechism, the one you remember learning at a desk by a window. The door opens. You are almost sure the desk was real.*`,on:()=>sf('arch_open'),xp:60,o:[{t:`*Go in.*`,go:'END'}]},
pick_w:{t:`*The lock is complicated, and also counting you, and it loses count. The door opens a crack, then all the way.*`,on:()=>{sf('arch_open');sf('arch_broken')},xp:60,o:[{t:`*Go in.*`,go:'END'}]},
pick_f:{t:`*Every bead on the door turns to look at your pick. A bell rings somewhere deep in the Hall. You decide to be elsewhere.*`,on:()=>rep('ledger',-1),o:[{t:`*Leave.*`,go:'END'}]}
};
DLG.luskcab = {
start:{t:()=>`*A filing cabinet of grey steel, label: CLERKS, CORRECTED. The drawers are cold. Inside, files, each closed with a black ribbon: Abernathy (counted the stars); Bell, P. (counted the drowned twice); Orrow, Y. — no, that one is empty, marked SELF-FORGOTTEN, which makes you stop for a moment.*

*And one file, thicker than the rest: LUSK, H. — THE MATTER OF THE 413th RIB.*${has('luskfile')||qs('lusk')>=100?' *The space where it was is empty.*':''}`,
 o:[{t:`*Take Lusk's file.*`,if:()=>!has('luskfile')&&qs('lusk')<100,go:'take'},{t:`*Close the drawer.*`,go:'END'}]},
take:{t:`*Inside: forty recounts of the god's ribs, in a tiny, devoted hand, every one ending at 413. A note: "I am sorry to be a nuisance but it is there, it is coming, I can hear it." And a single sheet with a Magistrate's seal: "Correct the clerk." Under it, in a different hand: "Corrected. Canal. 3rd inst."*

*Three years ago. The same week, you realise, that you first dreamt of this city.*`,
 on:()=>{give('luskfile');sq('lusk',20);lore('ribs')},xp:80,o:[{t:`*Take it.*`,go:'END'}]}
};

// ---------------- CLERK LUSK (ghost, tavern) ----------------
DLG.lusk = {
start:{t:`*At the end of the bar sits a clerk — sleeves gartered, ink on his cuffs — through whom you can see the bottles. In front of him is a small beer, untouched, with a perfect head of foam that has not settled in three years. He is counting the bubbles.*

"Oh — sorry. Sorry. I'm in your light. People can't usually see me. I'm Lusk. I was a clerk." *He gestures at the beer.* "I ordered it. I just — can't finish it. Something's open."`,
 on:()=>{if(qs('lusk')<10)sq('lusk',10)},
 o:[{t:`"What's open?"`,go:'open'},{t:`"How did you die?"`,go:'die'},{t:`"Enjoy your beer."`,go:'END'}]},
hub:{t:`*Lusk counts bubbles.* "Two thousand one hundred and six. Hello again."`,
 o:[{t:`"I found your file, Lusk."`,if:()=>has('luskfile')||qs('lusk')>=101,go:'file'},{t:`"How did you die?"`,go:'die'},{t:`"Goodbye."`,go:'END'}]},
open:{t:`"A matter. My matter. They closed it, but they closed it wrong." *He smooths his cuff.* "I was 'corrected' by the Ledger. I think they filed me in the archive behind the Ledger Hall — Clerks, Corrected. If someone read the file, properly, the way a file should be read — I think I could finish the beer."`,o:[{t:`"I'll find it."`,go:'END'},{t:`"How did you die?"`,go:'die'}]},
die:{t:`"I don't remember. I remember counting. I remember being right. And then I was here, and Oddny was very kind, and the beer was cold." *He frowns.* "It's always cold. Three years. That's not normal for beer."`,o:[{t:`*Return.*`,go:'hub'}]},
file:{t:()=>`*You tell him what the file says. Forty recounts. Four hundred and thirteen. The order. The canal.${fl('thrane_confessed')?' And what Thrane said: that he was right.':''}*

*Lusk sits very still. Then: "Four hundred and thirteen." He laughs, a small dry clerk's laugh. "It came up, didn't it. The rib. I heard it. It's out there."*

"I was right." *He picks up the beer.* "I was right, and they drowned me for it, and I was right." *He drinks. The head of foam that has not moved in three years goes down, and down, and the glass is empty, and so is the stool.*

*Oddny, behind the bar, looks over, sees the empty glass, and very quietly crosses herself in the Ledger's way: two short lines, balanced.*`,
 on:()=>{sq('lusk',100);hideEnt('lusk')},xp:200,o:[{t:`*Leave the glass where it is.*`,go:'END'}]}
};

// ---------------- ODDNY BRASK (tavern) ----------------
DLG.oddny = {
start:{t:`*The landlady of the Second Wind is a short square woman with a sailor's forearms and a priest's patience. Her bar is the hull of an upturned boat. Behind her, bottles of brown things and green things and one bottle of something that glows.*

"Welcome to the Second Wind. You drink, you pay, you don't start fights near the ghost. What'll it be?"`,
 o:[{t:`"What are you serving?"`,go:'SHOP:oddny'},{t:`"Heard anything interesting?"`,go:'rumour'},{t:`"The ghost?"`,go:'ghost'},{t:`"Goodbye."`,go:'END'}]},
hub:{t:`"Back again. The usual — which is to say, whatever you had last time, a bit warmer?"`,
 o:[{t:`"What are you serving?"`,go:'SHOP:oddny'},{t:`"Heard anything interesting?"`,go:'rumour'},{t:`"The ghost?"`,if:()=>qs('lusk')<100,go:'ghost'},{t:`"Goodbye."`,go:'END'}]},
ghost:{t:`"Lusk. Clerk. Comes in every night, orders a small beer, never finishes it. Been three years." *She wipes a glass.* "He's no trouble. I just wish someone would find out what's keeping him. A man ought to be able to finish a drink."`,on:()=>{if(qs('lusk')<10)sq('lusk',10)},o:[{t:`*Return.*`,go:'hub'}]},
rumour:{t:()=>{const m=qs('main');
  if(fl('act4'))return `"Everybody's choosing sides. Ledger men in here last night swearing the Choir drowns kids. Choir folk this morning swearing the Ledger's counting the god awake. And Calla's lot printing pamphlets about the both of them." *She lowers her voice.* "And that eye. Over the Brow. Don't tell me you haven't seen the eye."`;
  if(m>=45)return `"Lantern Row's quiet. The Cartographer's boy says she's coming home. Says it like a prayer." *She shrugs.* "Also, Corvin owes me nine chits and his face, apparently, is still somebody else's business."`;
  if(m>=22)return `"You want the catacombs? Everyone wants the catacombs lately. Thrane won't sign a Writ for nothing, Ophel won't open the gate without one, and Wick — the inky lad — can draw anything if you're kind to him." *She winks.* "You didn't hear that from me. You heard it from the beer."`;
  return `"New rib came up in the South Ward. Four hundred and thirteen, they say now. There's a woman asleep under it talking in a voice like the tide going out. The Choir's preaching over her, the Ledger wants her filed, and her sister won't leave her side." *She pours.* "Also, Sallow Jem's on the statue again. And Corvin lost his face. It's been a week."`},
 o:[{t:`*Return.*`,go:'hub'}]}
};

// ---------------- THE SLEEPER: EDDA, MIRA, THE RIB ----------------
DLG.rib413 = {
start:{t:()=>`*It came up through the floor of a tenement three weeks ago and kept going, through the ceiling, through the roof, and now it arches over the ruins of Brine Row like a white bridge to nowhere. It is still warm. It is still, very slowly, growing: the stones around its root are cracked fresh every morning.*${S.pc.race==='glasswight'?'\n\n*You lay a glass palm on it. Bone does not lie: this rib is three weeks old and four thousand years old at once, as though it had always been here and the city only now noticed.*':''}${S.pc.race==='hollowkin'?'\n\n*Your moth beats hard against its cage of bone. It knows this bone. It came from somewhere like this.*':''}`,
 on:()=>{lore('ribs');if(qs('edda')<10)sq('edda',10)},xp:40,o:[{t:`*Step back.*`,go:'END'}]}
};
DLG.mira = {
start:{t:()=>fl('edda_woke')?`*Mira sits beside her sister on the doorstep, holding both her hands, as if she could hold her awake.* "She's awake. She keeps saying odd things — about the sea, about you — but she's awake." *She looks at you, fierce.* "Thank you. Whatever you are, thank you."`:fl('edda_choir')?`*Mira sits where the rib meets the ground. She does not look up. Her hands are full of wet sand.* "They sang. While they took her down to the water, they sang. It was beautiful." *She says it like a curse.*`:fl('edda_ledger')?`*Mira holds a printed card: VISITING HOURS — LEDGER ARCHIVE — DRAWER 7709 — TUESDAYS.* "I can see her on Tuesdays. Through the glass. She looks peaceful." *She folds the card very small.* "She never looked peaceful in her life. She was a fishwife."`:`*A thin woman with salt-reddened hands kneels at the foot of the rib beside a sleeping figure, and has been kneeling for a long time; the knees of her skirt are worn through.*

"Don't let them take her. The Choir wants to drown her. The Ledger wants to put her in a drawer. Everybody wants her. Nobody's asked her." *She swallows.* "She's my sister. Edda. She was gutting eels when the floor came up."`,
 o:[{t:`"What does she say, in her sleep?"`,if:()=>!fl('edda_done'),go:'say'},{t:`"I'll do what I can."`,go:'END'}]},
say:{t:`"Names. Backwards. The tide. Things about a city that's asleep, and somebody walking in it who isn't really there." *She looks up at you, and frowns.* "She said it this morning, just before you came. She said: here they come. The one I'm dreaming."`,xp:30,o:[{t:`*Look at the sleeper.*`,go:'END'}]}
};
DLG.edda = {
entry:()=>fl('edda_done')?'done':'start',
done:{t:`*The sleeper breathes, and the rib above her breathes with her.*`,o:[{t:`*Step back.*`,go:'END'}]},
start:{t:`*Under the arch of the rib, on a mattress somebody has dragged in from the ruins, a woman lies asleep. Middle-aged, broad, scales of dried eel-skin still on her forearms. Her eyes move under the lids. Her lips move. The voice that comes out of her is not a voice that fits in a person: it is slow, and deep, and wet, like the tide turning over pebbles.*

*It says your name. Backwards. Patiently. The way it has been said to you every night for three years.*`,
 on:()=>{if(qs('edda')<10)sq('edda',10);lore('aum')},xp:50,
 o:[{t:`*Examine her.*`,chk:['medicine',12,'exam_w','exam_f'],retry:1},
    {t:`*Listen.*`,go:'listen'},
    {t:`*Try to wake her.*`,go:'wake'},
    {t:`*Decide what becomes of her.*`,if:()=>qs('main')>=25,go:'decide'},
    {t:`*Step back.*`,go:'END'}]},
listen:{t:`"…THE DRAFT IS WALKING… THE DRAFT HAS A NAME… DO NOT WAKE… DO NOT WAKE… SOMETHING IS LISTENING AT THE BONE…"

*Then, very softly, in a woman's ordinary South Ward voice, Edda's own:* "Mira? Mira, I'm so cold. He keeps dreaming me by mistake."`,xp:40,on:()=>sf('edda_heard'),o:[{t:`*Return.*`,go:'start'}]},
exam_w:{t:`*Her pulse is slow and enormous — once a minute, like a tide. Her body is fine. Her mind is somewhere else: you can feel it, a pull like an undertow, going down into the rib and through the rib into the god. She is not ill. She is being used as a mouth.*`,xp:40,on:()=>sf('edda_examined'),o:[{t:`*Return.*`,go:'start'}]},
exam_f:{t:`*Her skin is cold, then warm, then cold. You can't make sense of it.*`,o:[{t:`*Return.*`,go:'start'}]},
wake:{t:`*To wake her you would have to pull her up out of the god's dream, against the tide. It might work. It might hurt her. It might hurt you.*`,
 o:[{t:`*Bring her up gently, the way you'd bring up a diver.*`,chk:['medicine',15,'woke','wake_f']},
    {t:`*Pull a thread of Static through the dream and cut her loose.*`,chk:['static',14,'woke','wake_f']},
    {t:`*Hold the smelling salts under her nose.*`,if:()=>has('smellingsalts'),do:()=>take('smellingsalts'),go:'woke'},
    {t:`*Say her name to her, truly, the way no one has since the floor came up.*`,req:{cls:'witness'},go:'woke'},
    {t:`*Sing her the Ossuary lullaby — backwards, to undo it.*`,if:()=>!!S.pc.ab.lullaby,go:'woke'},
    {t:`*Not yet.*`,go:'start'}]},
wake_f:{t:`*She thrashes. The voice that is not hers roars up out of her — "DO NOT WAKE" — and the rib above you cracks with a sound like a ship's mast. Something throws you back across the room. When you get up, she is asleep again, and you are bleeding.*`,on:()=>{hurtPC(4);addEnt(10)},o:[{t:`*Try another way.*`,go:'wake'},{t:`*Step back.*`,go:'END'}]},
woke:{t:`*For a long moment nothing happens. Then Edda opens her eyes. They are her own eyes, brown, ordinary, frightened.*

"Mira?" *Mira makes a sound that is not a word and is on her in an instant.* *Over her sister's shoulder, Edda looks at you, and goes pale.*

"It's you. You're the one he's dreaming. I was just — near you, in there. Like standing next to a lamp." *Her voice shakes.* "He's so frightened. He's hiding. He made you to hide in. Did you know?"`,
 on:()=>{sf('edda_woke');sf('edda_done');sq('edda',100);if(qs('main')>=20&&qs('main')<28)sq('main',28);rep('unwritten',1);lore('draft')},xp:250,o:[{t:`"…No. I didn't."`,go:'END'},{t:`"I'm beginning to."`,go:'END'}]},
decide:{t:`*Mira watches you. Down the street, Deacon Vesk is preaching to a small wet crowd. In your pocket, Thrane's request weighs exactly as much as a Writ.*`,
 o:[{t:`*Send word to the Ledger: let her be filed, kept safe and sleeping.*`,go:'ledger'},
    {t:`*Tell Deacon Vesk the Choir may take her to the sea.*`,go:'choir'},
    {t:`*Try to wake her.*`,go:'wake'},
    {t:`*Leave her to sleep where she is, with her sister.*`,go:'left'},
    {t:`*Not yet.*`,go:'start'}]},
ledger:{t:`*The Ledger's bailiffs come within the hour, with a stretcher and a very large drawer. They are gentle. They are thorough. They give Mira a printed card with visiting hours.*

*As they carry Edda away, the god's voice in her mouth says, quite clearly: "COUNTED." And then nothing.*`,
 on:()=>{sf('edda_ledger');sf('edda_done');sf('edda_gone');sq('edda',100);if(qs('main')>=20&&qs('main')<28)sq('main',28);rep('ledger',1);rep('unwritten',-1);hideEnt('edda')},xp:150,o:[{t:`*Don't look at Mira.*`,go:'END'}]},
choir:{t:`*Vesk's face, when you tell him, is radiant. By evening the acolytes come singing, and lift Edda onto a bier of driftwood, and carry her down to the Tidewater, and walk into it with her until only the singing is left above the water.*

*Mira follows them to the edge of the sea. She does not go in. She stands there until dark.*`,
 on:()=>{sf('edda_choir');sf('edda_done');sf('edda_gone');sq('edda',100);if(qs('main')>=20&&qs('main')<28)sq('main',28);rep('choir',2);rep('unwritten',-1);hideEnt('edda')},xp:150,o:[{t:`*Walk away.*`,go:'END'}]},
left:{t:`*You sit with Mira a while, and say nothing, and then you go. The god goes on talking through Edda, slow and deep. Nobody will thank you for this, and nobody will be harmed by it today.*`,
 on:()=>{sf('edda_left');sf('edda_done');sq('edda',101);if(qs('main')>=20&&qs('main')<28)sq('main',28)},xp:80,o:[{t:`*Step back.*`,go:'END'}]}
};
QUESTS.edda.s[101]="I left Edda sleeping under the rib, with her sister beside her. The Ledger will call it an open matter.";
QUESTS.edda.s[100]="Edda's fate is decided.";

// ---------------- DEACON VESK (the Hollow Choir) ----------------
DLG.vesk = {
start:{t:()=>fl('act4')?`*In the Choir chapel, among the dripping candles, Deacon Vesk kneels before the font. He is soaked to the skin, as always; he never dries. When he turns his face to you it is lit with a terrible, gentle joy.*

"The Draft. You've learned what you are. I can see it on you, like a wet coat." *He rises.* "Sit with me. The sea is very near now."`:`*A tall man in sodden grey robes stands on an upturned crate in the South Ward, water running from his sleeves though it isn't raining. He is preaching to a handful of wet faithful. His voice is soft and absolutely certain.*

"— and the sea is over us, brothers and sisters, and the dark is kind. Why fear the water? It is only the god's sleep, and his sleep is the safest place in all the planes." *He sees you, and smiles.* "A stranger. Welcome. Are you tired? You look tired. The sea is very restful."`,
 o:[{t:`"Who are you?"`,go:'who'},
    {t:`"What do you want with Edda?"`,if:()=>!fl('edda_done'),go:'edda'},
    {t:`"Release Saint Ottilie. She wants to see the sea."`,if:()=>qs('saint')>=10&&qs('saint')<20,go:'saint'},
    {t:`"Ysmay says the Choir holds a way into the god."`,if:()=>qs('main')>=60&&fl('vesk_home')&&!S.f.faction,go:'way'},
    {t:`"I'll take the Choir's way after all."`,if:()=>qs('main')>=60&&fl('vesk_home')&&S.f.faction&&S.f.faction!=='choir'&&qs('main')<70,go:'way'},
    {t:`"I have the Great Tally."`,if:()=>S.f.faction==='choir'&&has('tally')&&qs('main')<70,go:'tally'},
    {t:`"What did the Choir do, at the Pool?"`,if:()=>fl('ledger_way'),go:'children'},
    {t:`"Goodbye."`,go:'END'}]},
who:{t:`"Vesk. Deacon of the Hollow Choir, which is the city's half of the song." *He spreads his wet hands.* "Under the sea, in the god's skull, the drowned sing him a lullaby. Up here, we sing along, and we send them new voices when the old ones tire. Voluntarily. Always voluntarily." *His smile doesn't move.* "Mostly voluntarily."`,on:()=>lore('hollowchoir'),xp:20,o:[{t:`"Mostly?"`,go:'mostly'},{t:`*Return.*`,go:'start'}]},
mostly:{t:`"Some people are too frightened to choose rest. We help them be brave." *He says it kindly. He means it kindly.* "If the god wakes, stranger, the Thing Without a Mouth sees him. Then it sees us. A few drowned singers are a small price for a city."`,o:[{t:`*Return.*`,go:'start'}]},
edda:{t:`"Edda is the god's own mouth. He speaks through her. Do you understand what that means? He is restless. He is close to waking." *His eyes shine.* "She must be returned to the sea, where she can sing him back down. The Ledger wants to put her in a drawer. The Unwritten want her to sign pamphlets. I want her to save us all."`,
 o:[{t:`"Then take her. The Choir may have her."`,if:()=>qs('main')>=25,do:()=>{},go:'eddayes'},{t:`"She has a sister who loves her."`,go:'sister'},{t:`*Return.*`,go:'start'}]},
eddayes:{t:`"Bless you." *He steps down from his crate.* "Tonight. We will sing her down tonight."`,
 on:()=>{sf('edda_choir');sf('edda_done');sf('edda_gone');sq('edda',100);if(qs('main')>=20&&qs('main')<28)sq('main',28);rep('choir',2);rep('unwritten',-1);hideEnt('edda')},xp:120,o:[{t:`*Leave.*`,go:'END'}]},
sister:{t:`"Everyone has a sister who loves them. That is why it is a sacrifice and not a disposal." *He is not being cruel. That is what makes it cruel.*`,o:[{t:`*Return.*`,go:'start'}]},
saint:{t:`"Ottilie is a miracle. A glass statue that woke during the Evening Hymn and spoke. Miracles do not go for walks." *His wet face hardens a fraction.* "She asks to see the sea because she is holy. If she goes to it she will walk into it, and we will lose her. No."`,
 o:[{t:`"She's a person. She asked."`,chk:['persuade',17,'saint_w','saint_f']},{t:`*Return.*`,go:'start'}]},
saint_w:{t:`*He is silent a long while.* "…She did ask. Every day. For three years." *He takes a small brass key from his sodden robes and gives it to you without looking at it.* "I will not watch."`,on:()=>{give('ottilie');sf('vesk_saint')},xp:100,o:[{t:`*Take it.*`,go:'END'}]},
saint_f:{t:`"No. You don't understand holiness, stranger. That's not your fault. You're very new."`,o:[{t:`*Return.*`,go:'start'}]},
way:{t:`"The Drowning Pool, on the Skull-Shore. It goes down — all the way down — into his skull. Every one of our drowned went in by it." *He takes your hands in his cold wet ones.* "Walk into the Pool, Draft, and you will come up inside the song. I'll open it for you. But first, a service."

"The Ledger has sunk a shaft into his bone and counts him. Every count is a nudge. Every number they write is a finger poking a sleeping man. Their Great Tally is kept in the counting office at the top of their shaft, guarded by tallymen. Bring it to me, and we will drown it, and he will sleep more soundly."`,
 o:[{t:`"Agreed. The Tally for the Pool."`,do:()=>{S.f.faction='choir';sf('gate_east');sq('main',65)},go:'wayok'},{t:`"I'll think about it."`,go:'END'}]},
wayok:{t:`"Bless you." *He presses something into your hand: a fish-scale on a string.* "Show this to Sister Undine at the Pool. And — the tallymen are not wicked. Only counted. Try not to kill too many of them; it upsets the arithmetic."`,xp:50,o:[{t:`*Leave.*`,go:'END'}]},
tally:{t:`*Vesk takes the Great Tally and carries it to the font and, without a word, pushes it under the water and holds it there, as if it might struggle. Bubbles rise. The ink comes off the pages in grey clouds, numbers dissolving, four hundred and thirty-one ribs coming apart into the dark.*

"There," *he breathes.* "There. Sleep." *He turns to you, dripping, radiant.* "The Pool is yours. Sister Undine will let you pass. And at the Heart, Draft — sing. Let him sleep. Let us all sleep. It is so restful."`,
 on:()=>{take('tally');rep('choir',2);rep('ledger',-2);S.f.wayEnt='pool';sq('main',70);learn('hymn');sf('choir_way')},xp:300,o:[{t:`*Leave.*`,go:'END'}]},
children:{t:`*The joy goes out of his face like a lamp going out.*

"The Pool takes the willing. And sometimes their children. Because a child alone in this city is a cruelty, and the sea is not cruel." *His voice is steady. His hands are not.* "Thrane will hang me for it. He will be right to. I would do it again." *He kneels at the font.* "Go away now, please. I am praying, and I would like to do it alone."`,xp:60,o:[{t:`*Leave him.*`,go:'END'}]}
};

// ---------------- SISTER UNDINE ----------------
DLG.undine = {
start:{t:()=>M&&M.id==='shore'?`*Sister Undine stands at the lip of the Drowning Pool, a candle in her hand that the wind somehow does not put out. Behind her, three acolytes stand waist-deep in black water, singing, eyes open and white.*

"You've come for the Pool." *She does not ask which way you've chosen. She looks at your face and seems to know.*`:`*A young sister of the Choir in grey, her hair cropped short, sweeping drips of candle-wax from the chapel flagstones. She is the only dry person in the building.*

"Peace on you. The Deacon is out preaching." *She glances at the glass statue chained by the altar, and away.* "Can I help?"`,
 o:[{t:`"Why is the saint chained?"`,if:()=>qs('saint')<20&&(!M||M.id!=='shore'),go:'saint'},
    {t:`"The Deacon sent me. I'm to go down."`,if:()=>M&&M.id==='shore'&&S.f.faction==='choir'&&qs('main')>=70,go:'pass'},
    {t:`"I need the Reliquary Ledger, Sister."`,if:()=>M&&M.id==='shore'&&S.f.faction==='ledger'&&!has('reliquary')&&!fl('unlock_reliqchest'),go:'reliq'},
    {t:`"Why are you still with the Choir?"`,go:'why'},
    {t:`"Goodbye."`,go:'END'}]},
saint:{t:`"Because she asked to see the sea." *Undine's broom stops.* "She woke up three years ago during the Evening Hymn and said: I would like to see the sea. She's said it every day since. The Deacon says a miracle doesn't go for walks." *Quietly:* "I unlock her chains at night and let her stand by the window. You can see a little of the water from there. It's not enough."`,
 on:()=>{if(qs('saint')<10)sq('saint',10);lore('ottilie')},xp:20,
 o:[{t:`"Then let me take her to the sea."`,go:'take'},{t:`*Return.*`,go:'start'}]},
take:{t:`*She looks at you a long time. Then she takes a slip of paper from her sleeve, and a pen, and writes, in a careful imitation of the Deacon's hand: Release one glass saint, slightly cracked, into the custody of the bearer.*

"God forgive me." *She thinks about it.* "No — god sleep through it." *She presses the chit into your hand.* "Take her by the east gate. Go slowly. She's very slow. And — the sculptor, Benedek, in the market. He made her. Tell him. He'll want to know."`,
 on:()=>{give('ottilie');sf('undine_saint')},xp:80,o:[{t:`*Take it.*`,go:'END'}]},
why:{t:`"Because the song is real. Because they're down there singing, and somebody up here has to listen." *She smiles crookedly.* "And because if all the kind ones leave the Choir, only Vesk will be left. Somebody has to sweep the wax."`,xp:20,o:[{t:`*Return.*`,go:'start'}]},
pass:{t:`*She lifts her candle, and the acolytes in the water stop singing — all at once — and step aside, leaving a clear black path into the middle of the Pool.*

"Breathe out before you go under," *she says.* "It's easier if you don't fight it. It's only water. It's only the god."`,on:()=>sf('pool_open'),xp:40,o:[{t:`*Thank her.*`,go:'END'}]},
reliq:{t:`*Her candle trembles.* "For Thrane. So that he can read it." *She knows what's in it. You can see that she knows.* "If you take it, he'll hang the Deacon. And half the elders. And some of them deserve it." *She closes her eyes.* "There were children, {name}. In the book. I wrote some of them down myself."`,
 o:[{t:`"Then let it be read. Let them answer for it."`,chk:['persuade',14,'reliq_w','reliq_f']},
    {t:`"I'll take it, Sister, whether you help me or not."`,go:'reliq_f'},
    {t:`*Leave her.*`,go:'END'}]},
reliq_w:{t:`*She opens her eyes. She takes a key from her belt and walks to the reliquary chest herself, and unlocks it, and steps back.*

"Take it. Quickly, before I'm brave enough to stop you." *To the acolytes:* "Sing. Just sing."`,on:()=>{sf('unlock_reliqchest');sf('undine_reliq')},xp:120,o:[{t:`*Go to the chest.*`,go:'END'}]},
reliq_f:{t:`*She steps back, and raises her candle, and says one word to the acolytes in the water. The singing stops. They turn toward you, all at once, white-eyed.*

"I'm sorry," *says Undine.* "I can't."`,o:[{t:`*Fight.*`,go:'FIGHT:choir'}]}
};

// ---------------- CALLA ASHGRAVE (the Unwritten) ----------------
DLG.calla = {
start:{t:`*The printshop on Brine Row smells of hot lead and cheap coffee. The press is running; its iron arm rises and falls like a heart. At the type-case stands a woman with ink to her elbows and a cigarette behind each ear, setting letters backwards faster than you could read them forwards.*

"Calla Ashgrave. Unwritten. If you're from the Ledger, there's nothing here; if you're from the Choir, there's less. If you're from neither — " *She looks you over.* "Then what are you?"`,
 o:[{t:`"Who are the Unwritten?"`,go:'who'},
    {t:`"What do you want with Edda?"`,if:()=>!fl('edda_done'),go:'edda'},
    {t:`"I have the file on Clerk Lusk. The Ledger drowned him."`,if:()=>has('luskfile'),go:'lusk'},
    {t:`"Ysmay says the Unwritten hold a way into the god."`,if:()=>qs('main')>=60&&!S.f.faction,go:'way'},
    {t:`"I'll take your way after all."`,if:()=>qs('main')>=60&&S.f.faction&&S.f.faction!=='unwritten'&&qs('main')<70,go:'way'},
    {t:`"The rift is stable."`,if:()=>S.f.faction==='unwritten'&&fl('rift_fixed')&&qs('main')<70,go:'rift'},
    {t:`"Edda's awake."`,if:()=>fl('edda_woke')&&!fl('calla_edda'),go:'eddawoke'},
    {t:`"Goodbye."`,go:'END'}]},
who:{t:`"People who don't agree to be written down." *She slides a pamphlet across: WHO COUNTS THE COUNTERS? on one side, THE SEA IS NOT KIND, IT IS WET on the other.* "The Ledger owns the facts. The Choir owns the dark. We own a printing press and a bad attitude." *The press thumps.* "Saltmarrow is a story being told by a sleeping god, stranger. We intend to heckle."`,on:()=>lore('unwritten'),xp:20,o:[{t:`*Return.*`,go:'start'}]},
edda:{t:`"Edda gutted eels for thirty years and never said a word anyone wrote down. Now a god talks through her, and suddenly everyone wants her." *Calla snorts.* "Wake her. Let her say what she saw, in her own voice. I'll print every word. A witness is worth ten prophets."`,o:[{t:`*Return.*`,go:'start'}]},
eddawoke:{t:`*Calla is already pulling on her coat.* "Awake? Talking? Gods below." *She grabs a notebook.* "Thank you. You don't know what you've done — a witness, an actual witness, a woman from the Narrows saying the god dreams. The Choir can't drown that. The Ledger can't file that."`,on:()=>{sf('calla_edda');rep('unwritten',1)},xp:60,o:[{t:`*Return.*`,go:'start'}]},
lusk:{t:`*She reads it standing up, cigarette forgotten. When she's done she lays it on the press, very flat, as if it might bruise.*

"Forty recounts. And they put him in the canal." *Her voice is quiet.* "Give it to me. By Sunday every wall in the Rib Quarter will have Lusk's count on it. Four hundred and thirteen. The number they drowned a man to hide."`,
 o:[{t:`*Give her the file.*`,go:'luskgive'},{t:`"Not yet."`,go:'start'}]},
luskgive:{t:`*The press stops. Calla sets the first line herself: HE COUNTED RIGHT. Then she turns, wipes her hand on her apron, and offers it to you.*

"You're one of us now, whether you like it or not. Here — a little trick the Unwritten learn early. Rubbing things out." *She shows you, with an inky thumb on a printed page, how a word can be made to have never been there.*`,
 on:()=>{take('luskfile');sq('lusk',101);rep('unwritten',2);rep('ledger',-1);learn('unwrite')},xp:150,o:[{t:`*Leave her printing.*`,go:'END'}]},
way:{t:`"So it's true. The god's been dreaming, and you're what he dreamt." *She sits on the press bench, heavily.* "Then you'll get to choose. A Draft at the Heart. The Ledger will want you to sign him over. The Choir will want you to sing him back down. And the Unwritten — "

*She grins.* "We want you to give it away. The dream. To everyone. Let every fishwife and clerk and drunk in Saltmarrow dream a bit of god. Too many dreamers for anything to find."

"We have a way in. A rift in the Static on the Skull-Shore, held open by our courier, Vane. But it's fraying. Things come out of it — the Unravelled, people with bits rubbed out. Go to Vane. Stabilise the rift. Then it's yours."`,
 o:[{t:`"Agreed. I'll go to Vane."`,do:()=>{S.f.faction='unwritten';sf('gate_east');sq('main',65)},go:'wayok'},{t:`"I'll think about it."`,go:'END'}]},
wayok:{t:`"Good. Greave's been told to let our people through the east gate, mostly because we printed some things about Greave." *She hands you a stick of chalk.* "Static chalk. Vane will know what to do with it. Or you will."`,on:()=>give('chalk'),xp:50,o:[{t:`*Leave.*`,go:'END'}]},
rift:{t:`*Calla reads the courier's note you bring — three words in Vane's spiky hand: HOLDING. COME QUICK. — and laughs out loud.*

"Then go. Go into the god, Draft, and when you get to the Heart — " *She grips your shoulders, inky hands leaving prints.* "Don't let anyone write the ending for you. Not them. Not us. Not even him."`,
 on:()=>{rep('unwritten',2);S.f.wayEnt='rift';sq('main',70);learn('unwrite');sf('unwritten_way')},xp:300,o:[{t:`*Leave.*`,go:'END'}]}
};

// ---------------- SAINT OTTILIE & BENEDEK ----------------
DLG.ottilie = {
start:{t:`*Beside the altar of the Choir chapel stands a statue of a drowned woman, made entirely of glass — sea-glass, green and grey and cloudy, fused together into the shape of a person with her hands open. Chains of black iron are wrapped around her ankles. As you approach, her head turns, with a sound like ice settling.*

"Is it raining?" *Her voice is the sound of a wet finger on the rim of a glass.* "I would like to see the sea."`,
 on:()=>{if(qs('saint')<10)sq('saint',10);lore('ottilie')},
 o:[{t:`"Who are you?"`,go:'who'},
    {t:`*Show her the release chit, and unlock the chains.*`,if:()=>has('ottilie'),go:'free'},
    {t:`*Break the chains with Benedek's chisel.*`,if:()=>fl('benedek_chisel')&&!has('ottilie'),go:'freeb'},
    {t:`"You should stay. The Choir needs you."`,go:'stay'},
    {t:`"I'll find a way."`,go:'END'}]},
who:{t:`"I don't know. Benedek made me. I was asleep in the glass for nine years and then I wasn't." *Her glass fingers flex.* "I woke up three years ago, during the Evening Hymn. There was a — feeling. Like someone new had come into the world and the world had shifted along the bench to make room." *She looks at you.* "You feel like that. Like the new person on the bench."`,xp:40,o:[{t:`*Return.*`,go:'start'}]},
free:{t:`*The chains fall with a sound like a bell. Ottilie looks down at her own feet. Then she takes a step, slowly, carefully, a sound like a glass being set down on a table.*

"Oh," *she says.* "Oh, I'd forgotten walking." *She takes another step.* "I'll go by the east gate. Don't wait for me; I'm very slow. I'll be at the sea when you get there."`,
 on:()=>{take('ottilie');sq('saint',20);rep('choir',-1);hideEnt('ottilie')},xp:150,o:[{t:`*Watch her go.*`,go:'END'}]},
freeb:{t:`*Benedek's chisel bites the iron like it was waiting to. The chains fall. Ottilie takes one step — a sound like a glass being set down on a table — and then another.*

"Benedek's chisel. He always said he'd come for me." *She touches the chisel-mark on her ankle where he once signed her.* "I'll go by the east gate. Don't wait. I'm very slow."`,
 on:()=>{sq('saint',20);rep('choir',-2);hideEnt('ottilie');sf('ottilie_stolen')},xp:150,o:[{t:`*Watch her go.*`,go:'END'}]},
stay:{t:`*She is quiet for a while.* "Yes. Everyone says that." *Her head turns back to the window.* "I'll stay, then. I'm good at standing still."`,
 on:()=>{sq('saint',101);rep('choir',1)},xp:20,o:[{t:`*Leave her by the window.*`,go:'END'}]}
};
DLG.benedek = {
start:{t:`*A huge man with a beard full of stone-dust sits on an upturned block in the market, carving a fish out of a lump of salt with a very small knife. Around him, a dozen half-finished saints, all with the same face. His hands are enormous and very gentle.*

"Benedek Varr. Sculptor, of a sort. Mostly I make things the Choir doesn't want any more."`,
 o:[{t:`"Did you make Saint Ottilie?"`,go:'ott'},{t:`"Why do all your saints have the same face?"`,go:'face'},{t:`"Goodbye."`,go:'END'}]},
hub:{t:()=>qs('saint')>=20&&qs('saint')<101?`*Benedek is carving a wave. He looks up, and his eyes are wet.* "She's walking. They told me. She's walking."`:`*Benedek carves.* "Back again."`,
 o:[{t:`"Did you make Saint Ottilie?"`,go:'ott'},{t:`"Ottilie stood in the sea."`,if:()=>qs('saint')===100&&!fl('ben_told'),go:'told'},{t:`"Goodbye."`,go:'END'}]},
face:{t:`"My wife's. Oddly fond of it." *He blows dust off a stone cheek.* "She drowned the year of the Grey Plague. Walked into the Tidewater, singing, with the Choir. The Ledger recorded it as voluntary." *He resumes carving.* "I've been making her ever since. One of them was good enough to wake up."`,xp:30,o:[{t:`"Ottilie."`,go:'ott'}]},
ott:{t:`"Ottilie." *The knife stops.* "I made her out of sea-glass I picked off the shore where Ilse went in. Nine years of picking. The Choir bought her, put her by the altar, and called her a saint. And three years ago she woke up and asked to see the sea." *He looks at you.* "And they chained her. So she wouldn't."`,
 on:()=>{if(qs('saint')<10)sq('saint',10);lore('ottilie')},xp:30,
 o:[{t:`"I'll free her."`,go:'chisel'},{t:`"Maybe she's better off where she is."`,go:'better'}]},
chisel:{t:`*He doesn't say anything for a moment. Then he takes from his belt a long chisel, black with use, and holds it out handle-first.*

"Iron's cheap. The Choir buys cheap. One good knock at the link by her left heel." *His voice cracks.* "Don't let her see me. If she sees me she'll stay to be polite. She was always polite. Ilse, I mean." *A pause.* "Ottilie, I mean."`,
 on:()=>sf('benedek_chisel'),xp:40,o:[{t:`*Take the chisel.*`,go:'END'}]},
better:{t:`"Maybe." *He goes back to his fish.* "Everybody's better off where they are. That's why nobody goes anywhere in this city."`,o:[{t:`*Leave.*`,go:'END'}]},
told:{t:`*You tell him. How she stood with the water to her waist, then her shoulders, and the light went through her. How she said thank you.*

*Benedek puts down the knife. He puts his face in his huge hands, and his shoulders shake, and the stone-dust comes off his beard in a little cloud. When he looks up he is smiling.*

"Here." *He gives you the salt fish he was carving. It is perfect.* "It's not worth anything. It's the best thing I ever made. That's the same, in my experience."`,on:()=>{sf('ben_told');give('saltfish')},xp:120,o:[{t:`*Take it.*`,go:'END'}]}
};
ITEMS.saltfish={n:"Benedek's Salt Fish",slot:'trinket',m:{wis:1,will:2},v:0,d:"A fish carved from a lump of salt by a man who loved a drowned woman. +1 Wisdom, +2 Will."};

// ---------------- CAPTAIN GREAVE & THE EAST GATE ----------------
DLG.greave = {
start:{t:()=>fl('gate_east')||fl('act4')?`*Captain Greave, of the East Gate Watch, salutes you with the bored precision of a man who has been ordered to.* "Gate's open to you. Orders. Mind the crabs on the shore. They're bigger than the orders."`:`*A soldier in a salt-crusted breastplate, all jaw and moustache, leans on a halberd in front of the East Gate. Behind the gate, a road runs out along the shore toward a great pale cliff shaped like a frowning brow.*

"Captain Greave, East Gate Watch. Gate's shut. Shore's shut. Last month the shore took three of my men and gave one back with no reflection." *He chews his moustache.* "Nobody goes east without orders."`,
 o:[{t:`"What's out there?"`,go:'what'},
    {t:`"I'm on Ledger business."`,if:()=>!fl('gate_east')&&(S.rep.ledger||0)>=2,go:'ok'},
    {t:`"I sailed with the Long Salt. I know what a shore can do. Let me by."`,req:{bg:'sailor'},if:()=>!fl('gate_east'),go:'ok'},
    {t:`"I fought in the pits. You won't stop me, and you don't really want to."`,req:{bg:'pit'},if:()=>!fl('gate_east'),go:'ok'},
    {t:`"Your men need a drink more than you need a rule." *(25 chits)*`,if:()=>!fl('gate_east')&&S.chits>=25,do:()=>chits(-25),go:'ok'},
    {t:`"I'll take responsibility. Open it."`,if:()=>!fl('gate_east'),chk:['persuade',15,'ok','no']},
    {t:`"Open the gate, Captain, or I'll open it with you."`,if:()=>!fl('gate_east'),chk:['intimidate',15,'ok','no']},
    {t:`"Goodbye."`,go:'END'}]},
what:{t:`"The Skull-Shore. The god's face, more or less — that cliff's his brow; the beach is his cheek. There's a wreck, the Patient Mary, full of ghosts with no names. There's the Ledger's counting-house over the Tithe Shaft. There's the Choir's Drowning Pool. And lately there's a crack in the air that the Unwritten think is theirs." *He spits.* "And crabs. Bone-crabs. The size of a cart."`,xp:20,o:[{t:`*Return.*`,go:'start'}]},
ok:{t:`*Greave looks at you a long time, then shrugs with his whole moustache.* "Your funeral. I'll have it written down that you went of your own accord." *He hauls the gate open.*`,on:()=>sf('gate_east'),xp:40,o:[{t:`*Thank him.*`,go:'END'}]},
no:{t:`"No." *He doesn't even shift his weight.* "Orders. Come back with some."`,o:[{t:`*Leave.*`,go:'END'}]}
};
DLG.eastgate = {
entry:()=>fl('gate_east')||fl('act4')?'open':'shut',
shut:{t:`*A heavy timber gate bound with iron, barred from this side. Captain Greave of the Watch stands beside it with a halberd and an expression that says he's been told about you.*`,o:[{t:`*Talk to Captain Greave.*`,go:'END'},{t:`*Step back.*`,go:'END'}]},
open:{t:`*The East Gate stands open. The road beyond runs out along the shore under a sky the colour of an old bruise, toward the great frowning Brow of the god.*`,on:()=>{if(!fl('gate_east'))sf('gate_east')},o:[{t:`*Go out to the Skull-Shore.*`,go:'TRAVEL'},{t:`*Not yet.*`,go:'END'}]}
};

// ---------------- NOTES ----------------
DLG.note_brine = {
start:{t:`*A notice, nailed to a doorpost, curling in the salt air:*

**BY ORDER OF THE LEDGER.** *Persons exhibiting signs of the Brine (salt in the tears, stiffness of the hands, the hearing of singing) are to register at the Ledger Hall within three days. Registration is free. Treatment is not.*

*Underneath, in chalk, in a different hand: THE CHOIR SAYS IT'S A BLESSING. THE LEDGER SAYS IT'S A FEE. TOBIN KESH SAYS IT HURTS.*`,on:()=>lore('brine'),xp:15,o:[{t:`*Step back.*`,go:'END'}]}
};
DLG.note_choir = {
start:{t:`*A tract of the Hollow Choir, water-stained, pinned under a stone:*

*"WHY FEAR THE WATER? The sea is the god's sleep, and his sleep is the safest place in all the planes. Every voice in the Choir below keeps the Dark Without a Mouth from finding us. Are you tired? Come and rest. — Deacon Vesk, the Chapel, Wednesdays."*

*Someone has drawn a little boat on it, with a figure rowing firmly away.*`,on:()=>lore('hollowchoir'),xp:15,o:[{t:`*Step back.*`,go:'END'}]}
};

// ===== DIALOGUE =====
// node: {t, o:[options], on(), n, p}   option: {t, go, if(), req{}, chk:[skill,dc,win,fail], do(), xp}
// go: node id | 'END' | 'FIGHT' | 'SHOP' | 'ENDING:x'
const DLG = {};

// ---------------- WARDEN HASK ----------------
DLG.hask = {
start:{t:`*A broad woman in a coat of riveted ledger-pages blocks half the dock. Her face is a column of figures nobody has bothered to total. She looks at you the way a scale looks at a fish.*

"New arrival. Name, purpose, and whatever you're carrying that the Ledger would like to know about."`,
 o:[{t:`"I'm {name}. I came because of a letter."`,go:'letter'},
    {t:`"Who are you?"`,go:'who'},
    {t:`"What is this place?"`,go:'place'},
    {t:`"The Ledger knows me. Count me and let me pass."`,req:{creed:'ledger'},go:'ledger'},
    {t:`"Step aside, or be stepped through."`,chk:['intimidate',13,'intim_w','intim_f']},
    {t:`*Walk past her.*`,go:'END'}]},
hub:{t:`*Hask glances up from her invisible arithmetic.* "Still un-dead, I see. The Ledger appreciates consistency."`,
 o:[{t:`"Tell me about the Ledger-King."`,go:'oss'},
    {t:`"What is this place?"`,go:'place'},
    {t:`"Anything I should know?"`,go:'advice'},
    {t:`"Goodbye."`,go:'END'}]},
letter:{t:`"A letter." *She does not ask to see it. She makes a mark in the air with one finger, and somewhere, you feel, a column grows one entry longer.*

"Everybody comes because of a letter. Ossuary's north-west, past the market. Don't drink from the well, don't trust anything with more teeth than you, and if a lamp talks to you, keep walking."`,
 on:()=>{if(qs('main')<1)sq('main',1)},
 o:[{t:`"A lamp talks?"`,go:'lamp'},{t:`"Who are you?"`,go:'who'},{t:`"Thank you."`,go:'END'}]},
lamp:{t:`"The Lamplighters on Lantern Row keep a poet in one of them. Something about his poems keeping people awake. The Ledger records it as a public-order lamp. It is not my department." *She says 'department' the way priests say 'heaven'.*`,
 o:[{t:`"Who are you?"`,go:'who'},{t:`"Goodbye."`,go:'END'}]},
who:{t:`"Warden Hask. I count who comes into the Rib Quarter and who leaves. The difference is the Ossuary's business." *A pause, which may be a joke.* "The Ledger-King owns the tolls, the courts and the graves. Everything in Saltmarrow is owed to someone. Most of it to us."`,
 o:[{t:`"Tell me about the Ledger-King."`,go:'oss'},{t:`"What is this place?"`,go:'place'},{t:`"Goodbye."`,go:'END'}]},
oss:{t:`"Oss. God of debts and counting. He never speaks, never moves, never forgets a sum." *She touches a page on her coat; it is warm.* "When the Drowned One fell, the Ledger-King was the first god to send priests. Not to mourn. To make an inventory."`,
 on:()=>lore('ledger'),
 o:[{t:`"An inventory of a god?"`,go:'inv'},{t:`"Goodbye."`,go:'END'}]},
inv:{t:`"Four hundred and twelve ribs, on last count. The count goes up. Nobody discusses that." *She looks up at the vast pale arches above the rooftops.* "Gods do not have four hundred and twelve ribs, {name}. Gods do not have ribs at all, unless they're dreaming they do."`,
 xp:20,o:[{t:`*Look up at the ribs a long time.*`,go:'END'}]},
place:{t:`"Saltmarrow. A city in the ribcage of Aum the Drowned, who fell out of the Sky-Sea four thousand years ago and has been lying in the shallows ever since, being lived in." *She nods at the bone arches.* "Rib Quarter's under seven and eight. Market's in the middle, Ossuary north-west, Lantern Row east. The water is Tidewater. Things come out of it sometimes. Some of them pay toll."`,
 on:()=>{lore('saltmarrow');lore('aum')},
 o:[{t:`"Things come out of the water?"`,go:'water'},{t:`"Goodbye."`,go:'END'}]},
water:{t:`"The drowned. The Saltborn. We count them twice: once going in, once coming out." {saltborn?*She looks at your chalk-white hands.* "You know what I mean."|"They're mostly polite."}`,
 o:[{t:`"Goodbye."`,go:'END'}]},
advice:{t:`"The Brine's in the south houses. People going to salt. Mother Kesh is selling her pots to buy cures that don't work. There's a smile-merchant in the alley by the water. Don't sell him anything. Don't buy anything either. Don't make eye contact. Don't smile." *She does not smile.*`,
 o:[{t:`"Goodbye."`,go:'END'}]},
ledger:{t:`*She looks at you properly for the first time. Her finger traces a line in the air, finds you, stops.*

"Hm. You're in the book. Odd entry. You're listed as arriving today and departing tomorrow. No cause given." *She frowns at the empty air as if it has made an error.* "Pass, believer. Mind the balance."`,
 xp:30,on:()=>{sf('hask_saw');if(qs('main')<1)sq('main',1)},o:[{t:`"Departing tomorrow?"`,go:'dep'},{t:`"Thank you."`,go:'END'}]},
dep:{t:`"The book says what the book says. Ask at the Ossuary; they handle departures." *She has already turned to the next arrival. There is no next arrival.*`,o:[{t:`*Leave.*`,go:'END'}]},
intim_w:{t:`*Hask considers your posture, your weapon, the set of your jaw. She makes a small mark in the air. It looks like a deduction.*

"Noted." *She steps aside exactly one pace.* "The Ossuary is north-west. You'll be needing it."`,xp:20,on:()=>{if(qs('main')<1)sq('main',1)},o:[{t:`*Pass.*`,go:'END'}]},
intim_f:{t:`*Hask does not move. Hask has, possibly, never moved. Behind her eyes a sum is completed, and you get the sense you have been added to the wrong side of it.*

"Threatening a warden. One chit fine." *A coin you did not know you had is no longer in your pocket.* "Ossuary's north-west."`,
 on:()=>{chits(-1);if(qs('main')<1)sq('main',1)},o:[{t:`*Walk on, a little smaller.*`,go:'END'}]}
};

// ---------------- THE GRAVE ----------------
DLG.grave = {
entry:()=>fl('grave_read')?'again':'start',
start:{t:`*The stone is new. Its edges still have the chisel's bite. The yard around it is full of older stones furred with salt; this one is clean, and dark with dew, and someone has left a single moth-eaten flower at its foot.*

*It reads:*

**{NAME}**
**DIED TOMORROW**
*"The draft is done."*

*Your name. Spelt correctly, which almost no one manages.*`,
 on:()=>{sf('grave_read');if(qs('main')<10)sq('main',10)},xp:50,
 o:[{t:`*Touch the letters.*`,go:'touch'},
    {t:`*Look at the flower.*`,go:'flower'},
    {t:`*Read the grain of the stone.*`,req:{race:'glasswight'},go:'glass'},
    {t:`*Read the hidden writing.*`,req:{race:'hollowkin'},go:'hollow'},
    {t:`*Step back.*`,go:'END'}]},
touch:{t:`*The letters are cold, and then, under your fingertip, briefly warm, as if something on the other side of the stone had pressed its hand to the same place.*

*You have the sudden certain feeling that you have done this before. You have not. You have dreamt it.*`,
 o:[{t:`*Look at the flower.*`,go:'flower'},{t:`*Step back.*`,go:'END'}]},
flower:{t:`*A grave-lily, grey as ash. Tied around its stem with thread is a tiny paper tag. In a precise, slanted hand:*

*"I am sorry. I mapped it before I understood. Y."*`,
 on:()=>sf('tag'),o:[{t:`*Touch the letters.*`,go:'touch'},{t:`*Step back.*`,go:'END'}]},
glass:{t:`*The stone is young (cut this month) but the grain shows strain, as though the stone was cut tomorrow and has been travelling backwards to be here. Stone does not lie. It also does not understand what it is telling you.*`,xp:30,
 o:[{t:`*Step back.*`,go:'END'}]},
hollow:{t:`*Your moth stirs in its cage of rib. Under the carved letters, in ink only the Hollowkin can see, someone has written very small:*

*"Drafted 3 yrs ago. Dream-copy of a person who never existed. To be erased at the waking. Map ref: Absences, plate XL."*

*Your moth goes very still.*`,xp:60,on:()=>sf('hollow_ink'),o:[{t:`*Step back.*`,go:'END'}]},
again:{t:`*{NAME}. DIED TOMORROW. The dew has not dried. You suspect it never will.*`,o:[{t:`*Step back.*`,go:'END'}]}
};

// ---------------- OPHEL ----------------
DLG.ophel = {
start:{t:`*A stooped man in a gravedigger's apron, clay under every nail, his lips sewn shut with neat black thread. At his belt hangs a glass jar, and in the jar a large grey moth beats its wings. When the moth beats, you hear a voice, dry, patient, a little amused, and Ophel's eyes move as if he is the one speaking.*

"Welcome to the Ossuary of the Ribs. We keep the dead and the names of the dead. You look like the second kind of visitor: the kind who comes to read a stone and finds something unexpected on it."`,
 o:[{t:`"There's a grave here with my name on it."`,if:()=>fl('grave_read'),go:'mine'},
    {t:`"Why are your lips sewn shut?"`,go:'lips'},
    {t:`"Who's speaking? You, or the moth?"`,go:'moth'},
    {t:`*Let your moth speak to his.*`,req:{race:'hollowkin'},go:'moths'},
    {t:`"Tell me about the Ossuary."`,go:'ossuary'},
    {t:`"Goodbye."`,go:'END'}]},
hub:{t:`*The moth taps the glass.* "Back among the stones? Good. The stones like company."`,
 o:[{t:`"There's a grave here with my name on it."`,if:()=>fl('grave_read')&&qs('main')<15,go:'mine'},
    {t:`"I need to get into the catacombs."`,if:()=>qs('main')>=20&&!fl('gate_open'),go:'gate'},
    {t:`*Show him the Writ of Descent.*`,if:()=>has('writ')&&!fl('gate_open'),go:'writ'},
    {t:`*Show him the forged Writ.*`,if:()=>has('forgedwrit')&&!fl('gate_open'),go:'forged'},
    {t:`*Lift the key from his apron while the moth is talking.*`,if:()=>qs('main')>=22&&!fl('gate_open'),chk:['stealth',14,'steal_w','steal_f']},
    {t:`"I was ordained to the Ossuary. Open the gate for a priest of your own house."`,req:{cls:'priest'},if:()=>qs('main')>=22&&!fl('gate_open'),go:'priest'},
    {t:`"What happened to Edda, on Brine Row?"`,if:()=>fl('edda_gone')||fl('edda_woke'),go:'edda'},
    {t:`"About the Cartographer..."`,if:()=>qs('main')>=15,go:'cart'},
    {t:`"Tell me about the Ossuary."`,go:'ossuary'},
    {t:`"Do you know anything of the Brine?"`,if:()=>qs('kesh')>=10&&qs('kesh')<100,go:'brine'},
    {t:`"Goodbye."`,go:'END'}]},
lips:{t:`"A vow. The Ossuary priests sew shut their mouths so that they may never speak ill of the dead. Or well of them. Or at all." *The moth flutters.* "Leonie, here, does the talking. She was my wife. She is now a moth. These things happen in Saltmarrow more than you would think."`,
 o:[{t:`"Your wife is a moth?"`,go:'leonie'},{t:`*Say nothing.*`,go:'hub'}]},
leonie:{t:`"The moths come to the dying. Some of the dying go with them." *A gentle buzzing against glass, almost a laugh.* "She was always better at conversation. I always was better at listening. We have simply made it official."`,xp:25,
 o:[{t:`"That's beautiful."`,go:'beaut'},{t:`"That's horrifying."`,go:'horr'}]},
beaut:{t:`"Yes," *says the moth,* "it is." *Ophel's eyes are wet. He does not wipe them.*`,o:[{t:`*Return to the matter at hand.*`,go:'hub'}]},
horr:{t:`"Also yes," *says the moth, cheerfully.* "Most beautiful things in this city are."`,o:[{t:`*Return to the matter at hand.*`,go:'hub'}]},
moth:{t:`"Does it matter? A voice is a voice. Most people in Saltmarrow speak with someone else's voice: their mother's, their god's, their creditor's." *Ophel blinks slowly.* "At least ours is honest about it."`,o:[{t:`*Return to the matter at hand.*`,go:'hub'}]},
moths:{t:`*Your moth stirs in its cage of rib and beats its wings in a pattern you have never felt before. Leonie answers, a long rippling flutter, and Ophel's eyebrows rise.*

"Oh," *says the moth in the jar, very softly.* "Oh, little one. You don't know, do you? Yours says it was sent to watch you. It says it was told you would need watching at the end."`,
 xp:40,o:[{t:`"Sent by whom?"`,go:'moths2'}]},
moths2:{t:`"It does not have a word for who. It has only the feeling of very deep water." *A pause.* "We moths all come from somewhere down there. Did you think we chose to love lamps?"`,
 on:()=>lore('moths'),o:[{t:`*Return to the matter at hand.*`,go:'hub'}]},
ossuary:{t:`"The Ossuary is the Ledger-King's house of the dead. Every death in the Rib Quarter is recorded: name, debts, cause, the colour of the last thing they looked at. Below us are the catacombs, and below the catacombs, the records nobody wants to read." *The moth lowers its voice.* "Lately something has been eating the records."`,
 o:[{t:`"Eating them?"`,go:'eat'},{t:`*Return to the matter at hand.*`,go:'hub'}]},
eat:{t:`"Inkworms. And something larger. Father Cauldwell, our last priest, though he has been dead some years, says the names are vanishing from the Register, and that when a name vanishes, the dead person is truly gone. Forgotten. Sent to the Hush." *Ophel looks at the stones.* "We are losing them twice."`,
 o:[{t:`*Return to the matter at hand.*`,go:'hub'}]},
mine:{t:`*Ophel's hands, holding a trowel, stop. The moth folds its wings.*

"Ah. Yes. Yours. I wondered when you would come." *A long silence.* "It was ordered last month. Paid in full, in advance, in good silver. The order was very specific: the epitaph, the date. I told the buyer, you cannot put tomorrow on a stone, it is not done. She said: it will be correct by the time anyone reads it."`,
 o:[{t:`"Who ordered it?"`,go:'who'},{t:`"Am I going to die tomorrow?"`,go:'die'}]},
die:{t:`"Everybody dies tomorrow, eventually. Most people simply have a less punctual stonemason." *The moth flutters, sorry.* "Forgive me. It is a gravekeeper's joke and gravekeepers have only the one. I don't know. Ask the one who paid."`,o:[{t:`"Who paid?"`,go:'who'}]},
who:{t:`"Ysmay Orrow. The Cartographer of Absences, on Lantern Row, east of the market. She maps things that aren't there." *Leonie's wings tremble.* "She cried when she paid. In my line of work you learn the different kinds of crying. That was the kind for someone you haven't met yet."`,
 on:()=>{if(qs('main')<15)sq('main',15);lore('cartographer')},xp:60,
 o:[{t:`"I'll find her."`,go:'END'},{t:`"How much did she pay?"`,go:'pay'}]},
pay:{t:`"Forty silver and a map of my wife's grave the way it would have been if she had not become a moth. I keep it in my apron. It is the most beautiful empty plot of ground I have ever seen."`,xp:15,o:[{t:`"I'll find her."`,go:'END'}]},
cart:{t:`"If Ysmay is not in her shop, she is somewhere she has mapped. That is how her kind travel." *The moth considers.* "Her apprentice, the ink-eyed boy, will know." *Ophel frowns.* "Odd. I have known Ysmay thirty years, and this morning I could not have told you which door on Lantern Row is hers. I had to look it up in the burial accounts."`,o:[{t:`*Return.*`,go:'hub'}]},
gate:{t:`*The moth taps the glass twice, a sound like a clerk's stamp.* "The Hush. Of course she went there."

"But the gate is shut by edict, {name}. Since the ink-plague the Ledger has sealed the catacombs. Nobody descends without a Writ of Descent, sealed by a Magistrate. Thrane sits in the Ledger Hall, north of the market. He signs Writs for people who are useful to him." *A dry flutter.* "Be useful to him. Or be clever. I am only a gravekeeper; I cannot see everything that happens behind my back."`,
 on:()=>{if(qs('main')<22)sq('main',22)},xp:20,o:[{t:`"I'll go and see the Magistrate."`,go:'END'},{t:`"Behind your back?"`,go:'back'}]},
back:{t:`*Ophel's eyes, very deliberately, look at the sky. The moth says nothing at all. His apron hangs open. The black key hangs in it.*`,o:[{t:`*Leave it, for now.*`,go:'END'},{t:`*Lift the key while he studies the sky.*`,chk:['stealth',12,'steal_w','steal_f']}]},
writ:{t:`*Ophel reads the Writ, breaks a thread of his sewn mouth to press the Magistrate's seal against his lips (the Ossuary's way of saying yes) and unhooks the black key.*

"Then go down. Legally, even." *The moth sounds almost proud.*`,on:()=>{sf('gate_open');sq('main',30)},o:[{t:`*Continue.*`,go:'key'}]},
forged:{t:`*He holds the forged Writ up to the light. The seal sweats a single bead of map-ink, which runs down the paper like a tear. Ophel looks at it. The moth looks at it.*

"This," *says Leonie,* "is the finest forgery I have ever seen, and I was married to a man who forged his own death certificate to get out of a dinner party." *A pause.* "Wick drew it, didn't he. He's getting good."

*Ophel folds the Writ, very carefully, into his apron. He unhooks the key.* "We did not see each other today."`,on:()=>{sf('gate_open');sf('forged_used');take('forgedwrit');sq('main',30)},xp:40,o:[{t:`*Continue.*`,go:'key'}]},
priest:{t:`*Ophel's eyebrows climb. He studies your hands, your stance, the way you looked at the graves when you came in. Then he bows, deeply, and the moth hums a few bars of an Ossuary hymn.*

"Then the edict does not bind you. The Ledger owns the dead; it does not own their priests." *He unhooks the key.*`,on:()=>{sf('gate_open');sq('main',30)},xp:60,o:[{t:`*Continue.*`,go:'key'}]},
steal_w:{t:`*Your fingers go in and come out. The key is in your sleeve. Ophel goes on looking at the sky for a long, long moment.*

"Well," *says the moth to nobody in particular,* "I seem to have lost my key. How careless. I expect someone will find it near the catacomb gate."`,on:()=>{give('gatekey');sf('gate_open');sf('stole_key');sq('main',30)},xp:60,o:[{t:`*Walk away whistling.*`,go:'END'}]},
steal_f:{t:`*Your fingers close on the key just as Ophel turns. He looks at your hand. He looks at you. The moth sighs.*

"Not like that," *says Leonie.* "Not in front of the dead. They talk." *Ophel buttons his apron.*`,on:()=>sf('ophel_caught'),o:[{t:`*Leave, embarrassed.*`,go:'END'}]},
edda:{t:()=>fl('edda_ledger')?`"Filed," *says the moth, with distaste.* "In a drawer in the Ledger archive, sleeping, alive, catalogued. They will keep her very well. That is the problem with the Ledger. It keeps everything very well."`:fl('edda_choir')?`"Given to the sea." *The moth's wings droop.* "The Choir sang while they lowered her. Mira screamed for an hour. Then she stopped, which was worse. The Ledger recorded it as a voluntary drowning."`:fl('edda_woke')?`"Awake. Walking the Narrows with her sister, very slowly, and telling everyone she meets that the god said their name in his sleep." *A soft laugh.* "The Choir is furious. I think it is the best thing that has happened in the South Ward in years."`:`"Still sleeping, under that rib, talking in a voice that isn't hers. Everybody argues over her. Nobody asks her." *The moth sighs.* "Nobody can."`,o:[{t:`*Return to the matter at hand.*`,go:'hub'}]},
key:{t:`*Ophel holds out the black iron key. The moth speaks very quietly.*

"The catacombs are not safe. Rats with teeth like ours, and the salt-dead, and the worms. If you find Father Cauldwell, tell him we still light his lamp. And {name}, the Well asks a price. Decide before you reach it what you can afford to forget."`,
 on:()=>{sf('gate_open')},xp:30,o:[{t:`*Go.*`,go:'END'}]},
brine:{t:`"The Brine is the god coming through. People who live too long inside a dead thing begin to become it. Salt in the joints, then the blood, then the thoughts." *The moth beats twice.* "The old cure is Living Marrow: bone still alive with the god. There is some below, in the catacombs, or there was. The Ink-Queen nests near the oldest bones."`,
 o:[{t:`*Return.*`,go:'hub'}]}
};

// ---------------- WICK ----------------
DLG.wick = {
start:{t:`*A boy of perhaps fourteen sits on the Cartographer's step, trimming a lamp wick with a pair of nail scissors. His eyes are entirely black: not pupils, ink, glossy and wet, and grey tears of it have dried on his cheeks.*

"Shop's closed. Mistress is away. If you want a map, you'll have to want it later. Not much later. Or a lot later, I don't know, she didn't say, she never says. Sorry. I talk when I'm nervous. I'm not nervous."`,
 o:[{t:`"Where is she?"`,go:'where'},{t:`"What happened to your eyes?"`,go:'eyes'},{t:`"Goodbye."`,go:'END'}]},
hub:{t:`*Wick blinks his ink-black eyes.* "You again. Good. I mean, fine. Fine is good. I'd offer you tea but we haven't got any, we've got ink, you don't want ink."`,
 o:[{t:`"Where is your mistress?"`,if:()=>qs('main')<20,go:'where'},
    {t:`"Can I have the Map of Absences?"`,if:()=>qs('main')>=20&&!has('absmap')&&!fl('wick_nomap'),go:'map'},
    {t:`"Hesper is free."`,if:()=>fl('hesper')&&!fl('wick_hes'),go:'hes'},
    {t:`"Could you draw me a Writ of Descent?"`,if:()=>qs('main')>=22&&!fl('gate_open')&&!has('forgedwrit')&&!has('writ'),go:'forge'},
    {t:`"Tell me about Ysmay."`,if:()=>qs('main')>=20,go:'ysmay'},
    {t:`"I found her, Wick. She's alive."`,if:()=>qs('main')>=55&&!fl('wick_told'),go:'told'},
    {t:`"What happened to your eyes?"`,go:'eyes'},
    {t:`"Goodbye."`,go:'END'}]},
forge:{t:`*Wick goes still. Then he grins, and ink runs from the corner of one eye like a wink.*

"A Writ. With the Magistrate's seal. I've seen a hundred." *He pulls a stub of nib from his pocket and wets it on his own tear.* "Map-ink draws what isn't there. A Writ that isn't there is the easiest thing in the world. It'll fool Ophel, probably. It won't fool the Ledger, if they ever look. They always look eventually."`,
 o:[{t:`"Do it."`,if:()=>fl('wick_hes'),go:'forge2'},{t:`"Do it. Here, for your trouble." *(15 chits)*`,if:()=>!fl('wick_hes')&&S.chits>=15,do:()=>chits(-15),go:'forge2'},{t:`"Not like that. I'll do it properly."`,go:'END'}]},
forge2:{t:`*He draws for nine minutes without lifting the nib, tongue between his teeth. The seal comes last: a perfect counting-wheel, slightly damp. When he blows on it, it blinks.*

"Don't let it get wet. Or looked at too hard. Or read aloud." *He hands it over.* "Mistress would kill me. Then she'd frame it."`,on:()=>give('forgedwrit'),xp:40,o:[{t:`*Take it.*`,go:'END'}]},
ysmay:{t:`"She's sixty-one. She takes her tea with salt. She draws with her eyes shut because she says eyes get in the way." *He scrubs at his inky cheek.* "She found me in the Narrows when I was six, drawing in the mud. She said: you draw what's missing. So do I. Come and be missing with me."

*He frowns at the door.* "It's strange. The neighbours keep knocking to ask who lives here. Every day a few more of them. And her name's fading off the brass plate. I polish it and it comes back fainter." *He bites his lip.* "I think she's wiped out the way to her. I think it's starting to take the rest."`,xp:15,o:[{t:`*Leave him to his wick.*`,go:'END'}]},
told:{t:`*Wick drops the scissors. For a moment his face does nothing at all. Then it does everything at once.*

"I KNEW it. I knew she..." *He wipes his eyes with both fists; the ink smears to his ears.* "Here. She'd want you to have this. It's the trick she taught me first." *He presses a scrap of paper into your hand: a spell, written in a child's careful letters.*`,on:()=>{sf('wick_told');give('scroll_inkblot')},xp:60,o:[{t:`*Ruffle his hair.*`,go:'END'}]},
eyes:{t:`"Map-ink. Mistress draws the absences with it and I clean the nibs. You get it in you after a while. I can see where things aren't now." *He points at an empty patch of wall.* "There's a door there that nobody built. It's very nice. Green."`,xp:15,
 o:[{t:`"Where is she?"`,go:'where'},{t:`"Goodbye."`,go:'END'}]},
where:{t:`*He looks at you, and his ink eyes move as if reading something written on your face.*

"Oh. It's you. She said you'd come." *He swallows.* "She went into the Hush. That's where forgotten things go. She said she had to find where you came from before tomorrow. She went down through the Well of Forgetting, in the catacombs under the Ossuary. Ophel keeps the gate. Only... the Ledger sealed it, after the plague."`,
 on:()=>{if(qs('main')<20)sq('main',20);lore('hush')},xp:80,
 o:[{t:`"She said I'd come?"`,go:'said'},{t:`"Did she leave anything for me?"`,go:'left'}]},
said:{t:`"She said you'd come confused and polite and that I wasn't to be frightened of you, because you're not frightening, you're only new." *He trims the wick, badly.* "She was crying. She cries over maps sometimes. Never over people."`,
 o:[{t:`"Did she leave anything for me?"`,go:'left'}]},
left:{t:`"There's the Map of Absences. Plate forty. I'm not supposed to give it to anyone." *He holds the scissors very tight.* "There's a moth in the lamp up the row: Hesper. He was the only one who talked to me when she was away. If someone let him out, I'd owe them."`,
 on:()=>{if(qs('hesper')<10)sq('hesper',10)},
 o:[{t:`"Give me the map, Wick. She meant it for me."`,chk:['persuade',13,'map_w','map_f']},
    {t:`*Show him the hidden ink on your grave.*`,if:()=>fl('hollow_ink'),go:'map_w'},
    {t:`"I'll see about the moth."`,go:'END'}]},
map:{t:`"Did you let Hesper out?"`,o:[{t:`"Yes."`,if:()=>fl('hesper'),go:'hes'},{t:`"Give me the map, Wick."`,chk:['persuade',14,'map_w','map_f']},{t:`"Not yet."`,go:'END'}]},
map_w:{t:`*Wick looks at you a long time, then goes inside and comes back with a folded sheet of grey vellum. On it: streets that don't exist, a tower that was never built, a small figure walking, and beside it, in a hand that looks exactly like your own, your name.*

"She said if you came, it was yours anyway. It's a map of you."`,
 on:()=>{give('absmap');sf('wick_nomap')},xp:100,o:[{t:`*Take it.*`,go:'END'}]},
map_f:{t:`"No. She said not to give it to just anyone, and I don't know yet if you're anyone." *He hugs his knees.* "Let Hesper out. Then I'll know."`,o:[{t:`*Leave.*`,go:'END'}]},
hes:{t:`*Hesper drifts down and lands on Wick's nose. The boy goes cross-eyed and laughs, and ink runs down his cheeks, and for a moment he looks exactly fourteen.*

"Thank you. Here..." *He shoves a folded sheet of grey vellum at you.* "The Map of Absences. Mistress meant it for you anyway. It's a map of you."`,
 on:()=>{sf('wick_hes');if(!has('absmap'))give('absmap');sf('wick_nomap')},xp:120,o:[{t:`*Take it.*`,go:'END'}]}
};

// ---------------- HESPER (lamp) ----------------
DLG.hesper_lamp = {
entry:()=>fl('hesper')?'empty':'start',
empty:{t:`*The lamp burns quietly. Nobody is inside it any more. It seems, if anything, relieved.*`,o:[{t:`*Leave.*`,go:'END'}]},
start:{t:`*The lamp gutters, flares, and speaks in the voice of a man who has been declaiming for a long time to an audience of no one.*

"At LAST. A listener! Stranger, friend, patron! I am Hesper Vaunt, poet laureate of the gutter, author of 'Odes to the Unfinished' and 'Seventeen Sonnets on a Single Wet Afternoon'. I died of a rhyme. I came back as a moth. The Lamplighters' Guild put me in here because my verses were, quote, keeping the street awake. Let me out and I will follow you to the end of the world and narrate it."`,
 on:()=>{if(qs('hesper')<10)sq('hesper',10)},
 o:[{t:`"Died of a rhyme?"`,go:'rhyme'},
    {t:`*Pick the lamp's tiny lock.*`,chk:['stealth',12,'free','lockfail']},
    {t:`*Wrench the lamp open.*`,req:{str:14},go:'free'},
    {t:`*Coax the flame to open the glass from inside.*`,req:{race:'cinderling'},go:'free'},
    {t:`*Unravel the glass with a thread of Static.*`,req:{cls:'weaver'},go:'freest'},
    {t:`"Recite something first."`,go:'poem'},
    {t:`"Maybe later."`,go:'END'}]},
hub:{t:`"Back! Have you come to free me or to stand there like a lamp-post's lesser cousin?"`,o:[]},
rhyme:{t:`"I was looking for a rhyme for 'orange' in the year of the Grey Plague. I found one. It is not a word that the human throat was meant to make." *The moth bumps the glass.* "I do not recommend it."`,
 o:[{t:`*Pick the lamp's tiny lock.*`,chk:['stealth',12,'free','lockfail']},
    {t:`*Wrench the lamp open.*`,req:{str:14},go:'free'},
    {t:`*Unravel the glass with a thread of Static.*`,req:{cls:'weaver'},go:'freest'},
    {t:`"Maybe later."`,go:'END'}]},
poem:{t:`"Ahem."

*"Under the ribs of a god we dwell,*
*counting the coins of a drowned man's knell;*
*the lamps are lit and the debts are due,*
*and the god is dreaming, and the dream is you."*

"...I don't know why I wrote that last line. It came to me this morning. It feels addressed."`,xp:30,
 o:[{t:`*Pick the lamp's tiny lock.*`,chk:['stealth',12,'free','lockfail']},
    {t:`*Wrench the lamp open.*`,req:{str:14},go:'free'},
    {t:`*Unravel the glass with a thread of Static.*`,req:{cls:'weaver'},go:'freest'},
    {t:`"Maybe later."`,go:'END'}]},
lockfail:{t:`*The lock is smaller than a fingernail and smarter than a lawyer. Your pick slips.*

"Close! Very close! Try again. Or find something heavier. I'm not fussy."`,
 o:[{t:`*Try again.*`,chk:['stealth',12,'free','lockfail2']},{t:`"Later."`,go:'END'}]},
lockfail2:{t:`*The pick snaps.* "Ah," *says Hesper.* "Well. The Guild does lock things very well. That's their whole personality. Wick, the ink-eyed boy down the row, might know the trick."`,
 on:()=>sf('hes_wick_hint'),o:[{t:`*Ask Wick... later.*`,go:'END'},{t:`*Smash it with your elbow.*`,go:'smash'}]},
smash:{t:`*The glass cracks. You cut yourself, not badly, and a soft grey moth the size of your palm spills out into the night air like a dropped glove.*`,on:()=>hurtPC(2),go2:'free',o:[{t:`*Continue.*`,go:'free'}]},
freest:{t:`*You pull a thread of Static through your fingers and touch the glass. For an instant the glass remembers being sand. It pours away. Something hums inside your teeth.*`,on:()=>{addEnt(10)},o:[{t:`*Continue.*`,go:'free'}]},
free:{t:`*A large grey moth unfolds itself, flexes wings patterned like old manuscript, and circles your head three times, shedding a faint, warm light.*

"Freedom! Air! The aesthetic possibility of weather!" *He settles on your shoulder.* "I am in your debt, which in this city is practically a marriage. I shall come with you, light your way, and offer commentary. You will grow to depend on the commentary."`,
 on:()=>{sf('hesper');sq('hesper',100);toast('Hesper joins you.');if(M)M.lights=M.lights.filter(L=>!L.e||L.e.id!=='hesperlamp')},xp:120,o:[{t:`"Welcome aboard, Hesper."`,go:'END'},{t:`"Do I get a choice?"`,go:'choice'}]},
choice:{t:`"Of course! You may choose to enjoy it, or to endure it." *He beams, as much as a moth can.*`,o:[{t:`*Sigh, and walk on.*`,go:'END'}]}
};

// Hesper as companion (tap on him / via menu)
DLG.hesper = {
start:{t:()=>`*Hesper settles on your knuckle, wings slowly opening and closing.*

"${hesperLine()}"`,
 o:[{t:`"What do you make of all this, Hesper?"`,go:'think'},{t:`"Tell me about yourself."`,go:'self'},{t:`"Carry on."`,go:'END'}]},
think:{t:()=>`"${hesperThink()}"`,o:[{t:`"Thank you, Hesper."`,go:'END'}]},
self:{t:`"I was born above a candle-maker's in the Seventh Rib. My mother sold wax, my father sold opinions. I inherited the opinions. I wrote eleven volumes of poetry, nine of which are about rain and two of which are about a woman called Ottoline who did not, in the end, care for rain." *He sighs.* "And then the rhyme. And then the wings. Moths have no lungs, you know. I recite purely on spite."`,xp:10,o:[{t:`"Carry on."`,go:'END'}]}
};

// ---------------- KESH & TOBIN ----------------
DLG.kesh = {
start:{t:`*A large woman with arms like hawsers stands behind a table of chipped pots and copper pans, haggling with nobody. Her eyes are red-rimmed. When she sees you she straightens, as if someone might be watching who could help.*

"Pots! Pans! A good kettle, never boiled a god! Everything must go." *Lower:* "Everything must go."`,
 o:[{t:`"Why must everything go?"`,go:'why'},{t:`"Just looking."`,go:'END'}]},
hub:{t:()=>qs('kesh')>=100?`*Kesh grabs your hand in both of hers and does not say anything, which, her neighbours will tell you, is the most remarkable thing that has ever happened on this street.*`:`"Any news? Anything?"`,
 o:[{t:`"I have Living Marrow for Tobin."`,if:()=>has('marrow')&&qs('kesh')<100,go:'cure'},
    {t:`"Tell me again about Tobin."`,if:()=>qs('kesh')<100,go:'why'},
    {t:`"Goodbye."`,go:'END'}]},
why:{t:`"My boy. Tobin. He has the Brine." *She grips the table edge.* "First it was salt in his tears. Now it's in his fingers. He can't bend them. The physicians say Living Marrow, from the god's own bones, still warm, but the Ossuary won't sell and the smugglers want more than a pot-seller has. So: everything must go."`,
 on:()=>{if(qs('kesh')<10)sq('kesh',10)},xp:20,
 o:[{t:`"I'll find you some Living Marrow."`,go:'promise'},
    {t:`"Let me look at him."`,go:'look'},
    {t:`"That's not my problem."`,go:'cold'}]},
promise:{t:`*She looks at you like a woman who has been promised things before.* "Then you're a fool, and bless you. He's in the house to the south-west, past the ash-lot. Don't let him see you frightened."`,o:[{t:`*Leave.*`,go:'END'}]},
look:{t:`"South-west. The house with the blue door, that was blue." *She sniffs.* "Be kind to him. He's fourteen and he's turning into a pillar."`,o:[{t:`*Leave.*`,go:'END'}]},
cold:{t:`"No," *she says.* "No, of course not. Nothing ever is." *She turns back to her pots.*`,o:[{t:`*Leave.*`,go:'END'}]},
cure:{t:`*You hold out the sliver of bone. Under its skin, a slow light pulses like a sleeping heart. Kesh stares at it. Her hands are shaking too badly to take it.*

"Give it... give it to him yourself. I can't. If I drop it..."`,
 o:[{t:`*Go to Tobin.*`,go:'END'},{t:`"Actually, I could sell this for a fortune."`,go:'greed'}]},
greed:{t:`*Her face does something terrible and quiet.* "Yes," *she says.* "You could."

*She waits. She does not beg. Somehow that is worse.*`,
 o:[{t:`*Go to Tobin.*`,go:'END'},{t:`*Walk away with the marrow.*`,do:()=>sf('kesh_betray'),go:'END'}]}
};
DLG.tobin = {
start:{t:()=>qs('kesh')>=100?`*Tobin is sitting by the window, flexing pink fingers over and over, as though they were a new instrument he is learning.* "It itches," *he says, delighted.* "Everything itches. It's brilliant."`:qs('kesh')==101?`*Tobin stands chalk-white by the window, very still, smiling slightly.* "It doesn't hurt now. I can hear the sea in my joints. Tell Mum I'm all right. Tell her twice; she won't believe it once."`:`*A boy sits rigid on a bed. His hands lie on the blanket like two lumps of grey quartz; salt crusts the corners of his eyes. When he speaks, his voice crackles.*

"Are you a physician? You don't look like a physician. You look like someone who walked in from a dream." *He tries to smile.* "Mum's selling the pans, isn't she."`,
 o:[{t:`*Give him the Living Marrow.*`,if:()=>has('marrow')&&qs('kesh')<100,go:'give'},
    {t:`*Examine his hands.*`,if:()=>qs('kesh')<100,chk:['medicine',12,'med_w','med_f']},
    {t:`"I know what it's like. The salt. The water."`,req:{race:'saltborn'},if:()=>qs('kesh')<100,go:'salt'},
    {t:`"Be brave, Tobin."`,go:'END'}]},
med_w:{t:`*The salt has reached the second knuckle. The blood is slowing, crystallizing, but the heart is strong, and the boy's mind is entirely his own. You pack the joints with warm cloth and show him how to keep them moving.*

"That's... that's better. Thank you." *It will buy him weeks, not months.*`,xp:60,on:()=>sf('tobin_med'),o:[{t:`"I'll find a cure."`,go:'END'}]},
med_f:{t:`*You press the joint; it creaks like a pier. Tobin flinches. You don't know enough to help, and he knows that you don't.*`,o:[{t:`"I'm sorry."`,go:'END'}]},
salt:{t:`*You sit on the end of the bed and tell him. About the cold. About the bottom of the Tidewater, where the light is the colour of milk. About the singing down there. About walking out three days later and never being warm again, and about everything you can still do. You don't lie. He listens with his whole stiff body.*

"So it's not... ending. It's just... going on differently." *He looks at his quartz hands.* "Can I choose? If the cure doesn't come?"`,xp:80,
 o:[{t:`"You can choose. I'll find the cure anyway."`,go:'END'},
    {t:`"Then choose the salt. Don't be afraid."`,go:'choose'}]},
choose:{t:`*He nods slowly. Something in his face settles, like sediment.*

"Tell Mum I'm all right. She won't believe it once. Tell her twice."`,on:()=>{sq('kesh',101);sf('tobin_salt')},xp:150,o:[{t:`*Leave him by the window.*`,go:'END'}]},
give:{t:`*You press the sliver of Living Marrow into his palm. It sinks into the salt like a coal into snow. For a moment nothing. Then he gasps, and his fingers flush pink from the inside, knuckle by knuckle, and the salt in his eyes runs down his face as ordinary tears.*

"Mum!" *he yells, louder than a boy with a sick throat should.* "MUM!"`,
 on:()=>{take('marrow');sq('kesh',100);chits(30)},xp:250,o:[{t:`*Slip out before Kesh arrives.*`,go:'END'}]}
};

// ---------------- CORVIN & TEETHE ----------------
DLG.corvin = {
start:{t:()=>qs('face')>=100&&qs('face')<101?`*Corvin's face is back: a narrow, clever, slightly weak face, the kind that loses at cards with great charm. He keeps touching it.* "I'd forgotten my nose. I'd honestly forgotten I had one. It's a good nose, isn't it? Tell me it's a good nose."`:`*A man in a gambler's waistcoat sits at a dice-table. Where his face should be there is only smooth, blank skin, like the inside of an eggshell. Somehow, he is still smoking a pipe.*

"Don't stare. I can feel staring. It's like wind on a bruise."`,
 o:[{t:`"What happened to your face?"`,if:()=>qs('face')<100,go:'what'},
    {t:`"Here. Your face." *Hand him the Ledger of Faces.*`,if:()=>has('facebook')&&qs('face')<100,go:'return'},
    {t:`"It is a good nose."`,if:()=>qs('face')==100,go:'nose'},
    {t:`"Goodbye."`,go:'END'}]},
what:{t:`"Lost it. Dice with Mr. Teethe, the smile-merchant, down the alley by the water. I bet my face on a pair of crowned skulls. He rolled two drowned men." *The pipe glows.* "He keeps them in a book, the faces. Pressed. I've seen mine in there. I looked happy. I've never looked happy."`,
 on:()=>{if(qs('face')<10)sq('face',10);lore('teethe')},xp:20,
 o:[{t:`"I'll get it back."`,go:'help'},{t:`"How do you smoke without a mouth?"`,go:'pipe'},{t:`"Gambling your face was stupid."`,go:'stupid'}]},
pipe:{t:`"Practice." *A long pause.* "And spite. Mostly spite."`,o:[{t:`"I'll get it back."`,go:'help'},{t:`*Leave.*`,go:'END'}]},
stupid:{t:`"Yes. The skulls were crowned, though. You'd have bet too." *He says it with total conviction.*`,o:[{t:`"I'll get it back."`,go:'help'},{t:`*Leave.*`,go:'END'}]},
help:{t:`"Would you? Gods. He won't fight fair. He won't fight at all, he'll bargain. Everything's a bargain with him. Don't give him anything you'll miss." *The blank face turns toward the alley.* "If you get it back, I'll give you everything I've won since. Which is nothing. But I'll give you it warmly."`,o:[{t:`*Leave.*`,go:'END'}]},
return:{t:`*You open the book to the page with Corvin's face, pressed flat, faintly smiling, and hold it up. The face peels off the paper like a transfer and flies to him with a sound like a kiss. He staggers. He has a face. It's crying.*

"Oh," *he says, with his mouth.* "Oh, I'd forgotten my mouth."`,
 on:()=>{sq('face',100);give('coin_c')},xp:250,o:[{t:`*Leave him to his face.*`,go:'END'}]},
nose:{t:`*He beams. It is, unmistakably, a happy face.*`,o:[{t:`*Leave.*`,go:'END'}]}
};
DLG.teethe = {
start:{t:`*The alley ends in a little stall hung with masks. Behind it sits a gentleman in a mustard waistcoat whose face is almost entirely smile: a crescent of white teeth from ear to ear, so many teeth, more than there should be, with a small polite pair of eyes perched on top like an afterthought.*

"Customer! Welcome, welcome. Mr. Teethe, purveyor of small bargains. I buy, I sell, I never haggle. What have you got that you'd rather not?"`,
 o:[{t:`"I want Corvin's face."`,if:()=>qs('face')>=10&&qs('face')<100,go:'face'},
    {t:`"What do you buy?"`,go:'buy'},
    {t:`"What are you?"`,go:'what'},
    {t:`"Nothing. Goodbye."`,go:'END'}]},
hub:{t:`"Back again! Everyone comes back. That's the beauty of small bargains: nobody ever thinks they're big enough to stay away from."`,
 o:[{t:`"I want Corvin's face."`,if:()=>qs('face')>=10&&qs('face')<100&&!has('facebook'),go:'face'},
    {t:`"What do you buy?"`,go:'buy'},{t:`"Sell me a trick, devil."`,if:()=>!S.pc.ab.bargain,go:'trick'},{t:`"Goodbye."`,go:'END'}]},
trick:{t:`"A trick! A customer after my own heart, which I sold in 1140." *He leans in.* "A Small Bargain. Trade a little blood for a little will, any time you like. Honest terms. Twenty chits, and I throw in the habit."`,
 o:[{t:`*Pay 20 chits.*`,if:()=>S.chits>=20,do:()=>{chits(-20);learn('bargain')},go:'trick2'},{t:`"No."`,go:'END'}]},
trick2:{t:`"Pleasure. You'll find you use it more than you'd like. Everyone does."`,o:[{t:`*Leave.*`,go:'END'}]},
what:{t:`"A devil, technically. A small one. Not one of your big infernal concerns with lakes of fire and middle management. I'm a corner-shop devil." *The smile widens. It shouldn't be able to.* "My contracts are always honest. That's the trick, you see. Nobody reads an honest contract."`,
 on:()=>lore('teethe'),o:[{t:`"What do you buy?"`,go:'buy'},{t:`*Leave.*`,go:'END'}]},
buy:{t:`"Smiles. First kisses. The smell of your grandmother's kitchen. The memory of the best day you ever had. Very popular, very resellable. Faces, of course." *He flips open a fat leather book. Inside, pressed like flowers, are faces.* "I sell them on to people who need them more. A widow who has forgotten her husband's laugh. A god who has forgotten its own name. It's a public service, practically."`,
 o:[{t:`"I want Corvin's face."`,if:()=>qs('face')>=10&&qs('face')<100,go:'face'},{t:`*Leave.*`,go:'END'}]},
face:{t:`"Corvin! Lovely face. Weak chin, strong pathos. Won it fair." *He taps the book.* "It is for sale, of course. Everything is. The price is: your smile. Not your ability to smile, that's a different department. Just the smile itself. You'll never quite look happy again. You might be happy. It just won't show."`,
 o:[{t:`"Fine. Take my smile."`,go:'paysmile'},
    {t:`"Let's play for it. A riddle game."`,go:'riddle'},
    {t:`"Give me the book or I will take your teeth one by one."`,chk:['intimidate',16,'intim_w','intim_f']},
    {t:`"I'll take the face for myself. What do you want for it?"`,go:'self'},
    {t:`"Your contracts are honest. So show me the contract Corvin signed."`,req:{sk:{lore:4}},go:'contract'},
    {t:`*Attack him.*`,go:'FIGHT'},
    {t:`"Never mind."`,go:'END'}]},
paysmile:{t:`*He reaches across the stall with two fingers, quite gently, and takes your smile off your face like a man taking a crumb from a child's cheek. It doesn't hurt. Your face feels slightly lighter. You catch your reflection in a mask: serious, composed, a little sad. You will look like this forever.*

"Pleasure," *says Mr. Teethe, and hands you the Ledger of Faces.* "Do bring it back when he's done. It's my good book."`,
 on:()=>{give('facebook');sf('nosmile');PC().base.cha=Math.max(3,PC().base.cha-1)},xp:150,o:[{t:`*Leave without smiling.*`,go:'END'}]},
riddle:{t:`"Oh, I love a game!" *He claps. Every tooth gleams.* "One riddle. Answer and the book's yours. Fail and I keep your shadow for a week. It's a very good shadow. I've been eyeing it."

"*I am always owed and never paid. I am carved for those who have not died. I am the only thing in this city written in the future tense.* What am I?"`,
 o:[{t:`"A gravestone."`,go:'riddle_w'},{t:`"A debt."`,go:'riddle_f'},{t:`"Tomorrow."`,go:'riddle_f'},
    {t:`"My gravestone."`,if:()=>fl('grave_read'),go:'riddle_ww'}]},
riddle_w:{t:`*The smile falters by exactly one tooth.* "...Correct. Tch." *He slides the book across.* "Honest contracts. Always honest."`,on:()=>give('facebook'),xp:200,o:[{t:`*Take the book.*`,go:'END'}]},
riddle_ww:{t:`*Mr. Teethe goes very still. For the first time his eyes are larger than his smile.*

"...Specifically, yes. How did you... no. Don't tell me. I don't buy that kind of knowledge, it doesn't resell." *He pushes the book across quickly, as though it were hot.* "Take it. Take it and go and be somebody else's customer."`,on:()=>give('facebook'),xp:300,o:[{t:`*Take the book.*`,go:'END'}]},
riddle_f:{t:`"Wrong!" *He reaches down and peels up your shadow like a rug. You feel cold in a way you've never felt.* "A week. I'll take good care of it." *He folds it into a drawer.*

*(Your shadow is gone. You feel thin. -1 Constitution until rest.)*`,on:()=>{sf('noshadow');PC().tmp.con=-1},o:[{t:`*Try something else.*`,go:'face2'},{t:`*Leave.*`,go:'END'}]},
face2:{t:`"Still here? The face is still for sale."`,
 o:[{t:`"Fine. Take my smile."`,go:'paysmile'},
    {t:`"Give me the book or I will take your teeth one by one."`,chk:['intimidate',16,'intim_w','intim_f']},
    {t:`*Attack him.*`,go:'FIGHT'},{t:`*Leave.*`,go:'END'}]},
intim_w:{t:`*Something in your voice reaches the polite little eyes. The smile retreats, tooth by tooth, until it is merely enormous.*

"There's no need to be... big about it." *He shoves the book at you.* "Take it. Small bargains, small devil. I don't do violence. It's bad for the stock."`,on:()=>give('facebook'),xp:200,o:[{t:`*Take the book.*`,go:'END'}]},
intim_f:{t:`*He laughs: a sound like a drawer full of cutlery falling downstairs.* "Oh, that's adorable. Do it again." *He does not give you the book.*`,o:[{t:`*Try something else.*`,go:'face2'}]},
contract:{t:`*He hesitates, and then, because he must, he produces it. A slip of skin-thin paper. You read it carefully. It is honest. It is also, by its own wording, void: Corvin bet 'my face', and the dice were thrown in the dark between two lamps, where, by Ledger law, no face can be seen, and so no face can be wagered.*

"...Nobody," *says Mr. Teethe softly,* "has ever read the contract."`,xp:300,on:()=>give('facebook'),o:[{t:`*Take the book, and the contract.*`,go:'END'}]},
self:{t:`"For yourself! Oh, now you're shopping." *He peels Corvin's face from the page; it hangs from his fingers like a silk handkerchief.* "Wear it over your own. Charming. Disarming. Weak chin, but the eyes... the eyes are excellent. Ten chits, because I like you, and because Corvin will never know. Well. He'll know. He just won't be able to frown about it."`,
 o:[{t:`*Pay 10 chits.*`,if:()=>S.chits>=10,go:'selfbuy'},{t:`"No. That's monstrous."`,go:'face2'}]},
selfbuy:{t:`*You put on Corvin's face. It fits. It fits horribly well. It smiles at things you would not smile at.*`,on:()=>{chits(-10);give('face');sq('face',101);sf('wore_face')},xp:50,o:[{t:`*Leave.*`,go:'END'}]}
};
ITEMS.coin_c = Object.assign({},ITEMS.coin,{n:"Corvin's Lucky Coin",d:"Both sides show the back of a woman walking away. Corvin says it never once brought him luck, which is how he knows it's saving it all up. +1 to every skill check."});

// ---------------- OLD AMA ----------------
DLG.ama = {
start:{t:`*An old woman sits on the lip of the well, knitting something long and grey that pools around her feet like fog. Her eyes are milky. She hums.*

"Sit down, dear, you're making my shadow nervous."`,
 o:[{t:`"Do you remember a god called Pell?"`,if:()=>qs('pell')>=10&&qs('pell')<20,go:'pell'},
    {t:`"What are you knitting?"`,go:'knit'},
    {t:`"Who are you?"`,go:'who'},
    {t:`"Goodbye."`,go:'END'}]},
hub:{t:`*Ama knits. Her needles click like a clock that has decided not to keep time.* "Still here, dear?"`,o:[]},
knit:{t:`"A scarf for the god. Not the big one, he's got enough on. A little one." *She chuckles.* "I've been knitting it for sixty years. Every time I finish, I undo it and start again. You don't stop praying just because you're old, do you."`,
 o:[{t:`"Which little god?"`,go:'which'},{t:`*Leave her to it.*`,go:'END'}]},
which:{t:`"Oh, you'd laugh." *She doesn't explain.*`,o:[{t:`*Leave.*`,go:'END'}]},
who:{t:`"Ama. I sold eels, then I sold buttons, then I sold nothing and sat by this well. It's a good well. Don't drink from it. It remembers what it's seen and it's seen terrible things." *She smiles.* "Like me."`,o:[{t:`*Leave.*`,go:'END'}]},
pell:{t:`*The needles stop. For a long moment she says nothing, and her blind eyes fill.*

"Pell," *she says.* "Pell, Pell, keep the bad dreams out. Oh. Oh, I made him up. I was six and frightened of the dark and Mother was dead and I made a god out of a candle and a name I liked. I prayed to him for nine years." *She wipes her eyes with the grey scarf.* "Is he... is he somewhere?"`,
 o:[{t:`"He's in the Hush. He's waiting to know if you remember."`,go:'pell2'},
    {t:`*Lie:* "No. I just heard the name somewhere."`,go:'lie'}]},
pell2:{t:`"Of course I remember. Gods, child, I never stopped. I just stopped saying it out loud." *She fumbles for a scrap of paper and a stub of charcoal, and writes, slowly, in big childish letters.* "Give him this. It's the prayer. Every word. And..." *she presses the grey scarf on you too, long, warm, endless* "...tell him it's for him. Tell him it took sixty years because I kept getting it wrong."`,
 on:()=>{give('prayer');sq('pell',20);sf('ama_scarf')},xp:200,o:[{t:`"I'll tell him."`,go:'END'}]},
lie:{t:`"Ah." *She picks up her needles.* "Well. Silly name. Silly god." *She knits faster.* "You'd laugh."`,o:[{t:`*Leave.*`,go:'END'},{t:`"Wait. He's real. He's waiting for you."`,go:'pell2'}]}
};

// ---------------- SALLOW JEM ----------------
DLG.jem = {
start:{t:`*A filthy man in the remains of a priest's robe leans on the statue of the drowned god, swigging from a bottle labelled TONIC in letters that have given up. His eyes are bloodshot and extremely focused.*

"YOU. You've got the look. The look of someone the dream has noticed." *He belches.* "Sit. Sit! Jem knows things. Jem knew things before they were things."`,
 o:[{t:`"What things?"`,go:'things'},{t:`"Tell me about the Unmouthed."`,if:()=>fl('heard_unmouthed'),go:'unm'},{t:`"Tell me about the statue."`,go:'statue'},{t:`*Back away slowly.*`,go:'END'}]},
hub:{t:`"Back for more prophecy? First one's free, second one's also free, Jem has no business sense."`,
 o:[{t:`"I heard the gap, Jem."`,if:()=>has('gap')&&qs('jem')<100,go:'gapback'},{t:`"What things?"`,go:'things'},{t:`"Tell me about the Unmouthed."`,go:'unm'},{t:`"Tell me about the statue."`,go:'statue'},{t:`"Have a drink, Jem." *(5 chits)*`,if:()=>S.chits>=5&&!fl('jem_hat'),go:'drink'},{t:`*Leave.*`,go:'END'}]},
things:{t:`"The god is dreaming. Everyone knows that. Nobody knows WHAT. Jem knows what." *He leans in; his breath could strip paint.* "He's dreaming of hiding. That's all a dream is, see: a hiding place you build inside yourself. And there's something looking for him. Out there. Past the Sky-Sea. With no mouth." *He taps his own lips.* "You can't reason with a thing with no mouth."`,
 on:()=>{sf('heard_unmouthed')},xp:20,o:[{t:`"Tell me about the Unmouthed."`,go:'unm'},{t:`*Leave.*`,go:'END'}]},
unm:{t:`"It hasn't got a shape, it's got a feeling. The feeling you get just before you remember something horrible. That bit. That's its face." *He drinks.* "It's hungry for gods. It ate the Sky-Sea's gods one by one. Aum ran. Aum fell. Aum hid inside his own dream, and he's been dreaming us as camouflage." *He giggles, then stops abruptly.* "If he wakes up, the camouflage goes. And it sees him. And then it sees US."`,
 on:()=>lore('unmouthed'),xp:40,o:[{t:`"How do you know all this?"`,go:'know'},{t:`*Leave.*`,go:'END'}]},
know:{t:`"I was a priest of the Hollow Choir for thirty years. Listened to the song. One night I heard the gap between the notes. Been drinking ever since." *He offers you the bottle.* "Don't listen to the gaps."`,o:[{t:`"What was in the gap?"`,go:'gapq'},{t:`*Leave.*`,go:'END'}]},
gapq:{t:`"That's the thing! I don't KNOW. Something. Someone. It moved." *He grips your sleeve; his hand is shaking.* "If you ever go down there, into the god, into the singing, listen for it. Just once. Come back and tell old Jem what's in the gap, so I can stop wondering. Wondering's what the drink is for."`,on:()=>{if(qs('jem')<10)sq('jem',10)},xp:20,o:[{t:`"If I go, I'll listen."`,go:'END'}]},
gapback:{t:`*You tell him: a woman, in the silence, humming a tavern song. Never once singing along in four thousand years. Keeping a little room of her own.*

*Jem is quiet for a long time. Then he laughs, not the drunk laugh; a real one, startled out of him.*

"A heretic. In the Choir. For four thousand years." *He wipes his eyes.* "I thought it was a monster. I've been drinking for twenty years because I thought it was a monster, and it was just someone who wouldn't sing." *He pours the bottle out on the statue's feet.* "Well. Neither will I, then. Neither will I."`,on:()=>{take('gap');sq('jem',100)},xp:250,o:[{t:`*Leave him with the statue.*`,go:'END'}]},
statue:{t:`*A weathered statue of a figure with no face, arms spread, its body covered in tiny carved ears.* "Aum. Or how the Ledger thinks he looked. All those ears. He was a listening god. God of what's under the water, what's under the words." *He pats its foot.* "Nobody ever carved him a mouth either. Think about that. Then stop thinking about it."`,xp:15,o:[{t:`*Leave.*`,go:'END'}]},
drink:{t:`*You buy Jem a bottle of something brown. He weeps with gratitude, then whips off his battered tricorne and shoves it at you.*

"Take it. It talks. Not much. It's got opinions. Nine of them. I've heard them all." *The hat clears its throat.*`,on:()=>{chits(-5);give('hat');sf('jem_hat')},xp:40,o:[{t:`*Leave.*`,go:'END'}]}
};

// ---------------- QUILLON ----------------
DLG.quillon = {
start:{t:`*A tall, stooped figure with a brass clockwork hand arranges oddities on a velvet cloth: a jar of laughter, a spoon, a coin with two tails, a single glass eye that follows you.*

"Quillon Brass, vendor of unlikely things. Everything here is real, everything here is strange, and nothing here is refundable."`,
 o:[{t:`"Show me your wares."`,go:'SHOP'},{t:`"Where do you get these things?"`,go:'where'},{t:`"Goodbye."`,go:'END'}]},
hub:{t:`"Back for more improbabilities?"`,o:[{t:`"Show me your wares."`,go:'SHOP'},{t:`"Goodbye."`,go:'END'}]},
where:{t:`"Estates. Wrecks. Dreams." *He winds his brass hand with a key.* "When the Static leaks, it leaves things behind, like a tide. A spoon that remembers. A coin with no heads. I simply walk the shoreline early." *He leans closer.* "And I buy from people who've been to the Hush. Bring me anything from there and I'll pay well. The forgotten sells, oddly."`,o:[{t:`"Show me your wares."`,go:'SHOP'},{t:`"Goodbye."`,go:'END'}]}
};

// ---------------- LECTERN / DOOR / GATE ----------------
DLG.lectern = {
start:{t:`*A bronze lectern chained to the cobbles. On it a great book: THE PUBLIC LEDGER OF THE RIB QUARTER. Anyone may read it; only the Ledger may write in it. The pages turn by themselves to the day's entries.*`,
 o:[{t:`*Read today's entries.*`,go:'today'},{t:`*Read the history of the Fall.*`,go:'fall'},{t:`*Read about the Static.*`,go:'stat'},{t:`*Close the book.*`,go:'END'}]},
today:{t:()=>`*Births: 3. Deaths: 7. Drownings: 2 (returned: 1). Debts settled: 411. Ribs counted: 413 (+1).*

*Arrivals: ${S.pc.name}, by sea, 1 letter.*
*Departures scheduled: ${S.pc.name}. Tomorrow.*`,
 xp:20,o:[{t:`*Read the history of the Fall.*`,go:'fall'},{t:`*Close the book.*`,go:'END'}]},
fall:{t:`*"In the Year Zero Aum, Lord of Depths, Who Listens Under Water, fled across the Sky-Sea pursued by That Which Has No Mouth. He did not reach the far shore. He fell, and the sea did not break his fall, for the sea was his. He lay in the shallows nine days. On the tenth day the fishers entered him."*

*In the margin, in pencil: "He is not dead. He is hiding. Shh."*`,on:()=>{lore('aum');lore('unmouthed')},xp:30,
 o:[{t:`*Read about the Static.*`,go:'stat'},{t:`*Close the book.*`,go:'END'}]},
stat:{t:`*"Where the god's skull is cracked, possibility seeps. Weavers draw upon it. All persons are warned that excessive Entropy may result in Surges, including but not limited to: rains of teeth, temporary moths, unscheduled time, and the cancellation of floors. The Ledger accepts no liability."*`,on:()=>lore('static'),xp:20,o:[{t:`*Close the book.*`,go:'END'}]}
};
DLG.cartdoor = {
start:{t:()=>`*A narrow green door, its brass plate engraved: Y. ORROW, CARTOGRAPHER OF ABSENCES, MAPS OF WHAT IS NOT. The door is locked, and the lock is drawn on, in ink, very convincingly.*${qs('main')<20?' *A boy sits on the step beside it.*':''}`,
 o:[{t:`*Step through the drawn door into the Atlas Tower.*`,if:()=>fl('shortcut'),go:'TRAVEL:hush:atlasdoor'},{t:`*Try to pick the drawn lock.*`,if:()=>!fl('shortcut')&&!fl('cart_picked'),chk:['stealth',15,'pick_w','pick_f']},{t:`*Leave it.*`,go:'END'}]},
pick_w:{t:`*You pick a lock that is only a drawing. It is exactly as difficult as you'd think. The door opens onto a room full of maps pinned floor to ceiling, and on the central table, a sketch of you, half-finished, labelled DRAFT. Underneath: "Hush, plate 40, the Atlas Tower. I will wait there."*`,
 on:()=>{sf('cart_picked');if(qs('main')<20)sq('main',20)},xp:120,o:[{t:`*Close the door gently.*`,go:'END'}]},
pick_f:{t:`*The pick slides over the ink without catching. Somewhere a cartographer would be amused.*`,o:[{t:`*Leave it.*`,go:'END'}]}
};
DLG.catgate = {
entry:()=>fl('gate_open')?'open':'start',
start:{t:`*An iron grille over a stair that descends into dark. It's chained. Salt has bloomed on the chain like frost. A brass plate: SEALED BY EDICT OF THE LEDGER. DESCENT BY WRIT ONLY. From below, faintly, comes a sound like something chewing paper.*`,
 on:()=>{if(qs('main')>=20&&qs('main')<22)sq('main',22)},
 o:[{t:`*Pick the padlock.*`,if:()=>qs('main')>=20,chk:['stealth',17,'pick_w','pick_f']},{t:`*Break the chain.*`,if:()=>qs('main')>=20,req:{str:17},go:'pick_w'},{t:`*Step back.*`,go:'END'}]},
pick_w:{t:`*The salt-crusted lock gives with a crack like a knuckle. Nobody shouts. The Ossuary is very good at not noticing things.*`,on:()=>{sf('gate_open');sf('gate_broken');if(qs('main')<30)sq('main',30)},xp:50,o:[{t:`*Descend.*`,go:'TRAVEL'},{t:`*Not yet.*`,go:'END'}]},
pick_f:{t:`*The lock is old and fat with salt and it does not care about your opinion of it.*`,o:[{t:`*Step back.*`,go:'END'}]},
open:{t:`*The grille stands open. The stair goes down into the cold.*`,o:[{t:`*Descend.*`,go:'TRAVEL'},{t:`*Not yet.*`,go:'END'}]}
};

// ---------------- CATACOMBS ----------------
DLG.cauldwell = {
start:{t:`*A priest, translucent as breath on glass, kneels in the middle of the corridor copying words from the air into a book that is not there. His quill scratches. There is no sound.*

*He looks up.* "Oh! A living person. Or nearly. Forgive me, I'm behind. I'm always behind. There are so many names."`,
 o:[{t:`"Who are you?"`,go:'who'},{t:`"Ophel says they still light your lamp."`,go:'lamp'},{t:`"I'm looking for the Well of Forgetting."`,go:'well'},{t:`"Goodbye."`,go:'END'}]},
hub:{t:()=>qs('ink')>=100?`*Cauldwell is copying faster than ever, smiling, grey ink running from the air into his ghostly book.* "Names, names, names! They're coming back!"`:`*Cauldwell's quill scratches without sound.* "Yes? Quickly, I'm losing them."`,
 o:[{t:`"Tell me about the Ink-Queen."`,if:()=>qs('ink')<100,go:'queen'},{t:`"Where is the Well?"`,go:'well'},{t:`"Who guards the Marrow Vault?"`,if:()=>qs('kesh')>=10,go:'vault'},{t:`"What lies under Saltmarrow?"`,go:'under'},{t:`"Goodbye."`,go:'END'}]},
who:{t:`"Father Aldous Cauldwell, last priest of the Ossuary Register. I died copying. I simply didn't stop." *He gestures at the dark shelves.* "Every name of every dead person in the Rib Quarter is written here. While it is written, they are remembered. Something is eating the names."`,
 o:[{t:`"Tell me about the Ink-Queen."`,go:'queen'}]},
lamp:{t:`*The ghost goes very still.* "Do they? Leonie and Ophel?" *He blinks rapidly, which on a ghost looks like snowfall.* "Tell them... no, tell them nothing. Tell them I'm busy. It'll please them. I was always busy."`,xp:30,o:[{t:`"Tell me about the Ink-Queen."`,go:'queen'}]},
queen:{t:`"The mother of the inkworms. She came up from below when the Register was very old and very full, like a mould on bread. She eats the names, and when a name is gone, its owner falls into the Hush and becomes a Forgetting." *He grips his quill.* "Her nest is in the east, past the rats and the salt-dead. Kill her, and what she ate might bleed back out. I would copy it all again. I would be so happy to copy it all again."`,
 on:()=>{if(qs('ink')<10)sq('ink',10)},xp:30,o:[{t:`"I'll deal with her."`,go:'END'},{t:`"Where is the Well?"`,go:'well'}]},
well:{t:`"South, beyond the reading room. Past the mirror that shows nobody." *He shudders.* "It asks a memory as toll. Not a large one; it isn't greedy. But it takes it properly. There's a story that a lantern burns in the Ink-Queen's nest (the Lantern of Unremembering) and that its light will satisfy the Well instead."`,
 on:()=>{if(qs('main')<38)sq('main',38)},o:[{t:`"Thank you, Father."`,go:'END'},{t:`"Is there anything that could help me down here?"`,if:()=>!fl('cauld_gift'),go:'gift'}]},
gift:{t:`"Help? Oh... yes!" *He fishes in his translucent sleeve and produces nothing; then, with a frown of concentration, something.* "The Rite of Names. I copied it out for the novices, before. There's a copy on the shelf in the west reading room, I'm sure of it. Read the dead their own names. They stop, mostly. It's hard to be angry when someone remembers you."`,on:()=>sf('cauld_gift'),xp:20,o:[{t:`"Thank you, Father."`,go:'END'}]},
vault:{t:`"The Bone-Abbot. He was abbot of the Ossuary when it was a monastery, and he decided he did not need to die to keep doing the job." *Cauldwell lowers his voice.* "He's not wicked. He's thorough. He'll want to know why you want the marrow, and he'll know if you lie. Or you can fight him. People have. There's a lot of them in the walls now."`,on:()=>lore('brine'),o:[{t:`*Leave him to his copying.*`,go:'END'}]},
under:{t:`"Below the catacombs, the bones. Below the bones, the marrow. Below the marrow, the Hush, which is below everything that's forgotten. And somewhere off to the side, if you go far enough, the Choir, singing inside the skull." *He listens.* "You can hear them some nights. Very faint. Four thousand years and they've never once missed a note."`,
 on:()=>lore('choir'),xp:25,o:[{t:`*Leave him to his copying.*`,go:'END'}]}
};
DLG.register = {
start:{t:()=>`*A colossal book on a stone lectern, its pages riddled with tunnels where worms have eaten through the names. You turn the pages. ${S.pc.race==='hollowkin'?'Your moth flutters: in the gaps, in ink only you can see, the eaten names still glow, like footprints.':'Whole families are holes.'}*

*On the newest page, in fresh grey ink, one entry: "${S.pc.name}. Cause of death: waking. To be filed tomorrow."*`,xp:40,
 o:[{t:`*Search for the crew of the Patient Mary.*`,if:()=>qs('mary')>=10&&qs('mary')<20,go:'crew'},{t:`*Close the Register.*`,go:'END'},{t:`*Tear out the page.*`,go:'tear'}]},
crew:{t:()=>`*It takes an hour. The worms have been at the year of the wreck. ${qs('ink')>=100?'But grey ink has seeped back into the eaten holes since the Ink-Queen died, and the names are there, faint and whole: ':'Half the names are tunnels. You piece the rest together from tithe-lists in the margins, cross-references, a cook\'s complaint about a sailor called Fen: '}nineteen of them. Ottar Brine. Little Seren. Fen Hollowell, who could not cook. You copy them all, carefully, in your own hand.*`,
 on:()=>{give('crewnames');sq('mary',20)},xp:120,o:[{t:`*Close the Register.*`,go:'END'}]},
tear:{t:`*You tear it out. Instantly, in the same grey ink, the entry writes itself again on the page beneath. You tear that one too. It writes itself again. The book has a great many pages.*`,o:[{t:`*Close the Register.*`,go:'END'}]}
};
DLG.fwell = {
entry:()=>fl('wellpaid')?'open':'start',
start:{t:`*A round well of black bone, rimmed with salt. The water inside is perfectly still and does not reflect you. As you lean over it, a voice rises, cool, with no ill will, the voice of a librarian at closing time:*

"Toll. One memory. I will take it gently. You will not miss it, because you will not know it was there."`,
 on:()=>{if(qs('main')<40)sq('main',40)},
 o:[{t:`*Hold up the Lantern of Unremembering.*`,if:()=>has('lantern'),go:'lant'},
    {t:`*Give the memory of your mother's face.* (−1 Wisdom)`,go:'mother'},
    {t:`*Give the memory of your first word.* (−1 Charisma)`,go:'word'},
    {t:`*Give the dream that brought you here.* (−1 Intelligence)`,go:'dream'},
    {t:`*Offer a false memory, woven from Static.*`,chk:['static',13,'false_w','false_f']},
    {t:`*Step away.*`,go:'END'}]},
lant:{t:`*You lift the lantern. Its light falls on the water, and the water, for one moment, forgets it is a well. "Ah," says the voice. "Paid in forgetting. Generous." The surface opens like an eye.*`,
 on:()=>sf('wellpaid'),xp:100,o:[{t:`*Descend into the Hush.*`,go:'TRAVEL'},{t:`*Not yet.*`,go:'END'}]},
mother:{t:`*You try to picture your mother's face. You find you can: dark hair, a crooked tooth, a laugh like a dropped tray, and then the water takes it, gently, and you find you never could.*

*Later you will wonder why the thought of mothers makes you feel so calm. There is nothing there to be sad about. That is what is sad.*`,
 on:()=>{PC().base.wis--;sf('wellpaid');sf('gave_mother')},xp:150,o:[{t:`*Descend.*`,go:'TRAVEL'}]},
word:{t:`*You remember your first word. You were a year old; it was 'moth'. And then it's gone, and you are a little less sure of how to begin a sentence.*`,
 on:()=>{PC().base.cha--;sf('wellpaid');sf('gave_word')},xp:150,o:[{t:`*Descend.*`,go:'TRAVEL'}]},
dream:{t:`*The dream, three years of the same dream, the city in the ribs, a voice saying your name backwards, rises out of you like breath on a cold morning. The water drinks it.*

"Oh," *says the well, quietly.* "Oh, that was the oldest thing in you. That was older than you are. Strange."`,
 on:()=>{PC().base.int--;sf('wellpaid');sf('gave_dream')},xp:200,o:[{t:`"What do you mean, older than I am?"`,go:'dream2'}]},
dream2:{t:`"I take what I am given and I do not explain it. Go down. Things are explained down there, if they are explained anywhere."`,o:[{t:`*Descend.*`,go:'TRAVEL'}]},
false_w:{t:`*You spin a memory out of raw possibility: a birthday on a beach that never existed, a dog called Inkwell, the taste of a pear, and drop it in the water. The well takes it, tastes it, and laughs, a sound like coins in a fountain.*

"A forgery! A good one. I'll keep it." *The surface opens.*`,on:()=>{addEnt(20);sf('wellpaid')},xp:200,o:[{t:`*Descend.*`,go:'TRAVEL'}]},
false_f:{t:`*The memory comes apart as you weave it; the Static bites back. The water stays shut.* "That," *says the well,* "was not a memory. That was a sneeze."`,on:()=>{addEnt(15);hurtPC(3)},
 o:[{t:`*Try something else.*`,go:'start'}]},
open:{t:`*The well's still water. It remembers you; it doesn't ask again.*`,o:[{t:`*Descend into the Hush.*`,go:'TRAVEL'},{t:`*Step away.*`,go:'END'}]}
};

// ---------------- THE HUSH ----------------
DLG.archivist = {
start:{t:`*A heap of paper the size of a haycart, stirring as if something breathes underneath. Hundreds of ink-stained hands emerge from it, sorting, filing, folding. Among the pages an eye opens: a human eye, mild and very tired.*

"Name?"`,
 o:[{t:`"{name}."`,go:'name'},{t:`"What are you?"`,go:'what'},{t:`*Say nothing.*`,go:'nothing'}]},
hub:{t:`*The pages rustle. The eye finds you.* "You again. The one with no file."`,
 o:[{t:`"Sergeant Ninety asks who won his war."`,if:()=>qs('soldier')>=10&&qs('soldier')<20,go:'war'},
    {t:`"I need Ysmay Orrow's Name."`,if:()=>qs('main')>=48&&!has('ysname')&&!fl('tower_open'),go:'ysn'},
    {t:`"Why do I have no file?"`,go:'nofile'},
    {t:`"Tell me about the Hush."`,go:'hush'},
    {t:`"Is there a file on a god called Pell?"`,if:()=>qs('pell')>=10,go:'pell'},
    {t:`"Goodbye."`,go:'END'}]},
what:{t:`"The Archivist of Lost Names. When a thing is forgotten up there, its name drifts down here, and I file it. Alphabetically. Then by grief." *A hand pats the heap.* "I am mostly made of other people's names. It's very companionable. Name?"`,o:[{t:`"{name}."`,go:'name'}]},
nothing:{t:`"Wise. Names are dangerous here. People hear them and then they think they remember you, and then they don't, and that's worse." *The eye blinks.* "Still. Name?"`,o:[{t:`"{name}."`,go:'name'}]},
name:{t:`*A thousand hands riffle a thousand pages. The riffling goes on a long time. Then it stops, all at once, like rain.*

"No file." *The eye looks at you with something like pity.* "Everybody has a file. Every lost glove has a file. You have nothing. Not because you are remembered. Because you were never anywhere to be forgotten from."`,
 xp:80,o:[{t:`"What does that mean?"`,go:'nofile'}]},
nofile:{t:`"It means you have no past. Only the appearance of one. Like a stage set: very convincing from the front." *The pages shiver.* "I've seen it before. Rarely. Every few centuries the god dreams a person. They're very good. Very detailed. They feel everything. And on the last day of the dream..." *a hand makes a gesture like a page being turned.*

"Ysmay Orrow knows more. She's been mapping you. Her Atlas Tower stands in the far south-east, past the long water." *The eye narrows.* "But she has made herself unfindable, to hide from what is coming. Up in the city they still remember her face and her shop; nobody can remember where she went, and the forgetting is spreading. A tower nobody can find the way to cannot be entered. Someone would have to remember her for it: her Name, her Pen, and her Reason. Her Name is filed here somewhere. Her Pen went out over the Mere with a knight nobody remembers. Her Reason is with the village nobody remembers either, Lesser Ashby, to the south-west."`,
 on:()=>{lore('draft');sf('arch_told');if(qs('main')<50)sq('main',50)},xp:60,o:[{t:`"Tell me about the Hush."`,go:'hush'},{t:`"Goodbye."`,go:'END'}]},
hush:{t:`"The Hush is the bottom drawer of creation. Lost names, unsung songs, the friend you meant to write to. The wind here is made of things people almost said." *A pause.* "The Forgettings are what happens to people who are completely forgotten. They want to be remembered. They'll settle for being noticed. Don't let them notice you."`,
 on:()=>lore('hush'),o:[{t:`"Goodbye."`,go:'END'}]},
war:{t:`*The hands dive, rummage, surface with a thin grey folder.*

"The War of the Two Wells. Fought between the villages of Ashby and Lesser Ashby over who owned a spring. Lasted eleven years. Both villages emptied out to fight it. When it ended, there was no one left in either village to say who had won, and then the spring dried up anyway." *The eye closes.* "Nobody won, sergeant. Nobody remembered to."`,
 on:()=>sq('soldier',20),xp:80,o:[{t:`"Thank you."`,go:'END'}]},
ysn:{t:`*The hands go still.* "Orrow, Ysmay. Yes. She filed the way to herself, you know. Walked in, wrote her own card, not her face, not her shop, only where she could be found, put it in the heap and walked out lighter. Up above, they'll be losing her a little more every day." *The eye blinks.* "I don't give names away. Names are all I am. But I'll exchange. A name for a name, or find it yourself, if you have the patience. The heap bites."`,
 o:[{t:`*Dig through the heap yourself.*`,chk:['lore',13,'ysn_w','ysn_f'],retry:1},
    {t:`"File mine, then. Take my name in exchange."`,go:'ysn_self'},
    {t:`*Testify to her: describe Ysmay exactly as you saw her on the map-plates.*`,req:{cls:'witness'},go:'ysn_w'},
    {t:`"Pell's name is warm. Will you take news of it?"`,if:()=>qs('pell')>=100,go:'ysn_pell'},
    {t:`"Later."`,go:'END'}]},
ysn_f:{t:`*You dig. The heap is full of names, and every name has an edge. You come up with paper cuts on both hands, and the name of a man called Ponsonby who died of embarrassment in 1302.*`,on:()=>hurtPC(2),o:[{t:`*Dig again.*`,chk:['lore',13,'ysn_w','ysn_f'],retry:1},{t:`"File mine, then."`,go:'ysn_self'},{t:`"Later."`,go:'END'}]},
ysn_self:{t:`*A thousand hands lift a blank card and hold it out. You write your name on it. The hands take it gently and slide it into the heap, under D, you think; for Draft, and something in your chest is lighter, the way a pocket is lighter.*

"Provisional file," *says the Archivist, almost tenderly.* "Now if you are forgotten, you will at least be forgotten somewhere."`,on:()=>sf('filed_self'),xp:40,o:[{t:`*Continue.*`,go:'ysn_w'}]},
ysn_pell:{t:`"A small god remembered? In this decade?" *The hands clap, a sound like a flock leaving.* "That's worth any name in the heap."`,xp:40,o:[{t:`*Continue.*`,go:'ysn_w'}]},
ysn_w:{t:`*A hand surfaces holding a slip of paper folded small. On it, in a child's careful letters: Ysmay Orrow.*

"She was eight when she first wrote it. She wrote it so carefully. Take care of it."`,on:()=>give('ysname'),xp:100,o:[{t:`*Take the Name.*`,go:'END'}]},
pell:{t:`"Pell. Small god. One worshipper, sixty years. Filed under 'P', subfolder 'Pets, Imaginary, Divine'." *The eye softens.* "His file is still warm. That means someone up there still remembers, a little. That's rare. Most things down here are cold."`,o:[{t:`"Goodbye."`,go:'END'}]}
};
DLG.sergeant = {
start:{t:`*A soldier marches in a perfect square through the marsh, boots never sinking. His uniform belongs to no army you know. His face is greyed out like a rubbed drawing. He stops, salutes, and keeps marching on the spot.*

"Halt! Who goes there? Friend or Lesser Ashby?"`,
 on:()=>{if(qs('soldier')<10)sq('soldier',10)},
 o:[{t:`"Friend."`,go:'friend'},{t:`"Lesser Ashby."`,go:'enemy'},{t:`"Neither. Who are you?"`,go:'who'}]},
hub:{t:`*Sergeant Ninety marches on the spot.* "Report!"`,
 o:[{t:`"Nobody won, sergeant. Nobody remembers the war."`,if:()=>qs('soldier')==20,go:'truth'},
    {t:`"You won, Sergeant. Ashby won. They're throwing a parade."`,if:()=>qs('soldier')>=10&&qs('soldier')<100,chk:['persuade',14,'lie_w','lie_f']},
    {t:`"Lesser Ashby is still here, Sergeant. Just south. There are people in it. They're waiting for someone to come home."`,if:()=>fl('ashby_known')&&qs('soldier')<100,go:'home'},
    {t:`"Carry on, sergeant."`,go:'END'}]},
home:{t:`*The march stops mid-step. One grey boot hangs in the air.*

"Lesser Ashby." *His greyed face struggles, and colour comes into it: not much; the colour of a cheek in winter.* "But I'm from Ashby. We fought them. Eleven years we..." *He looks south, into the fog, where faint chimney-smoke that nobody remembers is rising.* "...They'll need a sergeant. Somebody's got to march in the parade. Even a small one."

*He unpins his medal, presses it into your hand, and marches south into the fog, not in a square, for the first time in a very long time, but in a straight line.*`,
 on:()=>{sq('soldier',100);give('medal');sf('sgt_home');hideEnt('sergeant')},xp:300,o:[{t:`*Salute.*`,go:'END'}]},
who:{t:`"Sergeant Ninety, Ashby Irregulars! Ninety because there were eighty-nine before me." *He keeps marching.* "We've been holding the line for... well, a while. Long while. Haven't had orders since the fog came. Do you know who won? Nobody tells a sergeant anything."`,
 o:[{t:`"I'll find out."`,go:'END'},{t:`"You won, Sergeant. Ashby won."`,chk:['persuade',14,'lie_w','lie_f']}]},
friend:{t:`"Then advance and be recognized!" *He peers at you.* "Not recognized. Never mind. Nobody is, anymore." *He keeps marching.* "Do you know who won? Nobody tells a sergeant anything."`,o:[{t:`"I'll find out."`,go:'END'}]},
enemy:{t:`*He stops marching. His greyed face struggles to make an expression.* "...A Lesser Ashby man? Here? After all this time?" *Slowly, very slowly, he lowers his rifle.* "Do you know who won?"`,o:[{t:`"I'll find out."`,go:'END'}]},
truth:{t:`*He stops marching. For a long time he stands perfectly still in the marsh. His boots begin, at last, to sink.*

"Nobody," *he says.* "Eleven years and nobody." *He takes off his cap.* "Do you know, I think I always knew. I think that's why I kept marching. If you stop, you have to know." *He unpins a medal from his chest and puts it in your hand.* "For valour. In a war no one recalls. It's the only kind there is, really."

*He sits down in the grey water, and closes his eyes, and the fog gently takes him.*`,
 on:()=>{sq('soldier',100);give('medal');sf('sgt_truth');hideEnt('sergeant')},xp:250,o:[{t:`*Salute.*`,go:'END'}]},
lie_w:{t:`*His greyed face lights up from the inside.* "Ashby won? A PARADE?" *He snaps a salute so sharp it rings.* "Then I'm relieved of duty! Permission to go home, sir!"

*He turns and marches away into the fog, singing, and does not come back. On the ground where he stood, a medal.*`,
 on:()=>{sq('soldier',100);give('medal');sf('sgt_lie');hideEnt('sergeant')},xp:200,o:[{t:`*Pick up the medal.*`,go:'END'}]},
lie_f:{t:`*He looks at you a long time.* "No," *he says.* "No, I'd remember a parade." *He resumes marching.*`,o:[{t:`*Leave him.*`,go:'END'}]}
};
DLG.pell = {
start:{t:`*On a flat stone in the grey marsh sits a god the size of a six-year-old. It is made of candlelight and wax and an old nightgown. On its head is a crown of birthday candles, all lit, all burning down very slowly. It is holding its own knees.*

"Hello," *says Pell.* "Are you a bad dream? I'm supposed to keep those out. I'm not very good at it any more."`,
 o:[{t:`"I'm not a bad dream. I don't think."`,go:'notbad'},{t:`"Who are you?"`,go:'who'},{t:`*Kneel.*`,req:{cls:'priest'},go:'kneel'}]},
hub:{t:()=>qs('pell')>=100?`*Pell glows like a nursery lamp. Its candles have grown tall again.* "I'm a god," *it says, as if trying out the word.* "Still. A bit."`:`*Pell looks up hopefully.* "Did you find her?"`,
 o:[{t:`*Give Pell Ama's prayer and the grey scarf.*`,if:()=>has('prayer')&&qs('pell')<100,go:'give'},
    {t:`"Not yet."`,if:()=>qs('pell')<100,go:'END'},
    {t:`"Pell, could you ever be more than a god of one child?"`,if:()=>qs('pell')>=100,go:'more'},
    {t:`"Goodbye, Pell."`,go:'END'}]},
notbad:{t:`"Good. You look a bit like one. All new around the edges." *Pell sniffs.* "Do you know a girl called Ama? She's six. She's frightened of the dark. I'm her god."`,o:[{t:`"Who are you?"`,go:'who'}]},
kneel:{t:`*You kneel before a god the size of a child. Pell's candles flare in astonishment.*

"Nobody's done that in... oh. Oh, thank you." *The small god touches your forehead with a waxy hand; it is warm.* "Bless you. I don't know if that does anything. It used to."`,on:()=>{PC().will=Math.min(maxWill(),PC().will+3)},xp:60,o:[{t:`"Who are you, Pell?"`,go:'who'}]},
who:{t:`"I'm Pell. I keep the bad dreams out and the good ones in." *It says it like a rhyme learned by heart, because it is.* "Ama made me. Every night for nine years she said my name. And then one night she didn't. And then I was here." *The candles gutter.* "I just want to know if she remembers. If she does, I can go back. If she doesn't, I'll stay. That's fine. It's quiet here."`,
 on:()=>{if(qs('pell')<10)sq('pell',10);lore('pell')},xp:40,o:[{t:`"I'll find out, Pell."`,go:'END'},{t:`"Gods shouldn't need to be remembered."`,go:'shouldnt'}]},
shouldnt:{t:`"Big ones don't," *says Pell.* "Big ones are remembered by the sea and the sky and the weather. I'm small. I'm remembered by one person or I'm not anything." *It hugs its knees.* "Most things are like that, really. Most people too."`,o:[{t:`"I'll find out, Pell."`,go:'END'}]},
give:{t:`*Pell reads the prayer. It takes a long time; it moves its lips. Then it wraps the grey scarf around its neck, and around again, and again, sixty years of scarf, and the candles in its crown grow tall and bright and the marsh around the stone is suddenly the warm yellow of a nursery at bedtime.*

"She got it wrong," *says Pell, weeping wax.* "She always got the second line wrong. 'And the good ones in.' It's 'and the kind ones in.' She never..." *It laughs.* "Sixty years. She kept getting it wrong. She kept praying."

*The small god stands up on its stone.* "Thank you. Take this. It's the candle from my first birthday. She lit it for me. It's never gone out."`,
 on:()=>{take('prayer');give('candle');sq('pell',100);sf('pell_restored');learn('nightlight')},xp:350,o:[{t:`"Goodbye, Pell."`,go:'END'}]},
more:{t:`*Pell thinks, very seriously, the way children think.* "I could hold a bigger dream, maybe. If someone had to put one down. I'm good at holding. Ama used to hold my hand until she fell asleep." *It looks toward the east, where the Atlas Tower is.* "Why?"`,
 on:()=>sf('pell_asked'),o:[{t:`"No reason. Not yet."`,go:'END'}]}
};
DLG.cartographer = {
start:{t:`*The Atlas Tower is a ruin of grey stone in the marsh, its interior wall papered with maps that do not depict any place. At a drafting table stands a woman in a long ink-stained coat, sixty or so, spectacles on a chain. She is drawing with her eyes closed. Without opening them she says:*

"You came. Of course you did. I drew you coming." *She opens her eyes. They are full of tears and very steady.* "Sit down, {name}. I'm sorry. I'm going to tell you what you are."`,
 o:[{t:`"You carved my gravestone."`,go:'stone'},{t:`"Tell me."`,go:'tell'},{t:`*Draw your weapon.*`,go:'weapon'}]},
hub:{t:`*Ysmay looks up from her maps.* "Ask what you need. There is a little time."`,
 o:[{t:`"Tell me again what I am."`,go:'tell'},
    {t:`"What happens tomorrow?"`,go:'tomorrow'},
    {t:`"How do I reach the Heart?"`,go:'ways'},
    {t:`"I have the Queen's Ink. Draw me your door."`,if:()=>has('queenink')&&qs('main')<70&&!fl('ys_door'),go:'ysway'},
    {t:`"Is there a way to survive?"`,go:'survive'},
    {t:`"Why do you map absences, Ysmay?"`,go:'why'},
    {t:`"Goodbye, Ysmay."`,go:'END'}]},
why:{t:`"Because my brother wasn't born." *She says it plainly, the way people say the weather.* "Mother lost him at six months. Nobody gave him a name, because you don't. I was eight. I drew him on the wall of my room, next to me. Every year I drew him a year older. My father whitewashed it. I drew him again." *She taps her pen.* "Somebody has to draw the ones who are missing. Or the world is only ever a map of what survived."`,on:()=>sf('ys_why'),xp:40,o:[{t:`*Return.*`,go:'hub'}]},
weapon:{t:`*She doesn't flinch.* "If it would help, I wouldn't stop you. It won't help. I'm the only one who has drawn you a door." *She waits.*`,o:[{t:`*Lower the weapon.* "Tell me."`,go:'tell'}]},
stone:{t:`"I did. I'm sorry for that too. I map absences, {name}. Three years ago an absence began to fill in Saltmarrow: a shaped hole, like the outline of a person in snow. Then it had a name. Then it had a childhood. Then it had a ship's passage." *She touches a plate on the wall: a small figure, walking.* "Then I mapped forward and saw it stop. Tomorrow. I made the stone so someone would mark it. Nobody marks the end of a dream."`,
 o:[{t:`"Tell me what I am."`,go:'tell'}]},
tell:{t:`"Aum the Drowned is dreaming. You knew that. You didn't know that the dream has characters. Every few centuries, when the god feels the thing from Outside come close, it dreams a person: a complete one. Memories, family, opinions about soup." *She takes off her spectacles.* "A Draft. The god drafts a person to carry its name, to hold the deepest part of the dream, so that if it wakes, something of it is hidden somewhere the Unmouthed won't look. Inside a mortal. Inside you."

"Tomorrow the dream ends. The god wakes, or the god dies. Either way, the Draft is finished." *Quietly:* "Your childhood was written three years ago. I'm so sorry. It was very well written."`,
 on:()=>{if(qs('main')<60)sq('main',60);lore('draft');lore('unmouthed');sf('draft_known')},xp:300,
 o:[{t:`"That's a lie."`,go:'lie'},{t:`"...I knew. The dream. I always knew."`,go:'knew'},{t:`*Say nothing for a long time.*`,go:'silence'},{t:`"My moth already told me."`,if:()=>S.pc.race==='hollowkin',go:'knew'}]},
lie:{t:`"Tell me your mother's name." *Gently.* "Not the word. The face. The way she said yours."

*You reach for it. There is a name, and a face, and they are perfect, and they are flat, like paint on a stage flat, and when you turn them to see the other side there isn't one.*`,
 o:[{t:`"...What happens tomorrow?"`,go:'tomorrow'}]},
knew:{t:`"Yes. Drafts always do, a little. You've been dreaming of the city that is dreaming you." *She almost laughs.* "It's very elegant. I hate it."`,o:[{t:`"What happens tomorrow?"`,go:'tomorrow'}]},
silence:{t:`*She lets the silence be. Outside the paper wind of the Hush blows, carrying half-said sentences. One of them, you are almost sure, is your name, said backwards.*`,o:[{t:`"What happens tomorrow?"`,go:'tomorrow'}]},
tomorrow:{t:`"The god's dream is breaking. The Unmouthed is close; I've mapped the thinning. At the end the Heart of the dream will choose. Wake, and the city survives as a city, and you end. Don't wake, and the dream rots, and the city rots with it." *She taps the map.* "Or someone stands in the Heart and chooses for it. That has never happened. That's not on any map. I can't see past it, {name}. That's the first absence I've never been able to draw."`,
 o:[{t:`"Then I'll go into the Heart. How?"`,go:'ways'},{t:`"Is there a way to survive?"`,go:'survive'}]},
survive:{t:()=>`"Maybe." *She lifts a plate from the wall.* "A Draft is a map of a person. Maps can be corrected. If you reached the Heart with the Map of Absences, the map of you, and knew enough to write in the god's own hand…" *She shakes her head.* "I've never seen it. ${has('absmap')?'You have the map. That is one thing.':'Wick has the map. Plate forty. I left it for you; it seems you missed it.'}"`,
 on:()=>{sf('knows_rewrite');if(!has('absmap'))give('absmap')},o:[{t:`"How do I reach the Heart?"`,go:'ways'},{t:`"Thank you."`,go:'hub'}]},
ways:{t:`"Not from here. A door into the dream has to be anchored where the god is thinnest: the Skull-Shore, at his brow, beyond the city's east gate." *She lays three plates on the table.*

"Three powers in Saltmarrow have already broken into him. The Ledger sank the Tithe Shaft to count his marrow. The Hollow Choir drowns its faithful in the Pool so their voices go into his skull. The Unwritten tore a rift in the Static. Each will let you through, for a price, and each will hope that, at the Heart, you choose the way they want." *She takes off her spectacles.* "Thrane at the Ledger Hall. Vesk at the Choir chapel. Calla at the printshop on Brine Row."

"Or..." *she lifts her bone-nibbed pen* "...I can draw you a door on the Brow itself, owing nobody. For that I need ink that remembers: the Ink-Queen's ink, from her nest in the catacombs."`,
 on:()=>{if(qs('main')<60)sq('main',60);if(!fl('shortcut')){sf('shortcut')}},xp:50,
 o:[{t:`"I have the Queen's Ink."`,if:()=>has('queenink')&&!fl('ys_door'),go:'ysway'},
    {t:`"I'll bring you the Queen's Ink. Your way."`,if:()=>!has('queenink')&&!S.f.faction,do:()=>{S.f.faction='ysmay';sq('main',65)},go:'short'},
    {t:`"I'll talk to the factions."`,go:'short'}]},
short:{t:`"Good. Then go home the short way." *She draws a door on the tower wall: four lines, a knob, a little cartouche reading LANTERN ROW, and it is a door.* "It opens on my shop. Wick will be there. Tell him I'm alive; he'll cry on everything." *She grips your hand.* "{name}. Whatever you choose, choose it as yourself. However you were made, you are the one here."`,
 on:()=>{sf('shortcut');if(!has('absmap'))give('absmap')},o:[{t:`"Thank you, Ysmay."`,go:'END'}]},
ysway:{t:`*Ysmay uncorks the vial. The grey ink rises out of it by itself, like smoke going the wrong way, and she catches it on her nib.* "Ten thousand epitaphs. They'll remember the door for us."

*She draws, eyes shut, on the plate of the Skull-Shore: the great frowning Brow, and in the middle of the frown, a small, ordinary door with a brass knocker.*

"It's there now. On the real Brow. Go to the shore and knock." *She hands you back her pen.* "Take this too. You'll owe no one in there, {name}. Not the Ledger, not the Choir, not the Unwritten. That's either freedom or loneliness. Usually it's both."`,
 on:()=>{take('queenink');give('yspen');S.f.faction='ysmay';S.f.wayEnt='browdoor';sf('ys_door');sq('main',65);sq('main',70);sf('shortcut');if(!has('absmap'))give('absmap')},xp:200,o:[{t:`"Thank you, Ysmay."`,go:'END'}]}
};
DLG.atlasdoor = {
entry:()=>fl('shortcut')?'open':'start',
start:{t:`*A tall mirror, its glass full of grey fog. In the fog, the outline of a door that has not yet been drawn.*`,o:[{t:`*Step back.*`,go:'END'}]},
open:{t:`*The drawn door stands ajar. Through it: the smell of lamp-oil and wet paper, the sound of rain on Lantern Row, and a boy humming.*`,o:[{t:`*Step through.*`,go:'TRAVEL'},{t:`*Not yet.*`,go:'END'}]}
};

// ---------------- THE CHOIR ----------------
DLG.choirmaster = {
start:{t:`*A tall drowned man in rotting vestments stands on a dais of rib, conducting. His eyes are gone; small crabs live in the sockets. His arms rise and fall, slowly, slowly. All around, in the dark, voices answer him.*

*He does not stop conducting. His voice comes from everywhere:* "A Draft. Here. At the end of the song."`,
 o:[{t:`"What are you singing?"`,go:'song'},{t:`"I'm here to reach the Heart."`,go:'heart'},{t:`*Join the song.*`,req:{creed:'choir'},go:'join'},{t:`*Hum along: you know this song.*`,req:{race:'saltborn'},go:'join'},{t:`*Listen for the gap between the notes.*`,if:()=>qs('jem')>=10&&qs('jem')<20,go:'gap'}]},
gap:{t:`*You stop listening to the notes and listen to the space between them. It is very small. It is very old. And there is someone in it.*

*Not a monster. A woman, sitting in the silence with her knees drawn up, humming a different tune: quick, rude, a tavern song. She looks up, startled to be seen. She puts a finger to her lips. Then she grins, and the gap closes, and the slow song rolls on over it.*

*You understand: the Choir is not one voice. Somebody, in four thousand years, has never once sung along. She has been keeping a little room of her own in there. You take the shape of that silence with you, the way you take a tune.*`,
 on:()=>{give('gap');sq('jem',20)},xp:150,o:[{t:`*Return to the song.*`,go:'start'}]},
hub:{t:`*The Choirmaster conducts. The slow song goes on.*`,o:[{t:`"What are you singing?"`,go:'song'},{t:`"Goodbye."`,go:'END'}]},
song:{t:`"A lullaby. For four thousand years. 'Sleep, the sea is over you; sleep, the dark is kind.'" *The arms rise.* "We are the drowned of Saltmarrow. When we die in the Tidewater, we come here and sing. As long as we sing, he sleeps. As long as he sleeps, he hides." *The arms fall.* "We are getting tired, Draft. Even the drowned get tired."`,
 on:()=>lore('choir'),xp:60,o:[{t:`"I'm here to reach the Heart."`,go:'heart'}]},
heart:{t:`"Beyond the stalls. Past the one who came before you." *A pause in the conducting, the first in four thousand years, and the whole choir falters, a single breath, and something vast outside the skull leans closer.* "Go quickly. And {name}, whatever you choose, let us stop singing after. Please."`,
 on:()=>{sf('choir_plea');if(qs('main')<85)sq('main',85)},o:[{t:`"I promise."`,do:()=>sf('promised_choir'),go:'END'},{t:`"I can't promise that."`,go:'END'}]},
join:{t:`*You open your mouth and the song is already in it. You've always known it, under every dream, under the soup and the childhood and the letter. The choir swells around you, and for one perfect moment you are not a Draft or a person or a dream. You are a note.*

*The Choirmaster smiles. Crabs fall from his eyes.* "There. Now you have sung with us. You'll be heard, at the Heart."`,
 on:()=>{sf('sang');PC().will=maxWill();PC().hp=maxHP();learn('hymn')},xp:200,o:[{t:`"Where is the Heart?"`,go:'heart'}]}
};
DLG.child = {
start:{t:`*A child made of pale light sits cross-legged at the edge of the black water, dropping pebbles in. Each pebble, as it falls, becomes a tiny fish, then a bird, then a pebble again. The child is perhaps seven. Its face is your face, at seven, or the face you were given.*

"Hello," *it says.* "I'm the god. The bit that's still young. Do you want to throw a pebble?"`,
 o:[{t:`*Throw a pebble.*`,go:'pebble'},{t:`"You're Aum?"`,go:'aum'},{t:`"Why do you have my face?"`,go:'face'}]},
hub:{t:`*The child throws pebbles into the dark water.* "Still here? Good. I don't get visitors. Just singing."`,
 o:[{t:`"What are you afraid of?"`,go:'afraid'},{t:`"Goodbye."`,go:'END'}]},
pebble:{t:`*You throw. The pebble becomes a fish, a bird, and then a moth, which flutters up out of the skull through some crack you can't see, toward a city far above.*

"Oh!" *says the child, delighted.* "That's how they get out. I never knew which ones did that."`,xp:60,o:[{t:`"You're Aum?"`,go:'aum'},{t:`"Why do you have my face?"`,go:'face'}]},
aum:{t:`"Part. The part that used to like the sea. The rest of me is very old and very frightened and it's busy hiding." *Pebble.* "I fell, you know. It hurt. I don't like remembering it, so I dream about other things. Fishing villages. Soup. You."`,o:[{t:`"What are you afraid of?"`,go:'afraid'}]},
face:{t:`"I gave you mine. The young one. I thought you'd need a good face, where you're going." *It looks at you seriously.* "Was that wrong? I've never made a whole person before. I mostly make weather."`,
 o:[{t:`"It wasn't wrong. Thank you."`,go:'thanks'},{t:`"You should have asked."`,go:'ask'}]},
thanks:{t:`*The child beams. The water lights up from underneath, briefly, the colour of morning.*`,xp:80,on:()=>sf('child_thanked'),o:[{t:`"What are you afraid of?"`,go:'afraid'}]},
ask:{t:`"You didn't exist to ask." *It thinks about this.* "That's a very hard problem. I'm sorry."`,o:[{t:`"What are you afraid of?"`,go:'afraid'}]},
afraid:{t:`*The child stops throwing pebbles.* "The quiet one. Outside. It doesn't have a mouth, so it can't say what it wants. It just... wants." *Small voice.* "When I wake up it'll see me. When I keep sleeping the dream goes bad and everyone in the city goes to salt. I don't know what to do. That's why I made you."

"You get to choose. Not me. I'm too scared."`,
 on:()=>sf('child_afraid'),xp:100,o:[{t:`"I'll choose well."`,go:'END'},{t:`*Hold its hand a moment.*`,go:'hand'}]},
hand:{t:`*Its hand is cool and glowing and very small. It holds on tight. Somewhere far above, in the city, every lamp on Lantern Row flickers at once.*`,on:()=>sf('held_hand'),xp:50,o:[{t:`*Let go, gently.*`,go:'END'}]}
};
DLG.draft = {
start:{t:`*Something steps out of the shadow ahead and blocks the passage. It is you. Almost. Its face is your face drafted badly: an eye too low, the mouth not quite closed, lines where lines shouldn't be, as if drawn and redrawn and rubbed out. Its voice is yours in the wrong key.*

"I was first," *it says.* "Three hundred years ago. I was meant to carry the name. The god changed its mind halfway. It crossed me out." *It smiles your smile, wrong.* "I didn't stay crossed out. Give me the Heart, little sibling. I've earned it. You've only been here three years."`,
 o:[{t:`"You've been alone down here for three hundred years."`,chk:['persuade',15,'talk_w','talk_f']},
    {t:`"I am what you were meant to be. Step aside."`,chk:['intimidate',15,'talk_w','talk_f']},
    {t:`*Name it truly:* "You are the part of the god that wanted to be someone."`,req:{cls:'witness'},go:'talk_w'},
    {t:`*Show it the Map of Absences: its outline is there too.*`,if:()=>has('absmap'),req:{sk:{lore:4}},go:'map'},
    {t:`"Then let's settle it."`,go:'FIGHT'}]},
talk_w:{t:`*The Other Draft flinches as if struck. Its badly drawn face works, trying to hold an expression it was never finished enough to make.*

"...Three hundred years," *it says.* "Nobody ever said it out loud." *It steps aside. It is shaking.* "Go on. Choose better than it chose for me."`,
 on:()=>{sf('draft_peace');hideEnt('draft');sq('main',90)},xp:500,o:[{t:`*Walk past.*`,go:'END'},{t:`"Come with me. Stand in the Heart beside me."`,go:'with'}]},
with:{t:`*It stares at you. Then, slowly, it nods.* "Beside. Not behind." *It falls in at your shoulder, silent, a shadow that has decided to be a person.*`,on:()=>sf('draft_with'),xp:100,o:[{t:`*Go on together.*`,go:'END'}]},
map:{t:`*You unfold the Map of Absences. There you are, a small walking figure, and beside you, faint, scratched out but not erased, a second outline. The Other Draft stares at it. Its outline on the map has your name next to it. Your name has its outline next to it.*

"We're on the same plate," *it whispers.* "We were always the same plate."`,
 on:()=>{sf('draft_peace');sf('draft_with');hideEnt('draft');sq('main',90)},xp:600,o:[{t:`"Then let's finish it together."`,go:'END'}]},
talk_f:{t:`*It laughs your laugh, terribly.* "No. No more words. I've had three hundred years of words with myself."`,o:[{t:`*Fight.*`,go:'FIGHT'}]}
};
DLG.heart = {
entry:()=>fl('draft_peace')||fl('draft_dead')?'start':'blocked',
blocked:{t:`*Something stands between you and the Heart. You'll have to deal with it first.*`,o:[{t:`*Step back.*`,go:'END'}]},
start:{t:`*The Heart of Aum hangs in the dark at the center of the skull: not a heart, but a vast slow knot of light and water, turning, every beat a tide. The singing is all around you. And behind the singing, pressing against the bone of the skull from Outside, a silence with weight: the shape of the moment just before you remember something terrible.*

*A voice that is the sea, the child, the moth in every lamp, speaks inside you:*

"DRAFT. YOU ARE HERE. CHOOSE."`,
 on:()=>{sq('main',100)},
 o:[{t:`"Wake. Let the dream end. Let the city live."`,go:'ENDING:wake'},
    {t:`"Give me your name. I'll carry it out of here, where it can't find you."`,go:'ENDING:carry'},
    {t:`"Pell can hold you. A small god, who knows how to keep bad dreams out."`,if:()=>fl('pell_restored'),go:'ENDING:pell'},
    {t:`*Unfold the Map of Absences, and write yourself real, in the god's own hand.*`,if:()=>has('absmap')&&fl('knows_rewrite'),req:{int:15},go:'ENDING:rewrite'},
    {t:`*Unfold the Map of Absences, and write yourself real.*`,if:()=>has('absmap')&&fl('knows_rewrite')&&skillTotal('lore')>=6,go:'ENDING:rewrite'},
    {t:`"Let the Ledger count you. Every rib, every dream, entered and owned. Nothing owned can be stolen."`,if:()=>S.f.faction==='ledger'||has('tally'),go:'ENDING:audit'},
    {t:`"Then I'll be the song. I'll sing you to sleep, and I won't stop."`,if:()=>S.f.faction==='choir'||fl('sang'),go:'ENDING:lullaby'},
    {t:`"Give the dream away: to everyone in Saltmarrow. Too many dreamers for anything to find."`,if:()=>S.f.faction==='unwritten'||(S.rep.unwritten||0)>=3,go:'ENDING:flood'},
    {t:`"Open the skull. Let it look. Let's see what has no mouth."`,go:'ENDING:open'}]}
};

const ENDINGS = {
 wake:{n:'The Waking',t:[
  `*You say: wake. The Heart pauses mid-beat, the first pause in four thousand years, and then the sea comes up through you like dawn.*`,
  `*Above, in Saltmarrow, every lamp goes out at once and then comes back on, slightly warmer. The ribs creak. The god sits up, very slowly, in the shallows, and the city slides gently off him into the sea and floats, as it was always secretly built to do.*`,
  `*Aum looks up into the Sky-Sea. Something up there looks back. The god does not run this time. He stands, and you feel him decide to be seen.*`,
  `*You do not see what happens next. You were a dream, and the dreamer is awake. The last thing you feel is the god's hand, enormous, careful, closing over the place where you were, the way you would close your hand over a moth to carry it outside.*`]},
 carry:{n:'The Carrier',t:[
  `*You open yourself. The god pours its name into you: not a word, a weight, the whole sea in a single grain of salt, and you close around it.*`,
  `*Aum's dream ends without waking. The ribs of Saltmarrow begin, very slowly, over the next hundred years, to become only bone. The Brine stops. The moths stay.*`,
  `*You walk out of the skull and out of the city and down to the shore, and then you keep walking, across the Tidewater, across the planes, carrying a drowned god inside you like a coal in a cupped hand. The Unmouthed looks for a god. It does not think to look at a traveller.*`,
  `*You are no longer a Draft. You are not quite a person either. You are a hiding place, and you are on the move.*`]},
 pell:{n:'The Small God',t:[
  `*You say Pell's name. Far away in the Hush, a small god in a grey scarf stands up on a stone.*`,
  `*It comes through the Atlas Door, crown blazing, and walks into the Heart of Aum the way a child walks into a too-big bed. It takes the dream in its waxy hands and holds it, the way Ama held its hand until she fell asleep.*`,
  `*The dream goes on, smaller now, gentler, full of nursery light. The Brine fades from the south houses. The choir stops singing, one by one, and sleeps. The Unmouthed passes over a world that seems to contain nothing larger than a child's god, and does not stop.*`,
  `*You remain, a little, because Pell decides that you should. 'Keep the bad dreams out and the kind ones in.' You are, it turns out, a kind one.*`]},
 rewrite:{n:'Did Not Die',t:[
  `*You unfold the Map of Absences, and the god's light falls through it, and you see yourself as a shape where nothing was. You take the Cartographer's ink and you write in the margin, in the hand the god used to write you, and you correct the map.*`,
  `*Not 'Draft'. Not 'to be erased'. Just your name, and a line, and a small figure walking out of the picture's edge.*`,
  `*Aum's dream ends. Aum wakes. The city floats. And you are still standing, solid, in the dark, with ink on your hands. A Draft that edited itself. The first thing in four thousand years that the god did not make alone.*`,
  `*In the Ossuary yard, Ophel finds the gravestone has changed overnight. It reads: ${'{NAME}'}. DID NOT DIE. The moth in the jar laughs until it has to sit down.*`]},
 open:{n:'The Open Skull',t:[
  `*You put your hands on the inside of the god's skull and you push. It is so easy. The bone was only ever a dream of bone.*`,
  `*Outside there is no sky. There is attention. It comes in like water into a cracked hull, and it has no mouth, and it does not need one.*`,
  `*Saltmarrow does not end. It is simply looked at, for a long time, until it forgets how to be anything but looked at. The moths go first. Then the lamps. Then the names.*`,
  `*Down in the Hush, the Archivist opens a new file. It is very large. On the cover, in a careful hand, it says: EVERYTHING. And then, under it, your name, because you were the one who held the door.*`]}
};

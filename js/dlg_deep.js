// ===== DIALOGUE: the catacombs and the Hush (Acts II–III) =====

// ---------------- THE SALT-MOTHER ----------------
DLG.saltmother = {
entry:()=>fl('salt_peace')?'peace':'start',
peace:{t:`*The Salt-Mother sleeps in her cairn, and her children sleep around her, curled like cats against the white crystal. It is very quiet. It is, very faintly, warm.*`,o:[{t:`*Leave them sleeping.*`,go:'END'}]},
start:{t:`*At the heart of the Salt Warrens, in a cave of white crystal, sits something that was once a woman. She is enormous now, grown over with salt like a rock grows barnacles; her many arms are crusted pillars. In the crooks of those arms, curled like infants, sleep the salt ghouls. Her face is the only soft thing left: grey, lined, the face of a fishwife.*

"Another warm one." *Her voice is the sound of a wave going back down a pebble beach.* "My children smelled you from the stair. They want to be near you. They are so cold."`,
 on:()=>{if(qs('salt')<10)sq('salt',10);lore('saltborn')},
 o:[{t:`"Who are you?"`,go:'who'},
    {t:`"Why do your children hunt the living?"`,go:'hunt'},
    {t:`"I came out of the water too, mother."`,req:{race:'saltborn'},go:'kin'},
    {t:`"Let me ease the cold. Let them sleep."`,chk:['medicine',14,'rest','rest_f']},
    {t:`*Speak the Last Rites over her.*`,req:{cls:'priest'},go:'rest'},
    {t:`*Give her the Living Marrow.*`,if:()=>has('marrow'),go:'marrow'},
    {t:`*Draw your weapon.*`,go:'FIGHT'},
    {t:`*Back away.*`,go:'END'}]},
who:{t:`"The first one the sea gave back. Four thousand years ago, on the day the fishers entered the god, I drowned in his shallows. And he... he was frightened, and he was dreaming, and he dreamt me up again. Badly. Salt where the blood should be." *She strokes a sleeping ghoul.* "Every drowned one since who came back wrong came here, to me. Somebody has to be their mother."`,xp:40,o:[{t:`*Return.*`,go:'start'}]},
hunt:{t:`"They don't want to eat you." *She sounds tired of explaining.* "They want to be near you. You're warm. They hold on. They hold on too hard, and then the warm one is cold too, and then they hold on to each other." *A crystal tear runs down her cheek and does not fall.* "You call it hunger. I call it being lonely a very long time, with teeth."`,xp:30,o:[{t:`*Return.*`,go:'start'}]},
kin:{t:`*She bends her vast head down to you and breathes you in.* "Ahh. Yes. One of the good ones. He dreamt you back almost right." *A crusted hand touches your cheek; it is cold as the bottom of the sea.* "Do you remember the singing, down there? The milk-white light?"

"Take this. It was my crown when I was queen of nothing. Tell the warm ones, when you're up there, that we're not monsters. We're only cold."`,
 on:()=>{give('saltcrown');sf('salt_peace');sq('salt',100)},xp:250,o:[{t:`"I'll tell them."`,go:'END'}]},
rest:{t:`*You sit with her and, slowly, you show her how: the breathing that slows the cold, the old words, the hands folded. Her children stir and quiet. One by one their grips loosen.*

"Oh," *says the Salt-Mother.* "Oh, that's... I'd forgotten sleep. Four thousand years." *Her eyes close.* "Take the crown. Leave us the dark. We'll be no trouble now."`,
 on:()=>{give('saltcrown');sf('salt_peace');sq('salt',100)},xp:250,o:[{t:`*Leave them sleeping.*`,go:'END'}]},
rest_f:{t:`*You reach for the right words and get the wrong ones. Her children wake, all at once, and turn their white eyes toward your warmth.*

"Ah," *says their mother sadly.* "Now you've woken them."`,o:[{t:`*Fight.*`,go:'FIGHT'},{t:`*Run.*`,go:'END'}]},
marrow:{t:`*She stares at the sliver of glowing bone in your hand. All her children turn their heads toward it like flowers to a lamp.*

"That's... that's him. Alive. Warm." *Her voice shakes the cave.* "With that I could be what I was. For an hour. A woman on a beach. Before."

*You think of a boy in the South Ward with quartz for hands.*`,
 o:[{t:`*Give it to her.*`,go:'marrow2'},{t:`*Close your hand.* "No. It's promised."`,go:'start'}]},
marrow2:{t:`*She takes the marrow and holds it to her chest, and the salt runs off her like meltwater. For one hour, in the white cave, there is a broad woman with wet hair and eel-scales on her forearms, laughing, holding each of her children in turn as they soften into sleep.*

*At the end of the hour she lies down among them. She does not get up. Her crown is on the floor beside her, and something else: a small sea-shell, the only thing she brought down with her four thousand years ago.*`,
 on:()=>{take('marrow');give('saltcrown');sf('salt_peace');sf('salt_marrow');sq('salt',100);if(qs('kesh')>=10&&qs('kesh')<100)sq('kesh',10)},xp:400,o:[{t:`*Leave her among her children.*`,go:'END'}]}
};

// ---------------- THE BONE-ABBOT ----------------
DLG.vaultgate={start:{t:()=>`*A portcullis of long bones, lashed with sinew and studded with knucklebones, closes the way into the Marrow Vault. A row of small skulls sits along the lintel. Through the bars you can see the cold glint of the vault beyond.*${qs('main')>=35?'\n\n*It has no lock and no handle. It opens for the Bone-Abbot, and for no one he has not spoken to.*':''}`,o:[{t:`*Step back.*`,go:'END'}]}};
DLG.abbot = {
entry:()=>fl('abbot_done')?'done':'start',
done:{t:`*The Bone-Abbot stands aside from the vault, hands folded into his sleeves of rib.* "Go in. Take what was meant for the living. Leave what was meant for us."`,o:[{t:`*Bow.*`,go:'END'}]},
start:{t:`*Before an iron door set with knucklebones stands a monk made entirely of bones that are not his, knitted together from a hundred skeletons, vertebrae for fingers, a crown of jaws. His voice is calm, scholarly, dryly amused, the voice of a man who decided seven hundred years ago that dying was not on his schedule.*

"The Marrow Vault. I keep it. I have kept it since this was a monastery and the Ledger was a man with an abacus and big ideas." *His empty sockets tilt.* "Why do you want the Marrow?"`,
 o:[{t:`"A boy is turning to salt. Living Marrow is the only cure."`,if:()=>qs('kesh')>=10&&qs('kesh')<100,chk:['persuade',12,'yes','boyno']},
    {t:`"I want it for myself."`,go:'honest'},
    {t:`"Brother Abbot. I claim the Ossuary's right of entry."`,req:{cls:'priest'},go:'yes'},
    {t:`"The Ossuary accepts donations, I'm told." *(40 chits)*`,if:()=>S.chits>=40,do:()=>chits(-40),go:'yes'},
    {t:`*Attack him.*`,go:'FIGHT'},
    {t:`*Leave.*`,go:'END'}]},
boyno:{t:`"So they all say. There is always a boy." *He sounds sorry.* "Tell me something truer."`,
 o:[{t:`"I want it for myself, too. I don't know what I am."`,go:'honest'},{t:`*Attack him.*`,go:'FIGHT'},{t:`*Leave.*`,go:'END'}]},
honest:{t:`"Honest. Rare." *The bones creak, pleased.* "Then answer an old question honestly, and the door opens. The living owe the dead their names. Everybody knows that. What do the dead owe the living?"`,
 o:[{t:`"Nothing."`,go:'wrong'},{t:`"Their memories."`,go:'wrong'},{t:`"Room."`,go:'yes'},{t:`"A good example."`,go:'wrong'}]},
wrong:{t:`"No." *He doesn't move.* "Think about the walls. Think about what's in them."`,o:[{t:`*Try again.*`,go:'honest'},{t:`*Attack him.*`,go:'FIGHT'},{t:`*Leave.*`,go:'END'}]},
yes:{t:`*The Bone-Abbot steps aside. A hundred borrowed bones settle, with a sound like a library closing for the night.*

"Room. Yes. We owe them room. That is what all this..." *the walls, the shelves, the endless dead* "...is for. We move aside so they can go on." *He opens the door.* "Take what was meant for the living."`,
 on:()=>sf('abbot_done'),xp:200,o:[{t:`*Go in.*`,go:'END'}]}
};

// ---------------- THE MIRROR THAT SHOWS NOBODY ----------------
DLG.nobodymirror = {
start:{t:()=>`*A tall mirror in a frame of black bone, standing alone in an empty reading room. It reflects everything: the shelves, the dust, the candle you carry, the light falling on the floor where you stand.*

*It does not reflect you.*${S.pc.race==='hollowkin'?' *Not even your moth.*':''}${fl('hesper')?' *Hesper, on your shoulder, is in the glass: a moth flapping beside nothing at all. "Oh," he says, very quietly. "Oh, I see."*':''}`,
 on:()=>{sf('saw_nobody');lore('draft')},xp:60,
 o:[{t:`*Touch the glass.*`,go:'touch'},{t:`*Step away.*`,go:'END'}]},
touch:{t:`*The glass is warm, like skin. Behind it, the room fades, and you see grey water, a small island, and a knight in armour standing guard over something small. He turns toward you. He has no face either: only the polished inside of his helmet, reflecting nothing.*

*He raises a gauntlet, as if in greeting. As if to someone he has been waiting for.*`,xp:40,o:[{t:`*Step away.*`,go:'END'}]}
};

// ---------------- LESSER ASHBY: THE NAMELESS BOY ----------------
DLG.nameless = {
entry:()=>fl('boy_named')?'after':'start',
after:{t:()=>`*${fl('boy_named')} sits in the mud drawing. Not himself any more. A whole street: houses, smoke, a woman at a door calling a name. His name. He looks up and grins.* "It works! People keep nearly saying it."`,o:[{t:`*Leave him drawing.*`,go:'END'}]},
start:{t:`*In the middle of the forgotten village a boy of about eight sits in the grey mud, drawing with a stick. He has drawn himself. Beside himself he has drawn a girl, a little older, with spectacles and a pen. He draws her every few minutes, wipes her out, and draws her again, a little older each time.*

"Hello. Are you from the war? Everyone here's waiting for the war to come home." *He doesn't look up.* "I haven't got a name. Nobody gave me one. You don't, when you're not born."`,
 o:[{t:`"Who's the girl?"`,go:'girl'},{t:`"Where are we?"`,go:'where'},{t:`*Leave him to his drawing.*`,go:'END'}]},
where:{t:`"Lesser Ashby. Everyone forgot it, so it came here. The men went off to fight Ashby about a well, years and years ago, and the women wait at the doors." *He shrugs.* "Nobody came back. So nobody remembers to stop waiting. It's very polite here."`,on:()=>{sf('ashby_known');lore('ashby');if(qs('soldier')>=10&&qs('soldier')<20)sq('soldier',20)},xp:30,o:[{t:`*Return.*`,go:'start'}]},
girl:{t:`"My sister. She draws me, up there. Every year she draws me a year older, so I get to grow up." *He touches the drawing.* "She's stopped lately. I think she's lost. I've got her Reason: the drawing she made first, when she was eight. It fell down here when she forgot herself. It's why she draws." *He hugs his knees.* "I'd give it to someone who'd take it to her. But they'd have to give me something. Fair's fair."`,
 o:[{t:`"What do you want?"`,go:'want'}]},
want:{t:`"A name." *He says it very simply.* "Just one. Anything. I'll keep it forever. Down here, if you've got a name, you can almost be remembered."`,
 o:[{t:`"Tam."`,do:()=>sf('boy_named','Tam'),go:'named'},
    {t:`"Wren."`,do:()=>sf('boy_named','Wren'),go:'named'},
    {t:`"Orrin. It means 'pale river'."`,do:()=>sf('boy_named','Orrin'),go:'named'},
    {t:()=>`"${S.pc.name}. You can have mine. I'm not sure I'm using it right anyway."`,do:()=>{sf('boy_named',S.pc.name);sf('gave_name')},go:'named'},
    {t:`*Testify: "Your name is the one your sister has been trying to draw for fifty years."*`,req:{cls:'witness'},do:()=>sf('boy_named','Ysmay\'s Brother'),go:'named'}]},
named:{t:()=>`*He says it to himself. "${fl('boy_named')}." Again. "${fl('boy_named')}." Each time he says it a little more colour comes into the drawing in the mud, until the girl with spectacles is smiling.*

"Thank you." *He digs in the mud under his drawing and brings out a scrap of paper, folded many times, and gives it to you.* "Tell her I've got a name now. Tell her she can stop drawing me if she's tired. She won't, though."${fl('gave_name')?'\n\n*Something in you feels lighter when you walk away, and a little less certain how to sign things.*':''}`,
 on:()=>{give('ysreason');sf('ashby_known');lore('ashby')},xp:200,o:[{t:`*Take Ysmay's Reason.*`,go:'END'}]}
};
DLG.ashbynote = {
start:{t:`*A ledger nailed to the door of the village hall, its pages soft as felt with damp. The Roll of Lesser Ashby. The men who went to the War of the Two Wells: forty-one names, and after each, in a woman's hand, the same word: Waiting.*

*The last page, in the same hand, much later: "The war is over, someone says. Nobody knows who won. We are still waiting. It's what we know how to do."*

*Pinned to it, a scrap: "If anyone sees Sergeant Ninety of Ashby, the other side, tell him we don't hate him any more. We've forgotten how."*`,
 on:()=>{sf('ashby_known');lore('ashby');if(qs('soldier')>=10&&qs('soldier')<20)sq('soldier',20)},xp:50,o:[{t:`*Step back.*`,go:'END'}]}
};

// ---------------- THE FERRYMAN OF UNSAID THINGS ----------------
DLG.ferryman = {
entry:()=>fl('ferry_paid')?'paid':'start',
paid:{t:`*The Ferryman taps his pole on the grey water.* "Paid is paid. Climb in."`,o:[{t:`*Cross to the island.*`,do:()=>sf('on_island'),go:'GOTO:ferry2'},{t:`*Not yet.*`,go:'END'}]},
start:{t:`*A flat-bottomed boat rocks at the edge of the grey mere. In it stands a tall, stooped figure in a coat stitched from letters: envelopes, postcards, notes. None of them stamped. His face is hidden by a brim of sodden paper.*

"The Ferryman of Unsaid Things. I cross the Mere of Faces, to the island and back." *He holds out a hand.* "The fare is something you never said. Out loud. To anyone."`,
 o:[{t:`"I'm frightened. I've been frightened since the letter came."`,do:()=>sf('fare','afraid'),go:'fare'},
    {t:`"I don't think I'm real."`,do:()=>sf('fare','real'),go:'fare'},
    {t:`"I wish someone had come with me."`,if:()=>!fl('hesper'),do:()=>sf('fare','alone'),go:'fare'},
    {t:`"Hesper, I'm glad you're here. I'd never tell you that."`,if:()=>fl('hesper'),do:()=>sf('fare','hesper'),go:'fare'},
    {t:`"I've never told anyone what I remember of my mother, because I think it's painted on."`,if:()=>fl('draft_known')||fl('gave_mother'),do:()=>sf('fare','mother'),go:'fare'},
    {t:`*Say nothing.*`,go:'END'}]},
fare:{t:()=>`*You say it. The words leave your mouth and do not drift on the wind as words should; they fall into the Ferryman's open hand as a folded slip of paper. He tucks it into his coat among all the others.*${fl('fare')==='hesper'?'\n\n*Hesper is silent for a full minute, which has never happened before. Then: "Well," he says, in a very small voice. "Well. Likewise. Don\'t tell anyone."*':''}

"Paid," *says the Ferryman.* "That one was heavy. Good. Light ones sink the boat."`,
 on:()=>sf('ferry_paid'),xp:80,o:[{t:`*Cross to the island.*`,do:()=>sf('on_island'),go:'GOTO:ferry2'},{t:`*Not yet.*`,go:'END'}]}
};
DLG.ferry2 = {
start:{t:`*The ferry waits at the island's edge, the Ferryman leaning on his pole, reading one of the unsaid things in his coat and smiling slightly.*`,
 o:[{t:`*Cross back.*`,do:()=>sf('on_island',0),go:'GOTO:ferryman'},{t:`*Not yet.*`,go:'END'}]}
};

// ---------------- SIR NOBODY ----------------
DLG.sirnobody = {
entry:()=>fl('nobody_peace')?'peace':'start',
peace:{t:`*Sir Nobody kneels on his island, polishing his helmet. For the first time, faintly, something in it reflects back: a little sky.* "Somebody," *he says, trying out the word.* "Still strange in the mouth."`,o:[{t:`*Salute him.*`,go:'END'}]},
start:{t:`*On the island stands a knight in grey plate, perfectly still, on guard over nothing, or over something very small: a drafting pen, stuck nib-down in the turf like a sword in a stone. When he turns his head, the inside of his helmet is empty, polished, and reflects nothing at all.*

"Halt. I am Sir Nobody, of the Kingdom that Wasn't. Nobody passes Nobody." *A pause.* "That is a joke. I have had a great deal of time to make it."`,
 o:[{t:`"Who are you, really?"`,go:'who'},
    {t:`"I need that pen. It's Ysmay Orrow's."`,go:'pen'},
    {t:`"I've seen a mirror that shows nobody. It showed me."`,if:()=>fl('saw_nobody'),go:'kin'},
    {t:`*Name him: "You were the knight of a kingdom someone mapped out of existence."*`,req:{cls:'witness'},go:'kin'},
    {t:`*Draw your weapon.* "Then we fight for it."`,go:'FIGHT'},
    {t:`*Leave.*`,go:'END'}]},
who:{t:`"A knight. Of a kingdom that was going to be founded, on a hill north of Ashby, by a family who never quite got around to it. I was going to be its first champion." *The empty helmet tilts.* "Then the Cartographer of Absences mapped the hill as it truly was: empty, and her map was so true that the might-have-been of us all went out like a lamp. I came here. I took her pen, so she could never map anyone else away."`,xp:40,o:[{t:`*Return.*`,go:'start'}]},
pen:{t:`"She left it with me. Or I took it. I forget, it's been sixty years." *His gauntlet rests on his sword hilt.* "Why should I give it back, so she can rub out somebody else?"`,
 o:[{t:`"She doesn't rub things out. She draws what's missing. She'd draw you, if you let her."`,chk:['persuade',15,'give','nogive']},
    {t:`"Because I am somebody to you. I can see you. Right now."`,chk:['persuade',13,'give','nogive']},
    {t:`"Because I'll take it, Sir Knight."`,chk:['intimidate',17,'give','nogive']},
    {t:`*Fight him for it.*`,go:'FIGHT'}]},
nogive:{t:`"No." *He draws his sword. It reflects nothing either.* "Nobody passes Nobody."`,o:[{t:`*Fight.*`,go:'FIGHT'},{t:`*Back away.*`,go:'END'}]},
kin:{t:`*The knight goes very still. Then, slowly, he lifts off his helmet. There is no head underneath. There is only a faint shimmer, like the air above a road in summer.*

"Then you're one of us. A might-have-been." *He sounds almost happy.* "No, you're more. You walk about up there. People see you." *He sinks to one knee.* "Take the pen. And take this, from one nobody to another: the Oath of Nobody. Swear it, and for a moment nothing can strike you, because there's no one there to strike."`,
 on:()=>{give('yspen');learn('oath');sf('nobody_peace')},xp:300,o:[{t:`*Take the pen.*`,go:'END'}]},
give:{t:`*He is silent so long you think he hasn't heard. Then he pulls the pen out of the turf and holds it out to you, hilt-first, the way a knight surrenders a sword.*

"Somebody." *His voice is rough.* "Nobody has ever called me that." *He straightens.* "Go on, then. Take her pen back. And... take this. The Oath of Nobody. It's all a knight of nothing has to give."`,
 on:()=>{give('yspen');learn('oath');sf('nobody_peace')},xp:300,o:[{t:`*Take the pen.*`,go:'END'}]}
};

// ---------------- THE ATLAS TOWER ----------------
DLG.towerdoor = {
start:{t:()=>{const n=has('ysname'),p=has('yspen'),r=has('ysreason');return `*Where the Atlas Tower should be, there is only fog shaped like a tower, and in the fog a door-shaped place where the fog is a little thinner. Nothing you push against is there to push.*

*Something remembers this place, very faintly. Not enough.*

${n?'*Ysmay\'s Name is warm in your pocket.*':'*You need her Name. (The Archivist of Lost Names.)*'}
${r?'*Ysmay\'s Reason rustles in your hand.*':'*You need her Reason. (Lesser Ashby, to the south-west.)*'}
${p?'*Ysmay\'s Pen is still wet.*':'*You need her Pen. (An island in the Mere of Faces; the Ferryman crosses it.)*'}`},
 on:()=>{if(qs('main')>=45&&qs('main')<48)sq('main',48)},
 o:[{t:`*Remember her: hold up her Name, her Reason and her Pen.*`,if:()=>has('ysname')&&has('yspen')&&has('ysreason'),go:'open'},{t:`*Step back.*`,go:'END'}]},
open:{t:`*You say her name: Ysmay Orrow, and unfold the drawing of a boy beside a brother who was never born, and hold up her bone pen. And you remember her: not as you've seen her, because you never have, but as the maps showed her, an old woman drawing with her eyes shut so as to see what isn't there.*

*The fog takes the shape of stone. The stone takes the shape of a tower. A heavy wooden door, much repaired, swings open on a room full of maps, and a woman at a drafting table, who looks up, startled, as though she had heard her own name for the first time in a long while.*`,
 on:()=>{take('ysname');take('yspen');take('ysreason');sf('tower_open');sq('main',55)},xp:400,o:[{t:`*Go in.*`,go:'END'}]}
};

// ---------------- NOTES ----------------
DLG.note_cauld = {
start:{t:`*Scratched into a long thigh-bone set in the wall, in a careful, slanting hand:*

*"Lord of the Register, I have copied eleven thousand names this year and lost four thousand to the worms. Let me keep up. Let me never stop. If I die, let me die copying, and if I stop copying, let me not notice. A. C."*

*Underneath, much fresher, the same hand: "Prayer answered. Slightly too literally."*`,xp:20,o:[{t:`*Step back.*`,go:'END'}]}
};
DLG.note_hush = {
start:{t:`*A letter, unsealed, lying on a stone in the marsh as if someone set it down to tie a shoe and never came back. It is addressed To Whoever Finds This.*

*"I meant to write to you for years. I'm sorry I didn't. I thought there would be more time, and then there wasn't, and then I didn't know where you'd gone. I hope you're well. I hope someone remembers your birthday. I did, every year. I just never said. Your friend."*

*There is no name on it, from or to. The wind turns the page, and it is blank on the other side, and then it is gone.*`,xp:30,o:[{t:`*Watch it go.*`,go:'END'}]}
};

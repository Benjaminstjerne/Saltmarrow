// ===== PARLEY: ways out of a fight that do not end in a body =====
// Opened from the combat bar ("Parley"). Uses CB.* helpers from combat.js and MG minigames.
const PF=()=>CB.cur;
const queenWin=()=>{const f=PF();CB.spare(f,'The Ink-Queen sinks into her own black pool, full at last.');sq('ink',100);sf('queen_sated');toast('The names bleed back out as grey ink.')};
const watcherWin=()=>{const f=PF();CB.spare(f,'The vast eye closes.');sf('watcher_dead');sf('watcher_closed');sq('main',75);setTimeout(()=>showBanner('The eye closes','The way into the god is clear.'),400)};

DLG.p_queen={
start:{t:`*Between the heaves of her body you hear it: the Ink-Queen is mouthing names. Ten thousand epitaphs, eaten and half-digested, and she is trying to say them all at once. She cannot finish a single one.*

*It occurs to you that she is not hungry. She is choking.*`,
 o:[{t:`*Say the names back to her, in order, so she can finish them.*`,do:()=>CB.game('echo',{title:'The Epitaphs',text:'She mouths the strokes of old names. Say them back, in the same order.',listen:'She mouths…',answer:'Your turn.',win:'She finishes a name. Then another. Then all of them.'},()=>CB.openAt('p_queen','sated'),f=>{CB.punish(f,roll(2,4),'You lose the thread. She spits ink in your face.')}),go:'END'},
    {t:`"The records you ate were copies. The originals are still upstairs."`,chk:['lore',15,'lie_w','lie_f'],retry:1},
    {t:`*Keep fighting.*`,go:'END'}]},
sated:{t:`*Name by name, the Ink-Queen empties. The grey worms slide off her like wet paper. What is left is small and white and very tired, and it curls up in the bottom of the black pool and goes to sleep.*

*Somewhere up in the city, a clerk will find a ledger page that has words on it again.*`,on:queenWin,xp:200,o:[{t:`*Let her sleep.*`,go:'END'}]},
lie_w:{t:`*The Ink-Queen stops. Ten thousand names, and none of them real? She heaves once — and then, like any creature told its meal was paper, she simply loses interest. She sinks.*`,on:queenWin,xp:150,o:[{t:`*Step back.*`,go:'END'}]},
lie_f:{t:`*She does not believe you. She can taste the originals on your breath.*`,o:[{t:`*Fight.*`,go:'END'}]}};

DLG.p_watcher={
start:{t:`*The eye does not speak. It* looks. *But there is a mind behind the looking, very far away, curious the way a child is curious about an anthill.*

*It has never been looked back at.*`,
 o:[{t:`*Look back. Do not blink.*`,do:()=>CB.game('stare',{title:'Hold its gaze',text:'Tap when your gaze sits inside the pupil.',good:'It flinches. You do not.',bad:'You blink. The sand hisses.',win:'The eye blinks.',need:3,lives:3},()=>CB.openAt('p_watcher','closed'),f=>{CB.punish(f,roll(2,6),'Its attention goes through you like cold water.');S.pc.will=Math.max(0,S.pc.will-2);hud()}),go:'END'},
    {t:`"There is nothing here for you. A dreaming god and some fishermen. Go home."`,chk:['lore',16,'home_w','home_f'],retry:1},
    {t:`*Keep fighting.*`,go:'END'}]},
closed:{t:`*For a long moment nothing happens. Then the Lidless Watcher does something it has never done in all the ages it has been looking at things.*

*It blinks.*

*And having blinked, it seems to lose its place. The great eye drifts upward, unfocused, and closes like a door in a house where someone has just remembered they left the kettle on.*`,on:watcherWin,xp:300,o:[{t:`*Breathe.*`,go:'END'}]},
home_w:{t:`*You tell it, as plainly as you can. A small god, dreaming. Fish. Rain. A city of bone. Nothing worth the trouble of Outside.*

*The eye considers this for a very long time. Then, almost politely, it closes.*`,on:watcherWin,xp:250,o:[{t:`*Breathe.*`,go:'END'}]},
home_f:{t:`*It does not believe you. It has seen too much of you already.*`,o:[{t:`*Fight.*`,go:'END'}]}};

DLG.p_salt={
start:{t:`*Even as you fight, her children hold on to you, cold hands, cold faces pressed to your warmth. The Salt-Mother is humming to them — a drowned lullaby, four notes, over and over.*`,
 o:[{t:`*Hum the lullaby back to her.*`,do:()=>CB.game('echo',{title:'The Lullaby',text:'Four notes from the bottom of the sea. Hum them back.',listen:'She hums…',answer:'Hum.',win:'The children loosen their grip.'},f=>CB.handoff(f,'saltmother','rest'),f=>CB.punish(f,roll(2,4),'Your voice cracks. The children grip tighter.')),go:'END'},
    {t:`*Lower your weapon. Show her how to sleep.*`,chk:['medicine',15,'med_w','med_f'],retry:1},
    {t:`*Give her the Living Marrow.*`,if:()=>has('marrow'),do:()=>CB.handoff(PF(),'saltmother','marrow'),go:'END'},
    {t:`*Keep fighting.*`,go:'END'}]},
med_w:{t:`*You lower your blade, very slowly, and you breathe — long and slow, the way you would for a frightened child. One by one, the cold hands let go.*`,o:[{t:`*Go on.*`,do:()=>CB.handoff(PF(),'saltmother','rest'),go:'END'}]},
med_f:{t:`*They are too cold, and you are too warm, and too afraid.*`,o:[{t:`*Fight.*`,go:'END'}]}};

DLG.p_abbot={
start:{t:`*Between blows the Bone-Abbot speaks, quite calmly, as if continuing a lecture.* "You could still answer, you know. I'd prefer it. Good bones are hard to come by.

The living owe the dead their names. What do the dead owe the living?"`,
 o:[{t:`"Nothing."`,go:'wrong'},{t:`"Their memories."`,go:'wrong'},{t:`"Room."`,do:()=>CB.handoff(PF(),'abbot','yes'),go:'END'},{t:`"A good example."`,go:'wrong'},
    {t:`"There really is a boy this time. Look at me."`,if:()=>qs('kesh')>=10&&qs('kesh')<100,chk:['persuade',15,'boy_w','wrong'],retry:1},
    {t:`*Keep fighting.*`,go:'END'}]},
boy_w:{t:`*The Abbot looks at you for a long time with no eyes at all.* "...Yes. I see it. There is." *A hundred borrowed bones settle.*`,o:[{t:`*Go on.*`,do:()=>CB.handoff(PF(),'abbot','yes'),go:'END'}]},
wrong:{t:`"No." *He sounds genuinely sorry.* "Then we continue."`,o:[{t:`*Fight.*`,go:'END'}]}};

DLG.p_nobody={
start:{t:`*Sir Nobody stands in the shallows, lance lowered, empty helm turned toward you. He fights beautifully. He fights like a story. It is only that no one remembers which one.*`,
 o:[{t:`*Tell him his story — the one you've pieced together.*`,chk:['lore',14,'story_w','story_f'],retry:1},
    {t:`*Answer him as a knight would: one clean pass. Strike true.*`,do:()=>CB.game('stare',{title:'The Tilt',text:'Your point must cross the slit of his visor. Tap as it does.',good:'Steel rings on steel.',bad:'You glance off his shield.',win:'Your lance touches his visor — and stops. He bows.',need:3,lives:2},f=>CB.handoff(f,'sirnobody','give'),f=>CB.punish(f,roll(2,6),'His lance takes you full in the chest.')),go:'END'},
    {t:`*Keep fighting.*`,go:'END'}]},
story_w:{t:`*You tell it badly, out of order, and with a lot of "I think" in it. He listens with his whole empty armour. When you finish he lowers his lance until its tip touches the water.*`,o:[{t:`*Go on.*`,do:()=>CB.handoff(PF(),'sirnobody','give'),go:'END'}]},
story_f:{t:`*You get it wrong. Not his story. Someone else's. The helm turns away.*`,o:[{t:`*Fight.*`,go:'END'}]}};

DLG.p_teethe={
start:{t:`*Mr. Teethe sidesteps your swing and adjusts his cuffs.* "Tsk. Violence. So very *unbillable*. Shall we settle this like civilised creatures?" *A deck of cards appears in his long fingers.* "Higher or lower. Four in a row and I yield the book. Miss, and I keep a tooth. Fair's fair."`,
 o:[{t:`"Deal."`,do:()=>CB.game('hilo',{title:'Higher or Lower',text:'He turns a card. Higher or lower?',good:'He clicks his tongue.',bad:'Something small and white is pulled from your mouth.',win:'He pays. He hates paying.',need:4,lives:2},f=>CB.handoff(f,'teethe','riddle_w'),f=>{CB.punish(f,roll(1,6),'Mr. Teethe pockets a tooth. Yours.');chits(-Math.min(S.chits,10))}),go:'END'},
    {t:`"Here. Thirty chits. Go away." *(30 chits)*`,if:()=>S.chits>=30,do:()=>{chits(-30);CB.spare(PF(),'Mr. Teethe bites the coin, smiles, and steps back into his own shadow.')},go:'END'},
    {t:`*Keep fighting.*`,go:'END'}]}};

DLG.p_draft={
start:{t:`*The Other Draft moves when you move. Strikes when you strike. It is you, crossed out, and it has had a long time to practise being you.*

*It is copying you. You could copy it back.*`,
 o:[{t:`*Mirror it. Exactly.*`,do:()=>CB.game('echo',{title:'Mirror',text:'It moves. Move as it moved.',listen:'It moves…',answer:'Now you.',win:'For one breath you are the same draft.'},f=>CB.handoff(f,'draft','talk_w'),f=>CB.punish(f,roll(2,6),'You are a fraction late. It is not.')),go:'END'},
    {t:`"We were written by the same hand. Neither of us was finished."`,chk:['persuade',16,'same_w','same_f'],retry:1},
    {t:`*Keep fighting.*`,go:'END'}]},
same_w:{t:`*It stops. For the first time it does something you did not do first: it lowers its arms.*`,o:[{t:`*Go on.*`,do:()=>CB.handoff(PF(),'draft','talk_w'),go:'END'}]},
same_f:{t:`*It says the same words back to you, one beat early, and smiles your smile.*`,o:[{t:`*Fight.*`,go:'END'}]}};

DLG.p_tally={
start:{t:`*The Tallyman's notched rod stops mid-swing. Its iron face tilts. A small door in its chest opens on a ledger.*

"ACCOUNT?"`,
 o:[{t:`"Settle it." *(25 chits)*`,if:()=>S.chits>=25,do:()=>{chits(-25);CB.spareGroup(PF(),'The Tallymen make a mark, close their chests, and walk away in step.');rep('ledger',1)},go:'END'},
    {t:`"Look me up. My account is in good standing."`,req:{rep:{ledger:3}},do:()=>CB.spareGroup(PF(),'Pages flick. "ACCOUNT IN GOOD STANDING. PROCEED." The Tallymen step aside.'),go:'END'},
    {t:`"Check your figures. I'm already listed as dead."`,chk:['persuade',14,'dead_w','dead_f'],retry:1},
    {t:`*Keep fighting.*`,go:'END'}]},
dead_w:{t:`*Pages flick. A long pause. "...DECEASED PARTIES ARE NOT BILLABLE." It closes its chest with an offended clang and walks away. The others follow.*`,on:()=>CB.spareGroup(PF()),xp:40,o:[{t:`*Watch them go.*`,go:'END'}]},
dead_f:{t:`"YOU ARE BREATHING. BREATHING IS BILLABLE."`,o:[{t:`*Fight.*`,go:'END'}]}};

DLG.p_acolyte={
start:{t:`*The drowned acolyte is singing as it fights — a hymn with water in it. It keeps stopping on the same phrase, as if it has forgotten how it goes on.*`,
 o:[{t:`*Sing the phrase back to it.*`,do:()=>CB.game('echo',{title:'The Hymn',text:'Sing it back, note for note.',listen:'It sings…',answer:'Sing.',win:'The hymn closes, the way a door closes.',rounds:[3,4]},f=>{CB.spareGroup(f,'The acolytes bow their heads and sink back into the water, satisfied.');rep('choir',1)},f=>CB.punish(f,roll(1,6),'Wrong note. Water fills your mouth.')),go:'END'},
    {t:`"I am promised to the Choir. Let me pass."`,req:{rep:{choir:3}},do:()=>CB.spareGroup(PF(),'The acolytes recognise something in your voice. They sink back into the water.'),go:'END'},
    {t:`*Keep fighting.*`,go:'END'}]}};

DLG.p_forget={
start:{t:`*A coat with nobody inside it. It reaches for you not to hurt you, you realise, but the way a drowning man reaches for a rope. Someone has to remember it.*`,
 o:[{t:`*Look at it properly. Notice it. Say what you see.*`,chk:['lore',13,'seen_w','seen_f'],retry:1},
    {t:`"I see you. You were someone."`,chk:['persuade',13,'seen_w','seen_f'],retry:1},
    {t:`*Keep fighting.*`,go:'END'}]},
seen_w:{t:`*A patched elbow. A ticket stub in the pocket, for a ferry that ran once a week. A smell of oranges. You say it all out loud, and the coat goes still, and then it simply folds itself up on the ground, empty and at peace.*`,on:()=>CB.spare(PF(),'The Forgetting is remembered, and is gone.'),xp:40,o:[{t:`*Leave it folded.*`,go:'END'}]},
seen_f:{t:`*You look, and see only a coat. It sees you seeing only a coat.*`,o:[{t:`*Fight.*`,go:'END'}]}};

CB.openAt=(dlg,node)=>{setTimeout(()=>{if(DLGST)closeDlg();openDlg(dlg,CB.cur);showNode(node)},60)};

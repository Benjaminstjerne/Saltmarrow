// ===== ECHOES: the city notices what you did, in the street and in the moment =====
// Talk, notices and small changes for deeds the world did not yet comment on, and Hesper's word right after a big one.
// New ids and flags only; loaded after the engine so it can listen to quest changes.

REACT.NEWS.push(
  [()=>qs('hesper')===100,["There's a moth on Lantern Row that talks. Talks back, too. Somebody let it out of a lamp.","The poet's lamp on Lantern Row has gone dark. Best night's sleep the street's had in years."]],
  [()=>qs('lusk')===101,["Have you read the Lusk file? Pasted up by the tavern. The Ledger 'corrected' a clerk for counting right.","They're calling it the four hundred and thirteenth rib now. Everyone's counting."]],
  [()=>qs('lusk')===100||qs('lusk')===102,["Old Lusk's glass is empty at the Second Wind. First time in thirty years. Oddny cried."]],
  [()=>qs('saint')===100,["The glass saint walked into the sea. Fishermen say she's standing on the bottom, out past the Brow, shining."]],
  [()=>qs('saint')===101,["They've got that glass saint chained in the chapel again. She doesn't ask any more. That's worse."]],
  [()=>qs('mary')===100,["The Patient Mary stopped ringing her bell at night. Somebody said the crew's names out loud, all nineteen."]],
  [()=>qs('jem')===100,["Sallow Jem's off the drink. Says he heard the gap in the song. Won't say what's in it. Just smiles."]],
  [()=>qs('pell')===100,["Old Ama's been singing a nursery prayer all week. Some baby god. She says he's doing much better."]],
  [()=>qs('face')===100,["Corvin's got his face back. He's been staring at puddles all week."]],
  [()=>qs('face')===101,["I saw Corvin's face at the market. Corvin wasn't behind it. Gave me a turn."]],
  [()=>!!fl('edda_woke'),["The woman in the rib on Brine Row woke up! Asked for tea, they say. Then she asked what year it was and wept."]],
  [()=>!!fl('edda_choir'),["The Choir took the sleeper out of the rib on Brine Row, in a procession. She didn't wake for it."]],
  [()=>!!fl('edda_ledger'),["The Ledger's put the rib on Brine Row under guard. Charging a chit a look at the sleeping woman."]],
  [()=>!!fl('queen_sated'),["The catacomb clerks swear the ink's stopped eating the records. Something down there is full."]],
  [()=>!!fl('abbot_done')&&!fl('abbot_killed'),["The Bone-Abbot finally went off duty. Three hundred years. The monks gave him a cake shaped like a bell."]],
  [()=>qs('main')>=55,["The Cartographer's shop on Lantern Row had its lamps lit last night. Nobody's been in there in a year."]],
  [()=>S.f.faction==='ledger'&&qs('main')>=65,["The Ledger's saying you're working for them now. They're saying it very loudly, in writing."]],
  [()=>S.f.faction==='choir'&&qs('main')>=65,["The Choir's been singing your name at service. Slightly flat."]],
  [()=>S.f.faction==='unwritten'&&qs('main')>=65,["Calla's lot are saying you're one of them now. You don't look like you'd own a pamphlet."]],
  [()=>S.f.faction==='ysmay'&&qs('main')>=65,["They say you went your own way into the god. Map in one hand. Nobody's blessing."]]);

// small visible changes
const ENTS5={
  saltmarrow:[
    {x:34,y:35,id:'r_faction',kind:'thing',n:'A Fresh Notice',spr:'sign',talk:'r_faction',when:()=>!!S.f.faction&&qs('main')>=65},
    {x:57,y:16,id:'r_lusksheet',kind:'thing',n:'Pasted Pages',spr:'scribble',talk:'r_lusksheet',when:()=>qs('lusk')===101},
    {x:30,y:16,id:'r_tpost',kind:'thing',n:'A Poster',spr:'scribble',talk:'r_tpost',when:()=>qs('wellclerk')===104},
    {x:48,y:9,id:'r_cartlit',kind:'thing',n:"The Cartographer's Window",spr:'glow',talk:'r_cartlit',when:()=>qs('main')>=55}],
  shore:[
    {x:40,y:26,id:'r_marycandles',kind:'thing',n:'Nineteen Candles',spr:'candles',talk:'r_marycandles',when:()=>qs('mary')===100},
    {x:55,y:15,id:'r_saintlight',kind:'thing',n:'A Light Under the Water',spr:'glow',talk:'r_saintlight',when:()=>qs('saint')===100}]};
for(const k in ENTS5)REACT.ENTS[k]=(REACT.ENTS[k]||[]).concat(ENTS5[k]);

DLG.r_faction={start:{t:()=>({ledger:`*A Ledger proclamation, nailed square and level:* BY ORDER. *Below that your name, spelled correctly, which is somehow the most threatening part, and the words:* ACTING ON BEHALF OF THE COUNT. *Someone has added a small moth in the corner. Someone always does.*`,
   choir:`*A strip of wet blue cloth has been tied to the post, the way the Choir marks a house that has given a son to the sea. Your name is stitched on it in white thread. It is still damp. It is always damp.*`,
   unwritten:`*A printed sheet, the ink still smudgy:* THE STRANGER IS WITH US. THE STRANGER WAS ALWAYS WITH US. THE STRANGER HAS NOT BEEN ASKED. *Underneath, in pencil:* "meeting thursday, bring soup".`,
   ysmay:`*A map has been pinned to the post. It shows the Skull-Shore, the Brow, and a door no other map has. Somebody has written beside the door, in a small neat hand:* someone went this way. *There is no signature. There doesn't need to be.*`})[S.f.faction]||'*A notice. The rain has had most of it.*',o:[{t:`*Leave it up.*`,go:'END'}]}};
DLG.r_lusksheet={start:{t:`*The Unwritten have pasted the Lusk file up page by page along the wall, so you can walk down it like a corridor. People are doing exactly that, slowly, with their lips moving. At the last page, the order to "correct the clerk", someone has left a glass of beer, untouched.*`,o:[{t:`*Read it again, from the start.*`,go:'END'}]}};
DLG.r_tpost={start:{t:`*The tide-tax page, printed fifty times and pasted fifty times, two columns and a heavy initial T. Somebody has drawn a crown on the T. Somebody else has drawn a noose. A third person has written underneath, very neatly:* approved.`,o:[{t:`*Leave it.*`,go:'END'}]}};
DLG.r_cartlit={start:{t:`*The Cartographer's window is lit. Inside, nobody. On the drafting table a map of Saltmarrow is spread out, and on it, in fresh ink, somebody has started marking where things are missing. The ink is still wet. The chair is still warm.*`,o:[{t:`*Leave it lit.*`,go:'END'}]}};
DLG.r_marycandles={start:{t:`*Nineteen candle-stubs pushed into the wet sand in a ragged line, each with a name scratched next to it with a fingernail. The tide has had three of them already. Nobody has relit those. Nobody needs to; the names are said.*`,o:[{t:`*Read the names.*`,xp:10,go:'END'}]}};
DLG.r_saintlight={start:{t:`*Far out past the breakers, under the water, something gives off a pale green light, steady as a lamp on a desk. When the swell lifts you can almost see a shape in it, standing, looking out to sea. She asked to see it. She is seeing it.*`,o:[{t:`*Watch a while.*`,xp:10,go:'END'}]}};

// ---- in the moment: Hesper's word straight after something big ----
const HES_NOW={
  'wellclerk:100':"In irons, in the market, in front of everyone. I'm going to write a ballad. It's going to be terrible and everyone's going to sing it.",
  'wellclerk:101':"Quietly, to the Magistrate. Hm. I've always found 'quietly' does a lot of work in this city.",
  'wellclerk:102':"That acolyte didn't do it. You know he didn't do it. I'm just saying it out loud so one of us has.",
  'wellclerk:103':"Sixty chits. You know what Sefton's life was worth now, to the chit. I hope it was a round number.",
  'wellclerk:104':"A T. on every wall. You do realise the T. has friends? Big ones. With seals.",
  'ada:100':"Did you see her face when she said Bett's name? I'm putting that in a poem. Not a sad one. A short one.",
  'ada:101':"We were right there. We were right THERE. Don't talk to me for a bit. I mean it. Five minutes.",
  'wenna:100':"She's going to go back and sing worse, on purpose, to their faces. I love her. I love her already.",
  'wenna:102':"You let them. I watched you let them. I'm a moth, I can't do anything. What's your excuse?",
  'lusk:100':"He finished the drink. Thirty years he's been looking at that glass. I'd have finished it for him if anyone had asked.",
  'saint:100':"She walked into the sea and kept walking. That's the most religious thing I've ever seen, and I've been to a lot of readings.",
  'kesh:100':"His hands are hands again. I think I need to sit down. On something. On you.",
  'face:101':"You're wearing his FACE. It's a nice face! It's just... his.",
  'mary:100':"Nineteen names. I counted. I always count at funerals, it's a nervous thing."};
{const _sq=sq;sq=function(id,n){const old=(S&&S.q[id])||0;_sq(id,n);if(!S||(S.q[id]||0)===old)return;const l=HES_NOW[id+':'+n];if(l)banter(l)}}

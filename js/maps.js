// ===== MAPS =====
// tiles: . cobble , ash : plank ~ water = bridge # stone R rib H shelf F fleshwall
//        m marsh f flesh o bone g grave-dirt
// props: T tree L lamp S grave P pillar b bones c crate w well X tentacle M statue Y mirror
// anything else = mark -> ents[char]
const TILE = {
  '.':{f:'cobble'}, ',':{f:'ash'}, ':':{f:'plank'}, '~':{f:'water',block:1}, '=':{f:'bridge'},
  'm':{f:'marsh'}, 'f':{f:'flesh'}, 'o':{f:'bone'}, 'g':{f:'dirt'},
  '#':{w:'stone'}, 'R':{w:'rib'}, 'H':{w:'shelf'}, 'F':{w:'fleshw'}
};
const PROP = {T:'tree',L:'lamp',S:'grave',P:'pillar',b:'bones',c:'crate',w:'well',X:'tentacle',M:'statue',Y:'mirror'};

const MAPS = {
saltmarrow:{
  n:'Saltmarrow — the Rib Quarter', floor:'.', amb:62, light:5.4, wind:1, bg:'ribs', parts:'ash', music:'city',
  rows:[
'##################################',
'#gggggggggg#P..P#..L....L....L...#',
'#gSggSggSgg#....#..............L.#',
'#ggggg9gggg#.0..#.....!...*.3....#',
'#gSggTggSgg#....#..L.......L.....#',
'#ggggggggggg....######..##########',
'#gSgg1g2gSgg.......L...........,,#',
'#ggggggggggg..................,T,#',
'######.######...R.......R......,,#',
'#,,,,,...........................#',
'#,T,,....L........M.....$.......L#',
'#,,,,...........?.........%.....,#',
'#######.......8..w..4..........,,#',
'#..c..#.............7...........,#',
'#.....#.....R.......L.....R..###.#',
'#..5..:..........................#',
'#.....#.......,,,......#####.....#',
'###:###.......,T,......#.6.#.....#',
'#.^............,.......#.c.:.....#',
'#~~~~~~~~~=~~~~~~~~~~~~~~~~~=~~~~#',
'#~~~~~~~~~=~~~~~~~~~~~~~~~~~=~~~~#',
'#::::::c::=::::::&::::::::::=::c:#',
'#:::::::::::::@::::::::::::::::::#',
'#:::c::::::::::::::::::c::::::L::#',
'##################################'],
  ents:{
    '@':{kind:'start',id:'dock'},
    '1':{id:'ophel',kind:'npc',n:'Ophel, Gravekeeper',spr:'ophel',talk:'ophel'},
    '2':{id:'mygrave',kind:'thing',n:'A Fresh Gravestone',spr:'grave_new',talk:'grave'},
    '3':{id:'wick',kind:'npc',n:'Wick',spr:'wick',talk:'wick'},
    '4':{id:'kesh',kind:'npc',n:'Mother Kesh',spr:'kesh',talk:'kesh'},
    '5':{id:'tobin',kind:'npc',n:'Tobin',spr:'tobin',talk:'tobin',still:1},
    '6':{id:'teethe',kind:'npc',n:'Mr. Teethe',spr:'teethe',talk:'teethe',foe:'teethe'},
    '7':{id:'corvin',kind:'npc',n:'Corvin',spr:'corvin',talk:'corvin'},
    '8':{id:'ama',kind:'npc',n:'Old Ama',spr:'ama',talk:'ama',still:1},
    '9':{id:'catgate',kind:'portal',n:'Catacomb Gate',spr:'stair',to:'catacombs',at:'up',talk:'catgate'},
    '0':{id:'shrine1',kind:'shrine',n:'Ossuary Lamp-Shrine',spr:'shrine',light:3},
    '!':{id:'hesperlamp',kind:'thing',n:'A Muttering Lamp',spr:'hlamp',talk:'hesper_lamp',light:2.5},
    '$':{id:'lectern',kind:'thing',n:'Lectern of the Ledger',spr:'lectern',talk:'lectern'},
    '%':{id:'quillon',kind:'npc',n:'Quillon Brass',spr:'quillon',talk:'quillon'},
    '&':{id:'hask',kind:'npc',n:'Warden Hask',spr:'hask',talk:'hask'},
    '*':{id:'cartdoor',kind:'thing',n:"The Cartographer's Door",spr:'door',talk:'cartdoor'},
    '?':{id:'jem',kind:'npc',n:'Sallow Jem',spr:'jem',talk:'jem'},
    '^':{id:'coin',kind:'item',item:'coin'}
  }
},
catacombs:{
  n:'The Ossuary Catacombs', floor:'o', amb:34, light:4.8, wind:0.25, bg:'none', parts:'dust', music:'deep',
  rows:[
'##############################',
'#<ooo#oooooo#HHHHHHHHHHHH#####',
'#oooo#ororro#ooooooiooooH#####',
'#oo0oooooooooooooiooooooooH###',
'#oooo#ooroooHoooooooooiooH####',
'######oooooo#HHHoooZooHHHH####',
'#####b##o#########ooo#########',
'#ooooooooooooo1ooooooooooooooo#',
'#o######o#######o#####o######o#',
'#o#bbGooooo#oooooooGoo#oooooo#',
'#o#oooooooo#ooHHHHoooo#ooQoKo#',
'#o#ooGoobbo#ooooooooGo#oooooo#',
'#o###oo#####o#########o##oo###',
'#ooooooooooooooooooooooooooob#',
'###oo##################o###o##',
'#ooooooooC#..........Yooo#ooo#',
'#oobbooooo#.oo.....W..oo.#oPo#',
'#oooooooooooooooooooooooooooo#',
'##############################'],
  ents:{
    '<':{id:'up',kind:'portal',n:'Stair to the Ossuary',spr:'stair',to:'saltmarrow',at:'catgate'},
    '0':{id:'shrine2',kind:'shrine',n:'Bone Lamp-Shrine',spr:'shrine',light:3},
    '1':{id:'cauldwell',kind:'npc',n:'Father Cauldwell',spr:'cauldwell',talk:'cauldwell',ghost:1,light:1.5},
    'r':{kind:'foe',foe:'grinrat'},
    'G':{kind:'foe',foe:'saltghoul'},
    'i':{kind:'foe',foe:'inkworm'},
    'Q':{id:'queen',kind:'foe',foe:'inkqueen'},
    'K':{id:'nest',kind:'chest',n:"The Ink-Queen's Nest",spr:'nest',items:['lantern','marrow','spoon'],chits:40},
    'C':{id:'crypt',kind:'chest',n:'A Pauper Crypt',spr:'chest',items:['liartooth','tonic','tonic'],chits:22},
    'Z':{id:'register',kind:'thing',n:'The Ossuary Register',spr:'book',talk:'register'},
    'W':{id:'well',kind:'portal',n:'The Well of Forgetting',spr:'fwell',to:'hush',at:'wellmouth',talk:'fwell',light:2}
  }
},
hush:{
  n:'The Hush', floor:'m', amb:84, light:4.6, wind:0.55, bg:'fog', parts:'paper', music:'hush',
  rows:[
'mmmmm~~~~mmmmmmmmmmmmmmmmmmmmmmmmmm',
'm<mmmm~~mmmTmmmmmmmmMmmmmmm~~~mmmmm',
'mmm0mmm~~mmmmmmxmmmmmmmmmmm~~~~mmmm',
'mmmmmmm~=mmmmmmmmmmmmmmMmmmmm~~mmmm',
'mmMmmmm~=mmmmmm3mmmmmmmmmmmmm=~mmTm',
'mmmmmmm~~mmmmmmmmmmmTmmmmmmmm=~mmmm',
'mmTmmmm~~mmmmmmmmmmmmmmmmmmmm~~mmmm',
'mmmmmmm~~~~mmmmmmmMmmmmmxmmm~~mmmmm',
'mmmmmmmmm~~mmmmmmmmmmmmmmmmm~mmmmmm',
'mmmmxmmmm=mmmmTmmmmmmmmmmmmm=mmmmmm',
'mmHHHHHmm~mmmmmmmmmmmmmmmmmm~mmmmmm',
'mmHmmmHmm~~mmmmmm2mmmmmmmmm~~mmmmmm',
'mmHm1mHmmm~~mmmmmmmmmmmmmmm~mmm####',
'mmHmmmHmmmm~~~=~~~mmmmmxmm~~mmm#mm#',
'mmHHmHHmmmmmmmmmm~~~mmmmmm=mmmm#4m#',
'mmmmmmmmmmMmmmmmmmm~~~~~~~~mmmmm5m#',
'mmmmTmmmmmmmmmxmmmmmmmmmmmmmmmm#mK#',
'mmmmmmmmmmmmmmmmmmmmmmTmmmmmmmm####',
'mmmmmmmTmmmmmmmmMmmmmmmmmm^mmmmmmmm'],
  ents:{
    '<':{id:'wellmouth',kind:'portal',n:'The Well-Mouth',spr:'fwell',to:'catacombs',at:'well',light:2},
    '0':{id:'shrine3',kind:'shrine',n:'A Lamp No One Lit',spr:'shrine',light:3},
    '1':{id:'archivist',kind:'npc',n:'The Archivist of Lost Names',spr:'archivist',talk:'archivist',still:1},
    '2':{id:'sergeant',kind:'npc',n:'Sergeant Ninety',spr:'sergeant',talk:'sergeant'},
    '3':{id:'pell',kind:'npc',n:'Pell',spr:'pell',talk:'pell',still:1,light:1.6},
    '4':{id:'cartographer',kind:'npc',n:'Ysmay Orrow, the Cartographer',spr:'cartographer',talk:'cartographer'},
    '5':{id:'atlasdoor',kind:'portal',n:'The Atlas Door',spr:'mirror',to:'choir',at:'arrive',talk:'atlasdoor',light:1.5},
    'x':{kind:'foe',foe:'forgetting'},
    'K':{id:'atlaschest',kind:'chest',n:"The Cartographer's Chest",spr:'chest',items:['umbrella','laughter','chalk'],chits:60},
    '^':{id:'lens',kind:'item',item:'lens'}
  }
},
choir:{
  n:'The Drowned Choir', floor:'f', amb:38, light:4.8, wind:0.3, bg:'deep', parts:'bubbles', music:'choir',
  rows:[
'FFFFFFFFFFFFFFFFFFFFFFFFFFFFFF',
'F<fffFfffffXffffffffXffffffffF',
'Ff0ffFfffsffffffPfffffffsfffFF',
'FfffffffffffffffffffffffffffFF',
'FFFffFffffPffff1ffffPffffefffF',
'FfffffffXfffffffffffffffffffFF',
'FffeffFFFFF~~~~~~~~FFFFfffXfFF',
'FffffffffFF~~~~~~~~FFffffffffF',
'FfXffsfffFFff2ffffFFfffsffKffF',
'FfffffffffffffffffffffffffffFF',
'FFFFfffFFFFFFfffFFFFFFFffFFFFF',
'FfffffffffePfffffPefffffffffFF',
'FfffffXffffff3fffffffXffffffFF',
'FFFFFFFFFFFffffffFFFFFFFFFFFFF',
'FFFFFFFFFFFfff4fffFFFFFFFFFFFF',
'FFFFFFFFFFFFFFFFFFFFFFFFFFFFFF'],
  ents:{
    '<':{id:'arrive',kind:'portal',n:'The Atlas Door (back)',spr:'mirror',to:'hush',at:'atlasdoor',light:1.5},
    '0':{id:'shrine4',kind:'shrine',n:'A Drowned Votive',spr:'shrine',light:3},
    '1':{id:'choirmaster',kind:'npc',n:'The Choirmaster',spr:'choirmaster',talk:'choirmaster',still:1},
    '2':{id:'child',kind:'npc',n:'The Dreamed Child',spr:'child',talk:'child',light:2.5},
    '3':{id:'draft',kind:'npc',n:'The Other Draft',spr:'draft',talk:'draft',foe:'draft'},
    '4':{id:'heart',kind:'thing',n:'The Heart of Aum',spr:'heart',talk:'heart',light:4},
    's':{kind:'foe',foe:'choirspawn'},
    'e':{kind:'foe',foe:'paleeye'},
    'K':{id:'vestry',kind:'chest',n:'A Drowned Vestry Chest',spr:'chest',items:['vestments','eyestone','laughter'],chits:80}
  }
}
};

// ===== MAPS =====
// floors: . cobble , ash : plank ~ water(block) = bridge m marsh f flesh o bone g dirt s sand r rug v wood q flagstone n grass u shallows a salt i ink d deck
// walls:  # stone R rib H shelf F flesh W house E house+window K rock B brick I iron C coral Z shack
const TILE = {
  '.':{f:'cobble'}, ',':{f:'ash'}, ':':{f:'plank'}, '~':{f:'water',block:1}, '=':{f:'bridge'},
  'm':{f:'marsh'}, 'f':{f:'flesh'}, 'o':{f:'bone'}, 'g':{f:'dirt'}, 's':{f:'sand'}, 'r':{f:'rug'}, 'v':{f:'wood'},
  'q':{f:'flag'},'w':{f:'wetsand'}, 'n':{f:'grass'}, 'u':{f:'shallow'}, 'a':{f:'salt'}, 'i':{f:'ink'}, 'd':{f:'deck'},
  '#':{w:'stone'}, 'R':{w:'rib'}, 'H':{w:'shelf'}, 'F':{w:'fleshw'}, 'W':{w:'house'}, 'E':{w:'win',light:1}, 'K':{w:'rock'},
  'B':{w:'brick'}, 'I':{w:'iron'}, 'C':{w:'coral'}, 'Z':{w:'shack'}
};
for(const k in TILE)if(TILE[k].w)TILE[k].block=1;
const LIGHTPROP={lamp:[3.4,0.9],candles:[1.8,0.7],organ:[1.2,0.4]};

// ---------- builder ----------
function MB(w,h,fill,seed){
  const g=[...Array(h)].map(()=>Array(w).fill(fill)),props={},ents=[],r=rnd(seed||1);
  const B={w,h,g,props,ents,r,
    ok:(x,y)=>x>=0&&y>=0&&x<w&&y<h,
    set(x,y,c){if(B.ok(x,y))g[y][x]=c},
    get:(x,y)=>B.ok(x,y)?g[y][x]:null,
    fill(x0,y0,x1,y1,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)B.set(x,y,c)},
    rect(x0,y0,x1,y1,c){for(let x=x0;x<=x1;x++){B.set(x,y0,c);B.set(x,y1,c)}for(let y=y0;y<=y1;y++){B.set(x0,y,c);B.set(x1,y,c)}},
    room(x0,y0,x1,y1,wall,floor,doors){B.fill(x0,y0,x1,y1,floor);B.rect(x0,y0,x1,y1,wall);for(const [x,y] of doors||[])B.set(x,y,floor)},
    house(x0,y0,x1,y1,doors,floor,wall){wall=wall||'W';B.room(x0,y0,x1,y1,wall,floor||'v',doors);
      if(wall==='W'){for(let x=x0+2;x<x1-1;x+=3){if(B.get(x,y1)==='W')B.set(x,y1,'E')}for(let y=y0+2;y<y1-1;y+=3){if(B.get(x1,y)==='W')B.set(x1,y,'E')}}},
    line(x0,y0,x1,y1,c,wd){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);B.fill(x,y,x+(wd||1)-1,y+(wd||1)-1,c)}},
    blob(cx,cy,rx,ry,c,noise,only){for(let y=Math.floor(cy-ry-2);y<=cy+ry+2;y++)for(let x=Math.floor(cx-rx-2);x<=cx+rx+2;x++){const d=((x-cx)/rx)**2+((y-cy)/ry)**2+(hash(x,y,seed||1)-0.5)*(noise||0);if(d<=1&&(!only||only.includes(B.get(x,y))))B.set(x,y,c)}},
    prop(x,y,n){if(B.ok(x,y))props[x+','+y]=n},
    scatter(x0,y0,x1,y1,names,n,on){let k=0,tries=0;while(k<n&&tries++<n*30){const x=x0+Math.floor(r()*(x1-x0+1)),y=y0+Math.floor(r()*(y1-y0+1));
      if(!on.includes(B.get(x,y))||props[x+','+y]||ents.some(e=>e.x===x&&e.y===y))continue;props[x+','+y]=names[Math.floor(r()*names.length)];k++}},
    ent(x,y,d){d.x=x;d.y=y;ents.push(d);return d},
    folk(x,y,kind,extra){return B.ent(x,y,Object.assign({kind:'npc',spr:'folk',fk:kind,seed:Math.floor(r()*1e5),folk:1,id:'folk_'+kind+'_'+x+'_'+y},extra||{}))},
    foe(x,y,foe,extra){return B.ent(x,y,Object.assign({kind:'foe',foe},extra||{}))},
    bigs:[],big(k,x,y,o){B.bigs.push(Object.assign({k,x,y},o||{}))},
    out(){return g.map(row=>row.join(''))}};
  return B;
}

// ======================= SALTMARROW =======================
function buildSaltmarrow(){
  const b=MB(72,60,'.',11);
  b.rect(0,0,71,59,' ');// the city's edge drops into the dark inside the god
  b.fill(0,55,71,59,'~');b.fill(1,50,70,54,':');
  for(const px of [8,30,50])b.fill(px,55,px+2,58,':');
  b.fill(1,36,70,38,'~');for(const bx of [12,35,58])b.fill(bx,36,bx+1,38,'=');
  // ---- Ossuary yard (NW)
  b.room(1,1,20,18,'#','g',[[20,12],[20,13],[10,18],[11,18]]);
  b.room(3,11,12,16,'#','q',[[7,11],[8,11]]);
  // an old, crooked graveyard: uneven rows, every stone different
  {const gr_=rnd(404);for(let x=3;x<=18;x++)for(let y=2;y<=9;y++){if(x>=6&&x<=10&&y>=3&&y<=7)continue;if(x>=11&&x<=13&&y>=6)continue;if(x>=17&&y<=5)continue;
    const k=hash(x,y,404);if(((x+y)%2===0&&k<0.62)||k<0.1)b.prop(x,y,'grave:'+Math.floor(gr_()*6))}}
  b.prop(15,10,'deadtree:4');b.prop(18,4,'deadtree:3');b.prop(3,9,'tree:1');b.prop(17,2,'tree:2');b.prop(14,10,'skull:2');b.prop(19,11,'pillar');b.prop(19,14,'pillar');b.prop(4,15,'candles');b.prop(11,12,'urn');b.prop(14,16,'bones');b.prop(16,14,'grave');b.prop(17,16,'grave');
  // ---- Ledger Hall (N)
  b.room(26,1,44,13,'I','q',[[34,13],[35,13],[36,13]]);
  b.fill(27,7,43,7,'I');b.set(31,7,'q');b.set(40,7,'q');b.fill(35,2,35,6,'I');
  b.fill(27,2,34,6,'r');b.fill(36,2,43,2,'H');
  b.prop(31,4,'table');b.prop(28,2,'books');b.prop(33,2,'banner');
  for(const x of [29,33,39])b.prop(x,10,'table');b.prop(42,9,'books');b.prop(28,11,'books');b.prop(43,12,'candles');b.prop(27,8,'candles');
  b.prop(38,4,'books');b.prop(40,5,'books');
  b.prop(33,14,'banner');b.prop(37,14,'banner');
  // ---- Lantern Row (NE)
  b.house(48,1,55,6,[[52,6]]);b.house(57,1,63,6,[]);b.house(65,1,70,6,[[67,6]]);
  b.house(48,12,55,16,[[51,12]]);b.house(62,12,70,16,[[66,12]]);
  for(const x of [49,53,58,62,65,69])b.prop(x,7,'lamp');for(const x of [47,57,60])b.prop(x,11,'lamp');
  b.prop(50,4,'bed');b.prop(53,3,'table');b.prop(68,3,'books');b.prop(52,15,'barrel');b.prop(64,14,'table');b.prop(46,3,'sign');
  // ---- Market (centre)
  b.fill(22,17,46,33,'q');
  b.prop(34,25,'well');b.prop(34,21,'statue');
  for(const [x,y] of [[26,20],[29,20],[39,20],[43,21],[26,30],[30,31],[41,30]])b.prop(x,y,'stall');
  b.prop(22,17,'lamp');b.prop(46,17,'lamp');b.prop(22,33,'lamp');b.prop(46,33,'lamp');b.prop(34,29,'lamp');
  b.prop(24,27,'statue');for(const [x,y,v] of [[23,23,0],[22,24,1],[22,26,2],[23,28,3],[26,23,1],[21,25,0],[21,27,2]])b.prop(x,y,'saint:'+v);b.prop(24,25,'saltchips');/*Benedek's saints, all with the same face*/b.prop(45,26,'crate');b.prop(45,27,'barrel');b.prop(23,22,'barrel');b.prop(37,32,'crate');b.prop(31,18,'laundry');
  // ---- Hollow Choir chapel (W)
  b.room(2,22,17,33,'C','q',[[17,27],[17,28]]);b.fill(4,27,15,28,'r');
  b.prop(3,27,'organ');b.prop(3,24,'candles');b.prop(3,31,'candles');b.prop(10,23,'candles');b.prop(14,32,'candles');
  for(const x of [8,11,14])for(const y of [25,30])b.prop(x,y,'table');
  b.prop(16,23,'urn');b.prop(16,32,'urn');b.prop(19,24,'banner');b.prop(19,31,'banner');
  // ---- Tavern
  b.house(50,19,69,31,[[50,25],[50,26],[60,31]]);
  for(let y=21;y<=24;y++)b.prop(64,y,'hull:'+(y-21));/*the bar is the hull of an upturned boat*/for(let y=21;y<=25;y++)b.prop(68,y,'barrel');
  b.prop(56,23,'table');b.prop(54,24,'stool');b.prop(57,21,'stool');b.prop(59,28,'table');b.prop(60,29,'stool');b.prop(55,28,'table');b.prop(55,27,'stool');
  b.prop(62,26,'table');b.prop(52,20,'candles');b.prop(67,30,'candles');b.prop(52,30,'barrel');b.prop(54,30,'table');b.prop(66,28,'crate');b.prop(48,23,'sign');
  // ---- Teethe's alley
  b.fill(51,32,70,35,'.');b.prop(69,33,'cage');b.prop(65,33,'maskstall');/*a little stall hung with masks*/b.prop(63,35,'cage');b.prop(57,33,'barrel');b.prop(54,35,'crate');b.prop(70,35,'lamp');
  // ---- South Ward
  b.house(2,40,11,47,[[11,43],[11,44]]);b.prop(3,46,'bed');b.prop(7,41,'table');b.prop(9,46,'barrel');b.prop(4,41,'candles');
  b.room(16,40,32,49,'Z',':',[[24,40],[19,40],[32,45]]);b.fill(22,42,27,47,'g');
  b.prop(18,42,'rubble');b.prop(29,47,'rubble');b.prop(21,48,'rubble');b.prop(30,42,'bed');b.prop(17,47,'bed');b.prop(28,41,'candles');b.prop(20,45,'candles');b.prop(26,48,'laundry');
  b.house(36,40,46,47,[[41,40]],'v','B');b.prop(38,42,'table');b.prop(38,45,'table');b.prop(44,42,'books');b.prop(40,46,'books');b.prop(45,46,'candles');b.prop(42,43,'crate');b.prop(40,39,'banner');
  b.fill(50,39,70,49,'n');// the Ribwood: planted long ago by someone who loved this place
  for(const [x,y,p] of [[52,40,'tree:3'],[54,43,'tree:1'],[51,46,'tree:2'],[53,48,'tree:2'],[57,39,'tree:0'],[59,41,'tree:3'],[62,42,'deadtree:4'],[64,39,'tree:2'],[67,40,'tree:1'],[69,44,'tree:3'],
    [65,44,'boulder:1'],[62,47,'tree:0'],[66,48,'tree:2'],[56,45,'skeleton:2'],[58,48,'grave:4'],[61,39,'tree:2'],[68,46,'deadtree:3'],[70,41,'tree:2'],[50,43,'cairn'],[64,49,'tree:3'],[59,46,'bones:1']])b.prop(x,y,p);
  for(const x of [5,18,26,40,48,58,66])b.prop(x,50,'lamp');
  // the harbour: three ships at their moorings, the quay dressed for work
  b.big('ship',12,57,{v:0,len:13});b.big('ship',35,57,{v:1,len:12,seed:1});b.big('ship',55,57,{v:2,len:10,seed:2});
  b.prop(68,57,'piling');b.prop(27,58,'piling');b.prop(49,57,'piling');b.prop(3,58,'piling');b.prop(5,56,'piling');
  for(const x of [3,7,13,17,22,36,42,46,53,57,61,64])b.prop(x,54,'bollard');
  b.prop(29,53,'crane');b.prop(47,53,'crane');
  for(const [x,y,p] of [[2,50,'fishrack'],[4,52,'pots'],[12,51,'crate:1'],[13,51,'barrel:1'],[15,52,'ropecoil'],[21,51,'net'],[24,53,'crate:2'],[37,51,'fishrack'],[41,52,'barrel:2'],[45,52,'crate'],
    [52,51,'anchor'],[56,51,'ropecoil'],[59,52,'pots'],[63,53,'crate:1'],[65,51,'barrel'],[70,53,'net']])b.prop(x,y,p);
  b.scatter(1,39,49,49,['barrel','crate','laundry'],10,['.']);
  b.scatter(19,14,49,35,['barrel','crate'],4,['.']);
  const E=(x,y,d)=>b.ent(x,y,d);
  E(33,53,{kind:'start',id:'dock'});
  E(27,51,{id:'shrine_d',kind:'shrine',n:'Harbour Lamp-Shrine',spr:'shrine',light:3});
  E(34,51,{id:'hask',kind:'npc',n:'Warden Hask',spr:'hask',talk:'hask',beh:'still'});
  E(69,52,{id:'eastgate',kind:'portal',n:'The East Gate',spr:'gate',to:'shore',at:'shoregate',talk:'eastgate'});
  E(68,50,{id:'greave',kind:'npc',n:'Captain Greave',spr:'greave',talk:'greave',beh:'still',face:-1});
  E(12,8,{id:'ophel',kind:'npc',n:'Ophel, Gravekeeper',spr:'ophel',talk:'ophel',beh:'wander'});
  E(8,5,{id:'mygrave',kind:'thing',n:'A Fresh Gravestone',spr:'grave_new',talk:'grave'});
  E(5,13,{id:'catgate',kind:'portal',n:'Catacomb Gate',spr:'gate',to:'catacombs',at:'up',talk:'catgate'});
  E(10,14,{id:'shrine1',kind:'shrine',n:'Ossuary Lamp-Shrine',spr:'shrine',light:3});
  E(30,4,{id:'thrane',kind:'npc',n:'Magistrate Thrane',spr:'thrane',talk:'thrane',beh:'sit',face:1});
  E(40,7,{id:'archdoor',kind:'thing',n:'Archive Door',spr:'door',talk:'archdoor',when:()=>!fl('arch_open')});
  E(42,4,{id:'luskcab',kind:'thing',n:'Filing Cabinet: Clerks, Corrected',spr:'cabinet',talk:'luskcab'});
  E(37,5,{id:'ledgerchest',kind:'chest',n:'Confiscations',spr:'chest',items:['rapier','ledgercoat'],chits:30,lock:15});
  E(35,15,{id:'lectern',kind:'thing',n:'Lectern of the Ledger',spr:'lectern',talk:'lectern'});
  b.folk(29,9,'ledger',{beh:'sit',face:1});b.folk(38,9,'ledger',{beh:'sit',face:1});b.folk(41,11,'ledger',{beh:'wander'});
  E(60,6,{id:'cartdoor',kind:'thing',n:"The Cartographer's Door",spr:'door',talk:'cartdoor',light:0.8});
  E(61,8,{id:'wick',kind:'npc',n:'Wick',spr:'wick',talk:'wick',beh:'sit',face:-1});
  E(56,9,{id:'hesperlamp',kind:'thing',n:'A Muttering Lamp',spr:'hlamp',talk:'hesper_lamp',light:2.5});
  b.folk(51,9,'lantern',{beh:'wander'});b.folk(66,9,'lantern',{beh:'wander'});
  E(32,26,{id:'ama',kind:'npc',n:'Old Ama',spr:'ama',talk:'ama',beh:'sit',seat:'crate'});
  E(41,27,{id:'quillon',kind:'npc',n:'Quillon Brass',spr:'quillon',talk:'quillon',beh:'still',face:-1});
  E(25,25,{id:'benedek',kind:'npc',n:'Benedek Varr, Sculptor',spr:'benedek',talk:'benedek',beh:'sit',seat:'block',face:-1});
  E(24,18,{id:'shrine_m',kind:'shrine',n:'Market Lamp-Shrine',spr:'shrine',light:3});
  for(const [x,y] of [[28,23],[37,23],[30,28],[40,24],[27,32],[43,31],[33,19]])b.folk(x,y,'market',{beh:'wander'});
  E(5,24,{id:'ottilie',kind:'npc',n:'Saint Ottilie',spr:'ottilie',talk:'ottilie',beh:'still',when:()=>qs('saint')<20});
  E(8,28,{id:'undine',kind:'npc',n:'Sister Undine',spr:'undine',talk:'undine',beh:'still',when:()=>!fl('act4')});
  E(6,30,{id:'vesk2',kind:'npc',n:'Deacon Vesk',spr:'vesk',talk:'vesk',beh:'still',when:()=>!!fl('vesk_home')});
  b.folk(12,26,'choir',{beh:'kneel'});b.folk(9,31,'choir',{beh:'kneel'});b.folk(14,28,'choir',{beh:'still'});
  E(55,23,{id:'corvin',kind:'npc',n:'Corvin',spr:'corvin',talk:'corvin',beh:'sit',face:1});
  E(66,22,{id:'oddny',kind:'npc',n:'Oddny Brask',spr:'oddny',talk:'oddny',beh:'still',face:-1});
  E(58,28,{id:'lusk',kind:'npc',n:'Clerk Lusk',spr:'lusk',talk:'lusk',beh:'sit',face:1,ghost:1,when:()=>qs('lusk')<100});
  E(53,29,{id:'jem',kind:'npc',n:'Sallow Jem',spr:'jem',talk:'jem',beh:'sit',face:1});
  b.folk(61,25,'dock',{beh:'sit',face:1});b.folk(63,28,'market',{beh:'still',face:-1});
  E(66,33,{id:'teethe',kind:'npc',n:'Mr. Teethe',spr:'teethe',talk:'teethe',foe:'teethe',beh:'sit',face:-1});
  E(7,43,{id:'kesh',kind:'npc',n:'Mother Kesh',spr:'kesh',talk:'kesh',beh:'wander'});
  E(4,45,{id:'tobin',kind:'npc',n:'Tobin',spr:'tobin',talk:'tobin',beh:'lie',when:()=>qs('kesh')<100});
  b.big('rib413',25,43);// the rib: up through the floor, through the roof, a white bridge to nowhere
  E(25,44,{id:'rib413',kind:'thing',n:'The Four Hundred and Thirteenth Rib',spr:'rib',talk:'rib413'});
  E(24,46,{id:'edda',kind:'npc',n:'Edda, the Sleeper',spr:'edda',talk:'edda',beh:'lie',light:1.2,when:()=>!fl('edda_gone')});
  E(22,46,{id:'mira',kind:'npc',n:'Mira',spr:'mira',talk:'mira',beh:'kneel'});
  E(28,45,{id:'vesk',kind:'npc',n:'Deacon Vesk',spr:'vesk',talk:'vesk',beh:'still',stand:'crate',face:-1,when:()=>!fl('vesk_home')});
  b.folk(26,42,'choir',{beh:'kneel'});b.folk(23,48,'south',{beh:'still'});
  E(43,44,{id:'calla',kind:'npc',n:'Calla Ashgrave',spr:'calla',talk:'calla',beh:'wander'});
  b.folk(39,43,'unwritten',{beh:'still'});b.folk(44,46,'unwritten',{beh:'wander'});
  E(60,44,{id:'shrine_p',kind:'shrine',n:'Ribwood Lamp-Shrine',spr:'shrine',light:3});
  for(const [x,y] of [[55,41],[66,46],[63,40]])b.foe(x,y,'grinrat');
  b.foe(57,47,'paleeye',{when:()=>!!fl('act4')});b.foe(68,42,'paleeye',{when:()=>!!fl('act4')});
  for(const [x,y] of [[10,52],[20,53],[44,51],[55,53],[62,51],[38,53]])b.folk(x,y,'dock',{beh:'wander'});
  for(const [x,y] of [[8,39],[30,39],[48,44],[14,45]])b.folk(x,y,'south',{beh:'wander'});
  b.folk(16,20,'market',{beh:'wander'});b.folk(47,13,'lantern',{beh:'still'});
  E(45,34,{id:'note_brine',kind:'thing',n:'A Pinned Notice',spr:'note',talk:'note_brine'});
  E(19,20,{id:'note_choir',kind:'thing',n:'A Choir Tract',spr:'note',talk:'note_choir'});
  E(64,34,{id:'gutcoin',kind:'item',item:'coin'});
  b.prop(45,9,'gibbet');
  E(13,24,{id:'chapelchest',kind:'chest',n:'Poor Box',spr:'chest',items:['tonic','candlestub'],chits:12,lock:12,theft:'choir'});
  E(9,45,{id:'keshchest',kind:'chest',n:"Kesh's Pot-Chest",spr:'chest',items:['eelpie','eelpie'],chits:3,theft:'kesh'});
  E(69,48,{id:'parkchest',kind:'chest',n:'A Buried Strongbox',spr:'chest',items:['gullskull','laughter'],chits:25});
  // let the open edges crumble a little, so the city ends in a ragged lip instead of a ruled line
  for(let y=1;y<55;y++)for(let x=1;x<71;x++){const c=b.get(x,y);if(!'.gn'.includes(c)||b.props[x+','+y]||b.ents.some(e=>Math.abs(e.x-x)<=1&&Math.abs(e.y-y)<=1))continue;
    const edge=[b.get(x-1,y),b.get(x+1,y),b.get(x,y-1),b.get(x,y+1)].filter(q=>q===' ').length;if(edge&&hash(x,y,909)>0.5)b.set(x,y,'!')}
  for(let y=0;y<60;y++)for(let x=0;x<72;x++)if(b.get(x,y)==='!')b.set(x,y,' ');
  return b;
}

// ======================= CATACOMBS =======================
function buildCatacombs(){
  const b=MB(60,44,'#',23);
  const corr=(x0,y0,x1,y1)=>{b.line(x0,y0,x1,y0,'o',2);b.line(x1,y0,x1,y1,'o',2)};
  b.fill(2,2,9,8,'o');
  corr(9,5,20,5);b.fill(18,2,32,12,'o');
  for(const y of [4,7,10]){b.fill(20,y,23,y,'H');b.fill(27,y,30,y,'H')}
  corr(32,6,40,6);b.fill(38,2,56,16,'o');b.blob(47,9,6,4,'i',0.4,['o']);
  for(const y of [3,15])b.fill(40,y,54,y,'H');b.fill(44,6,44,12,'H');
  corr(25,12,25,20);b.fill(20,18,32,26,'o');
  corr(20,22,12,22);corr(26,26,26,30);corr(32,22,46,22);corr(46,22,46,28);
  b.blob(8,26,6,8,'a',0.6,['#']);b.blob(9,35,7,6,'a',0.6,['#']);b.fill(12,22,14,23,'a');b.blob(4,38,3,3,'a',0.3,['#']);
  b.fill(20,30,34,41,'o');b.fill(20,35,34,35,'#');b.set(27,35,'o');b.set(26,35,'o');
  b.fill(40,28,57,42,'o');b.fill(40,33,48,33,'H');b.set(44,33,'o');b.blob(51,37,3,2,'i',0.2,['o']);
  corr(9,8,9,16);b.fill(5,14,10,17,'o');corr(14,40,20,40);b.line(34,38,40,38,'o',2);corr(56,16,56,28);
  b.rect(0,0,59,43,'#');
  b.prop(3,7,'bones');b.prop(8,2,'urn');b.prop(5,2,'candles');
  b.prop(19,3,'books');b.prop(31,11,'books');b.prop(22,11,'candles');
  for(const [x,y] of [[40,5],[52,5],[40,12],[52,12]])b.prop(x,y,'table');b.prop(48,14,'books');b.prop(55,4,'books');b.prop(39,9,'candles');
  for(const [x,y] of [[21,19],[31,19],[21,25],[31,25]])b.prop(x,y,'pillar');b.prop(24,19,'urn');b.prop(28,19,'urn');b.prop(23,23,'candles');b.prop(29,23,'candles');
  b.scatter(2,18,16,42,['bones','spike','rubble'],10,['a']);
  for(const [x,y] of [[22,31],[32,31],[22,34],[32,34]])b.prop(x,y,'pillar');b.prop(23,40,'urn');b.prop(31,40,'urn');b.prop(27,37,'candles');
  b.prop(41,29,'books');b.prop(47,29,'books');b.prop(41,40,'table');b.prop(56,41,'bones');b.prop(55,35,'bones');b.prop(50,41,'urn');
  b.scatter(9,4,56,30,['bones','bones','rubble','skull'],16,['o']);
  // where the Salt-Mother weeps, the salt grows into crystal along the cavern walls
  const busy=[[8,22],[5,28],[11,30],[6,36],[13,34],[9,38],[3,39]];
  for(let y=18;y<43;y++)for(let x=1;x<17;x++){if(b.get(x,y)!=='a'||hash(x,y,33)>0.3||busy.some(([a,c])=>Math.abs(a-x)+Math.abs(c-y)<3))continue;
    const n4=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>b.get(x+dx,y+dy)==='#').length;if(n4===1)b.prop(x,y,'saltcrystal')}
  // the Bone-Abbot's congregation: pews of lashed bone either side of the aisle
  for(const [x,y,v] of [[22,38,0],[24,38,1],[30,38,0],[32,38,1],[22,40,1],[32,40,0]])b.prop(x,y,'bonepew:'+v);
  const E=(x,y,d)=>b.ent(x,y,d);
  E(3,3,{id:'up',kind:'portal',n:'Stair to the Ossuary',spr:'stair',to:'saltmarrow',at:'catgate'});
  E(7,4,{id:'shrine2',kind:'shrine',n:'Bone Lamp-Shrine',spr:'shrine',light:3});
  E(24,6,{id:'cauldwell',kind:'npc',n:'Father Cauldwell',spr:'cauldwell',talk:'cauldwell',ghost:1,light:1.5,beh:'kneel'});
  E(25,9,{id:'register',kind:'thing',n:'The Ossuary Register',spr:'book',talk:'register',light:0.8});
  E(26,22,{id:'shrine_c',kind:'shrine',n:"Cauldwell's Lamp",spr:'shrine',light:3});
  for(const [x,y] of [[19,5],[14,22],[25,15],[36,6],[9,12]])b.foe(x,y,'grinrat');
  for(const [x,y] of [[21,9],[29,5],[30,9]])b.foe(x,y,'inkworm');
  for(const [x,y] of [[41,8],[46,13],[53,7],[50,4]])b.foe(x,y,'inkworm');
  E(50,10,{id:'queen',kind:'foe',foe:'inkqueen'});
  E(54,13,{id:'nest',kind:'chest',n:"The Ink-Queen's Nest",spr:'nest',items:['lantern','queenink','spoon'],chits:40});
  for(const [x,y] of [[8,22],[5,28],[11,30],[6,36],[13,34]])b.foe(x,y,'saltghoul');
  E(9,38,{id:'saltmother',kind:'npc',n:'The Salt-Mother',spr:'saltmother',talk:'saltmother',foe:'saltmother',beh:'still'});
  E(3,39,{id:'saltchest',kind:'chest',n:'A Cairn of Salt',spr:'cairnsalt',items:['smellingsalts','tonic','emberjar'],chits:35});
  E(27,32,{id:'abbot',kind:'npc',n:'The Bone-Abbot',spr:'abbot',talk:'abbot',foe:'boneabbot',beh:'still'});
  E(27,39,{id:'vault',kind:'chest',n:'The Marrow Vault',spr:'chest',items:['marrow','namemail'],chits:20});
  for(const [i,x] of [[1,26],[2,27]])E(x,35,{id:'vaultgate'+(i>1?'2':''),kind:'thing',n:'The Bone Gate',spr:'bonegate',talk:'vaultgate',when:()=>!(fl('abbot_done')||fl('killed_abbot'))});
  for(const [i,y] of [[3,38],[4,39]])E(35,y,{id:'vaultgate'+i,kind:'thing',n:'The Bone Gate',spr:'bonegatey',talk:'vaultgate',when:()=>!(fl('abbot_done')||fl('killed_abbot'))});
  E(44,31,{id:'nobodymirror',kind:'thing',n:'The Mirror That Shows Nobody',spr:'mirror',talk:'nobodymirror'});
  E(50,37,{id:'well',kind:'portal',n:'The Well of Forgetting',spr:'fwell',to:'hush',at:'wellmouth',talk:'fwell',light:2});
  E(56,30,{id:'crypt',kind:'chest',n:'A Pauper Crypt',spr:'chest',items:['liartooth','tonic','tonic'],chits:22});
  for(const [x,y] of [[42,36],[54,40],[47,30]])b.foe(x,y,'bonecrab');b.foe(42,31,'saltghoul');b.foe(55,38,'saltghoul');
  for(const [x,y] of [[34,38],[17,40]])b.foe(x,y,'bonecrab');
  E(30,24,{id:'note_cauld',kind:'thing',n:'A Prayer Scratched in Bone',spr:'note',talk:'note_cauld'});
  E(7,16,{id:'scrollnames',kind:'item',item:'scroll_names'});
  return b;
}

// ======================= THE HUSH =======================
function buildHush(){
  const b=MB(76,56,'m',37);
  b.rect(0,0,75,55,'~');b.rect(1,1,74,54,'~');
  for(let y=0;y<56;y++){const x=20+Math.round(Math.sin(y*0.25)*2);b.fill(x,y,x+1,y,'~')}
  for(const y of [10,30,48]){for(let x=17;x<26;x++)if(b.get(x,y)==='~')b.set(x,y,'=')}
  b.blob(4,4,3,3,'q',0.2);
  b.room(3,14,15,24,'H','q',[[15,19],[15,20]]);b.prop(5,16,'books');b.prop(13,22,'books');b.prop(5,22,'candles');b.prop(12,16,'books');
  b.blob(36,8,6,4,'n',0.5);
  b.blob(13,43,10,9,'g',0.5,['m']);
  b.house(5,36,9,40,[[9,38]],'g','Z');b.house(13,37,17,41,[[13,39]],'g','Z');b.house(6,46,11,50,[[8,46]],'g','Z');
  b.blob(54,30,13,9,'~',0.4,['m']);b.blob(57,30,3,2,'n',0.2);b.fill(40,30,44,30,':');b.fill(54,30,55,30,'n');b.fill(44,29,44,31,'m');
  b.room(60,42,72,53,'#','q',[[66,42]]);b.prop(61,43,'books');b.prop(71,51,'candles');b.prop(64,50,'table');b.prop(68,44,'books');
  b.scatter(2,2,73,53,['deadtree','reeds','reeds','statue','rubble','grave','urn'],60,['m']);
  b.scatter(40,20,68,40,['face'],10,['~']);
  // in the middle of the lake, the face of someone the whole world forgot, looking back at whoever crosses
  b.big('colossus',53,24,{seed:3});
  // the things the world forgot, left the way they were set down: a parlour on the marsh, a nursery in the reeds,
  // a piano going under at the lake's edge, letters nobody sent, shoes waiting at the end of every plank-road
  const lay=(L)=>{for(const [x,y,p] of L)if('mgnq'.includes(b.get(x,y)))b.prop(x,y,p)};
  lay([[30,15,'clock'],[29,17,'chair:1'],[32,17,'chair:0'],[33,15,'frame'],[27,16,'mannequin'],[31,18,'letters'],
    [24,34,'cradle'],[26,33,'rockhorse:1'],[22,36,'pram'],[25,36,'shoes'],[21,33,'chair:2'],
    [38,6,'birdcage:1'],[34,9,'chair:2'],[26,5,'letters:1'],[23,3,'letters:2'],[22,6,'frame:1'],
    [19,26,'umbrella'],[42,12,'umbrella:1'],[58,14,'umbrella:2'],[33,46,'umbrella:3'],
    [26,10,'shoes:1'],[26,30,'shoes:2'],[26,48,'shoes:3'],[16,10,'clock:1'],
    [12,30,'clock:2'],[10,32,'birdcage'],[48,48,'mannequin:1'],[52,47,'chair:3'],[54,49,'frame:2'],
    [63,45,'birdcage:2'],[69,47,'mannequin:2'],[70,44,'clock:3'],[62,38,'frame:3'],[45,14,'pram:1'],[56,8,'cradle:1'],[58,9,'shoes:4']]);
  piano:for(let y=19;y<42;y++)for(let x=38;x<68;x++){if(b.get(x,y)!=='m'||hash(x,y,9)>0.035)continue;if([[1,0],[0,1],[-1,0],[0,-1]].some(([dx,dy])=>b.get(x+dx,y+dy)==='~')){b.prop(x,y,'piano');break piano}}
  b.prop(12,44,'well');b.prop(10,43,'laundry');b.prop(17,46,'fence');b.prop(15,43,'barrel');
  const E=(x,y,d)=>b.ent(x,y,d);
  E(4,4,{id:'wellmouth',kind:'portal',n:'The Well-Mouth',spr:'fwell',to:'catacombs',at:'well',light:2});
  E(7,6,{id:'shrine3',kind:'shrine',n:'A Lamp No One Lit',spr:'shrine',light:3});
  E(8,19,{id:'archivist',kind:'thing',n:'The Archivist of Lost Names',spr:'archivist',talk:'archivist'});
  E(36,7,{id:'pell',kind:'npc',n:'Pell',spr:'pell',talk:'pell',beh:'still',light:1.6});
  E(36,22,{id:'sergeant',kind:'npc',n:'Sergeant Ninety',spr:'sergeant',talk:'sergeant',beh:'march',route:[[30,22],[42,22]]});
  E(14,48,{id:'nameless',kind:'npc',n:'The Nameless Boy',spr:'nameless',talk:'nameless',beh:'wander'});
  E(10,41,{id:'ashbynote',kind:'thing',n:'A Village Ledger',spr:'book',talk:'ashbynote'});
  for(const [x,y] of [[7,43],[16,44],[11,52],[18,39]])b.folk(x,y,'forgotten',{beh:'wander'});
  E(44,31,{id:'ferryman',kind:'npc',n:'The Ferryman of Unsaid Things',spr:'ferryman',talk:'ferryman',beh:'still',face:1});
  E(55,31,{id:'ferry2',kind:'thing',n:'The Ferry',spr:'ferry',talk:'ferry2'});
  E(58,30,{id:'sirnobody',kind:'npc',n:'Sir Nobody',spr:'knight',talk:'sirnobody',foe:'sirnobody',beh:'still',face:-1});
  E(66,41,{id:'towerdoor',kind:'thing',n:'The Atlas Tower',spr:'tower',talk:'towerdoor',when:()=>!fl('tower_open')});
  E(66,48,{id:'cartographer',kind:'npc',n:'Ysmay Orrow, the Cartographer',spr:'cartographer',talk:'cartographer',beh:'still',face:-1});
  E(62,52,{id:'atlasdoor',kind:'portal',n:'The Drawn Door',spr:'drawndoor',to:'saltmarrow',at:'cartdoor',talk:'atlasdoor',light:1.5});
  E(70,52,{id:'atlaschest',kind:'chest',n:"The Cartographer's Chest",spr:'chest',items:['umbrella','laughter','chalk'],chits:60});
  for(const [x,y] of [[28,14],[46,10],[26,40],[50,46],[34,34],[64,16],[8,30]])b.foe(x,y,'forgetting');
  for(const [x,y] of [[39,26],[45,42],[60,20]])b.foe(x,y,'heron');
  E(30,50,{id:'lens',kind:'item',item:'lens'});
  E(70,8,{id:'hushchest',kind:'chest',n:'A Forgotten Trunk',spr:'chest',items:['compass','saltbrandy'],chits:30});
  E(25,4,{id:'note_hush',kind:'thing',n:'A Letter Nobody Sent',spr:'note',talk:'note_hush'});
  return b;
}

// ======================= THE SKULL-SHORE =======================
function buildShore(){
  const b=MB(64,48,'s',53);
  b.rect(0,0,63,47,'~');b.fill(0,0,63,0,' ');for(let y=1;y<48;y++)b.set(0,y,'#');// the city's sea wall to the west
  b.fill(1,40,62,46,'~');b.fill(1,36,57,39,'u');b.fill(58,4,62,39,'~');b.fill(54,4,57,35,'u');
  // a ragged tideline: tongues of shallows biting into the beach
  for(let x=1;x<54;x++){const k=hash(x,1,53);if(k>0.6)b.set(x,35,'u');if(k>0.86)b.set(x,34,'u')}
  for(let y=5;y<34;y++){if(hash(y,2,53)>0.62)b.set(53,y,'u')}
  // bone-sand where the god sheds: drifts at the foot of the Brow and around the leviathan
  b.blob(18,6,9,2.5,'o',0.5,['s']);b.blob(46,5,7,2,'o',0.6,['s']);b.blob(11,28,8,3,'o',0.7,['s']);
  b.house(7,11,10,14,[[10,12]],'g','Z');b.house(13,12,17,15,[[15,12]],'g','Z');b.prop(12,10,'banner');b.prop(11,16,'candles');b.prop(6,16,'crate');b.prop(18,10,'barrel');
  b.room(32,4,44,16,'I','q',[[38,16],[37,16]]);b.room(40,4,44,8,'I','q',[[40,6]]);b.prop(34,6,'barrel');b.prop(34,14,'crate');b.prop(42,13,'crate');b.prop(36,15,'banner');b.prop(39,15,'banner');b.prop(43,5,'books');
  // the Drowning Pool: a tide pool ringed with black rock and coral
  b.fill(24,26,36,36,'u');for(let x=24;x<=36;x++)for(const y of [26,36]){if(y===26&&(x===29||x===30))continue;b.prop(x,y,(x+y)%3?'boulder:'+((x*3+y)%3):'coral')}
  for(let y=27;y<=35;y++)for(const x of [24,36])b.prop(x,y,(x+y)%3?'boulder:'+((x+y)%3):'coral');b.prop(25,27,'candles');b.prop(35,27,'candles');b.prop(25,35,'candles');b.prop(35,35,'candles');b.prop(27,33,'kelp');b.prop(33,28,'kelp');
  // the Merriwether, driven up the beach and broken open
  b.fill(48,27,57,35,'d');b.big('wreck',48,27,{w:10,h:9});
  for(const [x,y,p] of [[50,29,'ropecoil'],[56,28,'barrel:2'],[49,33,'skeleton:0'],[54,34,'crate:2'],[53,28,'bones:3']])b.prop(x,y,p);
  // the god's brow above everything, and the Rift torn in front of it; a leviathan's bones on the sand
  b.big('brow',1,1,{w:62,h:3,gap:[11,15],door:25});b.big('rift',14,3);b.big('leviathan',5,27,{len:10});
  // wet sand along the water
  for(let y=1;y<47;y++)for(let x=1;x<63;x++){const c=b.get(x,y);if(c!=='s'&&c!=='o')continue;if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>b.get(x+dx,y+dy)==='u'))b.set(x,y,'!')}
  for(let y=1;y<47;y++)for(let x=1;x<63;x++){const c=b.get(x,y);if(c!=='s'&&c!=='o')continue;if(hash(x,y,61)>0.45&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>b.get(x+dx,y+dy)==='!'))b.set(x,y,'?')}
  for(let y=0;y<48;y++)for(let x=0;x<64;x++)if(b.get(x,y)==='!'||b.get(x,y)==='?')b.set(x,y,'w');
  // marram grass on the dunes under the Brow
  for(let i=0;i<40;i++){const x=1+Math.floor(hash(i,1,7)*52),y=4+Math.floor(hash(i,2,7)*5);if('so'.includes(b.get(x,y)))b.prop(x,y,'dune')}
  // the Unravelled leave their dead where they stood
  for(const [x,y,p] of [[11,6,'skeleton:3'],[17,7,'skeleton:1'],[20,5,'skull:1'],[8,7,'bones:2'],[14,10,'cairn']])b.prop(x,y,p);
  // the road to the Counting Office, lined with debtors' heads on stakes
  for(const [x,y] of [[30,14],[30,17],[30,20],[45,18],[45,14]])b.prop(x,y,'skull:2');
  // what the sea brings
  for(const [x,y,p] of [[4,33,'driftwood'],[13,34,'wrack'],[19,33,'wrack'],[22,34,'driftwood'],[38,33,'wrack'],[41,34,'driftwood'],[45,32,'wrack'],[47,36,'driftwood'],[3,30,'boulder:2'],[21,24,'boulder:1'],
    [40,22,'cairn'],[49,20,'boulder'],[26,22,'skeleton:2'],[44,26,'bones:1'],[37,24,'spike'],[52,12,'boulder:2'],[51,22,'bones:3'],[6,24,'pots']])b.prop(x,y,p);
  for(const [x,y] of [[10,38],[18,37],[33,38],[44,37],[55,20],[56,12]])b.prop(x,y,'piling');
  b.scatter(1,36,56,39,['kelp','kelp','coral'],12,['u']);
  const E=(x,y,d)=>b.ent(x,y,d);
  E(2,22,{id:'shoregate',kind:'portal',n:'The East Gate (to the city)',spr:'gate',to:'saltmarrow',at:'eastgate'});
  E(5,20,{id:'shrine_s',kind:'shrine',n:'A Shrine of Driftwood',spr:'shrine',light:3});
  E(12,8,{id:'vane',kind:'npc',n:'Vane, the Masked Courier',spr:'vane',talk:'vane',beh:'wander'});
  b.folk(9,16,'unwritten',{beh:'wander'});b.folk(16,9,'unwritten',{beh:'still'});
  E(14,4,{id:'rift',kind:'thing',n:'The Static Rift',spr:'rift',talk:'rift',light:2.2});
  for(const [x,y] of [[9,5],[19,6],[22,4]])b.foe(x,y,'unravelled');
  E(38,9,{id:'shaft',kind:'thing',n:'The Tithe Shaft',spr:'shaft',talk:'shaft'});
  E(35,12,{id:'overseer',kind:'npc',n:'Tallyman Prime',spr:'tallyman',talk:'overseer',foe:'tallyman',group:'tally',beh:'still'});
  for(const [x,y] of [[34,9],[41,11]])E(x,y,{kind:'npc',n:'Tallyman',spr:'tallyman',talk:'tallyman',foe:'tallyman',group:'tally',beh:'march',route:[[x,y],[x,y+3]]});
  E(42,6,{id:'tallychest',kind:'chest',n:'The Counting Office',spr:'cabinet',items:['tally','tallyplate'],chits:50,lock:16,theft:'ledger'});
  b.big('pool',30,31);
  E(30,31,{id:'pool',kind:'thing',n:'The Drowning Pool',spr:'pool',talk:'pool',light:1});
  E(27,29,{id:'undine2',kind:'npc',n:'Sister Undine',spr:'undine',talk:'undine',beh:'still',when:()=>!!fl('act4')});
  for(const [x,y] of [[33,30],[26,32],[33,34]])E(x,y,{kind:'npc',n:'Drowned Acolyte',spr:'acolyte',talk:'acolyte',foe:'acolyte',group:'choir',beh:'kneel'});
  E(29,34,{id:'reliqchest',kind:'chest',n:'The Choir Reliquary',spr:'chest',items:['reliquary','censer'],chits:40,lock:15,theft:'choir'});
  E(52,30,{id:'captain',kind:'npc',n:'Captain Merriwether',spr:'captain',talk:'captain',beh:'still',ghost:1,light:1});
  E(55,31,{id:'marychest',kind:'chest',n:"The Captain's Locker",spr:'chest',items:['sailcloth','drownedring'],chits:45,when:()=>qs('mary')>=100});
  for(const [x,y] of [[46,30],[50,24],[44,33],[56,25]])b.foe(x,y,'bonecrab');
  for(const [x,y] of [[22,20],[48,14]])b.foe(x,y,'paleeye');
  E(46,38,{id:'ottilie2',kind:'npc',n:'Saint Ottilie',spr:'ottilie',talk:'ottilie2',beh:'still',when:()=>qs('saint')>=20});
  E(26,4,{id:'browdoor',kind:'thing',n:"The God's Brow",spr:'door',hidden:1,talk:'browdoor'});// the doorway is carved into the Brow itself; no free-standing door
  E(30,19,{id:'watcher',kind:'foe',foe:'watcher',when:()=>!!fl('watcher_up')});
  E(20,30,{id:'note_shore',kind:'thing',n:'A Bottle on the Sand',spr:'bottle',talk:'note_shore'});
  return b;
}

// ======================= THE DROWNED CHOIR =======================
function buildChoir(){
  const b=MB(56,48,'F',71);
  b.fill(2,2,8,9,'f');
  b.fill(8,5,10,6,'f');b.fill(10,2,34,16,'f');b.fill(20,3,24,4,'o');
  b.fill(34,5,52,9,'f');b.fill(50,9,52,22,'f');b.fill(44,16,52,24,'f');
  b.fill(12,16,14,22,'f');b.fill(4,22,18,34,'f');b.blob(9,26,4,3,'~',0.3,['f']);
  b.fill(30,16,34,36,'f');b.fill(18,26,30,28,'f');
  b.fill(22,36,44,46,'f');b.blob(33,42,5,3,'o',0.3,['f']);
  for(const [x,y] of [[12,3],[32,3],[12,15],[32,15],[24,37],[42,37],[24,45],[42,45]])b.prop(x,y,'pillar');
b.scatter(10,12,34,15,['candles','tentacle'],6,['f']);b.scatter(36,16,52,46,['tentacle','coral','bones'],12,['f']);
  b.scatter(4,22,18,34,['coral','kelp','tentacle'],8,['f']);
  // the dream has no walls: everything that is not floor falls away into the deep
  for(let y=0;y<48;y++)for(let x=0;x<56;x++)if(b.get(x,y)==='F')b.set(x,y,' ');
  b.big('organ',16,1,{w:13,console:[22,2]});b.big('heart',33,42);
  for(const [x,y,s,sd] of [[24,19,1.1,0],[40,13,1.3,1],[6,15,0.9,2],[49,30,1.4,3],[14,40,1.2,4],[50,44,0.8,5],[27,33,1,6],[44,2,1.2,7]])b.big('tentacle',x,y,{s,seed:sd,ph:sd*0.37});
  const E=(x,y,d)=>b.ent(x,y,d);
  E(4,4,{id:'arrive',kind:'portal',n:'The Way Back',spr:'way',to:'shore',at:'@wayEnt',light:1.5});
  E(6,8,{id:'shrine4',kind:'shrine',n:'A Drowned Votive',spr:'shrine',light:3});
  E(22,6,{id:'choirmaster',kind:'npc',n:'The Choirmaster',spr:'choirmaster',talk:'choirmaster',beh:'still'});
  for(let i=0;i<14;i++){const x=13+(i%7)*3,y=9+Math.floor(i/7)*3;b.folk(x,y,'drowned',{beh:'still',face:-1,singer:1})}
  for(const [i,x] of [[1,38],[2,42],[3,46],[4,50]])E(x,5,{id:'mural'+i,kind:'thing',n:'A Mural of the Fall',spr:'mural'+(i-1),talk:'mural'+i});
  E(10,30,{id:'child',kind:'npc',n:'The Dreamed Child',spr:'child',talk:'child',beh:'sit',light:2.5});
  E(32,30,{id:'draft',kind:'npc',n:'The Other Draft',spr:'draft',talk:'draft',foe:'draft',beh:'still'});
  E(33,42,{id:'heart',kind:'thing',n:'The Heart of Aum',spr:'heart',talk:'heart',light:4});
  E(48,20,{id:'vestry',kind:'chest',n:'A Drowned Vestry Chest',spr:'chest',items:['vestments','eyestone','laughter'],chits:80});
  for(const [x,y] of [[30,13],[46,7],[51,14],[32,22],[47,22],[26,27]])b.foe(x,y,'choirspawn');
  for(const [x,y] of [[40,6],[33,25],[38,40],[15,28]])b.foe(x,y,'paleeye');
  return b;
}

const MAPS={};
(function(){
  const mk=(id,fn,o)=>{const b=fn();for(const e of b.ents)delete b.props[e.x+','+e.y];MAPS[id]=Object.assign({rows:b.out(),props:b.props,ents:b.ents,big:b.bigs},o)};
  mk('saltmarrow',buildSaltmarrow,{cliffs:1,n:'Saltmarrow — the Rib Quarter',floor:'.',amb:68,light:5.4,wind:1,bg:'ribs',parts:'ash',music:'city'});
  mk('catacombs',buildCatacombs,{n:'The Ossuary Catacombs',wallmix:{stone:['ossuary',0.3,'loculi',0.52]},floor:'o',amb:30,light:5,wind:0.25,bg:'none',parts:'dust',music:'deep'});
  mk('hush',buildHush,{cliffs:'hush',n:'The Hush',floor:'m',amb:84,light:4.8,wind:0.55,bg:'fog',parts:'paper',music:'hush'});
  mk('shore',buildShore,{cliffs:1,foam:1,n:'The Skull-Shore',floor:'s',amb:80,light:5.2,wind:1.3,bg:'skull',parts:'ash',music:'shore'});
  mk('choir',buildChoir,{cliffs:'flesh',n:'The Drowned Choir',floor:'f',amb:36,light:5,wind:0.3,bg:'deep',parts:'bubbles',music:'choir'});
})();

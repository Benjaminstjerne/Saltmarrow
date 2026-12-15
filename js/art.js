// ===== ART: procedural black & white pixel art =====
const TW=32, TH=16, WH=30;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const gr=v=>{v=Math.max(0,Math.min(255,v|0));return `rgb(${v},${v},${v})`};
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function hash(x,y,s){let h=(x*374761393+y*668265263+(s|0)*1442695041)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967296}
function rnd(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function ditherData(d,w,h,levels){
  const L=levels.length-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]===0)continue;
    const v=d[i]/255*L+(BAYER[(x&3)+((y&3)<<2)]/16-0.5)*0.9;let q=Math.round(v);q=q<0?0:q>L?L:q;const o=levels[q];d[i]=d[i+1]=d[i+2]=o}
}
const RAMP=[4,24,52,86,124,166,208,238];

// ---------- floor tiles ----------
const ART={cache:{}};
ART.floor=function(type,variant,frame){
  const key='f'+type+variant+'_'+(frame||0);if(ART.cache[key])return ART.cache[key];
  const c=mkC(TW,TH),g=c.getContext('2d'),id=g.createImageData(TW,TH),d=id.data;
  const seed=variant*97+type.length*13;
  for(let py=0;py<TH;py++){const hw=py<8?(py+1)*2:(16-py)*2;
    for(let px=16-hw;px<16+hw;px++){
      const a=(px+0.5-16)/32+(py+0.5)/16, b=(py+0.5)/16-(px+0.5-16)/32;
      const n=hash(px,py,seed);let v=80;
      switch(type){
        case 'cobble':{const N=3,cb=Math.floor(b*N),aa=a*N+(cb%2)*0.5,ca=Math.floor(aa),fa=aa-ca,fb=b*N-cb;
          const e=Math.min(fa,1-fa,fb,1-fb);v=70+hash(ca,cb,seed)*36+n*10;if(e<0.08)v=30;else if(e<0.17)v-=12;else if(fa<0.32&&fb<0.32)v+=10;break}
        case 'plank':{const k=Math.floor(a*4),f=a*4-k;v=66+hash(k,0,seed)*20+Math.sin(b*40+k*3)*5+n*8;if(f<0.1)v=24;if(hash(k,Math.floor(b*3),seed)>0.85&&Math.abs(b*3%1-0.5)<0.06)v=30;break}
        case 'ash':v=44+n*22+(hash(px>>1,py,seed)>0.9?24:0);break;
        case 'dirt':v=52+n*18+(hash(px,py>>1,seed+3)>0.93?40:0);break;
        case 'bone':{v=120+n*22;const cr=Math.abs(Math.sin(a*9+b*4+variant)*Math.cos(b*7-a*3));if(cr<0.06)v=70;if((a<0.06||b<0.06))v-=18;break}
        case 'marsh':{const p=Math.sin(a*6.3+variant)*Math.cos(b*5.1)+n*0.6;v=p>0.7?44:96+n*20;if(hash(px,py,seed+9)>0.96)v=150;break}
        case 'flesh':{const vein=Math.abs(Math.sin(a*11+Math.sin(b*7)*1.5+variant));v=86+n*16-(vein<0.12?40:0)+Math.sin(b*20)*4;break}
        case 'water':{const w=Math.sin((a*5+b*2)*Math.PI+frame*Math.PI/2)+Math.sin((b*7-a*2)*Math.PI+frame*1.3);v=20+n*8+(w>1.5?46:w>1.1?20:0);break}
        case 'bridge':{const k=Math.floor(b*5),f=b*5-k;v=82+hash(k,1,seed)*20+n*10;if(f<0.14)v=14;if(a<0.1||a>0.9)v=40;break}
      }
      // diamond edge darkening (ambient occlusion)
      const edge=Math.min(a,b,1-a,1-b);if(edge<0.05)v*=0.8;
      const i=(py*TW+px)*4;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v));d[i+3]=255}}
  g.putImageData(id,0,0);ART.cache[key]=c;return c;
};
// ---------- walls ----------
ART.wall=function(type,variant){
  const key='w'+type+variant;if(ART.cache[key])return ART.cache[key];
  const H=TH+WH,c=mkC(TW,H),g=c.getContext('2d'),id=g.createImageData(TW,H),d=id.data,seed=variant*31+7;
  const base={stone:[150,108,70],rib:[226,196,150],shelf:[120,70,44],fleshw:[120,92,58]}[type];
  for(let y=0;y<H;y++)for(let x=0;x<TW;x++){
    let face=-1,u=0,v=0;
    if(Math.abs(x+0.5-16)/16+Math.abs(y+0.5-8)/8<=1){face=0;u=(x+0.5-16)/32+(y+0.5)/16;v=(y+0.5)/16-(x+0.5-16)/32}
    else if(x<16){const y0=8+x*0.5;if(y>=y0&&y<y0+WH){face=1;u=x/16;v=(y-y0)/WH}}
    else{const y0=16-(x-16)*0.5;if(y>=y0&&y<y0+WH){face=2;u=(x-16)/16;v=(y-y0)/WH}}
    if(face<0)continue;
    const n=hash(x,y,seed);let val=base[face]+n*14-7;
    if(type==='stone'){
      if(face>0){const row=Math.floor(v*6),off=(row%2)*0.5,bu=u*2+off,fu=bu-Math.floor(bu),fv=v*6-row;
        if(fv<0.13||fu<0.07)val*=0.55;else val+=hash(Math.floor(bu),row,seed+face)*16-8;
        if(v>0.85)val*=0.8}
      else{if(hash(x>>2,y>>1,seed)>0.8)val-=14}
    } else if(type==='rib'){
      if(face>0){const ring=Math.sin(v*Math.PI*5+variant);val+=ring*10;if(Math.abs(ring)>0.97)val-=40;val-=v*26;
        if(face===1)val+=(1-u)*10}
      else val+=8;
      if(hash(x,y,seed+2)>0.985)val-=60;
    } else if(type==='shelf'){
      if(face>0){const sh=v*4,shi=Math.floor(sh),sf=sh-shi;
        if(sf<0.12)val=face===1?90:60;else{const bk=Math.floor(u*(6+shi)),h=hash(bk,shi,seed+face);
          val=30+h*110*(face===1?1:0.7);if(sf<0.12+h*0.25)val=12;if(u*(6+shi)-bk<0.12)val*=0.5}}
    } else if(type==='fleshw'){
      const vein=Math.abs(Math.sin(u*9+v*6+Math.sin(v*11+variant)*2));if(vein<0.1)val-=40;val+=Math.sin(v*30)*5;
      if(face>0&&v>0.8)val*=0.7;
    }
    // edge line between faces / silhouette
    if(face>0){if((face===1&&x===15)||(face===2&&x===16))val*=face===1?1.08:0.7;if(v<0.04)val*=1.2}
    const i=(y*TW+x)*4;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,val));d[i+3]=255;
  }
  g.putImageData(id,0,0);ART.cache[key]=c;return c;
};

// ---------- sprite cache with outline ----------
function outline(c){
  const g=c.getContext('2d'),w=c.width,h=c.height,id=g.getImageData(0,0,w,h),d=id.data,o=new Uint8ClampedArray(d);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]>40)continue;
    const nb=(xx,yy)=>xx>=0&&yy>=0&&xx<w&&yy<h&&d[(yy*w+xx)*4+3]>40;
    if(nb(x-1,y)||nb(x+1,y)||nb(x,y-1)||nb(x,y+1)){o[i]=o[i+1]=o[i+2]=6;o[i+3]=255}}
  id.data.set(o);g.putImageData(id,0,0);return c;
}

// ---------- humanoids ----------
// spec: skin coat coat2 len(robe|long|short) hood hat hair hairc h cloak cloakc prop face bent ghost race
function drawHum(g,s,fr,fl){
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(x|0,y|0,w,h)};
  const H=s.h||28,cx=12,fy=38,walk=fr>=2,bob=(fr===1||walk)?1:0,stoop=s.bent?2:0;
  const legH=Math.round(H*0.32),bodyH=Math.round(H*0.42),headH=6;
  const hipY=fy-legH,shY=hipY-bodyH+bob,hy=shY-headH+stoop;
  const bw=s.wide||8;
  // cloak behind
  if(s.cloak){const off=[1,2,3,2][fl];g.fillStyle=gr(s.cloakc??40);g.beginPath();g.moveTo(cx-bw/2,shY+1);g.lineTo(cx+bw/2-1,shY+1);
    g.lineTo(cx+bw/2+off+2,fy-2);for(let i=0;i<4;i++)g.lineTo(cx+bw/2+off+2-i*3,fy-2+((i+fl)%2?-2:0));g.lineTo(cx-bw/2-1+off*0.5,fy-1);g.closePath();g.fill()}
  // legs
  const la=walk?(fr===2?-1:1):0;
  if(s.len!=='robe'){P(cx-3+la,hipY,2,legH-(walk&&fr===2?1:0),s.legc??36);P(cx+1-la,hipY,2,legH-(walk&&fr===3?1:0),(s.legc??36)-8);
    P(cx-3+la,fy-1,3,1,20);P(cx+1-la,fy-1,3,1,16)}
  // body
  const len=s.len==='robe'?legH+bodyH:s.len==='long'?bodyH+Math.round(legH*0.6):bodyH;
  for(let y=0;y<len;y++){const t=y/len,w=Math.round(bw-1+t*(s.len==='robe'?4:s.len==='long'?3:0));
    const v=(s.coat??90)+(y<2?10:0)-(t>0.9?14:0);P(cx-w/2,shY+y,w,1,v);P(cx+w/2-2,shY+y,2,1,v-26)}
  if(s.coat2!=null)P(cx-1,shY+1,2,len-1,s.coat2);
  // race features
  if(s.race==='hollowkin'){for(let i=0;i<3;i++)P(cx-2,shY+2+i*2,4,1,200);P(cx-1,shY+3,2,2,250)}
  // arms
  const sw=walk?(fr===2?1:-1):0;
  P(cx-bw/2-1,shY+1+sw,2,bodyH-2,(s.coat??90)-14);P(cx+bw/2-1,shY+1-sw,2,bodyH-2,(s.coat??90)-34);
  P(cx-bw/2-1,shY+bodyH-1+sw,2,2,s.skin??170);P(cx+bw/2-1,shY+bodyH-1-sw,2,2,(s.skin??170)-30);
  // prop
  const hx=cx+bw/2,hY=shY+bodyH-1-sw;
  switch(s.prop){
    case 'staff':P(hx,hY-18,1,26,70);P(hx-1,hY-19,3,2,140);break;
    case 'jar':P(cx-bw/2-3,hipY-2,4,5,190);P(cx-bw/2-2,hipY-1,2,2,250);break;
    case 'book':P(hx-1,hY-2,4,5,60);P(hx,hY-1,2,3,180);break;
    case 'rifle':P(hx,hY-16,1,20,46);P(hx-1,hY-17,2,2,160);break;
    case 'pipe':P(cx+3,hy+4,3,1,60);P(cx+5,hy+2,2,2,200);break;
    case 'needles':P(hx-2,hY-1,5,1,210);P(hx-1,hY,3,3,150);break;
    case 'quill':P(hx,hY-5,1,6,230);break;
    case 'blade':P(hx,hY-8,1,10,200);P(hx-1,hY+1,3,1,80);break;
    case 'lamp':P(hx-1,hY,3,4,240);break;
    case 'scissors':P(hx,hY,2,2,220);break;
  }
  // head
  const sk=s.skin??170;
  P(cx-3,hy,6,6,sk);P(cx-3,hy,1,1,0);P(cx+2,hy,1,1,0);P(cx+2,hy+1,1,5,sk-34);P(cx-2,hy+6,4,1,sk-50);
  const ex=cx;
  switch(s.face){
    case 'blank':break;
    case 'smile':P(cx-3,hy+3,6,2,250);P(cx-2,hy+4,4,1,30);P(ex-1,hy+1,1,1,20);P(ex+1,hy+1,1,1,20);break;
    case 'sewn':P(ex-1,hy+2,1,1,20);P(ex+1,hy+2,1,1,20);P(ex-1,hy+4,3,1,30);break;
    case 'glow':P(ex-1,hy+2,1,1,255);P(ex+1,hy+2,1,1,255);break;
    case 'hollow':P(ex-1,hy+2,1,2,8);P(ex+1,hy+2,1,2,8);break;
    case 'scribble':P(ex-2,hy+3,1,1,10);P(ex+1,hy+2,1,1,10);P(cx-3,hy+1,6,1,sk-60);P(cx-2,hy+4,5,1,sk-70);break;
    default:P(ex-1,hy+2,1,1,s.race==='cinderling'?255:20);P(ex+1,hy+2,1,1,s.race==='cinderling'?255:20);P(ex,hy+4,2,1,sk-60);
  }
  if(s.race==='glasswight'){P(cx-2,hy+1,1,4,sk+40);P(cx+1,hy,1,3,sk-50)}
  if(s.race==='saltborn'){P(cx-1,hy+1,1,1,sk-40);P(cx,hy+5,1,1,sk-40)}
  // hair
  const hc=s.hairc??40;
  if(!s.hood){switch(s.hair){
    case 'short':P(cx-3,hy-1,6,2,hc);P(cx-3,hy,1,3,hc);break;
    case 'long':P(cx-3,hy-1,6,2,hc);P(cx-4,hy,2,8,hc);P(cx+2,hy,1,6,hc-10);break;
    case 'bun':P(cx-3,hy-1,6,2,hc);P(cx-2,hy-3,4,2,hc);break;
    case 'wild':P(cx-4,hy-2,8,3,hc);P(cx-4,hy,1,5,hc);P(cx+3,hy,1,4,hc);break;
  }}
  if(s.hood){const hv=s.hoodc??(s.coat??90)-10;P(cx-4,hy-2,8,3,hv);P(cx-4,hy,2,7,hv);P(cx+2,hy,2,7,hv-24);P(cx-3,hy-3,6,1,hv)}
  switch(s.hat){
    case 'tricorne':P(cx-5,hy-1,10,2,30);P(cx-3,hy-3,6,2,36);break;
    case 'wide':P(cx-6,hy-1,12,1,26);P(cx-3,hy-4,6,3,34);break;
    case 'top':P(cx-4,hy-1,8,1,20);P(cx-3,hy-7,6,6,26);P(cx-3,hy-3,6,1,140);break;
    case 'cap':P(cx-3,hy-2,7,2,60);P(cx+2,hy-1,3,1,50);break;
    case 'candles':for(let i=0;i<5;i++){P(cx-4+i*2,hy-4,1,3,230);P(cx-4+i*2,hy-6+(i%2),1,2,255)}break;
    case 'mitre':P(cx-3,hy-6,6,5,200);P(cx-1,hy-7,2,1,200);P(cx-1,hy-5,1,3,60);break;
  }
}
const HUM={
  ophel:{skin:150,coat:70,len:'long',hair:'short',hairc:30,face:'sewn',prop:'jar',bent:1,h:29},
  wick:{skin:175,coat:100,coat2:60,len:'short',hair:'wild',hairc:30,face:'hollow',prop:'scissors',h:22},
  kesh:{skin:160,coat:120,len:'robe',hair:'bun',hairc:60,wide:11,prop:'none',h:27},
  tobin:{skin:200,coat:150,len:'short',hair:'short',hairc:60,h:21},
  teethe:{skin:180,coat:150,coat2:70,len:'long',hat:'top',face:'smile',h:28},
  corvin:{skin:170,coat:60,coat2:180,len:'short',hat:'none',hair:'short',hairc:30,face:'blank',prop:'pipe',h:27},
  ama:{skin:150,coat:110,len:'robe',hood:1,hoodc:90,prop:'needles',bent:1,h:24},
  quillon:{skin:140,coat:80,len:'long',hat:'wide',prop:'none',h:31,wide:7},
  hask:{skin:130,coat:170,coat2:60,len:'long',hair:'bun',hairc:20,wide:11,h:29},
  jem:{skin:140,coat:100,len:'robe',hair:'wild',hairc:170,prop:'none',bent:1,h:27},
  cauldwell:{skin:220,coat:200,len:'robe',hair:'none',prop:'quill',h:28,ghost:1},
  sergeant:{skin:120,coat:110,coat2:160,len:'short',hat:'cap',face:'blank',prop:'rifle',h:28},
  cartographer:{skin:165,coat:60,coat2:120,len:'long',hair:'bun',hairc:200,prop:'quill',h:28,cloak:1,cloakc:30},
  choirmaster:{skin:120,coat:70,len:'robe',hat:'mitre',face:'hollow',h:33,wide:9,cloak:1,cloakc:24},
  child:{skin:250,coat:235,len:'robe',hair:'short',hairc:240,face:'glow',h:20},
  pell:{skin:236,coat:220,len:'robe',hat:'candles',hair:'none',h:19,face:'glow'},
  draft:{skin:160,coat:50,len:'long',face:'scribble',hair:'wild',hairc:30,cloak:1,cloakc:20,h:28}
};
ART.playerSpec=function(pc){
  const a=pc.look,race=pc.race;
  const skin=race==='saltborn'?220:race==='glasswight'?190:race==='cinderling'?110:[150,175,125,195][a.skin||0];
  return {skin,coat:[55,95,150][a.coat],coat2:a.coat===2?70:null,len:a.len||'long',hair:['none','short','long','bun','wild'][a.hair],hairc:[30,90,200][a.hairc||0],
    hood:a.head===1,hat:[null,null,'tricorne','wide'][a.head],cloak:!!a.cloak,cloakc:a.coat===0?24:40,race,h:28,
    prop:{sellsword:'blade',weaver:'staff',gloam:'blade',priest:'lamp',witness:'quill'}[pc.cls]};
};
ART.humFrame=function(key,spec,fr,fl){
  const k='h'+key+fr+fl;if(ART.cache[k])return ART.cache[k];
  const c=mkC(24,42);drawHum(c.getContext('2d'),spec,fr,fl);outline(c);ART.cache[k]=c;return c;
};

// ---------- foes & specials ----------
ART.foeFrame=function(type,fr){
  const k='e'+type+fr;if(ART.cache[k])return ART.cache[k];
  const big=type==='queen'||type==='spawn';const c=mkC(big?36:24,big?36:42),g=c.getContext('2d');
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(x|0,y|0,w,h)};
  const W=c.width,fy=c.height-4,cx=W/2|0,f=fr%2;
  switch(type){
    case 'rat':P(cx-5,fy-5,10,4,80);P(cx-4,fy-6,7,1,96);P(cx+4,fy-6,4,4,90);P(cx+7,fy-4,2,1,240);P(cx+6,fy-3,2,1,230);P(cx+6,fy-5,1,1,250);
      P(cx-9,fy-3+f,4,1,120);P(cx-11,fy-2,2,1,120);P(cx-4+f,fy-1,1,1,50);P(cx+2-f,fy-1,1,1,50);P(cx+5,fy-7,1,1,140);break;
    case 'ghoul':{const s={skin:200,coat:170,len:'short',face:'hollow',hair:'wild',hairc:220,bent:1,h:26,legc:150,wide:7};drawHum(g,s,fr,0);
      P(cx-6,fy-14,2,9,190);P(cx+5,fy-14,2,10,160);P(cx-2,fy-20,1,1,255);break}
    case 'worm':for(let i=0;i<5;i++){const y=fy-3-Math.round(Math.sin(i*1.2+f*1.5)*1.5);P(cx-8+i*3,y-2,4,4,210-i*12);P(cx-8+i*3,y-2,4,1,240)}P(cx+6,fy-6,2,2,40);break;
    case 'queen':{for(let i=0;i<6;i++){const r=6+Math.sin(i)*2,yy=fy-8-i*2+f;g.fillStyle=gr(210-i*14);g.beginPath();g.ellipse(cx-8+i*3,yy,r,r*0.7,0,0,7);g.fill()}
      for(let i=0;i<5;i++)P(cx+4+i*2,fy-26+((i+f)%2),1,4,250);P(cx+8,fy-20,2,2,10);P(cx+11,fy-20,2,2,10);
      for(let i=0;i<4;i++)P(cx-10+i*5,fy-4,1,3+((i+f)%2)*2,30);break}
    case 'wraith':{const b=f;g.fillStyle=gr(48);g.beginPath();g.moveTo(cx-4,fy-28+b);g.lineTo(cx+4,fy-28+b);g.lineTo(cx+7,fy-6+b);
      for(let i=0;i<5;i++)g.lineTo(cx+7-i*3.5,fy-4+b+((i+f)%2?-3:0));g.lineTo(cx-7,fy-6+b);g.closePath();g.fill();
      P(cx-3,fy-30+b,6,3,70);P(cx-2,fy-29+b,4,2,4);P(cx-6,fy-22+b,2,8,40);P(cx+5,fy-22+b,2,8,30);P(cx-2,fy-20+b,4,1,90);break}
    case 'spawn':{for(let i=0;i<7;i++){const a=i/7*Math.PI*2+f*0.3,len=10+hash(i,1,3)*6;g.strokeStyle=gr(90+i*8);g.lineWidth=2;g.beginPath();g.moveTo(cx,fy-12);
      g.quadraticCurveTo(cx+Math.cos(a)*len*0.6,fy-12+Math.sin(a)*len*0.3-6,cx+Math.cos(a+0.4)*len,fy-12+Math.sin(a+0.4)*len*0.5);g.stroke()}
      g.fillStyle=gr(120);g.beginPath();g.ellipse(cx,fy-12,8,7,0,0,7);g.fill();P(cx-3,fy-13,6,2,10);P(cx-2,fy-13,1,1,240);P(cx+1,fy-13,1,1,240);P(cx-4,fy-9,8,1,40);break}
    case 'eye':{const yy=fy-18+f;g.fillStyle=gr(232);g.beginPath();g.arc(cx,yy,6,0,7);g.fill();P(cx-1,yy-2,4,4,40);P(cx,yy-1,2,2,4);P(cx,yy-2,1,1,255);
      P(cx-5,yy+1,3,1,150);P(cx+3,yy+3,2,1,150);P(cx-1,yy+6,1,6,120);P(cx-3,yy+5,1,4,110);P(cx+2,yy+5,1,5,110);break}
    case 'teethe':drawHum(g,HUM.teethe,fr,0);break;
    case 'draft':drawHum(g,HUM.draft,fr,fr%4);break;
  }
  outline(c);ART.cache[k]=c;return c;
};
// moth (Hesper) small sprite drawn live
ART.moth=function(g,x,y,t,v){const f=Math.sin(t*22)>0;g.fillStyle=gr(v||210);
  if(f){g.fillRect(x-3,y-1,3,2);g.fillRect(x+1,y-1,3,2)}else{g.fillRect(x-2,y-2,2,3);g.fillRect(x+1,y-2,2,3)}g.fillStyle=gr(90);g.fillRect(x,y-1,1,3)};

// ---------- props (drawn live, sway with wind) ----------
const TREES={};
function treeShape(seed){if(TREES[seed])return TREES[seed];const r=rnd(seed),br=[];
  (function grow(x,y,a,len,w,d){const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;br.push([x,y,x2,y2,w,d]);
    if(d<4){const n=d<1?3:2;for(let i=0;i<n;i++)grow(x2,y2,a+(r()-0.5)*1.4,len*(0.6+r()*0.2),Math.max(1,w-1),d+1)}})(0,0,-Math.PI/2+(r()-0.5)*0.3,12,3,0);
  return TREES[seed]=br}
ART.prop=function(g,type,cx,cy,t,wind,seed,lit){
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
  switch(type){
    case 'tree':{const br=treeShape(seed);for(const [x1,y1,x2,y2,w,d] of br){const s1=Math.sin(t*1.7+seed+d)*wind*d*0.9,s2=Math.sin(t*1.7+seed+d+1)*wind*(d+1)*0.9;
        g.strokeStyle=gr(36+d*6);g.lineWidth=w;g.beginPath();g.moveTo(cx+x1+s1,cy+y1);g.lineTo(cx+x2+s2,cy+y2);g.stroke()}
      P(cx-2,cy-1,5,2,20);break}
    case 'lamp':{const fl=0.85+0.15*Math.sin(t*9+seed)*Math.sin(t*3.3);P(cx-1,cy-26,2,26,44);P(cx-3,cy-1,6,2,30);P(cx-1,cy-27,6,1,50);
      P(cx+3,cy-26,1,2,60);P(cx+1,cy-24,5,6,60);P(cx+2,cy-23,3,4,180+70*fl);break}
    case 'grave':{P(cx-5,cy-12,10,12,118);P(cx-4,cy-13,8,1,118);P(cx+3,cy-12,2,12,82);P(cx-1,cy-10,2,6,70);P(cx-3,cy-8,6,2,70);P(cx-6,cy-1,12,2,60);break}
    case 'pillar':{P(cx-5,cy-44,10,44,170);P(cx+1,cy-44,4,44,120);P(cx-6,cy-46,12,3,200);P(cx-6,cy-3,12,3,140);for(let i=0;i<3;i++)P(cx-3+i*3,cy-42,1,38,140);break}
    case 'bones':{P(cx-6,cy-1,5,1,200);P(cx-6,cy-2,1,3,210);P(cx+2,cy+1,4,1,190);P(cx-1,cy-3,3,3,215);P(cx,cy-2,1,1,30);break}
    case 'crate':{P(cx-7,cy-10,14,10,90);P(cx,cy-10,7,10,64);P(cx-7,cy-12,14,2,120);P(cx-7,cy-6,14,1,50);P(cx-1,cy-10,1,10,40);break}
    case 'well':{g.fillStyle=gr(110);g.beginPath();g.ellipse(cx,cy-3,11,6,0,0,7);g.fill();g.fillStyle=gr(14);g.beginPath();g.ellipse(cx,cy-4,8,4,0,0,7);g.fill();
      P(cx-11,cy-3,22,3,84);P(cx-9,cy-22,1,19,60);P(cx+8,cy-22,1,19,50);P(cx-10,cy-23,20,2,70);P(cx,cy-21,1,12+Math.sin(t)*1,140);break}
    case 'tentacle':{let x=cx,y=cy;for(let i=0;i<14;i++){const w=Math.max(1,6-i*0.4),sx=Math.sin(t*1.6+seed+i*0.45)*i*0.55*(0.5+wind);
        P(x+sx-w/2,y-i*3-3,w,4,96+i*4);if(i%3===1)P(x+sx-w/2,y-i*3-2,1,1,200)}break}
    case 'statue':{P(cx-7,cy-6,14,6,100);P(cx+1,cy-6,6,6,70);P(cx-3,cy-30,6,24,150);P(cx+1,cy-30,2,24,110);P(cx-11,cy-27,22,3,140);P(cx-3,cy-35,6,6,160);
      for(let i=0;i<8;i++)P(cx-2+(i%3)*2,cy-27+i*3,1,1,60);break}
    case 'mirror':{g.fillStyle=gr(40);g.beginPath();g.ellipse(cx,cy-18,8,15,0,0,7);g.fill();g.fillStyle=gr(lit?150+Math.sin(t*2)*40:110);g.beginPath();g.ellipse(cx,cy-18,6,13,0,0,7);g.fill();
      for(let i=0;i<5;i++)P(cx-4+hash(i,Math.floor(t*3),seed)*8,cy-28+i*5,3,1,220);break}
  }
};
ART.propH={tree:42,lamp:30,grave:14,pillar:48,bones:4,crate:12,well:24,tentacle:44,statue:36,mirror:34};

// entity "thing" sprites drawn live
ART.thing=function(g,type,cx,cy,t,seed){
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
  switch(type){
    case 'grave_new':P(cx-6,cy-16,12,16,190);P(cx-5,cy-17,10,1,190);P(cx+3,cy-16,3,16,140);for(let i=0;i<4;i++)P(cx-4,cy-13+i*3,7,1,90);P(cx-7,cy-1,14,2,70);P(cx-2,cy+1,3,2,220);P(cx-1,cy,1,1,120);break;
    case 'stair':P(cx-12,cy-4,24,8,20);for(let i=0;i<4;i++)P(cx-10+i*2,cy-3+i*2,18-i*4,1,80-i*15);P(cx-12,cy-14,2,12,70);P(cx+10,cy-14,2,12,60);P(cx-12,cy-15,24,2,90);break;
    case 'shrine':{const f=0.8+0.2*Math.sin(t*7+seed);P(cx-4,cy-6,8,6,110);P(cx-3,cy-16,6,10,70);P(cx-2,cy-14,4,6,200*f+50);P(cx-4,cy-17,8,1,120);break}
    case 'hlamp':{const f=0.8+0.2*Math.sin(t*11);P(cx-1,cy-26,2,26,44);P(cx-3,cy-1,6,2,30);P(cx-4,cy-34,9,9,70);P(cx-3,cy-33,7,7,170*f+60);ART.moth(g,cx,cy-30+Math.sin(t*3)*2,t,40);break}
    case 'lectern':P(cx-2,cy-12,4,12,80);P(cx-6,cy-16,12,4,110);P(cx-5,cy-17,10,2,220);P(cx,cy-17,1,2,90);P(cx-4,cy-1,8,2,60);break;
    case 'door':P(cx-6,cy-26,12,26,46);P(cx-5,cy-25,10,24,64);P(cx+2,cy-13,2,2,210);P(cx-3,cy-22,6,3,120);P(cx-7,cy-27,14,2,90);break;
    case 'chest':P(cx-6,cy-7,12,7,96);P(cx,cy-7,6,7,66);P(cx-6,cy-9,12,2,130);P(cx-1,cy-6,2,3,210);break;
    case 'nest':for(let i=0;i<10;i++){P(cx-10+hash(i,1,seed)*20,cy-6+hash(i,2,seed)*6,4,2,30+hash(i,3,seed)*60)}P(cx-3,cy-9,6,4,180);P(cx-1,cy-8,2,2,240);break;
    case 'book':P(cx-3,cy-10,6,10,70);P(cx-7,cy-14,14,5,190);P(cx,cy-14,1,5,80);P(cx-6,cy-13,5,1,100);P(cx+2,cy-12,4,1,100);break;
    case 'fwell':{g.fillStyle=gr(200);g.beginPath();g.ellipse(cx,cy-2,12,6,0,0,7);g.fill();g.fillStyle=gr(4);g.beginPath();g.ellipse(cx,cy-3,9,4,0,0,7);g.fill();
      P(cx-3+Math.sin(t)*3,cy-4,2,1,60);break}
    case 'mirror':ART.prop(g,'mirror',cx,cy,t,0,seed,true);break;
    case 'archivist':{for(let i=0;i<26;i++){const a=hash(i,1,5),b=hash(i,2,5);P(cx-12+a*22,cy-4-b*20+(b*20>14?Math.sin(t*2+i)*0.6:0),5,3,150+hash(i,3,5)*90)}
      P(cx-2,cy-15,5,3,250);P(cx-1,cy-15,2,2,10);for(let i=0;i<5;i++)P(cx-13+i*6,cy-3-Math.abs(Math.sin(t*1.5+i))*3,1,4,200);break}
    case 'heart':{const b=1+0.12*Math.sin(t*1.4);for(let i=0;i<5;i++){g.strokeStyle=gr(150+i*20);g.lineWidth=2;g.beginPath();
        g.ellipse(cx,cy-26,(10+i*2)*b,(6+i*3)*b,t*0.3+i,0,7);g.stroke()}g.fillStyle=gr(255);g.beginPath();g.arc(cx,cy-26,4*b,0,7);g.fill();break}
  }
};

// ---------- portraits ----------
ART.portrait=function(cv,sp){
  const W=56,H=64;cv.width=W;cv.height=H;const g=cv.getContext('2d');g.clearRect(0,0,W,H);
  const r=rnd(sp.seed||1),P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(x|0,y|0,w,h)};
  // backdrop
  const bg=g.createRadialGradient(20,18,4,28,32,46);bg.addColorStop(0,gr(sp.bg??64));bg.addColorStop(1,gr(6));g.fillStyle=bg;g.fillRect(0,0,W,H);
  if(sp.icon){drawIcon(g,sp.icon,W,H);finishP(cv,g,W,H);return}
  const skin=sp.skin??170,cx=28+((r()*3)|0)-1,cy=30,rx=10+r()*2.5,ry=13+r()*2;
  // shoulders
  const coat=sp.coat??70;g.fillStyle=gr(coat);g.beginPath();g.moveTo(4,H);g.quadraticCurveTo(8,46,cx-6,47);g.lineTo(cx+6,47);g.quadraticCurveTo(48,46,52,H);g.fill();
  g.fillStyle=gr(coat-28);g.fillRect(cx+4,48,24,16);
  if(sp.race==='hollowkin'){for(let i=0;i<4;i++)P(cx-8,50+i*3,16,1,210);P(cx-2,52,4,3,250);P(cx-4,52,2,2,200);P(cx+2,52,2,2,200)}
  // neck
  P(cx-4,cy+10,8,9,skin-40);
  // head per pixel shading
  const L=[-0.55,-0.5,0.67];
  for(let y=cy-ry;y<cy+ry;y++)for(let x=cx-rx;x<cx+rx;x++){const nx=(x-cx)/rx,ny=(y-cy)/ry,dd=nx*nx+ny*ny*(ny>0?1.15:1);if(dd>1)continue;
    const nz=Math.sqrt(Math.max(0,1-dd)),sh=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);let v=skin*(0.3+0.85*sh);
    if(sp.race==='glasswight'&&(Math.abs((x*0.7+y)%9)<0.8||Math.abs((x*1.3-y)%11)<0.8))v+=50;
    if(sp.race==='saltborn'&&hash(x,y,3)>0.94)v-=40;
    if(sp.ghost)v=v*0.7+70;P(x,y,1,1,v)}
  // features
  const ey=cy-2+((r()*2)|0),es=4+r()*1.2;
  const eye=(x)=>{switch(sp.eyes){
    case 'none':P(x-2,ey-1,4,3,skin*0.5);P(x-2,ey,4,1,skin*0.3);break;
    case 'hollow':P(x-2,ey-1,4,4,6);break;
    case 'glow':P(x-2,ey-1,4,3,30);P(x-1,ey,2,1,255);break;
    case 'ink':P(x-2,ey-1,4,3,6);P(x,ey-1,1,1,140);break;
    default:{const c=sp.race==='cinderling'?255:20;P(x-2,ey,4,1,skin*0.45);P(x-1,ey,2,1,c);P(x,ey,1,1,sp.race==='cinderling'?255:230);P(x-2,ey-3,5,1,(sp.hairc??40))}}};
  eye(cx-es);eye(cx+es);
  // nose
  if(sp.mouth!=='smile'){P(cx+1,ey+2,1,6,skin*0.55);P(cx-1,ey+7,3,1,skin*0.5)}
  // mouth
  const my=cy+8;
  switch(sp.mouth){
    case 'sewn':P(cx-4,my,8,1,50);for(let i=0;i<4;i++)P(cx-3+i*2,my-1,1,3,20);break;
    case 'smile':{g.fillStyle=gr(245);g.beginPath();g.ellipse(cx,my-2,rx-1,5,0,0,Math.PI);g.fill();for(let i=0;i<9;i++)P(cx-rx+3+i*2,my-2,1,4,60);P(cx-rx+1,my-2,(rx-1)*2,1,30);break}
    case 'none':break;
    default:P(cx-3,my,7,1,skin*0.4);P(cx-2,my+2,5,1,skin*0.75);
  }
  if(sp.scar)P(cx-es-3,ey-5,1,11,skin*1.25);
  // hair / hood / hat
  const hc=sp.hairc??40;
  if(sp.hood){g.fillStyle=gr(sp.hoodc??coat);g.beginPath();g.moveTo(cx-rx-6,cy+18);g.quadraticCurveTo(cx-rx-6,cy-ry-8,cx,cy-ry-8);g.quadraticCurveTo(cx+rx+6,cy-ry-8,cx+rx+6,cy+18);
    g.lineTo(cx+rx,cy+16);g.quadraticCurveTo(cx+rx+1,cy-ry+2,cx,cy-ry+1);g.quadraticCurveTo(cx-rx-1,cy-ry+2,cx-rx,cy+16);g.closePath();g.fill()}
  else switch(sp.hair){
    case 'short':g.fillStyle=gr(hc);g.beginPath();g.ellipse(cx,cy-ry+4,rx+1,7,0,Math.PI,0);g.fill();P(cx-rx-1,cy-ry+4,3,8,hc);break;
    case 'long':g.fillStyle=gr(hc);g.beginPath();g.ellipse(cx,cy-ry+4,rx+2,8,0,Math.PI,0);g.fill();P(cx-rx-2,cy-ry+4,4,26,hc);P(cx+rx-2,cy-ry+4,4,22,hc*0.7);break;
    case 'bun':g.fillStyle=gr(hc);g.beginPath();g.ellipse(cx,cy-ry+4,rx+1,7,0,Math.PI,0);g.fill();g.beginPath();g.arc(cx,cy-ry-3,5,0,7);g.fill();break;
    case 'wild':for(let i=0;i<30;i++){const a=Math.PI+r()*Math.PI,d=rx+r()*5;P(cx+Math.cos(a)*d,cy-ry+5+Math.sin(a)*d*0.8,2,3,hc+r()*30)}break;
  }
  switch(sp.hat){
    case 'tricorne':P(cx-rx-6,cy-ry+1,rx*2+12,4,28);g.fillStyle=gr(34);g.beginPath();g.moveTo(cx-rx,cy-ry+1);g.lineTo(cx,cy-ry-9);g.lineTo(cx+rx,cy-ry+1);g.fill();break;
    case 'wide':P(cx-rx-9,cy-ry+1,rx*2+18,3,24);P(cx-rx+1,cy-ry-7,rx*2-2,8,32);break;
    case 'top':P(cx-rx-4,cy-ry+1,rx*2+8,3,20);P(cx-rx+1,cy-ry-14,rx*2-2,15,26);P(cx-rx+1,cy-ry-3,rx*2-2,2,150);break;
    case 'cap':P(cx-rx,cy-ry-1,rx*2,6,60);P(cx,cy-ry+3,rx+4,2,50);break;
    case 'candles':for(let i=0;i<7;i++){const x=cx-12+i*4;P(x,cy-ry-7,2,8,230);P(x,cy-ry-11-((i%2)*2),2,3,255)}P(cx-13,cy-ry,27,2,200);break;
    case 'mitre':g.fillStyle=gr(190);g.beginPath();g.moveTo(cx-rx,cy-ry+2);g.lineTo(cx,cy-ry-16);g.lineTo(cx+rx,cy-ry+2);g.fill();P(cx-1,cy-ry-12,2,12,60);break;
  }
  // extras
  switch(sp.extra){
    case 'jar':P(36,44,12,16,180);P(37,45,10,14,90);P(36,43,12,2,220);ART.moth(g,42,51,sp.t||0.3,230);break;
    case 'moth':for(let i=0;i<3;i++)ART.moth(g,10+i*16,10+((i*7)%9),i,220);break;
    case 'scribble':g.strokeStyle=gr(20);g.lineWidth=1;for(let i=0;i<10;i++){g.beginPath();g.moveTo(cx-rx+r()*rx*2,cy-ry+r()*ry*2);g.lineTo(cx-rx+r()*rx*2,cy-ry+r()*ry*2);g.stroke()}break;
    case 'inktears':P(cx-es-1,ey+2,1,8,40);P(cx+es,ey+2,1,11,40);break;
    case 'crabs':P(cx-es-1,ey-1,3,2,150);P(cx+es-1,ey,3,2,150);break;
    case 'glow':{const gg=g.createRadialGradient(cx,cy,2,cx,cy,30);gg.addColorStop(0,'rgba(255,255,255,0.5)');gg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gg;g.fillRect(0,0,W,H);break}
    case 'pipe':P(cx+3,cy+9,14,2,60);P(cx+15,cy+5,4,5,70);P(cx+16,cy+1,2,4,160);break;
  }
  finishP(cv,g,W,H);
};
function finishP(cv,g,W,H){const id=g.getImageData(0,0,W,H);ditherData(id.data,W,H,RAMP);g.putImageData(id,0,0)}
function drawIcon(g,ic,W,H){
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(x|0,y|0,w,h)};
  switch(ic){
    case 'grave':P(16,14,24,40,190);P(18,12,20,2,190);P(34,14,6,40,130);for(let i=0;i<5;i++)P(19,20+i*6,13,2,80);P(10,54,36,6,60);break;
    case 'well':g.fillStyle=gr(200);g.beginPath();g.ellipse(28,38,22,12,0,0,7);g.fill();g.fillStyle=gr(6);g.beginPath();g.ellipse(28,36,17,8,0,0,7);g.fill();break;
    case 'book':P(8,20,40,26,200);P(27,20,2,26,70);for(let i=0;i<6;i++){P(11,24+i*3,13,1,90);P(31,24+i*3,13,1,90)}P(8,46,40,3,60);break;
    case 'door':P(14,6,28,52,40);P(16,8,24,48,70);P(34,32,4,4,220);P(20,14,16,8,130);break;
    case 'mirror':g.fillStyle=gr(40);g.beginPath();g.ellipse(28,32,16,26,0,0,7);g.fill();g.fillStyle=gr(150);g.beginPath();g.ellipse(28,32,12,22,0,0,7);g.fill();P(22,20,10,2,230);P(24,36,10,1,230);break;
    case 'heart':for(let i=0;i<6;i++){g.strokeStyle=gr(140+i*20);g.lineWidth=2;g.beginPath();g.ellipse(28,32,8+i*3,6+i*4,i,0,7);g.stroke()}g.fillStyle=gr(255);g.beginPath();g.arc(28,32,5,0,7);g.fill();break;
    case 'lamp':P(26,4,4,60,44);P(18,14,20,20,70);P(21,17,14,14,230);ART.moth(g,28,24,0.2,40);break;
    case 'stair':for(let i=0;i<6;i++)P(8+i*3,20+i*6,40-i*6,5,140-i*20);break;
    case 'chest':P(10,26,36,24,100);P(10,20,36,8,140);P(26,30,4,6,220);break;
    case 'shrine':P(20,30,16,24,110);P(22,10,12,22,70);P(24,14,8,12,240);break;
    case 'lectern':P(25,30,6,30,80);P(12,18,32,12,120);P(14,16,28,4,220);break;
  }
}
ART.PORT={
  ophel:{seed:3,skin:140,coat:60,hair:'short',hairc:30,mouth:'sewn',extra:'jar',eyes:'normal'},
  wick:{seed:5,skin:180,coat:90,hair:'wild',hairc:30,eyes:'ink',extra:'inktears'},
  kesh:{seed:8,skin:160,coat:110,hair:'bun',hairc:70},
  tobin:{seed:11,skin:210,coat:150,hair:'short',hairc:60,race:'saltborn'},
  teethe:{seed:13,skin:180,coat:150,hat:'top',mouth:'smile'},
  corvin:{seed:17,skin:170,coat:50,hair:'short',hairc:30,eyes:'none',mouth:'none',extra:'pipe'},
  ama:{seed:19,skin:150,coat:110,hood:1,hoodc:90,eyes:'glow'},
  quillon:{seed:23,skin:140,coat:70,hat:'wide'},
  hask:{seed:29,skin:130,coat:170,hair:'bun',hairc:20,scar:1},
  jem:{seed:31,skin:140,coat:100,hair:'wild',hairc:170},
  cauldwell:{seed:37,skin:220,coat:200,hair:'none',ghost:1,bg:110},
  sergeant:{seed:41,skin:120,coat:110,hat:'cap',eyes:'none',mouth:'none',bg:90},
  cartographer:{seed:43,skin:165,coat:60,hair:'bun',hairc:200},
  choirmaster:{seed:47,skin:120,coat:60,hat:'mitre',eyes:'hollow',extra:'crabs',bg:30},
  child:{seed:53,skin:250,coat:235,hair:'short',hairc:240,eyes:'glow',extra:'glow',bg:120},
  pell:{seed:59,skin:236,coat:220,hat:'candles',eyes:'glow',extra:'glow',bg:100},
  draft:{seed:61,skin:150,coat:40,hair:'wild',hairc:30,extra:'scribble'},
  archivist:{seed:67,icon:'book'},hesper:{seed:71,icon:'lamp'},hesperlamp:{seed:71,icon:'lamp'},
  mygrave:{icon:'grave'},well:{icon:'well'},wellmouth:{icon:'well'},register:{icon:'book'},lectern:{icon:'lectern'},cartdoor:{icon:'door'},
  atlasdoor:{icon:'mirror'},heart:{icon:'heart',bg:120},catgate:{icon:'stair'}
};
ART.playerPort=function(pc){const a=pc.look;return {seed:pc.look.seed,skin:pc.race==='saltborn'?220:pc.race==='glasswight'?190:pc.race==='cinderling'?110:[150,175,125,195][a.skin||0],
  coat:[50,95,150][a.coat],hair:['none','short','long','bun','wild'][a.hair],hairc:[30,90,200][a.hairc||0],hood:a.head===1,hat:[null,null,'tricorne','wide'][a.head],race:pc.race,scar:a.scar}};

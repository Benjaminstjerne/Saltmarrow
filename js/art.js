// ===== ART: procedural black & white pixel art =====
const TW=32, TH=16, WH=30;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const gr=v=>{v=Math.max(0,Math.min(255,v|0));return `rgb(${v},${v},${v})`};
// every canvas is CPU-backed like the screen canvas (which is read back for the dither each frame):
// mixing GPU and CPU canvases costs a slow transfer at every drawImage between them
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d',{willReadFrequently:true});return c};
function hash(x,y,s){let h=(x*374761393+y*668265263+(s|0)*1442695041)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967296}
function rnd(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function ditherData(d,w,h,levels){
  const L=levels.length-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]===0)continue;
    const v=d[i]/255*L+(BAYER[(x&3)+((y&3)<<2)]/16-0.5)*0.9;let q=Math.round(v);q=q<0?0:q>L?L:q;const o=levels[q];d[i]=d[i+1]=d[i+2]=o}
}
const RAMP=[4,24,52,86,124,166,208,238];

// ---------- floor tiles ----------
const ART={cache:{},n:0,flushReq:false};
// Mobile browsers cap total canvas memory; past it new canvases silently come out blank
// (map pieces vanish). Keep the sprite cache bounded and rebuild it when needed.
// a full cache drops its 500 oldest pictures (they are redrawn when next needed), instead of all of them at once
ART.put=(k,c)=>{if(!(k in ART.cache))ART.n++;ART.cache[k]=c;
  if(ART.n>1400){let m=500;for(const q in ART.cache){if(q===k)continue;delete ART.cache[q];ART.n--;if(--m<=0)break}}return c};
ART.clearCache=function(){ART.propStatic={};for(const k in ART.cliffC){ART.cliffC[k].width=0}ART.cliffC={};ART.propBox={};for(const k in ART.cache){const c=ART.cache[k];if(c&&c.width!=null){c.width=0;c.height=0}}ART.cache={};ART.n=0;ART.flushReq=false;for(const k in TREES)delete TREES[k]};
ART.floor=function(type,variant,frame){
  const key='f'+type+variant+'_'+(frame||0);if(ART.cache[key])return ART.cache[key];
  const c=mkC(TW,TH),g=c.getContext('2d'),id=g.createImageData(TW,TH),d=id.data;
  const seed=variant*97+type.length*13+type.charCodeAt(0);
  for(let py=0;py<TH;py++){const hw=py<8?(py+1)*2:(16-py)*2;
    for(let px=16-hw;px<16+hw;px++){
      const a=(px+0.5-16)/32+(py+0.5)/16, b=(py+0.5)/16-(px+0.5-16)/32;
      const n=hash(px,py,seed);let v=80;
      switch(type){
        case 'cobble':{const N=3,cb=Math.floor(b*N),aa=a*N+(cb%2)*0.5,ca=Math.floor(aa),fa=aa-ca,fb=b*N-cb;
          const e=Math.min(fa,1-fa,fb,1-fb);v=70+hash(ca,cb,seed)*36+n*10;if(e<0.08)v=30;else if(e<0.17)v-=12;else if(fa<0.32&&fb<0.32)v+=10;break}
        case 'flag':{const N=2,cb=Math.floor(b*N),aa=a*N+(cb%2)*0.33,ca=Math.floor(aa),fa=aa-ca,fb=b*N-cb;
          const e=Math.min(fa,1-fa,fb,1-fb);v=96+hash(ca,cb,seed)*30+n*8;if(e<0.05)v=40;else if(e<0.1)v-=14;if(hash(px>>1,py,seed+5)>0.97)v-=30;break}
        case 'plank':case 'wood':case 'deck':{const k=Math.floor(a*(type==='wood'?5:4)),f=a*(type==='wood'?5:4)-k;v=(type==='deck'?58:66)+hash(k,0,seed)*20+Math.sin(b*40+k*3)*5+n*8;if(type==='wood')v+=18;if(f<0.1)v=24;if(hash(k,Math.floor(b*3),seed)>0.85&&Math.abs(b*3%1-0.5)<0.06)v=30;break}
        case 'rug':{const ea=Math.min(a,1-a),eb=Math.min(b,1-b),e=Math.min(ea,eb);v=e<0.08?120:e<0.14?50:90+((Math.floor(a*8)+Math.floor(b*8))%2?16:0)+n*8;if(Math.abs(e-0.25)<0.03)v=140;break}
        case 'ash':v=44+n*22+(hash(px>>1,py,seed)>0.9?24:0);break;
        case 'dirt':v=52+n*18+(hash(px,py>>1,seed+3)>0.93?40:0);break;
        case 'grass':{v=60+n*24;if(hash(px,py,seed+1)>0.8)v=110+n*30;if(hash(px,py,seed+2)>0.93)v=30;break}
        case 'sand':v=150+n*20+Math.sin(a*14+b*3)*8+(hash(px,py,seed+4)>0.95?-50:0);break;
        case 'wetsand':v=104+n*14+Math.sin(a*9-b*4+variant)*10+(hash(px,py,seed+4)>0.96?70:0)+(Math.abs(Math.sin(a*3+b*11))<0.05?40:0);break;
        case 'salt':{v=190+n*30;const cr=Math.abs(Math.sin(a*13+variant)+Math.cos(b*11));if(cr<0.08)v=120;break}
        case 'ink':v=12+n*10+(Math.sin(a*9+b*5+frame)>0.95?40:0);break;
        case 'bone':{v=120+n*22;const cr=Math.abs(Math.sin(a*9+b*4+variant)*Math.cos(b*7-a*3));if(cr<0.06)v=70;if((a<0.06||b<0.06))v-=18;break}
        case 'marsh':{const p=Math.sin(a*6.3+variant)*Math.cos(b*5.1)+n*0.6;v=p>0.7?44:96+n*20;if(hash(px,py,seed+9)>0.96)v=150;break}
        case 'flesh':{const vein=Math.abs(Math.sin(a*11+Math.sin(b*7)*1.5+variant));v=86+n*16-(vein<0.12?40:0)+Math.sin(b*20)*4;break}
        case 'water':{const w=Math.sin((a*5+b*2)*Math.PI+frame*Math.PI/2)+Math.sin((b*7-a*2)*Math.PI+frame*1.3);v=20+n*8+(w>1.5?46:w>1.1?20:0);break}
        case 'shallow':{const w=Math.sin((a*6+b*3)*Math.PI+frame*Math.PI/2)+Math.sin((b*5-a*3)*Math.PI+frame*1.1);v=70+n*16+(w>1.3?50:w>0.9?22:0);if(hash(px>>1,py,seed)>0.93)v=40;break}
        case 'bridge':{const k=Math.floor(b*5),f=b*5-k;v=82+hash(k,1,seed)*20+n*10;if(f<0.14)v=14;if(a<0.1||a>0.9)v=40;break}
      }
      const edge=Math.min(a,b,1-a,1-b);if(edge<0.05&&type!=='water'&&type!=='shallow')v*=0.82;
      const i=(py*TW+px)*4;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v));d[i+3]=255}}
  g.putImageData(id,0,0);ART.put(key,c);return c;
};
// ---------- cliff faces where the ground ends at the abyss ----------
// One continuous face across tiles: strata and roots follow screen x and depth below the lip,
// the bottom edge is ragged with hanging roots, and here and there the earth gives something up.
const CLIFFSPR=[
 // 0 skull, front
 [" .###. ",".#####.","#oo#oo#","#oo#oo#","###.###"," #+#+# "," ##### "," #-#-# "],
 // 1 skull on its side, jaw dropped
 ["  .####. "," #######+","#oo######","#o+##.-##"," #####   ","  #-#-#  ","   ###   "],
 // 2 a long bone
 ["##.        .##","############  ","##.        .##"],
 // 3 ribs in section
 ["+#      #+"," +#    #+ ","  +#  #+  ","   +##+   ","  +#  #+  "],
 // 4 a coffin's foot, burst, with a hand
 [":::::::",":-----:",":-ooo-:",":-o#o-:",":-o#o-:",":--#--:",":--#--:",":::#:::","  ##  ","  # # "],
 // 5 ammonite
 [" .+++. ","+#+++#+","+#.-.#+","+#-#-#+","+#.-.#+","+#+++#+"," .+++. "],
 // 6 a buried bell
 ["   ##   ","  ####  "," ##++## "," #++++# ","##++++##","########","   oo   "],
 // 7 a giant's jaw, teeth up
 ["#.#.#.#.#.","##########","-########-"," -######- "],
 // 8 a drain pipe weeping rust
 ["--------","+######o","--------","      . ","      . ","      : "],
 // 9 a face pressed into the earth
 [" .---. ","-+###+-","+#o#o#+","+##-##+","+#ooo#+","-+###+-"," .---. "],
 // 10 a cellar door, someone's
 ["::::::::",":------:",":-+--+-:",":------:",":----#-:",":------:",":------:",":------:"],
 // 11 a bottle
 [" ## ","#++#","#++#","#++#"," ++ "," ## "],
 // 12 an eye in the strata
 ["  .....  "," .+###+. ",".+#ooo#+.","+##o#o##+",".+#ooo#+."," .+###+. ","  .....  "],
 // 13 a hand of bone, fingers spread
 ["# # # ","# # # #","######","####  "," ##   "],
 // 14 a votive niche with a candle
 ["oooooo","oo#ooo","oo#ooo","o+++oo","oooooo"],
];
const FLESHSPR=[
 ["  .....  "," .+###+. ",".+#ooo#+.","+##o#o##+",".+#ooo#+."," .+###+. ","  .....  "],
 ["  .---.  "," -+###+- ","-+o+o+o+-","-+ooooo+-"," -+#+#+- ","  .---.  "],
 ["#.#.#.#.#","#########","-#######-"],
 [" .---. ","-+###+-","+#o#o#+","+##-##+","+#ooo#+","-+###+-"," .---. "],
 ["# # # ","# # # #","######","####  "," ##   "],
 [" ++ "," ++ ","+##+","+##+"," ++ "],
];
const CLIFFPAL={'#':214,'+':168,'-':112,'o':10,'.':46,':':78};
ART.cliffC={};
ART.cliff=function(side,tx,ty,kind,o,ok){const fl=kind==='flesh',k=side+tx+'_'+ty+(fl?'f':'')+(ok||'');if(ART.cliffC[k])return ART.cliffC[k];
  const PAD=o?8:0,MAXD=96,CH=8+MAXD+24+PAD*2,c=mkC(16,CH),g=c.getContext('2d'),id=g.createImageData(16,CH),d=id.data,dark=side==='r'?0.62:1;
  const set=(x,y,v)=>{if(x<0||x>15||y<0||y>=CH)return;const i=(y*16+x)*4;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v*dark));d[i+3]=255};
  const U0=(tx-ty)*16+(side==='l'?-16:0);
  const depth=u=>40+28*vnoise(u/41,3.1,5)+16*vnoise(u/13,7.7,5)+(hash(Math.floor(u/4),2,9)>0.82?Math.max(0,1-Math.abs((u%4)-2)/2)*22:0);
  for(let px=0;px<16;px++){const top=(side==='l'?px*0.5:8-px*0.5)+(o?PAD+o[px]:0),u=U0+px,D=depth(u);
    const warp=5*Math.sin(u/23)+4*vnoise(u/9,1,3);
    for(let y=Math.ceil(top);y<top+D;y++){const dd=y-top;let v;
      if(fl){// meat: fibres, fat, veins, wet sheen
        const fib=Math.sin(u*0.9+vnoise(u/9,dd/14,4)*7+dd*0.05),fat=vnoise(u/14,dd/11,6);v=66+fib*24+(fat>0.68?60+hash(u,y,3)*30:0);
        const vein=Math.abs(dd-(16+12*Math.sin(u/17)+7*vnoise(u/6,1,2)))<1||Math.abs(dd-(38+10*Math.sin(u/11+2)))<0.8;if(vein)v=26;
        if(dd<1)v=210;else if(dd<3)v=44;if(hash(u,0,19)>0.9&&dd<D*0.7)v+=40*(1-dd/D);// glistening runnels
        v*=1-Math.pow(dd/D,1.4)*0.6;if(dd>D-12&&hash(u,y,7)<(dd-(D-12))/12)continue;set(px,y,v);continue}
      if(dd<1)v=180;else if(dd<3)v=30;
      else if(dd<10+3*vnoise(u/7,2,4)){v=84+hash(u,y,1)*18;if(hash(u>>1,y>>1,6)>0.88)v=130}// topsoil
      else{const s=dd+warp,band=Math.floor(s/(5+4*hash(Math.floor(s/11),0,8))),bv=hash(band,0,11),kind=Math.floor(hash(band,1,12)*4);
        v=58+bv*80+hash(u,y,2)*12-6;
        if(kind===0&&hash(u>>1,y>>1,5)>0.7)v+=34;// gravel
        else if(kind===1)v=v*0.62+(hash(u,y,6)>0.92?50:0);// dark clay with flecks
        else if(kind===2&&(u+y*2)%5===0)v-=18;// shale
        if(((s%9)+9)%9<0.8)v-=30;// bedding lines
        // embedded stones
        const sx_=Math.floor(u/6),sy_=Math.floor(dd/7),sh=hash(sx_,sy_,15);if(sh>0.82){const cx_=sx_*6+3,cy_=sy_*7+3.5,e=((u-cx_)/2.8)**2+((dd-cy_)/2)**2;if(e<1)v=e<0.4?150+sh*40:96}
        if(hash(u>>1,Math.floor(dd)>>1,3)>0.992)v=215;}// bone grit
      v*=1-Math.pow(dd/D,1.6)*0.55;
      // ragged dissolve into the dark at the bottom
      if(dd>D-12&&hash(u,y,7)<(dd-(D-12))/12)continue;
      set(px,y,v)}
    // roots hanging from the lip, some past the bottom
    if(fl){if(hash(Math.floor(u/2),5,12)>0.8&&u%2===0){const L=10+Math.pow(hash(u,1,13),1.5)*(D+40);for(let k=3;k<L;k++)set(px,Math.round(top+k),k>D?150:110);set(px,Math.round(top+L),220);set(px,Math.round(top+L)+1,200)}continue}
    if(hash(Math.floor(u/3),5,12)>0.86&&u%3===0){const L=8+Math.pow(hash(u,1,13),2)*(D+20);for(let k=3;k<L;k++){const x=px+Math.round(Math.sin(k*0.23+u)*1.4);set(x,Math.round(top+k),k>D?60:k<12?40:30+(k%4===0?14:0))}}}
  // something the earth gives up
  const pick=hash(tx*3+(side==='l'?0:7),ty*5,77);
  const SPR=fl?FLESHSPR:CLIFFSPR;
  if(pick<(fl?0.3:0.42)){let t=Math.floor(hash(tx,ty,side==='l'?31:37)*SPR.length);const nb=Math.floor(hash(side==='l'?tx-1:tx,side==='l'?ty:ty-1,side==='l'?31:37)*SPR.length);if(t===nb)t=(t+2)%SPR.length;
    const spr=SPR[t],w=Math.max(...spr.map(r=>r.length)),h=spr.length,minD=Math.min(depth(U0+3),depth(U0+12));
    const ox=Math.max(0,Math.min(16-w,Math.floor(1+hash(tx,ty,41)*(16-w)))),top0=(side==='l'?(ox+w/2)*0.5:8-(ox+w/2)*0.5)+(o?PAD+o[Math.min(15,Math.floor(ox+w/2))]:0);
    let oy;if(!fl&&t===13)oy=Math.round(top0+minD-3);else oy=Math.round(top0+14+hash(tx,ty,43)*Math.max(0,minD-h-24));
    for(let j=0;j<h;j++)for(let i=0;i<spr[j].length;i++){const ch=spr[j][i];if(ch===' ')continue;set(ox+i,oy+j,CLIFFPAL[ch]+hash(i,j,t)*10)}
    if(fl){}else if(t===8)for(let k=0;k<6;k++)set(ox+6,oy+6+k*2,90);// the drip
    if(fl){}else if(t===13)for(let k=0;k<3;k++)set(ox+1+k*2,oy+h+k%2,200);
    if(!fl&&t===14){set(ox+2,oy,255)}}
  g.putImageData(id,0,0);ART.cliffC[k]=c;return c};
// ---------- the sea pouring off the edge of the world ----------
ART.fall=function(side,tx,ty,fr,kind,o,ok){if(kind==='hush')return ART.mistfall(side,tx,ty,fr,o,ok);const k=side+tx+'_'+ty+'_'+fr+(ok||'');if(ART.cliffC[k])return ART.cliffC[k];
  const PAD=o?8:0,MAXD=110,CH=8+MAXD+PAD*2,c=mkC(16,CH),g=c.getContext('2d'),id=g.createImageData(16,CH),d=id.data,dark=side==='r'?0.7:1;
  const U0=(tx-ty)*16+(side==='l'?-16:0);
  for(let px=0;px<16;px++){const top=(side==='l'?px*0.5:8-px*0.5)+(o?PAD+o[px]:0),u=U0+px,D=70+30*vnoise(u/17,2,8),col=hash(u,0,21),sp=0.7+col*0.6;
    for(let y=Math.ceil(top);y<top+D;y++){const dd=y-top;
      if(dd>D-30&&hash(u,y+fr*7,9)<(dd-(D-30))/30)continue;// it frays into spray and falls apart
      const ph=(dd-fr*1.5+col*40)/9,st=Math.sin(ph*Math.PI*2+u*0.7);let v=dd<2?236:dd<5?200:70+col*50+(st>0.6?70:st<-0.7?-30:0);
      if(hash(u,Math.floor((dd-fr*1.5)/3),4)>0.93)v=230;// glints
      v*=(1-dd/D*0.5)*dark;const i=(y*16+px)*4;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v));d[i+3]=255}}
  g.putImageData(id,0,0);ART.cliffC[k]=c;return c};
// the edge of the Hush does not drop into water: the lake thins into fog, and the fog pours over the brink,
// carrying the things people stopped remembering with it (letters, pages, a photograph turning over)
ART.mistfall=function(side,tx,ty,fr,o,ok){const k='m'+side+tx+'_'+ty+'_'+fr+(ok||'');if(ART.cliffC[k])return ART.cliffC[k];
  /* fog pouring over the brink: thick curtains and thin threads, veils that tear loose and drop faster, gaps where it barely spills.
     NF frames loop seamlessly (two noise phases cross-faded), so nothing visibly jumps back */
  const NF=ART.MISTF,s0=fr/NF,PAD=o?8:0,MAXD=128,CH=8+MAXD+PAD*2,c=mkC(16,CH),g=c.getContext('2d'),id=g.createImageData(16,CH),d=id.data,dark=side==='r'?0.8:1;
  const U0=(tx-ty)*16+(side==='l'?-16:0),sm=x=>x<0?0:x>1?1:x*x*(3-2*x);
  const layer=(u,dd,L,sc,sd,sw,vs)=>{const xx=u/sc+Math.sin(dd/sw+u*0.03)*0.7,a=vnoise(xx,(dd-s0*L)/vs,sd)*0.7+vnoise(xx*2.1,(dd-s0*L)/vs*2.1,sd+1)*0.3,b=vnoise(xx,(dd-s0*L+L)/vs,sd)*0.7+vnoise(xx*2.1,(dd-s0*L+L)/vs*2.1,sd+1)*0.3;return a*(1-s0)+b*s0};
  for(let px=0;px<16;px++){const top=(side==='l'?px*0.5:8-px*0.5)+(o?PAD+o[px]:0),u=U0+px;
    const dens=0.18+1.1*sm((vnoise(u/64,0.5,41)-0.22)/0.6)*(0.55+0.45*vnoise(u/19,2.5,42)),D=34+88*vnoise(u/37,1.7,12)*(0.4+0.6*dens);
    for(let y=Math.ceil(top);y<top+D&&y<CH;y++){const dd=y-top,f=dd/D;
      const w1=layer(u,dd,36,14+10*vnoise(u/50,3,44),31,30,20),w2=layer(u,dd,72,7,33,18,11);
      const tear=Math.max(0,w2-0.55)*2.2*(f>0.15?1:f/0.15);/* veils torn loose, dropping faster */
      const body=sm((w1-0.28)/0.5);let a=(1-f)*(1-f*0.6)*body*1.05*dens+tear*(1-f*0.7)*0.55+(dd<10?(1-dd/10)*0.35*dens:0);if(dd<2)a=Math.max(a,0.5*dens+0.2);if(a<0.04)continue;
      const v=(dd<2?226:150+body*70+tear*40-f*30)*dark,i=(y*16+px)*4;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v));d[i+3]=Math.round(Math.min(1,a)*230)}}
  g.putImageData(id,0,0);
  /* now and then a page goes over with it, tumbling, fading in at the lip and out far below */
  for(let j=0;j<2;j++){const h=hash(tx*7+j,ty*13,side==='l'?5:6);if(h<0.72)continue;const x=Math.floor(hash(tx,ty+j,17)*13),D=96;
    const dd=((h*D)+s0*D)%D,y=Math.floor((side==='l'?x*0.5:8-x*0.5)+(o?PAD+o[x]:0)+dd),flip=(fr+j)%4,al=Math.min(1,dd/8,(D-dd)/20);
    g.globalAlpha=al;g.fillStyle=gr(Math.round((236-dd)*dark));if(flip===0)g.fillRect(x,y,3,2);else if(flip===1)g.fillRect(x+1,y,1,3);else if(flip===2)g.fillRect(x,y+1,3,1);else g.fillRect(x,y,2,2);g.globalAlpha=1}
  ART.cliffC[k]=c;return c};
ART.MISTF=16;
// ---------- walls ----------
ART.wall=function(type,variant){
  const key='w'+type+variant;if(ART.cache[key])return ART.cache[key];
  const H=TH+WH,c=mkC(TW,H),g=c.getContext('2d'),id=g.createImageData(TW,H),d=id.data,seed=variant*31+7;
  const base={loculi:[132,100,66],ossuary:[90,60,40],stone:[150,108,70],rib:[226,196,150],shelf:[120,70,44],fleshw:[120,92,58],house:[170,150,96],win:[170,150,96],rock:[120,96,60],shack:[110,84,56],brick:[140,112,72],iron:[110,90,54],coral:[190,160,110]}[type]||[150,108,70];
  for(let y=0;y<H;y++)for(let x=0;x<TW;x++){
    let face=-1,u=0,v=0;
    if(Math.abs(x+0.5-16)/16+Math.abs(y+0.5-8)/8<=1){face=0;u=(x+0.5-16)/32+(y+0.5)/16;v=(y+0.5)/16-(x+0.5-16)/32}
    else if(x<16){const y0=8+x*0.5;if(y>=y0&&y<y0+WH){face=1;u=x/16;v=(y-y0)/WH}}
    else{const y0=16-(x-16)*0.5;if(y>=y0&&y<y0+WH){face=2;u=(x-16)/16;v=(y-y0)/WH}}
    if(face<0)continue;
    const n=hash(x,y,seed);let val=base[face]+n*14-7;
    if(type==='stone'||type==='brick'){
      const rows=type==='brick'?9:6;
      if(face>0){const row=Math.floor(v*rows),off=(row%2)*0.5,bu=u*(type==='brick'?3:2)+off,fu=bu-Math.floor(bu),fv=v*rows-row;
        if(fv<0.13||fu<0.07)val*=0.55;else val+=hash(Math.floor(bu),row,seed+face)*16-8;
        if(v>0.85)val*=0.8}
      else{if(hash(x>>2,y>>1,seed)>0.8)val-=14}
    } else if(type==='house'||type==='win'){
      if(face>0){// plaster with timber frame
        const beam=(v<0.07||v>0.93||u<0.07||u>0.93||Math.abs(v-0.5)<0.035);
        if(beam)val=face===1?62:44;else{val+=hash(x>>1,y>>1,seed)*10-5;if(hash(x,y,seed+3)>0.97)val-=40}
        if(face===2&&!beam&&Math.abs(u-v*0.9-0.05)<0.05&&v<0.5)val=face===1?62:44;
        if(type==='win'&&face===(variant%2?1:2)&&u>0.3&&u<0.7&&v>0.15&&v<0.45){val=Math.abs(u-0.5)<0.04||Math.abs(v-0.3)<0.025?50:236;}
        if(v>0.88)val*=0.78}
      else{const row=Math.floor((x+y*2)/4);val=70+((row+(x>>2))%2?12:0)+n*12;if(hash(x>>1,y,seed)>0.9)val-=20}
    } else if(type==='rock'||type==='coral'){
      const cell=Math.sin(u*7+variant*2)*Math.cos(v*5+u*3)+Math.sin(v*11+u*2)*0.5;val+=cell*22;if(Math.abs(cell)<0.05)val-=40;
      if(type==='coral'&&hash(x,y,seed+4)>0.9)val+=40;
      if(face>0&&v>0.8)val*=0.75;if(face===0)val+=10;
    } else if(type==='shack'){
      if(face>0){const k=Math.floor(u*5),f=u*5-k;val=base[face]+hash(k,face,seed)*24-12;if(f<0.12)val*=0.45;if(Math.abs(v-0.3)<0.03||Math.abs(v-0.8)<0.03)val*=0.6;if(hash(k,Math.floor(v*8),seed)>0.9)val-=30}
    } else if(type==='iron'){
      if(face>0){const k=Math.floor(u*4),f=u*4-k;if(f<0.08)val*=0.5;if(Math.abs(v-0.15)<0.03||Math.abs(v-0.85)<0.03)val+=40;if(Math.abs(f-0.5)<0.07&&Math.abs(v%0.2-0.1)<0.03)val+=70}
    } else if(type==='rib'){
      if(face>0){const ring=Math.sin(v*Math.PI*5+variant);val+=ring*10;if(Math.abs(ring)>0.97)val-=40;val-=v*26;
        if(face===1)val+=(1-u)*10}
      else val+=8;
      if(hash(x,y,seed+2)>0.985)val-=60;
    } else if(type==='shelf'){
      if(face>0){const sh=v*4,shi=Math.floor(sh),sf=sh-shi;
        if(sf<0.12)val=face===1?90:60;else{const bk=Math.floor(u*(6+shi)),h=hash(bk,shi,seed+face);
          val=30+h*110*(face===1?1:0.7);if(sf<0.12+h*0.25)val=12;if(u*(6+shi)-bk<0.12)val*=0.5}}
    } else if(type==='ossuary'){
      // the walls of the dead, built of the dead: courses of skulls bedded between rows of thigh-bones
      if(face>0){const rows=3,row=Math.floor(v*rows),fv=v*rows-row;
        if(fv>0.78){// a course of femurs laid end-on, knuckles out
          const bu=u*3+row*0.37,fu=bu-Math.floor(bu);val=(face===1?168:120)+hash(Math.floor(bu),row,seed)*30;
          if(fu<0.22)val+=30;if(Math.abs(fv-0.89)<0.04&&fu>0.3)val-=24;if(fv<0.81||fv>0.98)val=30}
        else{const nk=1.75,bu=u*nk+(row%2)*0.5,k=Math.floor(bu),fu=bu-k,fy=fv/0.78,hk=hash(k,row,seed+face);
          const sk=((fu-0.5)/0.44)**2+((fy-0.42)/0.48)**2;
          if(sk>1)val=34+n*12;// black between the skulls
          else{val=(face===1?190:136)-sk*46+hk*20;
            if(fy<0.2)val+=16;
            if(((fu-0.31)/0.12)**2+((fy-0.47)/0.13)**2<1||((fu-0.69)/0.12)**2+((fy-0.47)/0.13)**2<1)val=hk>0.93?190:10;// sockets (one in a hundred still has something in it)
            if(Math.abs(fu-0.5)<0.07&&fy>0.6&&fy<0.72)val=30;
            if(fy>0.8&&Math.floor(fu*6)%2===0)val-=50;// teeth
            if(hk<0.12)val*=0.65}}// a darker, older skull
        if(v>0.92)val*=0.7}
      else{val=70+n*20;if(hash(x>>1,y,seed)>0.8)val+=60}
    } else if(type==='loculi'){
      // burial niches cut in the rock, some sealed, some broken open, a few with the occupant looking out
      if(face>0){const rows=2,row=Math.floor(v*rows),fv=v*rows-row,cols=2,bu=u*cols,k=Math.floor(bu),fu=bu-k,hk=hash(k,row,seed+face*7);
        val=base[face]+hash(x>>1,y>>1,seed)*14-7;if(fv<0.07||fu<0.05)val*=0.7;
        const inN=fu>0.14&&fu<0.9&&fv>0.22&&fv<0.86;
        if(inN){if(hk<0.35){val=(face===1?132:96)+hash(x,y,seed+5)*10;if(Math.abs(fu-0.52)<0.05&&Math.abs(fv-0.55)<0.06)val-=40}// sealed with a slab, a carved mark
          else{val=8+n*6;
            if(hk>0.7&&fv>0.5){const sx=(fu-0.36)/0.2,sy=(fv-0.66)/0.17;if(sx*sx+sy*sy<1){val=face===1?196:140;if(((fu-0.3)/0.06)**2+((fv-0.66)/0.07)**2<1||((fu-0.42)/0.06)**2+((fv-0.66)/0.07)**2<1)val=10}
              if(fv>0.76&&fu>0.5&&fu<0.86)val=face===1?150:104}// the rest of him, in a shroud
            if(hk>0.5&&hk<=0.7&&fv>0.74&&hash(x,y,seed+9)>0.5)val=150}}// only bone-dust left
        if(fv>0.86&&fv<0.92&&fu>0.1&&fu<0.94)val+=24;// the lip
        if(v>0.9)val*=0.75}
      else{val+=hash(x>>2,y>>1,seed)>0.8?-14:0}
    } else if(type==='fleshw'){
      const vein=Math.abs(Math.sin(u*9+v*6+Math.sin(v*11+variant)*2));if(vein<0.1)val-=40;val+=Math.sin(v*30)*5;
      if(face>0&&v>0.8)val*=0.7;
    }
    if(face>0){if((face===1&&x===15)||(face===2&&x===16))val*=face===1?1.08:0.7;if(v<0.04)val*=1.2}
    const i=(y*TW+x)*4;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,val));d[i+3]=255;
  }
  g.putImageData(id,0,0);ART.put(key,c);return c;
};

// ---------- sprite outline ----------
function outline(c){
  const g=c.getContext('2d'),w=c.width,h=c.height,id=g.getImageData(0,0,w,h),d=id.data,o=new Uint8ClampedArray(d);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]>40)continue;
    const nb=(xx,yy)=>xx>=0&&yy>=0&&xx<w&&yy<h&&d[(yy*w+xx)*4+3]>40;
    if(nb(x-1,y)||nb(x+1,y)||nb(x,y-1)||nb(x,y+1)){o[i]=o[i+1]=o[i+2]=6;o[i+3]=255}}
  id.data.set(o);g.putImageData(id,0,0);return c;
}

// ---------- humanoids ----------
// canvas 32x56, foot centre at (16,52). Facing right.
// frames: 0,1 idle(breath) 2-5 walk 6 attack 7 hurt 8 sit 9 kneel
const HUMW=32,HUMH=56;
function drawHum(g,s,fr,fl,bk){
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
  const LN=(x0,y0,x1,y1,w,v)=>{g.fillStyle=gr(v);const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)|0;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;g.fillRect(Math.round(x-(w-1)/2),Math.round(y),w,1)}};
  const CX=16,FY=52,H=s.h||36;
  const BD={thin:[5,4,1],avg:[6,5,2],broad:[8,7,2],tall:[6,5,2],slight:[5,4,1],stooped:[6,5,2],huge:[10,9,3]}[s.body||'avg'];
  const [SW,WW,LW]=BD;
  const pose=fr<2?'idle':fr<6?'walk':fr===6?'atk':fr===7?'hurt':fr===8?'sit':fr===9?'kneel':'idle';
  const ph=fr-2;
  const bob=pose==='idle'?(fr===1?1:0):pose==='walk'?[0,1,0,1][ph]:0;
  const legH=Math.round(H*0.46),torso=Math.round(H*0.31);
  let hipY=FY-legH,lean=0;
  if(pose==='sit')hipY=FY-Math.round(legH*0.52);
  if(pose==='kneel')hipY=FY-Math.round(legH*0.62);
  if(pose==='atk')lean=2;if(pose==='hurt')lean=-2;
  const stoop=(s.body==='stooped'||s.bent)?2:0;
  const shY=hipY-torso+bob,sx=CX+lean,hx=sx+(stoop?1:0),hy=shY-7+stoop;
  const coat=s.coat??90,legc=s.legc??38,skin=s.skin??170,hc=s.hairc??40;
  const robe=s.len==='robe'||s.len==='dress';
  // ---- cloak behind ----
  if(s.cloak&&!bk){const cc=s.cloakc??34,fx=[0,1,2,1][fl||0];g.fillStyle=gr(cc);g.beginPath();
    g.moveTo(sx-SW/2,shY);g.lineTo(sx+SW/2-1,shY);g.lineTo(sx+1,FY-3);
    for(let i=0;i<5;i++)g.lineTo(sx-i*2-fx*0.6,FY-2-((i+fl)%2?2:0)-i*0.5*fx);
    g.lineTo(sx-SW/2-2-fx*1.5,FY-4-fx);g.closePath();g.fill();
    P(sx-SW/2-1,shY+2,1,torso,cc-14)}
  // ---- hair behind (long) ----
  if(!bk&&!s.hood&&(s.hair==='long'||s.hair==='braided')){const w=[0,1,1,0][fl||0];
    if(s.hair==='long')for(let i=0;i<9;i++)P(hx-3-(i>5?w:0),hy+i,2,1,hc-(i%3)*6);
    else for(let i=0;i<11;i++)P(hx-3-(i>6?w:0),hy+1+i,1,1,i%2?hc:hc+30)}
  // ---- legs ----
  const boots=s.boots??20;
  const leg=(x0,y0,kx,ky,fx,fy,v)=>{LN(x0,y0,kx,ky,LW,v);LN(kx,ky,fx,fy-1,LW,v);P(fx-(LW>1?1:0),fy-2,LW+1,2,boots);P(fx+1,fy-1,1,1,boots+10)};
  if(pose==='walk'){const fo=[3,0,-3,0][ph],lift=[0,2,0,0][ph],lift2=[0,0,0,2][ph];
    leg(CX-1,hipY,CX-1+fo/2+1,hipY+legH/2,CX-1+fo,FY-lift,legc);leg(CX+1,hipY,CX+1-fo/2+1,hipY+legH/2,CX+1-fo,FY-lift2,legc-10)}
  else if(pose==='sit'){leg(CX-1,hipY,CX+4,hipY,CX+4,FY,legc);leg(CX+1,hipY+1,CX+6,hipY+1,CX+6,FY,legc-10)}
  else if(pose==='kneel'){leg(CX-1,hipY,CX-3,FY-1,CX-7,FY,legc-10);leg(CX+1,hipY,CX+4,hipY+2,CX+4,FY,legc)}
  else if(pose==='atk'){leg(CX-1,hipY,CX-3,hipY+legH/2,CX-4,FY,legc-10);leg(CX+1,hipY,CX+4,hipY+legH/2,CX+5,FY,legc)}
  else{const sp=s.body==='broad'||s.body==='huge'?2:1;leg(CX-1,hipY,CX-1,hipY+legH/2,CX-sp,FY,legc);leg(CX+1,hipY,CX+1,hipY+legH/2,CX+sp,FY,legc-10)}
  // ---- skirt / robe ----
  if(robe){const sway=pose==='walk'?[1,0,-1,0][ph]:0,bot=pose==='sit'||pose==='kneel'?FY-1:FY-2;
    for(let y=hipY;y<bot;y++){const t=(y-hipY)/(bot-hipY),w=Math.round(WW+t*5),o=Math.round(sway*t);
      P(sx-w/2+o,y,w,1,coat-4);P(sx+w/2-2+o,y,2,1,coat-30);if(s.len==='dress'&&y===bot-1)P(sx-w/2+o,y,w,1,coat+20)}
    if(s.coat2!=null)P(sx,hipY,1,bot-hipY,s.coat2)}
  // ---- torso ----
  const tlen=torso+(s.len==='long'&&!robe?Math.round(legH*0.58):0);
  for(let y=0;y<tlen;y++){const t=Math.min(1,y/torso),w=y<torso?Math.round(SW+(WW-SW)*t):WW+Math.round((y-torso)/3);
    let v=coat+(y<2?10:0);const yy=shY+y;
    if(y>=torso){// coat skirt, split in front
      const tail=(y-torso>2)?[0,1,2,1][fl||0]:0;P(sx-w/2-tail,yy,w+tail,1,v-6);P(sx+w/2-2,yy,2,1,v-32);P(sx+1,yy,1,1,v-50)}
    else{P(sx-w/2,yy,w,1,v);P(sx-w/2,yy,1,1,v+16);P(sx+w/2-2,yy,2,1,v-30)}}
  // details
  if(!bk&&s.coat2!=null&&!robe){P(sx,shY+1,1,torso-1,s.coat2);if(s.coat2>coat)P(sx+1,shY+1,1,3,s.coat2-30)}
  if(s.armor==='plate'){for(let y=shY+1;y<hipY;y+=2)P(sx-SW/2,y,SW,1,coat+36);P(sx-SW/2-1,shY,3,2,coat+50);P(sx+SW/2-2,shY,3,2,coat+20)}
  if(s.armor==='lamellar'){for(let y=shY+1;y<hipY;y+=2)for(let x=sx-SW/2+((y/2)%2?1:0);x<sx+SW/2;x+=2)P(x,y,1,1,coat+40)}
  if(s.apron&&!bk){P(sx-WW/2+1,hipY-3,WW-1,legH*0.6+3,s.apron);P(sx-WW/2+1,hipY-3,WW-1,1,s.apron+20)}
  if(s.belt!==0&&!robe)P(sx-WW/2,hipY-1,WW,1,s.belt??22),P(sx,hipY-1,1,1,190);
  if(robe&&s.belt)P(sx-WW/2,hipY-1,WW,1,s.belt);
  if(s.buttons&&!bk)for(let i=0;i<3;i++)P(sx+1,shY+2+i*2,1,1,200);
  if(s.collar)P(sx-2,shY,4,1,s.collar);
  if(s.race==='hollowkin'&&!bk){for(let i=0;i<3;i++)P(sx-1,shY+2+i*2,3,1,200);P(sx,shY+3,1,2,255)}
  if(s.amulet&&!bk)P(sx,shY+3,1,2,240);
  // ---- arms ----
  const Lx=sx-Math.floor(SW/2),Rx=sx+Math.ceil(SW/2)-1,aY=shY+1,AL=Math.round(torso*0.9)+1;
  let lh=[Lx-1,aY+AL],rh=[Rx+1,aY+AL],le=[Lx-1,aY+AL/2],re=[Rx+1,aY+AL/2];
  if(pose==='walk'){const w=[2,0,-2,0][ph];lh=[Lx-1+w,aY+AL];rh=[Rx+1-w,aY+AL];le=[Lx-1+w/2,aY+AL/2];re=[Rx+1-w/2,aY+AL/2]}
  if(pose==='idle'&&fr===1){lh[1]-=0;rh[1]-=0}
  if(pose==='atk'){re=[Rx+3,aY+2];rh=[Rx+7,aY+2];le=[Lx-2,aY+3];lh=[Lx-3,aY+6]}
  if(pose==='hurt'){le=[Lx-2,aY];lh=[Lx-3,aY-3];re=[Rx+2,aY];rh=[Rx+3,aY-3]}
  if(pose==='sit'){le=[Lx+1,aY+AL/2];lh=[CX+4,hipY-1];re=[Rx+2,aY+AL/2];rh=[CX+6,hipY-1]}
  if(pose==='kneel'){le=[Lx,aY+AL/2];lh=[sx+2,aY+3];re=[Rx+2,aY+AL/2];rh=[sx+3,aY+3]}
  if(s.arms==='crossed'){le=[Lx,aY+3];lh=[Rx,aY+4];re=[Rx+1,aY+3];rh=[Lx+1,aY+5]}
  if(s.arms==='behind'){le=[Lx-1,aY+3];lh=[Lx,aY+AL-2];re=[Rx,aY+3];rh=[Rx-1,aY+AL-2]}
  const sl=s.sleeve??coat;
  LN(Lx,aY,le[0],le[1],LW,sl-12);LN(le[0],le[1],lh[0],lh[1],LW,sl-12);P(lh[0]-(LW>1?1:0),lh[1],LW,2,skin-10);
  LN(Rx,aY,re[0],re[1],LW,sl-34);LN(re[0],re[1],rh[0],rh[1],LW,sl-34);P(rh[0],rh[1],LW,2,skin-34);
  // ---- held prop ----
  const [px,py]=rh,atk=pose==='atk';
  const H_=(v)=>v;
  switch(s.prop){
    case 'staff':atk?(LN(px-6,py+2,px+8,py-4,1,80),P(px+8,py-5,2,2,200)):(P(px+1,py-22,1,30,70),P(px,py-24,3,3,150),P(px+1,py-23,1,1,240));break;
    case 'jar':P(Lx-4,hipY-3,4,6,190);P(Lx-3,hipY-2,2,3,250);P(Lx-4,hipY-4,4,1,120);break;
    case 'book':P(px-1,py-2,4,5,60);P(px,py-1,2,3,190);break;
    case 'ledger':P(lh[0]-2,lh[1]-4,5,6,50);P(lh[0]-1,lh[1]-3,3,4,200);break;
    case 'rifle':case 'spear':atk?(LN(px-4,py,px+10,py-1,1,50),P(px+10,py-2,2,2,200)):(P(px+1,py-20,1,24,46),P(px,py-22,2,3,190));break;
    case 'pipe':P(hx+5,hy+4,3,1,60);P(hx+7,hy+2,2,2,200);break;
    case 'needles':P(px-2,py-1,5,1,210);P(px-1,py,3,3,150);break;
    case 'quill':P(px+1,py-6,1,7,230);P(px+2,py-6,1,2,200);break;
    case 'blade':case 'sword':atk?(LN(px,py,px+10,py-2,1,215),P(px-1,py-1,1,3,80)):(P(px+1,py-10,1,11,210),P(px,py+1,3,1,80));break;
    case 'knife':atk?LN(px,py,px+5,py-1,1,220):P(px+1,py-3,1,4,220);break;
    case 'cleaver':atk?(P(px+2,py-3,5,4,180),P(px,py,3,1,60)):(P(px+1,py-1,1,3,60),P(px,py+2,4,4,170));break;
    case 'mace':atk?(LN(px,py,px+7,py-2,1,90),P(px+7,py-4,3,4,160)):(P(px+1,py-6,1,8,80),P(px,py-8,3,3,150));break;
    case 'rod':atk?LN(px,py,px+9,py-3,1,110):(P(px+1,py-12,1,14,100),P(px+1,py-12,1,1,200));break;
    case 'harpoon':atk?(LN(px-4,py,px+11,py-2,1,80),P(px+10,py-3,2,3,200)):(P(px+1,py-22,1,26,70),P(px,py-24,3,2,200),P(px-1,py-22,1,2,200));break;
    case 'lamp':P(px-1,py,3,1,60);P(px-1,py+1,3,4,240);P(px,py+2,1,2,255);break;
    case 'scissors':P(px,py,2,2,220);break;
    case 'censer':{const sw=Math.sin((fl||0)*1.5)*2;LN(px,py,px+sw,py+6,1,120);P(px+sw-1,py+6,3,3,150);P(px+sw,py+5,1,1,230);break}
    case 'umbrella':P(px+1,py-14,1,16,60);g.fillStyle=gr(36);g.beginPath();g.ellipse(px+1,py-14,7,3,0,Math.PI,0);g.fill();break;
    case 'cane':P(px+1,py,1,FY-py-1,70);P(px,py,2,1,140);break;
    case 'bottle':P(px,py-2,2,4,140);P(px,py-3,1,1,200);break;
    case 'dice':P(px,py-1,2,2,230);P(px,py,1,1,30);break;
    case 'broom':P(px+1,py-14,1,FY-py+10,90);P(px-1,FY-4,4,3,120);break;
    case 'net':P(Lx-5,hipY-4,4,8,110);for(let i=0;i<4;i++)P(Lx-5,hipY-4+i*2,4,1,60);break;
    case 'bell':P(px,py+1,3,3,180);P(px+1,py+4,1,1,240);break;
    case 'chalk':P(px,py,1,2,250);break;
    case 'flute':LN(hx+4,hy+5,px+2,py-1,1,190);break;
    case 'brush':P(px+1,py-5,1,6,110);P(px+1,py-6,1,1,30);break;
  }
  if(bk){// ---- seen from behind ----
    if(s.cloak){const cc=s.cloakc??34,fx=[0,1,2,1][fl||0],top=shY,bot=FY-3;
      for(let y=top;y<bot;y++){const t=(y-top)/(bot-top),w=Math.round(SW+2+t*5),o=Math.round(-fx*t*1.5);P(sx-w/2+o,y,w,1,cc+(y===top?14:0));P(sx+w/2-2+o,y,2,1,cc-16);if(y>top+2&&y%5===0)P(sx-1+o,y,1,3,cc-12)}
      for(let i=0;i<4;i++)P(sx-5+i*3-fx,bot-((i+(fl||0))%2),2,1,cc-8)}
    P(hx-1,hy+6,3,1,skin-50);
    const head2=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){if((j===0||j===h-1)&&(i===0||i===w-1))continue;let v=skin-16;if(i===w-1)v-=24;if(i===0)v+=6;P(x+i,y+j,1,1,v)}};
    head2(hx-2,hy,5,6);P(hx-3,hy+2,1,2,skin-30);P(hx+3,hy+2,1,2,skin-40);
    const hair=s.hood||s.helm?null:s.hair,hh=hc,w8=[0,1,1,0][fl||0];
    switch(hair){
      case 'cropped':P(hx-2,hy-1,5,4,hh);P(hx-1,hy-1,2,1,hh+24);break;
      case 'short':P(hx-2,hy-1,5,5,hh);P(hx-2,hy+4,5,1,hh-10);P(hx-1,hy-1,2,1,hh+24);break;
      case 'long':P(hx-2,hy-1,5,6,hh);for(let i=0;i<7;i++)P(hx-2-(i>3?w8:0),hy+5+i,5-(i>5?1:0),1,hh-(i%3)*6);P(hx-1,hy-1,2,1,hh+24);P(hx,hy+1,1,8,hh-14);break;
      case 'bun':case 'bound':P(hx-2,hy-1,5,5,hh);P(hx-1,hy-3,3,3,hh);P(hx,hy-3,1,1,hh+30);break;
      case 'wild':P(hx-3,hy-2,7,7,hh);P(hx-4,hy,1,3,hh);P(hx+3,hy-3,1,2,hh);P(hx-2,hy-3,1,1,hh);P(hx-3,hy+5,6,1,hh-12);break;
      case 'braided':P(hx-2,hy-1,5,5,hh);for(let i=0;i<9;i++)P(hx-(i>5?w8:0),hy+4+i,1,1,i%2?hh:hh+30);break;
      case 'shaved':P(hx-1,hy-1,3,3,hh);break;
      case 'bald':P(hx-1,hy,2,1,skin+14);break;
    }
    if(s.race==='cinderling'&&!s.hood)P(hx+((fl||0)%2),hy-3,1,1,255);
    if(s.acc==='mask')P(hx-2,hy+2,5,1,170);
    if(s.acc==='patch')P(hx-2,hy+1,5,1,10);
    if(s.acc==='specs')P(hx-2,hy+2,1,1,200),P(hx+2,hy+2,1,1,200);
    if(s.acc==='scarf'||s.scarf){const sc=s.scarfc??200,w=[0,1,2,1][fl||0];P(hx-2,hy+6,5,2,sc);P(hx-1-w,hy+8,2,3,sc-20);P(hx-1-w,hy+11,2,1+((fl||0)%2),sc-30)}
    if(s.hood){const hv=s.hoodc??coat-10;P(hx-3,hy-2,7,9,hv);P(hx-2,hy-3,5,1,hv);P(hx+2,hy-1,1,8,hv-22);P(hx-2,hy,1,6,hv+8);P(hx-2,hy+7,5,1,hv-14)}
    if(s.helm){const hv=s.helmc??120;P(hx-3,hy-2,7,8,hv);P(hx-3,hy-2,7,1,hv+40);P(hx+2,hy-1,1,7,hv-40);P(hx,hy-1,1,6,hv+20);if(s.helm==='plume')for(let i=0;i<4;i++)P(hx-1-i-((fl||0)%2&&i>1?1:0),hy-3-i+(i>2?1:0),2,1,220)}
    switch(s.hat){
      case 'tricorne':P(hx-4,hy-1,9,2,30);P(hx-2,hy-3,5,2,36);break;
      case 'wide':P(hx-5,hy-1,11,1,26);P(hx-2,hy-4,5,3,34);break;
      case 'top':P(hx-3,hy-1,7,1,20);P(hx-2,hy-8,5,7,26);P(hx-2,hy-3,5,1,150);break;
      case 'cap':P(hx-2,hy-2,5,3,60);break;
      case 'bandana':P(hx-2,hy-1,5,3,s.hatc??170);P(hx-1-((fl||0)%2),hy+2,2,3,(s.hatc??170)-20);break;
      case 'veil':P(hx-3,hy-2,7,11,205);for(let i=0;i<9;i+=2)P(hx-3,hy+i,7,1,190);break;
      case 'candles':for(let i=0;i<4;i++){P(hx-3+i*2,hy-4,1,3,230);P(hx-3+i*2,hy-6+(i%2),1,2,255)}break;
      case 'mitre':P(hx-2,hy-6,5,5,200);P(hx,hy-7,1,1,200);P(hx-2,hy-2,5,1,160);break;
      case 'cowl':P(hx-3,hy-2,7,7,s.hatc??60);break;
      case 'crown':for(let i=0;i<5;i++)P(hx-2+i,hy-2-(i%2),1,2,230);break;
    }
    return}
  // ---- neck & head ----
  P(hx-1,hy+6,2,1,skin-44);
  const head=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){if((j===0||j===h-1)&&(i===0||i===w-1))continue;let v=skin;if(i===w-1)v-=30;if(j===h-1)v-=34;if(i===0&&j>0&&j<h-1)v+=10;
    if(s.race==='glasswight'&&((i+j)%3===0))v+=36;if(s.race==='saltborn'&&hash(i,j,s.seed||3)>0.8)v-=30;P(x+i,y+j,1,1,v)}};
  head(hx-2,hy,5,6);
  const ex=hx,ey=hy+2,dark=s.race==='cinderling'?255:18;
  switch(s.face){
    case 'blank':P(hx+2,ey+1,1,1,skin-30);break;
    case 'smile':P(hx-1,ey+1,5,2,250);P(hx,ey+2,3,1,30);P(ex,ey-1,1,1,20);P(ex+2,ey-1,1,1,20);break;
    case 'sewn':P(ex,ey,1,1,20);P(ex+2,ey,1,1,20);P(ex,ey+2,3,1,30);P(ex+1,ey+1,1,3,40);break;
    case 'glow':P(ex,ey,1,1,255);P(ex+2,ey,1,1,255);break;
    case 'hollow':P(ex,ey,1,2,6);P(ex+2,ey,1,2,6);P(ex+1,ey+2,2,1,skin-70);break;
    case 'skull':P(ex,ey,1,2,6);P(ex+2,ey,1,2,6);P(ex,ey+3,3,1,30);P(ex+1,ey+3,1,1,skin);break;
    case 'scribble':P(ex-1,ey+1,1,1,10);P(ex+1,ey,1,1,10);P(hx-2,ey-1,5,1,skin-60);P(hx-1,ey+2,4,1,skin-70);break;
    case 'slit':P(hx-2,ey,5,1,6);break;
    default:P(ex,ey,1,1,dark);P(ex+2,ey,1,1,dark);P(ex+3,ey+1,1,1,skin-20);P(ex+1,ey+2,2,1,skin-60);
      if(s.race==='cinderling'){P(ex,ey,1,1,255);P(ex+2,ey,1,1,255)}
  }
  if(s.face!=='slit'&&s.face!=='blank'&&s.face!=='smile')P(hx+3,ey+1,1,1,skin-16);// nose
  // beard
  if(s.beard===1)P(hx-1,hy+4,4,2,skin-46);
  if(s.beard===2){P(hx-1,hy+4,4,2,hc);P(hx,hy+6,3,1,hc)}
  if(s.beard===3){P(hx-1,hy+4,4,2,hc);P(hx,hy+6,3,3,hc);P(hx+1,hy+9,2,2,hc-10)}
  if(s.marks==='scar')P(hx+2,hy+1,1,4,skin+40);
  if(s.marks==='tattoo'){P(hx-1,hy+1,1,1,30);P(hx-1,hy+3,1,1,30);P(sx-1,shY+1,1,2,30)}
  // hair on top
  if(!s.hood&&!s.helm){switch(s.hair){
    case 'cropped':P(hx-2,hy-1,5,1,hc);P(hx-2,hy,2,2,hc);break;
    case 'short':P(hx-2,hy-1,5,2,hc);P(hx-2,hy,1,3,hc);break;
    case 'long':P(hx-2,hy-1,5,2,hc);P(hx-2,hy,2,4,hc);break;
    case 'bun':case 'bound':P(hx-2,hy-1,5,2,hc);P(hx-4,hy-1,2,2,hc);break;
    case 'wild':P(hx-3,hy-2,7,2,hc);P(hx-3,hy,2,5,hc);P(hx+2,hy-3,1,1,hc);P(hx-1,hy-3,1,1,hc);P(hx+3,hy,1,2,hc);break;
    case 'braided':P(hx-2,hy-1,5,2,hc);P(hx-2,hy,1,2,hc);break;
    case 'shaved':P(hx-1,hy-2,3,2,hc);P(hx-2,hy,1,2,skin-40);break;
    case 'bald':P(hx-1,hy,1,1,skin+30);break;
  }}
  if(s.race==='cinderling'&&!s.hood)P(hx+((fl||0)%2),hy-3,1,1,255);
  // accessories on face
  if(s.acc==='specs'){P(ex-1,ey,2,1,230);P(ex+2,ey,2,1,230);P(ex+1,ey,1,1,40)}
  if(s.acc==='patch'){P(ex+1,ey-1,2,2,10);P(hx-2,ey-2,4,1,10)}
  if(s.acc==='mask'){P(hx-1,ey-1,4,4,200);P(hx+3,ey+1,3,2,210);P(hx+5,ey+2,1,1,180);P(ex,ey,1,1,10);P(ex+2,ey,1,1,10)}
  if(s.acc==='scarf'||s.scarf){const sc=s.scarfc??200,w=[0,1,2,1][fl||0];P(hx-2,hy+6,5,2,sc);P(hx-3-w,hy+7,2,1,sc-20);P(hx-4-w,hy+8+((fl||0)%2),2,1,sc-30)}
  // hood / hats
  if(s.hood){const hv=s.hoodc??coat-10;P(hx-3,hy-2,7,3,hv);P(hx-3,hy,2,7,hv);P(hx+2,hy-1,2,2,hv-24);P(hx-2,hy-3,4,1,hv);P(hx-4,hy+2,1,5,hv-10)}
  if(s.helm){const hv=s.helmc??120;P(hx-3,hy-2,7,7,hv);P(hx-3,hy-2,7,1,hv+40);P(hx-1,ey,5,1,6);P(hx+3,hy-1,1,6,hv-40);if(s.helm==='plume')for(let i=0;i<4;i++)P(hx-1-i-((fl||0)%2&&i>1?1:0),hy-3-i+ (i>2?1:0),2,1,220)}
  switch(s.hat){
    case 'tricorne':P(hx-4,hy-1,9,2,30);P(hx-2,hy-3,5,2,36);break;
    case 'wide':P(hx-5,hy-1,11,1,26);P(hx-2,hy-4,5,3,34);break;
    case 'top':P(hx-3,hy-1,7,1,20);P(hx-2,hy-8,5,7,26);P(hx-2,hy-3,5,1,150);break;
    case 'cap':P(hx-2,hy-2,6,2,60);P(hx+2,hy-1,3,1,50);break;
    case 'bandana':P(hx-2,hy-1,5,2,s.hatc??170);P(hx-4,hy,2,1,s.hatc??170);P(hx-4-((fl||0)%2),hy+1,1,2,(s.hatc??170)-20);break;
    case 'veil':P(hx-3,hy-2,7,2,210);for(let i=0;i<8;i++)P(hx-3,hy+i,1,1,200),P(hx+3,hy+i,1,1,180);P(hx-2,hy+1,5,4,skin+30);break;
    case 'candles':for(let i=0;i<4;i++){P(hx-3+i*2,hy-4,1,3,230);P(hx-3+i*2,hy-6+(i%2),1,2,255)}break;
    case 'mitre':P(hx-2,hy-6,5,5,200);P(hx,hy-7,1,1,200);P(hx,hy-5,1,3,60);break;
    case 'cowl':P(hx-3,hy-2,7,2,s.hatc??60);P(hx-3,hy,1,4,s.hatc??60);break;
    case 'crown':for(let i=0;i<5;i++)P(hx-2+i,hy-2-(i%2),1,2,230);break;
  }
}

// ---------- NPC specs ----------
const HUM={
  ophel:{skin:150,coat:70,len:'long',hair:'cropped',hairc:30,face:'sewn',prop:'jar',bent:1,h:35,body:'thin',apron:110,legc:40},
  wick:{skin:175,coat:100,coat2:60,len:'short',hair:'wild',hairc:30,face:'hollow',prop:'scissors',h:28,body:'slight'},
  kesh:{skin:160,coat:120,len:'dress',hair:'bun',hairc:60,body:'broad',h:32,apron:170,scarf:1,scarfc:90},
  tobin:{skin:210,coat:150,len:'short',hair:'short',hairc:60,h:26,body:'slight',race:'saltborn'},
  teethe:{skin:180,coat:150,coat2:70,len:'long',hat:'top',face:'smile',h:36,body:'thin',buttons:1,prop:'cane'},
  corvin:{skin:170,coat:60,coat2:180,len:'short',hair:'short',hairc:30,face:'blank',prop:'dice',h:35,body:'thin',collar:200},
  corvin2:{skin:170,coat:60,coat2:180,len:'short',hair:'short',hairc:30,prop:'dice',h:35,body:'thin',collar:200},
  ama:{skin:150,coat:110,len:'robe',hood:1,hoodc:90,prop:'needles',bent:1,h:30,body:'stooped'},
  quillon:{skin:140,coat:80,len:'long',hat:'wide',h:38,body:'tall',acc:'specs',belt:60,coat2:120},
  hask:{skin:130,coat:170,coat2:60,len:'long',hair:'bound',hairc:20,body:'broad',h:36,arms:'crossed',buttons:1},
  jem:{skin:140,coat:100,len:'robe',hair:'wild',hairc:170,prop:'bottle',bent:1,h:34,beard:3,body:'thin'},
  cauldwell:{skin:220,coat:200,len:'robe',hair:'bald',prop:'quill',h:35,ghost:1,body:'thin',collar:250},
  sergeant:{skin:120,coat:110,coat2:160,len:'short',helm:1,helmc:100,face:'slit',prop:'rifle',h:36,body:'avg',belt:40},
  cartographer:{skin:165,coat:60,coat2:120,len:'long',hair:'bound',hairc:200,prop:'quill',h:35,cloak:1,cloakc:30,acc:'specs',body:'thin'},
  choirmaster:{skin:120,coat:70,len:'robe',hat:'mitre',face:'hollow',h:42,body:'tall',cloak:1,cloakc:24,arms:'up'},
  child:{skin:250,coat:235,len:'robe',hair:'short',hairc:240,face:'glow',h:24,body:'slight'},
  pell:{skin:236,coat:220,len:'robe',hat:'candles',h:22,face:'glow',body:'slight',scarf:1,scarfc:130},
  draft:{skin:160,coat:50,len:'long',face:'scribble',hair:'wild',hairc:30,cloak:1,cloakc:20,h:36,body:'thin'},
  thrane:{skin:150,coat:40,coat2:200,len:'long',hair:'cropped',hairc:200,h:37,body:'tall',buttons:1,collar:230,prop:'ledger',acc:'specs'},
  vesk:{skin:190,coat:200,len:'robe',hat:'cowl',hatc:170,h:38,body:'thin',prop:'censer',belt:80,face:'hollow'},
  undine:{skin:200,coat:220,len:'robe',hood:1,hoodc:200,h:33,body:'slight',prop:'bell',belt:120},
  calla:{skin:110,coat:60,coat2:150,len:'short',hair:'shaved',hairc:10,race:'cinderling',h:34,body:'thin',scarf:1,scarfc:220,prop:'knife',marks:'tattoo'},
  edda:{skin:210,coat:230,len:'dress',hair:'long',hairc:220,h:32,body:'slight',face:'glow'},
  lusk:{skin:200,coat:150,coat2:220,len:'short',hair:'cropped',hairc:120,h:33,body:'thin',acc:'specs',ghost:1,collar:240},
  ottilie:{skin:210,coat:220,len:'robe',hood:1,hoodc:230,race:'glasswight',h:38,body:'tall',face:'glow',arms:'behind'},
  oddny:{skin:160,coat:140,len:'dress',hair:'bun',hairc:90,h:33,body:'broad',apron:200,prop:'bottle'},
  captain:{skin:200,coat:80,coat2:170,len:'long',hat:'tricorne',beard:2,hairc:200,h:37,ghost:1,body:'broad',buttons:1,prop:'bell'},
  ferryman:{skin:90,coat:24,len:'robe',hood:1,hoodc:20,h:40,body:'tall',face:'hollow',prop:'staff'},
  nameless:{skin:190,coat:150,len:'short',hair:'wild',hairc:60,h:25,body:'slight',face:'blank'},
  benedek:{skin:150,coat:110,len:'short',hair:'wild',hairc:220,beard:2,h:33,body:'stooped',apron:150,prop:'knife'},
  mira:{skin:120,coat:90,len:'dress',hair:'braided',hairc:20,h:33,body:'thin',scarf:1,scarfc:180,prop:'net'},
  vane:{skin:170,coat:50,len:'long',hat:'wide',h:36,body:'thin',acc:'mask',cloak:1,cloakc:30},
  greave:{skin:130,coat:120,len:'short',armor:'plate',helm:'plume',helmc:110,face:'slit',h:37,body:'broad',prop:'rod'},
  pilgrim:{skin:160,coat:170,len:'robe',hood:1,hoodc:150,h:34,body:'thin',prop:'staff'},
  archivistman:{skin:200,coat:210,len:'robe',hair:'bald',h:30,body:'stooped',acc:'specs'}
};

// generic townsfolk from a seed
ART.folkSpec=function(seed,kind){const r=rnd(seed*7+3),pick=a=>a[Math.floor(r()*a.length)];
  const bodies=['thin','avg','slight','broad','tall','stooped','thin'];
  const s={skin:pick([120,140,150,165,175,190,105]),coat:pick([40,60,80,100,120,150,180]),len:pick(['short','long','robe','dress','short']),
    hair:pick(['cropped','short','long','bound','wild','braided','shaved','bald']),hairc:pick([20,40,90,150,210]),body:pick(bodies),h:30+Math.floor(r()*9),
    beard:r()<0.3?1+Math.floor(r()*3):0,seed};
  if(r()<0.35)s.hat=pick(['tricorne','wide','cap','bandana','cowl']);
  if(r()<0.15)s.hood=1;
  if(r()<0.3)s.scarf=1,s.scarfc=pick([90,160,210]);
  if(r()<0.25)s.apron=pick([150,180,210]);
  if(r()<0.2)s.acc=pick(['specs','patch','mask']);
  if(r()<0.15)s.cloak=1,s.cloakc=pick([24,40,60]);
  if(r()<0.4)s.coat2=pick([30,150,200]);
  s.prop=pick([null,null,'net','bottle','cane','book','broom','lamp','knife',null]);
  const races=['human','human','human','saltborn','hollowkin','cinderling','glasswight'];s.race=pick(races);
  if(s.race==='saltborn')s.skin=215;if(s.race==='glasswight')s.skin=190;if(s.race==='cinderling')s.skin=105;
  if(kind==='dock'){s.prop=pick(['net','harpoon','bottle',null]);s.hat=pick(['bandana','cap',null,'tricorne'])}
  if(kind==='ledger'){s.coat=pick([30,40,50]);s.coat2=210;s.buttons=1;s.prop=pick(['ledger','book','quill']);s.len='long';s.hat=null}
  if(kind==='choir'){s.len='robe';s.coat=pick([190,210,230]);s.hood=1;s.hoodc=s.coat-10;s.prop=pick(['censer','bell',null])}
  if(kind==='unwritten'){s.scarf=1;s.scarfc=pick([200,230]);s.prop=pick(['knife','chalk','book']);s.marks='tattoo'}
  if(kind==='forgotten'){s.skin=150;s.coat=pick([100,120,140]);s.face=pick(['blank','hollow',null])}
  if(kind==='drowned'){s.skin=200;s.coat=pick([90,110]);s.face='hollow';s.hairc=220}
  return s};

ART.playerSpec=function(pc){
  const a=pc.look,race=pc.race;
  const skin=race==='saltborn'?220:race==='glasswight'?190:race==='cinderling'?110:[150,175,125,195,100][a.skin||0];
  const coat=[45,95,150][a.coat||0];
  const body=['thin','avg','broad','tall','slight','stooped'][a.body||0];
  return {skin,coat,coat2:a.coat===2?70:a.coat===0?120:null,len:['long','robe','short','dress','short'][a.dress||0],
    hair:['bald','cropped','long','bound','wild','braided','shaved'][a.hair||0],hairc:[26,90,150,215][a.hairc||0],beard:a.beard||0,
    hood:a.head===1,hat:[null,null,'tricorne','wide','bandana','veil'][a.head||0],acc:[null,null,'specs','patch',null,'mask'][a.acc||0],scarf:a.acc===1,scarfc:200,amulet:a.acc===4,
    cloak:!!a.cloak,cloakc:a.coat===0?22:36,race,h:{thin:36,avg:36,broad:36,tall:40,slight:33,stooped:35}[body],body,
    marks:[null,'scar','tattoo',null][a.marks||0],seed:a.seed,buttons:pc.cls==='witness'||pc.cls==='weaver',belt:a.dress===1?60:22,
    armor:pc.cls==='priest'?'lamellar':null,
    prop:{sellsword:'cleaver',weaver:'staff',gloam:'knife',priest:'mace',witness:'quill'}[pc.cls]};
};
ART.humFrame=function(key,spec,fr,fl,bk){bk=bk&&fr<8?1:0;
  const k='h'+key+'_'+fr+'_'+fl+(bk?'b':'');if(ART.cache[k])return ART.cache[k];
  const c=mkC(HUMW,HUMH);drawHum(c.getContext('2d'),spec,fr,fl,bk);
  if(spec.unravel){const g=c.getContext('2d'),r=rnd(fr*13+fl*7+3);for(let i=0;i<26;i++){g.clearRect(Math.floor(8+r()*16),Math.floor(10+r()*40),1+Math.floor(r()*2),1)}}
  outline(c);ART.put(k,c);return c;
};
// lying body (dead / sleeping) from a standing frame
ART.lying=function(key,spec){const k='ly'+key;if(ART.cache[k])return ART.cache[k];
  const src=mkC(HUMW,HUMH);drawHum(src.getContext('2d'),spec,0,0);const c=mkC(HUMH,20),g=c.getContext('2d');
  g.save();g.translate(4,18);g.rotate(-Math.PI/2);g.scale(1,0.8);g.drawImage(src,-0,-HUMW/2-2);g.restore();outline(c);ART.put(k,c);return c};

// ---------- foes ----------
const FOEHUM={
  ghoul:{skin:205,coat:170,len:'short',face:'hollow',hair:'wild',hairc:225,bent:1,h:33,legc:150,body:'thin',belt:0},
  acolyte:{skin:200,coat:200,len:'robe',hood:1,hoodc:180,face:'hollow',h:35,body:'thin',prop:'censer',belt:90},
  tallyman:{skin:130,coat:70,len:'short',armor:'plate',helm:1,helmc:60,face:'slit',h:38,body:'broad',prop:'rod',legc:30},
  knight:{skin:30,coat:110,len:'short',armor:'plate',helm:'plume',helmc:120,face:'slit',h:42,body:'broad',prop:'sword',legc:90,cloak:1,cloakc:40},
  abbot:{skin:225,coat:60,len:'robe',hat:'mitre',face:'skull',h:42,body:'tall',prop:'mace',belt:200,cloak:1,cloakc:30},
  unravel:{skin:150,coat:110,len:'long',hair:'wild',hairc:60,face:'blank',h:36,body:'thin',unravel:1},
  teethe:HUM.teethe, draft:HUM.draft
};
ART.foeFrame=function(type,fr){
  const k='e'+type+fr;if(ART.cache[k])return ART.cache[k];
  const big={queen:40,spawn:40,mother:48,bigeye:52,heron:36}[type];const c=mkC(big||28,big?Math.max(44,big):44),g=c.getContext('2d');
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(x|0,y|0,w,h)};
  const W=c.width,fy=c.height-4,cx=W/2|0,f=fr%2;
  switch(type){
    case 'rat':P(cx-5,fy-5,10,4,80);P(cx-4,fy-6,7,1,96);P(cx+4,fy-6,4,4,90);P(cx+7,fy-4,2,1,240);P(cx+6,fy-3,2,1,230);P(cx+6,fy-5,1,1,250);
      P(cx-9,fy-3+f,4,1,120);P(cx-11,fy-2,2,1,120);P(cx-4+f,fy-1,1,1,50);P(cx+2-f,fy-1,1,1,50);P(cx+5,fy-7,1,1,140);break;
    case 'crab':{const l=f?1:0;P(cx-6,fy-7,12,5,200);P(cx-5,fy-8,10,1,220);for(let i=0;i<4;i++){P(cx-8+i*1,fy-3+((i+f)%2),1,3,170);P(cx+5+i,fy-3+((i+f+1)%2),1,3,170)}
      P(cx-9,fy-10-l,3,3,215);P(cx+7,fy-10-(1-l),3,3,215);P(cx-2,fy-9,1,2,20);P(cx+1,fy-9,1,2,20);for(let i=0;i<3;i++)P(cx-4+i*3,fy-6,2,1,110);break}
    case 'worm':for(let i=0;i<5;i++){const y=fy-3-Math.round(Math.sin(i*1.2+f*1.5)*1.5);P(cx-8+i*3,y-2,4,4,210-i*12);P(cx-8+i*3,y-2,4,1,240)}P(cx+6,fy-6,2,2,40);break;
    case 'queen':{for(let i=0;i<6;i++){const r=7+Math.sin(i)*2,yy=fy-9-i*2+f;g.fillStyle=gr(210-i*14);g.beginPath();g.ellipse(cx-9+i*3,yy,r,r*0.7,0,0,7);g.fill()}
      for(let i=0;i<5;i++)P(cx+4+i*2,fy-29+((i+f)%2),1,4,250);P(cx+8,fy-22,2,2,10);P(cx+11,fy-22,2,2,10);
      for(let i=0;i<4;i++)P(cx-11+i*5,fy-4,1,3+((i+f)%2)*2,30);break}
    case 'mother':{for(let i=0;i<8;i++){const a=i/8*Math.PI*2,r=12+hash(i,2,9)*5;g.fillStyle=gr(200+hash(i,1,9)*50);g.beginPath();g.moveTo(cx,fy-16);g.lineTo(cx+Math.cos(a)*r,fy-16+Math.sin(a)*r*0.8-4);g.lineTo(cx+Math.cos(a+0.5)*r*0.6,fy-16+Math.sin(a+0.5)*r*0.5);g.fill()}
      g.fillStyle=gr(225);g.beginPath();g.ellipse(cx,fy-14,13,11,0,0,7);g.fill();P(cx-4,fy-30-f,9,6,215);P(cx-3,fy-28-f,2,2,10);P(cx+1,fy-28-f,2,2,10);
      for(let i=0;i<5;i++)P(cx-5+i*2,fy-34-f-(i%2)*2,1,3,250);for(let i=0;i<6;i++)P(cx-10+i*4,fy-6+((i+f)%2),2,5,190);P(cx-2,fy-24-f,1,6,160);P(cx+2,fy-24-f,1,7,160);break}
    case 'wraith':{const b=f;g.fillStyle=gr(48);g.beginPath();g.moveTo(cx-4,fy-32+b);g.lineTo(cx+4,fy-32+b);g.lineTo(cx+7,fy-6+b);
      for(let i=0;i<5;i++)g.lineTo(cx+7-i*3.5,fy-4+b+((i+f)%2?-3:0));g.lineTo(cx-7,fy-6+b);g.closePath();g.fill();
      P(cx-3,fy-34+b,6,3,70);P(cx-2,fy-33+b,4,2,4);P(cx-6,fy-26+b,2,10,40);P(cx+5,fy-26+b,2,10,30);P(cx-2,fy-22+b,4,1,90);break}
    case 'heron':{const nk=f?1:0;P(cx-2,fy-12,1,12,90);P(cx+1,fy-12,1,12,80);P(cx-3,fy-1,3,1,90);P(cx+1,fy-1,3,1,80);
      g.fillStyle=gr(150);g.beginPath();g.ellipse(cx-1,fy-17,8,5,-0.2,0,7);g.fill();P(cx-9,fy-16,4,2,120);
      for(let i=0;i<10;i++)P(cx+3+Math.sin(i*0.4+nk)*1.5,fy-20-i,2,1,170);P(cx+3,fy-31,4,3,190);P(cx+7,fy-30,7,1,220);P(cx+5,fy-31,1,1,10);P(cx+1,fy-33,4,1,60);break}
    case 'spawn':{for(let i=0;i<7;i++){const a=i/7*Math.PI*2+f*0.3,len=11+hash(i,1,3)*7;g.strokeStyle=gr(90+i*8);g.lineWidth=2;g.beginPath();g.moveTo(cx,fy-13);
      g.quadraticCurveTo(cx+Math.cos(a)*len*0.6,fy-13+Math.sin(a)*len*0.3-6,cx+Math.cos(a+0.4)*len,fy-13+Math.sin(a+0.4)*len*0.5);g.stroke()}
      g.fillStyle=gr(120);g.beginPath();g.ellipse(cx,fy-13,9,8,0,0,7);g.fill();P(cx-3,fy-14,6,2,10);P(cx-2,fy-14,1,1,240);P(cx+1,fy-14,1,1,240);P(cx-4,fy-10,8,1,40);break}
    case 'eye':{const yy=fy-20+f;g.fillStyle=gr(232);g.beginPath();g.arc(cx,yy,6,0,7);g.fill();P(cx-1,yy-2,4,4,40);P(cx,yy-1,2,2,4);P(cx,yy-2,1,1,255);
      P(cx-5,yy+1,3,1,150);P(cx+3,yy+3,2,1,150);P(cx-1,yy+6,1,6,120);P(cx-3,yy+5,1,4,110);P(cx+2,yy+5,1,5,110);break}
    case 'bigeye':{const yy=fy-30+f;g.fillStyle=gr(236);g.beginPath();g.ellipse(cx,yy,17,13,0,0,7);g.fill();g.fillStyle=gr(30);g.beginPath();g.arc(cx+2,yy,7,0,7);g.fill();g.fillStyle=gr(4);g.beginPath();g.arc(cx+2,yy,4,0,7);g.fill();P(cx+3,yy-4,2,2,255);
      for(let i=0;i<9;i++){const x=cx-16+i*4;P(x,yy+10+((i+f)%3),1,14+((i*7)%6),110+i*6)}for(let i=0;i<6;i++)P(cx-12+i*5,yy-13-((i+f)%2),3,1,160);break}
    default:{const sp=FOEHUM[type];if(sp){c.width=HUMW;c.height=HUMH;drawHum(c.getContext('2d'),sp,fr,fr%4);
      if(sp.unravel){const r=rnd(fr*13+3);for(let i=0;i<26;i++)c.getContext('2d').clearRect(Math.floor(8+r()*16),Math.floor(10+r()*40),1+Math.floor(r()*2),1)}}}
  }
  outline(c);ART.put(k,c);return c;
};
ART.isHumFoe=t=>!!FOEHUM[t];
// moth (Hesper) small sprite drawn live
ART.moth=function(g,x,y,t,v){const f=Math.sin(t*22)>0;g.fillStyle=gr(v||210);
  if(f){g.fillRect(x-3,y-1,3,2);g.fillRect(x+1,y-1,3,2)}else{g.fillRect(x-2,y-2,2,3);g.fillRect(x+1,y-2,2,3)}g.fillStyle=gr(90);g.fillRect(x,y-1,1,3)};

// ---------- props (drawn live, sway with wind) ----------
const PSC=mkC(112,96),PSG=PSC.getContext('2d'),PSK=mkC(112,96),PSKG=PSK.getContext('2d');
// draws a prop with a dark outline and a little extra brightness so it reads against the floor
ART.propStatic={};
ART.propBox={};const FULLBOX={x:0,y:0,w:112,h:96};
function propBake(type,seed,lit,t,wind,B){// prop into PSC, its dark silhouette into PSK (only inside box B)
  B=B||FULLBOX;PSG.clearRect(B.x,B.y,B.w,B.h);ART.prop(PSG,type,56,88,t,wind,seed,lit);
  PSKG.clearRect(B.x,B.y,B.w,B.h);PSKG.drawImage(PSC,B.x,B.y,B.w,B.h,B.x,B.y,B.w,B.h);PSKG.globalCompositeOperation='source-in';PSKG.fillStyle='#040404';PSKG.fillRect(B.x,B.y,B.w,B.h);PSKG.globalCompositeOperation='source-over'}
function isStaticProp(type){if(type in ART.propStatic)return ART.propStatic[type];
  PSG.clearRect(0,0,112,96);ART.prop(PSG,type,56,88,0,0,5,false);const a=PSG.getImageData(0,0,112,96).data;
  PSG.clearRect(0,0,112,96);ART.prop(PSG,type,56,88,2.37,1.4,5,true);const b=PSG.getImageData(0,0,112,96).data;
  let same=true,x0=112,y0=96,x1=-1,y1=-1;for(let i=0;i<a.length;i+=4){if(a[i]!==b[i]||a[i+3]!==b[i+3])same=false;if(a[i+3]||b[i+3]){const p=i>>2,x=p%112,y=(p/112)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(x1<0)ART.propBox[type]=FULLBOX;else{const m=8,bx=Math.max(0,x0-m),by=Math.max(0,y0-m);ART.propBox[type]={x:bx,y:by,w:Math.min(112,x1+m+1)-bx,h:Math.min(96,y1+m+1)-by}}
  PSG.clearRect(0,0,112,96);return ART.propStatic[type]=same}
function composeProp(g,x,y,B){B=B||FULLBOX;const d=(c,dx,dy)=>g.drawImage(c,B.x,B.y,B.w,B.h,x+B.x+dx,y+B.y+dy,B.w,B.h);
  d(PSK,-1,0);d(PSK,1,0);d(PSK,0,-1);d(PSK,0,1);d(PSC,0,0);
  const a=g.globalAlpha;g.globalCompositeOperation='lighter';g.globalAlpha=a*0.3;d(PSC,0,0);g.globalAlpha=a;g.globalCompositeOperation='source-over'}
// draws a prop with a dark outline and a little extra brightness so it reads against the floor.
// Props that never move are baked once into a small trimmed canvas.
ART.propO=function(g,type,cx,cy,t,wind,seed,lit){
  if(type==='tree'||type==='deadtree'){// trees: baked once per seed, wind applied as a gentle skew
    const k='T'+type+'_'+seed;let c=ART.cache[k];if(!c){c=mkC(96,80);ART.prop(c.getContext('2d'),type,48,72,0,0,seed,lit);ART.put(k,c)}
    const sk=Math.sin(t*1.7+seed+2)*wind*0.06;g.save();g.translate(Math.round(cx),Math.round(cy));g.transform(1,0,-sk,1,0,0);g.drawImage(c,-48,-72);g.restore();return}
  if(ART.propPass[type]){ART.prop(g,type,cx,cy,t,wind,seed,lit);return}
  const X=Math.round(cx),Y=Math.round(cy);
  if(isStaticProp(type)){const k='P'+type+'_'+seed;let c=ART.cache[k];
    if(!c){propBake(type,seed,lit,0,0);const tmp=mkC(112,96),tg=tmp.getContext('2d');composeProp(tg,0,0);
      const d=tg.getImageData(0,0,112,96).data;let x0=112,y0=96,x1=-1,y1=-1;for(let y=0;y<96;y++)for(let x=0;x<112;x++)if(d[(y*112+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
      if(x1<0){x0=y0=0;x1=y1=0}c=mkC(x1-x0+1,y1-y0+1);c.getContext('2d').drawImage(tmp,-x0,-y0);c._ox=x0-56;c._oy=y0-88;tmp.width=0;ART.put(k,c)}
    g.drawImage(c,X+c._ox,Y+c._oy);return}
  const B=ART.propBox[type];propBake(type,seed,lit,t,wind,B);composeProp(g,X-56,Y-88,B)};
// the silhouette of the moving prop just drawn (still in the bake canvases), for the visibility mask
ART.propSil=function(g,type,cx,cy){const B=ART.propBox[type]||FULLBOX,X=Math.round(cx)-56,Y=Math.round(cy)-88,d=(c,dx,dy)=>g.drawImage(c,B.x,B.y,B.w,B.h,X+B.x+dx,Y+B.y+dy,B.w,B.h);
  d(PSK,-1,0);d(PSK,1,0);d(PSK,0,-1);d(PSK,0,1);d(PSC,0,0)};
const TREES={};
function treeShape(seed,dead){const k=seed+(dead?'d':'');if(TREES[k])return TREES[k];const r=rnd(seed),br=[];
  (function grow(x,y,a,len,w,d){const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;br.push([x,y,x2,y2,w,d]);
    if(d<(dead?3:4)){const n=d<1?3:2;for(let i=0;i<n;i++)grow(x2,y2,a+(r()-0.5)*(dead?1.8:1.4),len*(0.6+r()*0.2),Math.max(1,w-1),d+1)}})(0,0,-Math.PI/2+(r()-0.5)*0.3,13,3,0);
  return TREES[k]=br}
ART.prop=function(g,type,cx,cy,t,wind,seed,lit){
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
  const sw=(k,d)=>Math.sin(t*1.7+seed+(d||0))*wind*k;
  switch(type){
    case 'tree':case 'deadtree':{const dead=type==='deadtree',br=treeShape(seed,dead);g.lineCap='round';
      const seg=(x1,y1,x2,y2,d,dx)=>{const s1=sw(d*0.9,d),s2=sw((d+1)*0.9,d+1);g.beginPath();g.moveTo(cx+x1+s1+dx,cy+y1);g.lineTo(cx+x2+s2+dx,cy+y2);g.stroke()};
      g.strokeStyle=gr(4);for(const [x1,y1,x2,y2,w,d] of br){g.lineWidth=w+2;seg(x1,y1,x2,y2,d,0)}
      for(const [x1,y1,x2,y2,w,d] of br){g.strokeStyle=gr(dead?168-d*14:92-d*8);g.lineWidth=w;seg(x1,y1,x2,y2,d,0);
        if(w>1){g.strokeStyle=gr(dead?228:150);g.lineWidth=1;seg(x1,y1,x2,y2,d,w>2?-1:0)}}
      g.lineCap='butt';
      if(!dead){const cl=[];for(const [x1,y1,x2,y2,w,d] of br)if(d>=2)cl.push([cx+x2+sw((d+1)*0.9,d+1),cy+y2,d]);
        for(const [x,y,d] of cl){g.fillStyle=gr(4);g.beginPath();g.ellipse(x,y,d>=4?4:5,d>=4?3:4,0,0,7);g.fill()}
        for(const [x,y,d] of cl){const v=78+(seed*3+d*7)%40;g.fillStyle=gr(v);g.beginPath();g.ellipse(x,y,d>=4?3:4,d>=4?2:3,0,0,7);g.fill();
          P(x-2,y-2,2,1,v+70);P(x+1,y+1,2,1,v-40)}}
      P(cx-4,cy-1,9,2,6);P(cx-3,cy-2,2,1,dead?190:120);P(cx+3,cy,3,1,40);break}
    case 'lamp':{const fl=0.85+0.15*Math.sin(t*9+seed)*Math.sin(t*3.3);P(cx-1,cy-26,2,26,44);P(cx-3,cy-1,6,2,30);P(cx-1,cy-27,6,1,50);
      P(cx+3,cy-26,1,2,60);P(cx+1,cy-24,5,6,60);P(cx+2,cy-23,3,4,180+70*fl);break}
    case 'grave':{P(cx-5,cy-12,10,12,118);P(cx-4,cy-13,8,1,118);P(cx+3,cy-12,2,12,82);P(cx-1,cy-10,2,6,70);P(cx-3,cy-8,6,2,70);P(cx-6,cy-1,12,2,60);break}
    case 'pillar':{P(cx-5,cy-44,10,44,170);P(cx+1,cy-44,4,44,120);P(cx-6,cy-46,12,3,200);P(cx-6,cy-3,12,3,140);for(let i=0;i<3;i++)P(cx-3+i*3,cy-42,1,38,140);break}
    case 'bones':{P(cx-6,cy-1,5,1,200);P(cx-6,cy-2,1,3,210);P(cx+2,cy+1,4,1,190);P(cx-1,cy-3,3,3,215);P(cx,cy-2,1,1,30);break}
    case 'crate':{P(cx-7,cy-10,14,10,90);P(cx,cy-10,7,10,64);P(cx-7,cy-12,14,2,120);P(cx-7,cy-6,14,1,50);P(cx-1,cy-10,1,10,40);break}
    case 'barrel':{for(let y=0;y<12;y++){const w=y<2||y>9?9:11;P(cx-w/2,cy-12+y,w,1,y===3||y===8?40:90+(y%3)*4);P(cx+w/2-3,cy-12+y,3,1,60)}P(cx-4,cy-13,8,1,120);break}
    case 'table':{P(cx-10,cy-9,20,3,110);P(cx-9,cy-10,18,1,140);P(cx-8,cy-6,2,6,60);P(cx+6,cy-6,2,6,50);P(cx-1,cy-6,2,5,40);
      if(seed%3===0){P(cx-4,cy-12,2,2,220);P(cx+2,cy-12,2,3,180)}else if(seed%3===1){P(cx-3,cy-11,2,2,240);P(cx-2,cy-11,1,1,20);P(cx+1,cy-11,2,2,240);P(cx+2,cy-10,1,1,20)}else{P(cx-5,cy-11,6,2,200)}break}
    case 'stool':{P(cx-3,cy-6,6,2,110);P(cx-3,cy-4,1,4,60);P(cx+2,cy-4,1,4,50);break}
    case 'stall':{const fl=sw(1.2);P(cx-12,cy-22,1,22,60);P(cx+11,cy-22,1,22,50);g.fillStyle=gr(170);g.beginPath();g.moveTo(cx-14,cy-22);g.lineTo(cx+14,cy-22);g.lineTo(cx+14+fl,cy-17);g.lineTo(cx-14+fl,cy-17);g.fill();
      for(let i=0;i<7;i++)P(cx-13+i*4+fl,cy-17,2,1+(i%2),i%2?110:200);P(cx-11,cy-9,22,4,100);P(cx-11,cy-10,22,1,140);for(let i=0;i<5;i++)P(cx-9+i*4,cy-12,3,2,150+hash(i,seed,1)*90);break}
    case 'boat':{g.fillStyle=gr(80);g.beginPath();g.moveTo(cx-16,cy-6);g.lineTo(cx+16,cy-8);g.lineTo(cx+10,cy+1);g.lineTo(cx-12,cy+2);g.fill();P(cx-14,cy-7,29,1,130);P(cx-1,cy-30,1,24,60);
      const fl=sw(2);g.fillStyle=gr(190);g.beginPath();g.moveTo(cx,cy-29);g.lineTo(cx+9+fl,cy-18);g.lineTo(cx,cy-10);g.fill();break}
    case 'fence':{P(cx-12,cy-8,24,1,90);P(cx-12,cy-4,24,1,80);for(let i=0;i<4;i++)P(cx-11+i*7,cy-11,2,11,70+i*6);break}
    case 'candles':{for(let i=0;i<6;i++){const x=cx-7+i*3,h=3+((i*7+seed)%5);P(x,cy-h,2,h,220);P(x,cy-h-2-(Math.sin(t*9+i)>0.3?1:0),1,2,255)}P(cx-8,cy,18,1,160);break}
    case 'anchor':{P(cx-1,cy-20,2,18,70);P(cx-5,cy-17,10,2,70);g.strokeStyle=gr(70);g.lineWidth=2;g.beginPath();g.arc(cx,cy-8,7,0.2,Math.PI-0.2);g.stroke();P(cx-3,cy-23,6,3,90);break}
    case 'banner':{P(cx-1,cy-34,1,34,60);const fl=sw(3);g.fillStyle=gr(seed%2?40:200);g.beginPath();g.moveTo(cx,cy-33);g.lineTo(cx+10+fl,cy-31+fl*0.3);g.lineTo(cx+9+fl*1.4,cy-20);g.lineTo(cx+5+fl,cy-22);g.lineTo(cx,cy-19);g.fill();
      P(cx+3+fl*0.5,cy-28,3,3,seed%2?200:40);break}
    case 'kelp':case 'reeds':{for(let i=0;i<5;i++){let x=cx-6+i*3,y=cy;const h=type==='kelp'?18+i*3%7:12+(i*5)%7;for(let j=0;j<h;j++){const s=Math.sin(t*1.4+seed+i+j*0.2)*j*0.12*(0.4+wind);P(x+s,y-j,1,1,type==='kelp'?60+j*3:90+j*4)}if(type==='reeds')P(x+Math.sin(t*1.4+seed+i+h*0.2)*h*0.12*(0.4+wind),y-h-2,2,3,50)}break}
    case 'books':{for(let i=0;i<6;i++)P(cx-6+((i*5)%4),cy-2-i*2,9-((i*3)%4),2,60+i*25);P(cx+3,cy-15,4,3,220);break}
    case 'bed':{P(cx-12,cy-6,24,5,150);P(cx-12,cy-8,8,3,220);P(cx-4,cy-7,16,2,110);P(cx-12,cy-1,2,2,50);P(cx+10,cy-1,2,2,50);break}
    case 'urn':{for(let y=0;y<11;y++){const w=Math.round(4+Math.sin(y/10*Math.PI)*4);P(cx-w,cy-11+y,w*2,1,110+(y%4===0?30:0));P(cx+w-2,cy-11+y,2,1,70)}P(cx-3,cy-13,6,2,140);break}
    case 'rubble':{for(let i=0;i<7;i++)P(cx-8+hash(i,1,seed)*14,cy-2-hash(i,2,seed)*5,2+hash(i,3,seed)*3,2,70+hash(i,4,seed)*80);break}
    case 'obelisk':{for(let y=0;y<40;y++){const w=Math.round(3+(40-y)/10);P(cx-w,cy-y,w*2,1,150);P(cx,cy-y,w,1,110)}for(let i=0;i<6;i++)P(cx-2,cy-34+i*5,3,1,40);P(cx-6,cy-2,12,3,90);break}
    case 'net':{const fl=sw(1.5);P(cx-10,cy-24,1,24,60);P(cx+9,cy-24,1,24,50);for(let i=0;i<5;i++){P(cx-9,cy-22+i*3+Math.sin(i+fl)*0.5,18,1,120)}for(let i=0;i<6;i++)P(cx-9+i*3+fl*(i/5),cy-22,1,14,110);break}
    case 'laundry':{const fl=sw(3);P(cx-12,cy-28,1,28,60);P(cx+11,cy-28,1,28,50);P(cx-12,cy-27,24,1,90);for(let i=0;i<4;i++){const x=cx-9+i*5,f2=Math.sin(t*3+seed+i)*wind*2;g.fillStyle=gr(i%2?210:150);g.beginPath();g.moveTo(x,cy-27);g.lineTo(x+4,cy-27);g.lineTo(x+4+f2+fl*0.4,cy-19+i%2*2);g.lineTo(x+f2+fl*0.4,cy-20);g.fill()}break}
    case 'cage':{const s=sw(1.5);P(cx+s*0.3,cy-40,1,10,60);for(let i=0;i<5;i++)P(cx-5+i*2.5+s,cy-30,1,14,80);P(cx-6+s,cy-31,12,2,100);P(cx-6+s,cy-17,12,2,90);if(seed%2)P(cx-2+s,cy-24,3,4,200);break}
    case 'bell':{P(cx-9,cy-30,1,30,60);P(cx+8,cy-30,1,30,50);P(cx-9,cy-31,18,2,80);const s=Math.sin(t*1.2+seed)*1.5*wind;for(let y=0;y<10;y++){const w=3+y*0.6;P(cx-w+s,cy-28+y,w*2,1,150-y*4)}P(cx-1+s*1.4,cy-18,2,2,60);break}
    case 'sign':{P(cx-1,cy-24,2,24,60);const s=sw(1);P(cx+1,cy-24,10,1,70);P(cx+2+s,cy-23,1,3,90);P(cx+9+s,cy-23,1,3,90);P(cx+1+s,cy-20,10,6,150);P(cx+3+s,cy-18,6,1,60);break}
    case 'skull':{g.fillStyle=gr(215);g.beginPath();g.ellipse(cx,cy-7,7,6,0,0,7);g.fill();P(cx-4,cy-3,8,4,200);P(cx-4,cy-8,3,3,20);P(cx+1,cy-8,3,3,20);P(cx-1,cy-4,2,2,40);for(let i=0;i<4;i++)P(cx-3+i*2,cy,1,1,60);break}
    case 'spike':{for(let i=0;i<3;i++){const x=cx-6+i*6,h=12+((seed+i*5)%9);for(let y=0;y<h;y++){const w=Math.max(1,Math.round(3*(1-y/h)));P(x-w/2+Math.sin(y/h*2)*1.5,cy-y,w,1,200-y*3)}}break}
    case 'boulder':{g.fillStyle=gr(100);g.beginPath();g.ellipse(cx,cy-7,10,8,0,0,7);g.fill();g.fillStyle=gr(140);g.beginPath();g.ellipse(cx-3,cy-10,5,3,0,0,7);g.fill();P(cx+2,cy-4,6,2,70);break}
    case 'mast':{P(cx-1,cy-50,2,50,60);P(cx-14,cy-40,28,1,70);const fl=sw(2.5);for(let i=0;i<4;i++)P(cx-13+i*7+fl*0.5,cy-39+i,5,10-i*2,i%2?150:110);P(cx-1,cy-52,1,3,200);break}
    case 'wreck':{g.fillStyle=gr(70);g.beginPath();g.moveTo(cx-18,cy-4);g.lineTo(cx-10,cy-20);g.lineTo(cx+16,cy-14);g.lineTo(cx+14,cy+1);g.fill();for(let i=0;i<6;i++)P(cx-14+i*5,cy-18+i,1,14,40);P(cx-10,cy-20,26,2,100);break}
    case 'coral':{for(let i=0;i<4;i++){let x=cx-6+i*4,y=cy;for(let j=0;j<9+i*2;j++){x+=Math.sin(j+seed+i)*0.7;P(x,y-j,2,1,150+j*6);if(j%3===2)P(x+2,y-j-1,1,1,220)}}break}
    case 'statue':{P(cx-7,cy-6,14,6,100);P(cx+1,cy-6,6,6,70);P(cx-3,cy-30,6,24,150);P(cx+1,cy-30,2,24,110);P(cx-11,cy-27,22,3,140);P(cx-3,cy-35,6,6,160);
      for(let i=0;i<8;i++)P(cx-2+(i%3)*2,cy-27+i*3,1,1,60);break}
    case 'mirror':{g.fillStyle=gr(40);g.beginPath();g.ellipse(cx,cy-18,8,15,0,0,7);g.fill();g.fillStyle=gr(lit?150+Math.sin(t*2)*40:110);g.beginPath();g.ellipse(cx,cy-18,6,13,0,0,7);g.fill();
      for(let i=0;i<5;i++)P(cx-4+hash(i,Math.floor(t*3),seed)*8,cy-28+i*5,3,1,220);break}
    case 'well':{g.fillStyle=gr(110);g.beginPath();g.ellipse(cx,cy-3,11,6,0,0,7);g.fill();g.fillStyle=gr(14);g.beginPath();g.ellipse(cx,cy-4,8,4,0,0,7);g.fill();
      P(cx-11,cy-3,22,3,84);P(cx-9,cy-22,1,19,60);P(cx+8,cy-22,1,19,50);P(cx-10,cy-23,20,2,70);P(cx,cy-21,1,12+Math.sin(t)*1,140);break}
    case 'tentacle':{let x=cx,y=cy;for(let i=0;i<14;i++){const w=Math.max(1,6-i*0.4),sx=Math.sin(t*1.6+seed+i*0.45)*i*0.55*(0.5+wind);
        P(x+sx-w/2,y-i*3-3,w,4,96+i*4);if(i%3===1)P(x+sx-w/2,y-i*3-2,1,1,200)}break}
    case 'face':{g.globalAlpha=0.35+0.15*Math.sin(t*0.7+seed);g.fillStyle=gr(200);g.beginPath();g.ellipse(cx,cy-2,6,4,0,0,7);g.fill();P(cx-3,cy-3,2,1,20);P(cx+1,cy-3,2,1,20);P(cx-1,cy,3,1,40);g.globalAlpha=1;break}
    case 'organ':{for(let i=0;i<9;i++){const h=20+Math.abs(4-i)*-3+16;P(cx-13+i*3,cy-h,2,h,150+(i%2)*30);P(cx-13+i*3,cy-h,2,1,230)}P(cx-14,cy-4,28,4,90);break}
  }
};
ART.propH={tree:42,deadtree:38,lamp:30,grave:14,pillar:48,bones:4,crate:12,barrel:13,table:12,stool:6,stall:24,boat:30,fence:11,candles:8,anchor:23,banner:34,kelp:22,reeds:16,books:16,bed:9,urn:13,rubble:6,obelisk:40,
  net:24,laundry:28,cage:40,bell:31,sign:24,skull:12,spike:20,boulder:15,mast:52,wreck:20,coral:14,well:24,tentacle:44,statue:36,mirror:34,organ:36,face:2};
ART.propPass={bones:1,rubble:1,candles:1,reeds:1,kelp:1,skull:0};

// entity "thing" sprites drawn live
ART.thing=function(g,type,cx,cy,t,seed){
  const P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(Math.round(x),Math.round(y),w,h)};
  switch(type){
    case 'grave_new':P(cx-6,cy-16,12,16,190);P(cx-5,cy-17,10,1,190);P(cx+3,cy-16,3,16,140);for(let i=0;i<4;i++)P(cx-4,cy-13+i*3,7,1,90);P(cx-7,cy-1,14,2,70);P(cx-2,cy+1,3,2,220);P(cx-1,cy,1,1,120);break;
    case 'stair':P(cx-12,cy-4,24,8,20);for(let i=0;i<4;i++)P(cx-10+i*2,cy-3+i*2,18-i*4,1,80-i*15);P(cx-12,cy-14,2,12,70);P(cx+10,cy-14,2,12,60);P(cx-12,cy-15,24,2,90);break;
    case 'gate':P(cx-12,cy-26,2,26,70);P(cx+10,cy-26,2,26,60);P(cx-12,cy-28,24,3,90);for(let i=0;i<6;i++)P(cx-9+i*4,cy-25,1,24,110);P(cx-10,cy-14,20,1,100);break;
    case 'shrine':{const f=0.8+0.2*Math.sin(t*7+seed);P(cx-4,cy-6,8,6,110);P(cx-3,cy-16,6,10,70);P(cx-2,cy-14,4,6,200*f+50);P(cx-4,cy-17,8,1,120);break}
    case 'hlamp':{const f=0.8+0.2*Math.sin(t*11);P(cx-1,cy-26,2,26,44);P(cx-3,cy-1,6,2,30);P(cx-4,cy-34,9,9,70);P(cx-3,cy-33,7,7,170*f+60);ART.moth(g,cx,cy-30+Math.sin(t*3)*2,t,40);break}
    case 'lectern':P(cx-2,cy-12,4,12,80);P(cx-6,cy-16,12,4,110);P(cx-5,cy-17,10,2,220);P(cx,cy-17,1,2,90);P(cx-4,cy-1,8,2,60);break;
    case 'door':P(cx-6,cy-26,12,26,46);P(cx-5,cy-25,10,24,64);P(cx+2,cy-13,2,2,210);P(cx-3,cy-22,6,3,120);P(cx-7,cy-27,14,2,90);break;
    case 'cabinet':P(cx-7,cy-22,14,22,60);P(cx-6,cy-21,6,20,80);P(cx+1,cy-21,5,20,70);for(let i=0;i<4;i++)P(cx-5,cy-19+i*5,10,1,40);P(cx-1,cy-12,2,2,200);break;
    case 'chest':P(cx-6,cy-7,12,7,96);P(cx,cy-7,6,7,66);P(cx-6,cy-9,12,2,130);P(cx-1,cy-6,2,3,210);break;
    case 'sack':P(cx-5,cy-8,10,8,140);P(cx-3,cy-10,6,2,120);P(cx-1,cy-11,2,1,80);break;
    case 'nest':for(let i=0;i<10;i++){P(cx-10+hash(i,1,seed)*20,cy-6+hash(i,2,seed)*6,4,2,30+hash(i,3,seed)*60)}P(cx-3,cy-9,6,4,180);P(cx-1,cy-8,2,2,240);break;
    case 'book':P(cx-3,cy-10,6,10,70);P(cx-7,cy-14,14,5,190);P(cx,cy-14,1,5,80);P(cx-6,cy-13,5,1,100);P(cx+2,cy-12,4,1,100);break;
    case 'note':P(cx-3,cy-3,6,4,220);P(cx-2,cy-2,4,1,80);break;
    case 'fwell':{g.fillStyle=gr(200);g.beginPath();g.ellipse(cx,cy-2,12,6,0,0,7);g.fill();g.fillStyle=gr(4);g.beginPath();g.ellipse(cx,cy-3,9,4,0,0,7);g.fill();
      P(cx-3+Math.sin(t)*3,cy-4,2,1,60);break}
    case 'rib':{for(let y=0;y<46;y++){const x=Math.sin(y/46*Math.PI)*8;P(cx-4+x,cy-y,7,1,230-y)}P(cx-10,cy-3,22,4,120);P(cx-2,cy-8,4,4,30);break}
    case 'pool':{g.fillStyle=gr(30);g.beginPath();g.ellipse(cx,cy-2,14,7,0,0,7);g.fill();for(let i=0;i<3;i++){const r=((t*6+i*5)%15);g.strokeStyle=`rgba(200,200,200,${1-r/15})`;g.beginPath();g.ellipse(cx,cy-2,r,r/2,0,0,7);g.stroke()}break}
    case 'rift':{for(let i=0;i<14;i++){const a=hash(i,Math.floor(t*6),seed)*Math.PI*2,r=hash(i,2,seed)*12;P(cx+Math.cos(a)*r,cy-16+Math.sin(a)*r*1.4,2,2,hash(i,Math.floor(t*8),1)>0.5?255:10)}
      g.strokeStyle=gr(250);g.lineWidth=1;g.beginPath();g.moveTo(cx,cy-34);for(let i=0;i<8;i++)g.lineTo(cx+(hash(i,Math.floor(t*5),seed)-0.5)*8,cy-34+i*4.5);g.stroke();break}
    case 'shaft':{g.fillStyle=gr(6);g.beginPath();g.ellipse(cx,cy-2,12,6,0,0,7);g.fill();P(cx-12,cy-3,2,3,90);P(cx+10,cy-3,2,3,80);P(cx-10,cy-28,1,26,70);P(cx+9,cy-28,1,26,60);P(cx-11,cy-29,22,2,90);P(cx,cy-27,1,20+Math.sin(t)*2,140);break}
    case 'way':{const b=1+0.08*Math.sin(t*1.6);g.strokeStyle=gr(230);g.lineWidth=2;g.beginPath();g.ellipse(cx,cy-20,9*b,17*b,0,0,7);g.stroke();g.fillStyle=gr(20);g.beginPath();g.ellipse(cx,cy-20,7*b,15*b,0,0,7);g.fill();
      for(let i=0;i<4;i++)P(cx-2+Math.sin(t*2+i)*4,cy-30+i*6,1,1,240);break}
    case 'mirror':ART.prop(g,'mirror',cx,cy,t,0,seed,true);break;
    case 'archivist':{for(let i=0;i<26;i++){const a=hash(i,1,5),b=hash(i,2,5);P(cx-12+a*22,cy-4-b*20+(b*20>14?Math.sin(t*2+i)*0.6:0),5,3,150+hash(i,3,5)*90)}
      P(cx-2,cy-15,5,3,250);P(cx-1,cy-15,2,2,10);for(let i=0;i<5;i++)P(cx-13+i*6,cy-3-Math.abs(Math.sin(t*1.5+i))*3,1,4,200);break}
    case 'heart':{/* the pool under the Heart: it drips in time with the beat, and every drop rings outward */
      const ph=(t*7/8)%1,ring=(q,rx,ry,v)=>{const n=Math.max(12,Math.round(rx*3));for(let k=0;k<n;k++){if((k+(seed|0))%3===0)continue;const a=k/n*Math.PI*2;P(cx+Math.round(Math.cos(a)*rx),cy-3+Math.round(Math.sin(a)*ry),1,1,v)}};
      g.fillStyle=gr(8);g.beginPath();g.ellipse(cx,cy-3,15,6.5,0,0,7);g.fill();g.fillStyle=gr(22);g.beginPath();g.ellipse(cx,cy-3,12,5,0,0,7);g.fill();
      for(let k=0;k<14;k++){const a=k/14*Math.PI*2;P(cx+Math.round(Math.cos(a)*15),cy-3+Math.round(Math.sin(a)*6.5),1,1,k%2?56:40)}/* a crust of dried salt and gore at the rim */
      P(cx-5,cy-5,4,1,60);P(cx+2,cy-6,3,1,48);/* a sheen where the light catches it */
      for(let r=0;r<2;r++){const q=(ph+r*0.5)%1;if(q>0.15){const e=(q-0.15)/0.85;ring(q,2+e*11,1+e*4.6,Math.round(150-e*110))}}
      if(ph<0.15){const y=cy-3-Math.round((0.15-ph)/0.15*40);P(cx,y,1,2,200);P(cx,y-2,1,1,120)}else if(ph<0.22)P(cx-1,cy-4,3,1,210);
      break}
    case 'tower':{P(cx-8,cy-46,16,46,120);P(cx,cy-46,8,46,90);P(cx-9,cy-48,18,3,150);P(cx-3,cy-14,6,14,20);for(let i=0;i<3;i++)P(cx-2,cy-40+i*9,3,4,30);break}
    case 'ghostship':{const b=Math.sin(t*0.8)*1;g.globalAlpha=0.7;ART.prop(g,'wreck',cx,cy+b,t,0.4,seed);ART.prop(g,'mast',cx+2,cy-8+b,t,0.4,seed);g.globalAlpha=1;break}
    case 'statue_glass':{P(cx-6,cy-4,12,4,110);for(let y=0;y<34;y++){const w=y>28?3:4;P(cx-w,cy-4-y,w*2,1,200+((y*3)%5)*8)}P(cx-3,cy-42,6,7,230);P(cx-1,cy-40,1,1,255);P(cx+1,cy-40,1,1,255);P(cx-6,cy-12,1,4,180);P(cx+5,cy-12,1,4,180);break}
  }
};

// ---------- portraits ----------
ART.portrait=function(cv,sp){
  const W=56,H=64;cv.width=W;cv.height=H;const g=cv.getContext('2d');g.clearRect(0,0,W,H);
  const r=rnd(sp.seed||1),P=(x,y,w,h,v)=>{g.fillStyle=gr(v);g.fillRect(x|0,y|0,w,h)};
  const bg=g.createRadialGradient(20,18,4,28,32,46);bg.addColorStop(0,gr(sp.bg??64));bg.addColorStop(1,gr(6));g.fillStyle=bg;g.fillRect(0,0,W,H);
  if(sp.icon){drawIcon(g,sp.icon,W,H);finishP(cv,g,W,H);return}
  const skin=sp.skin??170,cx=28+((r()*3)|0)-1,cy=30,wide=sp.wide||0,rx=9.5+r()*2.5+wide,ry=12.5+r()*2;
  if(sp.cloak){g.fillStyle=gr(sp.cloakc??30);g.beginPath();g.moveTo(0,H);g.quadraticCurveTo(4,40,cx-10,42);g.lineTo(cx+10,42);g.quadraticCurveTo(52,40,56,H);g.fill()}
  const coat=sp.coat??70;g.fillStyle=gr(coat);g.beginPath();g.moveTo(4,H);g.quadraticCurveTo(8,46,cx-6,47);g.lineTo(cx+6,47);g.quadraticCurveTo(48,46,52,H);g.fill();
  g.fillStyle=gr(coat-28);g.fillRect(cx+4,48,24,16);
  if(sp.coat2!=null){P(cx-3,48,6,16,sp.coat2);if(sp.buttons)for(let i=0;i<3;i++)P(cx,51+i*4,2,2,220)}
  if(sp.collar)P(cx-8,46,16,3,sp.collar);
  if(sp.armor){for(let i=0;i<4;i++)P(6,50+i*4,44,1,coat+40)}
  if(sp.race==='hollowkin'){for(let i=0;i<4;i++)P(cx-8,50+i*3,16,1,210);P(cx-2,52,4,3,250);P(cx-4,52,2,2,200);P(cx+2,52,2,2,200)}
  if(sp.amulet){P(cx-1,52,3,4,240);P(cx-6,47,1,5,150);P(cx+5,47,1,5,150)}
  if(sp.scarf){g.fillStyle=gr(sp.scarfc??200);g.beginPath();g.ellipse(cx,46,12,4,0,0,7);g.fill();P(cx+4,46,5,12,sp.scarfc??200)}
  P(cx-4,cy+10,8,9,skin-40);
  // long hair behind head
  const hc=sp.hairc??40;
  if(!sp.hood&&(sp.hair==='long'||sp.hair==='braided')){P(cx-rx-2,cy-ry+4,(rx+2)*2,sp.hair==='long'?28:6,hc*0.8)}
  const L=[-0.55,-0.5,0.67];
  for(let y=cy-ry;y<cy+ry;y++)for(let x=cx-rx;x<cx+rx;x++){const nx=(x-cx)/rx,ny=(y-cy)/ry,dd=nx*nx+ny*ny*(ny>0?1.15:1);if(dd>1)continue;
    const nz=Math.sqrt(Math.max(0,1-dd)),sh=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);let v=skin*(0.3+0.85*sh);
    if(sp.race==='glasswight'&&(Math.abs((x*0.7+y)%9)<0.8||Math.abs((x*1.3-y)%11)<0.8))v+=50;
    if(sp.race==='saltborn'&&hash(x,y,3)>0.94)v-=40;
    if(sp.eyes==='skull'&&ny>0.3&&Math.abs(nx)>0.55)v*=0.6;
    if(sp.ghost)v=v*0.7+70;P(x,y,1,1,v)}
  const ey=cy-2+((r()*2)|0),es=4+r()*1.2;
  const eye=(x)=>{switch(sp.eyes){
    case 'none':P(x-2,ey-1,4,3,skin*0.5);P(x-2,ey,4,1,skin*0.3);break;
    case 'hollow':case 'skull':P(x-2,ey-1,4,4,6);break;
    case 'glow':P(x-2,ey-1,4,3,30);P(x-1,ey,2,1,255);break;
    case 'ink':P(x-2,ey-1,4,3,6);P(x,ey-1,1,1,140);break;
    case 'slit':P(x-3,ey,6,1,4);break;
    default:{const c=sp.race==='cinderling'?255:20,X=sp.expr,inn=x<cx?1:-1,bc=(sp.hairc??40);
      if(X==='happy'){P(x-2,ey,4,1,skin*0.4);P(x-1,ey-1,2,1,skin*0.35)}
      else if(X==='afraid'){P(x-2,ey-1,4,3,235);P(x-1,ey,2,1,c)}
      else{P(x-2,ey,4,1,skin*0.45);P(x-1,ey,2,1,c);P(x,ey,1,1,sp.race==='cinderling'?255:230)}
      // brows carry most of the feeling
      if(X==='angry'){for(let i=0;i<5;i++){const xx=x-2+i,dn=(inn>0?i:4-i)>2?1:0;P(xx,ey-3+dn+((inn>0?i:4-i)>3?1:0),1,1,bc)}}
      else if(X==='afraid'||X==='sad'){for(let i=0;i<5;i++){const xx=x-2+i,up=(inn>0?i:4-i)>2?1:0;P(xx,ey-3-up-(X==='afraid'?1:0),1,1,bc)}}
      else P(x-2,ey-3,5,1,bc)}}};
  eye(cx-es);eye(cx+es);
  if(sp.mouth!=='smile'&&sp.eyes!=='skull'){P(cx+1,ey+2,1,6,skin*0.55);P(cx-1,ey+7,3,1,skin*0.5)}
  if(sp.eyes==='skull'){P(cx-1,ey+5,3,3,10)}
  const my=cy+8;
  switch(sp.mouth){
    case 'sewn':P(cx-4,my,8,1,50);for(let i=0;i<4;i++)P(cx-3+i*2,my-1,1,3,20);break;
    case 'smile':{// a grin too wide for the face: crescent of small pointed teeth, curling up into the cheeks
      const hw=Math.round(rx)-1;for(let x=-hw;x<=hw;x++){const u=x/hw,top=Math.round(my-3-3*u*u),bot=Math.round(my+3-5*u*u);if(bot<=top)continue;
        P(cx+x,top-1,1,1,skin*0.35);P(cx+x,top,1,bot-top,16);P(cx+x,bot,1,1,skin*0.4);
        const tooth=((x+hw)%3)!==2;if(tooth){P(cx+x,top,1,Math.min(2,bot-top),236);if(bot-top>3)P(cx+x,bot-1,1,1,200)}
        if(((x+hw)%3)===1&&bot-top>2)P(cx+x,top+2,1,1,190)}
      P(cx-hw-1,my-7,1,2,skin*0.4);P(cx+hw+1,my-7,1,2,skin*0.4);P(cx-hw-2,my-8,1,1,skin*0.5);P(cx+hw+2,my-8,1,1,skin*0.5);break}
    case 'teeth':for(let i=0;i<5;i++)P(cx-5+i*2,my-1,1,3,200);P(cx-6,my,12,1,30);break;
    case 'none':break;
    default:{const X=sp.expr;
      if(X==='happy'){P(cx-3,my,7,1,skin*0.4);P(cx-4,my-1,1,1,skin*0.4);P(cx+4,my-1,1,1,skin*0.4);P(cx-2,my+2,5,1,skin*0.8)}
      else if(X==='angry'){P(cx-3,my,7,1,skin*0.3);P(cx-4,my+1,1,1,skin*0.35);P(cx+4,my+1,1,1,skin*0.35);P(cx-3,ey+5,1,2,skin*0.6);P(cx+3,ey+5,1,2,skin*0.6)}
      else if(X==='afraid'){P(cx-2,my-1,4,3,skin*0.25);P(cx-1,my,2,1,10)}
      else if(X==='sad'){P(cx-2,my,5,1,skin*0.4);P(cx-3,my+1,1,1,skin*0.4);P(cx+3,my+1,1,1,skin*0.4)}
      else{P(cx-3,my,7,1,skin*0.4);P(cx-2,my+2,5,1,skin*0.75)}}
  }
  if(sp.scar)P(cx-es-3,ey-5,1,11,skin*1.25);
  if(sp.tattoo){for(let i=0;i<5;i++)P(cx+es+2,ey-4+i*3,2,1,30);P(cx-es-4,ey+4,2,2,30)}
  if(sp.freckles)for(let i=0;i<8;i++)P(cx-8+r()*16,ey+2+r()*4,1,1,skin*0.6);
  // beard
  if(sp.beard){const bv=sp.beard===1?skin*0.55:hc;if(sp.beard===1){for(let i=0;i<40;i++)P(cx-rx+2+r()*(rx*2-4),cy+4+r()*8,1,1,bv)}
    else{g.fillStyle=gr(bv);g.beginPath();g.ellipse(cx,cy+8,rx-1,sp.beard===3?14:8,0,0,Math.PI);g.fill();P(cx-3,my-1,7,2,bv*0.8);if(sp.beard===3)P(cx-4,cy+14,8,10,bv)}}
  if(sp.hood){g.fillStyle=gr(sp.hoodc??coat);g.beginPath();g.moveTo(cx-rx-6,cy+18);g.quadraticCurveTo(cx-rx-6,cy-ry-8,cx,cy-ry-8);g.quadraticCurveTo(cx+rx+6,cy-ry-8,cx+rx+6,cy+18);
    g.lineTo(cx+rx,cy+16);g.quadraticCurveTo(cx+rx+1,cy-ry+2,cx,cy-ry+1);g.quadraticCurveTo(cx-rx-1,cy-ry+2,cx-rx,cy+16);g.closePath();g.fill()}
  else if(sp.helm){P(cx-rx-1,cy-ry-3,rx*2+2,ry+4,sp.helmc??110);P(cx-rx-1,cy-ry-3,rx*2+2,2,(sp.helmc??110)+50);P(cx-rx,ey-1,rx*2,3,4);P(cx-1,ey+2,3,9,(sp.helmc??110)-30);
    if(sp.helm==='plume')for(let i=0;i<10;i++)P(cx-2-i,cy-ry-5-i*0.6,3,2,220)}
  else switch(sp.hair){
    case 'short':case 'cropped':g.fillStyle=gr(hc);g.beginPath();g.ellipse(cx,cy-ry+4,rx+1,sp.hair==='cropped'?5:7,0,Math.PI,0);g.fill();P(cx-rx-1,cy-ry+4,3,8,hc);break;
    case 'long':g.fillStyle=gr(hc);g.beginPath();g.ellipse(cx,cy-ry+4,rx+2,8,0,Math.PI,0);g.fill();P(cx-rx-2,cy-ry+4,4,26,hc);P(cx+rx-2,cy-ry+4,4,22,hc*0.7);break;
    case 'bun':case 'bound':g.fillStyle=gr(hc);g.beginPath();g.ellipse(cx,cy-ry+4,rx+1,7,0,Math.PI,0);g.fill();g.beginPath();g.arc(cx,cy-ry-3,5,0,7);g.fill();break;
    case 'wild':for(let i=0;i<34;i++){const a=Math.PI+r()*Math.PI,d=rx+r()*5;P(cx+Math.cos(a)*d,cy-ry+5+Math.sin(a)*d*0.8,2,3,hc+r()*30)}break;
    case 'braided':g.fillStyle=gr(hc);g.beginPath();g.ellipse(cx,cy-ry+4,rx+1,7,0,Math.PI,0);g.fill();for(let i=0;i<8;i++)P(cx+rx-1+(i%2),cy-ry+8+i*3,4,3,i%2?hc:hc+30);break;
    case 'shaved':P(cx-3,cy-ry-3,6,10,hc);P(cx-rx+1,cy-ry+4,2,6,skin*0.7);break;
    case 'bald':P(cx-4,cy-ry+3,4,2,Math.min(255,skin*1.3));break;
  }
  switch(sp.hat){
    case 'tricorne':P(cx-rx-6,cy-ry+1,rx*2+12,4,28);g.fillStyle=gr(34);g.beginPath();g.moveTo(cx-rx,cy-ry+1);g.lineTo(cx,cy-ry-9);g.lineTo(cx+rx,cy-ry+1);g.fill();break;
    case 'wide':P(cx-rx-9,cy-ry+1,rx*2+18,3,24);P(cx-rx+1,cy-ry-7,rx*2-2,8,32);break;
    case 'top':P(cx-rx-4,cy-ry+1,rx*2+8,3,20);P(cx-rx+1,cy-ry-14,rx*2-2,15,26);P(cx-rx+1,cy-ry-3,rx*2-2,2,150);break;
    case 'cap':P(cx-rx,cy-ry-1,rx*2,6,60);P(cx,cy-ry+3,rx+4,2,50);break;
    case 'bandana':P(cx-rx-1,cy-ry,rx*2+2,6,sp.hatc??170);P(cx-rx-5,cy-ry+3,5,3,sp.hatc??170);P(cx-rx-7,cy-ry+5,3,6,(sp.hatc??170)-20);break;
    case 'veil':g.fillStyle='rgba(220,220,220,0.55)';g.fillRect(cx-rx-3,cy-ry-3,rx*2+6,ry*2+6);P(cx-rx-3,cy-ry-4,rx*2+6,3,220);break;
    case 'cowl':P(cx-rx-3,cy-ry-3,rx*2+6,7,sp.hatc??60);P(cx-rx-3,cy-ry,3,18,sp.hatc??60);P(cx+rx,cy-ry,3,18,(sp.hatc??60)-20);break;
    case 'candles':for(let i=0;i<7;i++){const x=cx-12+i*4;P(x,cy-ry-7,2,8,230);P(x,cy-ry-11-((i%2)*2),2,3,255)}P(cx-13,cy-ry,27,2,200);break;
    case 'mitre':g.fillStyle=gr(190);g.beginPath();g.moveTo(cx-rx,cy-ry+2);g.lineTo(cx,cy-ry-16);g.lineTo(cx+rx,cy-ry+2);g.fill();P(cx-1,cy-ry-12,2,12,60);break;
    case 'crown':for(let i=0;i<7;i++)P(cx-10+i*3,cy-ry-4-(i%2)*4,2,6,235);P(cx-11,cy-ry,22,2,220);break;
  }
  if(sp.acc==='specs'){g.strokeStyle=gr(220);g.lineWidth=1;g.beginPath();g.arc(cx-es,ey,3.5,0,7);g.stroke();g.beginPath();g.arc(cx+es,ey,3.5,0,7);g.stroke();P(cx-1,ey-1,2,1,200)}
  if(sp.acc==='patch'){P(cx+es-3,ey-3,7,6,10);g.strokeStyle=gr(10);g.beginPath();g.moveTo(cx-rx,ey-8);g.lineTo(cx+rx,ey+2);g.stroke()}
  if(sp.acc==='mask'){g.fillStyle=gr(205);g.beginPath();g.moveTo(cx-rx+1,ey-5);g.lineTo(cx+rx-1,ey-5);g.lineTo(cx+3,cy+16);g.lineTo(cx-3,cy+16);g.closePath();g.fill();P(cx-es-2,ey-1,4,3,10);P(cx+es-2,ey-1,4,3,10);P(cx-1,ey+4,2,12,160)}
  for(const xx of [].concat(sp.extra||[]))switch(xx){
    case 'jar':P(36,44,12,16,180);P(37,45,10,14,90);P(36,43,12,2,220);ART.moth(g,42,51,sp.t||0.3,230);break;
    case 'moth':for(let i=0;i<3;i++)ART.moth(g,10+i*16,10+((i*7)%9),i,220);break;
    case 'scribble':g.strokeStyle=gr(20);g.lineWidth=1;for(let i=0;i<10;i++){g.beginPath();g.moveTo(cx-rx+r()*rx*2,cy-ry+r()*ry*2);g.lineTo(cx-rx+r()*rx*2,cy-ry+r()*ry*2);g.stroke()}break;
    case 'inktears':P(cx-es-1,ey+2,1,8,40);P(cx+es,ey+2,1,11,40);break;
    case 'crabs':P(cx-es-1,ey-1,3,2,150);P(cx+es-1,ey,3,2,150);break;
    case 'glow':{const gg=g.createRadialGradient(cx,cy,2,cx,cy,30);gg.addColorStop(0,'rgba(255,255,255,0.5)');gg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gg;g.fillRect(0,0,W,H);break}
    case 'pipe':P(cx+3,cy+9,14,2,60);P(cx+15,cy+5,4,5,70);P(cx+16,cy+1,2,4,160);break;
    case 'drip':for(let i=0;i<6;i++)P(cx-rx+2+i*4,cy-ry+6+r()*14,1,3+r()*6,200);break;
    case 'cracks':g.strokeStyle=gr(250);g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.moveTo(cx-rx+r()*rx*2,cy-ry+r()*6);g.lineTo(cx-rx+r()*rx*2,cy+r()*ry);g.stroke()}break;
    case 'embers':for(let i=0;i<9;i++)P(r()*W,r()*30,1,1,255);break;
    case 'ledger':P(4,50,16,14,40);P(6,52,12,10,200);for(let i=0;i<4;i++)P(7,53+i*2,10,1,90);break;
    case 'bell':P(40,46,10,10,170);P(43,56,4,2,240);break;
    // signature objects, the same ones the characters carry on the map
    case 'bottle':P(41,44,6,16,60);P(42,45,4,14,110);P(43,40,2,5,70);P(43,39,2,1,200);P(42,49,1,6,200);break;
    case 'saltfish':g.fillStyle=gr(230);g.beginPath();g.ellipse(41,53,8,4,0,0,7);g.fill();g.beginPath();g.moveTo(48,53);g.lineTo(53,49);g.lineTo(53,57);g.fill();P(37,52,1,1,30);
      for(let i=0;i<4;i++)P(39+i*2,55,1,1,170);P(33,57,9,2,90);P(42,57,2,1,200);break;
    case 'net':g.strokeStyle=gr(170);g.lineWidth=1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(36+i*4,44);g.lineTo(32+i*4,64);g.stroke();g.beginPath();g.moveTo(34,46+i*4);g.lineTo(54,48+i*4);g.stroke()}break;
    case 'needles':P(38,44,1,16,220);P(44,43,1,17,220);P(37,43,3,2,180);P(43,42,3,2,180);for(let i=0;i<5;i++)P(36+i*2,56+(i%2),3,3,130);break;
    case 'apron':P(cx-9,50,18,14,sp.apronc??200);P(cx-9,50,18,1,(sp.apronc??200)+30);P(cx-10,48,1,4,(sp.apronc??200)-40);P(cx+9,48,1,4,(sp.apronc??200)-40);break;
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
    case 'heart':g.fillStyle=gr(150);g.beginPath();g.ellipse(24,34,14,17,0.35,0,7);g.fill();g.fillStyle=gr(110);g.beginPath();g.ellipse(33,38,9,12,-0.3,0,7);g.fill();P(30,8,6,16,170);P(22,10,5,12,130);P(36,12,4,10,120);for(let i=0;i<5;i++)P(16+i*5,26+i*3,1,6,70);P(18,28,4,3,215);break;
    case 'lamp':P(26,4,4,60,44);P(18,14,20,20,70);P(21,17,14,14,230);ART.moth(g,28,24,0.2,40);break;
    case 'stair':for(let i=0;i<6;i++)P(8+i*3,20+i*6,40-i*6,5,140-i*20);break;
    case 'chest':P(10,26,36,24,100);P(10,20,36,8,140);P(26,30,4,6,220);break;
    case 'shrine':P(20,30,16,24,110);P(22,10,12,22,70);P(24,14,8,12,240);break;
    case 'lectern':P(25,30,6,30,80);P(12,18,32,12,120);P(14,16,28,4,220);break;
    case 'rib':for(let y=0;y<56;y++)P(18+Math.sin(y/56*Math.PI)*14,4+y,10,1,230-y*2);P(24,30,6,8,20);break;
    case 'pool':g.fillStyle=gr(20);g.beginPath();g.ellipse(28,40,24,12,0,0,7);g.fill();for(let i=1;i<4;i++){g.strokeStyle=gr(80+i*40);g.beginPath();g.ellipse(28,40,i*6,i*3,0,0,7);g.stroke()}break;
    case 'rift':g.strokeStyle=gr(255);g.lineWidth=2;g.beginPath();g.moveTo(28,4);for(let i=0;i<10;i++)g.lineTo(20+(i%2)*16,8+i*5.5);g.stroke();for(let i=0;i<30;i++)P(Math.random()*56,Math.random()*64,1,1,255);break;
    case 'shaft':g.fillStyle=gr(6);g.beginPath();g.ellipse(28,44,20,9,0,0,7);g.fill();P(8,8,3,36,80);P(45,8,3,36,70);P(8,6,40,4,100);P(27,10,2,30,160);break;
    case 'ship':P(6,40,44,10,70);P(27,8,2,34,60);g.fillStyle=gr(190);g.beginPath();g.moveTo(29,10);g.lineTo(46,30);g.lineTo(29,36);g.fill();break;
    case 'way':g.strokeStyle=gr(240);g.lineWidth=3;g.beginPath();g.ellipse(28,32,14,26,0,0,7);g.stroke();break;
    case 'tower':P(18,4,20,60,120);P(28,4,10,60,90);P(24,40,8,24,20);break;
    case 'cabinet':P(12,6,32,56,60);P(14,8,13,52,80);P(29,8,13,52,70);P(26,32,4,4,210);break;
    case 'note':P(12,14,32,40,220);for(let i=0;i<7;i++)P(16,20+i*4,22,1,90);break;
    case 'bell':P(18,14,20,24,170);P(14,38,28,4,150);P(26,42,4,6,240);break;
    case 'gate':for(let i=0;i<6;i++)P(8+i*8,6,3,56,110);P(6,4,46,4,90);P(6,32,46,3,100);break;
  }
}
ART.PORT={
  ophel:{seed:3,skin:140,coat:60,hair:'cropped',hairc:30,mouth:'sewn',extra:'jar',eyes:'normal'},
  wick:{seed:5,skin:180,coat:90,hair:'wild',hairc:30,eyes:'ink',extra:'inktears'},
  kesh:{seed:8,skin:160,coat:110,hair:'bun',hairc:70,scarf:1,scarfc:90,wide:2,extra:'apron',apronc:170},
  tobin:{seed:11,skin:210,coat:150,hair:'short',hairc:60,race:'saltborn'},
  teethe:{seed:13,skin:180,coat:150,hat:'top',mouth:'smile',coat2:60,buttons:1},
  corvin:{seed:17,skin:170,coat:50,hair:'short',hairc:30,eyes:'none',mouth:'none',extra:'pipe',collar:200},
  corvin2:{seed:17,skin:170,coat:50,hair:'short',hairc:30,extra:'pipe',collar:200},
  ama:{seed:19,skin:150,coat:110,hood:1,hoodc:90,eyes:'glow',extra:'needles'},
  quillon:{seed:23,skin:140,coat:70,hat:'wide',acc:'specs'},
  hask:{seed:29,skin:130,coat:170,hair:'bound',hairc:20,scar:1,coat2:60,buttons:1},
  jem:{seed:31,skin:140,coat:100,hair:'wild',hairc:170,beard:3,extra:'bottle'},
  cauldwell:{seed:37,skin:220,coat:200,hair:'bald',ghost:1,bg:110,collar:250},
  sergeant:{seed:41,skin:120,coat:110,helm:1,helmc:100,eyes:'slit',mouth:'none',bg:90},
  cartographer:{seed:43,skin:165,coat:60,hair:'bun',hairc:200,acc:'specs',cloak:1},
  choirmaster:{seed:47,skin:120,coat:60,hat:'mitre',eyes:'hollow',extra:'crabs',bg:30},
  child:{seed:53,skin:250,coat:235,hair:'short',hairc:240,eyes:'glow',extra:'glow',bg:120},
  pell:{seed:59,skin:236,coat:220,hat:'candles',eyes:'glow',extra:'glow',bg:100,scarf:1,scarfc:130},
  draft:{seed:61,skin:150,coat:40,hair:'wild',hairc:30,extra:'scribble'},
  thrane:{seed:73,skin:150,coat:40,coat2:200,hair:'cropped',hairc:200,acc:'specs',collar:230,buttons:1,extra:'ledger'},
  vesk:{seed:79,skin:190,coat:200,hat:'cowl',hatc:170,eyes:'hollow',extra:'drip',bg:50},
  undine:{seed:83,skin:200,coat:220,hood:1,hoodc:200,extra:'bell'},
  calla:{seed:89,skin:110,coat:60,hair:'shaved',hairc:10,race:'cinderling',tattoo:1,scarf:1,scarfc:220,extra:'embers'},
  edda:{seed:97,skin:210,coat:230,hair:'long',hairc:220,eyes:'glow',extra:'glow',bg:90},
  lusk:{seed:101,skin:200,coat:150,coat2:220,hair:'cropped',hairc:120,acc:'specs',ghost:1,bg:100},
  ottilie:{seed:103,skin:210,coat:220,hood:1,hoodc:230,race:'glasswight',eyes:'glow',extra:'cracks',bg:110},
  oddny:{seed:107,skin:160,coat:140,hair:'bun',hairc:90,wide:2,freckles:1,extra:['apron','bottle']},
  captain:{seed:109,skin:200,coat:80,coat2:170,hat:'tricorne',beard:2,hairc:200,ghost:1,buttons:1,bg:90,extra:['drip','bell']},
  ferryman:{seed:113,skin:90,coat:24,hood:1,hoodc:20,eyes:'hollow',bg:40},
  nameless:{seed:127,skin:190,coat:150,hair:'wild',hairc:60,eyes:'none',mouth:'none',bg:110},
  benedek:{seed:131,skin:150,coat:110,hair:'wild',hairc:220,beard:2,extra:['apron','saltfish'],apronc:150},
  mira:{seed:137,skin:120,coat:90,hair:'braided',hairc:20,scarf:1,scarfc:180,extra:'net'},
  vane:{seed:139,skin:170,coat:50,hat:'wide',acc:'mask',cloak:1},
  greave:{seed:149,skin:130,coat:120,helm:'plume',helmc:110,eyes:'slit',mouth:'none',armor:1},
  pilgrim:{seed:151,skin:160,coat:170,hood:1,hoodc:150},
  sirnobody:{seed:157,skin:40,coat:110,helm:'plume',helmc:120,eyes:'slit',mouth:'none',armor:1,bg:80},
  abbot:{seed:163,skin:225,coat:60,hat:'mitre',eyes:'skull',mouth:'teeth',bg:40},
  saltmother:{seed:167,skin:225,coat:200,hat:'crown',eyes:'hollow',race:'saltborn',bg:110,wide:3},
  archivist:{seed:67,icon:'book'},hesper:{seed:71,icon:'lamp'},hesperlamp:{seed:71,icon:'lamp'},
  mygrave:{icon:'grave'},well:{icon:'well'},wellmouth:{icon:'well'},register:{icon:'book'},lectern:{icon:'lectern'},cartdoor:{icon:'door'},
  atlasdoor:{icon:'mirror'},towerdoor:{icon:'tower'},heart:{icon:'heart',bg:120},catgate:{icon:'gate'},rib413:{icon:'rib',bg:90},pool:{icon:'pool'},rift:{icon:'rift',bg:30},
  shaft:{icon:'shaft'},wreck:{icon:'ship'},way:{icon:'way',bg:100},luskcab:{icon:'cabinet'},note:{icon:'note'},bell:{icon:'bell'},eastgate:{icon:'gate'}
};
ART.playerPort=function(pc){const a=pc.look,sp=ART.playerSpec(pc);return {seed:a.seed,skin:sp.skin,coat:[50,95,150][a.coat||0],coat2:sp.coat2,
  hair:sp.hair,hairc:sp.hairc,beard:a.beard||0,hood:a.head===1,hat:sp.hat,acc:sp.acc,scarf:sp.scarf,scarfc:200,amulet:sp.amulet,cloak:!!a.cloak,cloakc:sp.cloakc,race:pc.race,
  scar:a.marks===1,tattoo:a.marks===2,freckles:a.marks===3,wide:a.body===2?2:a.body===4?-1:0,armor:pc.cls==='priest'}};

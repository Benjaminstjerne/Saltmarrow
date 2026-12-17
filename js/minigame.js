// ===== MINIGAMES: small games of skill used to settle things without blood =====
// MG.play(kind, opts, cb) — cb(true|false). Kinds: 'stare' (timing), 'echo' (repeat a sequence), 'hilo' (higher or lower).
// Drawn like the rest of the game: low-resolution grey pixels, posterised through the same dither ramp.
const MG={on:false,prev:null};
(function(){
const css=`#mg{position:fixed;inset:0;z-index:30;background:rgba(0,0,0,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:calc(var(--st,0px) + 16px) 14px calc(var(--sb,0px) + 16px);text-align:center}
#mg h2{font:400 24px var(--sc);margin:0;color:var(--ink);letter-spacing:.02em}#mg .mgt{font:italic 17px/1.4 var(--fell);color:#cfccc6;max-width:440px;min-height:2.8em;margin:0}
#mg .mgs{font:10px var(--px);color:var(--dim);letter-spacing:.08em;min-height:1.2em}
#mg .plate{border:1px solid #3a3936;outline:1px solid #111;outline-offset:3px;padding:0;line-height:0;background:#000}
#mg canvas{image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none;display:block}
#mg .mgb{display:flex;gap:10px;justify-content:center}#mg .mgb button{min-width:120px;font:400 17px var(--sc)}
#mg .mgq{font:11px var(--px);background:none;border:0;color:#6d6a65;margin-top:6px;min-height:36px;letter-spacing:.08em}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const snd=(f,d,ty,v,to)=>{try{if(AUD.ctx&&OPT.sound!==false&&!AUD.paused)tone(AUD.ctx.currentTime,f,to||0,d||0.45,ty||'triangle',v||0.16)}catch(e){}};
const note=f=>snd(f,0.55,'triangle',0.15),thud=()=>snd(90,0.35,'sine',0.3,50),scrape=()=>{try{if(AUD.ctx&&OPT.sound!==false)noiseHit(AUD.ctx.currentTime,0.12,'bandpass',1800,0.12)}catch(e){}};
let root=null,raf=0,done=null;
// ---- shared plate: a small canvas drawn at native pixels, scaled up by whole numbers ----
function plate(W,H){const wrap=document.createElement('div');wrap.className='plate';const c=document.createElement('canvas');c.width=W;c.height=H;
  const k=Math.max(2,Math.min(5,Math.floor(Math.min(innerWidth*0.92/W,innerHeight*0.42/H))));c.style.width=W*k+'px';c.style.height=H*k+'px';wrap.appendChild(c);return {wrap,c,g:c.getContext('2d',{willReadFrequently:true}),W,H,k}}
const dith=P=>{const id=P.g.getImageData(0,0,P.W,P.H);ditherData(id.data,P.W,P.H,RAMP);P.g.putImageData(id,0,0)};
const at=(P,e)=>{const r=P.c.getBoundingClientRect();return [(e.clientX-r.left)/r.width*P.W,(e.clientY-r.top)/r.height*P.H]};
function open(title,P,extra){root=document.createElement('div');root.id='mg';root.innerHTML=`<h2>${title}</h2><p class="mgt"></p>`;root.appendChild(P.wrap);
  const s=document.createElement('div');s.className='mgs';root.appendChild(s);if(extra){const x=document.createElement('div');x.innerHTML=extra;root.appendChild(x.firstElementChild)}
  const q=document.createElement('button');q.className='mgq';q.textContent='GIVE UP';q.onclick=()=>finish(false);root.appendChild(q);document.body.appendChild(root);MG.on=true;MG.prev=MODE;MODE='mg';if(PL)PL.path=[]}
function finish(ok){if(!root||root._end)return;root._end=1;const r=root;MG.on=false;
  setTimeout(()=>{cancelAnimationFrame(raf);r.remove();if(root===r)root=null;MODE=MG.prev==='mg'||MG.prev==='dlg'&&!DLGST?'play':(MG.prev||'play');const cb=done;done=null;if(cb)cb(ok)},ok?900:1000)}
const say=(t,s)=>{if(!root)return;if(t!=null)root.querySelector('.mgt').textContent=t;if(s!=null)root.querySelector('.mgs').textContent=s};
const loop=fn=>{let last=performance.now();const f=now=>{if(!root)return;const dt=Math.min(0.05,(now-last)/1000);last=now;fn(dt,now/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
const H_=(x,y,s)=>hash(x|0,y|0,s|0);
const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=H_(xi,yi,s),b=H_(xi+1,yi,s),c=H_(xi,yi+1,s),d=H_(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};

MG.play=(kind,o,cb)=>{if(root)return;o=o||{};done=cb;const D=(S&&DF().dc)||0;

  // ======== STARE: a lidded eye; your gaze is a thin light; tap when it crosses the pupil ========
  if(kind==='stare'){const need=o.need||3,lives=o.lives||3;let hit=0,miss=0,ph=Math.random()*6,pos=0.5,win=0.16,lock=0,blink=0,flinch=0,gz=0.5;
    const P=plate(160,84),W=160,Hh=84,cx0=80,cy0=43,A=72,HU=31,HL=24;
    // the flesh around the eye, its veins: computed once
    const base=new Float32Array(W*Hh);for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const n=vn(x/9,y/5,3)*0.6+vn(x/3.5,y/2.5,7)*0.4,dx=(x-cx0)/A,dy=(y-cy0)/40;base[y*W+x]=26+n*38-Math.min(20,(dx*dx+dy*dy)*14)}
    const veins=new Uint8Array(W*Hh);for(let k=0;k<14;k++){let x=k%2?cx0-A+2:cx0+A-2,y=cy0+(H_(k,1,5)-0.5)*20,ang=k%2?0:Math.PI;ang+=(H_(k,2,5)-0.5)*1.2;const L=18+H_(k,3,5)*30;
      for(let i=0;i<L;i++){ang+=(H_(k,i,9)-0.5)*0.7;x+=Math.cos(ang);y+=Math.sin(ang)*0.6;const xi=Math.round(x),yi=Math.round(y);if(xi>0&&yi>0&&xi<W&&yi<Hh)veins[yi*W+xi]=i<L*0.5?2:1}}
    const newT=()=>{pos=0.2+Math.random()*0.6;win=Math.max(0.07,0.15-hit*0.025-D*0.01)};newT();
    open(o.title||'Hold its gaze',P);say(o.text||'Tap when your gaze sits inside the pupil.',`HELD ${hit}/${need}  ·  BLINKS ${miss}/${lives}`);
    const id=P.g.createImageData(W,Hh),d=id.data;
    loop((dt,t)=>{if(lock<=0)ph+=dt*(1.55+hit*0.38+D*0.12);else lock-=dt;blink=Math.max(0,blink-dt*2.6);flinch=Math.max(0,flinch-dt*2);
      gz=0.5+0.47*Math.sin(ph*2.1+Math.sin(ph*0.83)*0.9);const open_=1-Math.sin(Math.min(1,blink)*Math.PI)*0.98,mx=cx0-A+gz*2*A;
      const ix=cx0-A*0.78+pos*A*1.56,iy=cy0-1+Math.sin(t*0.7)*1.2,IR=17,PR=Math.max(2.5,win*A*0.78*(1-flinch*0.45)),drift=Math.sin(t*1.3)*0.6;
      for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,u=(x-cx0)/A,f=1-u*u;let v=base[y*W+x];
        if(f>0){const yu=cy0-HU*f*open_,yl=cy0+HL*f*open_;
          if(y>yu&&y<yl){ // inside the eye
            v=196-u*u*70-Math.max(0,8-(y-yu))*9-Math.max(0,4-(yl-y))*6;if(veins[y*W+x])v-=veins[y*W+x]===2?70:40;
            const rx=x-ix-drift,ry=(y-iy)*1.08,r=Math.hypot(rx,ry);
            if(r<IR){const a=Math.atan2(ry,rx),stri=0.5+0.5*Math.sin(a*23+Math.sin(a*7)*2);v=58+stri*44*(r/IR)+(r>IR-2?-26:0);if(r<IR*0.55)v-=14;
              if(Math.abs(rx)<PR&&Math.abs(ry)<IR*0.86*Math.sqrt(Math.max(0,1-(rx/PR)**2))+0.5)v=4;if(Math.hypot(rx+PR*0.4+2,ry+6)<2.2)v=250}
            {const ax=Math.abs(x-mx);if(ax<0.8)v=16;else if(ax<2.2)v=Math.min(255,v+70)}}
          else if(y<=yu&&y>yu-6){v=92-(yu-y)*7+vn(x/2,y,2)*14;if(y>yu-1.5)v=18;if(((x*7)%5===0)&&y<yu-1&&y>yu-5&&Math.abs(u)<0.85)v=12}
          else if(y>=yl&&y<yl+5){v=84-(y-yl)*8+vn(x/2,y,4)*12;if(y<yl+1.2)v=40}
          else if(y<yu-6&&y>yu-9)v-=14}
        {const ax=Math.abs(x-mx);if(ax<1.5&&(y<5||y>Hh-6))v=250;else if(ax<0.8&&(y<10||y>Hh-11))v=200}
        d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v));d[i+3]=255}
      P.g.putImageData(id,0,0);dith(P)});
    P.c.onpointerdown=e=>{e.preventDefault();if(lock>0||!root||root._end)return;const off=Math.abs(gz-pos)*1.56;
      if(off<=win*0.78+0.02){hit++;flinch=1;note(330+hit*110);say(o.good||'It flinches. You do not.');newT()}else{miss++;blink=1;thud();say(o.bad||'You blink. It does not.')}lock=0.5;
      say(null,`HELD ${hit}/${need}  ·  BLINKS ${miss}/${lives}`);if(hit>=need){say(o.win||'It looks away first.');finish(true)}else if(miss>=lives){say(o.lose||'You look away.');finish(false)}};return}

  // ======== ECHO: four carved tablets; one lights, then you answer ========
  if(kind==='echo'){const RUNE=[['..#####..','.#.....#.','#..###..#','#.#####.#','#..###..#','.#.....#.','..#####..'],
      ['.##...##.','#..#.#..#','....#....','.........','.##...##.','#..#.#..#','....#....'],['...####..','..##.....','.##......','.##......','.##......','..##.....','...####..'],
      ['....#....','...###...','..#.#.#..','....#....','..#.#.#..','.#..#..#.','....#....']];
    const F=o.freqs||[262,311,392,466],rounds=o.rounds||[3,4,5].map(n=>n+(D>0?1:0)),lives=o.lives||2;let seq=[],r=0,k=0,miss=0,busy=true,lit=[0,0,0,0],dust=[];
    const P=plate(150,66),TW=30,TH=46,gap=6,x0=Math.round((150-4*TW-3*gap)/2),y0=11;
    const wall=new Float32Array(150*66);for(let y=0;y<66;y++)for(let x=0;x<150;x++){const row=Math.floor(y/9),off=row%2?7:0,mort=(y%9===0)||((x+off)%14===0);wall[y*150+x]=(mort?14:30+vn(x/4,y/3,11)*24)+H_(x,y,4)*6}
    open(o.title||'Echo',P);say(o.text||'Listen. Then answer in the same order.',`VERSE 1/${rounds.length}  ·  STUMBLES 0/${lives}`);
    const id=P.g.createImageData(150,66),d=id.data;
    loop((dt,t)=>{for(let i=0;i<4;i++)lit[i]=Math.max(0,lit[i]-dt*2.2);for(const p of dust){p.y+=dt*(14+p.s*10);p.l-=dt}dust=dust.filter(p=>p.l>0);
      for(let y=0;y<66;y++)for(let x=0;x<150;x++){let v=wall[y*150+x];const ti=Math.floor((x-x0)/(TW+gap)),tx=x-x0-ti*(TW+gap),ty=y-y0;
        if(ti>=0&&ti<4&&tx>=0&&tx<TW&&ty>=0&&ty<TH){const L=lit[ti],edge=tx<2||ty<2||tx>TW-3||ty>TH-3;v=edge?(tx<1||ty<1?150:70):96+vn(x/3,y/3,ti+20)*40-ty*0.6;
          const gx=tx-Math.floor((TW-18)/2),gy=ty-Math.floor((TH-14)/2),R_=RUNE[ti];if(gx>=0&&gy>=0&&gx<18&&gy<14&&R_[gy>>1]&&R_[gy>>1][gx>>1]==='#')v=L>0.05?255:22;
          if(L>0.05)v=Math.min(255,v+L*110)}
        else{for(let i=0;i<4;i++)if(lit[i]>0.05){const cxx=x0+i*(TW+gap)+TW/2,cyy=y0+TH/2,dd=Math.hypot((x-cxx)/1.3,y-cyy);if(dd<34)v+=lit[i]*(34-dd)*2.2}}
        const j=(y*150+x)*4;d[j]=d[j+1]=d[j+2]=Math.min(255,v);d[j+3]=255}
      for(const p of dust){const xi=p.x|0,yi=p.y|0;if(xi>=0&&yi>=0&&xi<150&&yi<66){const j=(yi*150+xi)*4;d[j]=d[j+1]=d[j+2]=200}}
      P.g.putImageData(id,0,0);dith(P)});
    const flash=i=>{lit[i]=1;note(F[i]);for(let n=0;n<6;n++)dust.push({x:x0+i*(TW+gap)+3+Math.random()*(TW-6),y:y0+TH-2,s:Math.random(),l:0.7+Math.random()*0.6})};
    const stat=()=>say(null,`VERSE ${Math.min(r+1,rounds.length)}/${rounds.length}  ·  STUMBLES ${miss}/${lives}`);
    const play=()=>{busy=true;k=0;while(seq.length<rounds[r])seq.push(Math.floor(Math.random()*4));let i=0;stat();say(o.listen||'Listen…');
      const step=()=>{if(!root||root._end)return;if(i>=seq.length){busy=false;say(o.answer||'Now you.');return}flash(seq[i]);i++;setTimeout(step,Math.max(380,640-r*70))};setTimeout(step,700)};
    P.c.onpointerdown=e=>{e.preventDefault();if(busy||!root||root._end)return;const [px,py]=at(P,e);const ti=Math.floor((px-x0+gap/2)/(TW+gap));if(ti<0||ti>3||py<y0-4||py>y0+TH+4)return;flash(ti);
      if(ti===seq[k]){k++;if(k>=seq.length){r++;if(r>=rounds.length){busy=true;say(o.win||'The echo is perfect.');finish(true)}else{busy=true;say(o.good||'Yes. Again, longer.');setTimeout(play,800)}}}
      else{miss++;thud();scrape();stat();if(miss>=lives){busy=true;say(o.lose||'The words fall apart in your mouth.');finish(false)}else{busy=true;say(o.bad||'Wrong. Again, from the start.');setTimeout(()=>{if(root)play()},900)}}};
    play();return}

  // ======== HILO: Mr. Teethe's bone cards; teeth for pips ========
  if(kind==='hilo'){const need=o.need||4,lives=o.lives||2;let cur=2+Math.floor(Math.random()*11),prev=null,run=0,miss=0,flip=1,busy=false;
    const NM=['','Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Jack','Queen','King'],IDX=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    const FONT={A:['010','101','111','101','101'],'1':['010','110','010','010','111'],'0':['111','101','101','101','111'],'2':['110','001','010','100','111'],'3':['110','001','010','001','110'],'4':['101','101','111','001','001'],'5':['111','100','110','001','110'],'6':['011','100','111','101','111'],'7':['111','001','010','010','010'],'8':['111','101','111','101','111'],'9':['111','101','111','001','110'],J:['001','001','001','101','010'],Q:['010','101','101','110','011'],K:['101','110','100','110','101']};
    const P=plate(128,84),g=P.g;
    const felt=g.createImageData(128,84);for(let y=0;y<84;y++)for(let x=0;x<128;x++){const j=(y*128+x)*4,v=18+vn(x/6,y/6,31)*16+H_(x,y,8)*6-Math.abs(x-64)*0.12;felt.data[j]=felt.data[j+1]=felt.data[j+2]=v;felt.data[j+3]=255}
    const txt=(s,x,y,sc,v)=>{g.fillStyle=gr(v);let cx_=x;for(const ch of s){const G_=FONT[ch];if(G_)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(G_[j][i]==='1')g.fillRect(cx_+i*sc,y+j*sc,sc,sc);cx_+=4*sc}};
    const tooth=(x,y,dark)=>{g.fillStyle=gr(dark?40:250);g.fillRect(x,y,4,3);g.fillRect(x,y+3,1,2);g.fillRect(x+3,y+3,1,2);g.fillStyle=gr(dark?90:140);g.fillRect(x,y+5,1,1);g.fillRect(x+3,y+5,1,1);g.fillRect(x+1,y+3,2,1)};
    const pipXY=n=>{const L=[];const cols=n<=3?1:n<=8?2:3,rows=Math.ceil(n/cols);for(let i=0;i<n;i++){const c=i%cols,rr=Math.floor(i/cols);L.push([-((cols-1)*7)/2+c*7,-((rows-1)*7.5)/2+rr*7.5])}return L};
    const card=(v,cx_,cy_,sx,face)=>{const w=Math.max(1,Math.round(32*Math.abs(sx))),h=48,x=Math.round(cx_-w/2),y=cy_-h/2;g.fillStyle=gr(8);g.fillRect(x+2,y+2,w,h);
      if(!face){g.fillStyle=gr(208);g.fillRect(x,y,w,h);g.fillStyle=gr(30);g.fillRect(x+2,y+2,w-4,h-4);if(w>10){g.fillStyle=gr(200);for(let i=0;i<6;i++)g.fillRect(x+4+Math.round(i*(w-8)/6),y+h/2-1,Math.max(1,Math.round((w-8)/8)),3);g.fillStyle=gr(90);g.fillRect(x+4,y+h/2-3,w-8,1);g.fillRect(x+4,y+h/2+3,w-8,1)}return}
      g.fillStyle=gr(222);g.fillRect(x,y,w,h);g.fillStyle=gr(150);g.fillRect(x,y,w,1);g.fillRect(x,y,1,h);g.fillStyle=gr(110);g.fillRect(x+w-1,y,1,h);g.fillRect(x,y+h-1,w,1);
      if(w<26)return;g.fillStyle=gr(170);g.fillRect(x+3,y+3,w-6,1);g.fillRect(x+3,y+h-4,w-6,1);
      txt(IDX[v],x+3,y+5,1,20);txt(IDX[v],x+w-3-IDX[v].length*4+1,y+h-10,1,20);
      if(v>10){g.fillStyle=gr(30);const fx_=cx_-6,fy_=cy_-9;g.fillRect(fx_+2,fy_,8,10);g.fillStyle=gr(220);g.fillRect(fx_+3,fy_+3,2,1);g.fillRect(fx_+7,fy_+3,2,1);g.fillStyle=gr(30);g.fillRect(fx_,fy_+11,12,7);g.fillStyle=gr(240);for(let i=0;i<5;i++)g.fillRect(fx_+1+i*2,fy_+12,1,2);
        if(v===13){g.fillStyle=gr(60);for(let i=0;i<4;i++)g.fillRect(fx_+1+i*3,fy_-3+(i%2),2,3)}if(v===12){g.fillStyle=gr(60);g.fillRect(fx_,fy_+1,2,9);g.fillRect(fx_+10,fy_+1,2,9)}}
      else for(const [px,py] of pipXY(v))tooth(Math.round(cx_+px)-2,Math.round(cy_+py)-3,1)};
    const grin=t=>{const W2=34,cx2=64,cy2=7,o2=1+Math.sin(t*1.7)*0.4;for(let x=-W2;x<=W2;x++){const u=x/W2,top=cy2+u*u*-3+3,bot=cy2+(1-u*u)*5*o2+3;g.fillStyle=gr(6);g.fillRect(cx2+x,Math.round(top),1,Math.max(1,Math.round(bot-top)));if(((x+W2)%5)<4&&Math.abs(u)<0.94){g.fillStyle=gr(232);g.fillRect(cx2+x,Math.round(top),1,2);g.fillStyle=gr(205);g.fillRect(cx2+x,Math.round(bot)-2,1,2)}}
      g.fillStyle=gr(70);g.fillRect(cx2-W2-2,cy2+1,3,1);g.fillRect(cx2+W2,cy2+1,3,1)};
    open(o.title||'Higher or lower',P,`<div class="mgb"><button data-h="1">Higher</button><button data-h="0">Lower</button></div>`);
    const stat=()=>say(null,`RUN ${run}/${need}  ·  TEETH LOST ${miss}/${lives}`);stat();say(o.text?`${o.text} The ${NM[cur]}.`:`The ${NM[cur]}. Higher or lower?`);
    loop((dt,t)=>{flip=Math.min(1,flip+dt*3.2);g.putImageData(felt,0,0);grin(t);for(let i=3;i>0;i--)card(0,24-i,52-i,1,false);
      if(prev)card(prev,62,52,1,true);const s=Math.cos(flip*Math.PI);card(cur,100,52,s,flip>=0.5);dith(P)});
    root.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{if(!root||root._end||busy||flip<1)return;let nx;do{nx=1+Math.floor(Math.random()*13)}while(nx===cur);const up=b.dataset.h==='1',ok=up?nx>cur:nx<cur;prev=cur;cur=nx;flip=0;scrape();busy=true;
      setTimeout(()=>{busy=false;if(!root)return;if(ok){run++;note(300+run*90);say(`The ${NM[cur]}. ${o.good||'He clicks his tongue.'}`)}else{miss++;run=0;thud();say(`The ${NM[cur]}. ${o.bad||'Something small and white is pulled from your mouth.'}`)}stat();
        if(run>=need){say(o.win||'He pays. He hates paying.');finish(true)}else if(miss>=lives){say(o.lose||'The house wins. The house always smiles.');finish(false)}},320)});return}
  if(MG.kinds[kind]){MG.kinds[kind](o,D);return}
  cb&&cb(false)};
MG.kinds={};MG._h={plate,open,finish,say,loop,dith,at,note,thud,scrape,vn,H_,snd};
})();

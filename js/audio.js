// ===== AUDIO: generative area music, ambience and sound effects (WebAudio) =====
const OPT={dither:true,zoom:1,bright:1,mini:true,guide:true,miniGuide:true,look:'all',vol:{master:0.7,music:0.35,sfx:0.6,amb:0.5},sound:true};
try{const o=JSON.parse(localStorage.getItem('saltmarrow.opt')||'{}');Object.assign(OPT,o);OPT.vol=Object.assign({master:0.7,music:0.35,sfx:0.6,amb:0.5},o.vol||{})}catch(e){}
const saveOpt=()=>{try{localStorage.setItem('saltmarrow.opt',JSON.stringify(OPT))}catch(e){}};

const AUD={ctx:null,bus:{},theme:null,want:'title',area:'title',step:0,next:0,walk:0,last:{},themeGain:null};
// ---- the music: each area has progressions, motifs and its own instruments; a composer strings sections
// together (statement, answer, development, silence), and bends them to the hour, the weather and danger ----
const THEMES={
  title:{root:50,scale:[0,2,3,5,7,8,10],bpm:50,meter:8,inst:['bell','glass'],bass:'drone',pad:0,
    prog:[[0,5,3,4],[0,3,5,4]],motif:[[[0,2],[2,2],[3,4],[2,2],[0,6]],[[4,3],[3,1],[2,2],[0,8]]]},
  city:{root:45,scale:[0,2,3,5,7,8,10],bpm:62,meter:8,inst:['pluck','reed','whistle'],bass:'walk',pad:0,
    prog:[[0,6,5,4],[0,3,4,0],[5,3,0,4],[0,0,6,4]],motif:[[[0,1],[2,1],[3,2],[4,2],[2,2],[0,4]],[[4,2],[5,1],[4,1],[3,2],[2,2],[1,4]],[[7,2],[6,1],[4,1],[3,4],[4,2],[0,6]]]},
  deep:{root:40,scale:[0,1,3,5,7,8,10],bpm:40,meter:8,inst:['bell','bow'],bass:'drone',pad:0,
    prog:[[0,1,0,6],[0,5,1,0]],motif:[[[0,4],[1,4],[0,8]],[[4,6],[3,2],[1,8]]]},
  hush:{root:52,scale:[0,2,4,6,7,9,11],bpm:50,meter:6,inst:['box','glass'],bass:'waltz',pad:0,
    prog:[[0,3,0,4],[5,3,1,4],[0,5,3,6]],motif:[[[4,2],[3,1],[2,1],[1,2],[0,6]],[[0,2],[4,2],[7,2],[6,4],[4,2]],[[2,1],[3,1],[4,4],[2,2],[0,4]]]},
  shore:{root:50,scale:[0,2,3,5,7,9,10],bpm:56,meter:8,inst:['whistle','pluck','horn'],bass:'swell',pad:0,
    prog:[[0,4,6,0],[0,6,3,4],[3,0,4,0]],motif:[[[0,2],[2,1],[4,1],[5,2],[4,2],[2,4]],[[7,4],[5,2],[4,2],[2,8]],[[4,1],[5,1],[4,2],[2,2],[0,2],[1,4]]]},
  choir:{root:43,scale:[0,2,3,5,7,8,10],bpm:34,meter:8,inst:['glass','bow'],bass:'drone',pad:1,
    prog:[[0,5,3,4],[0,3,6,4]],motif:[[[0,4],[2,4],[4,8]],[[5,4],[4,4],[2,8]]]},
  combat:{root:40,scale:[0,1,3,5,7,8,10],bpm:100,meter:8,inst:['pulse','reed'],bass:'ostinato',pad:0,
    prog:[[0,0,1,0],[0,5,6,1]],motif:[[[0,1],[0,1],[3,1],[0,1],[4,2],[3,2]],[[7,1],[5,1],[4,1],[3,1],[1,4]]]},
  ending:{root:48,scale:[0,2,4,5,7,9,11],bpm:44,meter:8,inst:['bell','whistle'],bass:'drone',pad:1,
    prog:[[0,5,3,4],[0,3,4,0]],motif:[[[0,2],[2,2],[4,4],[5,2],[4,6]],[[4,2],[2,2],[1,2],[0,8]]]}
};
const mtof=m=>440*Math.pow(2,(m-69)/12);

function audioInit(){
  if(AUD.ctx)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;let C;try{C=new AC({latencyHint:'playback'})}catch(e){C=new AC()}AUD.ctx=C;
    const master=C.createGain();master.connect(C.destination);
    const comp=C.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.connect(master);
    const mk=()=>{const g=C.createGain();g.connect(comp);return g};
    AUD.bus={master,music:mk(),sfx:mk(),amb:mk()};
    // cheap reverb for music: three damped feedback delays (a long convolver crackles on phones)
    const rv=C.createGain(),wet=C.createGain();wet.gain.value=0.5;wet.connect(AUD.bus.music);
    for(const [dt,fbv] of [[0.113,0.62],[0.171,0.6],[0.257,0.58]]){const d=C.createDelay(1),lp=C.createBiquadFilter(),fb=C.createGain();
      d.delayTime.value=dt;lp.type='lowpass';lp.frequency.value=1700;fb.gain.value=fbv;rv.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet)}
    AUD.rev=rv;AUD.dry=C.createGain();AUD.dry.gain.value=0.6;AUD.dry.connect(AUD.bus.music);
    AUD.themeGain=C.createGain();AUD.themeGain.connect(AUD.dry);AUD.themeGain.connect(rv);
    // noise buffer
    const nl=C.sampleRate*2,nb=C.createBuffer(1,nl,C.sampleRate),nd=nb.getChannelData(0);let last=0;
    for(let i=0;i<nl;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;nd[i]=last*3.5}AUD.brown=nb;
    const wb=C.createBuffer(1,nl,C.sampleRate),wd=wb.getChannelData(0);for(let i=0;i<nl;i++)wd[i]=Math.random()*2-1;AUD.white=wb;
    // wind
    const loopNoise=(buf,type,freq,q)=>{const s=C.createBufferSource();s.buffer=buf;s.loop=true;const f=C.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=C.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(AUD.bus.amb);s.start();return {g,f}};
    AUD.wind=loopNoise(AUD.brown,'bandpass',400,0.6);
    AUD.surf=loopNoise(AUD.brown,'lowpass',500,0.4);
    AUD.hiss=loopNoise(AUD.white,'highpass',5000,0.5);
    // choir pad (formant)
    const pg=C.createGain();pg.gain.value=0;pg.connect(AUD.bus.amb);AUD.pad={g:pg,o:[]};
    const f1=C.createBiquadFilter();f1.type='bandpass';f1.frequency.value=700;f1.Q.value=6;f1.connect(pg);
    for(const m of [43,50,55,58]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=(Math.random()-0.5)*14;const og=C.createGain();og.gain.value=0.09;o.connect(og);og.connect(f1);o.start();AUD.pad.o.push(o)}
    setVol();applyAmb();
    AUD.next=C.currentTime+0.15;setInterval(schedule,200);
    if(document.hidden)audioPause();else if(C.state!=='running')C.resume().catch(()=>{});
  }catch(e){AUD.ctx=null}
}
function setVol(){if(!AUD.ctx)return;const v=OPT.vol,t=AUD.ctx.currentTime,on=OPT.sound!==false?1:0;
  AUD.bus.master.gain.setTargetAtTime(v.master*on,t,0.1);AUD.bus.music.gain.setTargetAtTime(v.music,t,0.1);AUD.bus.sfx.gain.setTargetAtTime(v.sfx,t,0.1);AUD.bus.amb.gain.setTargetAtTime(v.amb,t,0.1)}
function music(k){AUD.want=k||'city';if(k&&k!=='combat'&&k!=='ending')AUD.area=k;if(!AUD.ctx)return;applyAmb()}
function applyAmb(){const C=AUD.ctx;if(!C)return;const t=C.currentTime,a=AUD.area;
  AUD.surf.g.gain.setTargetAtTime(a==='city'||a==='shore'?(a==='shore'?0.22:0.08):0,t,1.5);
  AUD.hiss.g.gain.setTargetAtTime(a==='hush'?0.015:0,t,1.5);
  AUD.pad.g.gain.setTargetAtTime(a==='choir'?0.06:0,t,2)}
// ---- sequencer ----
function schedule(){const C=AUD.ctx;if(!C||AUD.paused||C.state!=='running')return;
  if(AUD.theme!==AUD.want){// crossfade
    const g=AUD.themeGain;g.gain.cancelScheduledValues(C.currentTime);g.gain.setTargetAtTime(0,C.currentTime,0.5);
    if(!AUD._sw){AUD._sw=setTimeout(()=>{AUD._sw=null;AUD.theme=AUD.want;AUD.step=0;AUD.deg=0;AUD.sec=null;AUD.themeGain.gain.setTargetAtTime(1,AUD.ctx.currentTime,1.2)},1400)}return}
  const th=THEMES[AUD.theme];if(!th)return;const spb=60/(th.bpm*(AUD.theme==='combat'?1:1-0.12*moodNow().night))/2;
  // if the page stalled, skip ahead instead of firing every missed note at once
  if(AUD.next<C.currentTime+0.02)AUD.next=C.currentTime+0.08;
  let n=0;while(AUD.next<C.currentTime+1.2&&n<16){playStep(th,AUD.step,AUD.next,spb);AUD.next+=spb;AUD.step++;n++}
  ambScape();
}
// the world's mood, read each step
function moodNow(){const m={night:0,wet:0,danger:0,boss:0};try{if(typeof WORLD!=='undefined'&&M&&WORLD.sky()){m.night=1-WORLD.time().dl;m.wet=WORLD.wet()}
  if(M&&PL&&!(S&&S.combat))m.danger=M.ents.some(e=>e.kind==='foe'&&!e.dead&&!e.hidden&&e.awake&&cheb(e,PL)<=8)?1:0;if(S&&S.combat)m.boss=S.combat.foes&&S.combat.foes.some?(S.combat.foes.some(f=>f.fd&&f.fd.boss)?1:0):0}catch(e){}return m}
function newSection(th){const prev=AUD.sec&&AUD.sec.kind,mood=moodNow();
  // silence matters: after a long passage the music often rests and leaves the world to be heard
  let kind;const r=Math.random();if(AUD.theme==='combat')kind=r<0.6?'A':'B';else if(prev&&prev!=='rest'&&r<(0.22+mood.night*0.12))kind='rest';else kind=prev==='A'?(r<0.55?'B':'C'):'A';
  const inst=th.inst[Math.floor(Math.random()*th.inst.length)],prog=th.prog[Math.floor(Math.random()*th.prog.length)],mo=Math.floor(Math.random()*th.motif.length);
  AUD.sec={kind,bars:kind==='rest'?2+Math.floor(Math.random()*4):kind==='C'?4:8,bar:0,inst,prog,mo,tr:kind==='C'?[2,-2,4][Math.floor(Math.random()*3)]:0,oct:mood.night>0.6&&Math.random()<0.5?-1:0}}
function playStep(th,s,t,spb){
  const sc=th.scale,meter=th.meter||8,bs=s%meter,bar=Math.floor(s/meter),mood=moodNow();
  if(!AUD.sec||(bs===0&&AUD.sec.bar>=AUD.sec.bars))newSection(th);const sec=AUD.sec;if(bs===meter-1)sec.bar++;
  const chord=sec.prog[sec.bar%sec.prog.length],pitch=(d,o)=>{const oo=Math.floor(d/sc.length),i=((d%sc.length)+sc.length)%sc.length;return th.root+12*(oo+(o||0)+1)+sc[i]};
  const rest=sec.kind==='rest';
  // under it all: the ground
  if(bs===0){const r=pitch(chord,-1);
    if(th.bass==='drone'&&(bar%2===0||rest)){voice(mtof(th.root),t,spb*meter*2,'sine',rest?0.05:0.1,{a:2,f:500});if(!rest)voice(mtof(th.root+7),t+spb*2,spb*meter*1.6,'triangle',0.04,{a:3,f:600})}
    if(th.bass==='walk'&&!rest){voice(mtof(r),t,spb*3,'triangle',0.08,{a:0.01,f:600});voice(mtof(r+7),t+spb*4,spb*3,'triangle',0.05,{a:0.01,f:600})}
    if(th.bass==='swell'){voice(mtof(r),t,spb*meter*1.1,'sine',rest?0.05:0.09,{a:3,f:400})}
    if(th.bass==='waltz'&&!rest){voice(mtof(r),t,spb*1.6,'sine',0.08,{a:0.01,f:500})}
    if((th.pad||mood.wet>0.4)&&!rest){for(const k of [0,2,4])voice(mtof(pitch(chord+k,0)),t,spb*meter,'sine',0.02,{a:1.5,f:900})}}
  if(th.bass==='waltz'&&!rest&&(bs===2||bs===4))for(const k of [2,4])voice(mtof(pitch(chord+k,0)),t,spb*1.2,'sine',0.025,{a:0.01,f:1400});
  if(th.bass==='ostinato'){if(bs%2===0)voice(mtof(th.root+(chord%2)),t,spb*0.9,'square',0.05,{a:0.005,f:300});if(bs===0)drum(t,0.18);if(bs===4)drum(t,0.08,true);if(mood.boss&&bs%2===1)drum(t,0.05,true)}
  // a heartbeat under the music when something is hunting you
  if(mood.danger&&AUD.theme!=='combat'&&bs%4===0){drum(t,0.12);drum(t+spb*0.35,0.07)}
  if(rest)return;
  // the voice: the section's motif, stated, answered, developed; in the night an octave lower and sparser
  const M_=th.motif[sec.mo],plen=M_.reduce((a,n)=>a+n[1],0),pos=s%(meter*2);
  if(sec.kind==='A'||sec.kind==='C'){let acc=0;for(const [d,len] of M_){if(acc===pos%plen&&!(sec.kind==='A'&&sec.bar%4===3)){
      if(Math.random()<0.12+mood.night*0.15)break;const deg=d+chord+sec.tr+(Math.random()<0.1?(Math.random()<0.5?1:-1):0);
      lead(sec.inst,mtof(pitch(deg,sec.oct)),t,spb*len*1.1);break}acc+=len}}
  else if(sec.kind==='B'){// the answer: an arpeggio and long held notes
    if(bs%2===0&&Math.random()<0.7-mood.night*0.3)lead(th.inst[0],mtof(pitch(chord+[0,2,4,7][(bs/2)%4],sec.oct)),t,spb*1.6,0.6);
    if(bs===0&&Math.random()<0.6)lead(th.inst[th.inst.length-1],mtof(pitch(chord+4,sec.oct+1)),t,spb*meter*0.9,0.7)}}
function lead(inst,fr,t,dur,k){k=k||1;
  if(inst==='bell')voice(fr,t,dur*2,'sine',0.065*k,{a:0.005,f:3000,bell:1});
  else if(inst==='pluck')voice(fr,t,Math.min(dur,1.2),'triangle',0.06*k,{a:0.004,f:1800});
  else if(inst==='glass')voice(fr*2,t,dur*1.4,'sine',0.04*k,{a:0.3,f:4000,det:7});
  else if(inst==='pulse')voice(fr,t,dur*0.8,'triangle',0.045*k,{a:0.004,f:1400});
  else if(inst==='whistle')voice(fr*2,t,dur,'sine',0.045*k,{a:0.07,f:3000,vib:5});
  else if(inst==='reed'){voice(fr,t,dur,'square',0.022*k,{a:0.05,f:1100,det:9});voice(fr*1.003,t,dur,'sawtooth',0.016*k,{a:0.05,f:900})}
  else if(inst==='box'){voice(fr*2,t,0.9,'sine',0.05*k,{a:0.002,f:5000,bell:1})}
  else if(inst==='bow')voice(fr,t,dur*1.3,'sawtooth',0.03*k,{a:0.45,f:700,vib:3})
  else if(inst==='horn')voice(fr/2,t,dur*1.2,'triangle',0.07*k,{a:0.25,f:800})}
function voice(fr,t,dur,type,vol,o){const C=AUD.ctx;o=o||{};const osc=C.createOscillator(),g=C.createGain(),f=C.createBiquadFilter();osc.type=type;osc.frequency.value=fr;if(o.det)osc.detune.value=(Math.random()-0.5)*o.det*2;
  f.type='lowpass';f.frequency.value=o.f||2000;osc.connect(f);f.connect(g);g.connect(AUD.themeGain);
  if(o.vib){const l=C.createOscillator(),lg=C.createGain();l.frequency.value=o.vib;lg.gain.value=fr*0.006;l.connect(lg);lg.connect(osc.frequency);l.start(t+Math.min(0.3,dur*0.3));l.stop(t+dur+0.1)}
  const a=o.a||0.01;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);
  if(o.bell){g.gain.exponentialRampToValueAtTime(vol*0.3,t+a+0.15);}g.gain.exponentialRampToValueAtTime(0.0001,t+Math.max(dur,a+0.05));
  osc.start(t);osc.stop(t+dur+0.1);
  if(o.bell){const o2=C.createOscillator(),g2=C.createGain();o2.frequency.value=fr*2.76;o2.connect(g2);g2.connect(AUD.themeGain);g2.gain.setValueAtTime(vol*0.25,t);g2.gain.exponentialRampToValueAtTime(0.0001,t+0.6);o2.start(t);o2.stop(t+0.7)}}
function drum(t,v,hi){const C=AUD.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=AUD.white;f.type=hi?'bandpass':'lowpass';f.frequency.value=hi?2000:160;s.connect(f);f.connect(g);g.connect(AUD.themeGain);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+(hi?0.08:0.25));s.start(t);s.stop(t+0.3)}
function blip(fr,v,d,type,bus){const C=AUD.ctx,t=C.currentTime,o=C.createOscillator(),g=C.createGain();o.type=type||'sine';o.frequency.setValueAtTime(fr,t);o.frequency.exponentialRampToValueAtTime(fr*0.6,t+d);o.connect(g);g.connect(bus||AUD.bus.sfx);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.start(t);o.stop(t+d+0.05)}
// ---- the soundscape: each place has its own small sounds, and they change with the hour and the weather ----
function ambScape(){const C=AUD.ctx;if(!C)return;const t=C.currentTime,a=AUD.area,P=x=>Math.random()<x;
  let night=0,wet=0,gale=0,mist=0,sky=false;try{if(typeof WORLD!=='undefined'&&M&&WORLD.sky()){sky=true;night=1-WORLD.time().dl;const w=WORLD.weather().w;wet=(w.rain||0)+(w.storm||0);gale=(w.gale||0)+(w.storm||0)*0.6;mist=w.mist||0}}catch(e){}
  // rain on everything; the crowd in the city by day
  if(!AUD.rain){AUD.rain=loopAmb(AUD.white,'lowpass',2600,0.4);AUD.rain2=loopAmb(AUD.white,'highpass',6000,0.3);AUD.crowd=loopAmb(AUD.brown,'bandpass',650,2.2)}
  AUD.rain.g.gain.setTargetAtTime(0.05*wet,t,1.5);AUD.rain2.g.gain.setTargetAtTime(0.012*wet,t,1.5);
  AUD.crowd.g.gain.setTargetAtTime(a==='city'?0.035*(1-night)*(1-wet*0.6):0,t,2);if(a==='city')AUD.crowd.f.frequency.setTargetAtTime(560+Math.sin(t*0.37)*120+Math.sin(t*1.3)*60,t,0.4);
  if(AUD.wind)AUD.wind.g.gain.setTargetAtTime(Math.min(0.12,0.02+gale*0.07+(AUD._wv||0)),t,1);
  // the hour bell over the Rib Quarter: one stroke for each hour on the dial
  if(sky&&(a==='city'||a==='shore')){const h=Math.floor(WORLD.time().t*24);if(AUD._hr!=null&&h!==AUD._hr){const n=h%6===0?3:h%2===0?1:0;for(let i=0;i<n;i++)bellToll(t+0.3+i*2.4,a==='shore'?0.025:0.05)}AUD._hr=h}else AUD._hr=null;
  if(a==='city'){if(P(0.012*(1-night)))gull();if(P(0.008))creak(t);if(P(0.006*(1-night)))noiseHit(t,0.05,'bandpass',2400,0.02,AUD.bus.amb,1800);
    if(night>0.6&&P(0.02))godBreath(t);if(night>0.5&&P(0.006))squeakS(t,0.012);if(P(0.003*night))distantSong(t)}
  else if(a==='shore'){if(P(0.022*(1-night)))gull();if(P(0.05))waveCrash(t,0.05+gale*0.05);if(night>0.5&&P(0.008))moan(t)}
  else if(a==='hush'){if(P(0.012))ticks(t);if(P(0.006))musicBox(t);if(P(0.01+mist*0.01))whisper(t);if(P(0.008*(1-night)))caw(t,0.015);if(P(0.01))noiseHit(t,0.25,'highpass',4000,0.008,AUD.bus.amb,7000)}
  else if(a==='deep'){if(P(0.022))caveDrip(t);if(P(0.005))stoneGroan(t);if(P(0.004))boneRattle(t);if(P(0.0035))deepWhisper(t);if(P(0.0012))deepBell(t);if(P(0.003))scrape(t)}
  else if(a==='choir'){if(P(0.08)){tone(t,52,40,0.18,'sine',0.05,AUD.bus.amb);tone(t+0.28,50,38,0.2,'sine',0.035,AUD.bus.amb)}if(P(0.006))moan(t);if(P(0.03))blip(300+Math.random()*500,0.01,0.3,'sine',AUD.bus.amb)}}
function loopAmb(buf,type,freq,q){const C=AUD.ctx,s=C.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=Math.random();const f=C.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=C.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(AUD.bus.amb);s.start(0,Math.random()*1.5);return {g,f}}
function bellToll(t,v){for(const [m,k] of [[1,1],[2.01,0.5],[2.76,0.35],[5.4,0.12]])tone(t,98*m,null,4.5,'sine',v*k,AUD.bus.amb)}
function creak(t){const C=AUD.ctx,o=C.createOscillator(),g=C.createGain(),f=C.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(120+Math.random()*60,t);o.frequency.linearRampToValueAtTime(90+Math.random()*40,t+0.6);f.type='bandpass';f.frequency.value=900;f.Q.value=8;o.connect(f);f.connect(g);g.connect(AUD.bus.amb);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.02,t+0.15);g.gain.linearRampToValueAtTime(0,t+0.6);o.start(t);o.stop(t+0.65)}
function godBreath(t){// under the Rib Quarter at night you can hear it: the god, breathing
  const C=AUD.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=AUD.brown;f.type='lowpass';f.frequency.setValueAtTime(90,t);f.frequency.linearRampToValueAtTime(220,t+2.5);f.frequency.linearRampToValueAtTime(70,t+6);s.connect(f);f.connect(g);g.connect(AUD.bus.amb);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.12,t+2.5);g.gain.linearRampToValueAtTime(0.02,t+3.2);g.gain.linearRampToValueAtTime(0.09,t+4);g.gain.linearRampToValueAtTime(0,t+6.5);s.start(t,Math.random());s.stop(t+6.6)}
function distantSong(t){const r=[57,60,62,64,62,60];for(let i=0;i<r.length;i++){const o=AUD.ctx.createOscillator(),g=AUD.ctx.createGain(),f=AUD.ctx.createBiquadFilter();o.type='sawtooth';o.frequency.value=mtof(r[i]);f.type='bandpass';f.frequency.value=800;f.Q.value=5;o.connect(f);f.connect(g);g.connect(AUD.bus.amb);
  const s=t+i*0.9;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(0.006,s+0.3);g.gain.linearRampToValueAtTime(0,s+1.1);o.start(s);o.stop(s+1.2)}}
function waveCrash(t,v){noiseHit(t,1.6,'lowpass',1400,v,AUD.bus.amb,200);noiseHit(t+0.1,1.1,'highpass',3000,v*0.25,AUD.bus.amb,6000)}
function moan(t){const C=AUD.ctx,o=C.createOscillator(),g=C.createGain(),f=C.createBiquadFilter();o.type='sawtooth';const b=70+Math.random()*30;o.frequency.setValueAtTime(b,t);o.frequency.linearRampToValueAtTime(b*1.5,t+1.8);o.frequency.linearRampToValueAtTime(b*0.8,t+4);f.type='lowpass';f.frequency.value=500;o.connect(f);f.connect(g);g.connect(AUD.bus.amb);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.025,t+1.2);g.gain.linearRampToValueAtTime(0,t+4.2);o.start(t);o.stop(t+4.3)}
function ticks(t){const n=4+Math.floor(Math.random()*8),sp=0.45+Math.random()*0.3;for(let i=0;i<n;i++)noiseHit(t+i*sp,0.02,'bandpass',i%2?3200:2600,0.03,AUD.bus.amb,i%2?3000:2400)}
function musicBox(t){const sc=[0,4,7,11,12,14],r=76;for(let i=0;i<4+Math.floor(Math.random()*4);i++){const f=mtof(r+sc[Math.floor(Math.random()*sc.length)]),s=t+i*0.38*(1+i*0.08);tone(s,f,null,0.8,'sine',0.012,AUD.bus.amb)}}
function whisper(t){const C=AUD.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=AUD.white;f.type='bandpass';f.Q.value=7;f.frequency.setValueAtTime(900+Math.random()*900,t);for(let i=1;i<6;i++)f.frequency.linearRampToValueAtTime(700+Math.random()*1800,t+i*0.18);s.connect(f);f.connect(g);g.connect(AUD.bus.amb);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.03,t+0.1);g.gain.linearRampToValueAtTime(0.012,t+0.5);g.gain.linearRampToValueAtTime(0,t+1.1);s.start(t,Math.random());s.stop(t+1.2)}
function caw(t,v){for(let i=0;i<1+Math.floor(Math.random()*3);i++){const s=t+i*0.42;tone(s,620,480,0.28,'sawtooth',v,AUD.bus.amb);noiseHit(s,0.25,'bandpass',1200,v*0.7,AUD.bus.amb,800)}}
function squeakS(t,v){for(let i=0;i<2;i++)tone(t+i*0.09,3200+Math.random()*900,2800,0.06,'sine',v,AUD.bus.amb)}
/* catacomb ambience: low echoing drips, stone settling, bone rattles, almost-words, a bell far below */
function caveDrip(t){const f0=380+Math.random()*260,v=0.022+Math.random()*0.015,n=3+Math.floor(Math.random()*3),dl=0.17+Math.random()*0.2;
  for(let i=0;i<n;i++){const s=t+i*dl,k=Math.pow(0.42,i);tone(s,f0*0.82,f0*1.35,0.09,'sine',v*k,AUD.bus.amb);noiseHit(s,0.04,'lowpass',700,v*k*0.5,AUD.bus.amb,300)}}
function stoneGroan(t){const C=AUD.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain(),d=2.5+Math.random()*2.5;s.buffer=AUD.brown;s.loop=true;f.type='bandpass';f.Q.value=6;
  const b=55+Math.random()*40;f.frequency.setValueAtTime(b,t);f.frequency.linearRampToValueAtTime(b*1.7,t+d*0.45);f.frequency.linearRampToValueAtTime(b*0.8,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.09,t+d*0.3);g.gain.linearRampToValueAtTime(0,t+d);s.connect(f);f.connect(g);g.connect(AUD.bus.amb);s.start(t,Math.random()*2);s.stop(t+d+0.1);
  if(Math.random()<0.5)noiseHit(t+d*0.8,0.5,'lowpass',260,0.025,AUD.bus.amb,90)}
function boneRattle(t){const n=4+Math.floor(Math.random()*7);let s=t;for(let i=0;i<n;i++){s+=0.03+Math.random()*0.09*(1+i*0.15);const fr=700+Math.random()*900;noiseHit(s,0.025,'bandpass',fr,0.018*(1-i/(n+2)),AUD.bus.amb,fr*0.7)}}
function deepWhisper(t){const C=AUD.ctx,syl=2+Math.floor(Math.random()*4);for(let i=0;i<syl;i++){const s=t+i*(0.22+Math.random()*0.16),src=C.createBufferSource(),f=C.createBiquadFilter(),f2=C.createBiquadFilter(),g=C.createGain(),d=0.16+Math.random()*0.18;
  src.buffer=AUD.white;src.loop=true;f.type='bandpass';f.Q.value=9;const fr=500+Math.random()*700;f.frequency.setValueAtTime(fr,s);f.frequency.linearRampToValueAtTime(fr*(0.7+Math.random()*0.8),s+d);f2.type='lowpass';f2.frequency.value=1500;
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(0.03,s+d*0.3);g.gain.linearRampToValueAtTime(0,s+d);src.connect(f);f.connect(f2);f2.connect(g);g.connect(AUD.bus.amb);src.start(s,Math.random()*1.5);src.stop(s+d+0.05)}}
function deepBell(t){for(const [m,k] of [[1,1],[2.02,0.4],[2.71,0.3],[4.1,0.1]]){tone(t,46*m,null,6,'sine',0.03*k,AUD.bus.amb);tone(t+0.9,46*m,null,5,'sine',0.009*k,AUD.bus.amb)}}
function scrape(t){noiseHit(t,1.4,'bandpass',300,0.03,AUD.bus.amb,700)}
function gull(){const C=AUD.ctx,t=C.currentTime;for(let i=0;i<2;i++){const o=C.createOscillator(),g=C.createGain();o.type='triangle';o.frequency.setValueAtTime(1400,t+i*0.25);o.frequency.exponentialRampToValueAtTime(900,t+i*0.25+0.2);o.connect(g);g.connect(AUD.bus.amb);g.gain.setValueAtTime(0,t+i*0.25);g.gain.linearRampToValueAtTime(0.02,t+i*0.25+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t+i*0.25+0.22);o.start(t+i*0.25);o.stop(t+i*0.25+0.3)}}
function noiseHit(t,dur,type,freq,v,bus,sweep){const C=AUD.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=AUD.white;f.type=type;f.frequency.setValueAtTime(freq,t);if(sweep)f.frequency.exponentialRampToValueAtTime(sweep,t+dur);
  s.connect(f);f.connect(g);g.connect(bus||AUD.bus.sfx);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.start(t,Math.random());s.stop(t+dur+0.05)}
function tone(t,fr,to,dur,type,v,bus){const C=AUD.ctx,o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.setValueAtTime(fr,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);o.connect(g);g.connect(bus||AUD.bus.sfx);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.start(t);o.stop(t+dur+0.05)}
// ---- sound effects ----
function sfx(k,arg){const C=AUD.ctx;if(!C||OPT.sound===false||AUD.paused)return;const t=C.currentTime;
  if(AUD.last[k]&&t-AUD.last[k]<0.04)return;AUD.last[k]=t;
  switch(k){
    case 'click':tone(t,900,700,0.05,'square',0.03);break;
    case 'open':tone(t,220,330,0.25,'sine',0.08);noiseHit(t,0.2,'bandpass',1500,0.03,null,600);break;
    case 'page':noiseHit(t,0.18,'highpass',3000,0.05,null,6000);break;
    case 'hit':noiseHit(t,0.12,'lowpass',900,0.25,null,120);tone(t,120,50,0.15,'sine',0.25);break;
    case 'crit':noiseHit(t,0.2,'lowpass',1400,0.3,null,100);tone(t,180,40,0.3,'sawtooth',0.15);break;
    case 'swing':noiseHit(t,0.14,'bandpass',800,0.12,null,2500);break;
    case 'miss':noiseHit(t,0.16,'highpass',1200,0.06,null,4000);break;
    case 'spell':tone(t,440,1320,0.45,'sine',0.08);tone(t+0.05,660,1760,0.4,'triangle',0.04);break;
    case 'bolt':noiseHit(t,0.3,'bandpass',3000,0.15,null,500);tone(t,1600,200,0.25,'sawtooth',0.06);break;
    case 'holy':for(let i=0;i<3;i++)tone(t+i*0.06,[523,659,784][i],null,0.8,'sine',0.05);break;
    case 'heal':for(let i=0;i<4;i++)tone(t+i*0.07,[392,494,587,784][i],null,0.5,'sine',0.04);break;
    case 'surge':tone(t,90,600,1.1,'sawtooth',0.07);tone(t,93,40,1.1,'sawtooth',0.07);noiseHit(t,1,'bandpass',400,0.08,null,4000);break;
    case 'level':for(let i=0;i<5;i++)tone(t+i*0.11,[262,330,392,523,659][i],null,0.9,'triangle',0.06);break;
    case 'chest':tone(t,330,null,0.15,'triangle',0.08);tone(t+0.12,494,null,0.35,'triangle',0.07);break;
    case 'coin':tone(t,1800,null,0.08,'square',0.03);tone(t+0.06,2400,null,0.12,'square',0.025);break;
    case 'portal':tone(t,80,300,1.2,'sine',0.12);noiseHit(t,1.2,'lowpass',200,0.1,null,2000);break;
    case 'death':tone(t,200,40,1.6,'sawtooth',0.12);noiseHit(t,1.5,'lowpass',600,0.1,null,60);break;
    case 'foedie':noiseHit(t,0.35,'lowpass',700,0.14,null,80);tone(t,260,60,0.4,'triangle',0.06);break;
    case 'rest':for(const f of [262,330,392])tone(t,f,null,2,'sine',0.035);break;
    case 'drink':for(let i=0;i<4;i++)tone(t+i*0.06,500+Math.random()*400,900,0.06,'sine',0.04);break;
    case 'combat':tone(t,98,49,0.6,'square',0.06);noiseHit(t,0.5,'lowpass',300,0.15,null,60);break;
    case 'end':for(const f of [196,247,294,392])tone(t,f,null,3,'sine',0.035);break;
    case 'quest':tone(t,587,null,0.3,'triangle',0.05);tone(t+0.15,784,null,0.6,'triangle',0.05);break;
    case 'step':{const s=arg||'stone';const v=0.035;
      if(s==='wood'||s==='plank'||s==='deck'||s==='bridge'){tone(t,170+Math.random()*30,90,0.06,'triangle',v*1.2)}
      else if(s==='marsh'||s==='flesh'||s==='shallow'){noiseHit(t,0.12,'lowpass',500,v*1.6,null,200)}
      else if(s==='sand'||s==='ash'||s==='dirt'||s==='grass'||s==='salt'){noiseHit(t,0.09,'bandpass',1800,v,null,900)}
      else {noiseHit(t,0.05,'bandpass',2600,v*1.1,null,1200)}break}
    case 'bark':tone(t,180+Math.random()*80,140,0.12,'triangle',0.02);break;
    case 'gullup':noiseHit(t,0.3,'bandpass',900,0.05,null,400);gull();break;
    case 'crowup':noiseHit(t,0.3,'bandpass',700,0.05,null,300);caw(t+0.1,0.03);break;
    case 'squeak':squeakS(t,0.03);break;
    case 'thunder':noiseHit(t,3.5,'lowpass',300,0.35,AUD.bus.amb,40);noiseHit(t,0.4,'lowpass',1200,0.2,AUD.bus.amb,200);break;
    case 'eye':tone(t,60,30,2,'sine',0.15);tone(t,61,31,2,'sine',0.1);break;
    default:tone(t,400,null,0.05,'sine',0.03);
  }}
// pause everything when the page is hidden / phone locked / app switched
function audioPause(){AUD.paused=true;const C=AUD.ctx;if(C&&C.state==='running')C.suspend().catch(()=>{})}
function audioResume(){if(document.hidden)return;AUD.paused=false;const C=AUD.ctx;if(!C)return;
  const go=()=>{AUD.next=C.currentTime+0.15};if(C.state!=='running')C.resume().then(go).catch(()=>{});else go()}
addEventListener('pointerdown',()=>{if(AUD.ctx&&!document.hidden&&(AUD.paused||AUD.ctx.state!=='running'))audioResume()},true);
function audioTick(wind){if(!AUD.ctx||AUD.paused)return;const t=AUD.ctx.currentTime;if(AUD._tk&&t-AUD._tk<0.25)return;AUD._tk=t;
  AUD._wv=wind*0.045;AUD.wind.f.frequency.setTargetAtTime(300+wind*500,t,0.3);
  if(AUD.area==='shore'||AUD.area==='city'){const s=0.5+0.5*Math.sin(t*0.4);AUD.surf.f.frequency.setTargetAtTime(300+s*500,t,0.5)}}

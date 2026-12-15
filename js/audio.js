// ===== AUDIO: generative area music, ambience and sound effects (WebAudio) =====
const OPT={dither:true,zoom:1,bright:1,mini:true,guide:true,miniGuide:true,look:'all',vol:{master:0.7,music:0.35,sfx:0.6,amb:0.5},sound:true};
try{const o=JSON.parse(localStorage.getItem('saltmarrow.opt')||'{}');Object.assign(OPT,o);OPT.vol=Object.assign({master:0.7,music:0.35,sfx:0.6,amb:0.5},o.vol||{})}catch(e){}
const saveOpt=()=>{try{localStorage.setItem('saltmarrow.opt',JSON.stringify(OPT))}catch(e){}};

const AUD={ctx:null,bus:{},theme:null,want:'title',area:'title',step:0,next:0,walk:0,last:{},themeGain:null};
// scales as semitone offsets
const THEMES={
  title:{root:50,scale:[0,2,3,5,7,8,10],bpm:50,lead:'bell',pDen:0.22,bass:'drone',oct:1,pad:0},
  city:{root:45,scale:[0,2,3,5,7,8,10],bpm:58,lead:'pluck',pDen:0.3,bass:'drone',oct:1,pad:0},
  deep:{root:40,scale:[0,1,3,5,7,8,10],bpm:40,lead:'bell',pDen:0.13,bass:'drone',oct:0,pad:0},
  hush:{root:52,scale:[0,2,4,6,8,10],bpm:46,lead:'glass',pDen:0.2,bass:'drone',oct:1,pad:0},
  shore:{root:50,scale:[0,2,3,5,7,9,10],bpm:54,lead:'pluck',pDen:0.24,bass:'swell',oct:1,pad:0},
  choir:{root:43,scale:[0,2,3,5,7,8,10],bpm:34,lead:'glass',pDen:0.12,bass:'drone',oct:1,pad:1},
  combat:{root:40,scale:[0,1,3,5,7,8,10],bpm:96,lead:'pulse',pDen:0.5,bass:'ostinato',oct:0,pad:0},
  ending:{root:48,scale:[0,2,4,5,7,9,11],bpm:44,lead:'bell',pDen:0.25,bass:'drone',oct:1,pad:1}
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
    if(!AUD._sw){AUD._sw=setTimeout(()=>{AUD._sw=null;AUD.theme=AUD.want;AUD.step=0;AUD.deg=0;AUD.themeGain.gain.setTargetAtTime(1,AUD.ctx.currentTime,1.2)},1400)}return}
  const th=THEMES[AUD.theme];if(!th)return;const spb=60/th.bpm/2;
  // if the page stalled, skip ahead instead of firing every missed note at once
  if(AUD.next<C.currentTime+0.02)AUD.next=C.currentTime+0.08;
  let n=0;while(AUD.next<C.currentTime+1.2&&n<16){playStep(th,AUD.step,AUD.next,spb);AUD.next+=spb;AUD.step++;n++}
  // ambience drips in the deep
  if(AUD.area==='deep'&&Math.random()<0.06)blip(1200+Math.random()*1600,0.03,0.18,'sine',AUD.bus.amb);
  if(AUD.area==='shore'&&Math.random()<0.01)gull();
}
function playStep(th,s,t,spb){
  const sc=th.scale,deg=()=>{AUD.deg=(AUD.deg||0)+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)];if(AUD.deg<-3)AUD.deg=-1;if(AUD.deg>9)AUD.deg=6;return AUD.deg};
  const pitch=d=>{const o=Math.floor(d/sc.length),i=((d%sc.length)+sc.length)%sc.length;return th.root+12*(o+th.oct+1)+sc[i]};
  // bass
  if(th.bass==='drone'&&s%32===0){voice(mtof(th.root),t,spb*30,'sine',0.11,{a:2,f:500});voice(mtof(th.root+7),t+spb*2,spb*28,'triangle',0.045,{a:3,f:600})}
  if(th.bass==='swell'&&s%24===0){voice(mtof(th.root),t,spb*22,'sine',0.1,{a:4,f:400});voice(mtof(th.root+(s%48?5:3)+12),t+spb*4,spb*16,'triangle',0.03,{a:4,f:700})}
  if(th.bass==='ostinato'){if(s%2===0)voice(mtof(th.root+(s%16<8?0:1)),t,spb*0.9,'square',0.05,{a:0.005,f:300});if(s%8===0)drum(t,0.18);if(s%8===4)drum(t,0.08,true)}
  if(th.pad&&s%16===0){const r=th.root+12+[0,5,3,7][Math.floor(s/16)%4];for(const m of [0,3,7])voice(mtof(r+m+(th.root===48&&m===3?1:0)),t,spb*15,'sine',0.025,{a:2.5,f:900})}
  // lead
  if(Math.random()<th.pDen){const m=pitch(deg());
    if(th.lead==='bell')voice(mtof(m),t,spb*6,'sine',0.07,{a:0.005,f:3000,bell:1});
    else if(th.lead==='pluck')voice(mtof(m),t,spb*2.5,'triangle',0.06,{a:0.004,f:1800});
    else if(th.lead==='glass')voice(mtof(m+12),t,spb*5,'sine',0.04,{a:0.3,f:4000,det:7});
    else if(th.lead==='pulse')voice(mtof(m),t,spb*0.8,'triangle',0.045,{a:0.004,f:1400});
    if(Math.random()<0.25&&th.lead!=='pulse')voice(mtof(m-12),t+spb,spb*3,'sine',0.03,{a:0.02,f:1200});
  }
}
function voice(fr,t,dur,type,vol,o){const C=AUD.ctx;o=o||{};const osc=C.createOscillator(),g=C.createGain(),f=C.createBiquadFilter();osc.type=type;osc.frequency.value=fr;if(o.det)osc.detune.value=(Math.random()-0.5)*o.det*2;
  f.type='lowpass';f.frequency.value=o.f||2000;osc.connect(f);f.connect(g);g.connect(AUD.themeGain);
  const a=o.a||0.01;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);
  if(o.bell){g.gain.exponentialRampToValueAtTime(vol*0.3,t+a+0.15);}g.gain.exponentialRampToValueAtTime(0.0001,t+Math.max(dur,a+0.05));
  osc.start(t);osc.stop(t+dur+0.1);
  if(o.bell){const o2=C.createOscillator(),g2=C.createGain();o2.frequency.value=fr*2.76;o2.connect(g2);g2.connect(AUD.themeGain);g2.gain.setValueAtTime(vol*0.25,t);g2.gain.exponentialRampToValueAtTime(0.0001,t+0.6);o2.start(t);o2.stop(t+0.7)}}
function drum(t,v,hi){const C=AUD.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=AUD.white;f.type=hi?'bandpass':'lowpass';f.frequency.value=hi?2000:160;s.connect(f);f.connect(g);g.connect(AUD.themeGain);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+(hi?0.08:0.25));s.start(t);s.stop(t+0.3)}
function blip(fr,v,d,type,bus){const C=AUD.ctx,t=C.currentTime,o=C.createOscillator(),g=C.createGain();o.type=type||'sine';o.frequency.setValueAtTime(fr,t);o.frequency.exponentialRampToValueAtTime(fr*0.6,t+d);o.connect(g);g.connect(bus||AUD.bus.sfx);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.start(t);o.stop(t+d+0.05)}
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
    case 'eye':tone(t,60,30,2,'sine',0.15);tone(t,61,31,2,'sine',0.1);break;
    default:tone(t,400,null,0.05,'sine',0.03);
  }}
// pause everything when the page is hidden / phone locked / app switched
function audioPause(){AUD.paused=true;const C=AUD.ctx;if(C&&C.state==='running')C.suspend().catch(()=>{})}
function audioResume(){if(document.hidden)return;AUD.paused=false;const C=AUD.ctx;if(!C)return;
  const go=()=>{AUD.next=C.currentTime+0.15};if(C.state!=='running')C.resume().then(go).catch(()=>{});else go()}
addEventListener('pointerdown',()=>{if(AUD.ctx&&!document.hidden&&(AUD.paused||AUD.ctx.state!=='running'))audioResume()},true);
function audioTick(wind){if(!AUD.ctx||AUD.paused)return;const t=AUD.ctx.currentTime;if(AUD._tk&&t-AUD._tk<0.25)return;AUD._tk=t;
  AUD.wind.g.gain.setTargetAtTime(0.015+wind*0.045,t,0.3);AUD.wind.f.frequency.setTargetAtTime(300+wind*500,t,0.3);
  if(AUD.area==='shore'||AUD.area==='city'){const s=0.5+0.5*Math.sin(t*0.4);AUD.surf.f.frequency.setTargetAtTime(300+s*500,t,0.5)}}

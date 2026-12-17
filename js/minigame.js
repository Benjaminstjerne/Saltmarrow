// ===== MINIGAMES: small games of skill used to settle things without blood =====
// MG.play(kind, opts, cb) — cb(true|false). Kinds: 'stare' (timing), 'echo' (repeat a sequence), 'hilo' (higher or lower).
const MG={on:false,prev:null};
(function(){
const css=`#mg{position:fixed;inset:0;z-index:30;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:calc(var(--st,0px) + 16px) 16px calc(var(--sb,0px) + 16px);text-align:center}
#mg h2{font:22px var(--sc);margin:0;color:var(--ink)}#mg .mgt{font:16px/1.45 var(--fell);color:#cfccc6;max-width:420px;min-height:2.9em}
#mg .mgs{font:11px var(--px);color:var(--dim);letter-spacing:.05em}#mg canvas{image-rendering:pixelated;touch-action:none;max-width:94vw}
#mg .mgb{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}#mg .mgb button{min-width:72px;min-height:64px;font:26px var(--fell);background:#111;color:var(--ink);border:1px solid var(--line);border-radius:6px}
#mg .mgb button.lit{background:#e6e4df;color:#000}#mg .mgb button:disabled{opacity:.45}#mg .mgq{font:13px var(--px);background:none;border:0;color:var(--dim);margin-top:8px;text-decoration:underline}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const note=f=>{try{if(AUD.ctx&&OPT.sound!==false&&!AUD.paused)tone(AUD.ctx.currentTime,f,0,0.45,'triangle',0.16)}catch(e){}};
const thud=()=>{try{if(AUD.ctx&&OPT.sound!==false&&!AUD.paused)tone(AUD.ctx.currentTime,90,50,0.35,'sine',0.3)}catch(e){}};
let root=null,raf=0,done=null;
function open(title,html){root=document.createElement('div');root.id='mg';root.innerHTML=`<h2>${title}</h2>${html}<button class="mgq">Give up</button>`;document.body.appendChild(root);
  root.querySelector('.mgq').onclick=()=>finish(false);MG.on=true;MG.prev=MODE;MODE='mg';if(PL)PL.path=[]}
function finish(ok){if(!root)return;cancelAnimationFrame(raf);const r=root;root=null;MG.on=false;MODE=MG.prev==='mg'?'play':(MG.prev||'play');if(MODE==='dlg'&&!DLGST)MODE='play';
  setTimeout(()=>{r.remove();const cb=done;done=null;if(cb)cb(ok)},ok?700:900)}
const say=(t,s)=>{if(!root)return;root.querySelector('.mgt').innerHTML=t;if(s!=null)root.querySelector('.mgs').textContent=s};
MG.play=(kind,o,cb)=>{if(root)return;o=o||{};done=cb;const D=(S&&DF().dc)||0;
  // ---- STARE: tap when your gaze sits on the pupil ----
  if(kind==='stare'){const need=o.need||3,lives=o.lives||3;let hit=0,miss=0,ph=0,spd=1.6+D*0.15,win=0.16,pos=0.5,lock=0,last=performance.now();
    open(o.title||'Hold its gaze',`<div class="mgt">${o.text||'Tap when the light sits inside the pupil.'}</div><canvas width="260" height="120" style="width:min(520px,94vw)"></canvas><div class="mgs"></div>`);
    const c=root.querySelector('canvas'),g=c.getContext('2d');const newT=()=>{pos=0.18+Math.random()*0.64;win=Math.max(0.07,0.16-hit*0.03)};newT();
    const stat=()=>say(root.querySelector('.mgt').innerHTML,`HELD ${hit}/${need}  ·  BLINKS ${miss}/${lives}`);stat();
    const draw=(now)=>{if(!root)return;const dt=Math.min(0.05,(now-last)/1000);last=now;if(lock<=0)ph+=dt*spd*(1+hit*0.25);else lock-=dt;const m=0.5+0.46*Math.sin(ph*2.2+Math.sin(ph*0.9)*0.8);
      g.fillStyle='#000';g.fillRect(0,0,260,120);g.save();g.beginPath();g.ellipse(130,60,122,46,0,0,7);g.fillStyle='#d8d6d0';g.fill();g.clip();
      for(let i=0;i<14;i++){g.strokeStyle='rgba(120,20,20,.25)';g.beginPath();g.moveTo(8+i*9,i%2?20:100);g.quadraticCurveTo(60+i*5,60,110+i*2,58);g.stroke()}
      const px=8+pos*244,pw=win*244;g.fillStyle='#3a3a3a';g.beginPath();g.ellipse(px,60,pw*1.25,40,0,0,7);g.fill();g.fillStyle='#000';g.beginPath();g.ellipse(px,60,pw/2,34,0,0,7);g.fill();
      g.restore();g.strokeStyle='#888';g.lineWidth=2;g.beginPath();g.ellipse(130,60,122,46,0,0,7);g.stroke();
      const mx=8+m*244;g.fillStyle=lock>0?'#fff':'#f4f0e0';g.fillRect(Math.round(mx)-1,14,3,92);g.fillStyle='rgba(255,255,240,.25)';g.fillRect(Math.round(mx)-4,14,9,92);MG._m=m;raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);
    c.onpointerdown=e=>{e.preventDefault();if(lock>0||!root)return;const m=MG._m;if(Math.abs(m-pos)<=win/2+0.012){hit++;note(330+hit*110);say(o.good||'It flinches. You do not.');newT()}else{miss++;thud();say(o.bad||'You blink. It does not.')}lock=0.45;stat();
      if(hit>=need){say(o.win||'It looks away first.');finish(true)}else if(miss>=lives){say(o.lose||'You look away.');finish(false)}};return}
  // ---- ECHO: repeat the sequence ----
  if(kind==='echo'){const G_=o.glyphs||['◯','△','▢','✕'],F=[262,330,392,523],rounds=o.rounds||[3,4,5].map(n=>n+(D>0?1:0)),lives=o.lives||2;let seq=[],r=0,k=0,miss=0,busy=true;
    open(o.title||'Echo',`<div class="mgt">${o.text||'Listen. Then answer in the same order.'}</div><div class="mgb">${G_.map((s,i)=>`<button data-g="${i}" disabled>${s}</button>`).join('')}</div><div class="mgs"></div>`);
    const btns=[...root.querySelectorAll('[data-g]')],en=v=>btns.forEach(b=>b.disabled=!v);
    const stat=()=>root&&(root.querySelector('.mgs').textContent=`VERSE ${r+1}/${rounds.length}  ·  STUMBLES ${miss}/${lives}`);
    const play=()=>{busy=true;en(false);k=0;while(seq.length<rounds[r])seq.push(Math.floor(Math.random()*G_.length));let i=0;stat();say(o.listen||'Listen…');
      const step=()=>{if(!root)return;if(i>=seq.length){busy=false;en(true);say(o.answer||'Now you.');return}const b=btns[seq[i]];b.classList.add('lit');note(F[seq[i]]);setTimeout(()=>{b.classList.remove('lit');i++;setTimeout(step,170)},Math.max(260,460-r*50))};setTimeout(step,600)};
    btns.forEach(b=>b.onclick=()=>{if(busy||!root)return;const v=+b.dataset.g;b.classList.add('lit');setTimeout(()=>b.classList.remove('lit'),180);note(F[v]);
      if(v===seq[k]){k++;if(k>=seq.length){r++;if(r>=rounds.length){en(false);say(o.win||'The echo is perfect.');finish(true)}else{say(o.good||'Yes. Again, longer.');setTimeout(play,700)}}}
      else{miss++;thud();if(miss>=lives){en(false);say(o.lose||'The words fall apart in your mouth.');finish(false)}else{say(o.bad||'Wrong. Again, from the start.');seq=seq.slice(0,rounds[r]);setTimeout(()=>{if(root)play()},700)}}});
    stat();play();return}
  // ---- HILO: higher or lower ----
  if(kind==='hilo'){const need=o.need||4,lives=o.lives||2;let cur=1+Math.floor(Math.random()*13),run=0,miss=0;const nm=v=>['','Ace','2','3','4','5','6','7','8','9','10','Jack','Queen','King'][v];
    open(o.title||'Higher or lower',`<div class="mgt">${o.text||'Higher or lower?'}</div><canvas width="120" height="90" style="width:180px"></canvas><div class="mgb"><button data-h="1">Higher</button><button data-h="0">Lower</button></div><div class="mgs"></div>`);
    const c=root.querySelector('canvas'),g=c.getContext('2d');
    const card=(v,a)=>{g.fillStyle='#000';g.fillRect(0,0,120,90);g.fillStyle='#e6e4df';g.fillRect(32,4,56,82);g.fillStyle='#000';g.fillRect(35,7,50,76);g.fillStyle='#e6e4df';g.font='28px Georgia';g.textAlign='center';g.fillText(['','A','2','3','4','5','6','7','8','9','10','J','Q','K'][v],60,52);
      for(let i=0;i<v&&i<13;i++){g.fillRect(40+(i%5)*9,64+Math.floor(i/5)*5,3,3)}if(a){g.fillStyle='rgba(255,255,255,.15)';g.fillRect(32,4,56,82)}};
    const stat=()=>root&&(root.querySelector('.mgs').textContent=`RUN ${run}/${need}  ·  TEETH LOST ${miss}/${lives}`);card(cur);stat();say(o.text||`The card is the ${nm(cur)}. Higher or lower?`);
    root.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{if(!root)return;let nx;do{nx=1+Math.floor(Math.random()*13)}while(nx===cur);const up=b.dataset.h==='1',ok=up?nx>cur:nx<cur;cur=nx;card(cur,1);
      if(ok){run++;note(300+run*90);say(`${nm(cur)}. ${o.good||'He clicks his tongue.'}`)}else{miss++;run=0;thud();say(`${nm(cur)}. ${o.bad||'Something small and white is pulled from your mouth.'}`)}stat();
      if(run>=need){say(o.win||'He pays. He hates paying.');finish(true)}else if(miss>=lives){say(o.lose||'The house wins. The house always smiles.');finish(false)}});return}
  cb&&cb(false)};
})();

// ---------------------------------------------------------------- the edge of the world, drawn as one line
// The ground ends tile by tile, so its front lip is a staircase of 16px faces. Here the lip of every map is
// traced into chains, single-tile dents are filled, corners are rounded and the whole line is given a slow,
// uneven wander. Each face then draws its cliff / fall / mist from that smoothed line instead of the tile edge.
// Purely visual: tiles, passability and saves are untouched.
const EDGE={};
EDGE.prep=function(){if(!M||!M.def.cliffs)return null;if(M._edge)return M._edge;
  const W=M.w,H=M.h,gnd=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return false;const t=M.t[y*W+x];return !!(t&&!t.void)};
  const faces=[],byStart=new Map();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!gnd(x,y))continue;const wx=(x-y)*16,wy=(x+y)*8;
    if(!gnd(x,y+1)){const f={s:'l',x,y,X:wx-16,Y:wy+8,dy:0.5};faces.push(f);byStart.set(f.X+','+f.Y,f)}
    if(!gnd(x+1,y)){const f={s:'r',x,y,X:wx,Y:wy+16,dy:-0.5};faces.push(f);byStart.set(f.X+','+f.Y,f)}}
  for(const f of faces){const n=byStart.get((f.X+16)+','+(f.Y+f.dy*16));if(n&&n!==f&&!n.prev){f.next=n;n.prev=f}}
  const out=new Map();
  for(const f0 of faces){if(f0.prev)continue;const ch=[];for(let f=f0;f&&ch.length<4000;f=f.next)ch.push(f);
    const n=ch.length*16,Y=new Float32Array(n),X=new Float32Array(n);
    ch.forEach((f,k)=>{for(let p=0;p<16;p++){X[k*16+p]=f.X+p;Y[k*16+p]=f.Y+f.dy*(p+0.5)}});
    // fill single-tile dents: R then L between two tips that are one tile apart
    const Y1=Float32Array.from(Y);
    for(let k=1;k<ch.length;k++){if(ch[k-1].s!=='r'||ch[k].s!=='l')continue;
      const a=k-1,b=k;const lt=a>0&&ch[a-1].s==='l',rt=b<ch.length-1&&ch[b+1].s==='r';if(!lt&&!rt)continue;
      const i0=a*16,i1=b*16+15,y0=Y[i0],y1=Y[i1];for(let i=i0;i<=i1;i++){const u=(i-i0)/(i1-i0),yl=y0+(y1-y0)*u+Math.sin(u*Math.PI)*1.5;if(yl>Y1[i])Y1[i]=yl}}
    // gaussian rounding
    const R=7,wt=[];let ws=0;for(let j=-R;j<=R;j++){const w=Math.exp(-(j*j)/(2*3.2*3.2));wt.push(w);ws+=w}
    const Y2=new Float32Array(n);for(let i=0;i<n;i++){let s=0,sw=0;for(let j=-R;j<=R;j++){const q=i+j;if(q<0||q>=n)continue;s+=Y1[q]*wt[j+R];sw+=wt[j+R]}Y2[i]=s/sw}
    // a slow wander and a little grit, faded out where the chain turns away out of sight
    for(let i=0;i<n;i++){const x=X[i],taper=Math.min(1,i/14,(n-1-i)/14);
      const wan=2.6*(vnoise(x/23,3.3,51)-0.5)+1.3*(vnoise(x/7,1.1,52)-0.5)+(hash(Math.floor(x/3),5,53)>0.9?1.2:0);
      let o=(Y2[i]-Y[i]+wan)*taper;o=Math.max(-6,Math.min(10,o));Y2[i]=Math.round(o)}
    ch.forEach((f,k)=>{const a=new Int8Array(16);let key='';for(let p=0;p<16;p++){a[p]=Y2[k*16+p];key+=String.fromCharCode(72+a[p])}
      out.set(f.s+f.x+','+f.y,{o:a,ok:'e'+M.id+key})})}
  M._edge=out;return out};
// ground poured into a filled dent: borrowed from the tile itself, as if it went on a little further
EDGE.fill=function(c,side,t,o,pad){if(c._filled||!t.f)return;c._filled=1;let any=false;for(let p=0;p<16;p++)if(o[p]>0){any=true;break}if(!any)return;
  const fi=ART.floor(t.f,t.var,0);if(!fi._d)fi._d=fi.getContext('2d').getImageData(0,0,fi.width,fi.height).data;const fd=fi._d,FW=fi.width,FH=fi.height;
  const g=c.getContext('2d'),id=g.getImageData(0,0,16,c.height),d=id.data;
  for(let p=0;p<16;p++){if(o[p]<=0)continue;const rb=Math.ceil(pad+(side==='l'?p*0.5:8-p*0.5));
    for(let r=rb;r<rb+o[p]&&r<c.height;r++){let fx=side==='l'?p+16:p,fy=r-8;let q=-1;
      for(let tries=0;tries<12;tries++){const yy=Math.max(0,Math.min(FH-1,fy-tries));const j=(yy*FW+fx)*4;if(fd[j+3]>0){q=j;break}}
      if(q<0)continue;const i=(r*16+p)*4;d[i]=fd[q];d[i+1]=fd[q+1];d[i+2]=fd[q+2];d[i+3]=255}}
  g.putImageData(id,0,0)};
// draw both faces of a ground tile at the map's edge; returns nothing, called from the floor pass
EDGE.draw=function(cx,t,x,y,sx,sy,cl,cr,T){const E=EDGE.prep(),kind=M.def.cliffs,wet=t.f==='water'||t.f==='shallow';
  for(const side of ['l','r']){if(side==='l'?!cl:!cr)continue;const e=E&&E.get(side+x+','+y),o=e?e.o:null,ok=e?e.ok:'';
    let img;if(wet){const fr=kind==='hush'?Math.floor(T*ART.MISTF/2.4)%ART.MISTF:Math.floor(T*10)%6;img=ART.fall(side,x,y,fr,kind,o,ok)}else img=ART.cliff(side,x,y,kind,o,ok);
    if(o)EDGE.fill(img,side,t,o,8);
    cx.drawImage(img,side==='l'?sx:sx+16,sy+8-(o?8:0))}};

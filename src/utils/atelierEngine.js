/* eslint-disable */
export function mountAtelierEngine({ onOpenAbout } = {}) {
  const cvs = document.getElementById("c");
  const stageEl = document.getElementById("stage");
  const wordsEl = document.getElementById("words");
  const aboutEl = document.getElementById("about");
  const cueEl = document.getElementById("cue");
  if (!cvs || !stageEl || !wordsEl || !aboutEl || !cueEl) {
    return { setPaused() {}, refreshLayout() {}, destroy() {} };
  }
  const _cleanups = [];
  const _rafIds = new Set();
  const _timers = new Set();
  let _destroyed = false;
  let _paused = false;
  let _mainRaf = 0;
  function _on(target, ev, fn, opt) {
    target.addEventListener(ev, fn, opt);
    _cleanups.push(() => target.removeEventListener(ev, fn, opt));
  }
  function _raf(fn) {
    if (_destroyed) return 0;
    const id = window.requestAnimationFrame((t) => {
      _rafIds.delete(id);
      if (!_destroyed) fn(t);
    });
    _rafIds.add(id);
    return id;
  }
  function _timeout(fn, ms) {
    if (_destroyed) return 0;
    const id = window.setTimeout(() => {
      _timers.delete(id);
      if (!_destroyed) fn();
    }, ms);
    _timers.add(id);
    return id;
  }
_raf(()=>_raf(()=>document.body.classList.add('intro')));
// ============================================================ assets (drawn window + its view)
const FRAME_SRC="./voyage/tex/frame.webp", STRIP_SRC="./voyage/tex/frame-strip.jpg";
// geometry inside frame.webp (1200 x 722): glass panes + outer edge of the frame
const FG={w:1200,h:722, px0:128.3, px1:1071.0, up0:135.5, up1:335.1, lo0:383.2, lo1:587.6, r:41.7, ox0:20, oy0:20, ox1:1179.2, oy1:701.4};
const FRAME_IMG=new Image(), STRIP_IMG=new Image(); FRAME_IMG.src=FRAME_SRC; STRIP_IMG.src=STRIP_SRC;
// ============================================================ helpers
const ctx=cvs.getContext('2d');
let DPR=Math.min(2,devicePixelRatio||1); const GS=Math.min(DPR,1.5);
const PLUM='#6d6a5e', FRAME='#f8f5ec';
let W,H,win,frameImg,mobile;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const lerp=(a,b,t)=>a+(b-a)*t;
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.round(k<0?v*(1+k):v+(255-v)*k);return`rgb(${f(r)},${f(g)},${f(b)})`;}
function noiseCanvas(size,scale,map){
  const n=Math.ceil(size/scale), sm=document.createElement('canvas'); sm.width=sm.height=n;
  const sg=sm.getContext('2d'), id=sg.createImageData(n,n);
  for(let i=0;i<n*n;i++){const [r,g,b,a]=map(Math.random());id.data.set([r,g,b,a],i*4);}
  sg.putImageData(id,0,0); const c=document.createElement('canvas'); c.width=c.height=size;
  const g=c.getContext('2d'); g.imageSmoothingEnabled=scale>1; g.drawImage(sm,0,0,size,size); return c;
}
const TOOTH =noiseCanvas(256,3,  v=>[0,0,0,v>.6?(v-.6)/.4*255:0]);
const TOOTH2=noiseCanvas(256,1,  v=>[0,0,0,v*v*255]);
const BLOTCH=noiseCanvas(512,44, v=>[0,0,0,v*255]);
const GRANU =noiseCanvas(256,1.6,v=>[80,70,50,v>.9?255:0]);
let CAN_BLUR='filter' in CanvasRenderingContext2D.prototype;
function smoothPath(g,pts){const n=pts.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(pts[n-1],pts[0]);g.beginPath();g.moveTo(s[0],s[1]);
  for(let i=0;i<n;i++){const p=pts[i],q=m(p,pts[(i+1)%n]);g.quadraticCurveTo(p[0],p[1],q[0],q[1]);}g.closePath();}
function wash(g,pts,color,R,{passes=7,alpha=.16,jit=3.5,edge=.25}={}){
  g.fillStyle=color;
  for(let k=0;k<passes;k++){ if(CAN_BLUR) g.filter=k<2?'blur(3px)':'none'; g.globalAlpha=alpha*(.7+R()*.6)*(k<2?1.3:1);
    smoothPath(g,pts.map(p=>[p[0]+(R()-.5)*jit*2,p[1]+(R()-.5)*jit*2])); g.fill(); }
  if(CAN_BLUR) g.filter='blur(.7px)'; g.globalAlpha=edge; g.strokeStyle=color; g.lineWidth=1.8; smoothPath(g,pts); g.stroke();
  if(CAN_BLUR) g.filter='none'; g.globalAlpha=1;
}
function blob(cx,cy,rx,ry,R,irr=.28,n=18){const p=[];for(let i=0;i<n;i++){const a=i/n*6.283,k=1+(R()-.5)*irr*2;p.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k]);}return p;}
function ridge(w,h,base,amp,R,k=6){const ph=[...Array(k)].map(()=>R()*6.28),am=[...Array(k)].map((_,i)=>amp*(R()*.6+.4)/(i+1));
  const y=x=>base+am.reduce((s,a,i)=>s+a*Math.sin(6.283*(i+1)*x/w+ph[i]),0);const pts=[];for(let i=0;i<=100;i++){const x=w*i/100;pts.push([x,y(x)]);}pts.push([w,h+20],[0,h+20]);return{pts,y};}
const thrice=(w,f)=>{f(0);f(-w);f(w);};
function pencilLayer(g,w,h,cols,R,{n=3000,len=12,angle=-1.05,alpha=.26,width=1}={}){
  g.save(); g.globalCompositeOperation='source-atop'; g.lineCap='round';
  for(let i=0;i<n;i++){const x=R()*w,y=R()*h,l=len*(.5+R()),a=angle+(R()-.5)*.28;
    g.strokeStyle=cols[i%cols.length]; g.globalAlpha=alpha*(.4+R()*.8); g.lineWidth=(.7+R()*1.1)*width;
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); g.stroke();}
  g.restore();
}
function paperize(g,w,h,{blotch=.22,tooth=.32,gran=.14}={}){
  g.save(); g.globalCompositeOperation='destination-out';
  g.globalAlpha=blotch; g.fillStyle=g.createPattern(BLOTCH,'repeat'); g.fillRect(0,0,w,h);
  g.globalAlpha=tooth;  g.fillStyle=g.createPattern(TOOTH,'repeat');  g.fillRect(0,0,w,h);
  g.globalCompositeOperation='source-atop'; g.globalAlpha=gran; g.fillStyle=g.createPattern(GRANU,'repeat'); g.fillRect(0,0,w,h);
  g.restore();
}
function grad(g,h,stops){const gr=g.createLinearGradient(0,0,0,h);stops.forEach(([o,c])=>gr.addColorStop(o,c));return gr;}

// ============================================================ scenes: the journey (chapter 1 · Beijing)
// flat, graphic shapes with soft grain. Sky is drawn live; each scene paints transparent, tiling layers:
// 0 clouds (slowest) · 1 far · 2 mid · 3 near · 4 streak (fastest)
const LAYERS=[{speed:.01},{speed:.045},{speed:.13},{speed:.38},{speed:1.0}];
const NOISE=(()=>{ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'), R=rng(77);
  for(let i=0;i<9000;i++){ const v=R()<.5?255:60; g.fillStyle=`rgba(${v},${v},${v},${.05+R()*.13})`; g.fillRect(R()*256,R()*256,1+R()*1.2,1+R()*1.2); } return c; })();
function grain(g,w,h,a=1){ g.save(); g.globalCompositeOperation='source-atop'; g.globalAlpha=a; g.fillStyle=g.createPattern(NOISE,'repeat'); g.fillRect(0,0,w,h); g.restore(); }
function fpoly(g,pts,col,al=1){ g.globalAlpha=al; g.fillStyle=col; g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fill(); g.globalAlpha=1; }
function box(g,x,y,w,h,col,al=1){ g.globalAlpha=al; g.fillStyle=col; g.fillRect(x,y,w,h); g.globalAlpha=1; }
function pill(g,x,y,w,h,col,al=1){ g.globalAlpha=al; g.fillStyle=col; g.beginPath(); g.ellipse(x,y,w/2,h/2,0,0,7); g.fill(); g.globalAlpha=1; }
// soft painterly cumulus. Only the sunlit tops are near-opaque; the body and underside are thin,
// so whatever sky sits behind them (blue noon, pink dusk) tints the shading by itself.
// render a cloud once into its own small canvas; blurring a small canvas is cheap, blurring the whole layer is not
function cloudStamp(g,L,Hmax,draw){ const k=Math.min(3,Math.max(1,Math.abs(g.getTransform().a)||1)), W=L*2.3, H=Hmax, c=document.createElement('canvas');
  c.width=Math.ceil(W*k); c.height=Math.ceil(H*k); const cg=c.getContext('2d'); cg.scale(k,k); draw(cg,W/2,H*.86);
  // one soft blur for the whole cloud instead of one per layer
  const o=document.createElement('canvas'); o.width=c.width; o.height=c.height; const og=o.getContext('2d'); og.filter=`blur(${(1.6*k).toFixed(1)}px)`; og.drawImage(c,0,0); return {c:o,W,H}; }
function puffCloud(g,x,y,L,R,al){
  const H=L*(.2+R()*.1), P=[], n=6+Math.floor(R()*4);
  for(let k=0;k<n;k++){ const u=k/(n-1)-.5, r=H*(.5+R()*.22)*(1-Math.abs(u)*.4); P.push([u*L*.86+(R()-.5)*H*.3, -r*.5, r]); }
  const m=3+Math.floor(R()*3); for(let k=0;k<m;k++){ const u=(R()-.6)*.6, r=H*(.5+R()*.45); P.push([u*L, -H*.5-r*.3+(R()-.5)*H*.25, r]); }
  for(let k=0;k<2;k++){ const u=(R()-.5)*.5, r=H*(.3+R()*.2); P.push([u*L, -H*1.05-r*.2, r]); }
  const fillP=(dx,dy,k,col,a,blur)=>{ g.save(); g.globalAlpha=a*al; g.fillStyle=col; g.beginPath();
    g.rect(x-L,y-H*3,L*2,H*3+H*.06); g.clip(); g.beginPath(); P.forEach(([px,py,r])=>{ g.moveTo(x+px+dx*r+r*k,y+py+dy*r); g.arc(x+px+dx*r,y+py+dy*r,r*k,0,7); }); g.fill(); g.restore(); };
  fillP(0,0,1,'#f4f7fb',.34,2.4);              // body: thin, the sky colours it
  fillP(-.08,-.12,.86,'#ffffff',.36,1.2);       // mid tone
  fillP(-.2,-.3,.62,'#fffdf6',.5,2);            // sunlit crowns
  fillP(-.3,-.42,.34,'#ffffff',.55,2.4);        // brightest highlight
  // underside: a faint cool band, still mostly see-through
  g.save(); g.globalAlpha=.1*al; g.fillStyle='#8f9bb4'; g.beginPath(); g.ellipse(x,y-H*.08,L*.42,H*.14,0,0,7); g.fill(); g.restore();
  // painterly dabs along the lit rims
  g.save(); g.fillStyle='#ffffff'; P.forEach(([px,py,r])=>{ for(let q=0;q<6;q++){ const a=-Math.PI*(.15+R()*.7), rr=r*(.7+R()*.25);
      g.globalAlpha=(.12+R()*.2)*al; g.beginPath(); g.ellipse(x+px+Math.cos(a)*rr,y+py+Math.sin(a)*rr,r*(.12+R()*.12),r*(.08+R()*.08),a,0,7); g.fill(); } }); g.restore();
}
function flatClouds(g,w,h,R,{n,y0,y1,col='#ffffff',al=.92,scale=1}){
  for(let i=0;i<n;i++){ const x=R()*w, y=h*(y0+R()*(y1-y0)), L=(70+R()*170)*scale, seed=R()*1e9|0;
    let t=seed; const r2=()=>((t=(t*1664525+1013904223)>>>0)/4294967296);
    const st=cloudStamp(g,L,L*.95,(cg,cx,cy)=>puffCloud(cg,cx,cy,L,r2,Math.min(1,al*1.05)));
    thrice(w,o=>g.drawImage(st.c,x+o-st.W/2,y-st.H*.86,st.W,st.H)); }
}
// chinese hall with double eaves (image-3 / image-8 style), cx = centre, base = ground line, s = scale
function hall(g,cx,base,s,{roof='#ddb04f',roofShade='#b98a35',wall='#bf4c3b',band='#5d7f86',stone='#ece6d8'}={}){
  const plat=base-16*s;
  box(g,cx-170*s,plat,340*s,16*s,stone); box(g,cx-170*s,base-5*s,340*s,5*s,'#d8d0bf');
  for(let x=-160;x<=160;x+=20) box(g,cx+x*s-1.2*s,plat-9*s,2.4*s,9*s,'#e7e1d2'); box(g,cx-165*s,plat-8*s,330*s,2*s,'#e7e1d2');
  const colTop=plat-82*s; box(g,cx-125*s,colTop,250*s,82*s,wall);
  for(let x=-110;x<=110;x+=27.5) box(g,cx+x*s-3*s,colTop,6*s,82*s,'#a8402f',.55);
  box(g,cx-14*s,plat-48*s,28*s,48*s,'#7e2f26',.85);
  [-70,-42,42,70].forEach(x=>box(g,cx+x*s-10*s,plat-62*s,20*s,44*s,'#9e3b2e',.7));
  fpoly(g,[[cx-160*s,colTop-13*s],[cx+160*s,colTop-13*s],[cx+128*s,colTop-4*s],[cx-128*s,colTop-4*s]],'#7d4a3c'); box(g,cx-128*s,colTop-12*s,256*s,12*s,band); for(let x=-124;x<124;x+=8) box(g,cx+x*s,colTop-8*s,3*s,5*s,'#e3c66f',.55);
  const yL=colTop-10*s;
  fpoly(g,[[cx-182*s,yL-14*s],[cx-160*s,yL-2*s],[cx+160*s,yL-2*s],[cx+182*s,yL-14*s],[cx+138*s,yL-40*s],[cx-138*s,yL-40*s]],roof);
  box(g,cx-160*s,yL-6*s,320*s,4*s,roofShade,.8);
  for(let x=-130;x<=130;x+=7) box(g,cx+x*s,yL-38*s,1.2*s,32*s,roofShade,.22);
  const yM=yL-40*s; box(g,cx-108*s,yM-16*s,216*s,16*s,wall); box(g,cx-110*s,yM-21*s,220*s,6*s,band);
  const yU=yM-21*s;
  fpoly(g,[[cx-150*s,yU-12*s],[cx-130*s,yU],[cx+130*s,yU],[cx+150*s,yU-12*s],[cx+86*s,yU-50*s],[cx-86*s,yU-50*s]],roof);
  box(g,cx-130*s,yU-4*s,260*s,4*s,roofShade,.8); for(let x=-120;x<=120;x+=7) box(g,cx+x*s,yU-46*s,1.2*s,40*s,roofShade,.2);
  box(g,cx-90*s,yU-55*s,180*s,6*s,'#c99a3d'); fpoly(g,[[cx-96*s,yU-60*s],[cx-86*s,yU-60*s],[cx-86*s,yU-48*s]],'#c99a3d'); fpoly(g,[[cx+96*s,yU-60*s],[cx+86*s,yU-60*s],[cx+86*s,yU-48*s]],'#c99a3d');
}
// Temple of Heaven: three blue tiers over a red rotunda on white terraces
function rotunda(g,cx,base,s){
  [[150,12],[126,12],[102,12]].forEach(([hw,hh],i)=>{ const y=base-(i+1)*hh*s; box(g,cx-hw*s,y,hw*2*s,hh*s,i%2?'#e9e3d4':'#eee9dc'); box(g,cx-hw*s,y,hw*2*s,2*s,'#d7cfbd'); });
  let y=base-36*s;
  [[66,30,58],[52,26,46],[38,22,34]].forEach(([bw,bh,rw])=>{ box(g,cx-bw*s,y-bh*s,bw*2*s,bh*s,'#b9493b'); for(let x=-bw+6;x<bw;x+=11) box(g,cx+x*s,y-bh*s,3*s,bh*s,'#9a3a2f',.5);
    box(g,cx-bw*s,y-bh*s-5*s,bw*2*s,5*s,'#5d7f86'); y-=bh*s+5*s;
    fpoly(g,[[cx-(rw+30)*s,y+2*s],[cx+(rw+30)*s,y+2*s],[cx+(rw-6)*s,y-24*s],[cx-(rw-6)*s,y-24*s]],'#4a7088'); box(g,cx-(rw+26)*s,y-1*s,(rw+26)*2*s,3*s,'#355a72',.8);
    for(let x=-rw;x<rw;x+=6) box(g,cx+x*s,y-22*s,1.2*s,22*s,'#2f5168',.25); y-=24*s; });
  box(g,cx-4*s,y-16*s,8*s,16*s,'#d4a43f'); pill(g,cx,y-18*s,12*s,9*s,'#d9ae4a');
}
function redWall(g,x0,x1,h){ const top=h*.71, base=h*.9, w=x1-x0;
  box(g,x0,top,w,base-top,'#c64a3c'); box(g,x0,top,w,(base-top)*.25,'#b94335',.35);
  box(g,x0,base,w,h*.035,'#e9e6e0'); box(g,x0,base,w,3,'#d2cec6');
  box(g,x0,top-7,w,7,'#5c9a8a'); box(g,x0,top-9,w,2,'#3f7a6e',.6);
  box(g,x0,top-30,w,22,'#d8a443'); for(let x=x0;x<x1;x+=7) box(g,x,top-29,2,20,'#a8752b',.35);
  box(g,x0,top-36,w,7,'#c9923a'); for(let x=x0;x<x1;x+=7) pill(g,x+3.5,top-8,6,5,'#e4b85a');
  for(let x=x0+60;x<x1;x+=280) box(g,x,top+(base-top)*.1,2,(base-top)*.85,'#ad3e31',.25);
  // refinements: eave shadow, tile seams, ridge cap, plinth shading and soft weathering
  box(g,x0,top,w,5,'#8f3227',.35); box(g,x0,top-30,w,2,'#f0c86a',.5);
  for(let x=x0+3;x<x1;x+=14) box(g,x,top-36,1,6,'#9c6a25',.35);
  box(g,x0,top-38,w,2.5,'#b07c2f');
  box(g,x0,base-6,w,6,'#a93f33',.45); box(g,x0,base+h*.035-2,w,2,'#c9c4ba',.8);
  const R2=rng(77); for(let i=0;i<Math.max(6,w/60);i++){ const x=x0+R2()*w; box(g,x,top+6+R2()*(base-top-12),18+R2()*40,1+R2()*1.5,'#d8705f',.18); } }
// the leading end of the red wall: hipped cap overhang and a shaded end face
function wallEnd(g,ex,y0,h){ const top=y0+h*.71, base=y0+h*.9;
  box(g,ex-8,top-1,10,base-top+1,'#a83d31'); box(g,ex-6,base,8,h*.035,'#d9d5cd');
  fpoly(g,[[ex-20,top-6],[ex+4,top-6],[ex+4,top-1],[ex-14,top-1]],'#5c9a8a');
  fpoly(g,[[ex-22,top-6],[ex+4,top-6],[ex+4,top-36],[ex-2,top-36]],'#d8a443');
  for(let k=0;k<4;k++) box(g,ex-17+k*5,top-31+k*0,1.6,24,'#a8752b',.3);
  fpoly(g,[[ex-6,top-38],[ex+4,top-38],[ex+4,top-29],[ex-9,top-29]],'#c9923a'); }
// flat ink-pine: tapered, gently bent trunk; layered foliage pads with rounded tops and flat bottoms
function pad(g,x,y,w,hh,top,mid,low){
  const lobes=[[-.32,.1,.42],[0,-.05,.5],[.3,.08,.44],[-.12,.02,.38],[.16,-.02,.36]];
  const blob=(col,dy,sc)=>{ g.fillStyle=col; g.beginPath(); lobes.forEach(([lx,ly,lr])=>{ const cx=x+lx*w, cy=y+ly*hh+dy, rx=lr*w*sc, ry=lr*hh*1.5*sc; g.moveTo(cx+rx,cy); g.ellipse(cx,cy,rx,ry,0,Math.PI,0); }); g.rect(x-w*.62*sc,y+dy-.5,w*1.24*sc,hh*.32); g.fill(); };
  g.globalAlpha=1; blob(low,hh*.18,1); blob(mid,0,.96); blob(top,-hh*.1,.7);
}
function bushClump(g,x,base,w,h,R){ const n=Math.max(5,Math.round(w/9)), L=[];
  for(let k=0;k<n;k++){ const u=k/(n-1), xx=x-w/2+u*w+(R()-.5)*5, dome=Math.pow(Math.sin(Math.PI*(.06+.88*u)),.6), yy=base-h*(.25+.75*dome)*(.7+R()*.35), r=h*(.24+R()*.16); L.push([xx,yy,r]); }
  g.fillStyle='#4f7a52'; g.beginPath(); L.forEach(([a,b,r])=>{ g.moveTo(a+r,b+r*.3); g.ellipse(a,b+r*.3,r,r*.9,0,0,7); g.rect(a-r,b+r*.3,r*2,base-b); }); g.fill();
  g.fillStyle='#6b955f'; g.beginPath(); L.forEach(([a,b,r])=>{ g.moveTo(a+r*.82,b); g.ellipse(a,b,r*.82,r*.72,0,0,7); }); g.fill();
  g.fillStyle='#93bb7f'; L.forEach(([a,b,r])=>{ if(R()<.75){ g.beginPath(); g.ellipse(a-r*.25,b-r*.28,r*.38,r*.28,-.4,0,7); g.fill(); } });
  g.strokeStyle='rgba(40,70,46,.45)'; g.lineWidth=1; L.forEach(([a,b,r])=>{ if(R()<.6){ g.beginPath(); g.moveTo(a-r*.3,b+r*.15); g.lineTo(a,b+r*.38); g.lineTo(a+r*.3,b+r*.15); g.stroke(); } });
  g.strokeStyle='#5d8a58'; g.lineWidth=1.3; g.lineCap='round'; for(let k=0;k<Math.round(w/6);k++){ const gx=x-w/2-4+R()*(w+8), gh=3+R()*7; g.beginPath(); g.moveTo(gx,base+1); g.lineTo(gx+(R()-.5)*4,base-gh); g.stroke(); } }
function pine(g,x,base,s,R){
  const lean=(R()<.5?-1:1)*(25+R()*35)*s, top=base-158*s;
  const tx=t=>x+lean*t*t, tw=t=>(8.5-5.5*t)*s;
  g.globalAlpha=1; g.fillStyle='#7c5b45'; g.beginPath();
  for(let t=0;t<=1.001;t+=.05) g.lineTo(tx(t)-tw(t)/2,base-t*(base-top)); for(let t=1;t>=-.001;t-=.05) g.lineTo(tx(t)+tw(t)/2,base-t*(base-top)); g.closePath(); g.fill();
  const pads=[[.42,-1,62],[.55,1,70],[.68,-1,58],[.8,1,52],[.95,0,46]];
  pads.forEach(([t,side,pw],i)=>{ const by=base-t*(base-top), bx=tx(t), px=bx+side*(30+R()*22)*s+(R()-.5)*8*s, py=by-6*s;
    g.strokeStyle='#7c5b45'; g.lineCap='round'; g.lineWidth=3.2*s*(1-t*.4); g.beginPath(); g.moveTo(bx,by+8*s); g.quadraticCurveTo((bx+px)/2,by+4*s,px,py+5*s); g.stroke();
    pad(g,px,py,(pw+R()*14)*s*.78,19*s,'#82a974','#5f8b5c','#486f47'); });
}
function balustrade(g,w,y,hgt,col='#ece6d6',shade='#d4ccb8'){ const step=46;
  box(g,0,y+hgt*.25,w,hgt*.12,col); box(g,0,y+hgt*.82,w,hgt*.18,col); box(g,0,y+hgt*.37,w,hgt*.45,col,.55);
  for(let x=0;x<w;x+=step){ box(g,x,y,8,hgt,col); pill(g,x+4,y,12,9,col); box(g,x+6,y,2,hgt,shade,.6); }
  box(g,0,y+hgt-3,w,3,shade,.7);
}
function roofRow(g,w,y,R,{n,col,shade,hMin=14,hMax=26,wMin=60,wMax=140}){
  for(let i=0;i<n;i++){ const x=R()*w, bw=wMin+R()*(wMax-wMin), bh=hMin+R()*(hMax-hMin);
    thrice(w,o=>{ const cx=x+o; fpoly(g,[[cx-bw/2-8,y],[cx+bw/2+8,y],[cx+bw/2-6,y-bh],[cx-bw/2+6,y-bh]],col); box(g,cx-bw/2-8,y-2,bw+16,2,shade,.8); box(g,cx-bw/2+4,y-bh-3,bw-8,3,shade,.9); }); }
}

function greatWall(withWall,dry){ const C=dry?{f1:'#dcc08e',f2:'#d4a873',n:'#d89a5e',d1:'#efcb8c',d2:'#b8774a',b1:'#c98a52',b2:'#e2b373',e1:'#f2d69e',e2:'#a8683e'}:{f1:'#9db39c',f2:'#86a585',n:'#6f9a68',d1:'#a8c46e',d2:'#4f7d4c',b1:'#5f8f59',b2:'#86ad6a',e1:'#c6d77f',e2:'#3f6d3e'}; return [
    (g,w,h,R)=>{ for(let i=0;i<9;i++){ const x=R()*w, y=h*(.28+R()*.32), L=180+R()*260; thrice(w,o=>{ pill(g,x+o,y,L,22,'#f1d36e',.75); pill(g,x+o+L*.2,y-10,L*.5,18,'#f6df8c',.7); pill(g,x+o-L*.25,y+6,L*.4,12,'#f8f1d4',.6); }); } grain(g,w,h,1); },
    (g,w,h,R)=>{ const r=ridge(w,h,h*.7,h*.12,R,5); fpoly(g,r.pts,C.f1); const r2=ridge(w,h,h*.75,h*.08,R,6); fpoly(g,r2.pts,C.f2); grain(g,w,h,1); },
    (g,w,h,R)=>{ },
    (g,w,h,R)=>{ const r=ridge(w,h,h*.76,h*.08,R,4); fpoly(g,r.pts,C.n);
      for(let i=0;i<700;i++){ const x=R()*w, y=r.y(x)+R()*(h-r.y(x)); box(g,x,y,2,2,R()<.5?C.d1:C.d2,.5); }
      if(withWall){ gwallPath(g,w,r); GW_RIDGE={y:r.y,h}; }
      grain(g,w,h,1); },
    (g,w,h,R)=>{ for(let i=0;i<30;i++){ const x=R()*w, rr=22+R()*36; thrice(w,o=>{ pill(g,x+o,h*.99,rr*2.6,rr*1.1,C.b1); pill(g,x+o+rr*.3,h*.97,rr*1.3,rr*.5,C.b2,.8); }); }
      for(let i=0;i<900;i++) box(g,R()*w,h*.88+R()*h*.12,2,2,R()<.5?C.e1:C.e2,.45); grain(g,w,h,1); },
  ]; }
let GW_RIDGE=null;
function gwallPath(g,w,r){ const wy=x=>r.y(x)-4, th=14; g.globalAlpha=1;
  g.fillStyle='#d6ad73'; g.beginPath(); for(let x=0;x<=w;x+=4) g.lineTo(x,wy(x)-th); for(let x=w;x>=0;x-=4) g.lineTo(x,wy(x)+4); g.closePath(); g.fill();
  g.fillStyle='#a8784a'; g.beginPath(); for(let x=0;x<=w;x+=4) g.lineTo(x,wy(x)); for(let x=w;x>=0;x-=4) g.lineTo(x,wy(x)+5); g.closePath(); g.fill();
  for(let x=0;x<w;x+=9) box(g,x,wy(x)-th-4,5,5,'#c99c62');
  for(let x=w*.08;x<w;x+=w/5) gTower(g,x,wy(x)); }
function gTower(g,x,y){ box(g,x-22,y-50,44,54,'#dcb57d'); box(g,x-22,y-50,44,4,'#b98a57'); for(let k=0;k<5;k++) box(g,x-21+k*9,y-56,5,6,'#c99c62');
  box(g,x-13,y-34,6,10,'#8e6440'); box(g,x+7,y-34,6,10,'#8e6440'); box(g,x+10,y-50,12,54,'#b88b5a',.5); }
let SKIPC=false;
let SAG_SKIP=false, SAG_ON=false;
function saguaro(g,x,base,s){ if(SAG_SKIP) return; const _p=SAG_ON; SAG_ON=true; saguaro0(g,x,base,s); SAG_ON=_p; }
function saguaro0(g,x,base,s){ const c='#6fa26b', d='#5a8a58', w=12*s, H=90*s;
  g.lineCap='round'; g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.moveTo(x,base); g.lineTo(x,base-H); g.stroke();
  g.lineWidth=w*.8; g.beginPath(); g.moveTo(x,base-H*.42); g.lineTo(x-20*s,base-H*.42); g.lineTo(x-20*s,base-H*.75); g.stroke();
  g.beginPath(); g.moveTo(x,base-H*.55); g.lineTo(x+18*s,base-H*.55); g.lineTo(x+18*s,base-H*.88); g.stroke();
  g.strokeStyle=d; g.lineWidth=Math.max(.8,1.2*s); g.globalAlpha=.6; g.beginPath(); g.moveTo(x+w*.15,base); g.lineTo(x+w*.15,base-H+w*.4); g.stroke(); g.globalAlpha=1; }
function longhorn(g,x,y,s){
  const E=(cx,cy,rx,ry,col,rot=0,a=1)=>{ g.globalAlpha=a; g.fillStyle=col; g.beginPath(); g.ellipse(x+cx*s,y+cy*s,rx*s,ry*s,rot,0,7); g.fill(); g.globalAlpha=1; };
  const L=(pts,col,w)=>{ g.strokeStyle=col; g.lineWidth=w*s; g.lineCap='round'; g.lineJoin='round'; g.beginPath(); pts.forEach(([px,py],k)=>k?g.lineTo(x+px*s,y+py*s):g.moveTo(x+px*s,y+py*s)); g.stroke(); };
  E(0,27,40,4,'#8a5a3a',0,.28);                                           // shadow
  L([[-22,6],[-24,17],[-23,26]],'#4a2a1e',5); L([[16,6],[18,17],[17,26]],'#4a2a1e',5);  // far legs
  L([[-37,-4],[-41,6],[-40,16]],'#5c3426',1.6); E(-40,18,2,4,'#2a1712');                // tail + tuft
  g.fillStyle='#8a4e34'; g.beginPath(); g.roundRect(x-36*s,y-13*s,64*s,25*s,12*s); g.fill();  // body
  E(18,-12,12,7,'#8a4e34'); E(-2,6,26,6,'#6e3c28',0,.55);                               // hump, belly shade
  L([[-30,6],[-31,17],[-30,26]],'#7a4430',5.4); L([[10,6],[11,17],[10,26]],'#7a4430',5.4); // near legs
  [[-23,26],[17,26],[-30,26],[10,26]].forEach(([hx,hy])=>E(hx+.5,hy+1,3.2,1.8,'#241510'));
  E(30,-6,7,9,'#8a4e34',.5);                                                           // neck
  g.fillStyle='#7a4430'; g.beginPath(); g.roundRect(x+31*s,y-12*s,13*s,20*s,6*s); g.fill();   // head
  E(38,6,6.5,4.5,'#d9b48e'); E(36,7,1.1,.9,'#3a221a'); E(40,7,1.1,.9,'#3a221a');        // muzzle + nostrils
  E(37.5,-2,5,3,'#efe2c8',0,.9); E(34,-5,1.3,1.3,'#1e120e'); E(41,-5,1.3,1.3,'#1e120e'); // blaze + eyes
  E(27,-8,5,2.4,'#6e3c28',.4); E(48,-8,5,2.4,'#6e3c28',-.4);                           // ears
  L([[36,-12],[27,-15],[17,-16],[10,-21]],'#f4e6c4',3.4); L([[39,-12],[48,-15],[58,-16],[65,-21]],'#f4e6c4',3.4); // horns
  L([[12,-19],[10,-21]],'#5a4030',3); L([[63,-19],[65,-21]],'#5a4030',3);
  E(37.5,-12.5,4,2,'#5c3426'); }
let TREE_COL=null;
function cypress(g,x,base,s){ if(TREE_COL==='skip') return; const hh=34*s, ww=7*s; g.fillStyle=TREE_COL||'#3e5a68'; g.beginPath(); g.ellipse(x,base-hh*.55,ww,hh*.5,0,0,7); g.fill(); g.fillStyle='rgba(60,70,100,.28)'; g.beginPath(); g.moveTo(x-ww,base); g.lineTo(x+ww,base); g.lineTo(x-hh*1.2,base+hh*.12); g.closePath(); g.fill(); }
function roundTree(g,x,base,s){ if(TREE_COL==='skip') return; const r=9*s; box(g,x-1*s,base-r,2*s,r,TREE_COL||'#3e4a58'); pill(g,x,base-r*1.5,r*2.2,r*1.9,TREE_COL||'#3e5a68'); g.fillStyle='rgba(60,70,100,.28)'; g.beginPath(); g.ellipse(x-r*1.4,base+1,r*1.6,r*.25,0,0,7); g.fill(); }
// a galloping horse (optionally with a cowboy): flat shapes, a few tones, swinging legs
function horse(c,x,y,s,ph,col,rider,cow,pal){
  pal=pal||{dark:'#3e241b',light:'#8a5a42',hat:'#c79a62',shirt:'#5d7aa0',scarf:'#b8473a',blanket:'#b8473a'};
  c.save(); c.translate(x,y); c.scale(s,s); c.lineCap='round'; c.lineJoin='round';
  const b=Math.sin(ph*2)*2; c.translate(0,-b);
  const leg=(hx,hy,a1,a2,tone)=>{ c.strokeStyle=tone; c.lineWidth=4.6; c.beginPath(); c.moveTo(hx,hy); const kx=hx+Math.sin(a1)*12, ky=hy+Math.cos(a1)*12, fx=kx+Math.sin(a2)*12, fy=ky+Math.cos(a2)*12; c.lineTo(kx,ky); c.lineTo(fx,fy); c.stroke();
    c.fillStyle=pal.dark; c.beginPath(); c.ellipse(fx+1,fy+1,3,2,0,0,7); c.fill(); };
  // far legs darker
  leg(-12,-28,Math.sin(ph+.7)*.7,Math.sin(ph+.7)*.7+.4,pal.dark); leg(20,-28,Math.sin(ph+3.3)*.8,Math.sin(ph+3.3)*.8-.3,pal.dark);
  // tail
  c.strokeStyle=pal.dark; c.lineWidth=3.2; c.beginPath(); c.moveTo(-25,-38); c.quadraticCurveTo(-36,-36+Math.sin(ph)*5,-42,-26+Math.sin(ph*1.3)*3); c.stroke(); c.lineWidth=2; c.beginPath(); c.moveTo(-25,-36); c.quadraticCurveTo(-34,-30,-38,-22); c.stroke();
  // body + neck + head
  c.fillStyle=col; c.beginPath(); c.ellipse(0,-34,26,10.5,0,0,7); c.fill();
  c.beginPath(); c.moveTo(16,-41); c.quadraticCurveTo(24,-52,31,-58); c.lineTo(39,-57); c.quadraticCurveTo(45,-53,44,-49); c.lineTo(35,-47); c.quadraticCurveTo(30,-40,24,-31); c.closePath(); c.fill();
  c.fillStyle=pal.light; c.globalAlpha=.55; c.beginPath(); c.ellipse(-2,-30,20,4,0,0,7); c.fill(); c.globalAlpha=1;
  c.fillStyle=pal.dark; c.beginPath(); c.moveTo(31,-59); c.lineTo(33,-64); c.lineTo(35,-58); c.fill(); c.beginPath(); c.arc(37,-54,1.1,0,7); c.fill();
  // mane
  c.strokeStyle=pal.dark; c.lineWidth=2.2; for(let k=0;k<4;k++){ c.beginPath(); c.moveTo(29-k*3.5,-57+k*4); c.lineTo(24-k*3.5-Math.sin(ph+k)*2,-53+k*4); c.stroke(); }
  // near legs
  leg(-16,-28,Math.sin(ph)*.7,Math.sin(ph)*.7+.4,col); leg(16,-28,Math.sin(ph+2.6)*.8,Math.sin(ph+2.6)*.8-.3,col);
  if(rider){ const rb=Math.sin(ph*2+.9)*1.8; c.translate(0,rb);
    c.fillStyle=pal.blanket; c.beginPath(); c.roundRect(-11,-45,20,9,2); c.fill();
    c.fillStyle='#6b4330'; c.beginPath(); c.ellipse(-1,-45,10,3.2,0,0,7); c.fill(); c.fillRect(6,-50,2.4,5); c.strokeStyle='#3a2a20'; c.lineWidth=1; c.beginPath(); c.moveTo(1,-43); c.lineTo(2,-33); c.stroke(); c.fillStyle='#3a2a20'; c.fillRect(-.5,-33,5,1.6);
    c.strokeStyle='#5b3a2a'; c.lineWidth=1.2; c.beginPath(); c.moveTo(36,-52); c.quadraticCurveTo(22,-50,10,-58); c.stroke();
    // leg + boot
    c.strokeStyle='#4f5d73'; c.lineWidth=4.2; c.beginPath(); c.moveTo(-2,-46); c.lineTo(3,-37); c.lineTo(1,-30); c.stroke(); c.fillStyle=pal.dark; c.beginPath(); c.ellipse(3,-28.5,4,2.2,0,0,7); c.fill();
    // torso leaning forward
    c.fillStyle=pal.shirt; c.beginPath(); c.moveTo(-6,-46); c.lineTo(4,-46); c.lineTo(10,-63); c.lineTo(0,-66); c.closePath(); c.fill();
    c.strokeStyle=pal.shirt; c.lineWidth=3.4; c.beginPath(); c.moveTo(6,-60); c.lineTo(13,-55); c.lineTo(10,-58); c.stroke();
    c.fillStyle=pal.scarf; c.beginPath(); c.moveTo(1,-66); c.lineTo(10,-64); c.lineTo(5,-60); c.closePath(); c.fill(); c.beginPath(); c.moveTo(1,-65); c.lineTo(-8,-63+Math.sin(ph*1.5)*2.5); c.lineTo(-6,-60+Math.sin(ph*1.5)*2); c.closePath(); c.fill();
    c.strokeStyle='#4f5d73'; c.globalAlpha=.6; c.lineWidth=1; c.beginPath(); c.moveTo(-5,-55); c.lineTo(7,-55); c.stroke(); c.globalAlpha=1; c.fillStyle='#d9b45a'; c.fillRect(-1,-47,4,2);
    c.fillStyle='#e2b08a'; c.beginPath(); c.arc(6,-70,4.6,0,7); c.fill();
    c.fillStyle=pal.hat; c.beginPath(); c.ellipse(6,-74,10,2.4,-.12,0,7); c.fill(); c.beginPath(); c.roundRect(1,-82,10,8,[3,3,1,1]); c.fill(); c.fillStyle='#8a5a3a'; c.fillRect(1,-76.5,10,1.6);
  }
  c.restore(); }
function vgrad(g,y0,y1,c0,c1){ const gr=g.createLinearGradient(0,y0,0,y1); gr.addColorStop(0,c0); gr.addColorStop(1,c1); return gr; }
function umbrella(g,x,base){ box(g,x-1,base-60,2.4,60,'#8a7562'); const r=34;
  for(let k=0;k<6;k++){ g.fillStyle=k%2?'#f4efe6':'#d9593f'; g.beginPath(); g.moveTo(x,base-70); const a0=Math.PI+k*Math.PI/6, a1=a0+Math.PI/6; g.lineTo(x+Math.cos(a0)*r,base-60+Math.sin(a0)*r*.35); g.lineTo(x+Math.cos(a1)*r,base-60+Math.sin(a1)*r*.35); g.closePath(); g.fill(); }
  g.fillStyle='rgba(120,100,70,.18)'; g.beginPath(); g.ellipse(x+12,base,30,5,0,0,7); g.fill(); }
function treeRow2(g,w,R,n,yFn,hr,col){ const L=[]; for(let i=0;i<n;i++) L.push([R()*w,hr[0]+R()*(hr[1]-hr[0])]);
  L.forEach(([x,ht])=>thrice(w,o=>{ const b=yFn(x), X=x+o; g.fillStyle=col; g.beginPath(); g.moveTo(X,b-ht); for(let k=1;k<=6;k++){ const t=k/6, ww=ht*.22*t; g.lineTo(X+ww,b-ht+ht*t-ht*.05); g.lineTo(X+ww*.55,b-ht+ht*t); } for(let k=6;k>=1;k--){ const t=k/6, ww=ht*.22*t; g.lineTo(X-ww*.55,b-ht+ht*t); g.lineTo(X-ww,b-ht+ht*t-ht*.05); } g.closePath(); g.fill(); box(g,X-1,b-ht*.05,2,ht*.08,col); })); }
function fireweed(g,x,base,ht,R){ g.strokeStyle='#5c8a4e'; g.lineWidth=2.2; g.beginPath(); g.moveTo(x,base); g.lineTo(x,base-ht); g.stroke();
  for(let k=0;k<26;k++){ const t=k/26, y=base-ht*.35-t*ht*.68, ww=(1-t)*7+2; g.fillStyle=['#e69ab4','#f2b9cc','#c9739a'][k%3]; g.beginPath(); g.ellipse(x+(R()-.5)*ww*1.6,y,2.6,2.2,0,0,7); g.fill(); } }
function ocean(dusk,shore){ const C=dusk?{far:'#8a8fcb',mid:'#7a82c0',deep:'#5c66a8',dab:['#8e94d0','#a7a9dc','#6a73b2','#d9c3d6'],cl:['#fde3c2','#f5c39c','#d9a08c'],isl:'#5a5f8e',edge:'#7f86c3'}:
                                         {far:'#cfe0ee',mid:'#a9c8e6',deep:'#4f82c0',dab:['#7fa6d6','#a9c6e6','#5d8cc6','#eef4f8'],cl:['#ffffff','#f3f5f4','#c4d6e8'],isl:'#8fb39a',edge:'#f3efe2'};
  return [
    (g,w,h,R)=>{ // smaller summer cumulus spaced along the horizon
      const n=7; for(let i=0;i<n;i++){ const x=w*(i+.5)/n+(R()-.5)*w*.04, y=h*(.665+R()*.03), sc=.42+R()*.28;
        const P=[...Array(13)].map((_,k)=>{ const u=(k/12-.5); return [u*240*sc+(R()-.5)*26*sc,-(1-Math.abs(u)*1.55)*125*sc*R()-8*sc,(22+R()*30)*sc*(1-Math.abs(u)*.35)]; });
        const D=[...Array(46)].map(()=>{ const p=P[Math.floor(R()*P.length)], a=-Math.PI*(.12+R()*.76); return [p[0]+Math.cos(a)*p[2]*.92,p[1]+Math.sin(a)*p[2]*.92,p[2]*(.1+R()*.12),a,.18+R()*.3]; });
        const W=[...Array(12)].map(()=>[(R()-.5)*250*sc,-R()*70*sc,12+R()*22,.25+R()*.3]);
        const st=cloudStamp(g,260*sc,330*sc,(g,X,y)=>{
          const pass=(X,col,a,blur,k,dx,dy)=>{ g.save(); g.beginPath(); g.rect(X-300*sc,y-300*sc,600*sc,300*sc+6*sc); g.clip(); g.globalAlpha=a; g.fillStyle=col; g.beginPath();
          P.forEach(([px,py,r])=>{ const cx=X+px+dx*r, cy=y+py+dy*r; g.moveTo(cx+r*k,cy); g.ellipse(cx,cy,r*k,r*k*.94,0,0,7); }); g.fill(); g.restore(); };
          g.save(); g.globalAlpha=.6; g.fillStyle=C.cl[2]; g.beginPath(); g.ellipse(X,y+3*sc,135*sc,15*sc,0,0,7); g.fill(); g.restore();
          pass(X,C.cl[2],.62,2.4,1.18,0,.05);                 // shaded body, the sky shows through a little
          pass(X,C.cl[1],.78,2,1.02,-.06,-.1);           // mid tone
          pass(X,C.cl[0],.82,2.4,.72,-.18,-.3);          // sunlit crowns
          pass(X,'#ffffff',.5,2.6,.34,-.28,-.44);        // brightest cores
          g.save(); g.fillStyle=C.cl[0]; D.forEach(([dx,dy,r,a,al])=>{ g.globalAlpha=al*.7; g.beginPath(); g.ellipse(X+dx,y+dy,r*1.3,r*.9,a,0,7); g.fill(); }); g.restore();
          }); thrice(w,o=>g.drawImage(st.c,x+o-st.W/2,y-st.H*.86,st.W,st.H)); }
      for(let i=0;i<10;i++){ const x=R()*w, y=h*(.3+R()*.25); thrice(w,o=>pill(g,x+o,y,60+R()*90,6,C.cl[0],.55)); }
      grain(g,w,h,.6); },
    (g,w,h,R)=>{ const hz=h*.7; box(g,0,hz,w,h*.06,C.far); box(g,0,hz,w,2,C.edge,.8);
      grain(g,w,h,.8); },
    (g,w,h,R)=>{ const y=h*.74; g.fillStyle=vgrad(g,y,h,C.far,C.deep); g.fillRect(0,y,w,h-y); g.fillStyle=vgrad(g,y,h*.86,C.far,C.mid); g.globalAlpha=.6; g.fillRect(0,y,w,h*.12); g.globalAlpha=1;
      for(let i=0;i<1500;i++){ const t=R(), yy=y+(h-y)*t, rw=3+t*26*R(); thrice(w,o=>pill(g,R()*w+o,yy,rw,rw*.16,C.dab[i%4],.5)); }
      grain(g,w,h,.8); },
    shore?(g,w,h,R)=>{ const top=h*.765; // a strip of beach in front of the water, foam along its edge
      const r=ridge(w,h,top,h*.012,R,5); fpoly(g,r.pts,'#efe0bc');
      g.strokeStyle='#f9fbfa'; g.lineWidth=5; g.lineCap='round'; g.beginPath(); r.pts.slice(0,-2).forEach((p,i)=>i?g.lineTo(p[0],p[1]-1):g.moveTo(p[0],p[1]-1)); g.stroke();
      g.globalAlpha=.5; g.lineWidth=2.5; g.beginPath(); r.pts.slice(0,-2).forEach((p,i)=>i?g.lineTo(p[0],p[1]-7+Math.sin(p[0]*.03)*2):g.moveTo(p[0],p[1]-7)); g.stroke(); g.globalAlpha=1;
      fpoly(g,r.pts.slice(0,-2).map(p=>[p[0],p[1]+3]).concat([[w,top+16],[0,top+16]]),'#d9c79f',.6);
      for(let i=0;i<30;i++){ const x=R()*w, yy=top+12+R()*(h-top-14); thrice(w,o=>pill(g,x+o,yy,80+R()*200,3+R()*5,R()<.5?'#e3cfa3':'#f7ecd2',.8)); }
      for(let i=0;i<2;i++){ const x=w*(.25+i*.5)+R()*80; thrice(w,o=>umbrella(g,x+o,h*.95)); }
      grain(g,w,h,.9); }
    :(g,w,h,R)=>{ for(let i=0;i<70;i++){ const x=R()*w, y=h*(.82+R()*.18), L=40+R()*90; thrice(w,o=>pill(g,x+o,y,L,4,C.dab[3],.6)); } },
    (g,w,h,R)=>{ },
  ]; }
function fieldsPaint(S){ const LC=S?'#e6d2a6':'#4f5576'; return [
    (g,w,h,R)=>{ // low sun and warm haze
      const sx=w*.55, sy=h*.655; let gr=g.createRadialGradient(sx,sy,0,sx,sy,h*.4); gr.addColorStop(0,'rgba(255,206,110,.85)'); gr.addColorStop(1,'rgba(255,206,110,0)'); g.fillStyle=gr; g.fillRect(sx-h*.4,sy-h*.4,h*.8,h*.8);
      pill(g,sx,sy,h*.13,h*.13,'#f9c35f'); for(let i=0;i<5;i++){ const x=R()*w; thrice(w,o=>pill(g,x+o,h*(.6+R()*.08),260+R()*200,18,'#f7cf96',.45)); }
      grain(g,w,h,.8); },
    (g,w,h,R)=>{ const r=ridge(w,h,h*.665,h*.035,R,6); fpoly(g,r.pts,S?'#e5cfa2':'#c9aec2'); const r2=ridge(w,h,h*.68,h*.02,R,5); fpoly(g,r2.pts,S?'#dcc496':'#ad9ab8'); grain(g,w,h,.9); },
    (g,w,h,R)=>{ let y=h*.685, rh=h*.018; const cols=S?['#ecd7a8','#e3c993','#efddb3','#e6cf9c','#dcc48c','#f0dfb8']:['#f0cf6e','#a9b86c','#eba965','#f4dd94','#93a964','#e8c062'];
      while(y<h){ let x=0; const sl=.4+(y-h*.68)/h*4;
        while(x<w){ const pw=Math.min(w-x,60+R()*180), c=cols[Math.floor(R()*cols.length)];
          thrice(w,o=>{ const X=x+o; fpoly(g,[[X,y],[X+pw+.6,y],[X+pw+.6-rh*sl,y+rh],[X-rh*sl,y+rh]],c); g.globalAlpha=.32; g.fillStyle=LC; g.beginPath(); g.moveTo(X+pw,y); g.lineTo(X+pw+1.4,y); g.lineTo(X+pw-rh*sl+1.4,y+rh); g.lineTo(X+pw-rh*sl,y+rh); g.fill(); g.globalAlpha=1; }); x+=pw; }
        box(g,0,y+rh-1,w,1.2,LC,.3); y+=rh; rh*=1.45; }
      for(let i=0;i<12;i++){ const x=R()*w, y=h*(.7+R()*.14), s=(y/h-.66)*8; TREE_COL=S?'skip':null; thrice(w,o=>R()<.55?cypress(g,x+o,y,s):roundTree(g,x+o,y,s)); TREE_COL=null; }
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ const y=h*.95; for(let x=0,i=0;x<w;i++){ const pw=240+R()*260; fpoly(g,[[x,y],[x+pw,y],[x+pw-30,h+2],[x-30,h+2]],S?(i%2?'#efe0bc':'#e6d2a8'):(i%2?'#f2d784':'#a9bb6e')); box(g,x+pw-1,y,1.4,h-y,LC,.3); x+=pw; }
      box(g,0,y,w,1.4,LC,.3); grain(g,w,h,.9); },
    (g,w,h,R)=>{ },
   ]; }
function plaza(g,x,y,hw,H){ fpoly(g,[[x-hw-14,y],[x+hw+14,y],[x+hw+30,H],[x-hw-30,H]],'#2a2d5c'); box(g,x-hw-14,y,hw*2+28,4,'#4a4f8a'); box(g,x-hw-14,y+4,hw*2+28,2,'#e9ecf6',.5);
  for(let k=-2;k<=2;k++) pill(g,x+k*hw*.45,y+16,26,5,'#ffd890',.18); }
function chiSign(g,x,base){ // Chicago Theatre: cream façade, arched window, vertical sign at the left, marquee
  const L=x-30, R=x+110, top=base-205;
  box(g,L,top,R-L,base-top+60,'#3f3e5c'); box(g,R-14,top,14,base-top+60,'#2f2e48'); box(g,L-4,top-6,R-L+8,10,'#55536f'); box(g,L,top+4,R-L,3,'#2c2b44');
  for(let k=0;k<5;k++){ box(g,L+12+k*22,top+12,12,14,k%2?'#f2d47a':'#6f7290'); box(g,L+10+k*22,top+10,16,3,'#55536f'); }
  box(g,L,top+32,R-L,4,'#2c2b44'); for(let k=0;k<6;k++) box(g,L+8+k*20,top+40,10,10,k%3?'#f2d47a':'#6f7290');
  const ax=x+40, aw=58, ay=base-128; g.fillStyle='#4f4d6c'; g.beginPath(); g.moveTo(ax-aw/2-6,base-36); g.lineTo(ax-aw/2-6,ay); g.arc(ax,ay,aw/2+6,Math.PI,0); g.lineTo(ax+aw/2+6,base-36); g.closePath(); g.fill();
  g.fillStyle='#8a6a4a'; g.beginPath(); g.moveTo(ax-aw/2,base-36); g.lineTo(ax-aw/2,ay); g.arc(ax,ay,aw/2,Math.PI,0); g.lineTo(ax+aw/2,base-36); g.closePath(); g.fill();
  g.strokeStyle='rgba(60,40,30,.5)'; g.lineWidth=1.2; for(let k=1;k<4;k++){ g.beginPath(); g.moveTo(ax-aw/2+k*aw/4,ay-aw/2+4); g.lineTo(ax-aw/2+k*aw/4,base-36); g.stroke(); } for(let yy=ay;yy<base-36;yy+=16){ g.beginPath(); g.moveTo(ax-aw/2,yy); g.lineTo(ax+aw/2,yy); g.stroke(); }
  g.beginPath(); g.arc(ax,ay+6,12,0,7); g.stroke();
  // vertical sign
  const sx=x-36, sw=34, sy=base-235, sh=190; const gl=g.createRadialGradient(sx,sy+sh/2,10,sx,sy+sh/2,140); gl.addColorStop(0,'rgba(255,190,110,.35)'); gl.addColorStop(1,'rgba(255,190,110,0)'); g.fillStyle=gl; g.fillRect(sx-140,sy-60,280,sh+120);
  box(g,sx-sw/2+5,sy+4,sw,sh,'#6a3248'); g.fillStyle='#e0a14a'; g.beginPath(); g.roundRect(sx-sw/2-3,sy-3,sw+6,sh+6,6); g.fill(); g.fillStyle='#c63f2e'; g.beginPath(); g.roundRect(sx-sw/2,sy,sw,sh,5); g.fill();
  g.fillStyle='#e0a14a'; g.beginPath(); g.moveTo(sx-sw/2-4,sy-2); g.quadraticCurveTo(sx,sy-18,sx+sw/2+4,sy-2); g.closePath(); g.fill();
  g.fillStyle='#fff6e6'; g.font='800 21px "Outfit", sans-serif'; g.textAlign='center'; g.textBaseline='middle'; 'CHICAGO'.split('').forEach((ch,i)=>g.fillText(ch,sx,sy+16+i*26.5));
  // marquee
  const mx0=x-60, mx1=x+100, my=base-44; g.fillStyle='#e8b64a'; g.beginPath(); g.moveTo(mx0+20,my); g.quadraticCurveTo(mx0+40,my-14,x+20,my-12); g.quadraticCurveTo(mx1-40,my-14,mx1-20,my); g.closePath(); g.fill();
  pill(g,x+20,my-14,22,22,'#e8b64a'); pill(g,x+20,my-14,14,14,'#4f8fa8');
  g.fillStyle='#fff6e6'; g.font='800 10px "Outfit", sans-serif'; g.fillText('CHICAGO',x+20,my-26);
  box(g,mx0,my,mx1-mx0,24,'#c63f2e'); box(g,mx0+4,my+4,mx1-mx0-8,16,'#f6f0e4'); for(let k=0;k<10;k++) box(g,mx0+k*(mx1-mx0)/10,my+24,(mx1-mx0)/10-2,6,'#f2d14a');
  box(g,x-30,my+30,R-x+30,base-my+30,'#4a4060'); for(let k=0;k<5;k++) box(g,x-24+k*26,my+36,18,base-my+20,'#f0c878',.55); }
function bean(g,x,base){ const W=120, H=56, cy=base-H/2-4;
  const gr=g.createLinearGradient(0,cy-H/2,0,cy+H/2); gr.addColorStop(0,'#c9c3e6'); gr.addColorStop(.45,'#6c6aa8'); gr.addColorStop(.6,'#2a2b58'); gr.addColorStop(1,'#8a7fb8');
  g.fillStyle=gr; g.beginPath(); g.moveTo(x-W/2,cy+H*.25); g.bezierCurveTo(x-W/2,cy-H*.6,x+W/2,cy-H*.6,x+W/2,cy+H*.25); g.bezierCurveTo(x+W/2,cy+H*.5,x+W*.3,cy+H*.5,x+W*.18,cy+H*.38); g.quadraticCurveTo(x,cy+H*.15,x-W*.18,cy+H*.38); g.bezierCurveTo(x-W*.3,cy+H*.5,x-W/2,cy+H*.5,x-W/2,cy+H*.25); g.fill();
  g.fillStyle='rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x-W*.18,cy-H*.22,W*.22,H*.06,-.1,0,7); g.fill(); }
function xmasTree(g,x,base,R){ const H=150, W=112;
  const gl=g.createRadialGradient(x,base-H*.5,10,x,base-H*.5,150); gl.addColorStop(0,'rgba(255,220,140,.4)'); gl.addColorStop(1,'rgba(255,220,140,0)'); g.fillStyle=gl; g.fillRect(x-150,base-H-100,300,H+150);
  box(g,x-7,base-12,14,12,'#5a3a2a');
  // four tiers with scalloped, two-tone branch tips
  for(let t=0;t<4;t++){ const ty=base-H+t*H*.22, tw=W*(.36+t*.22), by=ty+H*.34;
    fpoly(g,[[x,ty],[x+tw/2,by],[x-tw/2,by]],'#2a6e52'); fpoly(g,[[x,ty],[x+tw/2,by],[x+tw*.05,by]],'#1f5a44',.55);
    for(let k=0;k<7;k++){ const px=x-tw/2+tw*(k+.5)/7; pill(g,px,by-1,tw/7+2,7,k%2?'#2f7a5a':'#3a8a66'); } }
  // light garlands
  g.lineWidth=1.3; for(let t=0;t<4;t++){ const y0=base-H*.82+t*H*.2, ww=W*(.2+t*.2); g.strokeStyle='rgba(255,236,170,.75)'; g.beginPath(); g.moveTo(x-ww/2,y0); g.quadraticCurveTo(x,y0+H*.1,x+ww/2,y0+H*.04); g.stroke();
    for(let k=0;k<=8;k++){ const u=k/8, px=(1-u)*(1-u)*(x-ww/2)+2*(1-u)*u*x+u*u*(x+ww/2), py=(1-u)*(1-u)*y0+2*(1-u)*u*(y0+H*.1)+u*u*(y0+H*.04); pill(g,px,py,3,3,'#fff1b8'); } }
  // baubles with highlights
  const cols=['#f2cf5a','#e95a6a','#5ab4e6','#f49a3a','#f6f0e6','#e98ab8','#b38ae6'];
  for(let i=0;i<55;i++){ const t=R(), yy=base-H*.88+t*H*.8, ww=W*(.1+t*.42), xx=x+(R()-.5)*ww*1.5, r=2.5+R()*3.5; pill(g,xx,yy,r*2,r*2,cols[i%7]); pill(g,xx-r*.35,yy-r*.35,r*.6,r*.6,'#ffffff',.8); }
  // presents
  [[-34,'#c94a4a','#f2d47a'],[-14,'#3f7fc0','#f6f0e6'],[22,'#e8b64a','#c94a4a'],[40,'#7a4fa6','#f2d47a']].forEach(([dx,c,rb],i)=>{ const bw=16+i%2*6, bh=12+i%3*3; box(g,x+dx-bw/2,base-bh,bw,bh,c); box(g,x+dx-1.5,base-bh,3,bh,rb); box(g,x+dx-bw/2,base-bh*.55,bw,2.5,rb); });
  // star
  const sg=g.createRadialGradient(x,base-H-6,0,x,base-H-6,34); sg.addColorStop(0,'rgba(255,246,200,.8)'); sg.addColorStop(1,'rgba(255,246,200,0)'); g.fillStyle=sg; g.fillRect(x-34,base-H-40,68,68);
  g.fillStyle='#fff3c4'; g.beginPath(); for(let k=0;k<10;k++){ const a=k/10*6.283-Math.PI/2, r=k%2?6:15; g.lineTo(x+Math.cos(a)*r,base-H-6+Math.sin(a)*r); } g.closePath(); g.fill(); }
function snowPine(g,x,base,ht,col){ for(let t=0;t<4;t++){ const ty=base-ht+t*ht*.22, tw=ht*(.18+t*.12), by=ty+ht*.32; fpoly(g,[[x,ty],[x+tw,by],[x-tw,by]],col); fpoly(g,[[x,ty],[x+tw*.6,ty+ht*.12],[x+tw*.2,ty+ht*.1],[x-tw*.2,ty+ht*.13],[x-tw*.6,ty+ht*.12]],'#f6f8fb'); pill(g,x,by-1,tw*2,4,'#f6f8fb',.9); } box(g,x-2,base-ht*.08,4,ht*.08,'#5a4638'); }
function snowTree(g,x,base,ht){ box(g,x-2.5,base-ht*.5,5,ht*.5,'#6b5a4c'); pill(g,x,base-ht*.7,ht*.7,ht*.55,'#ffffff'); pill(g,x-ht*.15,base-ht*.62,ht*.4,ht*.3,'#e3e9f2',.8); pill(g,x+ht*.1,base-ht*.82,ht*.4,ht*.25,'#ffffff'); }
function bareTree(g,x,base,ht){ g.strokeStyle='#8a8e9e'; g.lineCap='round'; g.lineWidth=2; g.beginPath(); g.moveTo(x,base); g.lineTo(x,base-ht); for(let k=0;k<4;k++){ const y=base-ht*(.4+k*.15), d=k%2?1:-1; g.moveTo(x,y); g.lineTo(x+d*ht*.3,y-ht*.2); } g.stroke(); }
function lamp(g,x,base,ht){ box(g,x-1.6,base-ht,3.2,ht,'#3e4560'); box(g,x-6,base-ht-10,12,10,'#3e4560'); const gl=g.createRadialGradient(x,base-ht-5,0,x,base-ht-5,26); gl.addColorStop(0,'rgba(255,214,140,.55)'); gl.addColorStop(1,'rgba(255,214,140,0)'); g.fillStyle=gl; g.fillRect(x-26,base-ht-31,52,52); box(g,x-4,base-ht-8,8,6,'#ffe2a6'); box(g,x-7,base-ht-12,14,3,'#f6f8fb'); }
function snowHouse(g,x,base,bw,bh,col,R){ const top=base-bh, roof=R(), dark=col==='#4f5f86';
  box(g,x,top,bw,bh,col); box(g,x+bw-8,top,8,bh,'#000',.08);
  if(roof<.4){ fpoly(g,[[x-5,top+2],[x+bw/2,top-bh*.38],[x+bw+5,top+2]],'#3e3f58'); fpoly(g,[[x-5,top+2],[x+bw/2,top-bh*.38],[x+bw/2,top-bh*.38+7],[x+2,top+7]],'#f6f8fb'); fpoly(g,[[x+bw+5,top+2],[x+bw/2,top-bh*.38],[x+bw/2,top-bh*.38+7],[x+bw-2,top+7]],'#e3e9f2'); box(g,x+bw*.7,top-bh*.3,9,18,'#7a5a4c'); box(g,x+bw*.7-1,top-bh*.3-4,11,5,'#f6f8fb'); }
  else if(roof<.7){ const st=4; for(let k=0;k<st;k++){ const sw=bw*(1-k*.22), sx=x+(bw-sw)/2, sy=top-k*9; box(g,sx,sy-9,sw,9,col); box(g,sx-1,sy-12,sw+2,4,'#f6f8fb'); } }
  else { box(g,x-3,top-6,bw+6,6,'#3e3f58'); box(g,x-4,top-10,bw+8,6,'#f6f8fb'); for(let k=0;k<4;k++) pill(g,x+bw*(.15+k*.23),top-4,6,8,'#f6f8fb'); }
  const cols=Math.max(2,Math.floor(bw/22)), rows=Math.max(2,Math.floor(bh/28));
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ const wx=x+bw*(c+.5)/cols-5, wy=top+10+r*(bh-30)/rows; box(g,wx,wy,10,14,R()<.75?'#ffd98a':'#9fb2cc'); box(g,wx-1,wy+14,12,2,'#f6f8fb'); }
  box(g,x+bw/2-7,base-20,14,20,dark?'#2c3352':'#5a3e38'); box(g,x+bw/2-9,base-23,18,3,'#f6f8fb'); }
function uHall(g,x,base){ const W=230, H=110, top=base-H; box(g,x-W/2,top,W,H,'#b4553f'); for(let yy=top+6;yy<base;yy+=6) box(g,x-W/2,yy,W,1,'#8f3f30',.25);
  for(let r=0;r<2;r++) for(let c=0;c<6;c++){ const wx=x-W/2+18+c*37, wy=top+18+r*42; box(g,wx,wy,16,26,'#6f8a9a'); pill(g,wx+8,wy,16,10,'#6f8a9a'); box(g,wx-2,wy+26,20,3,'#eae2d6'); }
  box(g,x-W/2-6,top-8,W+12,10,'#eae2d6'); box(g,x-70,top-26,140,20,'#e2d9cb'); fpoly(g,[[x-82,top-26],[x,top-58],[x+82,top-26]],'#d9cfc0'); fpoly(g,[[x-86,top-26],[x,top-60],[x,top-54],[x-76,top-27]],'#f6f8fb');
  g.fillStyle='#8f8576'; g.font='700 11px "Outfit", sans-serif'; g.textAlign='center'; g.fillText('UNIVERSITY',x,top-12);
  [-54,-22,22,54].forEach(dx=>{ box(g,x+dx-5,top-6,10,H+6,'#efe8dc'); box(g,x+dx-7,top-6,14,4,'#e2d9cb'); box(g,x+dx-7,base-6,14,6,'#e2d9cb'); });
  box(g,x-11,base-34,22,34,'#8a5a3a'); pill(g,x,base-34,22,14,'#6f8a9a'); box(g,x-W/2,base-4,W,4,'#d9cfc0'); box(g,x-W/2-6,top-12,W+12,5,'#f6f8fb'); }
function burton(g,x,base){ const W=78, H=118, top=base-H; box(g,x-W/2,top,W,H,'#c06a4c'); for(let yy=top+14;yy<base;yy+=22) box(g,x-W/2,yy,W,4,'#efd9c2');
  for(let r=0;r<3;r++) for(let c=0;c<2;c++) box(g,x-W/2+16+c*30,top+20+r*28,14,14,'#7f98a8');
  box(g,x-W/2-4,top-6,W+8,8,'#c06a4c'); box(g,x-W/2-4,top-10,W+8,5,'#f6f8fb'); box(g,x-1.5,top-30,3,26,'#8a8a8a');
  box(g,x-W/2-60,base-90,60,90,'#b8603f'); box(g,x+W/2,base-80,70,80,'#b8603f'); for(let k=0;k<3;k++){ box(g,x-W/2-52+k*18,base-70,10,18,'#7f98a8'); box(g,x+W/2+10+k*20,base-62,12,18,'#7f98a8'); }
  box(g,x-W/2-62,base-94,64,5,'#f6f8fb'); box(g,x+W/2-2,base-84,74,5,'#f6f8fb'); }
function lawQuad(g,x,base){ const W=260, H=80, top=base-H; box(g,x-W/2,top,W,H,'#ddd0b4');
  fpoly(g,[[x-W/2-4,top],[x-W/2+30,top-34],[x+W/2-30,top-34],[x+W/2+4,top]],'#3e5f9e'); fpoly(g,[[x-W/2-4,top],[x-W/2+30,top-34],[x+W/2-30,top-34],[x+W/2-26,top-30],[x-W/2+28,top-30],[x-W/2+2,top-2]],'#f6f8fb',.9);
  for(let c=0;c<9;c++){ const ax=x-W/2+14+c*27; box(g,ax,base-34,16,34,'#8c7d64'); pill(g,ax+8,base-34,16,14,'#8c7d64'); box(g,ax+2,top+12,12,14,'#3e5f9e'); }
  const tw=44; box(g,x-tw/2,top-60,tw,H+60,'#e6d9bd'); for(let k=0;k<5;k++) box(g,x-tw/2+k*10,top-66,6,7,'#e6d9bd'); box(g,x-9,top-40,18,34,'#3e5f9e'); pill(g,x,top-40,18,14,'#3e5f9e'); box(g,x-tw/2-2,top-62,tw+4,3,'#f6f8fb'); }
function brickHall(g,x,base){ const W=120, H=90, top=base-H; box(g,x-W/2,top,W,H,'#b4553f'); fpoly(g,[[x-W/2-6,top],[x,top-24],[x+W/2+6,top]],'#5d6070'); fpoly(g,[[x-W/2-6,top],[x,top-24],[x,top-19],[x-W/2,top+1]],'#f6f8fb'); for(let r=0;r<2;r++) for(let c=0;c<4;c++) box(g,x-W/2+12+c*27,top+14+r*34,14,22,'#7f98a8'); }
function mBoard(g,x,base){ const W=118, H=58, top=base-30-H;
  for(let k=0;k<5;k++) box(g,x-W/2+8+k*(W-16)/4-3,base-32,6,32,'#eef1f6'); box(g,x-W/2,base-34,W,4,'#eef1f6'); box(g,x-W/2,base-14,W,3,'#eef1f6');
  box(g,x-W/2,top,W,H,'#2a4a8c'); box(g,x-W/2+3,top+3,W-6,H-6,'#304f94',.6); for(let i=0;i<6;i++) pill(g,x-W/2+10+i*19,top+8+(i%3)*14,22,12,'#22407e',.35);
  g.fillStyle='#f2c03e'; g.beginPath(); const m=[[-30,-20],[-12,-20],[0,-4],[12,-20],[30,-20],[30,-12],[24,-12],[24,12],[30,12],[30,20],[10,20],[10,12],[15,12],[15,-2],[0,14],[-15,-2],[-15,12],[-10,12],[-10,20],[-30,20],[-30,12],[-24,12],[-24,-12],[-30,-12]];
  m.forEach(([dx,dy],i)=>i?g.lineTo(x+dx,top+H/2+dy):g.moveTo(x+dx,top+H/2+dy)); g.closePath(); g.fill();
  box(g,x-W/2-2,top-4,W+4,5,'#f6f8fb'); [-W/2-8,W/2+8].forEach(dx=>{ box(g,x+dx-1,base-46,2,46,'#3e4560'); pill(g,x+dx,base-48,9,9,'#f6f8fb'); }); }
function pennant(g,x,y){ g.fillStyle='#1f2f5a'; g.beginPath(); g.moveTo(x,y); g.lineTo(x+34,y+6); g.lineTo(x,y+12); g.closePath(); g.fill(); g.fillStyle='#f2c94c'; g.font='700 9px "Outfit", sans-serif'; g.textAlign='left'; g.textBaseline='middle'; g.fillText('M',x+3,y+6.5); }
function student(g,x,y,R){ const c=['#2f4e8a','#c9584a','#e8c25a','#4f7a5a','#7a5a9a'][Math.floor(R()*5)]; pill(g,x,y,10,3,'#c8d2e0',.6); box(g,x-3,y-20,6,13,c); box(g,x-3,y-8,2.4,8,'#2b3040'); box(g,x+.6,y-8,2.4,8,'#2b3040'); pill(g,x,y-24,6,6,'#e2b08a'); box(g,x-3.4,y-27,6.8,2.6,R()<.5?'#2b2b33':'#f2c94c'); }
const SCENES=[
 { name:'Station', events:'poles', bird:'#56647a',
   paint:[
    (g,w,h,R)=>{ flatClouds(g,w,h,R,{n:15,y0:.26,y1:.66}); },
    (g,w,h,R)=>{ const hz=h*.83; box(g,0,hz,w,h-hz,'#dfe2d6');
      for(let i=0;i<34;i++){ const x=R()*w, bw=70+R()*100, bh=3+R()*5; thrice(w,o=>pill(g,x+o,hz,bw,bh*2,R()<.5?'#c3cfc6':'#b8c7bf')); }
      for(let i=0;i<7;i++){ const x=R()*w, bw=14+R()*22, bh=16+R()*26; thrice(w,o=>box(g,x+o,hz-bh,bw,bh,'#c9d3d6')); }
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ },
    (g,w,h,R)=>{ const y=h*.9; box(g,0,y,w,h-y,'#d7d2c8'); box(g,0,y,w,3,'#c4beb2');
      for(let i=0;i<500;i++) box(g,R()*w,y+4+R()*(h-y-4),2+R()*3,1.5+R()*2,R()<.5?'#c0b9ad':'#e6e1d7',.8);
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ },
   ]},
 { name:'Red wall', events:'none', cap:'wall',
   paint:[
    (g,w,h,R)=>{ flatClouds(g,w,h,R,{n:6,y0:.28,y1:.5,al:.7,scale:.8}); },
    (g,w,h,R)=>{ },
    (g,w,h,R)=>{ },
    (g,w,h,R)=>{ // halls and pines behind the wall travel with the wall, so nothing emerges on its own
      for(let i=0;i<3;i++){ const x=w*(.15+i*.33+R()*.08), bw=200+R()*120; thrice(w,o=>{ const cx=x+o, y=h*.7; box(g,cx-bw/2+10,y-20,bw-20,26,'#b9493b');
        fpoly(g,[[cx-bw/2-14,y-14],[cx+bw/2+14,y-14],[cx+bw/2-30,y-52],[cx-bw/2+30,y-52]],'#d6a548'); for(let x2=-bw/2;x2<bw/2;x2+=7) box(g,cx+x2,y-50,1.2,34,'#a8772c',.25);
        box(g,cx-bw/2+24,y-58,bw-48,6,'#c08f39'); }); }
            [[.1,1.05],[.46,.95],[.6,1.1],[.83,1]].forEach(([fx,sc],k)=>thrice(w,o=>pine(g,w*fx+o,h*.9,sc,rng(700+k))));
      redWall(g,0,w,h);
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ const y=h*.935; box(g,0,y,w,h-y,'#cfd1d5'); for(let x=0;x<w;x+=34) box(g,x,y,1,h-y,'#bfc2c7',.6); for(let yy=y+8;yy<h;yy+=11) box(g,0,yy,w,1,'#bfc2c7',.6); grain(g,w,h,.9); },
   ]},
 { name:'Palace', events:'none',
   paint:[
    (g,w,h,R)=>{ for(let i=0;i<6;i++){ const x=R()*w, y=h*(.3+R()*.3); thrice(w,o=>pill(g,x+o,y,220+R()*240,10,'#ffffff',.45)); } },
    (g,w,h,R)=>{ },
    (g,w,h,R)=>{ },
    (g,w,h,R)=>{ // halls behind the wall ride on the wall's own layer, whole, never wrapping across a tile edge
      { const y=h*.74, R2=rng(4242); for(let i=0;i<9;i++){ const x=w*(.1+R2()*.8), s=.34+R2()*.12; hall(g,x,y,s); }
        box(g,w*.06,y-12,w*.88,12,'#c95a45',.9); box(g,w*.06,y-14,w*.88,3,'#d8ac4c'); }
      redWall(g,0,w,h); const base=h*.935;
      hall(g,w*.22,base,.95); rotunda(g,w*.7,base,1.05);
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ const y=h*.935; box(g,0,y,w,h-y,'#cfd1d5'); for(let x=0;x<w;x+=34) box(g,x,y,1,h-y,'#bfc2c7',.6); for(let yy=y+8;yy<h;yy+=11) box(g,0,yy,w,1,'#bfc2c7',.6); grain(g,w,h,.9); },
   ]},
 { name:'Lanterns', events:'none',
   paint:[
    (g,w,h,R)=>{ for(let i=0;i<8;i++){ const x=R()*w, y=h*(.3+R()*.35); thrice(w,o=>{ pill(g,x+o,y,200,16,'#ffffff',.55); pill(g,x+o+50,y-9,90,14,'#ffffff',.45); }); } },
    (g,w,h,R)=>{ for(let i=0;i<9;i++){ const x=R()*w, r=26+R()*26; thrice(w,o=>{ pill(g,x+o,h*.78-r*.5,r*2.4,r*1.7,'#b9c9a8',.75); pill(g,x+o+r*.3,h*.78-r*.8,r*1.3,r*.9,'#cad7b9',.7); }); }
      roofRow(g,w,h*.8,R,{n:26,col:'#d9cfc6',shade:'#c4b8ad'}); box(g,0,h*.8,w,h*.2,'#e7ddd2'); grain(g,w,h,.8); },
    (g,w,h,R)=>{ roofRow(g,w,h*.9,R,{n:14,col:'#b7aea9',shade:'#9b918c',hMin:24,hMax:40,wMin:120,wMax:220});
      for(let i=0;i<10;i++){ const x=R()*w; thrice(w,o=>{ box(g,x+o,h*.9,70,h*.1,'#c8b9ac'); box(g,x+o+22,h*.92,26,h*.08,'#b14a3c'); }); }
      box(g,0,h*.95,w,h*.05,'#d9cec2'); grain(g,w,h,.8); },
    (g,w,h,R)=>{ },
    (g,w,h,R)=>{ },
   ]},
 { name:'Hills', events:'none', seed:4, paint:greatWall(false) },
 { name:'Great Wall', events:'none', seed:4, cap:'gwall', paint:greatWall(true) },
 { name:'Desert', events:'none', bird:'#7a4a36',
   paint:[
    (g,w,h,R)=>{ // towering cumulus with cream crescent highlights
      for(let i=0;i<7;i++){ const x=w*(i+.2+R()*.6)/7, y=h*(.71+R()*.04), sc=.7+R()*.5;
        const puffs=[...Array(9)].map(()=>[(R()-.5)*170*sc,-(R()*150)*sc,(38+R()*42)*sc]);
        thrice(w,o=>{ puffs.forEach(([dx,dy,r])=>pill(g,x+o+dx+r*.18,y+dy-r*.16,r*2,r*2,'#f6e3a6'));
          puffs.forEach(([dx,dy,r])=>pill(g,x+o+dx,y+dy,r*2,r*2,'#eaf5f1')); pill(g,x+o,y+10*sc,240*sc,60*sc,'#eaf5f1'); }); }
      grain(g,w,h,.7); },
    (g,w,h,R)=>{ const hz=h*.775;
      // distant plateau line
      let x=0; g.fillStyle='#dba584'; g.beginPath(); g.moveTo(0,hz);
      while(x<w){ const seg=30+R()*90, hh=R()<.35?8+R()*14:2+R()*4; g.lineTo(x,hz-hh); g.lineTo(x+seg,hz-hh); x+=seg; } g.lineTo(w,hz); g.closePath(); g.fill();
      // buttes and spires
      for(let i=0;i<7;i++){ const bx=R()*w, bw=70+R()*140, bh=55+R()*70, spire=R()<.3;
        thrice(w,o=>{ const cx=bx+o; if(spire){ fpoly(g,[[cx-12,hz],[cx-9,hz-bh*1.3],[cx-3,hz-bh*1.36],[cx+3,hz-bh*1.3],[cx+8,hz-bh*.5],[cx+14,hz]],'#c2734d'); box(g,cx-2,hz-bh*1.3,5,bh*1.3,'#a85e3e',.6); return; }
          fpoly(g,[[cx-bw*.62,hz],[cx-bw*.5,hz-bh*.35],[cx-bw*.42,hz-bh],[cx+bw*.42,hz-bh],[cx+bw*.5,hz-bh*.35],[cx+bw*.62,hz]],'#c87a52');
          fpoly(g,[[cx+bw*.15,hz-bh],[cx+bw*.42,hz-bh],[cx+bw*.5,hz-bh*.35],[cx+bw*.62,hz],[cx+bw*.2,hz]],'#a95f3f',.75);
          box(g,cx-bw*.42,hz-bh,bw*.84,3,'#e2a273'); for(let k=0;k<4;k++) box(g,cx-bw*.3+k*bw*.18,hz-bh*.9,3,bh*.55,'#a95f3f',.35); }); }
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ const hz=h*.775; box(g,0,hz,w,h-hz,'#ecc28e');
      // long flat shadow bands like the reference
      for(let i=0;i<26;i++){ const y=hz+6+R()*(h-hz-10), L=80+R()*260, x=R()*w; thrice(w,o=>pill(g,x+o,y,L,4+R()*8,R()<.5?'#d79c68':'#f3d3a2',.85)); }
      // small saguaros and rocks in the mid distance
      for(let i=0;i<9;i++){ const x=R()*w, y=hz+8+R()*30, s=.35+R()*.25; thrice(w,o=>saguaro(g,x+o,y,s)); }
      // a longhorn resting on a rise
      const lx=w*.62, ly=hz+34; thrice(w,o=>longhorn(g,lx+o,ly,1.25));
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ const y0=h*.9;
      for(let i=0;i<10;i++){ const x=R()*w, L=200+R()*300; thrice(w,o=>{ fpoly(g,[[x+o-L/2,h+4],[x+o-L*.3,y0+R()*10],[x+o+L*.2,y0+6+R()*8],[x+o+L/2,h+4]],R()<.5?'#e6ad6c':'#f0c88e'); }); }
      for(let i=0;i<6;i++){ const x=R()*w, s=.9+R()*.5; thrice(w,o=>saguaro(g,x+o,h*1.02,s)); }
      for(let i=0;i<14;i++){ const x=R()*w; thrice(w,o=>{ for(let k=0;k<7;k++){ const a=-Math.PI/2+(k-3)*.28; g.strokeStyle=R()<.5?'#9a9a5c':'#b8a96a'; g.lineWidth=2; g.lineCap='round'; g.beginPath(); g.moveTo(x+o,h*.99); g.lineTo(x+o+Math.cos(a)*16,h*.99+Math.sin(a)*16); g.stroke(); } }); }
      grain(g,w,h,1); },
    (g,w,h,R)=>{ },
   ]},
 { name:'Fields', events:'none', bird:'#6a5248', seed:7, paint:fieldsPaint(false) },
 { name:'Dry hills', events:'none', seed:4, paint:greatWall(false,true) },
 { name:'Sand', events:'none', bird:'#6b7d92',
   paint:[
    (g,w,h,R)=>{ flatClouds(g,w,h,R,{n:9,y0:.3,y1:.62,al:.85}); },
    (g,w,h,R)=>{ const r=ridge(w,h,h*.675,h*.02,R,5); fpoly(g,r.pts,'#e6d1a4'); const r2=ridge(w,h,h*.69,h*.012,R,6); fpoly(g,r2.pts,'#dcc496');
      for(let i=0;i<60;i++){ const x=R()*w; thrice(w,o=>{ const y=r2.y(x)+2; for(let k=0;k<5;k++){ g.strokeStyle='#b9b47e'; g.globalAlpha=.6; g.lineWidth=1.4; g.beginPath(); g.moveTo(x+o+k*2,y); g.lineTo(x+o+k*2+(k-2)*2,y-6-R()*5); g.stroke(); } g.globalAlpha=1; }); }
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ const y=h*.7; box(g,0,y,w,h-y,'#efe0bc');
      for(let i=0;i<30;i++){ const x=R()*w, yy=y+6+R()*(h-y-10); thrice(w,o=>pill(g,x+o,yy,80+R()*200,3+R()*5,R()<.5?'#e3cfa3':'#f7ecd2',.8)); }
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ for(let i=0;i<2;i++){ const x=w*(.3+i*.5)+R()*80; thrice(w,o=>umbrella(g,x+o,h*.93)); }
      for(let i=0;i<10;i++){ const x=R()*w; thrice(w,o=>{ for(let k=0;k<8;k++){ const a=-Math.PI/2+(k-3.5)*.22; g.strokeStyle=R()<.5?'#a9ad72':'#c8c08a'; g.lineWidth=2; g.lineCap='round'; g.beginPath(); g.moveTo(x+o,h*.985); g.lineTo(x+o+Math.cos(a)*22,h*.985+Math.sin(a)*22); g.stroke(); } }); }
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ },
   ]},
 { name:'Ocean', events:'none', seed:31, bird:'#ffffff', paint:ocean(false) },
 { name:'Ocean dusk', events:'none', seed:31, bird:'#fff4e6', paint:ocean(true) },
 { name:'Forest', events:'none', bird:'#3d3a4c',
   paint:[
    (g,w,h,R)=>{ for(let i=0;i<10;i++){ const x=R()*w, y=h*(.28+R()*.3), L=200+R()*300; thrice(w,o=>{ pill(g,x+o,y,L,14,i%2?'#f2a48c':'#d9a2bd',.7); pill(g,x+o+L*.15,y-8,L*.5,10,'#f6c39b',.6); }); } },
    (g,w,h,R)=>{ const r=ridge(w,h,h*.735,h*.05,R,5); fpoly(g,r.pts,'#5f8c92'); const r2=ridge(w,h,h*.77,h*.04,R,6); fpoly(g,r2.pts,'#3f6f78');
      treeRow2(g,w,R,90,x=>r2.y(x)+6,[h*.06,h*.1],'#2f5a5c'); grain(g,w,h,.9); },
    (g,w,h,R)=>{ const r=ridge(w,h,h*.84,h*.03,R,6); treeRow2(g,w,R,70,x=>r.y(x)+4,[h*.12,h*.22],'#244640'); fpoly(g,r.pts,'#2b4b42'); grain(g,w,h,.9); },
    (g,w,h,R)=>{ const r=ridge(w,h,h*.9,h*.025,R,5); fpoly(g,r.pts,'#6f9a5c');
      for(let i=0;i<1400;i++){ const x=R()*w, y=r.y(x)+R()*(h-r.y(x)); box(g,x,y,2.2,2.2,['#fbf7ec','#b9a6e0','#f5d36c','#e9a7c4','#8fbf6c'][i%5],.85); }
      for(let i=0;i<9;i++){ const x=R()*w, ht=50+R()*50; thrice(w,o=>fireweed(g,x+o,h*1.0,ht,R)); }
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ },
   ]},
 { name:'City', events:'none', bird:'#4a4a66',
   paint:[
    (g,w,h,R)=>{ for(let i=0;i<8;i++){ const x=R()*w, y=h*(.3+R()*.3), L=220+R()*300; thrice(w,o=>{ pill(g,x+o,y,L,12,'#f0a891',.6); pill(g,x+o+L*.2,y-7,L*.45,9,'#d8a6c2',.55); }); } },
    (g,w,h,R)=>{ let x=0; while(x<w){ const bw=40+R()*70, bh=h*(.05+R()*.08), y=h*.8-bh, c=R()<.5?'#a99cc9':'#b7aed3'; box(g,x,y,bw-2,bh+h*.2,c); for(let yy=y+6;yy<h*.8;yy+=7) box(g,x+4,yy,bw-10,2,'#8f86b4',.35); x+=bw; } grain(g,w,h,.8); },
    (g,w,h,R)=>{ let x=0; const cols=['#f1e6c8','#a99cc9','#6f7fa0','#8fa6c8','#d9cbe4','#c98a6a'];
      while(x<w){ const bw=50+R()*90, top=h*(.52+R()*.26), c=cols[Math.floor(R()*cols.length)], dark=c==='#6f7fa0';
        box(g,x,top,bw-3,h-top,c); if(R()<.3) fpoly(g,[[x,top],[x+bw-3,top],[x+(bw-3)/2,top-20-R()*20]],c);
        for(let yy=top+8;yy<h;yy+=9) for(let xx=x+5;xx<x+bw-8;xx+=8) box(g,xx,yy,4,5,dark?'#c9d3e6':'#5f6a8c',.35);
        box(g,x+bw-10,top,7,h-top,'#4f5a7c',.18); x+=bw+R()*14; }
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ let x=0; while(x<w){ const bw=80+R()*120, top=h*(.86+R()*.06), c=R()<.5?'#7d6f9e':'#9a8cba'; box(g,x,top,bw-3,h-top,c); for(let xx=x+6;xx<x+bw-10;xx+=12) box(g,xx,top+8,6,6,'#f4dca8',.55); x+=bw; }
      bushClump(g,46,h*.99,130,h*.11,R); bushClump(g,120,h*.99,110,h*.08,R);
    { let x=30; while(x<w-60){ const dense=x<w*.3, cw=(dense?60:40)+R()*(dense?60:50); if(x+cw>w-30) break; if(!dense&&R()<.35){ x+=cw*(.6+R()); continue; } bushClump(g,x+cw/2,h*.99,cw,h*(dense?.06:.045),R); x+=cw*(dense?.7:.85); } }
      grain(g,w,h,.9); },
    (g,w,h,R)=>{ },
   ]},
 { name:'Shore', events:'none', seed:31, bird:'#ffffff', paint:ocean(false,true) },
 { name:'Fields dry', events:'none', bird:'#6a5248', seed:7, paint:fieldsPaint(true) },
 { name:'Chicago', events:'none', bird:null,
   paint:[
    (g,w,h,R)=>{ for(let i=0;i<5;i++){ const x=R()*w, y=h*(.3+R()*.3); thrice(w,o=>pill(g,x+o,y,300+R()*260,10,'#3a3a78',.45)); } },
    (g,w,h,R)=>{ // far skyline + hills of buildings
      let x=0; while(x<w){ const bw=30+R()*60, top=h*(.62+R()*.12); box(g,x,top,bw-1,h-top,'#24264f'); if(R()<.2) fpoly(g,[[x,top],[x+bw-1,top],[x+bw/2,top-18-R()*24]],'#24264f');
        for(let yy=top+6;yy<h*.86;yy+=8) for(let xx=x+4;xx<x+bw-6;xx+=7) if(R()<.28) box(g,xx,yy,3,3.5,R()<.8?'#e8c86a':'#d76a4f',.75); x+=bw; }
      grain(g,w,h,.6); },
    (g,w,h,R)=>{ // main skyline with the theatre sign, the Bean and the Christmas tree
      let x=0; while(x<w){ const bw=60+R()*90, top=h*(.5+R()*.2), tall=R()<.25; const t2=tall?top-h*.12:top; box(g,x,t2,bw-4,h-t2,'#151735');
        if(tall){ box(g,x+bw*.3,t2-24,bw*.3,24,'#151735'); box(g,x+bw*.44,t2-48,3,24,'#151735'); }
        for(let yy=t2+8;yy<h*.84;yy+=10) for(let xx=x+6;xx<x+bw-12;xx+=9) if(R()<.4) box(g,xx,yy,4.5,5,R()<.85?'#f2d47a':'#e07a52',.85); x+=bw+2; }
       
      grain(g,w,h,.6); },
    (g,w,h,R)=>{ // elevated L track in front, street lights below
      const ty=h*.86; box(g,0,ty,w,h*.025,'#0f1029'); box(g,0,ty+h*.025,w,3,'#2a2c55');
      for(let x=20;x<w;x+=110){ box(g,x,ty,8,h-ty,'#0f1029'); fpoly(g,[[x-14,ty+h*.025],[x+22,ty+h*.025],[x+4,ty+h*.06]],'#0f1029'); }
      box(g,0,h*.97,w,h*.03,'#0c0d22');
      for(let x=60;x<w;x+=220){ const lg=g.createRadialGradient(x,h*.93,0,x,h*.93,40); lg.addColorStop(0,'rgba(255,214,140,.55)'); lg.addColorStop(1,'rgba(255,214,140,0)'); g.fillStyle=lg; g.fillRect(x-40,h*.89,80,h*.11); pill(g,x,h*.93,6,6,'#ffe2a6'); }
      grain(g,w,h,.5); },
    (g,w,h,R)=>{ },
   ]},
 { name:'Village', events:'none', bird:null,
   paint:[
    (g,w,h,R)=>{ for(let i=0;i<7;i++){ const x=R()*w, y=h*(.3+R()*.3); thrice(w,o=>pill(g,x+o,y,220+R()*240,12,'#f3d6cc',.45)); } },
    (g,w,h,R)=>{ const gy=h*.8; let x=0; while(x<w){ const bw=40+R()*70, bh=h*(.12+R()*.12); box(g,x,gy-bh,bw-2,bh,'#5f7488'); fpoly(g,[[x-2,gy-bh],[x+bw,gy-bh],[x+bw-6,gy-bh-5],[x+4,gy-bh-5]],'#e9eef4',.8); x+=bw+R()*30; }
      for(let i=0;i<14;i++){ const x=R()*w, ht=h*(.14+R()*.1); thrice(w,o=>snowPine(g,x+o,gy+2,ht,'#4f6a76')); }
      box(g,0,gy,w,h-gy,'#e7edf4'); grain(g,w,h,.7); },
    (g,w,h,R)=>{ const base=h*.86; let x=10; const pal=['#c9584a','#6f8fb8','#ece2cf','#e8c25a','#8fb3a8','#e7a3a1','#4f5f86','#b0574a'];
      const R3=rng(1717); while(x<w-60){ const kind=R3(), bw=kind<.3?44+R3()*16:kind<.75?62+R3()*34:96+R3()*38, bh=h*(.16+R()*.12), col=pal[Math.floor(R()*pal.length)]; snowHouse(g,x,base,bw,bh,col,R); x+=bw+(R3()<.3?6+R3()*4:12+R3()*26); }
      box(g,0,base,w,h-base,'#f3f6fa'); for(let i=0;i<40;i++){ const xx=R()*w; thrice(w,o=>pill(g,xx+o,base+2,40+R()*80,10,'#ffffff')); }
      grain(g,w,h,.6); },
    (g,w,h,R)=>{ const y=h*.92; for(let i=0;i<18;i++){ const x=R()*w, r=40+R()*80; thrice(w,o=>{ pill(g,x+o,h*1.0,r*2.6,r*1.1,'#ffffff'); pill(g,x+o+r*.3,h*.99,r*1.6,r*.5,'#e3e9f2',.7); }); }
      for(let i=0;i<6;i++){ const x=R()*w; thrice(w,o=>snowTree(g,x+o,y+10,h*(.13+R()*.05))); }
      for(let i=0;i<5;i++){ const x=R()*w; thrice(w,o=>snowPine(g,x+o,y+12,h*(.12+R()*.06),'#2f6a55')); }
      for(let i=0;i<4;i++){ const x=w*(i+.5)/4; thrice(w,o=>lamp(g,x+o,y+12,h*.16)); }
      grain(g,w,h,.6); },
    (g,w,h,R)=>{ },
   ]},
 { name:'Campus', events:'none', bird:'#5a6880',
   paint:[
    (g,w,h,R)=>{ flatClouds(g,w,h,R,{n:10,y0:.3,y1:.62,al:.9}); },
    (g,w,h,R)=>{ const r=ridge(w,h,h*.76,h*.03,R,5); fpoly(g,r.pts,'#cfdbe6');
      for(let i=0;i<20;i++){ const x=R()*w; thrice(w,o=>bareTree(g,x+o,r.y(x)+4,h*(.08+R()*.05))); }
      grain(g,w,h,.7); },
    (g,w,h,R)=>{ const base=h*.9; box(g,0,base,w,h-base,'#f3f6fa');
      g.save(); g.translate(w*.163,base); g.scale(1.25,1.25); uHall(g,0,0); g.restore(); burton(g,w*.298,base); g.save(); g.translate(w*.44,base); g.scale(1.2,1.2); lawQuad(g,0,0); g.restore(); brickHall(g,w*.05,base);
      grain(g,w,h,.6); },
    (g,w,h,R)=>{ const y=h*.92; for(let i=0;i<16;i++){ const x=R()*w, r=40+R()*80; thrice(w,o=>{ pill(g,x+o,h*1.0,r*2.6,r*1.1,'#ffffff'); pill(g,x+o+r*.3,h*.99,r*1.6,r*.5,'#e3e9f2',.7); }); }
      for(let i=0;i<7;i++){ const x=R()*w; thrice(w,o=>snowPine(g,x+o,y+12,h*(.13+R()*.07),'#2f6a55')); }
      for(let i=0;i<4;i++){ const x=w*(i+.3)/4; thrice(w,o=>{ lamp(g,x+o,y+12,h*.17); pennant(g,x+o+3,y+12-h*.13); }); }
      for(let i=0;i<9;i++){ const x=R()*w; thrice(w,o=>student(g,x+o,h*.965,R)); }
      grain(g,w,h,.6); },
    (g,w,h,R)=>{ },
   ]},
];
// the story: how long each stop lasts, and how we arrive at it
const STORY=[
 {s:0, d:5,   via:'arrive', cap:'build'},
 {s:1, d:0,   via:'arrive'},
 {s:2, d:0,   via:'arrive', v:4.5},
 {s:3, d:0,   via:'fade', f:.9},
 {s:5, d:.4,  via:'fade', f:1},
 {s:4, d:0,   via:'arrive', cap:'gwallEnd'},
 {s:8, d:0,   via:'fade', f:.05},
 {s:6, d:1.5, via:'arrive', cap:'soft', v:2.8},
 {s:19,d:0,   via:'fade', f:1.6},
 {s:7, d:.3,  via:'arrive', cap:'soft', v:.85},
 {s:15,d:0,   via:'fade', f:1.2},
 {s:9, d:0,   via:'fade', f:1.6},
 {s:14,d:0,   via:'fade', f:2.4},
 {s:10,d:0,   via:'fade', f:2.2, rise:1},
 {s:11,d:1.4, via:'fade', f:2.6, rise:1},
 {s:12,d:1.6, via:'arrive', cap:'pines'},
 {s:13,d:0,   via:'arrive', cap:'build', rise:1},
 {s:16,d:4,   via:'arrive', cap:'build', dawn:3},
 {s:17,d:0,   via:'fade', f:1.4, rise:1},
 {s:18,d:0,   via:'arrive', cap:'build'},
];
const SKYK=[
 {top:'#9cc3e2',mid:'#b7d4ea',hz:'#d2e3ee',sunA:1,sunX:.72,sunY:.53},
 {top:'#b9d4e8',mid:'#d3e4ef',hz:'#e7eff3',sunA:1,sunX:.72,sunY:.53},
 {top:'#ebe2ce',mid:'#f1eadb',hz:'#f5efe3',sunA:1,sunX:.72,sunY:.53},
 {top:'#f2dac2',mid:'#f6e5d1',hz:'#f9eee0',sunA:1,sunX:.72,sunY:.53},
 {top:'#d6e9d6',mid:'#e6f0da',hz:'#f3f0d6',sunA:1,sunX:.72,sunY:.53},
 {top:'#d6e9d6',mid:'#e6f0da',hz:'#f3f0d6',sunA:1,sunX:.72,sunY:.53},
 {top:'#c9e2d8',mid:'#e2ecd8',hz:'#f3ead0',sunA:1,sunX:.72,sunY:.53},
 {top:'#a6d2d6',mid:'#bddfdc',hz:'#dfece0',sunA:1,sunX:.7,sunY:.55,warm:.5},
 {top:'#a6d2d6',mid:'#bddfdc',hz:'#dfece0',sunA:1,sunX:.7,sunY:.55,warm:.5},
 {top:'#f0b768',mid:'#f5c77f',hz:'#f8d89c',sunA:0,sunX:.6,sunY:.6,warm:1},
 {top:'#e2c9a0',mid:'#ecd6ae',hz:'#f3e5c4',sunY:.6,sunA:0,sunX:.6,warm:.6},
 {top:'#a8cfe6',mid:'#c8e2ec',hz:'#ecf2e6',sunY:.58,sunA:.8,sunX:.6},
 {top:'#a9cbea',mid:'#cde0ee',hz:'#f3eedf',sunY:.58,sunA:1,sunX:.62},
 {top:'#9fc4e8',mid:'#c6dcee',hz:'#f1ede0',sunY:.555,sunA:1,sunX:.45},
 {top:'#e79e62',mid:'#f2b675',hz:'#f8d29a',sunY:.585,sunA:1,refl:1,sunX:.5,warm:1},
 {top:'#c99bbd',mid:'#f0a68b',hz:'#f8cf98',sunY:.665,sunA:1,refl:0,sunX:.58,warm:1},
 {top:'#bba2c8',mid:'#eab0a0',hz:'#f6d2a6',sunY:.8,sunA:0,refl:0,sunX:.62,warm:1},
 {top:'#141842',mid:'#25296a',hz:'#3b3a7c',night:1,sunX:.24,sunY:.95},
 {top:'#3a5578',mid:'#8291b0',hz:'#f4bc98',night:.3,sunY:.6,sunA:1,sunX:.26,warm:1},
 {top:'#9cc4e4',mid:'#cfe0ec',hz:'#f8e6cf',sunY:.53,sunA:1,sunX:.34},
];
const DES_F3=SCENES[6].paint[3]; SCENES[6].paint[3]=(g,w,h,R)=>{ SAG_SKIP=true; DES_F3(g,w,h,R); SAG_SKIP=false; };
const DES_UP=.09; SCENES[6].paint=SCENES[6].paint.map((f,i)=>i<=2?(g,w,h,R)=>{ g.save(); g.translate(0,-h*DES_UP); f(g,w,h,R); g.restore(); if(i===2) box(g,0,h*(1-DES_UP)-1,w,h*DES_UP+1,'#ecc28e'); }:f);
SCENES.push({ name:'Desert bare', events:'none', bird:'#7a4a36', seed:6, paint:SCENES[6].paint.map(f=>(g,w,h,R)=>{ SKIPC=true; f(g,w,h,R); SKIPC=false; }) }); SCENES[6].seed=6; SCENES[2].seed=2; SCENES[3].seed=2; SCENES[3].paint=SCENES[2].paint;
SCENES[1].seed=2; SCENES[1].paint=SCENES[1].paint.map((f,i)=>i>=2?SCENES[2].paint[i]:f);
const SKYDEF={sunY:.5,sunA:0,refl:0,night:0,sunX:.6,warm:0}; SKYK.forEach(k=>{ for(const d in SKYDEF) if(!(d in k)) k[d]=SKYDEF[d]; });

function paintLayer(si,li,w,h){
  const c=document.createElement('canvas'); c.width=Math.ceil(w*GS); c.height=Math.ceil(h*GS);
  const g=c.getContext('2d'); g.scale(GS,GS); const R=rng((SCENES[si].seed??si)*131+li*17+3);
  SCENES[si].paint[li](g,w,h,R);
  return c;
}
// paint the current + next scene one layer per frame (no stutter)
let bank={}, queue=[];
function want(si){ if(bank[si]) return; bank[si]=[]; for(let i=0;i<LAYERS.length;i++) queue.push([si,i]); }
function pump(){ const j=queue.shift(); if(!j) return; const [si,li]=j; if(bank[si]) bank[si][li]=paintLayer(si,li,win.w*2,win.h); }
const ready=si=>bank[si]&&bank[si].filter(Boolean).length===LAYERS.length;

// ============================================================ passing foreground events (poles, wires, trees, bridge)
const sprites={};
function sprite(kind){
  if(sprites[kind]) return sprites[kind];
  const h=win.h*1.25, R=rng(kind.length*7+1); let w;
  const c=document.createElement('canvas'), g=c.getContext('2d');
  const Y=f=>(f+.08)*win.h;   // scene fraction -> sprite y
  if(kind==='pole'){ w=46; c.width=w*GS; c.height=h*GS; g.scale(GS,GS);
    box(g,w/2-3.5,Y(.33),7,h,'#ad987c'); box(g,w/2-3.5,Y(.33),2.5,h,'#c4b296',.8);
    box(g,3,Y(.355)-2,w-6,4,'#9d8a70'); box(g,8,Y(.405)-2,w-16,4,'#9d8a70');
    [6,w-6].forEach(x=>box(g,x-2,Y(.355)-6,4,5,'#e8e6e0')); [11,w-11].forEach(x=>box(g,x-2,Y(.405)-6,4,5,'#e8e6e0'));
    box(g,w/2+3,Y(.7),7,10,'#d8d6cf');
  }
  if(kind==='station'){ w=win.w*1.5; c.width=w*GS; c.height=h*GS; g.scale(GS,GS);
    // a parked local train on the far track, under the shelter
    const tx0=w*.012, tx1=w*.36, tt=Y(.665), tb=Y(.885), th=tb-tt, nose=th*.62;
    // a whole little EMU: rounded cabs at both ends, not a cut-off carriage
    const body=new Path2D();
    body.moveTo(tx0+nose,tt-5); body.lineTo(tx1-nose,tt-5);
    body.bezierCurveTo(tx1-nose*.35,tt-5, tx1-2,tt+th*.18, tx1,tt+th*.5); body.lineTo(tx1,tb); body.lineTo(tx0,tb); body.lineTo(tx0,tt+th*.5);
    body.bezierCurveTo(tx0+2,tt+th*.18, tx0+nose*.35,tt-5, tx0+nose,tt-5); body.closePath();
    g.save(); g.fillStyle='#f2efe8'; g.fill(body); g.clip(body);
    box(g,tx0,tt-6,tx1-tx0,8,'#dcd9d2');
    box(g,tx0,Y(.835),tx1-tx0,Y(.86)-Y(.835),'#f0c85a'); box(g,tx0,Y(.69),tx1-tx0,4,'#f0c85a');
    for(let x=tx0+nose+14;x<tx1-nose-30;x+=46) box(g,x,Y(.705),30,Y(.79)-Y(.705),'#7f9fb9');
    // doors near each cab
    [tx0+nose-4, tx1-nose-22].forEach(dx=>{ box(g,dx,Y(.7),18,Y(.86)-Y(.7),'#d9d4ca'); box(g,dx+3,Y(.71),12,Y(.77)-Y(.71),'#7f9fb9'); });
    // cab windscreens, raked back like the reference, with a soft highlight
    const ws=(x0,dir)=>{ g.fillStyle='#6f8fac'; g.beginPath(); g.moveTo(x0+dir*nose*.95,Y(.7)); g.lineTo(x0+dir*nose*.32,Y(.7)); g.quadraticCurveTo(x0+dir*nose*.08,Y(.735),x0+dir*nose*.06,Y(.79)); g.lineTo(x0+dir*nose*.95,Y(.79)); g.closePath(); g.fill();
      g.fillStyle='rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x0+dir*nose*.5,Y(.705)); g.lineTo(x0+dir*nose*.62,Y(.705)); g.lineTo(x0+dir*nose*.36,Y(.785)); g.lineTo(x0+dir*nose*.24,Y(.785)); g.closePath(); g.fill(); };
    ws(tx0,1); ws(tx1,-1);
    // headlights + a darker skirt under the nose
    [[tx0+nose*.22,1],[tx1-nose*.22,-1]].forEach(([hx])=>{ g.fillStyle='#fff6d6'; g.beginPath(); g.ellipse(hx,Y(.815),3.2,2.2,0,0,7); g.fill(); });
    box(g,tx0,tb-6,tx1-tx0,6,'#b7b2a8');
    g.restore();
    box(g,(tx0+tx1)/2-22,tt-12,44,7,'#c9c6bf');
    // platform
    const py=Y(.885), pe=w*.84, ramp=110;
    fpoly(g,[[-10,py],[pe,py],[pe+ramp,Y(.955)],[pe+ramp,h],[-10,h]],'#ebe7df'); box(g,0,py,pe,4,'#d3cdc1'); box(g,0,py+9,pe-20,4,'#e8d27e');
    fpoly(g,[[pe,py],[pe+ramp,Y(.955)],[pe+ramp,Y(.955)+4],[pe,py+4]],'#d3cdc1');
    box(g,0,Y(.955),pe+ramp,3,'#d8d2c6'); for(let x=0;x<pe;x+=64) box(g,x,py+16,1,h-py,'#dcd7cd',.7);
    for(let k=0;k<4;k++){ const fx=pe-150+k*44; box(g,fx,py-30,3,30,'#cfc9be'); } box(g,pe-150,py-30,135,3,'#cfc9be'); box(g,pe-150,py-18,135,2,'#cfc9be');
    [[pe+ramp+30,26],[pe+ramp+70,18],[pe+ramp+8,14]].forEach(([bx,r])=>{ pill(g,bx,Y(.96)-r*.3,r*2.4,r*1.3,'#9fb59b'); pill(g,bx+r*.3,Y(.955)-r*.55,r*1.2,r*.6,'#b9cbb2'); });
    // the shelter: thin roof, slim posts, a bench with a white cat
    const rx0=w*.12, rx1=w*.74, ry=Y(.6);
    fpoly(g,[[rx0-14,ry],[rx1+14,ry],[rx1+8,ry+7],[rx0-8,ry+7]],'#f1efeb'); fpoly(g,[[rx0,ry+7],[rx1,ry+7],[rx1-26,ry+18],[rx0+26,ry+18]],'#c9c4bc');
    for(let x=rx0+60;x<rx1-30;x+=(rx1-rx0-90)/3){ box(g,x-3.5,ry+16,7,py-ry-16,'#e4e1db'); box(g,x-3.5,ry+16,2,py-ry-16,'#cfcac2'); box(g,x-7,py-12,14,12,'#d3cec5'); }
    const bx=w*.56; box(g,bx,Y(.835),96,6,'#d7d2c8'); box(g,bx+6,Y(.835)+6,4,py-Y(.835)-6,'#c6c0b5'); box(g,bx+86,Y(.835)+6,4,py-Y(.835)-6,'#c6c0b5');
    pill(g,bx+60,Y(.828),20,11,'#f7f6f2'); pill(g,bx+69,Y(.818),10,9,'#f7f6f2'); fpoly(g,[[bx+65,Y(.815)],[bx+67,Y(.805)],[bx+69,Y(.814)]],'#f7f6f2'); fpoly(g,[[bx+70,Y(.814)],[bx+73,Y(.805)],[bx+74,Y(.815)]],'#f7f6f2');
    box(g,bx+48,Y(.832),8,2,'#e5e2dc');
    grain(g,w,h,.9); return sprites[kind]={c,w,h};
  }
  if(kind==='tpine3'){ w=win.w*.32; c.width=w*GS; c.height=h*GS; g.scale(GS,GS); g.translate(w,0); g.scale(-1,1);
    pine(g,w*.5,Y(1.03),win.h/483*1.12,rng(93)); g.setTransform(GS,0,0,GS,0,0); grain(g,w,h,.9); return sprites[kind]={c,w,h}; }
  if(kind==='tpine'||kind==='tpine2'){ w=win.w*.32; c.width=w*GS; c.height=h*GS; g.scale(GS,GS);
    pine(g,w*.5,Y(1.03),win.h/483*(kind==='tpine'?1.55:1.35),rng(kind==='tpine'?41:57)); grain(g,w,h,.9); return sprites[kind]={c,w,h}; }
  if(kind==='willow'){ w=win.w*.34; c.width=w*GS; c.height=h*GS; g.scale(GS,GS); const x=w*.48, base=Y(1.02), top=Y(.6+R()*.04), fy=top+30;
    // trunk: tapered, leaning a touch, forking into two leaders
    g.fillStyle='#7d6656'; g.beginPath(); g.moveTo(x-9,base); g.quadraticCurveTo(x-5,(base+fy)/2,x-1,fy+6); g.lineTo(x+9,fy+4); g.quadraticCurveTo(x+5,(base+fy)/2,x+8,base); g.closePath(); g.fill();
    g.fillStyle='#69544a'; g.beginPath(); g.moveTo(x+2,base); g.quadraticCurveTo(x+3,(base+fy)/2,x+6,fy+6); g.lineTo(x+9,fy+4); g.quadraticCurveTo(x+5,(base+fy)/2,x+8,base); g.closePath(); g.fill();
    g.lineCap='round'; g.strokeStyle='#7d6656';
    const arms=[...Array(7)].map((_,i)=>{ const a=-Math.PI*(.1+.8*i/6)+(R()-.5)*.12, L=w*(.2+R()*.16)*(1-Math.abs(i-3)*.06); return [a,L]; });
    const tips=[];
    arms.forEach(([a,L],i)=>{ const sx=x+4, sy=fy, ex=sx+Math.cos(a)*L, ey=sy+Math.sin(a)*L*.5, mx=sx+Math.cos(a)*L*.45, my=sy+Math.sin(a)*L*.5-26;
      g.lineWidth=i===3?3.4:2.4; g.beginPath(); g.moveTo(sx,sy); g.quadraticCurveTo(mx,my,ex,ey); g.stroke();
      for(let k=3;k<=12;k++){ const u=k/12; tips.push([(1-u)*(1-u)*sx+2*(1-u)*u*mx+u*u*ex,(1-u)*(1-u)*sy+2*(1-u)*u*my+u*u*ey,u]); } });
    // canopy: a crayon-drawn weeping willow — a rounded crown that breaks into hanging strands,
    // dark green underneath, light yellow-green clumps catching the sun on top
    const cx=x+2, rx=w*.39, cTop=top-46, dropY=Y(.9);
    const crayon=(x0,y0,x1,y1,wd,col,a)=>{ const L=Math.hypot(x1-x0,y1-y0), N=Math.max(2,Math.ceil(L/1.5)); g.fillStyle=col;
      for(let q=0;q<=N;q++){ const t=q/N, px=x0+(x1-x0)*t, py=y0+(y1-y0)*t, ww=wd*(1-t*.35);
        for(let k=0;k<2;k++){ g.globalAlpha=a*(.4+R()*.6); g.fillRect(px+(R()-.5)*ww,py+(R()-.5)*1.2,.9+R()*1.3,1+R()*1.6); } } };
    const crown=dx=>{ const u=Math.min(1,Math.abs(dx)/rx); return cTop+(1-Math.sqrt(1-u*u))*(dropY-cTop)*.72+(R()-.5)*6; };
    const lightAt=(px,py)=>{ const a=Math.exp(-(((px-(cx-rx*.25))/(rx*.42))**2+((py-(cTop+55))/50)**2)), b=Math.exp(-(((px-(cx+rx*.3))/(rx*.32))**2+((py-(cTop+90))/55)**2)); return Math.min(1,a+b*.8); };
    // 1) dark mass, so the crown reads as one shape
    for(let k=0;k<230;k++){ const dx=(R()*2-1)*rx, y0=crown(dx)+R()*10, u=Math.abs(dx)/rx, y1=dropY-18-u*u*55+(R()-.5)*34, sw=dx*.04;
      crayon(cx+dx,y0,cx+dx+sw,y1,3.6,R()<.5?'#4f8a45':'#5f9a52',.75); }
    // 2) mid-green strands over it
    for(let k=0;k<200;k++){ const dx=(R()*2-1)*rx*.96, y0=crown(dx)+4+R()*14, u=Math.abs(dx)/rx, y1=dropY-12-u*u*55+(R()-.5)*44;
      crayon(cx+dx,y0,cx+dx+dx*.05,y1,3,'#79ad5e',.7); }
    // 3) sunlit clumps: short light strands where the light falls
    for(let k=0;k<420;k++){ const dx=(R()*2-1)*rx*.95, y0=crown(dx)+R()*60, L=14+R()*34, px=cx+dx;
      if(R()>lightAt(px,y0)*1.1+.06) continue; crayon(px,y0,px+dx*.02,y0+L,3.2,R()<.6?'#a9cc78':'#c3dc8f',.8); }
    // 4) a lumpy crayon top edge
    for(let k=0;k<70;k++){ const dx=(R()*2-1)*rx*.9, y=crown(dx); crayon(cx+dx-4,y+2,cx+dx+4,y-1+R()*2,3,R()<.5?'#4f8a45':'#79ad5e',.8); }
    g.globalAlpha=1;
    g.globalAlpha=1; grain(g,w,h,.9); return sprites[kind]={c,w,h};
  }
  if(kind==='treeline'){ w=win.w*1.7; c.width=w*GS; c.height=h*GS; g.scale(GS,GS);
    const dense=x=>{ const u=x/w; return u<.25?sm01(u/.25):u>.75?sm01((1-u)/.25):1; };
    const L=[]; for(let i=0;i<46;i++){ const x=R()*w; if(R()>dense(x)*.9+.1) continue; L.push({x,b:Y(1.0)+R()*Y(.06),s:.85+R()*.55*dense(x),k:R()}); }
    L.sort((a,b)=>a.b-b.b).forEach(t=>{ if(t.k<.6) pine(g,t.x,t.b,t.s,R); else { pill(g,t.x,t.b-60*t.s,110*t.s,90*t.s,'#6f9a68'); pill(g,t.x-18*t.s,t.b-48*t.s,70*t.s,50*t.s,'#5a8556',.8); pill(g,t.x+16*t.s,t.b-78*t.s,60*t.s,36*t.s,'#8fb57e',.8); box(g,t.x-3*t.s,t.b-24*t.s,6*t.s,24*t.s,'#7c5b45'); } });
    for(let i=0;i<30;i++){ const x=R()*w; if(R()>dense(x)) continue; pill(g,x,Y(1.02),90+R()*80,50+R()*30,R()<.5?'#5f8f59':'#7aa36a'); }
    grain(g,w,h,.9); return sprites[kind]={c,w,h};
  }
  if(kind==='needle'){ w=170; c.width=w*GS; c.height=h*GS; g.scale(GS,GS); const x=w/2, top=Y(.29), base=Y(1.02), wy=Y(.42);
    // hourglass legs
    g.fillStyle='#e9e3d6'; fpoly(g,[[x-30,base],[x-16,base],[x-4,wy+60],[x-8,wy+14],[x-14,wy+14],[x-12,wy+60]],'#e9e3d6'); fpoly(g,[[x+30,base],[x+16,base],[x+4,wy+60],[x+8,wy+14],[x+14,wy+14],[x+12,wy+60]],'#d8d0c2');
    box(g,x-5,wy+10,10,base-wy-10,'#cfc7ba'); box(g,x-22,Y(.62),44,4,'#d8d0c2');
    // saucer (halo) and top deck
    g.fillStyle='#f3eee4'; g.beginPath(); g.ellipse(x,wy,62,10,0,0,7); g.fill(); g.fillStyle='#c98a5a'; g.beginPath(); g.ellipse(x,wy+3,56,5,0,0,7); g.fill();
    g.fillStyle='#e9e3d6'; g.beginPath(); g.moveTo(x-48,wy-4); g.lineTo(x+48,wy-4); g.lineTo(x+30,wy-22); g.lineTo(x-30,wy-22); g.closePath(); g.fill();
    for(let k=-4;k<=4;k++) box(g,x+k*9-2,wy-18,4,10,'#7d86a8',.45);
    g.fillStyle='#f3eee4'; g.beginPath(); g.ellipse(x,wy-24,34,6,0,0,7); g.fill(); box(g,x-14,wy-38,28,14,'#e9e3d6'); box(g,x-2,top,4,wy-38-top,'#d8d0c2');
    grain(g,w,h,.9); return sprites[kind]={c,w,h};
  }
  if(kind==='pike'){ w=260; c.width=w*GS; c.height=h*GS; g.scale(GS,GS); const x0=20, x1=w-20, top=Y(.67), base=Y(.92);
    // market roof under the sign
    box(g,0,base,w,h-base,'#8fa7a6'); box(g,0,base,w,4,'#b9c9c4'); for(let x=10;x<w;x+=34) box(g,x,base+12,22,h-base,'#c97a5a',.55);
    // steel lattice
    g.strokeStyle='#40577a'; g.lineCap='round';
    g.lineWidth=2.6; [top,top+28,top+34,top+62,top+70].forEach(y=>{ g.beginPath(); g.moveTo(x0-6,y); g.lineTo(x1+6,y); g.stroke(); });
    [x0+20,w/2,x1-20].forEach(px=>{ g.beginPath(); g.moveTo(px,top); g.lineTo(px,base); g.stroke(); });
    g.lineWidth=1.3; [[x0+20,w/2],[w/2,x1-20]].forEach(([a,b])=>{ for(let y=top+70;y<base-10;y+=26){ g.beginPath(); g.moveTo(a,y); g.lineTo(b,y+26); g.moveTo(b,y); g.lineTo(a,y+26); g.stroke(); } });
    // neon letters
    const neon=(txt,y,size,col)=>{ g.font=`700 ${size}px "Outfit", sans-serif`; g.textAlign='center'; g.textBaseline='alphabetic'; g.save(); g.shadowColor=col; g.shadowBlur=10; g.fillStyle=col; g.fillText(txt,w/2,y); g.restore(); g.fillStyle='#ffd3a8'; g.globalAlpha=.55; g.fillText(txt,w/2,y); g.globalAlpha=1; };
    neon('SEATTLE',top-6,24,'#ff8a4a'); neon('PIKE PLACE',top+25,20,'#ff6a3a'); neon('MARKET',top+59,20,'#ff6a3a');
    // neon fish
    g.save(); g.translate(x0+10,base-10); g.shadowColor='#ff7a5a'; g.shadowBlur=8; g.strokeStyle='#ff7a5a'; g.lineWidth=2; g.fillStyle='rgba(120,150,120,.7)';
    g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(20,-12,44,-2); g.lineTo(54,-10); g.lineTo(52,2); g.lineTo(54,12); g.lineTo(44,4); g.quadraticCurveTo(20,12,0,0); g.closePath(); g.fill(); g.stroke(); g.restore();
    grain(g,w,h,.6); return sprites[kind]={c,w,h};
  }
  if(kind==='texasSign'){ w=250; c.width=w*GS; c.height=h*GS; g.scale(GS,GS); const x0=25, y0=Y(.62), sw=200, sh=108;
    const SC=.6, cx=x0+sw/2, by=y0+sh; box(g,cx-(sw/2-33)*SC-3.5,by-4,7,h,'#a08a78'); box(g,cx+(sw/2-33)*SC-3.5,by-4,7,h,'#a08a78');
    g.save(); g.translate(cx,by); g.scale(SC,SC); g.translate(-cx,-by);
    g.fillStyle='#eadfca'; g.beginPath(); g.roundRect(x0,y0,sw,sh,10); g.fill();
    g.strokeStyle='#8a7b72'; g.lineWidth=2.4; g.beginPath(); g.roundRect(x0+6,y0+6,sw-12,sh-12,7); g.stroke();
    g.fillStyle='#7486a0'; g.beginPath(); g.roundRect(x0+14,y0+14,sw-28,22,5); g.fill();
    g.fillStyle='#ad7f78'; g.beginPath(); g.roundRect(x0+14,y0+sh-36,sw-28,22,5); g.fill();
    g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#f1e4c8'; g.font='600 12px "Outfit", sans-serif'; g.fillText('★ WELCOME TO ★',x0+sw/2,y0+25.5);
    g.font='600 10.5px "Outfit", sans-serif'; g.fillText('THE LONE STAR STATE',x0+sw/2,y0+sh-25);
    g.fillStyle='#6c605a'; g.font='700 32px "Outfit", sans-serif'; g.fillText('T E X A S',x0+sw/2,y0+sh/2+1);
    // weathered edges
    const RR=rng(5); g.globalCompositeOperation='destination-out'; for(let i=0;i<160;i++){ const a=RR()*7, ex=x0+sw/2+Math.cos(a)*sw*.52, ey=y0+sh/2+Math.sin(a)*sh*.55; g.globalAlpha=.6; g.beginPath(); g.arc(ex,ey,1+RR()*2.5,0,7); g.fill(); }
    g.globalCompositeOperation='source-over'; g.globalAlpha=1;
    g.restore();
    grain(g,w,h,1); g.globalCompositeOperation='destination-out'; g.fillStyle='rgba(0,0,0,.14)'; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over'; return sprites[kind]={c,w,h};
  }

  if(kind==='post'){ w=14; c.width=w*GS; c.height=h*GS; g.scale(GS,GS); g.fillStyle='#8a8070'; g.fillRect(3,h*.55,8,h); }
  if(kind==='trees'){ w=win.w*.7; c.width=w*GS; c.height=h*GS; g.scale(GS,GS); g.fillStyle='#6e8a63';
    for(let k=0;k<6;k++){ const x=R()*w, top=h*(R()*.25), bw=40+R()*60; g.beginPath(); g.moveTo(x,top);
      for(let j=1;j<=10;j++){const t=j/10; g.lineTo(x+bw*t*(j%2?1:.6),top+(h-top)*t);} g.lineTo(x-bw,h); for(let j=10;j>0;j--){const t=j/10; g.lineTo(x-bw*t*(j%2?1:.6),top+(h-top)*t);} g.closePath(); g.fill(); }
  }
  if(kind==='bridge'){ w=win.w*2.4; c.width=w*GS; c.height=h*GS; g.scale(GS,GS); g.strokeStyle='#cfa08e'; g.lineCap='square';
    const top=h*.06, bot=h*.78, bay=win.w*.36; g.lineWidth=12; g.beginPath(); g.moveTo(0,top); g.lineTo(w,top); g.moveTo(0,bot); g.lineTo(w,bot); g.stroke();
    g.lineWidth=8; for(let x=0;x<w;x+=bay){ g.beginPath(); g.moveTo(x,top); g.lineTo(x,bot); g.moveTo(x,top); g.lineTo(x+bay,bot); g.moveTo(x+bay,top); g.lineTo(x,bot); g.stroke(); }
  }
  pencilLayer(g,w,h,['#4f5a44','#c9c2b0','#fffaf0'],R,{n:Math.round(w*h/180),len:8,angle:-1.3,alpha:.32});
  paperize(g,w,h,{blotch:.12,tooth:.28,gran:.1});
  return sprites[kind]={c,w,h};
}

// a coloured-pencil tree: trunk, a crown of irregular leafy masses, shade low-left, light top-right, then hatching
function drawTree(g,x,top,bottom,bw,poplar,R){
  const ht=bottom-top, crownB=top+ht*(poplar?.72:.5), ch=crownB-top;
  g.save(); g.lineCap='round';
  g.strokeStyle='#75685a'; g.lineWidth=bw*.11; g.beginPath(); g.moveTo(x,bottom); g.quadraticCurveTo(x+(R()-.5)*6,crownB,x+(R()-.5)*4,crownB-ch*.35); g.stroke();
  g.lineWidth=bw*.045; for(let i=0;i<4;i++){ const y=crownB-ch*(.05+R()*.4), d=R()<.5?-1:1; g.beginPath(); g.moveTo(x,y+10); g.quadraticCurveTo(x+d*bw*.25,y-4,x+d*bw*(.35+R()*.3),y-ch*.12); g.stroke(); }
  g.restore();
  const wid=t=>poplar? bw*(.5+.5*Math.sin(Math.min(1,t)*Math.PI*.95)) : bw*1.25*Math.sqrt(Math.max(.05,Math.sin(Math.min(1,t)*Math.PI)));
  const masses=poplar?7:8;
  for(let i=0;i<masses;i++){ const t=(i+.5)/masses, y=top+ch*t, ww=wid(t), cx=x+(R()-.5)*ww*.5;
    wash(g,blob(cx,y,ww*(.75+R()*.25),ch/masses*(1.1+R()*.5),R,.35,20),'#6f8f60',R,{passes:5,alpha:.32,jit:4,edge:.08}); }
  for(let i=0;i<masses+3;i++){ const t=.25+R()*.8, y=top+ch*t, ww=wid(t), cx=x-ww*(.15+R()*.35);
    wash(g,blob(cx,y,ww*(.35+R()*.25),ch/masses*(.6+R()*.4),R,.45,16),'#4c6b47',R,{passes:4,alpha:.28,jit:3,edge:.05}); }
  for(let i=0;i<masses;i++){ const t=R()*.7, y=top+ch*t, ww=wid(t), cx=x+ww*(.15+R()*.4);
    wash(g,blob(cx,y,ww*(.3+R()*.2),ch/masses*(.45+R()*.35),R,.45,16),'#a9c287',R,{passes:4,alpha:.3,jit:3,edge:.04}); }
  // pencil hatching only over this crown
  g.save(); g.globalCompositeOperation='source-atop'; g.lineCap='round';
  for(let i=0;i<Math.round(ch*bw*.09);i++){ const t=R(), y=top+ch*t, ww=wid(t), xx=x+(R()-.5)*2*ww, l=5+R()*9, a=-1.15+(R()-.5)*.6, side=(xx-x)/ww;
    g.strokeStyle=side<-.1||t>.75?(R()<.7?'#36513a':'#5b7a4e'):(R()<.6?'#c5d79d':'#7c9c62'); g.globalAlpha=.2+R()*.25; g.lineWidth=.7+R()*.7;
    g.beginPath(); g.moveTo(xx,y); g.lineTo(xx+Math.cos(a)*l,y+Math.sin(a)*l); g.stroke(); }
  g.restore();
}
let events=[], nextSpawn=0;
const FG_SPEED=1.55; // window-widths per second
function spawnFor(kind){
  nextSpawnP=P+.85;
  if(kind==='poles') events.push({k:'pole',x:win.w+40});
  if(willowsDue()){ events.push({k:'willow',x:win.w*(1.05+Math.random()*.4),f:.7}); nextSpawnP=P+.5; }
}

// ============================================================ layout + static frame
let fbox, k;
let intro, view={s:1,tx:0,ty:0};
function layout(){
  W=innerWidth; H=innerHeight; cvs.width=W*DPR; cvs.height=H*DPR; mobile=W<=900;
  let ow=mobile?W*.96:W*.86;
  k=ow/(FG.ox1-FG.ox0);
  const ohh=ow*(FG.oy1-FG.oy0)/(FG.ox1-FG.ox0), textH=Math.max(70,Math.min(130,W*.075));
  let ox=(W-ow)/2, oy=mobile?Math.max(62,(H-ohh*1.06-150)*.4):Math.min(H*.02,Math.max(-ohh/3,H-ohh*1.0625-textH-110));
  let ix=ox-FG.ox0*k, iy=oy-FG.oy0*k, iw=FG.w*k, ih=FG.h*k;
  fbox={x:ix,y:iy,w:iw,h:ih, ox, oy, ow, oh:(FG.oy1-FG.oy0)*k};
  // wide screens: keep the camera (and the slogan on its bottom edge) above "Selected work"
  if(!mobile&&typeof CAM!=='undefined'){ let w2=ow, y2=oy;
    for(let n=0;n<10;n++){ k=w2/(FG.ox1-FG.ox0); const x2=(W-w2)/2; fbox={x:x2-FG.ox0*k,y:y2-FG.oy0*k,w:FG.w*k,h:FG.h*k,ox:x2,oy:y2,ow:w2,oh:(FG.oy1-FG.oy0)*k};
      const L=itemLayout(), over=L.cam.y+L.cam.h*280/300-(H-112); if(over<=0) break;
      const minY=-fbox.oh*.42; if(y2-over>=minY){ y2-=over; continue; } y2=minY; w2*=.94; }
    ow=w2; oy=y2; ox=(W-ow)/2; ix=fbox.x; iy=fbox.y; iw=fbox.w; ih=fbox.h; }
  win={x:ix+FG.px0*k, y:iy+FG.up0*k, w:(FG.px1-FG.px0)*k, h:(FG.lo1-FG.up0)*k, r:FG.r*k};
  intro={x:ox,y:oy,w:ow};
  if(!mobile) document.documentElement.style.setProperty('--edge',Math.max(24,Math.round(W*.11))+'px');   // generous side margins for nav + projects   // projects page uses the hero frame's side margin
  for(const kk in sprites) delete sprites[kk];
  bank={}; queue=[]; want(cur); while(queue.length) pump(); want(nx);
  if(ci===0&&!events.some(e=>e.k==='station')) enterChapter();
  setupCurtains();
}
// ---- scroll-driven zoom: big window -> sidebar window
const WL=document.querySelector('.stage .wl'), CV=cvs;
let pS=0, lastE=0, SLOGAN_BASE=0, S1_F=20;
// slogan motion: strike "design" once, then cycle user ↔ business
const ROT=(()=>{ const el=document.querySelector('.tag .rot'); if(!el) return null; const ws=[...el.querySelectorAll('.rw')];
  const R={el,ws,i:0,max:0}; const wOf=w=>w.getBoundingClientRect().width/((el.getBoundingClientRect().width/el.offsetWidth)||1);
  const fit=()=>{ R.max=Math.max(...ws.map(w=>w.offsetWidth)); const prev=el.style.transition; el.style.transition='none'; el.style.width=ws[R.i].offsetWidth+'px'; void el.offsetWidth; el.style.transition=prev; };
  R.fit=fit; fit();
  R.next=()=>{ const a=ws[R.i]; R.i=(R.i+1)%ws.length; const b=ws[R.i];
    a.classList.remove('on'); a.classList.add('out');
    b.style.transition='none'; b.classList.remove('out','on'); void b.offsetWidth; b.style.transition=''; b.classList.add('on');
    el.style.width=b.offsetWidth+'px'; };
  return R; })();
(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{ if(ROT) ROT.fit(); });
_on(window, 'resize',()=>{ if(ROT) setTimeout(ROT.fit,50); });
// chained timeouts (not setInterval) so a busy frame can never make two swaps fire back to back
if(ROT){ const loop=()=>{ if(_destroyed) return; if(!document.hidden && !_paused) ROT.next(); _timeout(loop,2500); }; _timeout(loop, document.body.classList.contains('intro')?5000:1800); }
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let CUP_BASE=224/250;
const textW=el=>{ const rg=document.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect().width; };
function updateScroll(dt){
  if(_paused||!stageEl.isConnected) return;
  const tRect=stageEl.getBoundingClientRect();
  if(tRect.width<10) return;
  const p=mobile?1:Math.min(1,Math.max(0,scrollY/(innerHeight*.92)));
  pS+=(p-pS)*Math.min(1,dt*14); if(Math.abs(p-pS)<.001||mobile) pS=p;
  const e=ease(pS);
  const t=stageEl.getBoundingClientRect();
  const cx=intro.x+(t.left-intro.x)*e, cy=intro.y+(t.top-intro.y)*e, cw=intro.w+(t.width-intro.w)*e;
  view.s=cw/intro.w; view.tx=cx-intro.x*view.s; view.ty=cy-intro.y*view.s;
  // once the window lands in the sidebar, the painted scene dissolves into the line drawing
  { const f=Math.max(0,Math.min(1,(e-.8)/.18)), ff=f*f*(3-2*f); if(mobile){ WL.style.opacity=0; CV.style.opacity=1; HIDV=false; } else { WL.style.opacity=ff*.5; CV.style.opacity=1-ff; HIDV=ff>=.999; } }
  // words: start large at the bottom-left of the intro view, land in the sidebar
  wordsEl.style.transform='none';
  wordsEl.classList.toggle('docked',e>.5);
  let r=wordsEl.getBoundingClientRect();
  const tagPx=parseFloat(getComputedStyle(wordsEl.querySelector('.tag')).fontSize)||24;
  let S0, S1=1;
  if(mobile) S0=Math.min(1.5,(W*.88)/Math.max(1,r.width));
  else { const tag=wordsEl.querySelector('.tag'), L=ITEMS?itemLayout():null; let avail=(L?L.cam.x+L.cam.w*.225:W*.5)-W*.095-W*.066;   // the slogan always ends ~6.6% of the screen width before the camera (its canvas has ~23% empty margin on the left)
    tag.style.whiteSpace='nowrap'; tag.style.maxWidth='none'; // the rotating phrase is last: measure up to it, then add its longest version, so the size never changes as words swap
    let tw=ROT?(ROT.el.getBoundingClientRect().left-tag.querySelector('.t1').getBoundingClientRect().left+ROT.max):textW(tag);
    const target=Math.max(18,Math.min(38,7+W*.0152));   // slogan size scales with the screen
    // one proportion for text and desk items (taken from the 1288×660 look): slogan px = TXT_R × item scale.
    // Solve the item scale so the slogan ends a fixed 6.6% of the width before the camera; both shrink together.
    if(ITEMS){ const base=Math.min(W/1440,H/900), twPx=tw/tagPx, TXT_R=27.5;
      const gapAt=kk=>{ ITEM_K=kk; const L2=itemLayout(); return (L2.cam.x+L2.cam.w*.225)-(W*.095+twPx*TXT_R*base*kk)-W*.066; };
      let lo=.35, hi=1.25; if(gapAt(hi)>0) lo=hi; else for(let n=0;n<22;n++){ const m=(lo+hi)/2; if(gapAt(m)>0) lo=m; else hi=m; }
      ITEM_K=lo; avail=twPx*TXT_R*base*lo*tagPx/tagPx*1; }
    const availHi=(L?L.cam.x:W*.5)-W*.095-Math.max(14,W*.01), S0hi=Math.max(.45,Math.min(target/tagPx, availHi/(tw*1.04)));   // greeting keeps its earlier size        // the greeting keeps the size it had
    S0=Math.max(.45,Math.min(64/tagPx, avail/tw));                   // fill exactly to that gap: grow when there's room, shrink when there isn't
    // in the sidebar: shrink to fit, and wrap if it would get too small
    // sidebar: the first slogan line spans the window frame's width; everything else is sized off that one number
    const sideW=document.querySelector('.side').getBoundingClientRect().width, hiEl=wordsEl.querySelector('.hi');
    const scW=(wordsEl.getBoundingClientRect().width/wordsEl.offsetWidth)||1, t1L=wordsEl.querySelector('.tag .t1').getBoundingClientRect().left;
    // widest of the two slogan lines, in unscaled px (line 2 measured with its longest phrase)
    const l1=(wordsEl.querySelector('.tag .jw').getBoundingClientRect().right-t1L)/scW;
    const t2el=wordsEl.querySelector('.tag .t2'), l2=ROT?((ROT.el.getBoundingClientRect().left-t2el.getBoundingClientRect().left)/scW+ROT.max):0;
    const w1=Math.max(l1,l2)*(e>.5?1:scW);
    const Fhi=Math.max(18,Math.min(31,tagPx*sideW*.95/Math.max(1,w1)));   // greeting stays at its current size
    const F=Math.max(17,Math.min(26,tagPx*sideW*.94/Math.max(1,w1)));   // ×1.1 per review   // compact: well inside the frame width   // slogan's widest line spans the window frame's width
    S1=F/tagPx;
    if(e>.5){ const aF0=Math.max(13,Math.min(15,F/1.1*.72)); hiEl.style.fontSize=(aF0*1.1/S1)+'px'; hiEl.style.marginBottom=(F*.62/S1)+'px'; hiEl.style.color='#8f8f8f'; hiEl.style.fontWeight='400'; hiEl.style.fontStyle='normal';
      tag.style.color='#7F7F7F';
      const aF=Math.max(13,Math.min(15,F/1.1*.72)); Object.assign(aboutEl.style,{fontSize:aF+'px',lineHeight:'1.62',maxWidth:sideW+'px',color:'#8f8f8f',marginTop:'0px'}); }
    else { hiEl.style.fontSize=(tagPx*.88)+'px'; hiEl.style.fontWeight=hiEl.style.fontStyle=''; hiEl.style.marginBottom=(4*S0hi/S0)+'px'; hiEl.style.color='#5F5F5F'; tag.style.color='#7F7F7F'; ['fontSize','lineHeight','maxWidth','color','marginTop'].forEach(k=>aboutEl.style[k]=''); }
    S1_F=F; }
  r=wordsEl.getBoundingClientRect();
  // desktop: the "journeys" line sits on the same baseline as the bottom of the coffee cup
  let ty0;
  if(mobile) ty0=fbox.oy+fbox.oh+28-r.top;
  else { const L=ITEMS?itemLayout():null, t2=wordsEl.querySelector('.tag .t2').getBoundingClientRect(), hi=wordsEl.querySelector('.hi').getBoundingClientRect();
    const base=(t2.top-r.top)+.95*tagPx;
    if(L) ty0=L.cam.y+L.cam.h*280/300-r.top-base*S0+Math.max(4,H*.006);   // sits a touch lower than the camera's base
    else { const shEnd=fbox.oy+fbox.oh*1.0625; ty0=shEnd+H*.012-(hi.top-r.top)*S0-r.top; }
    const over=r.top+ty0+r.height*S0-(H-96); if(over>0) ty0-=over; }
  const tx0=(mobile?W*.06:W*.095)-r.left;
  const sc=S0+(S1-S0)*e;
  wordsEl.style.transform=`translate(${tx0*(1-e)}px,${ty0*(1-e)}px) scale(${sc})`;
  // the scale is visual only, so reserve the extra height it adds and keep an even gap before the description
  wordsEl.style.marginBottom=(!mobile&&e>.5)?(wordsEl.offsetHeight*(sc-1)+S1_F*.95)+'px':'';
  // docked: make greeting→slogan the same gap as slogan→description (the latter sets the rhythm)
  if(!mobile&&e>.99){ const hiE=wordsEl.querySelector('.hi'), q=x=>x.getBoundingClientRect();
    const g1=q(wordsEl.querySelector('.tag .t1')).top-q(hiE).bottom, g2=q(aboutEl).top-q(wordsEl.querySelector('.tag .t2')).bottom;
    if(Math.abs(g2-g1)>.5){ const cur=parseFloat(hiE.style.marginBottom)||0; hiE.style.marginBottom=(cur+(g2-g1)/(sc||1))+'px'; } }
  aboutEl.classList.toggle('hide',e<.85); document.body.classList.toggle('at-hero',e<.45);
  cueEl.style.opacity=Math.max(0,1-pS*4); lastE=e;
}
function placeText(){
  const L=document.getElementById('left'), Rt=document.getElementById('right');
  const fs=mobile?Math.max(26,Math.min(34,W*.075)):Math.max(28,Math.min(50,W*.029));
  document.documentElement.style.setProperty('--fs',fs+'px');
  if(!mobile){
    const gap=Math.max(60,fbox.ow*.17), cy=fbox.oy+fbox.oh/2;
    Object.assign(L.style,{left:'auto',right:(W-(fbox.ox-gap))+'px',top:cy+'px',textAlign:'left'});
    Object.assign(Rt.style,{right:'auto',left:(fbox.ox+fbox.ow+gap)+'px',top:cy+'px',textAlign:'left'});
  } else {
    Object.assign(L.style,{left:'0',right:'0',top:(fbox.oy-fs*3.9)+'px'});
    Object.assign(Rt.style,{left:'0',right:'0',top:(fbox.oy+fbox.oh+fs*1.2)+'px'});
  }
}
function panePath(g){
  const x0=fbox.x+FG.px0*k, x1=fbox.x+FG.px1*k, r=FG.r*k, u0=fbox.y+FG.up0*k, u1=fbox.y+FG.up1*k+2, l0=fbox.y+FG.lo0*k-2, l1=fbox.y+FG.lo1*k;
  g.moveTo(x0,u1); g.lineTo(x0,u0+r); g.arcTo(x0,u0,x0+r,u0,r); g.lineTo(x1-r,u0); g.arcTo(x1,u0,x1,u0+r,r); g.lineTo(x1,u1); g.closePath();
  g.moveTo(x0,l0); g.lineTo(x1,l0); g.lineTo(x1,l1-r); g.arcTo(x1,l1,x1-r,l1,r); g.lineTo(x0+r,l1); g.arcTo(x0,l1,x0,l1-r,r); g.closePath();
}
function rr(g,x,y,w,h,r){g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function buildFrame(){
  const c=document.createElement('canvas'); c.width=W*DPR; c.height=H*DPR; const g=c.getContext('2d'); g.scale(DPR,DPR);
  const R=rng(9), {x,y,w,h,r}=win, fr=Math.max(14,w*.032);
  // frame band (lilac, coloured-pencil)
  g.save(); g.beginPath(); rr(g,x-fr,y-fr,w+fr*2,h+fr*2,r+fr); g.moveTo(x+r,y); g.arcTo(x,y,x,y+h,r); g.arcTo(x,y+h,x+w,y+h,r); g.arcTo(x+w,y+h,x+w,y,r); g.arcTo(x+w,y,x,y,r); g.closePath();
  g.fillStyle=FRAME; g.fill('evenodd'); g.restore();
  // sill
  const sx=x-fr-w*.08, sw=w+fr*2+w*.16, sy=y+h+fr*.55, sh=fr*1.1;
  g.fillStyle='#f6f2e6'; g.fillRect(sx,sy,sw,sh); g.fillStyle='#e6e0d6'; g.fillRect(sx,sy+sh,sw,sh*.35);
  // soft shadow under the sill
  const sg=g.createLinearGradient(0,sy+sh,0,sy+sh+40); sg.addColorStop(0,'rgba(150,140,120,.14)'); sg.addColorStop(1,'rgba(150,140,120,0)'); g.fillStyle=sg; g.fillRect(sx,sy+sh*1.35,sw,40);
  // pencil texture on everything painted so far
  pencilLayer(g,W,H,['#e0dcd2','#f2e9cf','#d6d1c6','#ffffff'],R,{n:Math.round((w+fr*2)*(h+fr*2)/30),len:10,angle:-1.0,alpha:.3});
  // inner + outer outlines
  g.strokeStyle='#c4beb2'; g.globalAlpha=.75; g.lineWidth=1.1; g.beginPath(); rr(g,x-fr,y-fr,w+fr*2,h+fr*2,r+fr); g.stroke(); g.beginPath(); rr(g,x,y,w,h,r); g.stroke(); g.globalAlpha=1;
  g.save(); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='destination-out'; g.globalAlpha=.35; g.fillStyle=g.createPattern(TOOTH,'repeat'); g.fillRect(0,0,c.width,c.height); g.restore();
  return c;
}

// ============================================================ curtains
let curtains=[];
// curtains hang INSIDE the window opening, from a rod across the top of the glass
function openingBox(){ return {x0:fbox.x+FG.px0*k, x1:fbox.x+FG.px1*k, y0:fbox.y+FG.up0*k, y1:fbox.y+FG.lo1*k, r:FG.r*k}; }
function openingPath(g){ const o=openingBox(); g.moveTo(o.x0+o.r,o.y0); g.arcTo(o.x1,o.y0,o.x1,o.y1,o.r); g.arcTo(o.x1,o.y1,o.x0,o.y1,o.r); g.arcTo(o.x0,o.y1,o.x0,o.y0,o.r); g.arcTo(o.x0,o.y0,o.x1,o.y0,o.r); g.closePath(); }
function setupCurtains(){
  const o=openingBox(), top=o.y0+3, bottom=o.y1+2, F=10;
  curtains=[-1,1].map(side=>({side,width:(o.x1-o.x0)*.15,top,bottom,folds:[...Array(F)].map(()=>({o:0,v:0})),lift:0,lv:0}));
}
const CURT_OUT=()=>{const o=openingBox(); return (o.x1-o.x0)*.014;};
const curtX=c=>{const o=openingBox(), a=c.side<0?o.x0-CURT_OUT():o.x1+CURT_OUT(); return[a,a-c.side*c.width];};
// breeze: a soft constant sway plus gusts that come and go every few seconds
let gust=0, gustTarget=0, nextGust=2;
function stepCurtains(dt,t){
  curtains.forEach(c=>{ if(c.target!=null){ c.width+=(c.target-c.width)*Math.min(1,dt*10); if(!drag&&Math.abs(c.target-c.width)<.3) c.target=null; } });
  if(t>nextGust){ gustTarget=gustTarget>0.1?0:0.55+Math.random()*0.45; nextGust=t+(gustTarget?1.8+Math.random()*1.6:3+Math.random()*4); }
  gust+=(gustTarget-gust)*Math.min(1,dt*1.3);
  curtains.forEach((c,ci)=>{
    const inward=c.side<0?1:-1, F=c.folds.length;
    c.t=t;
    c.folds.forEach((f,i)=>{
      const depth=c.side<0?(i+1)/F:(F-i)/F;
      const flutter=Math.sin(t*(1.6+gust*2.2)+i*.8+ci*2)*(1.2+gust*3)+Math.sin(t*.55+i*1.3)*1.1;
      const target=inward*(gust*(8+depth*26)+Math.abs(flutter)*(.4+depth*.6));
      f.v+=((target-f.o)*18-f.v*3.6)*dt; f.o+=f.v*dt; f.o=Math.max(-26,Math.min(26,f.o));
    });
    const lt=-(gust*(c.bottom-c.top)*.035+Math.abs(Math.sin(t*2.1+ci))*gust*2);
    c.lv+=((lt-c.lift)*14-c.lv*3.6)*dt; c.lift+=c.lv*dt;
  });
}
function drawCurtain(c){
  const [a,b]=curtX(c), F=c.folds.length, L=Math.min(a,b), Rr=Math.max(a,b), H=c.bottom-c.top, t=c.t||0;
  // uneven fold widths, like real gathered cloth
  if(!c.wts){ const R=rng(c.side<0?5:9); c.wts=[...Array(F)].map(()=>.55+R()*.9); }
  const tot=c.wts.reduce((p,q)=>p+q,0); let acc=0;
  const xs=[L,...c.wts.map(w=>{acc+=w; return L+(Rr-L)*acc/tot;})];
  const depth=i=>c.side<0?i/F:(F-i)/F;
  // sway grows toward the hem, with a small ripple travelling down the cloth
  const o0=openingBox();
  const off=(i,v)=>{ const f=c.folds[Math.min(F-1,i)]; const fl=depth(i)*8*(c.side<0?1:-1);
    let d=(f.o+fl)*Math.pow(v,1.4)+Math.sin(v*5-t*2.4+i*.7)*(1.2+gust*2.2)*v;
    const inw=c.side<0?1:-1; if(d*inw<0) d=0; const x=xs[i]+d, ex=CURT_OUT(); if(x<o0.x0-ex) d=o0.x0-ex-xs[i]; if(x>o0.x1+ex) d=o0.x1+ex-xs[i]; return d; };
  const bot=i=>c.bottom-c.lift*depth(i)+Math.sin(i*1.9+t*.8)*2.2;
  const edge=(i,steps=10)=>{ const p=[]; for(let k=0;k<=steps;k++){ const v=k/steps; p.push([xs[i]+off(i,v), c.top+(bot(i)-c.top)*v]); } return p; };
  const outline=()=>{ ctx.beginPath(); ctx.moveTo(xs[0],c.top); for(let i=1;i<=F;i++) ctx.lineTo(xs[i],c.top);
    edge(F).forEach(p=>ctx.lineTo(p[0],p[1]));
    for(let i=F;i>0;i--){ const x0=xs[i]+off(i,1), x1=xs[i-1]+off(i-1,1); ctx.quadraticCurveTo((x0+x1)/2,(bot(i)+bot(i-1))/2+4,x1,bot(i-1)); }
    edge(0).reverse().forEach(p=>ctx.lineTo(p[0],p[1])); ctx.closePath(); };
  ctx.save(); ctx.beginPath(); openingPath(ctx); ctx.rect(o0.x0-CURT_OUT()-1,o0.y0+o0.r*.6,o0.x1-o0.x0+2*CURT_OUT()+2,(o0.y1-o0.y0)+(fbox.y+fbox.h-o0.y1)*.55); ctx.clip('nonzero');
  // base: translucent sheer cloth with a soft edge
  ctx.save(); if(CAN_BLUR) ctx.filter='blur(1.2px)'; outline(); ctx.fillStyle='rgba(246,243,236,.74)'; ctx.fill(); ctx.restore();
  ctx.save(); outline(); ctx.clip();
  // folds: soft vertical bands of light and shade that follow each fold's sway (no drawn lines)
  if(CAN_BLUR) ctx.filter=`blur(${Math.max(3,(Rr-L)/F*.32)}px)`;
  const spread=Math.min(1,Math.max(.25,(Rr-L)/(win.w*.15)));
  for(let i=0;i<F;i++){
    const A=edge(i,8), B=edge(i+1,8), mid=A.map((p,k)=>[(p[0]+B[k][0])/2,p[1]]);
    ctx.beginPath(); A.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); mid.slice().reverse().forEach(p=>ctx.lineTo(p[0],p[1])); ctx.closePath();
    const w8=(i%4===2)?(.6+.3*Math.sin(i*2.3+1.1)**2):0; if(w8){ ctx.fillStyle=`rgba(210,202,184,${.26*w8})`; ctx.fill(); }
    const HL=[.55,0,.5,.3,0,.55,.28,0,.5,0][i%10]*(.6+.4*spread);
    if(HL){ ctx.beginPath(); mid.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); B.slice().reverse().forEach(p=>ctx.lineTo(p[0],p[1])); ctx.closePath();
    ctx.fillStyle=`rgba(255,255,253,${HL})`; ctx.fill(); }
  }
  ctx.filter='none';
  // a slightly denser hem, light glowing through near the glass, gentle shade under the rod
  const hem=ctx.createLinearGradient(0,c.bottom-H*.09,0,c.bottom); hem.addColorStop(0,'rgba(240,236,226,0)'); hem.addColorStop(.35,'rgba(240,236,226,.45)'); hem.addColorStop(1,'rgba(232,226,214,.55)');
  ctx.fillStyle=hem; ctx.fillRect(L-30,c.bottom-H*.1,Rr-L+60,H*.2);
  const inner=c.side<0?Rr:L, glow=ctx.createLinearGradient(inner,0,inner-(c.side<0?1:-1)*(Rr-L)*.6,0);
  glow.addColorStop(0,'rgba(255,252,238,.35)'); glow.addColorStop(1,'rgba(255,252,238,0)'); ctx.fillStyle=glow; ctx.fillRect(L-30,c.top,Rr-L+60,H+20);
  const topSh=ctx.createLinearGradient(0,c.top,0,c.top+H*.12); topSh.addColorStop(0,'rgba(180,170,150,.16)'); topSh.addColorStop(1,'rgba(180,170,150,0)'); ctx.fillStyle=topSh; ctx.fillRect(L-30,c.top,Rr-L+60,H*.12);
  ctx.globalAlpha=.06; ctx.fillStyle=ctx.createPattern(TOOTH2,'repeat'); ctx.fillRect(L-40,c.top,Rr-L+80,H+20);
  ctx.restore();
  ctx.restore();
}
function drawRod(){
  const o=openingBox(), y=o.y0+2.6;
  ctx.save(); ctx.beginPath(); openingPath(ctx); ctx.clip();
  const g=ctx.createLinearGradient(0,y-2.5,0,y+2.5); g.addColorStop(0,'#efebe2'); g.addColorStop(1,'#bdb5a6');
  ctx.fillStyle=g; ctx.fillRect(o.x0,y-2.2,o.x1-o.x0,4.4);
  ctx.fillStyle='rgba(150,140,120,.18)'; ctx.fillRect(o.x0,y+2.2,o.x1-o.x0,1.6);
  ctx.restore();
}
const hitCurtain=(px,py)=>curtains.find(c=>{const[a,b]=curtX(c);return px>Math.min(a,b)-14&&px<Math.max(a,b)+14&&py>c.top-10&&py<c.bottom+12;});

// ============================================================ birds + glass of water + light patch
let birds=[];
// a little flock of gulls: they burst up from the click, flap hard, then settle into glides with the odd wingbeat,
// banking along their path and drifting apart, each with its own size, rhythm and depth
function flock(px,py,n=6,big=1){ const dir=Math.random()<.5?1:-1;
  for(let i=0;i<n;i++){ const depth=.55+Math.random()*.6;
    birds.push({x:px+(Math.random()-.5)*60,y:py+(Math.random()-.5)*34,vx:dir*(70+Math.random()*60)*depth,vy:-(45+Math.random()*55)*depth,
      ph:Math.random()*6,rate:7.5+Math.random()*2.5,s:(8+Math.random()*6)*depth*big,depth,white:big>1,life:0,glide:0,nextGlide:.9+Math.random()*1.2,bank:0,seed:Math.random()*10}); } }
function gull(x,y,s,flap,bank,dir,col,alpha){
  // a chunky cartoon gull: broad tapered wings, plump body, round head; white birds get a little beak and eye
  const inner=flap, outer=Math.sin(Math.asin(Math.max(-1,Math.min(1,flap)))-.55), cute=col==='#ffffff';
  ctx.save(); ctx.translate(x,y); ctx.rotate(bank); ctx.scale(dir,1); ctx.globalAlpha=alpha; ctx.fillStyle=col;
  const wing=sx=>{ const ey=-inner*s*.55, ty=-outer*s*.9+(inner<0?s*.15:0), elbowX=sx*s*.5, tipX=sx*s*(1.18-.12*Math.abs(outer));
    ctx.beginPath(); ctx.moveTo(-s*.16,-s*.06);
    ctx.bezierCurveTo(sx*s*.16,ey*.6-s*.14, elbowX-sx*s*.12,ey-s*.1, elbowX,ey-s*.04);               // thick leading edge
    ctx.bezierCurveTo(elbowX+sx*s*.24,ey+(ty-ey)*.4-s*.07, tipX-sx*s*.1,ty-s*.05, tipX,ty);         // to a soft point
    ctx.quadraticCurveTo(tipX+sx*s*.03,ty+s*.05, tipX-sx*s*.08,ty+s*.08);
    ctx.bezierCurveTo(tipX-sx*s*.34,ty+s*.2, elbowX+sx*s*.12,ey+s*.28, elbowX-sx*s*.08,ey+s*.24);    // broad trailing edge
    ctx.bezierCurveTo(sx*s*.3,ey*.45+s*.2, s*.06,s*.16, s*.14,s*.08); ctx.closePath(); ctx.fill(); };
  wing(1);
  // plump body with a round head and a short notched tail
  ctx.beginPath(); ctx.moveTo(s*.44,-s*.14);
  ctx.bezierCurveTo(s*.6,-s*.12, s*.6,s*.06, s*.42,s*.1);
  ctx.bezierCurveTo(s*.22,s*.22, -s*.14,s*.22, -s*.36,s*.12);
  ctx.quadraticCurveTo(-s*.5,s*.18,-s*.56,s*.14); ctx.quadraticCurveTo(-s*.5,s*.07,-s*.52,s*.02); ctx.quadraticCurveTo(-s*.58,-s*.04,-s*.5,-s*.06);
  ctx.bezierCurveTo(-s*.2,-s*.12, s*.2,-s*.2, s*.44,-s*.14); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=alpha*.95; wing(-1);
  ctx.restore(); }
function drawBirds(dt,color){
  birds.forEach(b=>{ b.life+=dt;
    // flapping climb first, then glides broken by short bursts of wingbeats
    if(b.glide>0){ b.glide-=dt; } else if(b.life>b.nextGlide){ b.glide=.7+Math.random()*1.1; b.nextGlide=b.life+b.glide+.5+Math.random()*.8; }
    const gliding=b.glide>0, lift=gliding?-4:-14;
    b.vy+=(lift-b.vy*.35)*dt*(gliding?.6:1); b.vy+=Math.sin(b.life*1.6+b.seed)*6*dt;
    b.x+=b.vx*dt; b.y+=b.vy*dt;
    b.ph+=dt*(gliding?0:b.rate*(b.life<.8?1.35:1));
    const flapTarget=gliding?.12+Math.sin(b.life*2+b.seed)*.06:Math.sin(b.ph);
    b.flap=b.flap==null?flapTarget:b.flap+(flapTarget-b.flap)*Math.min(1,dt*(gliding?4:30));
    const bankT=Math.atan2(b.vy,Math.abs(b.vx))*.55*Math.sign(b.vx)+Math.sin(b.life*1.3+b.seed)*.08; b.bank+=(bankT-b.bank)*Math.min(1,dt*3);
    const fade=Math.min(1,b.life*4)*Math.min(1,(9-b.life)/1.2);
        gull(b.x,b.y+(gliding?0:-b.flap*b.s*.06),b.s,b.flap,b.bank,b.vx<0?-1:1,b.white?'#ffffff':color,(b.white?.97:(.55+.4*b.depth))*fade); });
  birds=birds.filter(b=>b.life<9&&b.y>win.y-80&&b.x>win.x-90&&b.x<win.x+win.w+90);
}
function drawGlass(t,waterCol,bob){
  const fr=Math.max(14,win.w*.032), gx=win.x+win.w*.8, base=win.y+win.h+fr*.55+1, gw=Math.max(22,win.w*.05), gh=gw*1.45;
  const tilt=Math.sin(t*8.5)*1.2+bob*1.5, lvl=base-gh*.52;
  ctx.save();
  ctx.fillStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(gx-gw/2,base-gh); ctx.lineTo(gx+gw/2,base-gh); ctx.lineTo(gx+gw*.42,base); ctx.lineTo(gx-gw*.42,base); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle=waterCol; ctx.globalAlpha=.55; ctx.beginPath(); ctx.moveTo(gx-gw,lvl-tilt); ctx.lineTo(gx+gw,lvl+tilt); ctx.lineTo(gx+gw,base+2); ctx.lineTo(gx-gw,base+2); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.strokeStyle='#aab3b4'; ctx.globalAlpha=.75; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(gx-gw/2,base-gh); ctx.lineTo(gx-gw*.42,base); ctx.lineTo(gx+gw*.42,base); ctx.lineTo(gx+gw/2,base-gh); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(gx,base-gh,gw/2,2.4,0,0,7); ctx.stroke();
  ctx.globalAlpha=.8; ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(gx-gw*.3,base-gh*.85); ctx.lineTo(gx-gw*.26,base-gh*.2); ctx.stroke();
  ctx.restore();
}
function drawLight(col,shadowXs,dim){
  const cx=win.x+win.w/2, cy=win.y+win.h/2;
  ctx.save();
  const g=ctx.createRadialGradient(cx,cy,win.w*.3,cx,cy,win.w*1.05); g.addColorStop(0,col); g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.globalAlpha=.3*(1-dim); ctx.fillStyle=g; ctx.fillRect(cx-win.w*1.2,cy-win.h*1.2,win.w*2.4,win.h*2.4);
  // the window's light thrown onto the floor below, softly skewed
  const fy=win.y+win.h+Math.max(14,win.w*.032)*2.4, fh=Math.min(H-fy-10,win.h*.32);
  if(fh>20){ ctx.globalAlpha=.4*(1-dim); const fg=ctx.createLinearGradient(0,fy,0,fy+fh); fg.addColorStop(0,'rgba(255,241,196,.0)'); fg.addColorStop(.35,'rgba(255,241,196,.8)'); fg.addColorStop(1,'rgba(255,246,214,0)');
    ctx.fillStyle=fg; ctx.beginPath(); ctx.moveTo(win.x+win.w*.05,fy); ctx.lineTo(win.x+win.w*.95,fy); ctx.lineTo(win.x+win.w*1.15,fy+fh); ctx.lineTo(win.x+win.w*.25,fy+fh); ctx.closePath();
    if(CAN_BLUR) ctx.filter='blur(8px)'; ctx.fill(); ctx.filter='none';
    ctx.globalAlpha=.12; ctx.fillStyle='#b9b0a0'; shadowXs.forEach(([fx,fw])=>{const x=win.x+(1-fx)*win.w; ctx.fillRect(x+win.w*.2,fy,fw*win.w,fh);}); }
  ctx.restore();
}
function drawSillLight(col,shadowXs,dim){
  const fr=Math.max(14,win.w*.032), sx=win.x, sy=win.y+win.h+fr*.55, sw=win.w, sh=fr*1.1;
  ctx.save(); ctx.globalAlpha=.55*(1-dim); ctx.fillStyle=col; ctx.fillRect(sx+sw*.04,sy+1,sw*.92,sh*.75);
  ctx.globalAlpha=.22; ctx.fillStyle='#a9a39a'; shadowXs.forEach(([fx,fw])=>ctx.fillRect(sx+(1-fx)*sw-sw*fw/2+sw*.15,sy+1,fw*sw,sh*.75));
  ctx.restore();
}
// ============================================================ route (scene stops)
function markRoute(i){}

// ============================================================ loop
// ============================================================ loop: story, train speed, transitions
const sm01=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const hexRGB=h=>{ const n=parseInt(h.slice(1),16); return [n>>16&255,n>>8&255,n&255]; };
const mixC=(a,b,t)=>{ const A=hexRGB(a),B=hexRGB(b); return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`; };
function skyAt(ci,u){ const a=SKYK[ci], b=SKYK[(ci+1)%SKYK.length], t=sm01((u-.6)/.4), o={}; for(const k in a) o[k]=mixC(a[k],b[k],t); return o; }
function drawSky(st){ const gr=ctx.createLinearGradient(0,win.y,0,win.y+win.h); gr.addColorStop(0,st.top); gr.addColorStop(.55,st.mid); gr.addColorStop(1,st.hz);
  ctx.fillStyle=gr; ctx.fillRect(win.x-2,win.y-6,win.w+4,win.h+12);
  if(st.sunA>.01&&!(cur===10||cur===11||cur===14)){ const sx=win.x+win.w*st.sunX, sy=win.y+win.h*st.sunY, r=win.h*.05, warm=Math.max(st.refl,st.warm);
    const gl=ctx.createRadialGradient(sx,sy,r*.8,sx,sy,r*5); gl.addColorStop(0,`rgba(255,${Math.round(236-40*warm)},${Math.round(190-70*warm)},${.55*st.sunA})`); gl.addColorStop(1,'rgba(255,220,160,0)');
    ctx.fillStyle=gl; ctx.fillRect(sx-r*5,sy-r*5,r*10,r*10); ctx.globalAlpha=st.sunA; ctx.fillStyle=mixC('#fffbe8','#fff4dc',warm); ctx.beginPath(); ctx.arc(sx,sy,r,0,7); ctx.fill(); ctx.globalAlpha=1; } }
const NSTARS=[...Array(60)].map((_,i)=>{ const r=rng(i*53+9); return [r(),.04+r()*.6,.6+r()*1.3,r()*6]; });
function drawNight(st){ if(st.night<.01) return; ctx.save();
  NSTARS.forEach(([x,y,r,ph])=>{ ctx.globalAlpha=st.night*(.55+.45*Math.sin(T*1.6+ph)); ctx.fillStyle='#f6e7a8'; ctx.beginPath(); ctx.arc(win.x+x*win.w,win.y+y*win.h,r,0,7); ctx.fill(); });
  const mx=win.x+win.w*.78, my=win.y+win.h*.58, mr=win.h*.035; ctx.globalAlpha=st.night; const mg=ctx.createRadialGradient(mx,my,0,mx,my,mr*4); mg.addColorStop(0,'rgba(250,226,150,.35)'); mg.addColorStop(1,'rgba(250,226,150,0)'); ctx.fillStyle=mg; ctx.fillRect(mx-mr*4,my-mr*4,mr*8,mr*8);
  ctx.fillStyle='#f6d77a'; ctx.beginPath(); ctx.arc(mx,my,mr,0,7); ctx.fill(); ctx.globalCompositeOperation='destination-out'; ctx.beginPath(); ctx.arc(mx+mr*.5,my-mr*.25,mr*.9,0,7); ctx.fill(); ctx.restore(); }
// ---- Chicago: an L train sliding past in front, then snow
let lTrain=null, snow=[], LT_DONE=false, PILE=0;
function stepChicago(dt){ const on=cur===16;
  if(on&&!lTrain&&!LT_DONE){ lTrain={x:-win.w*1.1}; LT_DONE=true; }
  if(lTrain){ lTrain.x+=win.w*.42*dt; if(lTrain.x>win.w*1.2) lTrain=null; }
  if(((cur===16&&ct>2.2)||cur===17)&&!(cur===17&&trans&&fadeK>.6)&&!(cur===16&&trans&&nx!==17&&fadeK>.6)) for(let i=0;i<dt*90;i++) snow.push({x:win.x-40+Math.random()*(win.w+80),y:win.y-12-Math.random()*20,v:40+Math.random()*60,r:1+Math.random()*2.6,ph:Math.random()*6});
  snow.forEach(f=>{ f.y+=f.v*dt; f.x+=(Math.sin(T*1.5+f.ph)*14-30)*dt; }); snow=snow.filter(f=>f.y<win.y+win.h+10); }
let CHI_P0=null; const CHI_V=.13, CHI_X=1.92;
function drawChiLandmarks(a){ if(CHI_P0==null) return; const k=win.h/483, d=(P-CHI_P0)*CHI_V*win.w, by=win.y+win.h*.835, bot=win.y+win.h*.862;
  const bx=win.x+win.w*CHI_X-d, tx=bx-84*k;
  ctx.save(); ctx.globalAlpha=a;

  
  if(tx>win.x-300*k&&tx<win.x+win.w+300*k){ ctx.save(); ctx.translate(tx,win.y+win.h+2); ctx.scale(1.1*k,1.1*k); xmasTree(ctx,0,0,rng(77)); ctx.restore(); }
  ctx.restore(); }
function lStation(ex){ const H6=win.h+6, k=win.h/483, ty=win.y-3+.86*H6, tH=.025*H6, gy=win.y-3+.97*H6, hw=128*k, hh=44*k;
  ctx.save();
  ctx.fillStyle='#0f1029'; ctx.fillRect(ex-8,ty,18*k,gy-ty);                       // end column
  ctx.fillRect(ex-12,ty,hw+16,tH);                                                  // platform slab
  ctx.fillStyle='#1b1e48'; ctx.beginPath(); ctx.moveTo(ex-8,ty+tH); ctx.lineTo(ex-8-74*k,gy); ctx.lineTo(ex-8-60*k,gy); ctx.lineTo(ex-8,ty+tH+18*k); ctx.closePath(); ctx.fill(); // stairs down to the street
  ctx.strokeStyle='#2e3266'; ctx.lineWidth=1.4; for(let j=1;j<9;j++){ const u=j/9, sx=ex-8-74*k*u, sy=ty+tH+(gy-ty-tH)*u; ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx+12*k,sy); ctx.stroke(); }
  ctx.strokeStyle='#4a4f8a'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(ex-4,ty-14*k); ctx.lineTo(ex-4-76*k,gy-16*k); ctx.stroke();  // handrail
  ctx.fillStyle='#23275a'; ctx.fillRect(ex-4,ty-hh,hw,hh);                         // station house
  ctx.fillStyle='#3b4183'; ctx.beginPath(); ctx.moveTo(ex-14,ty-hh); ctx.lineTo(ex+hw+8,ty-hh); ctx.lineTo(ex+hw-2,ty-hh-10*k); ctx.lineTo(ex-4,ty-hh-10*k); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=.5; ctx.fillStyle='#e9ecf6'; ctx.fillRect(ex-14,ty-hh,hw+22,2*k); ctx.globalAlpha=1;
  for(let j=0;j<5;j++){ ctx.fillStyle='#ffe0a0'; ctx.fillRect(ex+20*k+j*20*k,ty-hh+14*k,12*k,14*k); }
  ctx.fillStyle='#ffe0a0'; ctx.fillRect(ex+2*k,ty-hh+12*k,12*k,hh-12*k);                // lit doorway
  const lg=ctx.createRadialGradient(ex+hw*.5,ty-hh*.4,0,ex+hw*.5,ty-hh*.4,hw*.7); lg.addColorStop(0,'rgba(255,214,140,.22)'); lg.addColorStop(1,'rgba(255,214,140,0)'); ctx.fillStyle=lg; ctx.fillRect(ex-hw*.2,ty-hh*1.6,hw*1.4,hh*2.4);
  ctx.fillStyle='#3d5fb0'; ctx.beginPath(); ctx.arc(ex+hw-14*k,ty-hh-20*k,9*k,0,7); ctx.fill(); ctx.fillStyle='#fff'; ctx.font=`700 ${11*k}px "Outfit", sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('L',ex+hw-14*k,ty-hh-19.5*k);
  ctx.fillStyle='#0f1029'; ctx.fillRect(ex+hw-15*k,ty-hh-12*k,2*k,4*k);
  ctx.restore(); }
function drawChiSign(a){ if(CHI_P0==null) return; const sc=win.h/483*1.05;
  [0].forEach(o=>{ const x=win.x+win.w*CHI_X-(P-CHI_P0)*CHI_V*win.w-282*win.h/483, base=win.y+win.h*.81; if(x<win.x-200||x>win.x+win.w+200) return;
    ctx.save(); ctx.globalAlpha=a; ctx.fillStyle='#cbb38a'; ctx.fillRect(x-30*sc,base-4,140*sc,win.y+win.h*.975-base+4);
    ctx.translate(x,base); ctx.scale(sc,sc); chiSign(ctx,0,0);
    // LED bulbs chasing around the sign and the marquee
    const bulb=(bx,by,i)=>{ const on=Math.sin(T*6-i*.9)>-.2; ctx.fillStyle=on?'#fff2b8':'#8a5a2e'; ctx.beginPath(); ctx.arc(bx,by,1.9,0,7); ctx.fill(); if(on){ ctx.globalAlpha=a*.35; ctx.beginPath(); ctx.arc(bx,by,4.5,0,7); ctx.fill(); ctx.globalAlpha=a; } };
    let i=0; const scx=-36, sw2=20, sy=-235, sh=190; for(let yy=sy;yy<=sy+sh;yy+=9){ bulb(scx-sw2,yy,i++); bulb(scx+sw2,yy,i++); }
    for(let xx=-58;xx<=98;xx+=8){ bulb(xx,-46,i++); bulb(xx,-17,i++); }
    ctx.restore(); }); }
function drawUMFlag(a){ const sw=win.w*2, off=((P*LAYERS[2].speed*win.w+((ADJ[18]&&ADJ[18][2])||0))%sw+sw)%sw, k=(win.h+6)/win.h;
  [0,sw].forEach(o=>{ const x=win.x-off+o+sw*.5+1.5, top=win.y-3+(win.h*.9-118-30)*k; if(x<win.x-80||x>win.x+win.w+80) return;
    ctx.save(); ctx.globalAlpha=a; const fw=38, fh=24; ctx.fillStyle='#1f2f6a'; ctx.beginPath(); ctx.moveTo(x,top);
    for(let i=0;i<=10;i++){ const u=i/10; ctx.lineTo(x+u*fw,top+Math.sin(T*5-u*4)*3*u); } for(let i=10;i>=0;i--){ const u=i/10; ctx.lineTo(x+u*fw,top+fh+Math.sin(T*5-u*4)*3*u); } ctx.closePath(); ctx.fill();
    ctx.fillStyle='#f2c94c'; ctx.font='800 15px "Outfit", sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('M',x+fw*.5,top+fh/2+Math.sin(T*5-2)*1.5); ctx.restore(); }); }
function drawLTrain(a){ if(!lTrain) return; const y=win.y+win.h*.805, H=win.h*.055, carW=win.w*.22; ctx.save(); ctx.globalAlpha=a;
  for(let k=0;k<4;k++){ const x=win.x+lTrain.x+k*(carW+6); ctx.fillStyle='#2b2f5e'; ctx.beginPath(); ctx.roundRect(x,y,carW,H,[k===3?14:3,k===3?14:3,2,2]); ctx.fill(); ctx.fillStyle='#3d4380'; ctx.fillRect(x,y+H*.72,carW,H*.1);
    for(let j=0;j<7;j++){ const wx=x+10+j*(carW-20)/7; ctx.fillStyle='#ffe0a0'; ctx.fillRect(wx,y+H*.22,(carW-20)/7-6,H*.36); } }
  ctx.restore(); }
let LCDV=false;
function drawPile(){ if(PILE<.01||LCDV) return; const kk=fbox.w/FG.w, b=fbox.y+FG.lo1*kk+2, R=rng(42); ctx.save(); ctx.globalAlpha=Math.min(1,PILE*1.4);
  ctx.fillStyle='#f7f9fc'; ctx.beginPath(); ctx.moveTo(win.x-10,b+10); for(let x=0;x<=win.w+20;x+=12){ const e=Math.min(x,win.w-x)/win.w, hh=(10+R()*8+Math.max(0,.22-e)*260)*PILE; ctx.lineTo(win.x-10+x,b-hh); } ctx.lineTo(win.x+win.w+10,b+10); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(200,212,230,.55)'; ctx.beginPath(); ctx.moveTo(win.x-10,b+10); for(let x=0;x<=win.w+20;x+=12){ const e=Math.min(x,win.w-x)/win.w; ctx.lineTo(win.x-10+x,b-(2+Math.max(0,.15-e)*80)*PILE); } ctx.lineTo(win.x+win.w+10,b+10); ctx.closePath(); ctx.fill();
  [[win.x,1],[win.x+win.w,-1]].forEach(([cx,d])=>{ ctx.fillStyle='#f7f9fc'; ctx.beginPath(); ctx.ellipse(cx,b-14*PILE,60*PILE,38*PILE,0,0,7); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx,b-56*PILE,16*PILE,40*PILE,0,0,7); ctx.fill(); });
  ctx.restore(); }
function drawSnow(){ if(!snow.length) return; ctx.save(); ctx.fillStyle='rgba(255,255,255,.9)'; snow.forEach(f=>{ ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,7); ctx.fill(); }); ctx.restore(); }
function drawSunDisk(st,a){ const sx=win.x+win.w*st.sunX, sy=win.y+win.h*st.sunY, r=win.h*.05, warm=Math.max(st.refl,st.warm);
  const gl=ctx.createRadialGradient(sx,sy,r*.8,sx,sy,r*5); gl.addColorStop(0,`rgba(255,${Math.round(236-40*warm)},${Math.round(190-70*warm)},${.55*st.sunA*a})`); gl.addColorStop(1,'rgba(255,220,160,0)');
  ctx.fillStyle=gl; ctx.fillRect(sx-r*5,sy-r*5,r*10,r*10); ctx.globalAlpha=st.sunA*a; ctx.fillStyle=mixC('#fffbe8','#fff4dc',warm); ctx.beginPath(); ctx.arc(sx,sy,r,0,7); ctx.fill(); ctx.globalAlpha=1; }
// ---- Seattle: Rainier behind everything, sun glitter on the water, gulls, rain
let RAINIER=null, rainM=null, rain=[];
function rainierCanvas(){ if(RAINIER) return RAINIER; const W2=win.w*.95, H2=win.h*.42, c=document.createElement('canvas'); c.width=Math.ceil(W2*GS); c.height=Math.ceil(H2*GS); const g=c.getContext('2d'); g.scale(GS,GS); const R=rng(808);
  const px=W2*.5, py=H2*.06;
  const prof=x=>{ const u=(x-px)/(W2*.5); const a=Math.abs(u); let y=py+(H2-py)*Math.min(1,Math.pow(a,1.35)*1.1); y+=Math.sin(x*.045)*2.5+Math.sin(x*.013+1)*4; if(a<.06) y=py+(.06-a)*0+Math.pow(a/.06,2)*(H2*.02); return y; };
  const path=()=>{ g.beginPath(); g.moveTo(0,H2); for(let x=0;x<=W2;x+=3) g.lineTo(x,prof(x)); g.lineTo(W2,H2); g.closePath(); };
  path(); g.fillStyle='#8e93bf'; g.fill();
  g.save(); path(); g.clip();
  // snowfield above a ragged snowline
  g.fillStyle='#f8ecdc'; g.beginPath(); g.moveTo(0,0); for(let x=0;x<=W2;x+=6){ const a=Math.abs((x-px)/(W2*.5)); g.lineTo(x,H2*(.42+a*.25)+Math.sin(x*.09)*8+Math.sin(x*.031)*10); } g.lineTo(W2,0); g.closePath(); g.fill();
  // warm sunset light on the right face
  // blue glacier shadows streaking down the left
  for(let i=0;i<16;i++){ const x=px-R()*W2*.4, y=prof(x)+6+R()*H2*.35, L=14+R()*40; g.save(); g.translate(x,y); g.rotate(.5+R()*.4); pill(g,0,0,L,5+R()*6,'#a4acd8',.9); g.restore(); }
  for(let i=0;i<10;i++){ const x=px+R()*W2*.35, y=prof(x)+10+R()*H2*.3, L=12+R()*30; g.save(); g.translate(x,y); g.rotate(-.5-R()*.4); pill(g,0,0,L,4+R()*5,'#d9a7a8',.7); g.restore(); }
  g.restore(); grain(g,W2,H2,.8); return RAINIER={c,W2,H2}; }
function drawRainier(){ if(!rainM||rainM.a<=0) return; const M=rainierCanvas(); ctx.globalAlpha=sm01(Math.min(1,rainM.a)); ctx.drawImage(M.c,win.x+rainM.x-M.W2*.5,win.y+win.h*.8-M.H2,M.W2,M.H2); ctx.globalAlpha=1; }
function drawGlitter(){ if(SKY.refl<.02||(cur!==10&&cur!==11)) return; const sx=win.x+win.w*SKY.sunX, hz=win.y+win.h*.705; ctx.save();
  if(trans&&trans.type==='arrive'){ const ex=win.x+win.w-(P-trans.P0)*trans.v*win.w; ctx.beginPath(); ctx.rect(win.x-10,win.y,ex-win.x+10-30,win.h+10); ctx.clip(); } ctx.globalAlpha=SKY.refl*.85; const R=rng(Math.floor(T*6));
  for(let k=0;k<26;k++){ const t=k/26, y=hz+4+t*win.h*.28, ww=8+t*90; ctx.fillStyle=k%3?'#ffe2a6':'#fff3d2'; ctx.beginPath(); ctx.ellipse(sx+(R()-.5)*ww*.6,y,ww*(.3+R()*.5),1.6+t*2.2,0,0,7); ctx.fill(); } ctx.restore(); }
function stepRain(dt){ const on=(cur===13&&!(trans&&fadeK>.35))||(nx===13&&trans&&fadeK>.55); if(on) for(let i=0;i<dt*150;i++) rain.push({x:win.x-60+Math.random()*(win.w+120),y:win.y-14-Math.random()*20,v:520+Math.random()*220,l:10+Math.random()*12});
  rain.forEach(d=>{ d.y+=d.v*dt; d.x-=d.v*.18*dt; }); rain=rain.filter(d=>d.y<win.y+win.h+20); }
function drawRain(){ if(!rain.length) return; ctx.save(); ctx.strokeStyle='rgba(236,240,252,.6)'; ctx.lineWidth=1.3; ctx.lineCap='round'; ctx.beginPath(); rain.forEach(d=>{ ctx.moveTo(d.x,d.y); ctx.lineTo(d.x+d.l*.18,d.y-d.l); }); ctx.stroke(); ctx.restore(); }
let NOISE_PAT=null;

// ---- story state
let ci=0, ct=0, trans=null, cur=STORY[0].s, nx=STORY[1].s, fadeK=0, T=0, P=0, spd=0, lastSpd=0, jolt=-9, last=performance.now(), nextSpawnP=0;
let LITE=0, LITEC={}, DIM=0, DIMC={}, LOW=0, YEL=0, DRY_SQ=0, SKY=SKYK[0], lanterns=[], rider=null, ADJ={};
const ARRIVE_V=.38;   // the near layer's speed: arriving scenery is pinned to it
let STOP_T=0; const BRAKE=1.6;
function goTo(){}
function willowsDue(){ return false; }
function softBand(s,st){ return win.w*(s===18?.22:(st.v||1)<.7?.55:.45); }
function trainSpeed(){
  const st=events.find(e=>e.k==='station'&&e.brake);
  if(st){ const rem=st.x-win.w*.08; if(rem<=.5){ st.x=win.w*.08; st.brake=false; STOP_T=T; return 0; } const B=1+.6*(trans?sm01(fadeK/.25):1); return Math.min(B,B*Math.sqrt(rem/(win.w*BRAKE))); }
  if(ci===0) return sm01((T-STOP_T-1.4)/3.2);              // waiting at the platform, then pulling away
  if(cur===13&&trans&&nx===16) return 1+.2*sm01(fadeK/.2)*(1-sm01((fadeK-.82)/.18));
  return 1;
}
function enterChapter(){
  const s=STORY[ci].s;
  if(s===0){ if(!events.some(e=>e.k==='station')){ events.push({k:'station',x:win.w*.08,f:.8,fadeIn:true}); events.push({k:'pole',x:win.w*.08+win.w*1.28,f:.8}); } nextSpawnP=P+.9; }
}
function advance(){ ci=(ci+1)%STORY.length; ct=0; cur=STORY[ci].s; if(cur===6){ SIGN_DONE=false; } if(cur===0){ herd=[]; racers=null; desertT=-1; rain=[]; snow=[]; lTrain=null; LT_DONE=false; CHI_P0=null; } nx=STORY[(ci+1)%STORY.length].s; fadeK=0; want(nx);
  const n2=STORY[(ci+2)%STORY.length].s; want(n2);
  for(const k in bank) if(+k!==cur&&+k!==nx&&+k!==n2){ delete bank[k]; if(k!=cur) delete ADJ[k]; } }
function stepStory(dt){ const ch=STORY[ci];
  ct+=dt; YEL=(trans&&trans.type==='arrive'&&STORY[(ci+1)%STORY.length].cap==='gwallEnd')?sm01(((P-trans.P0)*trans.v-.5)/.6):(cur===4&&nx===8)?1:0; LITE=cur===16?.6*sm01((ct-(ch.d-5))/5)+(trans?.4*sm01(fadeK):0):0; DIM=cur===13?Math.min(1,.45*sm01(ct/6)+(trans?.55*sm01(fadeK/.55):0)):0; LOW=cur===3?1:(cur===2&&nx===3&&trans)?sm01(fadeK):0; DRY_SQ=cur===8?sm01((ct-.05)/1.1):nx===8?0:DRY_SQ; want(cur); want(nx);
  for(const gs of [17,18]){ if((nx===gs||cur===gs)&&ready(gs)){ let done=false; for(let i=2;i<=4&&!done;i++){ const c=bank[gs][i]; if(c&&!c['m'+gapFrac(gs,i)]){ colMask(c,gapFrac(gs,i)); done=true; } } if(done) break; } }
  if((cur===12||nx===13)&&ready(13)){ for(let i=1;i<LAYERS.length;i++){ const sc=bank[13][i]; if(sc&&!(DIMC[i]&&DIMC[i].src===sc)){ dimC(sc,i); break; } } }
  const nch=STORY[(ci+1)%STORY.length];
  if(!trans && ready(nx) && ct>=ch.d){ trans={type:nch.via,t:0,f:nch.f,P0:P,gap:(nch.s===0&&cur===18)?findGaps(18):(nch.s===18&&cur===17)?findGaps(17):null,v:nch.cap==='build'?LAYERS[2].speed:ARRIVE_V*(nch.v||1),off:nch.s===1?0:nch.cap==='soft'?softBand(nch.s,nch):nch.cap==='gwallEnd'?win.w*.06:0};
    if(SCENES[nch.s].seed!=null&&SCENES[nch.s].seed===SCENES[cur].seed&&ADJ[cur]) ADJ[nch.s]=ADJ[cur].slice();
    if(nch.via==='arrive'&&nch.s===1){ const ww=win.w*.32; [[win.w*.06,'tpine'],[win.w*.74,'tpine2'],[win.w*.92,'tpine']].forEach(([dx,k])=>events.push({k,x:win.w+trans.off+dx-ww*.5,f:ARRIVE_V/FG_SPEED})); }
    if(nch.s===3&&rider) rider.fadeAt=T;
    if(nch.s===16){ CHI_P0=P; ADJ[16]=LAYERS.map((L,i)=>{ const sw=win.w*2; return ((-P*L.speed*win.w)%sw+sw)%sw; }); }
    if(SCENES[nch.s].seed!=null&&SCENES[nch.s].seed===SCENES[cur].seed&&ADJ[cur]) ADJ[nx]=ADJ[cur].slice();
    if(nch.via==='arrive'&&!(SCENES[nch.s].seed!=null&&SCENES[nch.s].seed===SCENES[cur].seed)){ ADJ[nx]=LAYERS.map((L,i)=>{ const sw=win.w*2; return i>=2?((-win.w-(cur===17&&trans.gap?trans.gap[i]+4:trans.off)-P*L.speed*win.w)%sw+sw)%sw:0; }); } if(nch.s===0){ enterChapterSoon=true; const need=trans.gap?Math.max(...[2,3,4].map(i=>(win.w+trans.gap[i])/(LAYERS[i].speed*win.w)))+.05:(1.12+trans.off/win.w)/trans.v; events=events.filter(e=>e.k!=='station'); events.push({k:'station',x:win.w*(.08+1.24*need+.12),f:.8,brake:true}); } if(nch.s===11){ const M=rainierCanvas(); rainM={x:win.w+M.W2*.5+30,a:1}; } if(nch.s===14) for(let k=0;k<3;k++) flock(win.x+win.w*(.3+k*.25),win.y+win.h*(.6+Math.random()*.06),3); if(nch.s===13){ events.push({k:'needle',x:win.w*1.02,f:.13/FG_SPEED}); events.push({k:'pike',x:win.w*1.13,f:.13/FG_SPEED}); } if(nch.s===3) makeLanterns(); if(nch.s===6) startDesert(); if(nch.s===1) rider={u:0}; }
  if(trans){ trans.t+=dt;
    if(trans.type==='arrive'&&trans.gap){ const d=P-trans.P0, endD=Math.max(...[2,3,4].map(i=>(win.w+trans.gap[i])/(LAYERS[i].speed*win.w))); fadeK=Math.min(1,d/endD); if(d>=endD+.05){ trans=null; advance(); if(cur===0) enterChapter(); } }
    else if(trans.type==='arrive'){ const e=(P-trans.P0)*trans.v-trans.off/win.w, eEnd=(cur===12&&nx===13)?1.005:1.12; fadeK=Math.max(0,Math.min(1,e/(eEnd-.07))); if(e>=eEnd){ trans=null; advance(); if(cur===0) enterChapter(); } }
    else { fadeK=sm01(trans.t/trans.f); if(trans.t>=trans.f){ trans=null; advance(); if(cur===0) enterChapter(); } } }
  const a=SKYK[ci], b=SKYK[(ci+1)%SKYK.length], k=ch.dawn?(.8*sm01((ct-(ch.d-ch.dawn))/ch.dawn)+(trans?.2*sm01(fadeK):0)):(ch.rise&&ch.d>0)?(.75*sm01(ct/ch.d)+(trans?.25*sm01(fadeK):0)):trans?sm01(fadeK):0, o={}; for(const key in a) o[key]=typeof a[key]==='number'?a[key]+(b[key]-a[key])*k:mixC(a[key],b[key],k); return o;
}
let enterChapterSoon=false;
// ---- lanterns (live, so they can sway and glow)
function makeLanterns(){ lanterns=[]; const R=rng(5150); let i=0;
  for(let x=win.w*1.08;x<win.w*4.4;x+=win.w*.165, i++) lanterns.push({x,f:.55,y:.645+.024*Math.sin(i*.9)+R()*.004,r:win.h*(i%2?.072:.065),type:i%2?'round':'tall',ph:R()*6});
}
function lantern(L,alpha){
  const x=win.x+L.x, cy=win.y+win.h*L.y, r=L.r, sway=Math.sin(T*1.4+L.ph)*.04;
  ctx.save(); ctx.globalAlpha=alpha; ctx.translate(x,cy-r*1.3); ctx.rotate(sway); ctx.translate(0,r*1.3);
    const glow=ctx.createRadialGradient(0,0,r*.2,0,0,r*2.2); glow.addColorStop(0,'rgba(255,214,150,.45)'); glow.addColorStop(1,'rgba(255,214,150,0)'); ctx.fillStyle=glow; ctx.fillRect(-r*2.2,-r*2.2,r*4.4,r*4.4);
  if(L.type==='tall'){ // cylindrical paper lantern: horizontal ribs, two vertical ribs, dark caps, ring hanger, bead tassel
    const rw=r*.62, rh=r*1.15;
    ctx.strokeStyle='#5a4036'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(0,-rh-r*.22,r*.16,Math.PI,0); ctx.stroke();
    const gr=ctx.createRadialGradient(0,r*.1,r*.05,0,0,rh); gr.addColorStop(0,'#ffe2a8'); gr.addColorStop(.45,'#f3a36c'); gr.addColorStop(1,'#e2704a');
    ctx.fillStyle=gr; ctx.beginPath(); ctx.roundRect(-rw,-rh,rw*2,rh*2,rw*.55); ctx.fill();
    ctx.strokeStyle='rgba(196,82,52,.55)'; ctx.lineWidth=1; for(let y=-rh+6;y<rh-4;y+=r*.11){ const ww=rw*(1-Math.pow(Math.abs(y)/rh,6)*.35); ctx.beginPath(); ctx.moveTo(-ww,y); ctx.lineTo(ww,y); ctx.stroke(); }
    ctx.lineWidth=1.6; [-1,1].forEach(d=>{ ctx.beginPath(); ctx.moveTo(d*rw*.3,-rh); ctx.quadraticCurveTo(d*rw*.48,0,d*rw*.3,rh); ctx.stroke(); });
    ctx.fillStyle='#5a4036'; ctx.beginPath(); ctx.roundRect(-rw*.78,-rh-r*.2,rw*1.56,r*.24,3); ctx.fill(); ctx.beginPath(); ctx.roundRect(-rw*.72,rh-r*.04,rw*1.44,r*.24,3); ctx.fill();
    ctx.strokeStyle='#d9573c'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(0,rh+r*.2); ctx.lineTo(0,rh+r*.36); ctx.stroke();
    ctx.fillStyle='#d9573c'; ctx.beginPath(); ctx.arc(0,rh+r*.42,r*.07,0,7); ctx.fill(); for(let k=-3;k<=3;k++){ ctx.fillRect(k*r*.025-.6,rh+r*.48,1.2,r*.5); }
  } else { // round silk lantern: gold ribs, patterned gold bands, fringe, hoop
    const rx=r*1.02, ry=r*.86;
    ctx.strokeStyle='#b8893c'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(0,-ry-r*.18,r*.3,Math.PI,0); ctx.stroke();
    const gr=ctx.createRadialGradient(0,0,r*.05,0,0,rx); gr.addColorStop(0,'#ffd08a'); gr.addColorStop(.4,'#ee7a5c'); gr.addColorStop(1,'#d8473c');
    ctx.fillStyle=gr; ctx.beginPath(); ctx.ellipse(0,0,rx,ry,0,0,7); ctx.fill();
    ctx.strokeStyle='rgba(150,40,30,.25)'; ctx.lineWidth=.9; for(let y=-ry+6;y<ry;y+=r*.12){ const ww=rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))); ctx.beginPath(); ctx.moveTo(-ww,y); ctx.lineTo(ww,y); ctx.stroke(); }
    ctx.strokeStyle='#c99a45'; ctx.lineWidth=1.5; for(let k=-2;k<=2;k++){ ctx.beginPath(); ctx.ellipse(0,0,Math.abs(rx*k/2.4)+.01,ry,0,0,7); ctx.stroke(); }
    const band=(y)=>{ ctx.fillStyle='#7a5a32'; ctx.beginPath(); ctx.roundRect(-rx*.42,y,rx*.84,r*.2,2); ctx.fill(); ctx.fillStyle='#d9b45a'; for(let k=0;k<6;k++){ ctx.beginPath(); ctx.arc(-rx*.33+k*rx*.13,y+r*.1,r*.035,0,7); ctx.fill(); } ctx.fillStyle='#d9b45a'; ctx.fillRect(-rx*.42,y,rx*.84,1.2); ctx.fillRect(-rx*.42,y+r*.2-1.2,rx*.84,1.2); };
    band(-ry-r*.12); band(ry-r*.08);
    ctx.fillStyle='#d9b45a'; for(let k=0;k<16;k++) ctx.fillRect(-rx*.38+k*rx*.05,ry+r*.12,1.3,r*.3);
    ctx.beginPath(); ctx.arc(0,ry+r*.5,r*.05,0,7); ctx.fill(); ctx.fillStyle='#c94a3c'; ctx.beginPath(); ctx.moveTo(-r*.05,ry+r*.55); ctx.lineTo(r*.05,ry+r*.55); ctx.lineTo(r*.09,ry+r*.85); ctx.lineTo(-r*.09,ry+r*.85); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawLanterns(alpha){ if(!lanterns.length) return;
  // one drooping rope strung from lantern to lantern (drawn first, so the lanterns hang over it)
  const k=win.h/483, top=L=>win.y+win.h*L.y-L.r*1.42, first=lanterns[0];
  ctx.save(); ctx.globalAlpha=alpha; ctx.strokeStyle='#8e3a30'; ctx.lineWidth=1.8*k; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(win.x+first.x-win.w*.17,top(first)-win.h*.035); ctx.quadraticCurveTo(win.x+first.x-win.w*.08,top(first)+16*k,win.x+first.x,top(first));
  for(let i=0;i<lanterns.length-1;i++){ const a=lanterns[i], b=lanterns[i+1], ya=top(a), yb=top(b); ctx.quadraticCurveTo(win.x+(a.x+b.x)/2,Math.max(ya,yb)+30*k,win.x+b.x,yb); }
  ctx.stroke(); ctx.restore();
  for(const L of lanterns){ if(L.x<-200||L.x>win.w+200) continue; lantern(L,alpha); } }
// ---- Texas: a running herd in the distance, two cowboys racing the train
let herd=[], racers=null, desertT=-1;
function startDesert(){ herd=[]; desertT=0; racers=null; }
function stepDesert(dt,dP){ if(desertT<0) return; desertT+=dt;
  herd.forEach(a=>{ a.x-=win.w*dP*.07; a.ph+=dt*11; });
  if(cur===6&&ct>1.9&&!racers) racers={t:0};
  if(racers&&racers.t>10.8) racers=null;
  if(racers){ racers.t+=dt; } }
let SIGN_DONE=false;
function racerX(t,lead){ // enter from the left faster than the train, hold pace ~2s, then fall back
  const a=sm01(t/1.1), b=sm01((t-5.6)/4.6), env=sm01((t-.6)/1)*(1-sm01((t-5)/1.6));
  return win.w*(-.15+a*(.55+lead*.07)+Math.sin((t-1.1)*1.5)*.035*lead*env-b*.85); }
function drawRacers(){ const sc=win.h/483, t=racers.t;
  [[1,'#6a3e2c',.975,{dark:'#3e241b',light:'#9a6a4e',hat:'#c79a62',shirt:'#5d7aa0',scarf:'#b8473a',blanket:'#b8473a'}],[-1,'#8b5a3c',.95,{dark:'#4a2d20',light:'#b78a64',hat:'#4a3a33',shirt:'#c9a46a',scarf:'#3d5578',blanket:'#3d5578'}]]
    .forEach(([lead,col,yy,pal])=>{ const hx=win.x+racerX(t,lead), hy=win.y+win.h*yy; for(let k=0;k<5;k++){ const u=((T*2.2+k/5)%1); ctx.globalAlpha=.35*(1-u); ctx.fillStyle='#e8cf9e'; ctx.beginPath(); ctx.ellipse(hx-26*sc-u*40*sc,hy-2-u*8,(4+u*10)*sc,(2+u*4)*sc,0,0,7); ctx.fill(); } ctx.globalAlpha=1; horse(ctx,hx,hy,1.2*sc,T*13+lead,col,true,false,pal); }); }
function drawDesertLife(alpha){ const sc=win.h/483;
  ctx.save(); ctx.globalAlpha=alpha;
  herd.forEach(a=>{ if(a.x<-80||a.x>win.w+80) return; horse(ctx,win.x+a.x,win.y+win.h*a.y,a.s*sc,a.ph,a.cow?'#5a3a2c':'#7a4a36',false,a.cow); });
  ctx.restore(); }
// ---- a cyclist riding along the red wall
let RIDE_T=4.3;
function drawRider(alpha){ if(!rider) return; const u=rider.u, x=win.x+win.w*(1.08-u*.78), y=win.y+win.h*(.955+.31*LOW), s=win.h/483*1.15, ph=T*7;
  ctx.save(); ctx.globalAlpha=alpha; ctx.translate(x,y); ctx.scale(s,s);
  const ln=(pts,col,lw)=>{ ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b)); ctx.stroke(); };
  ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.fillStyle='rgba(60,60,70,.14)'; ctx.beginPath(); ctx.ellipse(1,1,34,3.2,0,0,7); ctx.fill();
  // wheels: tyre, rim, hub and turning spokes
  [-16,18].forEach(wx=>{ ctx.strokeStyle='#2f3036'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.arc(wx,-11,11,0,7); ctx.stroke();
    ctx.strokeStyle='#9a9ca3'; ctx.lineWidth=.8; ctx.beginPath(); ctx.arc(wx,-11,9,0,7); ctx.stroke();
    ctx.strokeStyle='rgba(120,122,130,.75)'; ctx.lineWidth=.5; for(let k=0;k<8;k++){ const a=-ph*.9+k*Math.PI/4; ctx.beginPath(); ctx.moveTo(wx,-11); ctx.lineTo(wx+Math.cos(a)*9,-11+Math.sin(a)*9); ctx.stroke(); }
    ctx.fillStyle='#55565c'; ctx.beginPath(); ctx.arc(wx,-11,1.5,0,7); ctx.fill(); });
  // frame (deep green, classic city bike), fenders, rack
  ln([[-16,-11],[0,-11],[10,-27],[-5,-27],[-16,-11]],'#2f5d55',2); ln([[0,-11],[-6,-31]],'#2f5d55',2); ln([[18,-11],[12,-31],[9,-35]],'#2f5d55',2);
  ln([[-27,-16],[-24,-21],[-16,-23],[-8,-21]],'#3b3d44',1.1); ln([[8,-21],[16,-23],[24,-21],[28,-15]],'#3b3d44',1.1);
  ln([[-24,-23],[-10,-23],[-8,-27]],'#55565c',1.1);
  ctx.fillStyle='#2a2b30'; ctx.beginPath(); ctx.ellipse(-7,-32,4.5,1.6,0,0,7); ctx.fill();
  ln([[6,-36],[11,-35],[13,-37]],'#2a2b30',1.6);
  // front basket with a few flowers
  ctx.fillStyle='#b98a55'; ctx.beginPath(); ctx.moveTo(13,-36); ctx.lineTo(25,-36); ctx.lineTo(23,-28); ctx.lineTo(15,-28); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#8c6236'; ctx.lineWidth=.6; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.moveTo(14+k*.5,-33+k*2.4); ctx.lineTo(24-k*.5,-33+k*2.4); ctx.stroke(); }
  [['#e07a6a',16,-38],['#f1d27a',19.5,-39.5],['#e9a3b5',22.5,-38]].forEach(([c,fx,fy])=>{ ctx.fillStyle='#5f8f5a'; ctx.fillRect(fx-.3,fy,.6,3); ctx.fillStyle=c; ctx.beginPath(); ctx.arc(fx,fy,1.8,0,7); ctx.fill(); });
  // chainring + pedals
  ctx.strokeStyle='#55565c'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(0,-11,3.4,0,7); ctx.stroke(); ln([[0,-11],[-16,-11]],'rgba(60,60,66,.6)',.7);
  const kx=Math.cos(ph)*6, ky=Math.sin(ph)*6;
  // legs: trousers + shoes
  ctx.lineWidth=3.4; [[1,'#3c4a66'],[-1,'#2f3b55']].forEach(([sg,col])=>{ const fx=sg*kx, fy=sg*ky; ln([[-6,-33],[-1+fx*.45,-21+fy*.3],[fx,-12+fy]],col,3.4); ctx.fillStyle='#22232a'; ctx.beginPath(); ctx.ellipse(fx+1.5,-11+fy,2.6,1.2,0,0,7); ctx.fill(); });
  // torso: light shirt + scarf, arm to the handlebar
  ctx.fillStyle='#e9e3d6'; ctx.beginPath(); ctx.moveTo(-10,-32); ctx.lineTo(-2,-32); ctx.lineTo(4,-50); ctx.quadraticCurveTo(-1,-54,-6,-52); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#cfc6b4'; ctx.lineWidth=.6; ctx.beginPath(); ctx.moveTo(-4,-34); ctx.lineTo(1,-48); ctx.stroke();
  ln([[1,-47],[7,-41],[11,-36]],'#e0d9ca',2.6); ln([[11,-36],[12,-35.5]],'#d9b89c',2.2);
  ctx.fillStyle='#c0574a'; ctx.beginPath(); ctx.moveTo(-4,-52); ctx.lineTo(3,-51); ctx.lineTo(1,-48.5); ctx.lineTo(-4,-50); ctx.closePath(); ctx.fill(); ln([[-3,-50],[-8,-45]],'#c0574a',1.6);
  // head: face, hair and a small cap
  ctx.fillStyle='#d9b89c'; ctx.beginPath(); ctx.arc(-1,-56.5,4.4,0,7); ctx.fill();
  ctx.fillStyle='#24201f'; ctx.beginPath(); ctx.arc(-1.8,-57.4,4.4,Math.PI*.95,Math.PI*1.95); ctx.fill(); ctx.fillRect(-6,-58,2.4,5);
  ctx.fillStyle='#3d4c69'; ctx.beginPath(); ctx.ellipse(-1.4,-60.2,4.8,2.2,0,Math.PI,0); ctx.fill(); ctx.fillRect(2.4,-60.4,3.4,1.2);
  ctx.restore(); }

// sky + scene layers (+ next scene while fading/sliding) + live elements; used by the window and the camera screen
let RDRAWN=false;
function liteC(src,i){ if(LITEC[i]&&LITEC[i].src===src) return LITEC[i].c; const c=document.createElement('canvas'); c.width=src.width; c.height=src.height; const g=c.getContext('2d'); g.drawImage(src,0,0); g.globalCompositeOperation='source-atop'; g.fillStyle=['','#8d98b8','#7b88ab','#66708f'][i]||'#7b88ab'; g.globalAlpha=.85; g.fillRect(0,0,c.width,c.height); LITEC[i]={src,c}; return c; }
function colMask(c,frac){ const key='m'+frac; if(c[key]) return c[key]; const bandH=Math.max(1,Math.floor(c.height*frac)), hh=Math.max(1,Math.ceil(bandH/8)), t=document.createElement('canvas'); t.width=c.width; t.height=hh;
  const tg=t.getContext('2d'); tg.imageSmoothingEnabled=true; tg.drawImage(c,0,0,c.width,bandH,0,0,c.width,hh); const d=tg.getImageData(0,0,c.width,hh).data, m=new Uint8Array(c.width);
  for(let X=0;X<c.width;X++){ let e=1; for(let y=0;y<hh;y++){ if(d[(y*c.width+X)*4+3]>6){ e=0; break; } } m[X]=e; } return c[key]=m; }
const gapFrac=(si,i)=>si===17?.85:i===2?.885:.9;
function findGaps(si){ const gap=[0,0,0,0,0]; const set=bank[si]; if(!set) return gap; const sw=win.w*2;
  for(let i=2;i<=4;i++){ const c=set[i]; if(!c) continue; const sc=c.width/sw, m=colMask(c,gapFrac(si,i));
    const off=((P*LAYERS[i].speed*win.w+((ADJ[si]&&ADJ[si][i])||0))%sw+sw)%sw; let run=0;
    for(let dx=0;dx<sw;dx+=1){ const X=Math.floor((((win.w+off+dx)%sw)+sw)%sw*sc); if(m[X]){ if(++run>=4){ gap[i]=dx-2; break; } } else run=0; } }
  return gap; }
let PINEC=null;
function pineC(){ const w=win.w*2, h=win.h; if(PINEC&&PINEC.w===w&&PINEC.h===h) return PINEC.c; const c=document.createElement('canvas'); c.width=Math.ceil(w*GS); c.height=Math.ceil(h*GS); const g=c.getContext('2d'); g.scale(GS,GS);
  [[.42,.78,1],[.93,.85,3]].forEach(([fx,s,k])=>pine(g,w*fx,h*.955,s,rng(7100+k))); PINEC={w,h,c}; return c; }
function dimC(src,i){ if(DIMC[i]&&DIMC[i].src===src) return DIMC[i].c; const c=document.createElement('canvas'); c.width=src.width; c.height=src.height; const g=c.getContext('2d'); g.drawImage(src,0,0); g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(20,22,56,.86)'; g.fillRect(0,0,c.width,c.height);
  // a few windows switch on as night falls
  g.globalCompositeOperation='source-over'; if(i===2||i===3){ const R=rng(900+i), y0=Math.floor(c.height*(i===2?.6:.9)), y1=Math.min(c.height,Math.ceil(c.height*(i===2?.98:.96))+1), SD=src.getContext('2d').getImageData(0,y0,c.width,y1-y0).data; for(let n=0;n<(i===2?260:60);n++){ const x=R()*c.width, y=c.height*(i===2?.6+R()*.38:.9+R()*.06); const o=(((y|0)-y0)*c.width+(x|0))*4, d=[0,0,0,SD[o+3]]; if(d[3]>200){ g.fillStyle=R()<.85?'#f2d47a':'#e07a52'; g.globalAlpha=.85; g.fillRect(x,y,4*GS,5*GS); g.globalAlpha=1; } } }
  DIMC[i]={src,c}; return c; }
let FRONTC=null, CLIPR=null, FRONTQ=[];
function frontCacti(){ const w=win.w*2, h=win.h; if(FRONTC&&FRONTC.w===w&&FRONTC.h===h&&FRONTC.gs===GS) return FRONTC.c; const c=document.createElement('canvas'); c.width=Math.ceil(w*GS); c.height=Math.ceil(h*GS);
  const real=c.getContext('2d'), mute=new Set(['fill','stroke','fillRect','strokeRect','drawImage','fillText','strokeText','putImageData']);
  const g=new Proxy(real,{ get(t,k){ const v=t[k]; if(typeof v==='function') return mute.has(k)?(...a)=>{ if(SAG_ON) v.apply(t,a); }:v.bind(t); return v; }, set(t,k,v){ t[k]=v; return true; } });
  g.scale(GS,GS); DES_F3(g,w,h,rng(6*131+3*17+3)); FRONTC={w,h,gs:GS,c}; return c; }
function drawFrontCacti(){ FRONTQ.forEach(q=>{ ctx.save(); if(q.clip){ ctx.beginPath(); ctx.rect(q.clip[0],win.y-10,q.clip[1]-q.clip[0],win.h+20); ctx.clip(); } ctx.globalAlpha=q.a; const fc=frontCacti(); ctx.drawImage(fc,q.x,q.y,q.w,q.h); ctx.drawImage(fc,q.x+q.sw,q.y,q.w,q.h); ctx.restore(); }); FRONTQ=[]; }
function drawView(withEvents){
  drawSky(SKY); drawNight(SKY); RDRAWN=false; FRONTQ=[];
  const layer=(si,i,alpha)=>{ if(i>=1&&!RDRAWN){ RDRAWN=true; drawRainier(); } const set=bank[si]; if(!set||!set[i]) return; const L=LAYERS[i], sw=win.w*2, off=((P*L.speed*win.w+((ADJ[si]&&ADJ[si][i])||0))%sw+sw)%sw;
    // yellow hills settle onto the desert ground line (y=.775); desert ground rises to the field horizon (y=.685)
    let sc=1, of=0; const H6=win.h+6;
    if(si===8&&i>=1){ const q=DRY_SQ; sc=1-.7*q; of=q*.595;
      if(i===1&&q>0){ ctx.globalAlpha=alpha*q; ctx.fillStyle='#dca063'; ctx.fillRect(win.x-10,win.y+win.h*.8,win.w+20,win.h*.25); } }
    if(si===9&&i>=1&&trans&&cur===9&&nx===14){ of=.065*sm01(fadeK); }
    if(si===14&&i===3&&trans&&cur===14){ of=.32*sm01(fadeK); }
    
    if((si===2||si===3)&&(i===2||i===3)) of+=.31*LOW;
    const hh=H6*sc, yy=win.y-3+of*H6;
    const aL=(si===8&&i===4)?alpha*(1-sm01(DRY_SQ/.5)):alpha;
    ctx.globalAlpha=aL; ctx.drawImage(set[i],win.x-off-1,yy,sw+2,hh); ctx.drawImage(set[i],win.x-off+sw-1,yy,sw+2,hh); ctx.globalAlpha=1;
    if((si===6||si===19)&&i===3&&aL>.003) FRONTQ.push({x:win.x-off-1,y:yy,w:sw+2,h:hh,sw:sw,a:aL,clip:CLIPR});
    if(si===13&&i>=1&&DIM>.002){ const dc=dimC(set[i],i); ctx.globalAlpha=aL*DIM; ctx.drawImage(dc,win.x-off-1,yy,sw+2,hh); ctx.drawImage(dc,win.x-off+sw-1,yy,sw+2,hh); ctx.globalAlpha=1; }
    if(si===16&&i>=1&&LITE>.002){ const lc=liteC(set[i],i); ctx.globalAlpha=aL*LITE; ctx.drawImage(lc,win.x-off-1,yy,sw+2,hh); ctx.drawImage(lc,win.x-off+sw-1,yy,sw+2,hh); ctx.globalAlpha=1; }
    if((si===1||si===2)&&i===3){ const pc=pineC(), py=win.y-3+(of+.5*LOW)*H6; ctx.globalAlpha=aL*(1-sm01(LOW/.6)); if(ctx.globalAlpha>.01){ ctx.drawImage(pc,win.x-off-1,py,sw+2,hh); ctx.drawImage(pc,win.x-off+sw-1,py,sw+2,hh); } ctx.globalAlpha=1; }
    if(si===16&&i===2){ drawChiSign(aL); drawChiLandmarks(aL); }
    if(i===0&&(si===10||si===11||si===14)&&SKY.sunA>.02) drawSunDisk(SKY,alpha);
    if(YEL>0&&(si===4||si===5)&&bank[8]&&bank[8][i]){ const o8=((P*L.speed*win.w+((ADJ[si]&&ADJ[si][i])||0))%sw+sw)%sw; ctx.globalAlpha=alpha*YEL; ctx.drawImage(bank[8][i],win.x-o8-1,yy,sw+2,hh); ctx.drawImage(bank[8][i],win.x-o8+sw-1,yy,sw+2,hh); ctx.globalAlpha=1;
      if(si===5&&i===3&&GW_RIDGE){ [0,sw].forEach(o=>{ ctx.save(); ctx.globalAlpha=alpha; ctx.translate(win.x-o8-1+o,yy); ctx.scale((sw+2)/sw,hh/GW_RIDGE.h); gwallPath(ctx,sw,{y:GW_RIDGE.y}); ctx.restore(); }); } }
    // as the hills finish flattening, the land becomes one flat plain exactly on the desert ground line
    if(si===8&&i===3&&DRY_SQ>0){ const q=DRY_SQ, a=sm01((q-.35)/.65); if(a>0){ ctx.globalAlpha=alpha*a; ctx.fillStyle=mixC('#d89a5e','#e9bb84',q); ctx.fillRect(win.x-10,win.y-3+.775*H6,win.w+20,win.h); ctx.globalAlpha=1; } } };
  const drawSet=(si,alpha)=>LAYERS.forEach((L,i)=>layer(si,i,alpha));
  const live=(si,alpha)=>{ if(si===18) drawUMFlag(alpha); if(si===3) drawLanterns(alpha); if(si===16){ drawLTrain(alpha); } };
  if(trans&&trans.type==='arrive'){
    const d=P-trans.P0, build=STORY[(ci+1)%STORY.length].cap==='build', edge=i=>build?win.x+win.w+(trans.gap?trans.gap[i]:0)-d*LAYERS[i].speed*win.w:win.x+win.w+trans.off-d*(i===4?LAYERS[4].speed*(trans.v/ARRIVE_V):trans.v)*win.w;
    LAYERS.forEach((L,i)=>{
      if(i<2){ const k=sm01(fadeK); layer(cur,i,1-k); layer(nx,i,(nx===6&&i===0)?sm01((fadeK-.5)/.5):k); return; }
      const ex=edge(i);
      const capS=STORY[(ci+1)%STORY.length].cap; if(capS==='soft'||capS==='surf'){ const band=capS==='surf'?win.w*.42:softBand(nx,STORY[(ci+1)%STORY.length]), N=18, x0=ex-band;
        for(let k=0;k<=N;k++){ const a=k/N, sx=k===0?win.x-10:x0+band*(k-.5)/N, ex2=k===N?win.x+win.w*4:x0+band*(k+.5)/N; ctx.save(); ctx.beginPath(); ctx.rect(sx,win.y-10,ex2-sx,win.h+20); ctx.clip(); CLIPR=[sx,ex2]; const t=sm01(a); layer(cur,i,1-t); layer(nx,i,t); CLIPR=null; ctx.restore(); }
        if(capS==='surf'&&i===3){ const xc=ex-band*.45, top=win.y+win.h*.72, bot=win.y+win.h*1.02; ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
          [[0,9,'rgba(255,255,255,.35)'],[0,3.5,'rgba(255,255,255,.95)'],[-26,2.5,'rgba(255,255,255,.7)'],[-50,2,'rgba(255,255,255,.5)'],[18,4,'rgba(206,186,148,.45)']].forEach(([o,lw,col],j)=>{
            ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); for(let k=0;k<=24;k++){ const u=k/24, y=bot-(bot-top)*u, x=xc+o*(1-u*.6)+u*u*win.w*.18+Math.sin(u*14+T*2.2+j)*5*(1-u); k?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); });
          ctx.restore(); }
        return; }
      if(build&&i>=2&&cur===18&&nx===0){ const band=i===2?6:win.w*.22, x0=i===2?ex-1:ex-band, N=i===2?1:14; for(let k=0;k<=N;k++){ const a=k/N, sx=k===0?win.x-10:x0+band*(k-.5)/N, ex2=k===N?win.x+win.w*4:x0+band*(k+.5)/N; ctx.save(); ctx.beginPath(); ctx.rect(sx,win.y-10,ex2-sx,win.h+20); ctx.clip(); CLIPR=[sx,ex2]; const t=sm01(a); layer(cur,i,1-t); layer(nx,i,t); CLIPR=null; ctx.restore(); }
        if(i===3){ const gy=win.y+win.h*1.0; ctx.save(); ctx.fillStyle='#ffffff'; ctx.globalAlpha=.95; ctx.beginPath(); ctx.moveTo(x0-win.w*.2,gy+10); ctx.bezierCurveTo(x0-win.w*.08,gy-win.h*.11,x0+band*.35,gy-win.h*.08,x0+band*.7,gy-win.h*.015); ctx.lineTo(x0+band*.95,gy+10); ctx.closePath(); ctx.fill();
          ctx.fillStyle='#e3e9f2'; ctx.globalAlpha=.7; ctx.beginPath(); ctx.moveTo(x0-win.w*.05,gy+10); ctx.bezierCurveTo(x0+band*.1,gy-win.h*.04,x0+band*.5,gy-win.h*.03,x0+band*.75,gy); ctx.lineTo(x0+band*.8,gy+10); ctx.closePath(); ctx.fill(); ctx.restore(); }
        return; }
      if(build&&i>=3&&nx===18){ const band=win.w*.3, x0=ex-band, N=14; for(let k=0;k<=N;k++){ const a=k/N, sx=k===0?win.x-10:x0+band*(k-.5)/N, ex2=k===N?win.x+win.w*4:x0+band*(k+.5)/N; ctx.save(); ctx.beginPath(); ctx.rect(sx,win.y-10,ex2-sx,win.h+20); ctx.clip(); CLIPR=[sx,ex2]; const t=sm01(a); layer(cur,i,1-t); layer(nx,i,t); CLIPR=null; ctx.restore(); } return; }
      const capN=STORY[(ci+1)%STORY.length].cap, hedge=capN==='hedge'||capN==='surf';
      const edgeP=(c)=>{ c.beginPath(); if(hedge){ const gy=win.y+win.h*.97, hz=win.y+win.h*.675, dx=win.w*.32;
          c.moveTo(ex,win.y+win.h+20); c.lineTo(ex,gy); c.bezierCurveTo(ex+dx*.25,gy-(gy-hz)*.45,ex+dx*.7,hz+8,ex+dx,hz); c.lineTo(ex+dx,win.y-10); c.lineTo(win.x+win.w*4,win.y-10); c.lineTo(win.x+win.w*4,win.y+win.h+20); c.closePath(); }
        else c.rect(ex,win.y-10,Math.max(win.w*3,win.x+win.w*6-ex),win.h+20); };
      ctx.save(); ctx.beginPath(); ctx.rect(win.x-10,win.y-10,win.w*5.5,win.h+20); edgeP({moveTo:(...a)=>ctx.moveTo(...a),lineTo:(...a)=>ctx.lineTo(...a),bezierCurveTo:(...a)=>ctx.bezierCurveTo(...a),closePath:()=>ctx.closePath(),rect:(...a)=>ctx.rect(...a),beginPath:()=>{}}); ctx.clip('evenodd'); layer(cur,i,1); ctx.restore();
      ctx.save(); edgeP(ctx); ctx.clip();
      if(i===2&&!build&&!(cur===1&&nx===2)&&(STORY[(ci+1)%STORY.length].cap!=='hedge')){ layer(nx,i,.45); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(ex+40,win.y-10,Math.max(win.w*3,win.x+win.w*6-ex-40),win.h+20); ctx.clip(); layer(nx,i,1); }
      else layer(nx,i,1);
      ctx.restore();
      if(i===3){ const cap=STORY[(ci+1)%STORY.length].cap||SCENES[nx].cap; if(cap==='wall') wallEnd(ctx,ex,win.y,win.h); if(cap==='pine') pine(ctx,ex+8,win.y+win.h*.955,.95,rng(31));
        if(cap==='gwallEnd'&&GW_RIDGE){ const sw=win.w*2, tx=(((ex-win.x)+P*LAYERS[3].speed*win.w)%sw+sw)%sw; gTower(ctx,ex-18,win.y-3+(GW_RIDGE.y(tx-18)-4)*(win.h+6)/GW_RIDGE.h); }
        if(cap==='surf'){ const gy=win.y+win.h*.97, hz=win.y+win.h*.705, dx=win.w*.32; ctx.save(); ctx.lineCap='round';
          [[10,'rgba(255,255,255,.55)',0],[4,'rgba(255,255,255,.95)',-5],[3,'rgba(214,196,160,.5)',9]].forEach(([lw,col,o])=>{ ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(ex+o,gy+30); ctx.lineTo(ex+o,gy); ctx.bezierCurveTo(ex+o+dx*.25,gy-(gy-hz)*.45,ex+o+dx*.7,hz+8,ex+o+dx,hz); ctx.stroke(); });
          for(let k=0;k<14;k++){ const t=k/14, bx=ex+dx*t*t*1.0+12, by=gy-(gy-hz)*t; ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(bx+Math.sin(T*3+k)*4,by,12*(1-t)+3,2.2,0,0,7); ctx.fill(); } ctx.restore(); }
        if(build&&nx===16) lStation(ex);
        if(cap==='pines'){ const gy=win.y+win.h*1.0; for(let k=0;k<8;k++){ const tx=ex-40+k*13, ht=win.h*(.32+((k*37)%11)/40); ctx.fillStyle=k%2?'#22403a':'#2b4b42'; ctx.beginPath(); ctx.moveTo(tx,gy-ht); for(let j=1;j<=7;j++){ const t=j/7, ww=ht*.2*t; ctx.lineTo(tx+ww,gy-ht+ht*t-ht*.04); ctx.lineTo(tx+ww*.5,gy-ht+ht*t); } for(let j=7;j>=1;j--){ const t=j/7, ww=ht*.2*t; ctx.lineTo(tx-ww*.5,gy-ht+ht*t); ctx.lineTo(tx-ww,gy-ht+ht*t-ht*.04); } ctx.closePath(); ctx.fill(); } }
        if(cap==='hedge'){ const gy=win.y+win.h*.97, R=rng(9); for(let k=0;k<9;k++){ const tx=ex-44+k*11+R()*4, s=1.7+R()*.6; if(k%3===1) roundTree(ctx,tx,gy-R()*4,s*1.05); else cypress(ctx,tx,gy-R()*4,s); } }
        if(cap==='gwall'&&GW_RIDGE){ const sw=win.w*2, tx=(((ex-win.x)+P*LAYERS[3].speed*win.w)%sw+sw)%sw; gTower(ctx,ex+18,win.y-3+(GW_RIDGE.y(tx+18)-4)*(win.h+6)/GW_RIDGE.h); } }
    });
    if(cur===18){ const cx=edge(2); ctx.save(); ctx.beginPath(); ctx.rect(win.x-20,win.y-20,Math.max(0,cx-win.x+20),win.h+40); ctx.clip(); live(cur,1); ctx.restore(); } else live(cur,1);
    live(nx,1);
  } else {
    const outA=trans?(cur===8?1-sm01((fadeK-.42)/.58):1-sm01((fadeK-.1)/.75)):1;
    if(trans&&cur===9&&nx===14){ const k=sm01(fadeK); [0,1,2].forEach(i=>layer(nx,i,k)); layer(cur,0,1-k); layer(cur,1,1-sm01((fadeK-.2)/.6)); layer(cur,2,1-sm01((fadeK-.55)/.45)); layer(cur,3,1-sm01((fadeK-.8)/.2)); layer(nx,3,sm01((fadeK-.45)/.35)); live(nx,fadeK); }
    else if(trans&&cur===8){ LAYERS.forEach((L,i)=>layer(cur,i,i===0?1-sm01(fadeK/.6):1)); } else if(trans&&cur===14) drawSet(cur,1); else drawSet(cur,(trans&&SCENES[cur].seed!=null&&SCENES[cur].seed===SCENES[nx].seed)?1:outA);
    live(cur,outA);
    const sameGeo=trans&&SCENES[cur].seed!=null&&SCENES[cur].seed===SCENES[nx].seed&&cur!==14&&cur!==8;
    if(sameGeo){ const kk=sm01(fadeK); LAYERS.forEach((L,i)=>{ layer(cur,i,1); layer(nx,i,kk); }); live(nx,fadeK); }
    else if(trans&&!(cur===9&&nx===14)){ if(cur===14) LAYERS.forEach((L,i)=>{ if(i!==3) return; layer(nx,i,sm01(fadeK)); }); else drawSet(nx,cur===8?sm01((fadeK-.3)/.6):sm01(fadeK*1.15)); live(nx,fadeK); } }
  drawGlitter();
  if(racers) drawRacers();
  drawFrontCacti();
  if(rider) drawRider(rider.fadeAt?1-sm01((T-rider.fadeAt)/.8):1);
  if(withEvents) withEvents();
  drawRain(); drawSnow(); drawPile();
  // everything outside sits 15% back: washed toward the paper, never see-through
  ctx.save(); ctx.globalAlpha=.15; ctx.fillStyle='#fdfcfa'; ctx.fillRect(win.x-2,win.y-6,win.w+4,win.h+12); ctx.restore();
  ctx.save(); ctx.globalAlpha=.55; ctx.fillStyle=NOISE_PAT||(NOISE_PAT=ctx.createPattern(NOISE,'repeat')); ctx.fillRect(win.x-2,win.y-6,win.w+4,win.h+12); ctx.restore();
}
let SPDK=1, SLOWK=.864;   // brief speed-up so the temple passes ~2s sooner
/* adaptive quality: if frames run slow, drop live canvas blurs, then canvas resolution */
const QS={p:0,n:0,acc:0,warm:0,lvl:0};
function QA(now){ if(document.hidden){ QS.p=0; return; } if(!QS.p){ QS.p=now; return; } const d=now-QS.p; QS.p=now; if(d>400) return;
  if(QS.warm<900){ QS.warm+=d; return; } QS.acc+=d; QS.n++;
  if(QS.acc>=700){ const avg=QS.acc/QS.n; QS.acc=0; QS.n=0;
    if(avg>21&&QS.lvl<2){ QS.lvl++; if(QS.lvl===1) CAN_BLUR=false; else if(DPR>1.25){ DPR=1.25; layout(); } } } }
let HIDV=false;
function frame(now){
  if(_destroyed||_paused) return;
  if(HIDV){ const d0=Math.min(.05,(now-last)/1000); last=now; QS.p=0; updateScroll(d0); if(HIDV){ _mainRaf=requestAnimationFrame(frame); return; } }
  QA(now);
  const dt=Math.min(.05,(now-last)/1000); last=now; T+=dt;
  pump(); pump();
  SKY=stepStory(dt);
  { const arr=trans&&trans.type==='arrive', tgt=1;   /* temple and Great Wall pass ~2s sooner */ SPDK+=(tgt-SPDK)*Math.min(1,dt*3); }
  { const keep=(ci===0&&trans)||(ci>=1&&ci<=3), des=[6,19,7,15].includes(cur), sea=cur===13||(cur===12&&trans&&nx===13); const lan=[2,3,5,4].includes(cur)||(cur===1&&trans&&nx===2); const tgt=.864*(lan?.8:1.1*(keep?1:des?1.35:sea?1.25:1.2)); SLOWK+=(tgt-SLOWK)*Math.min(1,dt*.8); }
  spd=trainSpeed()*SPDK*SLOWK*1.1; if(lastSpd<.002&&spd>=.002) jolt=T; if(lastSpd>.05&&spd<.05&&(ci===0||ci===STORY.length-1)) jolt=T; lastSpd=spd;
  const dP=spd*dt; P+=dP;
  stepDesert(dt,dP); stepRain(dt); stepChicago(dt);
  PILE=(cur===16&&ct>5)||cur===17||cur===18?Math.min(1,PILE+dt/7):Math.max(0,PILE-dt/3); if(cur===18&&trans) PILE=Math.max(0,PILE-dt/2.5);
  if(rainM){ rainM.x-=win.w*dP*(.03+.09*sm01((rainM.x-win.w*.55)/(win.w*.6))); if(cur===13&&trans) rainM.a=1-sm01(fadeK/.8); if(cur===16||cur===0) rainM=null; }
  if(rider) { rider.u+=dt/RIDE_T; if(rider.u>1.3||(rider.fadeAt&&T-rider.fadeAt>.9)) rider=null; }
  lanterns.forEach(L=>L.x-=L.f*win.w*dP*2.6); if(lanterns.length&&lanterns.every(L=>L.x<-220)) lanterns=[];
  const active=SCENES[fadeK>.5&&trans?nx:cur];
  if(P>nextSpawnP) spawnFor(active.events);
  events.forEach(e=>e.x-=FG_SPEED*win.w*dP*(e.f||1));
  events=events.filter(e=>e.x+sprite(e.k).w>(e.k==='pole'?-win.w*1.6:-60));
  if(active.bird && Math.random()<dt*.06*spd) flock(win.x+win.w*(.2+Math.random()*.6),win.y+win.h*(.28+Math.random()*.15),4);
  stepCurtains(dt,T);
  const jt=T-jolt, braking=events.some(e=>e.k==='station'&&e.brake)&&spd<1, knock=braking?Math.pow(Math.max(0,Math.sin(P*7.5)),14)*2.6*(.4+spd):0, bob=(Math.sin(T*9)*.7+Math.sin(T*14.7)*.35)*spd*1.3+knock+(jt<2.6?Math.sin(jt*(ci===0?11:18))*Math.exp(-jt*(ci===0?2.2:3.2))*(ci===0?4.2:2.4):0);

  updateScroll(dt);
  if(SNAP_REQ) snapCapture();
  ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
  ctx.setTransform(DPR*view.s,0,0,DPR*view.s,DPR*view.tx,DPR*view.ty);

  ctx.save(); ctx.beginPath(); panePath(ctx); ctx.clip(); ctx.translate(0,bob);
  ctx.fillStyle='#fdfcfa'; ctx.fillRect(win.x-2,win.y-6,win.w+4,win.h+12);
  drawView(VIEWEV=()=>{
    drawBirds(dt,active.bird||'#56647a');
    const poles=events.filter(e=>e.k==='pole').sort((a,b)=>a.x-b.x);
    const wireY=[win.y+win.h*.355, win.y+win.h*.405];
    ctx.strokeStyle='#5f5c58'; ctx.lineWidth=1.1; ctx.globalAlpha=.75;
    const xs=poles.map(p=>win.x+p.x+23);
    if(poles.length){ xs.unshift(xs[0]-win.w*FG_SPEED*.85); if(active.events==='poles'||ci===0) xs.push(xs[xs.length-1]+win.w*FG_SPEED*.85); }
    for(let i=0;i<xs.length-1;i++) wireY.forEach((wy,j)=>{ const x0=xs[i],x1=xs[i+1]; if(x1<win.x-50||x0>win.x+win.w+50) return;
      const sag=Math.min(46,(x1-x0)*.05); ctx.beginPath(); ctx.moveTo(x0,wy+j*2); ctx.quadraticCurveTo((x0+x1)/2,wy+sag+j*6,x1,wy+j*2); ctx.stroke(); });
    ctx.globalAlpha=1;
    events.forEach(e=>{ const s=sprite(e.k); ctx.globalAlpha=e.fadeIn&&trans&&nx===0?fadeK:e.k.startsWith('tpine')?1-sm01(LOW/.6):1; if((e.k==='needle'||e.k==='pike')&&cur===16) e.x=-9e4; const sea=e.k==='needle'||e.k==='pike'; if(sea){ ctx.save(); if(DIM>.002) ctx.filter=`brightness(${1-(e.k==='pike'?.35:.6)*DIM}) saturate(${1-.3*DIM})`; if(trans&&trans.type==='arrive'&&nx===16){ const ex3=win.x+win.w-(P-trans.P0)*LAYERS[3].speed*win.w; ctx.beginPath(); ctx.rect(win.x-20,win.y-20,ex3-win.x+20,win.h+40); ctx.clip(); } }
      ctx.drawImage(s.c,win.x+e.x,win.y-win.h*.08+(e.k.startsWith('tpine')?.5*LOW*(win.h+6):0),s.w,s.h); if(sea) ctx.restore(); ctx.globalAlpha=1; });
  });
  const veil=ctx.createLinearGradient(win.x,win.y,win.x+win.w*.8,win.y+win.h); veil.addColorStop(0,'rgba(255,250,232,.22)'); veil.addColorStop(.5,'rgba(255,252,240,.12)'); veil.addColorStop(1,'rgba(255,255,252,.06)');
  ctx.fillStyle=veil; ctx.fillRect(win.x,win.y,win.w,win.h);
  const gl=ctx.createLinearGradient(win.x,win.y,win.x+win.w,win.y+win.h); gl.addColorStop(0,'rgba(255,255,255,.14)'); gl.addColorStop(.3,'rgba(255,255,255,0)'); gl.addColorStop(.55,'rgba(255,255,255,.07)'); gl.addColorStop(.58,'rgba(255,255,255,0)');
  ctx.fillStyle=gl; ctx.fillRect(win.x,win.y,win.w,win.h);
  ctx.restore();

  drawWinShadow();
  if(FRAME_IMG.complete) ctx.drawImage(FRAME_IMG,fbox.x,fbox.y,fbox.w,fbox.h);
  drawRod();
  curtains.forEach(drawCurtain);
  { const ma=Math.max(0,1-lastE*3.4); if(ma>.01){ ctx.save(); ctx.globalAlpha=ma; ctx.translate(0,lastE*90); drawMapPin(dt); ctx.restore(); } else MAPGEO=null; }
  flash=Math.max(0,flash-dt*2.5);
  ctx.setTransform(DPR,0,0,DPR,0,0);
  drawItems(Math.max(0,1-lastE*3.4), lastE*90, dt, m=>{
    ctx.setTransform(DPR*m[0],DPR*m[1],DPR*m[2],DPR*m[3],DPR*m[4],DPR*m[5]);
    LCDV=true; drawView(); LCDV=false; });
  placeTip();
  _mainRaf=requestAnimationFrame(frame);
}

// ============================================================ items
// ============================================================ desk items (pencil + watercolour, painted once, no outlines)
function mkItem(w,h){ const c=document.createElement('canvas'), S=2; c.width=w*S; c.height=h*S; const g=c.getContext('2d'); g.scale(S,S); return {c,g,w,h}; }
function poly(pts){ return g=>{ g.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) g.lineTo(pts[i][0],pts[i][1]); g.closePath(); }; }
const qp=(Q,u,v)=>{ const [a,b,c,d]=Q; const tx=a[0]+(b[0]-a[0])*u, ty=a[1]+(b[1]-a[1])*u, bx=d[0]+(c[0]-d[0])*u, by=d[1]+(c[1]-d[1])*u; return [tx+(bx-tx)*v, ty+(by-ty)*v]; };
const subQ=(Q,u0,v0,u1,v1)=>[qp(Q,u0,v0),qp(Q,u1,v0),qp(Q,u1,v1),qp(Q,u0,v1)];
// watercolour fill: bleeding translucent layers + pigment pooled at the edge, no line
function softFill(g,build,color,R,{passes=5,jit=1.4,alpha=.34,pool=.22,blur=1.1}={}){
  g.save(); g.fillStyle=color;
  for(let k=0;k<passes;k++){ g.save(); g.translate((R()-.5)*jit*2,(R()-.5)*jit*2); if(CAN_BLUR) g.filter=`blur(${k<2?blur*1.8:blur*.5}px)`;
    g.globalAlpha=Math.min(1,alpha*(k<2?1.2:1)*(.8+R()*.4)); g.beginPath(); build(g); g.fill(); g.restore(); }
  g.globalAlpha=1; g.beginPath(); build(g); g.fill();
  if(pool>0){ g.save(); g.beginPath(); build(g); g.clip(); if(CAN_BLUR) g.filter='blur(2.2px)';
    g.strokeStyle=shade(color,-.32); g.globalAlpha=pool; g.lineWidth=5; g.beginPath(); build(g); g.stroke(); g.restore(); }
  g.restore();
}
function mottle(g,build,cols,R,n=6,size=40){ g.save(); g.beginPath(); build(g); g.clip(); for(let k=0;k<n;k++){ const p=blob(R()*g.canvas.width/2,R()*g.canvas.height/2,size*(.6+R()),size*(.4+R()*.6),R); wash(g,p,cols[k%cols.length],R,{alpha:.12,edge:0,passes:4}); } g.restore(); }
function itemTexture(g,w,h,cols,R,{n=1800,angle=-1.05,alpha=.11,blotch=.12,tooth=.26,gran=.08}={}){ pencilLayer(g,w,h,cols,R,{n,len:5,angle,alpha}); paperize(g,w,h,{blotch,tooth,gran}); }

// ---- polka-dot mug, no saucer
function paintMug(){
  const it=mkItem(320,250), g=it.g, R=rng(77);
  const body=gg=>{ gg.moveTo(20,64); gg.bezierCurveTo(16,152,58,218,104,224); gg.lineTo(158,224); gg.bezierCurveTo(204,218,246,152,242,64); gg.ellipse(131,64,111,20,0,0,Math.PI,true); gg.closePath(); };
  const handle=gg=>{ gg.moveTo(222,92); gg.bezierCurveTo(300,74,312,168,206,188); gg.lineTo(212,172); gg.bezierCurveTo(286,154,280,100,226,110); gg.closePath(); };
  // handle: white porcelain with a soft grey shade on its underside
  softFill(g,handle,'#f2f0ec',R,{pool:.3});
  g.save(); g.beginPath(); handle(g); g.clip(); if(CAN_BLUR) g.filter='blur(2px)';
  g.globalAlpha=.45; g.strokeStyle='#bdb7ad'; g.lineWidth=6; g.beginPath(); g.moveTo(226,110); g.bezierCurveTo(280,100,286,154,212,172); g.stroke();
  g.globalAlpha=.3; g.strokeStyle='#cfc9bf'; g.lineWidth=4; g.beginPath(); g.moveTo(232,96); g.bezierCurveTo(296,82,306,160,214,184); g.stroke(); g.restore();
  // body: white with warm grey watercolour shading, darker toward the right and the base
  softFill(g,body,'#f4f2ee',R,{pool:.22});
  g.save(); g.beginPath(); body(g); g.clip();
  let rg=g.createLinearGradient(20,0,245,0); rg.addColorStop(0,'rgba(170,163,152,.28)'); rg.addColorStop(.3,'rgba(170,163,152,0)'); rg.addColorStop(.62,'rgba(170,163,152,.05)'); rg.addColorStop(1,'rgba(150,143,132,.42)'); g.fillStyle=rg; g.fillRect(0,40,320,210);
  rg=g.createLinearGradient(0,150,0,226); rg.addColorStop(0,'rgba(160,152,140,0)'); rg.addColorStop(1,'rgba(150,142,130,.32)'); g.fillStyle=rg; g.fillRect(0,40,320,210);
  for(let k=0;k<6;k++) wash(g,blob(40+R()*200,100+R()*110,26+R()*34,18+R()*22,R),k%2?'#d9d4cc':'#c4bdb2',R,{alpha:.1,edge:0,passes:4});
  rg=g.createRadialGradient(92,120,4,92,120,70); rg.addColorStop(0,'rgba(255,255,255,.7)'); rg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=rg; g.fillRect(0,40,320,210);
  g.restore();
  // opening: pale grey inner wall, then the coffee
  g.save(); g.beginPath(); g.ellipse(131,64,111,20,0,0,7); g.clip();
  g.fillStyle='#d8d3cb'; g.fillRect(0,40,320,50);
  softFill(g,gg=>gg.ellipse(131,68,102,15,0,0,7),'#b5683f',R,{pool:.3,passes:4});
  softFill(g,gg=>gg.ellipse(124,66,62,7.5,-.03,0,7),'#d49572',R,{pool:0,passes:3,alpha:.45});
  softFill(g,gg=>gg.ellipse(110,64,30,3,-.03,0,7),'#f2d6c2',R,{pool:0,passes:2,alpha:.35});
  g.restore();
  g.save(); if(CAN_BLUR) g.filter='blur(1.5px)'; g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=2.6; g.beginPath(); g.ellipse(131,64,110,20,0,.15,Math.PI-.15); g.stroke(); g.restore();
  itemTexture(g,320,250,['#b8b1a6','#e4dfd7','#c89a7f'],R);
  // keep the porcelain solid: back the textured paint with an opaque white silhouette
  g.save(); g.globalCompositeOperation='destination-over'; g.fillStyle='#f6f4f0'; g.beginPath(); body(g); g.fill(); g.beginPath(); g.ellipse(131,64,111,20,0,0,7); g.fill(); g.beginPath(); handle(g); g.fill(); g.restore();
  return it;
}

// ---- camera at ~45°: mostly the back (with the live LCD), a sliver of the side; soft rounded body
const CAM={W:420,H:300,
  back:[[132,92],[392,76],[394,262],[134,280]],
  side:[[100,72],[132,92],[134,280],[104,258]],
  top:[[100,72],[352,54],[392,76],[132,92]]};
CAM.screen=subQ(CAM.back,.1,.35,.6,.76);
// rounded polygon (corner radius r) as a path builder
function roundPoly(pts,r){ return g=>{ const n=pts.length; const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const s=mid(pts[n-1],pts[0]); g.moveTo(s[0],s[1]); for(let i=0;i<n;i++){ const p=pts[i], q=pts[(i+1)%n]; g.arcTo(p[0],p[1],q[0],q[1],r); } g.closePath(); }; }
function paintCamera(){
  const it=mkItem(CAM.W,CAM.H), g=it.g, R=rng(31);
  // one rounded silhouette for the whole body so no corner is sharp
  const hull=roundPoly([[100,72],[352,54],[392,76],[394,262],[134,280],[104,258]],22);
  softFill(g,hull,'#b0b2b3',R,{pool:.22});
  g.save(); g.beginPath(); hull(g); g.clip();
  // faces
  softFill(g,poly(CAM.side),'#a2a4a5',R,{pool:.2,passes:3});
  softFill(g,poly(CAM.top),'#d9dbdb',R,{pool:.15,passes:3});
  softFill(g,poly(subQ(CAM.back,-.02,0,1.02,.27)),'#c6c8c9',R,{pool:.18,passes:3});
  // leather: rust-brown with vertical watercolour streaks (like the reference)
  const lb=subQ(CAM.back,-.02,.27,1.02,.9), ls=subQ(CAM.side,-.05,.27,1.05,.9);
  softFill(g,poly(ls),'#7a432c',R,{pool:.25,passes:3});
  softFill(g,poly(lb),'#a35a3b',R,{pool:.28});
  g.save(); g.beginPath(); poly(lb)(g); poly(ls)(g); g.clip();
  for(let k=0;k<26;k++){ const u=R()*1.05-.03, w=.02+R()*.06, v0=R()*.25, v1=.55+R()*.45;
    softFill(g,poly(subQ(lb,u,v0,u+w,v1)),R()<.5?'#8e4a2f':'#b86a48',R,{pool:0,passes:3,alpha:.18,blur:2}); }
  for(let k=0;k<12;k++){ const u=R(), v=R(); const p=qp(lb,u,v); wash(g,blob(p[0],p[1],10+R()*18,14+R()*20,R),'#b9785a',R,{alpha:.05,edge:0,passes:3}); }
  g.restore();
  softFill(g,poly(subQ(CAM.back,-.02,.9,1.02,1.05)),'#bdbfc0',R,{pool:.2,passes:3});
  softFill(g,poly(subQ(CAM.side,-.05,.9,1.05,1.1)),'#9d9fa0',R,{pool:.2,passes:3});
  // silver shading + a bright edge where top meets back
  let sg=g.createLinearGradient(0,70,0,140); sg.addColorStop(0,'rgba(255,255,255,.4)'); sg.addColorStop(1,'rgba(70,70,75,.22)'); g.fillStyle=sg; g.beginPath(); poly(subQ(CAM.back,-.02,0,1.02,.27))(g); g.fill();
  g.save(); if(CAN_BLUR) g.filter='blur(1.5px)'; g.strokeStyle='rgba(255,255,255,.7)'; g.lineWidth=2.5; g.beginPath(); g.moveTo(140,93); g.lineTo(386,78); g.stroke(); g.restore();
  // seam between side and back, soft
  g.save(); if(CAN_BLUR) g.filter='blur(2px)'; g.strokeStyle='rgba(60,40,30,.22)'; g.lineWidth=3; g.beginPath(); g.moveTo(133,96); g.lineTo(135,272); g.stroke(); g.restore();
  g.restore();
  // top: knurled dials, shutter button, rewind crank, hot shoe
  const dial=(x,y,rx,ry,hgt,col,knurl=true)=>{ softFill(g,gg=>{gg.ellipse(x,y,rx,ry,0,0,Math.PI); gg.lineTo(x-rx,y-hgt); gg.ellipse(x,y-hgt,rx,ry,0,Math.PI,0,true); gg.closePath();},shade(col,-.22),R,{pool:.22,passes:3});
    softFill(g,gg=>gg.ellipse(x,y-hgt,rx,ry,0,0,7),col,R,{pool:.18,passes:3});
    softFill(g,gg=>gg.ellipse(x,y-hgt,rx*.55,ry*.55,0,0,7),shade(col,.18),R,{pool:.1,passes:2,alpha:.5});
    if(knurl){ g.save(); if(CAN_BLUR) g.filter='blur(.5px)'; g.strokeStyle='rgba(40,40,40,.28)'; g.lineWidth=1; for(let a=.15;a<Math.PI;a+=.22){ g.beginPath(); g.moveTo(x-Math.cos(a)*rx,y-hgt+Math.sin(a)*ry+1); g.lineTo(x-Math.cos(a)*rx,y+Math.sin(a)*ry); g.stroke(); } g.restore(); } };
  dial(152,76,30,9,13,'#b3b5b6');                 // rewind knob
  softFill(g,poly([[140,58],[168,52],[170,56],[142,62]]),'#8e9091',R,{pool:.2,passes:2}); // crank lever
  dial(318,62,20,6.5,16,'#a8aaab'); dial(318,46,8,2.6,6,'#d0d2d3',false);  // shutter speed dial + shutter button
  dial(352,65,12,4,8,'#999b9d');
  softFill(g,poly([[230,64],[276,61],[280,72],[234,75]]),'#8f9192',R,{pool:.2,passes:3});      // hot shoe
  softFill(g,poly([[236,65],[272,63],[274,68],[238,70]]),'#5d5f60',R,{pool:0,passes:2});
  // strap lugs
  softFill(g,gg=>gg.ellipse(110,104,5,8,0,0,7),'#8c8e8f',R,{pool:.3,passes:2});
  softFill(g,gg=>gg.ellipse(394,96,5,8,0,0,7),'#8c8e8f',R,{pool:.3,passes:2});
  // silver band details: viewfinder, rangefinder knob, film counter window, screws
  softFill(g,roundPoly(subQ(CAM.back,.08,.06,.25,.22),5),'#262628',R,{pool:.2,passes:3});
  softFill(g,roundPoly(subQ(CAM.back,.11,.09,.22,.19),3),'#4c5361',R,{pool:0,passes:2,alpha:.45});
  const hl=qp(CAM.back,.135,.11); softFill(g,gg=>gg.ellipse(hl[0],hl[1],3,2,0,0,7),'#cfd6e0',R,{pool:0,passes:2,alpha:.5});
  const kn=qp(CAM.back,.33,.15); softFill(g,gg=>gg.ellipse(kn[0],kn[1],8,8.5,0,0,7),'#6f7173',R,{pool:.3,passes:3}); softFill(g,gg=>gg.ellipse(kn[0]-1,kn[1]-1,3.5,3.8,0,0,7),'#c3c5c6',R,{pool:0,passes:2});
  softFill(g,roundPoly(subQ(CAM.back,.44,.08,.56,.18),3),'#3a3a3c',R,{pool:.1,passes:2});
  softFill(g,roundPoly(subQ(CAM.back,.6,.09,.74,.17),3),'#e8e3d6',R,{pool:.1,passes:2,alpha:.6});
  [[.03,.08],[.97,.08],[.03,.95],[.97,.95]].forEach(([u,v])=>{const p=qp(CAM.back,u,v); softFill(g,gg=>gg.ellipse(p[0],p[1],2.2,2.2,0,0,7),'#7d7f80',R,{pool:0,passes:2});});
  // controls to the right of the screen
  const btn=(u,v,r,col)=>{const p=qp(CAM.back,u,v); softFill(g,gg=>gg.ellipse(p[0],p[1],r,r*1.05,0,0,7),col,R,{pool:.25,passes:3}); softFill(g,gg=>gg.ellipse(p[0]-r*.3,p[1]-r*.3,r*.35,r*.35,0,0,7),'#9c8f88',R,{pool:0,passes:2,alpha:.45});};
  btn(.7,.38,6,'#3a2a22'); btn(.81,.38,6,'#3a2a22'); btn(.92,.38,6,'#3a2a22');
  const dp=qp(CAM.back,.81,.6); softFill(g,gg=>gg.ellipse(dp[0],dp[1],21,22,0,0,7),'#352620',R,{pool:.2,passes:3});
  softFill(g,gg=>gg.ellipse(dp[0],dp[1],8,8.4,0,0,7),'#6d564a',R,{pool:0,passes:2});
  [[0,-14],[14,0],[0,14],[-14,0]].forEach(([dx,dy])=>softFill(g,gg=>gg.ellipse(dp[0]+dx,dp[1]+dy,2,2,0,0,7),'#a89a90',R,{pool:0,passes:1,alpha:.6}));
  btn(.7,.82,5,'#3a2a22'); btn(.92,.82,5,'#3a2a22');
  // thumb rest ridges
  for(let i=0;i<4;i++){ const a=qp(CAM.back,.94,.5+i*.05), b2=qp(CAM.back,.99,.5+i*.05); g.save(); if(CAN_BLUR) g.filter='blur(.6px)'; g.strokeStyle='rgba(60,30,20,.35)'; g.lineWidth=1.6; g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(b2[0],b2[1]); g.stroke(); g.restore(); }
  // screen bezel, rounded (screen drawn live)
  softFill(g,roundPoly(subQ(CAM.back,.075,.315,.625,.8),8),'#2b2725',R,{pool:.15,passes:3});
  itemTexture(g,CAM.W,CAM.H,['#5e4436','#9c7e6c','#7c8082','#e9e9e6'],R,{alpha:.085,blotch:.035,gran:.045,tooth:.26});   // keep the paper tooth, drop the colour blotches
  g.fillStyle='#121110'; g.beginPath(); roundPoly(CAM.screen,4)(g); g.fill();
  return it;
}

// ---- dark-brown standing frame (empty), turned so its right edge shows, with an easel stand behind
const FRM={W:230,H:250, front:[[22,25],[154,18],[150,236],[15,222]], side:[[154,18],[162,24],[158,230],[150,236]]};
function paintPhotoFrame(){
  const it=mkItem(FRM.W,FRM.H), g=it.g, R=rng(53);
  // stand: a strut hinged near the top of the back, angled out behind
  // triangular support behind, hinged on the back; a shadow line where it meets the frame
  softFill(g,poly([[156,66],[196,204],[156,204]]),'#b09470',R,{pool:.22});
  softFill(g,poly([[160,84],[190,196],[160,196]]),'#c9ae86',R,{pool:0,passes:2,alpha:.3});
  g.save(); if(CAN_BLUR) g.filter='blur(1.6px)'; g.fillStyle='rgba(110,85,55,.55)';
  g.beginPath(); g.moveTo(155,66); g.lineTo(162,74); g.lineTo(162,204); g.lineTo(155,204); g.closePath(); g.fill(); g.restore();
  softFill(g,poly(FRM.side),'#b39871',R,{pool:.2});
  softFill(g,poly(FRM.front),'#d6be98',R,{pool:.3});
  mottle(g,poly(FRM.front),['#e4d0ad','#b9996f'],R,6,50);
  g.save(); g.beginPath(); poly(FRM.front)(g); g.clip(); g.lineCap='round';
  for(let k=0;k<70;k++){ const u=R(); const a=qp(FRM.front,u,0), b=qp(FRM.front,u+(R()-.5)*.03,1); g.strokeStyle=R()<.55?'rgba(140,110,75,.2)':'rgba(245,232,205,.35)'; g.lineWidth=.8+R(); if(CAN_BLUR) g.filter='blur(.4px)'; g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); g.stroke(); }
  g.restore();
  softFill(g,poly(subQ(FRM.front,.1,.075,.9,.925)),'#c2a57d',R,{pool:.25,passes:3});
  softFill(g,poly(subQ(FRM.front,.13,.1,.87,.9)),'#f8f3ea',R,{pool:.12,passes:3,alpha:.5});
  const m=subQ(FRM.front,.13,.1,.87,.9); g.save(); g.beginPath(); poly(m)(g); g.clip(); if(CAN_BLUR) g.filter='blur(4px)';
  g.strokeStyle='rgba(140,110,75,.3)'; g.lineWidth=7; g.beginPath(); g.moveTo(m[3][0],m[3][1]); g.lineTo(m[0][0],m[0][1]); g.lineTo(m[1][0],m[1][1]); g.stroke(); g.restore();
  itemTexture(g,FRM.W,FRM.H,['#8a6c47','#e8d7b8'],R,{n:900,angle:-1.5});
  return it;
}

// shape-matched watercolour shadows, painted once in each item's own units (x0,y0 = top-left of the shadow canvas)

// window-frame shadow: same pencil/watercolor grey as the desk-item shadows,
// darkest right at the frame's edge, lightening and blending as it spreads down and to the right
let WINSH=null;
function winShadowCanvas(edgeX){
  const U=900, A=fbox.oh/fbox.ow; if(WINSH&&Math.abs(WINSH.A-A)<1e-3&&WINSH.edgeX===edgeX) return WINSH;
  const r=U*A*.12, sk=U*.05, h=U*A*.05, x0=U*.04, x1=U*.98, y=U*A;   // frame bottom edge at y
  const xe=edgeX!=null?edgeX:x0+r, bx=Math.min(x0,xe-40)-20, by=y-h*.9, bw=x1+sk*1.4-bx, bh=h*2.9;
  const S=2, c=document.createElement('canvas'); c.width=bw*S; c.height=bh*S; const g=c.getContext('2d'); g.scale(S,S); g.translate(-bx,-by); const R=rng(21);
  const shape=g=>{ g.moveTo(x0+r,y-h*.6); g.lineTo(x1-r*.4,y-h*.6); g.quadraticCurveTo(x1+sk*.7,y,x1+sk,y+h*.6);
    g.quadraticCurveTo(x1,y+h*1.5,x1-r,y+h*1.25); g.lineTo(xe+sk*.95-30,y+h*1.1); g.lineTo(xe-sk*.95-30,y-h*.6); g.closePath(); };
  for(let k=0;k<5;k++){ g.save(); g.translate((R()-.5)*3,(R()-.5)*2); if(CAN_BLUR) g.filter=`blur(${k<2?6:3}px)`; g.globalAlpha=k<2?.35:.22; g.fillStyle=k%2?'#9ea1b0':'#aeb0bc'; g.beginPath(); shape(g); g.fill(); g.restore(); }
  g.setTransform(S,0,0,S,0,0);
  pencilLayer(g,bw,bh,['#8f92a2','#c3c5ce'],R,{n:Math.round(bw*bh/14),len:5,angle:-.08,alpha:.14});
  paperize(g,bw,bh,{blotch:.25,tooth:.3,gran:.04});
  // cut a clean, straight left edge that tilts to the right as it goes down
  { const m=sk/(h*1.7), ax=xe-bx, ay=y-by;
    g.save(); g.globalCompositeOperation='destination-out'; if(CAN_BLUR) g.filter='blur(5px)'; g.beginPath(); g.moveTo(0,0); g.lineTo(ax-ay*m,0); g.lineTo(ax+(bh-ay)*m,bh); g.lineTo(0,bh); g.closePath(); g.fill(); g.restore(); }
  // darker at the frame edge, lighter as it extends away (down) ...
  g.globalCompositeOperation='destination-in';
  const fy=g.createLinearGradient(0,0,0,bh); const e=(y-by)/bh;
  fy.addColorStop(0,'#000'); fy.addColorStop(Math.min(.95,e+.05),'#000'); fy.addColorStop(Math.min(.97,e+.3),'rgba(0,0,0,.55)'); fy.addColorStop(1,'rgba(0,0,0,.12)');
  g.fillStyle=fy; g.fillRect(0,0,bw,bh);
  // ... and toward the far (right) end, like the item shadows
  const fx=g.createLinearGradient(0,0,bw,0); fx.addColorStop(0,'#000'); fx.addColorStop(.75,'rgba(0,0,0,.85)'); fx.addColorStop(1,'rgba(0,0,0,.2)');
  g.fillStyle=fx; g.fillRect(0,0,bw,bh);
  WINSH={c,A,bx,by,bw,bh,U,edgeX}; return WINSH;
}
let WIN_EDGE=null;
function drawWinShadow(){
  // left edge starts right above the capital "A" of the greeting
  WIN_EDGE=68;   // fixed to the frame, so the shadow keeps its shape and scales with the window
  const fade=Math.max(0,1-lastE*3.4); if(fade<=.01) return;
  const W=winShadowCanvas(WIN_EDGE), k=fbox.ow/W.U;
  ctx.save(); ctx.globalAlpha*=.7*fade; ctx.drawImage(W.c,fbox.ox+W.bx*k,fbox.oy+W.by*k,W.bw*k,W.bh*k); ctx.restore();
}
function paintShadow(x0,y0,w,h,shape,seed,opt={}){
  const S=2, c=document.createElement('canvas'); c.width=w*S; c.height=h*S; const g=c.getContext('2d'); g.scale(S,S); g.translate(-x0,-y0); const R=rng(seed);
  for(let k=0;k<5;k++){ g.save(); g.translate((R()-.5)*3,(R()-.5)*2); if(CAN_BLUR) g.filter=`blur(${k<2?5:2.5}px)`; g.globalAlpha=k<2?.35:.22; g.fillStyle=k%2?'#9ea1b0':'#aeb0bc'; g.beginPath(); shape(g); g.fill('evenodd'); g.restore(); }
  g.setTransform(S,0,0,S,0,0);
  pencilLayer(g,w,h,['#8f92a2','#c3c5ce'],R,{n:Math.round(w*h/14),len:5,angle:-.08,alpha:.14});
  paperize(g,w,h,{blotch:.25,tooth:.3,gran:.04});
  // punch a clean hole (e.g. the cup handle's loop)
  if(opt.hole){ const [hx,hy,rx,ry]=opt.hole; g.save(); g.globalCompositeOperation='destination-out'; g.translate(-x0,-y0); if(CAN_BLUR) g.filter='blur(2px)'; g.beginPath(); g.ellipse(hx,hy,rx,ry,0,0,7); g.fill(); g.restore(); }
  // fade out toward the far (right) end
  g.globalCompositeOperation='destination-in'; const fx=g.createLinearGradient(0,0,w,0); fx.addColorStop(0,'#000'); fx.addColorStop(.55,'rgba(0,0,0,.85)'); fx.addColorStop(1,'rgba(0,0,0,.15)'); g.fillStyle=fx; g.fillRect(0,0,w,h);
  return {c,x0,y0,w,h};
}
const SHADOWS={
  mug:paintShadow(80,196,300,52,g=>{
    // one continuous, slightly oval shadow running from the base into the handle's loop
    g.moveTo(90,226); g.bezierCurveTo(92,215,160,212,220,212); g.bezierCurveTo(290,212,346,216,348,226);
    g.bezierCurveTo(346,236,290,240,220,240); g.bezierCurveTo(160,240,92,237,90,226); g.closePath(); },11,{hole:[292,226,31,5.5]}),
  cam:paintShadow(126,250,300,64,g=>{ g.moveTo(134,279); g.lineTo(398,259); g.lineTo(414,306); g.closePath(); },12),
  fr:paintShadow(0,200,270,52,g=>{ g.moveTo(16,222); g.lineTo(150,236); g.quadraticCurveTo(226,244,232,240); g.lineTo(96,226); g.quadraticCurveTo(40,222,16,222); g.moveTo(156,204); g.lineTo(196,204); g.lineTo(236,214); g.lineTo(176,214); g.closePath(); },13),
};
// ---- portrait in the frame: Kaushal's anime portrait with cursor glow and gentle hover lift
const PORT={W:480,H:696, img:new Image(), k:0, kv:0, tH:0};
PORT.img.src="./portrait-vibe.jpg";
PORT.look={x:0,y:0}; PORT.lookT={x:0,y:0}; let MOUSE=null;
_on(window, 'pointermove', e=>{ MOUSE=[e.clientX,e.clientY]; });
PORT.cv=document.createElement('canvas'); PORT.cv.width=PORT.W; PORT.cv.height=PORT.H; PORT.g=PORT.cv.getContext('2d');
function stepPortrait(dt){
  const on=itemHover==='fr'&&lastE<.05;
  PORT.kv+=(((on?1:0)-PORT.k)*170-PORT.kv*17)*dt; PORT.k+=PORT.kv*dt;
  PORT.tH=on?PORT.tH+dt:0;
  const g=PORT.g, k=Math.max(0,PORT.k);
  g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.fillStyle='#faf6ed'; g.fillRect(0,0,PORT.W,PORT.H);
  if(MOUSE&&PORT.face){ const dx=MOUSE[0]-PORT.face[0], dy=MOUSE[1]-PORT.face[1], d=Math.hypot(dx,dy)||1, r=Math.min(1,d/220);
    PORT.lookT={x:dx/d*r, y:dy/d*r}; }
  PORT.look.x+=(PORT.lookT.x-PORT.look.x)*Math.min(1,dt*10); PORT.look.y+=(PORT.lookT.y-PORT.look.y)*Math.min(1,dt*10);
  if(PORT.img.complete && PORT.img.naturalWidth){
    const iw=PORT.img.naturalWidth, ih=PORT.img.naturalHeight;
    const sc=Math.max(PORT.W/iw, PORT.H/ih)*(1+k*0.045);
    const dw=iw*sc, dh=ih*sc;
    const ox=-PORT.look.x*4, oy=-PORT.look.y*3 + Math.sin(PORT.tH*6)*Math.exp(-PORT.tH*1.2)*k*4;
    g.save();
    g.translate(PORT.W/2+ox, PORT.H*0.54+oy);
    g.rotate(Math.sin(PORT.tH*7)*Math.exp(-PORT.tH*1.4)*k*0.03);
    g.filter='saturate(0.95) contrast(0.98)';
    g.drawImage(PORT.img, -dw*0.96/2, -dh*0.47, dw*0.96, dh*0.96);
    g.filter='none';
    g.restore();
  }
  g.globalAlpha=1; g.globalCompositeOperation='multiply'; g.fillStyle='rgba(246,238,224,.28)'; g.fillRect(0,0,PORT.W,PORT.H);
  g.globalCompositeOperation='source-over';
}
let TAGC=null;
let TAGF=false; if(document.fonts&&document.fonts.load) document.fonts.load("600 23px 'Caveat'").then(()=>{ TAGF=true; TAGC=null; }); else TAGF=true;
function tagCanvas(){ if(TAGC) return TAGC; const w=150,h=82,S=3, c=document.createElement('canvas'); c.width=w*S; c.height=h*S; const g=c.getContext('2d'); g.scale(S,S); const R=rng(808);
  const rr=(x,y,ww,hh,r)=>{ g.beginPath(); g.roundRect(x,y,ww,hh,r); };
  g.save(); if(CAN_BLUR) g.filter='blur(2.4px)'; rr(3.5,3.5,w-7,h-7,10); g.fillStyle='#f4efe3'; g.fill(); g.restore();
  g.save(); g.globalAlpha=.5; wash(g,[[6,6],[w-6,6],[w-6,h-6],[6,h-6]],'#efe6d4',R,{passes:4,alpha:.25,jit:2,edge:.12}); g.restore();
  // paper fibres + specks
  g.save(); rr(3,3,w-6,h-6,10); g.clip(); for(let i=0;i<260;i++){ g.fillStyle=`rgba(${R()<.5?'150,140,110':'255,255,255'},${.05+R()*.12})`; g.fillRect(R()*w,R()*h,.6+R()*1.4,.5+R()*.8); }
  // printed double border, slightly uneven ink like the reference
  const ink='#b59573';
  const rough=(x,y,ww,hh,r,lw)=>{ for(let k=0;k<3;k++){ g.strokeStyle=ink; g.globalAlpha=k?.35:.92; g.lineWidth=lw+(k?R()*.6:0); rr(x+(R()-.5)*.5,y+(R()-.5)*.5,ww,hh,r); g.stroke(); } g.globalAlpha=1; };
  rough(9,9,w-18,h-18,8,3.6); rough(15.5,15.5,w-31,h-31,4,1.6);
  for(let i=0;i<80;i++){ g.fillStyle='#f4f1e7'; g.fillRect(9+R()*(w-18),R()<.5?7.5+R()*3:h-10.5+R()*3,.8+R()*1.4,.6); }
  g.restore();
  // handwriting
  g.fillStyle='#a8865f'; g.textAlign='center'; g.textBaseline='middle'; let fs=26; g.font=`600 ${fs}px 'Caveat', cursive`; const mw=g.measureText('Product Designer').width; if(mw>w-44){ fs*= (w-44)/mw; g.font=`600 ${fs}px 'Caveat', cursive`; }
  g.save(); g.translate(w/2,h/2+1.5); g.rotate(-.025); g.globalAlpha=.92; g.fillText('App Architect',0,0); g.restore();
  itemTexture(g,w,h,['#cdb796','#e9dfcb','#b89c78'],R,{n:900,alpha:.09});
  const out={c,w,h}; TAGC=out; return out; }
// a little binder clip, painted in the same watercolour as the frame
let CLIPC=null;
function clipCanvas(){ if(CLIPC) return CLIPC; const w=44,h=52,S=3, c=document.createElement('canvas'); c.width=w*S; c.height=h*S; const g=c.getContext('2d'); g.scale(S,S); const R=rng(4242);
  g.lineCap='round'; g.lineJoin='round';
  // wire handles: one folded back, one standing up
  const wire=(pts,a)=>{ g.save(); g.globalAlpha=a; if(CAN_BLUR) g.filter='blur(.35px)'; g.strokeStyle='#8f949e'; g.lineWidth=2; g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.stroke();
    g.filter='none'; g.strokeStyle='rgba(240,242,246,.85)'; g.lineWidth=.7; g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0]-.4,p[1]-.3):g.moveTo(p[0]-.4,p[1]-.3)); g.stroke(); g.restore(); };
  wire([[12.5,30],[8.5,14],[35.5,14],[31.5,30]],.6);
  wire([[13,30],[15.5,5],[28.5,5],[31,30]],1);
  // body: a dark slate trapezoid, washed on with a lighter top bevel
  const body=[[9,27],[35,27],[38,44],[6,44]];
  g.save(); if(CAN_BLUR) g.filter='blur(.6px)'; g.fillStyle='#6a7080'; g.beginPath(); body.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fill(); g.restore();
  wash(g,body,'#4f5462',R,{passes:4,alpha:.18,jit:1.2,edge:.18});
  g.save(); g.globalAlpha=.55; g.fillStyle='#8d93a1'; g.beginPath(); g.moveTo(9.5,27.5); g.lineTo(34.5,27.5); g.lineTo(35.3,31); g.lineTo(8.7,31); g.closePath(); if(CAN_BLUR) g.filter='blur(.5px)'; g.fill(); g.restore();
  g.save(); g.globalAlpha=.22; g.fillStyle='#fff'; g.beginPath(); g.ellipse(15,36,4,2,-.3,0,7); if(CAN_BLUR) g.filter='blur(1.2px)'; g.fill(); g.restore();
  itemTexture(g,w,h,['#7d8392','#4b505d','#9aa0ad'],R,{n:500,alpha:.12});
  CLIPC={c,w,h}; return CLIPC; }
function drawTag(fx,fy,kf){ const t=tagCanvas(), [x0,y0]=FRM.front[0], [x1,y1]=FRM.front[1], tw=FRM.W*.335*kf, th=tw*t.h/t.w, ang=Math.atan2(y1-y0,x1-x0), u=.26;
  // stuck across the top edge near the left corner, following the edge's angle
  const px=x0+(x1-x0)*u, py=y0+(y1-y0)*u;
  ctx.save(); ctx.translate(fx+px*kf,fy+py*kf); ctx.rotate(ang);
  // contact shadow on the frame, then a soft drop shadow so the sticker sits in the scene
  ctx.save(); ctx.shadowColor='rgba(110,114,135,.22)'; ctx.shadowBlur=16*kf; ctx.shadowOffsetX=1*kf; ctx.shadowOffsetY=3.5*kf; ctx.drawImage(t.c,-tw*.5,-th*.05,tw,th); ctx.restore();
  ctx.save(); ctx.globalAlpha*=.5; ctx.shadowColor='rgba(90,94,115,.18)'; ctx.shadowBlur=4*kf; ctx.shadowOffsetY=1*kf; ctx.drawImage(t.c,-tw*.5,-th*.05,tw,th); ctx.restore();
  // a binder clip over the top-left corner, holding the tag to the frame
  { const b=clipCanvas(), cw=tw*.28, chh=cw*b.h/b.w; ctx.save(); ctx.translate(-tw*.5+tw*.2,-th*.05); ctx.rotate(-.05);
    ctx.shadowColor='rgba(70,72,88,.22)'; ctx.shadowBlur=5*kf; ctx.shadowOffsetX=.8*kf; ctx.shadowOffsetY=2*kf; ctx.drawImage(b.c,-cw/2,-chh*.5,cw,chh); ctx.restore(); }
  ctx.restore(); }
function drawPortrait(fx,fy,kf){
  const Q=subQ(FRM.front,.18,.15,.82,.86).map(([x,y])=>[fx+x*kf,fy+y*kf]);
  const ux=[Q[1][0]-Q[0][0],Q[1][1]-Q[0][1]], vy=[Q[3][0]-Q[0][0],Q[3][1]-Q[0][1]];
  const qw=Math.hypot(...ux), qh=Math.hypot(...vy), sc=Math.max(qw/PORT.W,qh/PORT.H);   // cover the mat window
  const sw=qw/sc, sh=qh/sc, sx=(PORT.W-sw)/2, sy=(PORT.H-sh)*.65;
  { const u=(190-sx)/sw, v=(330-sy)/sh; PORT.face=[Q[0][0]+ux[0]*u+vy[0]*v, Q[0][1]+ux[1]*u+vy[1]*v]; }
  ctx.save(); ctx.beginPath(); Q.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.clip();
  const m=ctx.getTransform(); ctx.transform(ux[0]/sw,ux[1]/sw,vy[0]/sh,vy[1]/sh,Q[0][0],Q[0][1]);
  ctx.globalCompositeOperation='multiply'; ctx.globalAlpha*=.68; ctx.drawImage(PORT.cv,sx,sy,sw,sh,0,0,sw,sh);
  ctx.setTransform(m); ctx.restore();
}
// ---- sipping: each click lowers the coffee a little; when it's empty, a click refills it
const sip={level:0,k:0,bump:0,max:4};
const lite=(hex,t=.2)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.round(v+(255-v)*t);return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;};
function drawCoffee(mx,my,k3){
  const d=sip.k/sip.max; if(d<.005) return;
  ctx.save(); ctx.translate(mx,my); ctx.scale(k3,k3);
  ctx.beginPath(); ctx.ellipse(131,64,110,19.5,0,0,7); ctx.clip();
  // inner wall shows as the coffee sinks
  const wall=ctx.createLinearGradient(0,44,0,90); wall.addColorStop(0,lite('#d8d3cb')); wall.addColorStop(1,lite('#bdb6ab'));
  ctx.fillStyle=wall; ctx.fillRect(15,40,232,50);
  ctx.fillStyle=lite('#e9e5de',.2); ctx.beginPath(); ctx.ellipse(131,64,110,19.5,0,Math.PI,0); ctx.ellipse(131,64+3,104,14,0,0,Math.PI,true); ctx.fill();
  // the latte, lower and smaller, with a soft drip line left behind on the wall
  const cy=67+d*28, rx=103*(1-d*.32), ry=15.5*(1-d*.35);
  if(d<.98){
    ctx.save(); if(CAN_BLUR) ctx.filter='blur(.6px)';
    ctx.fillStyle=lite('#c9a58e'); ctx.globalAlpha=.4; ctx.beginPath(); ctx.ellipse(131,cy-2.5,rx+2,ry+1.5,0,Math.PI,0); ctx.fill(); ctx.restore();
    ctx.fillStyle=lite('#b5683f'); ctx.beginPath(); ctx.ellipse(131,cy,rx,ry,0,0,7); ctx.fill();
    ctx.fillStyle=lite('#d49572'); ctx.globalAlpha=.5*(1-d); ctx.beginPath(); ctx.ellipse(122,cy-1,rx*.55,ry*.5,-.04,0,7); ctx.fill(); ctx.globalAlpha=1;
  } else {
    ctx.fillStyle=lite('#9a5a38',.3); ctx.globalAlpha=.6; ctx.beginPath(); ctx.ellipse(131,cy+2,rx*.6,ry*.4,0,0,7); ctx.fill(); ctx.globalAlpha=1;
  }
  ctx.restore();
}
const PTR={x:-1e4,y:-1e4}; _on(window, 'pointermove',e=>{ PTR.x=e.clientX; PTR.y=e.clientY; },{passive:true});
const TILT={cam:0,mug:0,fr:0,map:0}, TILTY={cam:0,mug:0,fr:0,map:0};
let SHEEN=null;
// light that travels with the motion: a warm glow on the side facing the cursor plus a thin glint that slides across, masked to the item's own shape
function sheen(img,box,n,lk,clip){ if(n==='map') return sheenMap(box,lk,clip); if(lk<.01) return; const w=Math.max(2,Math.round(box.w*DPR)), h=Math.max(2,Math.round(box.h*DPR));
  if(!SHEEN||SHEEN.width<w||SHEEN.height<h){ const c=document.createElement('canvas'); c.width=Math.max(w,SHEEN?SHEEN.width:0); c.height=Math.max(h,SHEEN?SHEEN.height:0); SHEEN=c; }
  const g=SHEEN.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,SHEEN.width,SHEEN.height);
  const tx=TILT[n]||0, ty=TILTY[n]||0;
  // key light: sunlight raking in from the upper left, its angle swinging as the object turns
  const ang=-2.35+tx*.55+ty*.25, L=Math.hypot(w,h)*.5, ccx=w/2, ccy=h/2, kx=Math.cos(ang)*L, ky=Math.sin(ang)*L;
  const kg=g.createLinearGradient(ccx+kx,ccy+ky,ccx-kx,ccy-ky); kg.addColorStop(0,'rgba(255,238,200,.6)'); kg.addColorStop(.25,'rgba(255,237,198,.34)'); kg.addColorStop(.5,'rgba(255,236,196,.12)'); kg.addColorStop(.8,'rgba(255,236,196,0)'); g.fillStyle=kg; g.fillRect(0,0,w,h);
  // hot spot on the side facing the cursor
  const hx=w*(.5+tx*.42), hy=h*(.4+ty*.38), rg=g.createRadialGradient(hx,hy,0,hx,hy,Math.max(w,h)*.42); rg.addColorStop(0,'rgba(255,251,236,.85)'); rg.addColorStop(.3,'rgba(255,247,226,.4)'); rg.addColorStop(.65,'rgba(255,246,222,.08)'); rg.addColorStop(1,'rgba(255,246,222,0)'); g.fillStyle=rg; g.fillRect(0,0,w,h);
  // specular sweep: a narrow glint that slides across the surface with the motion
  const sx=w*(.5-tx*.6), sy=h*(.4-ty*.3), sg=g.createRadialGradient(sx,sy,0,sx,sy,Math.max(w,h)*.7); sg.addColorStop(0,'rgba(255,255,255,.32)'); sg.addColorStop(.3,'rgba(255,255,255,.16)'); sg.addColorStop(.6,'rgba(255,255,255,.05)'); sg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=sg; g.fillRect(0,0,w,h);
  if(img){ g.globalCompositeOperation='destination-in'; g.drawImage(img,0,0,w,h); }
  ctx.save(); if(clip) clip();
  const a0=ctx.globalAlpha;
  ctx.globalCompositeOperation='soft-light'; ctx.globalAlpha=a0*.5*lk; ctx.drawImage(SHEEN,0,0,w,h,box.x,box.y,box.w,box.h);
  ctx.globalCompositeOperation='screen'; ctx.globalAlpha=a0*.4*lk; ctx.drawImage(SHEEN,0,0,w,h,box.x,box.y,box.w,box.h);
  // the side turned away from the light falls into a little shade, which is what makes the glow read as light
  g.globalCompositeOperation='source-over'; g.clearRect(0,0,SHEEN.width,SHEEN.height);
  const fx=w*(.5-tx*.5), fy=h*(.85-ty*.2), fg=g.createRadialGradient(fx,fy,0,fx,fy,Math.max(w,h)*.65); fg.addColorStop(0,'rgba(120,104,88,.9)'); fg.addColorStop(1,'rgba(120,104,88,0)'); g.fillStyle=fg; g.fillRect(0,0,w,h);
  if(img){ g.globalCompositeOperation='destination-in'; g.drawImage(img,0,0,w,h); }
  ctx.globalCompositeOperation='multiply'; ctx.globalAlpha=a0*.12*lk; ctx.drawImage(SHEEN,0,0,w,h,box.x,box.y,box.w,box.h); ctx.restore(); }
function sheenMap(box,lk,clip){ if(lk<.01) return; const w=Math.max(2,Math.round(box.w*DPR)), h=Math.max(2,Math.round(box.h*DPR));
  if(!SHEEN||SHEEN.width<w||SHEEN.height<h){ const c=document.createElement('canvas'); c.width=Math.max(w,SHEEN?SHEEN.width:0); c.height=Math.max(h,SHEEN?SHEEN.height:0); SHEEN=c; }
  const g=SHEEN.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,SHEEN.width,SHEEN.height);
  const tx=TILT.map||0, ty=TILTY.map||0, ang=-2.35+tx*.55+ty*.25, L=Math.hypot(w,h)*.5, kx=Math.cos(ang)*L, ky=Math.sin(ang)*L;
  const kg=g.createLinearGradient(w/2+kx,h/2+ky,w/2-kx,h/2-ky); kg.addColorStop(0,'rgba(255,238,200,.8)'); kg.addColorStop(.25,'rgba(255,237,198,.5)'); kg.addColorStop(.5,'rgba(255,236,196,.18)'); kg.addColorStop(.8,'rgba(255,236,196,0)'); g.fillStyle=kg; g.fillRect(0,0,w,h);
  const hx=w*(.5+tx*.38), hy=h*(.32+ty*.3), rg=g.createRadialGradient(hx,hy,0,hx,hy,Math.max(w,h)*.5); rg.addColorStop(0,'rgba(255,250,232,.6)'); rg.addColorStop(.35,'rgba(255,246,222,.28)'); rg.addColorStop(.7,'rgba(255,246,222,.06)'); rg.addColorStop(1,'rgba(255,246,222,0)'); g.fillStyle=rg; g.fillRect(0,0,w,h);
  const sx=w*(.5-tx*.6), sy=h*(.4-ty*.3), sg=g.createRadialGradient(sx,sy,0,sx,sy,Math.max(w,h)*.7); sg.addColorStop(0,'rgba(255,255,255,.32)'); sg.addColorStop(.3,'rgba(255,255,255,.16)'); sg.addColorStop(.6,'rgba(255,255,255,.05)'); sg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=sg; g.fillRect(0,0,w,h);
  ctx.save(); if(clip) clip(); ctx.globalCompositeOperation='soft-light'; ctx.globalAlpha*=.42*lk; ctx.drawImage(SHEEN,0,0,w,h,box.x,box.y,box.w,box.h);
  ctx.globalCompositeOperation='screen'; ctx.globalAlpha=ctx.globalAlpha/.42*.32; ctx.drawImage(SHEEN,0,0,w,h,box.x,box.y,box.w,box.h); ctx.restore(); }
// lift + slight scale + a tilt that leans toward the cursor, about the item's centre
function itemM(n,box,ly){ const lk=liftK[n], cx=box.x+box.w/2, cy=box.y+box.h*.6+ly, a=TILT[n]*.085*lk, sc=1+.04*lk;
  return new DOMMatrix().translate(cx+TILT[n]*box.w*.025*lk,cy+TILTY[n]*box.h*.015*lk).rotate(a*180/Math.PI).skewY(-TILTY[n]*TILT[n]*2.6*lk).scale(sc).translate(-cx,-cy); }
let ITEMS=null, itemHover=null, flash=0, steam=[], steamT=0, liftK={cam:0,mug:0,fr:0}, liftV={cam:0,mug:0,fr:0};
function veil(it,k=.2){ const g=it.c.getContext('2d'); g.save(); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-atop'; g.fillStyle=`rgba(255,255,255,${k})`; g.fillRect(0,0,it.c.width,it.c.height); g.restore(); return it; }
// soften an item's silhouette so it blends into the paper (no crisp cut edge)
// blurs run on a half-size copy (4x fewer pixels) and are scaled back up: same soft edge, far cheaper on load
function feather(it,r=1.6){ const c=it.c, o=document.createElement('canvas'); o.width=c.width; o.height=c.height; const g=o.getContext('2d');
  let soft=null; if(CAN_BLUR){ const hw=Math.max(1,c.width>>1), hh=Math.max(1,c.height>>1); soft=document.createElement('canvas'); soft.width=hw; soft.height=hh; const sg=soft.getContext('2d'); sg.filter=`blur(${r}px)`; sg.drawImage(c,0,0,hw,hh); }
  if(soft){ g.globalAlpha=.55; g.drawImage(soft,0,0,c.width,c.height); g.globalAlpha=1; }
  const t=document.createElement('canvas'); t.width=c.width; t.height=c.height; const tg=t.getContext('2d'); tg.drawImage(c,0,0);
  if(soft){ tg.globalCompositeOperation='destination-in'; tg.drawImage(soft,0,0,c.width,c.height); tg.drawImage(soft,0,0,c.width,c.height); }
  g.drawImage(t,0,0); it.c=o; return it; }
function buildItems(){ ITEMS={mug:feather(veil(paintMug())),cam:veil(paintCamera(),.3),frame:feather(paintPhotoFrame(),.6)}; }
let ITEM_K=1;   // set with the hero text so items and slogan keep one proportion
function itemLayout(fit,ref){
  const s=(fit||1)*ITEM_K*Math.min(W/1440,H/900)*1.2*.9*.9*(ref?1:.9), winBottom=fbox.y+FG.oy1*k;
  const camVis=(280-54)/300, mugVis=(224-44)/250, frVis=(236-10)/250;
  const baseCam=CAM.W*s*.8*CAM.H/CAM.W*camVis;                                  // reference height (frame = 2x this)
  const cam={w:CAM.W*s*.8*1.2}; cam.h=cam.w*CAM.H/CAM.W;
  const mug={}; mug.h=baseCam*.75/mugVis*1.2; mug.w=mug.h*320/250;
  const fr={}; fr.h=baseCam*2/frVis*.92*1.05*1.03; fr.w=fr.h*FRM.W/FRM.H;
  const base=winBottom+fr.h*frVis/2, gap=24*s;   // half of the frame overlaps the window
  fr.x=(ref?W*.968:W*.972)-fr.w; fr.y=base-fr.h+(250-236)/250*fr.h;
  // mug in front, a clear gap before the frame (handle reaches ~97% of its canvas)
  mug.x=fr.x+fr.w*12/230-gap-mug.w*.935+70*s; mug.y=base-mug.h+(250-224)/250*mug.h;
  // camera sits further back: its bottom lines up with 2/3 down the cup, its right side tucked behind the cup
  const mugTop=mug.y+44/250*mug.h, mugVisH=mug.h*mugVis;
  cam.y=mugTop+mugVisH*2/3-cam.h*280/300;
  cam.x=mug.x+mug.w*.42-cam.w*394/420;
  // keep the whole group within half the screen width
  const span=fr.x+fr.w-cam.x;
  if(!fit && span>W*.5) return itemLayout(W*.5/span);
  fr.y=cam.y+cam.h*280/300-fr.h*226/250;
  return {fr,mug,cam,base,s,winBottom};
}
function drawItems(alpha,dy,dt,drawLCD){
  if(!ITEMS||alpha<=0.01||mobile) return;
  const L=itemLayout(); ctx.save(); ctx.globalAlpha=alpha; ctx.translate(0,dy);
  // shape-matched soft shadows
  const drawShadow=(sh,box,unitW,n)=>{ const kk=box.w/unitW, lk=Math.max(0,Math.min(1,liftK[n]||0)); ctx.save(); ctx.globalAlpha*=.7*(1-.3*lk); const bx=box.x+sh.x0*kk, by=box.y+sh.y0*kk, bw=sh.w*kk, bh=sh.h*kk;
    if(lk>.02){ if(!sh.cb){ const c2=document.createElement('canvas'); c2.width=sh.c.width; c2.height=sh.c.height; const g2=c2.getContext('2d'); if('filter' in g2) g2.filter='blur(7px)'; g2.drawImage(sh.c,0,0); sh.cb=c2; } const a=ctx.globalAlpha; ctx.globalAlpha=a*(1-lk); ctx.drawImage(sh.c,bx,by,bw,bh); ctx.globalAlpha=a*lk; ctx.drawImage(sh.cb,bx,by,bw,bh); }
    else ctx.drawImage(sh.c,bx,by,bw,bh); ctx.restore(); };
  drawShadow(SHADOWS.fr,L.fr,230,'fr'); drawShadow(SHADOWS.cam,L.cam,420,'cam'); drawShadow(SHADOWS.mug,L.mug,320,'mug');
  // critically damped spring: reacts on the very first frame, but eases in and out instead of jumping
  { const w=26, H=Math.min(dt,1/20), N=Math.ceil(H/(1/240)), h=H/N; for(const n in liftK){ const tgt=itemHover===n?1:0;
      for(let q=0;q<N;q++){ liftV[n]+=((tgt-liftK[n])*w*w-2*w*liftV[n])*h; liftK[n]+=liftV[n]*h; } liftK[n]=Math.max(-.05,Math.min(1.08,liftK[n])); } }
  const lift=n=>-15*L.s*liftK[n];
  { const h=Math.min(dt,1/30); [['cam',L.cam],['mug',L.mug],['fr',L.fr]].forEach(([n,b])=>{ const on=itemHover===n, by=b.y+dy,
      tx=on?Math.max(-1,Math.min(1,(PTR.x-(b.x+b.w/2))/(b.w*.5))):0, ty=on?Math.max(-1,Math.min(1,(PTR.y-(by+b.h/2))/(b.h*.5))):0;
      TILT[n]+=(tx-TILT[n])*Math.min(1,h*11); TILTY[n]+=(ty-TILTY[n])*Math.min(1,h*11); }); }
  const withM=(n,b,fn)=>{ const M=itemM(n,b,lift(n)); ctx.save(); ctx.transform(M.a,M.b,M.c,M.d,M.e,M.f); fn(); ctx.restore(); };
  stepPortrait(dt);
  withM('fr',L.fr,()=>{ const fb={x:L.fr.x,y:L.fr.y+lift('fr'),w:L.fr.w,h:L.fr.h}; ctx.drawImage(ITEMS.frame.c,fb.x,fb.y,fb.w,fb.h);
    drawPortrait(fb.x,fb.y,L.fr.w/FRM.W); sheen(ITEMS.frame.c,fb,'fr',liftK.fr); drawTag(fb.x,fb.y,L.fr.w/FRM.W); });
  // camera + live screen (affine map of the view onto the slanted LCD)
  const cy=L.cam.y+lift('cam'), kc=L.cam.w/CAM.W, MC=itemM('cam',L.cam,lift('cam')), MCd=new DOMMatrix().translate(0,dy).multiply(MC).translate(0,-dy);
  ctx.save(); ctx.transform(MC.a,MC.b,MC.c,MC.d,MC.e,MC.f); ctx.drawImage(ITEMS.cam.c,L.cam.x,cy,L.cam.w,L.cam.h);
  const P=CAM.screen.map(([x,y])=>[L.cam.x+x*kc,cy+y*kc]);
  ctx.save(); ctx.beginPath(); P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.clip();
  const ux=[P[1][0]-P[0][0],P[1][1]-P[0][1]], vy=[P[3][0]-P[0][0],P[3][1]-P[0][1]];
  const aspect=Math.hypot(...ux)/Math.hypot(...vy), rw=Math.min(win.w,win.h*aspect), rh=rw/aspect;
  const rx=win.x+(win.w-rw)/2, ry=win.y+(win.h-rh)/2;
  { const M0=new DOMMatrix([ux[0]/rw,ux[1]/rw,vy[0]/rh,vy[1]/rh,P[0][0]-(ux[0]*rx/rw+vy[0]*ry/rh)+0,P[0][1]-(ux[1]*rx/rw+vy[1]*ry/rh)+dy]), M1=MCd.multiply(M0); drawLCD([M1.a,M1.b,M1.c,M1.d,M1.e,M1.f]); }
  ctx.setTransform(DPR,0,0,DPR,0,0); ctx.translate(0,dy); ctx.transform(MC.a,MC.b,MC.c,MC.d,MC.e,MC.f);
  ctx.fillStyle='rgba(255,255,255,.3)'; ctx.fill();
  if(flash>0){ ctx.fillStyle=`rgba(255,255,255,${flash})`; ctx.fill(); }
  const gl=ctx.createLinearGradient(P[0][0],P[0][1],P[2][0],P[2][1]); gl.addColorStop(0,'rgba(255,255,255,.2)'); gl.addColorStop(.45,'rgba(255,255,255,0)'); ctx.fillStyle=gl; ctx.fillRect(P[0][0]-5,P[0][1]-10,P[2][0]-P[0][0]+10,P[2][1]-P[0][1]+20);
  ctx.restore();
  sheen(ITEMS.cam.c,{x:L.cam.x,y:cy,w:L.cam.w,h:L.cam.h},'cam',liftK.cam); ctx.restore();
  // mug
  sip.k+=(sip.level-sip.k)*Math.min(1,dt*5); sip.bump=Math.max(0,sip.bump-dt*3);
  const my=L.mug.y+lift('mug')-Math.sin(sip.bump*Math.PI)*6*L.s, k3=L.mug.w/320;
  withM('mug',L.mug,()=>{ ctx.drawImage(ITEMS.mug.c,L.mug.x,my,L.mug.w,L.mug.h); drawCoffee(L.mug.x,my,k3); sheen(ITEMS.mug.c,{x:L.mug.x,y:my,w:L.mug.w,h:L.mug.h},'mug',liftK.mug); });
  // steam: soft little clouds that rise, spread and fade
  const strong=(itemHover==='mug'?2:1)*(1-.7*sip.k/sip.max); steamT+=dt*strong;
  while(steamT>.09){ steamT-=.09; steam.push({x:(70+Math.random()*120)*k3, y:60*k3, r:(6+Math.random()*6)*k3, life:0, max:2.6+Math.random()*1.4, ph:Math.random()*6, sp:(26+Math.random()*16)*k3}); }
  steam.forEach(p=>{ p.life+=dt; p.y-=p.sp*dt; p.r+=7*k3*dt; });
  steam=steam.filter(p=>p.life<p.max);
  ctx.save();
  steam.forEach(p=>{ const t=p.life/p.max, a=Math.sin(Math.PI*Math.min(1,t*1.15))*.55*(1-t*.4);
    const x=L.mug.x+p.x+Math.sin(T*1.1+p.ph+t*3)*14*k3*t+18*k3*t, y=my+p.y;
    const g=ctx.createRadialGradient(x,y,0,x,y,p.r*1.6); g.addColorStop(0,`rgba(255,255,255,${a*alpha})`); g.addColorStop(.6,`rgba(236,233,226,${a*.6*alpha})`); g.addColorStop(1,'rgba(236,233,226,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(x,y,p.r*1.6,p.r*1.15,0,0,7); ctx.fill(); });
  ctx.restore();
  ctx.restore();
}
function hitItem(x,y){
  if(!ITEMS||mobile||pS>.3) return null; const L=itemLayout();
  const box=(r,x0,y0,x1,y1,uw,uh)=>{ const kx=r.w/uw, ky=r.h/uh; return x>r.x+x0*kx&&x<r.x+x1*kx&&y>r.y+y0*ky&&y<r.y+y1*ky; };
  if(box(L.mug,14,40,312,226,320,250)) return 'mug';
  if(box(L.fr,10,8,200,240,230,250)) return 'fr';
  if(box(L.cam,96,24,400,284,420,300)) return 'cam';
  return null;
}
// hover label that follows the item
const TIP=document.createElement('div'); TIP.className='tip'; document.body.appendChild(TIP);
const MAP_TIP='Mark your spot'; const TIPS={cam:'Snap a photo',mug:'Take a sip',fr:'About me'}; const tipText=n=>n==='mug'&&sip.level>=sip.max?'Refill?':TIPS[n];
let tipFor=null;
function placeTip(){
  if(!ITEMS||mobile){ TIP.classList.remove('on'); return; }
  if(mapHover&&MAPGEO&&!mapOpen){ if(tipFor!=='map'){ TIP.textContent=MAP_TIP; tipFor='map'; } TIP.classList.toggle('on',lastE<.05); const top=MAPGEO.V[0][Math.floor(MAPGEO.NX/2)]; TIP.style.transform=`translate(${top[0]*view.s+view.tx}px,${(top[1]-12)*view.s+view.ty}px) translate(-50%,-100%)`; return; }
  if(itemHover!==tipFor){ if(itemHover){ TIP.textContent=tipText(itemHover); } tipFor=itemHover; }
  TIP.classList.toggle('on',!!itemHover&&lastE<.05);
  if(!tipFor) return;
  const L=itemLayout(), r=L[tipFor], top={cam:30,mug:40,fr:8}[tipFor]/{cam:300,mug:250,fr:250}[tipFor]*r.h;
  const cx={cam:.6,mug:.42,fr:.38}[tipFor]*r.w;
  TIP.style.transform=`translate(${r.x+cx}px,${r.y+top-12+(-6*L.s*liftK[tipFor])}px) translate(-50%,-100%)`;
}

const GEO_C=[["Zimbabwe","Africa",[[626,-448,621,-446,609,-447,593,-443,587,-444,582,-441,580,-436,561,-431,553,-421,554,-411,546,-410,544,-403,534,-398,523,-391,515,-373,504,-358,505,-356,513,-356,517,-359,527,-359,536,-361,540,-359,559,-338,575,-331,577,-321,590,-314,608,-313,609,-320,625,-320,634,-324,639,-329,645,-329,659,-334,658,-338,659,-345,660,-366,658,-374,654,-377,657,-381,656,-388,660,-397,653,-410,650,-414,647,-427,629,-446,626,-448]]],["Zambia","Africa",[[608,-313,590,-314,577,-321,575,-331,559,-338,540,-359,536,-361,527,-359,517,-359,513,-356,505,-356,499,-351,485,-350,468,-353,446,-334,443,-332,440,-319,440,-260,479,-260,478,-256,480,-248,479,-233,481,-228,479,-217,486,-221,487,-227,506,-225,507,-232,521,-238,532,-239,539,-238,541,-232,544,-232,551,-244,567,-250,580,-267,591,-265,596,-268,596,-243,591,-244,589,-249,581,-247,570,-236,567,-230,571,-216,573,-213,573,-197,568,-184,578,-174,579,-169,615,-164,622,-172,627,-172,639,-181,649,-183,658,-188,660,-192,664,-193,666,-201,671,-205,673,-212,665,-218,668,-223,665,-231,665,-242,668,-250,660,-253,659,-264,653,-272,660,-280,664,-280,613,-296,605,-300,608,-313]]],["Yemen","Asia",[[1062,333,1052,329,1047,326,1043,319,1044,313,1032,307,1011,301,1003,297,987,293,981,289,973,281,960,281,948,273,930,268,913,267,901,256,892,256,887,253,879,252,870,257,865,265,866,273,862,280,860,291,857,303,853,305,856,307,854,313,857,321,856,327,863,334,862,339,864,347,868,350,878,346,883,348,903,349,908,346,926,345,934,345,940,339,949,342,952,349,963,363,984,372,1040,380,1055,346,1062,333],[1075,253,1084,253,1090,251,1083,247,1072,247,1066,251,1069,253,1075,253]]],["Vietnam","Asia",[[2159,430,2148,426,2143,419,2134,420,2135,415,2131,411,2130,406,2120,399,2116,392,2116,386,2112,379,2118,370,2130,359,2130,354,2135,347,2142,341,2144,338,2161,327,2173,310,2176,308,2182,294,2186,277,2185,266,2188,259,2189,252,2184,253,2184,235,2180,227,2176,226,2165,219,2145,208,2140,213,2138,208,2129,206,2136,202,2132,197,2123,204,2130,196,2131,193,2128,191,2117,200,2122,193,2123,188,2110,182,2102,173,2095,172,2097,192,2102,198,2101,201,2093,203,2089,208,2097,211,2101,215,2100,218,2115,220,2123,216,2123,220,2117,226,2117,233,2120,235,2128,234,2128,239,2139,242,2143,246,2148,245,2151,251,2149,261,2152,269,2147,283,2150,294,2150,300,2153,305,2147,311,2144,317,2148,321,2135,329,2131,333,2130,339,2114,355,2109,363,2102,369,2103,373,2094,376,2078,387,2081,393,2091,392,2099,400,2092,407,2087,409,2092,413,2081,419,2073,414,2062,418,2057,425,2059,434,2054,433,2052,438,2043,448,2049,455,2060,449,2066,455,2069,452,2072,456,2078,451,2081,455,2087,454,2096,458,2097,463,2105,467,2117,458,2131,458,2136,456,2131,448,2133,440,2140,438,2147,432,2156,433,2159,430]]],["Venezuela","North America",[[-1200,171,-1197,166,-1201,161,-1210,156,-1214,150,-1213,144,-1206,143,-1208,139,-1214,135,-1223,134,-1223,124,-1228,118,-1215,104,-1212,100,-1220,91,-1226,90,-1231,86,-1243,82,-1248,83,-1254,80,-1255,73,-1259,72,-1266,78,-1280,79,-1285,83,-1296,85,-1284,72,-1284,64,-1281,56,-1281,50,-1268,48,-1268,44,-1281,38,-1282,32,-1295,25,-1302,22,-1311,14,-1314,20,-1326,15,-1338,24,-1344,48,-1357,58,-1346,68,-1353,77,-1357,90,-1357,105,-1349,121,-1351,125,-1369,123,-1382,124,-1389,122,-1402,139,-1413,142,-1420,140,-1438,140,-1444,147,-1449,150,-1448,168,-1453,173,-1456,182,-1461,185,-1467,185,-1460,196,-1457,210,-1449,222,-1445,224,-1439,233,-1426,237,-1437,233,-1439,228,-1432,215,-1433,209,-1442,196,-1435,187,-1434,181,-1426,183,-1422,187,-1421,194,-1428,205,-1431,216,-1429,219,-1405,227,-1401,231,-1398,229,-1396,233,-1404,232,-1406,238,-1400,244,-1397,240,-1393,230,-1385,230,-1377,229,-1368,223,-1366,216,-1363,210,-1357,209,-1340,212,-1325,213,-1317,205,-1303,201,-1297,202,-1284,209,-1277,211,-1286,213,-1270,213,-1254,215,-1238,215,-1248,211,-1258,211,-1254,207,-1255,201,-1250,204,-1246,196,-1242,200,-1235,196,-1232,198,-1226,193,-1220,191,-1216,187,-1221,182,-1225,172,-1232,172,-1226,168,-1216,172,-1207,173,-1200,171]]],["Vanuatu","Oceania",[[3335,-297,3336,-303,3342,-299,3344,-310,3337,-313,3333,-308,3331,-297,3332,-293,3335,-297]]],["Uzbekistan","Asia",[[1419,845,1425,843,1417,840,1404,831,1409,828,1413,829,1416,825,1428,823,1433,831,1438,824,1443,823,1453,817,1462,816,1447,808,1443,809,1434,803,1428,806,1419,805,1413,804,1408,809,1415,815,1409,820,1406,818,1394,813,1388,816,1384,811,1385,804,1379,803,1377,798,1373,797,1369,791,1354,792,1349,789,1347,785,1354,780,1362,779,1361,773,1363,768,1367,765,1366,761,1356,750,1355,743,1346,744,1341,747,1330,747,1331,756,1333,759,1317,765,1312,765,1293,775,1286,780,1283,779,1270,788,1253,797,1249,801,1248,807,1242,814,1238,822,1230,826,1227,824,1209,824,1202,828,1204,837,1199,839,1197,846,1189,846,1182,850,1178,851,1172,856,1163,853,1170,846,1161,850,1156,844,1148,843,1139,837,1140,825,1120,826,1120,900,1169,911,1173,910,1220,888,1223,883,1240,870,1264,873,1289,871,1298,874,1310,866,1316,858,1322,860,1320,840,1330,840,1333,825,1336,823,1359,824,1362,821,1361,816,1366,813,1372,813,1372,818,1381,827,1393,833,1402,836,1408,842,1412,841,1419,845]]],["Uruguay","South America",[[-1067,-675,-1076,-688,-1083,-693,-1098,-699,-1113,-695,-1122,-698,-1137,-694,-1143,-689,-1157,-690,-1168,-678,-1167,-664,-1162,-658,-1164,-649,-1164,-638,-1160,-632,-1161,-630,-1156,-617,-1157,-612,-1152,-604,-1144,-606,-1137,-602,-1124,-613,-1120,-617,-1120,-622,-1111,-618,-1105,-624,-1092,-630,-1084,-637,-1075,-641,-1072,-648,-1062,-655,-1071,-663,-1071,-672,-1067,-675]]],["Puerto Rico","North America",[[-1323,369,-1313,368,-1312,365,-1319,360,-1344,360,-1345,367,-1343,370,-1323,369]]],["United States of America","North America",[[-3429,1273,-3417,1272,-3409,1274,-3400,1270,-3389,1267,-3374,1266,-3377,1263,-3387,1263,-3394,1259,-3396,1262,-3417,1269,-3428,1267,-3436,1270,-3435,1274,-3429,1273],[-3323,1208,-3315,1206,-3312,1198,-3322,1195,-3343,1200,-3349,1204,-3337,1204,-3329,1208,-3323,1208],[-3058,1156,-3049,1157,-3044,1152,-3048,1149,-3058,1150,-3054,1147,-3065,1145,-3072,1142,-3075,1137,-3081,1136,-3076,1140,-3085,1143,-3085,1138,-3090,1141,-3094,1147,-3091,1151,-3081,1153,-3076,1147,-3078,1156,-3071,1155,-3064,1156,-3063,1159,-3058,1156],[-2600,1118,-2603,1114,-2601,1106,-2604,1101,-2612,1095,-2617,1096,-2621,1103,-2617,1107,-2618,1115,-2623,1120,-2621,1122,-2636,1118,-2640,1111,-2644,1114,-2637,1123,-2650,1135,-2658,1141,-2669,1143,-2671,1154,-2662,1151,-2675,1157,-2684,1165,-2693,1168,-2703,1177,-2707,1188,-2710,1184,-2701,1166,-2706,1165,-2711,1168,-2717,1168,-2717,1172,-2723,1181,-2725,1175,-2731,1179,-2740,1181,-2738,1178,-2724,1172,-2721,1168,-2732,1165,-2751,1172,-2761,1179,-2767,1182,-2796,1191,-2790,1194,-2792,1198,-2784,1197,-2790,1200,-2804,1195,-2817,1195,-2828,1198,-2827,1202,-2833,1199,-2859,1202,-2883,1200,-2887,1204,-2898,1207,-2896,1212,-2908,1208,-2918,1210,-2913,1213,-2930,1214,-2933,1218,-2932,1223,-2948,1218,-2960,1219,-2955,1224,-2971,1216,-2965,1214,-2969,1211,-2961,1211,-2964,1203,-2969,1200,-2977,1199,-2988,1202,-2992,1195,-3004,1191,-3012,1191,-3019,1185,-3024,1186,-3035,1184,-3037,1188,-3025,1192,-3021,1195,-3028,1193,-3037,1196,-3029,1204,-3026,1209,-3027,1214,-3009,1220,-3002,1219,-2992,1220,-3001,1223,-2999,1226,-3012,1226,-3032,1220,-3035,1215,-3045,1211,-3045,1208,-3053,1205,-3061,1206,-3053,1202,-3055,1198,-3064,1197,-3082,1187,-3084,1183,-3068,1179,-3067,1177,-3080,1170,-3085,1163,-3100,1160,-3130,1147,-3133,1140,-3152,1133,-3168,1129,-3171,1127,-3166,1124,-3172,1124,-3176,1120,-3190,1116,-3201,1115,-3210,1111,-3222,1108,-3230,1108,-3229,1113,-3242,1103,-3247,1101,-3251,1105,-3252,1101,-3257,1099,-3262,1101,-3267,1098,-3266,1102,-3258,1104,-3243,1114,-3224,1120,-3220,1118,-3205,1117,-3211,1120,-3206,1126,-3196,1131,-3186,1134,-3178,1138,-3173,1137,-3173,1141,-3166,1146,-3155,1151,-3150,1168,-3141,1175,-3136,1183,-3143,1178,-3160,1173,-3166,1173,-3170,1177,-3168,1182,-3175,1178,-3176,1169,-3182,1169,-3193,1178,-3198,1176,-3207,1181,-3224,1176,-3227,1173,-3243,1173,-3234,1176,-3241,1186,-3237,1192,-3245,1204,-3248,1206,-3243,1214,-3254,1205,-3251,1200,-3264,1197,-3278,1196,-3293,1206,-3307,1211,-3296,1218,-3285,1214,-3280,1215,-3275,1212,-3268,1215,-3280,1217,-3304,1219,-3298,1222,-3308,1224,-3311,1222,-3314,1226,-3322,1230,-3323,1233,-3316,1234,-3320,1237,-3312,1237,-3314,1242,-3304,1249,-3296,1250,-3297,1256,-3290,1263,-3282,1265,-3267,1261,-3261,1262,-3252,1265,-3246,1271,-3239,1269,-3225,1270,-3216,1276,-3220,1285,-3228,1291,-3219,1292,-3218,1296,-3224,1298,-3229,1296,-3235,1296,-3256,1287,-3257,1290,-3263,1288,-3274,1292,-3286,1292,-3298,1289,-3323,1292,-3330,1295,-3328,1299,-3339,1303,-3331,1303,-3324,1306,-3348,1308,-3362,1313,-3342,1318,-3335,1321,-3324,1323,-3314,1322,-3317,1325,-3309,1328,-3301,1329,-3289,1332,-3275,1332,-3281,1324,-3274,1322,-3258,1322,-3236,1321,-3229,1326,-3221,1324,-3222,1327,-3237,1327,-3244,1334,-3252,1338,-3247,1339,-3240,1336,-3238,1331,-3232,1329,-3221,1329,-3213,1327,-3205,1328,-3205,1331,-3217,1333,-3228,1331,-3237,1334,-3232,1340,-3239,1341,-3260,1341,-3274,1344,-3282,1352,-3308,1361,-3325,1366,-3336,1367,-3328,1369,-3324,1378,-3310,1377,-3286,1379,-3277,1381,-3263,1388,-3259,1395,-3238,1407,-3241,1404,-3220,1406,-3202,1412,-3202,1407,-3197,1406,-3195,1411,-3202,1413,-3186,1418,-3180,1416,-3160,1417,-3144,1422,-3129,1428,-3129,1426,-3112,1422,-3123,1419,-3117,1417,-3103,1422,-3093,1420,-3096,1418,-3084,1416,-3065,1419,-3045,1416,-3049,1413,-3043,1411,-3035,1411,-3039,1409,-3024,1408,-3013,1410,-3008,1409,-2997,1410,-2985,1410,-2965,1407,-2954,1404,-2916,1403,-2904,1400,-2864,1402,-2854,1401,-2846,1397,-2834,1395,-2828,1393,-2820,1393,-2820,1206,-2811,1204,-2809,1206,-2799,1204,-2794,1207,-2782,1207,-2784,1202,-2774,1198,-2773,1196,-2752,1185,-2749,1178,-2736,1183,-2732,1183,-2726,1192,-2709,1196,-2701,1192,-2699,1186,-2689,1182,-2686,1178,-2676,1174,-2645,1144,-2647,1142,-2641,1141,-2642,1137,-2637,1136,-2636,1132,-2632,1132,-2615,1127,-2608,1122,-2602,1122,-2600,1118],[-3270,1100,-3267,1095,-3272,1093,-3281,1092,-3292,1088,-3296,1088,-3298,1092,-3291,1098,-3277,1101,-3270,1100],[-2642,1122,-2643,1119,-2653,1122,-2648,1130,-2641,1125,-2642,1122],[-2620,1110,-2624,1104,-2629,1108,-2635,1103,-2637,1108,-2633,1112,-2633,1117,-2625,1119,-2619,1113,-2620,1110],[-2667,1140,-2659,1138,-2664,1129,-2672,1129,-2674,1136,-2680,1140,-2667,1140],[-2699,1147,-2693,1135,-2693,1125,-2700,1130,-2697,1133,-2707,1136,-2704,1141,-2710,1145,-2716,1140,-2716,1146,-2707,1151,-2699,1147],[-2694,1163,-2685,1163,-2678,1156,-2679,1153,-2685,1161,-2685,1158,-2679,1152,-2679,1147,-2690,1141,-2692,1144,-2690,1150,-2693,1153,-2696,1162,-2694,1163],[-2715,1165,-2712,1160,-2707,1162,-2700,1161,-2699,1150,-2710,1153,-2714,1148,-2718,1149,-2722,1153,-2731,1159,-2726,1164,-2715,1165],[-2671,1127,-2664,1126,-2662,1122,-2655,1120,-2643,1110,-2650,1112,-2640,1104,-2640,1096,-2643,1094,-2656,1101,-2662,1107,-2661,1112,-2666,1112,-2674,1116,-2665,1118,-2667,1121,-2674,1119,-2671,1127],[-2680,1137,-2677,1132,-2679,1123,-2684,1122,-2684,1128,-2687,1137,-2680,1137],[-3048,1167,-3039,1166,-3042,1163,-3051,1163,-3056,1160,-3068,1162,-3057,1168,-3048,1167],[-3359,1067,-3370,1061,-3381,1057,-3373,1065,-3367,1066,-3366,1070,-3356,1070,-3359,1067],[-3332,1078,-3325,1079,-3331,1074,-3326,1074,-3335,1070,-3350,1066,-3356,1066,-3343,1071,-3340,1079,-3332,1078],[-3112,380,-3118,381,-3118,388,-3121,395,-3116,400,-3117,406,-3104,400,-3096,390,-3106,385,-3112,380],[-1494,900,-1430,900,-1427,906,-1418,905,-1414,911,-1406,918,-1405,925,-1400,934,-1385,949,-1377,944,-1365,947,-1356,942,-1356,914,-1349,912,-1349,906,-1342,903,-1344,893,-1357,892,-1361,888,-1369,890,-1371,885,-1379,889,-1381,882,-1396,875,-1399,877,-1410,867,-1417,857,-1412,852,-1421,847,-1415,845,-1410,836,-1406,835,-1400,837,-1399,834,-1413,831,-1414,834,-1423,830,-1428,836,-1430,828,-1445,826,-1458,826,-1472,820,-1485,812,-1485,809,-1479,807,-1484,795,-1496,780,-1510,790,-1508,782,-1501,770,-1512,753,-1520,745,-1518,752,-1513,759,-1517,759,-1518,767,-1524,767,-1525,772,-1520,772,-1526,775,-1523,777,-1525,784,-1517,790,-1528,785,-1530,771,-1529,763,-1541,767,-1538,764,-1531,762,-1525,758,-1527,754,-1525,747,-1532,746,-1527,743,-1528,738,-1520,738,-1520,729,-1518,724,-1535,719,-1521,719,-1515,718,-1516,713,-1523,707,-1531,710,-1539,709,-1530,705,-1536,700,-1527,699,-1535,694,-1543,694,-1555,686,-1559,679,-1568,678,-1577,674,-1585,664,-1600,652,-1609,648,-1618,639,-1622,638,-1626,625,-1629,624,-1630,618,-1625,596,-1618,581,-1610,570,-1617,575,-1615,568,-1605,544,-1602,542,-1601,531,-1603,518,-1607,507,-1615,503,-1622,503,-1622,506,-1627,517,-1634,520,-1637,529,-1641,531,-1641,538,-1646,537,-1653,550,-1648,557,-1652,559,-1653,554,-1657,557,-1653,570,-1653,578,-1666,589,-1674,599,-1681,602,-1688,598,-1706,594,-1707,598,-1715,603,-1729,608,-1744,607,-1740,609,-1743,611,-1746,607,-1756,606,-1760,614,-1763,607,-1778,608,-1786,607,-1792,603,-1805,608,-1808,603,-1804,601,-1795,603,-1796,600,-1792,598,-1788,601,-1787,596,-1794,592,-1790,588,-1780,584,-1783,580,-1787,581,-1798,589,-1801,589,-1804,582,-1808,586,-1815,583,-1823,586,-1838,597,-1845,591,-1853,592,-1863,596,-1879,596,-1882,593,-1896,591,-1895,595,-1900,594,-1898,587,-1905,579,-1917,573,-1933,574,-1928,569,-1941,562,-1943,558,-1949,557,-1946,553,-1950,546,-1951,539,-1949,530,-1943,519,-1947,517,-1956,521,-1966,522,-1982,529,-1989,541,-1990,551,-1995,555,-2006,567,-2013,581,-2031,596,-2045,597,-2055,593,-2058,584,-2065,580,-2082,588,-2090,594,-2094,603,-2100,613,-2110,620,-2129,635,-2164,636,-2164,627,-2221,627,-2297,650,-2294,654,-2343,651,-2349,666,-2362,674,-2368,675,-2370,680,-2383,682,-2392,688,-2410,689,-2413,692,-2413,702,-2417,707,-2438,727,-2436,735,-2438,739,-2443,740,-2448,744,-2450,755,-2441,750,-2448,759,-2444,761,-2434,761,-2441,762,-2450,762,-2450,757,-2459,761,-2462,769,-2474,778,-2478,797,-2487,805,-2487,810,-2483,819,-2481,828,-2487,842,-2488,852,-2491,856,-2483,874,-2481,896,-2479,912,-2478,924,-2470,924,-2481,926,-2481,932,-2478,933,-2482,937,-2477,939,-2482,941,-2488,953,-2492,958,-2494,968,-2480,963,-2461,962,-2456,963,-2453,958,-2452,946,-2457,947,-2461,943,-2453,943,-2447,947,-2448,956,-2445,960,-2453,969,-2450,970,-2451,975,-2456,980,-1903,980,-1903,987,-1897,986,-1896,980,-1892,975,-1881,973,-1874,971,-1860,972,-1850,969,-1848,966,-1843,967,-1830,961,-1817,964,-1815,962,-1802,962,-1800,960,-1785,960,-1768,966,-1729,951,-1698,938,-1691,929,-1684,931,-1680,922,-1672,922,-1669,920,-1672,916,-1651,907,-1643,871,-1648,861,-1651,852,-1661,846,-1663,840,-1654,834,-1649,834,-1626,844,-1605,847,-1581,856,-1578,858,-1583,869,-1574,872,-1536,873,-1529,881,-1504,898,-1494,900],[-1450,820,-1438,821,-1464,813,-1478,811,-1481,813,-1471,818,-1450,820]]],["S. Geo. and the Is.","South America",[[-742,-1081,-734,-1082,-727,-1085,-716,-1095,-722,-1097,-730,-1090,-750,-1083,-748,-1080,-742,-1081]]],["Falkland Is.","South America",[[-1177,-1025,-1168,-1027,-1169,-1030,-1160,-1028,-1157,-1034,-1174,-1039,-1173,-1042,-1184,-1040,-1181,-1043,-1188,-1046,-1193,-1043,-1191,-1038,-1181,-1034,-1182,-1030,-1177,-1025],[-1206,-1029,-1188,-1027,-1185,-1029,-1198,-1039,-1205,-1040,-1207,-1043,-1214,-1044,-1219,-1041,-1205,-1035,-1212,-1034,-1205,-1033,-1211,-1027,-1206,-1029]]],["United Kingdom","Europe",[[-53,1032,-66,1028,-71,1028,-82,1033,-92,1035,-98,1033,-105,1038,-102,1040,-88,1044,-80,1051,-82,1058,-94,1056,-82,1064,-63,1068,-59,1075,-61,1078,-57,1084,-63,1083,-71,1089,-69,1099,-79,1096,-90,1095,-96,1097,-98,1094,-103,1097,-94,1110,-98,1114,-97,1121,-105,1118,-104,1122,-108,1120,-107,1117,-111,1108,-115,1108,-112,1121,-104,1135,-113,1131,-123,1134,-111,1145,-116,1148,-112,1151,-115,1153,-112,1158,-103,1158,-108,1161,-107,1165,-100,1165,-101,1170,-94,1170,-61,1173,-64,1166,-80,1159,-77,1156,-83,1152,-68,1154,-62,1153,-42,1154,-36,1150,-40,1145,-45,1137,-52,1131,-64,1128,-53,1126,-67,1121,-61,1119,-52,1121,-43,1118,-33,1111,-26,1095,-13,1090,-2,1082,-4,1080,2,1072,-6,1074,3,1069,7,1063,1,1058,6,1056,11,1059,21,1059,33,1055,35,1049,31,1042,26,1037,15,1035,18,1031,12,1030,14,1028,28,1027,28,1024,4,1015,-4,1016,-16,1015,-28,1018,-30,1015,-41,1014,-41,1012,-51,1012,-60,1014,-68,1013,-72,1006,-76,1005,-83,1008,-95,1006,-105,1000,-111,1004,-107,1005,-92,1016,-90,1020,-84,1024,-63,1024,-49,1035,-53,1032],[-26,1211,-21,1209,-24,1200,-33,1206,-27,1207,-31,1210,-26,1211],[-124,1167,-131,1162,-128,1160,-139,1155,-137,1158,-141,1160,-140,1165,-125,1170,-124,1167],[-123,1150,-123,1146,-113,1145,-119,1141,-121,1144,-126,1144,-135,1149,-125,1153,-123,1150],[-124,1082,-133,1081,-141,1088,-147,1082,-157,1084,-162,1088,-155,1092,-144,1102,-129,1105,-123,1104,-114,1096,-118,1094,-112,1093,-112,1085,-120,1081,-124,1082]]],["United Arab Emirates","Asia",[[1126,513,1128,500,1121,495,1120,499,1116,497,1115,485,1120,481,1109,479,1110,474,1104,461,1104,454,1102,452,1051,459,1031,483,1031,486,1035,485,1038,480,1045,480,1053,483,1078,482,1088,486,1095,496,1102,501,1110,510,1119,516,1122,521,1123,514,1126,513]]],["Ukraine","Europe",[[764,942,751,941,747,938,726,933,717,932,706,926,705,929,697,924,700,915,694,920,673,924,672,922,664,924,650,922,636,926,640,929,631,931,647,930,652,932,643,932,631,933,616,931,610,922,604,917,592,914,594,905,584,908,575,905,564,909,570,910,570,913,579,921,579,928,583,931,597,927,603,928,599,931,598,937,591,939,591,945,583,949,584,955,582,960,575,962,569,962,551,970,545,967,537,968,532,965,526,964,523,960,509,958,498,954,492,959,484,958,468,960,463,962,458,959,455,962,443,968,451,981,456,980,453,991,461,998,474,1008,479,1008,482,1017,473,1026,472,1030,479,1032,487,1037,505,1039,519,1038,543,1035,545,1032,572,1031,575,1029,583,1032,587,1028,603,1030,611,1025,611,1032,620,1041,635,1042,646,1042,650,1046,658,1045,663,1047,675,1047,688,1036,682,1034,685,1025,701,1024,706,1021,708,1011,713,1007,718,1009,732,1004,748,1008,754,1002,761,998,765,1001,778,996,783,997,796,991,801,992,802,985,794,980,800,977,793,972,797,971,799,965,795,957,778,957,766,951,764,942]]],["Uganda","Africa",[[678,-20,617,-20,610,-21,607,-21,602,-27,592,-28,591,-20,594,2,599,10,599,16,604,19,619,34,625,41,624,45,615,49,617,57,615,61,617,70,623,76,630,74,636,76,643,71,647,74,660,78,670,75,680,84,683,76,689,72,689,63,695,56,698,50,699,33,696,25,690,21,683,12,679,3,678,-20]]],["Turkmenistan","Asia",[[1120,826,1140,825,1139,837,1148,843,1156,844,1161,850,1170,846,1163,853,1172,856,1178,851,1182,850,1189,846,1197,846,1199,839,1204,837,1202,828,1209,824,1227,824,1230,826,1238,822,1242,814,1248,807,1249,801,1253,797,1270,788,1283,779,1286,780,1293,775,1312,765,1317,765,1333,759,1331,756,1330,747,1322,748,1315,751,1311,745,1302,745,1296,743,1290,727,1277,720,1262,716,1261,709,1254,705,1246,703,1239,709,1231,709,1225,712,1223,731,1222,733,1207,733,1199,741,1191,744,1186,750,1176,754,1169,753,1162,756,1147,760,1144,764,1129,765,1125,761,1112,762,1102,758,1095,750,1084,747,1078,747,1076,759,1078,777,1074,784,1067,787,1063,785,1065,792,1072,791,1070,798,1060,800,1058,798,1055,808,1059,821,1063,816,1072,816,1075,813,1088,814,1086,817,1094,818,1092,824,1082,830,1077,842,1063,842,1059,840,1057,824,1050,836,1057,841,1065,844,1082,847,1098,838,1105,829,1111,825,1120,826]]],["Turkey","Europe",[[830,830,849,829,856,831,869,822,874,814,871,810,874,803,880,800,886,801,895,794,896,793,892,795,888,788,880,788,885,777,886,767,889,767,884,758,891,755,891,749,895,743,892,744,886,740,883,746,870,745,855,747,847,742,845,746,830,742,814,742,800,737,787,734,775,734,764,738,749,733,741,733,733,736,731,729,733,725,728,723,723,717,718,718,716,726,724,733,721,738,708,731,696,736,692,736,680,727,674,724,656,721,648,724,640,731,627,736,613,737,608,725,605,726,594,723,583,728,581,734,566,736,553,734,565,741,547,740,551,743,544,748,542,754,545,760,534,764,526,766,530,773,532,768,542,768,535,774,540,778,534,786,537,791,522,789,524,800,535,808,546,809,550,806,557,808,581,808,576,811,579,813,597,815,587,816,581,820,586,825,598,823,607,824,616,822,625,822,629,826,646,835,668,840,695,839,700,841,706,835,711,833,721,834,724,829,730,825,736,827,741,824,755,822,768,819,789,822,796,820,805,819,819,824,830,830],[560,839,560,837,567,829,581,825,576,819,563,822,550,819,545,814,535,810,524,801,525,806,536,813,522,812,521,815,527,819,527,825,532,828,532,832,526,834,532,839,546,842,551,838,560,839]]],["Tunisia","Africa",[[230,664,230,648,217,642,202,629,205,621,204,616,198,608,190,605,181,641,167,651,162,662,155,665,150,677,150,682,165,695,168,704,165,717,167,727,164,730,172,739,183,744,194,747,204,744,204,741,208,735,211,738,221,741,223,737,216,730,210,726,212,718,220,713,222,705,211,691,201,684,203,677,209,673,214,674,214,670,222,671,224,665,230,664]]],["Trinidad and Tobago","North America",[[-1220,203,-1238,201,-1230,205,-1230,213,-1233,214,-1218,217,-1221,213,-1220,203]]],["Togo","Africa",[[18,220,15,208,27,200,28,187,32,181,33,140,32,134,36,126,32,124,24,122,15,129,10,137,13,147,10,151,12,155,12,163,14,166,7,175,10,177,11,188,5,189,6,194,8,206,-1,213,-1,222,10,220,18,220]]],["Timor-Leste","Oceania",[[2501,-190,2500,-184,2503,-182,2498,-179,2504,-173,2516,-170,2532,-169,2539,-166,2546,-168,2538,-174,2528,-179,2508,-186,2501,-190]]],["Thailand","Asia",[[2002,406,2007,407,2011,402,2008,395,2013,390,2019,392,2024,391,2026,380,2021,368,2022,361,2018,352,2022,350,2043,364,2054,358,2061,361,2066,368,2070,368,2081,364,2089,354,2096,346,2095,333,2101,323,2108,320,2112,314,2110,307,2111,299,2110,291,2104,287,2101,285,2096,289,2076,287,2072,288,2064,287,2058,283,2051,272,2046,271,2050,253,2055,249,2055,242,2059,234,2052,244,2051,242,2041,251,2034,254,2029,252,2017,254,2019,269,2013,270,2005,270,2000,267,2002,261,1999,254,2000,243,1993,229,1990,218,1983,206,1983,195,1988,184,1994,186,1998,182,1999,173,2006,165,2009,149,2006,154,2003,155,2008,144,2012,144,2020,137,2030,137,2036,129,2042,125,2037,116,2031,118,2022,113,2020,115,2021,125,2016,129,2004,133,2002,129,1994,138,1992,147,1987,147,1981,158,1972,167,1966,165,1965,171,1967,186,1974,204,1975,213,1984,222,1992,236,1988,251,1984,255,1982,262,1983,274,1979,281,1971,287,1965,296,1964,304,1971,308,1972,321,1976,324,1970,335,1969,340,1956,354,1953,366,1950,370,1955,372,1954,379,1956,389,1960,395,1965,394,1978,395,1980,401,1990,404,1989,407,1998,408,2002,406]]],["Tanzania","Africa",[[658,-188,649,-183,639,-181,627,-172,622,-172,615,-164,606,-144,602,-138,594,-132,590,-121,592,-114,587,-100,588,-89,594,-89,603,-82,609,-72,616,-66,616,-60,609,-57,611,-48,617,-47,616,-31,610,-21,617,-20,678,-20,680,-20,753,-61,752,-69,756,-73,784,-94,780,-110,776,-118,777,-127,786,-136,789,-138,790,-142,786,-150,786,-156,789,-160,786,-169,789,-179,793,-184,792,-188,796,-198,809,-209,800,-216,786,-222,776,-225,770,-228,764,-226,758,-226,757,-230,747,-234,737,-231,730,-234,724,-233,716,-229,713,-232,699,-232,692,-221,693,-214,690,-199,680,-190,679,-193,668,-192,658,-188]]],["Tajikistan","Asia",[[1355,743,1356,750,1366,761,1367,765,1363,768,1361,773,1362,779,1354,780,1347,785,1349,789,1354,792,1369,791,1373,797,1377,798,1379,803,1385,804,1384,811,1388,816,1394,813,1406,818,1409,820,1415,815,1408,809,1413,804,1419,805,1409,801,1399,804,1386,799,1386,790,1392,791,1412,791,1415,788,1429,792,1436,786,1441,787,1445,784,1453,788,1465,787,1473,789,1472,785,1476,780,1474,777,1476,772,1481,771,1486,773,1495,770,1499,755,1498,752,1502,748,1498,745,1493,748,1485,748,1475,745,1474,748,1470,749,1458,745,1453,741,1447,740,1436,734,1432,735,1429,743,1431,759,1426,758,1425,766,1418,769,1412,767,1404,758,1405,753,1390,751,1388,744,1385,742,1379,746,1373,745,1361,739,1355,743]]],["Taiwan","Asia",[[2420,452,2417,438,2412,447,2407,451,2401,463,2403,473,2413,490,2421,501,2432,506,2439,499,2437,491,2433,483,2428,463,2420,452]]],["Syria","Europe",[[718,718,723,717,728,723,733,725,731,729,733,736,741,733,749,733,764,738,775,734,787,734,800,737,814,742,830,742,845,746,847,742,836,732,828,730,825,721,827,713,824,706,824,695,820,689,814,687,775,667,736,646,727,648,716,655,718,659,717,669,722,677,732,684,729,692,720,693,719,704,715,711,718,718]]],["Switzerland","Europe",[[190,950,191,945,192,941,204,937,209,937,209,931,204,932,199,927,191,926,185,930,185,926,179,917,169,925,167,929,156,918,151,920,140,919,135,923,135,928,129,929,122,923,121,929,140,946,141,950,148,949,152,952,168,952,172,955,184,953,190,950]]],["Sweden","Europe",[[381,1157,376,1154,378,1148,363,1138,366,1142,362,1145,363,1151,371,1157,378,1158,381,1157],[228,1181,233,1179,236,1186,234,1192,239,1197,250,1202,252,1209,246,1220,254,1221,258,1227,243,1234,246,1246,242,1252,244,1260,240,1266,243,1272,253,1279,266,1281,279,1280,283,1283,282,1289,273,1292,290,1306,293,1317,291,1323,301,1323,310,1326,308,1330,328,1341,323,1349,332,1353,336,1358,347,1362,358,1359,364,1364,363,1371,368,1371,399,1367,405,1370,399,1371,406,1375,402,1380,412,1381,440,1370,456,1368,473,1359,470,1357,469,1349,475,1348,472,1344,480,1336,474,1330,475,1324,478,1323,483,1316,474,1317,462,1315,455,1317,447,1317,445,1312,431,1308,432,1303,423,1296,430,1289,420,1284,415,1277,398,1272,394,1269,387,1270,381,1265,372,1264,369,1258,358,1257,361,1252,351,1249,348,1250,350,1243,348,1237,349,1234,344,1234,345,1214,353,1211,359,1212,376,1202,379,1195,364,1188,370,1188,366,1182,349,1177,340,1173,324,1173,336,1172,333,1169,335,1164,331,1156,333,1150,330,1145,331,1141,320,1124,294,1123,284,1117,287,1111,284,1108,276,1109,266,1107,258,1108,259,1116,250,1126,256,1125,253,1129,258,1132,248,1138,235,1154,234,1159,229,1162,225,1170,224,1182,228,1181]]],["eSwatini","Africa",[[639,-519,641,-520,642,-537,640,-536,639,-546,629,-546,621,-542,616,-535,616,-528,624,-517,628,-515,639,-519]]],["Suriname","South America",[[-1083,107,-1089,100,-1089,90,-1087,81,-1080,72,-1084,64,-1084,56,-1088,49,-1092,47,-1100,52,-1115,48,-1119,50,-1123,46,-1118,41,-1120,37,-1130,39,-1134,41,-1144,58,-1146,68,-1151,67,-1157,74,-1161,83,-1157,93,-1158,96,-1154,100,-1147,100,-1144,111,-1139,120,-1129,119,-1119,116,-1117,119,-1097,120,-1081,116,-1083,107]]],["S. Sudan","Africa",[[680,84,670,75,660,78,647,74,643,71,636,76,630,74,623,76,617,70,612,72,610,77,604,80,594,92,589,92,583,88,575,90,569,87,564,87,556,93,548,102,542,116,530,121,526,129,527,133,518,141,508,147,504,150,505,154,497,163,486,166,483,173,491,178,496,195,501,206,516,208,518,203,531,191,541,192,558,192,561,187,577,187,580,192,589,195,592,201,600,206,615,195,624,196,633,204,639,213,648,221,647,234,641,240,655,240,654,244,664,244,661,232,663,217,678,204,679,197,678,189,682,189,682,172,679,169,665,168,660,159,665,155,673,153,678,150,681,145,694,133,702,113,705,110,680,84]]],["Sudan","Africa",[[682,189,678,189,679,197,678,204,663,217,661,232,664,244,654,244,655,240,641,240,647,234,648,221,639,213,633,204,624,196,615,195,600,206,592,201,589,195,580,192,577,187,561,187,558,192,541,192,531,191,518,203,516,208,501,206,496,195,491,178,483,173,471,176,469,182,472,187,473,196,466,208,457,218,458,227,451,233,447,253,437,256,440,262,445,267,442,275,443,278,450,283,448,291,453,294,459,303,459,311,462,314,480,316,480,390,480,400,500,400,500,440,737,440,739,432,744,424,744,402,745,392,749,376,758,371,764,365,772,360,764,351,756,349,750,346,748,341,740,341,738,332,738,326,730,305,729,303,730,285,728,273,724,265,722,255,712,251,702,236,699,226,699,217,695,215,691,218,685,211,686,202,682,189]]],["Sri Lanka","Asia",[[1600,196,1605,196,1614,187,1627,169,1629,162,1633,156,1637,146,1637,138,1633,129,1628,125,1615,120,1605,120,1602,123,1597,137,1594,161,1596,161,1601,182,1602,192,1600,196]]],["Spain","Europe",[[63,796,69,795,65,788,61,786,53,791,47,792,56,797,63,799,63,796],[-36,868,-28,865,-30,861,-15,859,-12,856,-6,857,-1,854,13,854,14,857,27,854,29,852,34,850,41,847,44,848,53,847,59,849,64,849,65,839,60,835,46,829,42,826,21,821,14,816,18,814,12,812,-1,798,-7,790,-4,781,4,775,-8,769,-13,763,-16,752,-27,751,-36,745,-39,739,-44,735,-52,736,-56,734,-65,735,-87,734,-93,730,-103,728,-107,723,-113,721,-121,724,-130,739,-138,744,-148,744,-150,752,-144,760,-140,761,-147,769,-146,774,-140,781,-143,783,-151,793,-141,794,-138,800,-140,804,-136,807,-139,820,-124,831,-131,833,-132,839,-143,840,-148,837,-164,838,-164,843,-176,839,-178,842,-174,845,-179,856,-185,860,-184,863,-177,867,-165,869,-165,872,-154,875,-145,872,-113,872,-90,868,-72,870,-61,867,-57,869,-47,867,-36,868],[-327,568,-328,563,-333,560,-338,567,-322,571,-327,568]]],["South Korea","Asia",[[2533,756,2540,765,2546,766,2561,766,2568,772,2572,764,2587,745,2589,735,2588,721,2591,721,2588,710,2584,704,2570,702,2569,697,2561,700,2554,699,2553,694,2546,689,2545,695,2538,689,2535,690,2530,687,2525,693,2531,694,2526,703,2530,713,2534,715,2531,723,2530,734,2524,734,2524,737,2532,740,2539,738,2535,744,2531,754,2533,756]]],["South Africa","Africa",[[587,-444,593,-443,609,-447,621,-446,626,-448,631,-470,636,-478,640,-489,640,-513,639,-519,628,-515,624,-517,616,-528,616,-535,621,-542,629,-546,639,-546,640,-536,642,-537,658,-537,653,-552,651,-564,646,-572,636,-579,627,-588,620,-598,606,-619,577,-646,557,-661,542,-670,529,-675,520,-674,513,-677,513,-680,500,-679,497,-683,472,-680,465,-682,451,-680,445,-681,436,-687,421,-687,411,-689,400,-696,393,-695,382,-687,377,-687,376,-682,371,-682,369,-687,367,-684,369,-678,365,-668,357,-657,365,-653,366,-642,364,-635,354,-620,344,-602,339,-588,329,-572,334,-570,339,-561,341,-561,348,-567,349,-574,366,-578,385,-578,385,-576,393,-570,400,-569,400,-496,407,-501,416,-518,416,-523,413,-529,415,-537,433,-537,442,-532,444,-528,453,-521,458,-509,465,-505,478,-512,495,-516,509,-514,512,-512,518,-495,528,-492,537,-485,540,-474,546,-469,555,-464,564,-454,574,-451,583,-444,587,-444]]],["Somalia","Africa",[[831,-34,830,-31,820,-17,819,56,827,64,838,80,841,83,856,86,860,91,871,97,881,99,899,98,928,130,960,160,979,189,979,225,1002,231,1016,240,1025,237,1022,227,1023,213,1028,208,1019,207,1016,189,1009,177,1002,164,997,159,995,153,987,140,981,123,973,110,965,99,960,90,938,66,921,49,898,36,887,28,869,12,840,-19,831,-34]]],["Somaliland","Africa",[[979,225,979,189,960,160,938,161,880,180,870,188,864,198,857,204,853,212,858,220,865,230,869,227,877,216,888,209,899,209,916,217,931,215,948,223,960,223,973,226,979,225]]],["Solomon Is.","Oceania",[[3195,-185,3199,-189,3207,-188,3212,-192,3216,-197,3197,-196,3192,-191,3195,-185],[3198,-171,3179,-161,3169,-151,3175,-152,3182,-158,3189,-161,3197,-167,3198,-171],[3150,-147,3142,-146,3129,-134,3130,-132,3141,-138,3143,-142,3150,-147],[3215,-166,3220,-172,3219,-176,3223,-179,3226,-192,3217,-183,3212,-167,3215,-166],[3234,-208,3242,-209,3247,-216,3242,-217,3231,-211,3226,-204,3234,-208]]],["Slovakia","Europe",[[451,981,443,968,435,967,429,971,410,971,407,966,398,963,393,964,389,962,376,960,375,956,355,955,343,960,337,968,339,972,344,977,355,978,362,981,363,985,372,990,377,990,383,988,389,992,395,987,395,984,401,984,403,986,412,988,419,986,422,988,433,988,440,984,451,981]]],["Slovenia","Europe",[[330,930,313,924,313,917,306,915,307,909,297,909,291,913,287,910,278,909,272,910,274,912,278,912,271,917,270,921,273,924,268,925,274,930,290,928,300,933,319,934,322,937,326,937,330,930]]],["Sierra Leone","Africa",[[-206,170,-208,163,-211,161,-213,155,-225,145,-230,138,-239,144,-250,148,-250,153,-258,157,-259,163,-263,164,-266,181,-261,182,-255,187,-250,197,-238,200,-224,200,-214,186,-210,174,-214,167,-206,170]]],["Serbia","Europe",[[454,885,448,880,448,874,451,869,460,864,454,858,449,857,450,849,447,846,445,847,431,845,435,853,428,855,421,862,415,865,407,857,407,858,391,864,384,871,390,874,385,879,392,881,383,886,383,891,387,898,380,897,383,904,387,905,380,908,381,911,377,917,378,919,391,923,405,922,415,915,415,910,429,904,427,897,442,891,450,894,454,892,450,889,454,885]]],["Senegal","Africa",[[-246,296,-245,289,-240,284,-239,277,-241,273,-237,266,-233,267,-228,259,-228,248,-241,248,-246,247,-260,250,-262,253,-275,253,-304,254,-312,250,-323,249,-334,247,-335,261,-333,263,-317,263,-316,266,-306,268,-303,271,-285,265,-277,267,-280,271,-288,270,-299,276,-309,275,-310,272,-331,272,-339,288,-343,293,-351,295,-343,298,-337,306,-331,317,-329,324,-325,331,-315,330,-300,334,-286,332,-277,323,-271,323,-267,319,-265,314,-260,310,-257,305,-246,296]]],["Saudi Arabia","Asia",[[1040,380,984,372,963,363,952,349,949,342,940,339,934,345,926,345,908,346,903,349,883,348,878,346,868,350,864,347,862,339,863,334,856,327,854,335,848,342,846,349,835,358,829,369,825,374,822,382,815,395,802,405,792,410,782,426,783,430,780,438,782,448,780,455,774,466,766,478,758,484,751,486,744,496,745,499,743,506,730,522,725,532,712,549,704,561,692,563,696,570,699,587,720,584,730,590,735,597,749,600,753,606,760,610,739,630,780,640,783,643,807,639,842,622,857,610,894,584,927,581,931,582,949,580,953,571,969,571,976,559,976,554,985,550,988,544,1000,537,1001,531,1004,526,1001,522,1006,511,1009,508,1011,502,1016,496,1019,491,1025,492,1026,487,1031,486,1031,483,1051,459,1102,452,1104,454,1113,440,1100,400,1040,380]]],["Rwanda","Africa",[[592,-28,602,-27,607,-21,610,-21,616,-31,617,-47,611,-48,599,-47,597,-54,588,-56,581,-52,580,-54,577,-49,582,-45,583,-37,587,-30,592,-28]]],["Russia","Asia",[[2614,846,2611,851,2608,855,2621,858,2625,868,2623,874,2625,881,2621,893,2622,898,2629,900,2637,907,2640,905,2659,901,2662,903,2664,910,2669,912,2670,918,2677,925,2677,930,2684,943,2683,946,2690,949,2695,954,2691,960,2691,966,2686,967,2677,965,2669,962,2663,962,2654,959,2651,955,2636,954,2620,954,2615,960,2616,967,2611,972,2611,977,2604,978,2590,988,2582,987,2575,992,2560,991,2550,997,2552,1004,2548,1006,2547,1012,2538,1022,2536,1030,2530,1039,2526,1048,2520,1052,2521,1055,2513,1061,2501,1064,2496,1063,2472,1071,2442,1069,2420,1066,2414,1063,2402,1056,2401,1053,2413,1051,2415,1042,2414,1039,2401,1032,2383,1008,2387,1006,2385,1001,2369,997,2357,990,2345,992,2334,996,2323,1000,2314,998,2305,999,2295,1005,2286,1005,2272,1000,2263,996,2261,992,2242,988,2227,987,2217,983,2204,983,2185,987,2172,986,2161,992,2159,998,2145,1000,2134,1006,2124,1006,2108,1009,2089,1006,2084,1003,2073,1003,2054,1008,2046,1012,2042,1027,2028,1029,2009,1035,1998,1035,1978,1042,1973,1036,1967,1034,1959,1027,1957,1020,1961,1013,1966,1011,1962,1002,1944,995,1940,998,1926,998,1917,1000,1902,999,1892,1000,1887,1004,1885,1011,1862,1012,1859,1016,1853,1014,1847,1017,1844,1014,1836,1014,1827,1009,1820,1008,1813,1004,1800,1001,1793,998,1793,994,1785,993,1780,989,1764,989,1762,985,1756,983,1746,982,1732,992,1732,995,1724,990,1704,993,1700,1001,1686,1005,1679,1016,1667,1020,1655,1018,1650,1015,1629,1015,1628,1019,1621,1019,1623,1024,1618,1026,1609,1024,1608,1019,1600,1016,1589,1030,1570,1053,1554,1068,1531,1079,1528,1083,1533,1083,1537,1089,1513,1082,1501,1077,1489,1073,1487,1070,1477,1072,1467,1069,1468,1076,1474,1079,1452,1083,1448,1079,1445,1085,1427,1083,1422,1084,1424,1092,1418,1103,1415,1106,1404,1103,1390,1107,1380,1108,1365,1101,1354,1097,1324,1093,1310,1092,1303,1087,1289,1088,1280,1085,1264,1083,1261,1082,1239,1079,1227,1081,1223,1079,1220,1072,1231,1070,1225,1069,1224,1066,1240,1062,1239,1059,1221,1059,1216,1055,1220,1048,1213,1043,1201,1040,1209,1033,1227,1029,1232,1025,1228,1017,1219,1014,1206,1014,1200,1017,1196,1012,1190,1010,1189,1012,1178,1014,1167,1021,1157,1022,1149,1018,1140,1021,1130,1020,1116,1012,1111,1012,1093,1020,1093,1013,1081,1022,1067,1030,1051,1030,1047,1034,1040,1033,1032,1030,1027,1029,1023,1033,1016,1035,1005,1026,990,1022,986,1017,976,1012,972,1012,977,1000,969,997,964,999,954,1008,947,1005,946,1001,940,997,936,987,940,982,934,976,933,968,940,966,942,959,946,955,950,956,962,955,971,946,979,935,971,935,972,931,985,927,982,924,974,922,975,918,970,919,965,916,951,912,942,896,935,893,935,888,940,887,947,880,950,870,949,861,971,837,968,832,961,829,957,824,945,826,944,829,935,836,929,838,913,844,915,850,907,851,897,855,895,852,890,855,879,851,876,855,862,860,860,862,848,864,832,864,813,871,803,871,800,868,774,886,764,888,757,894,748,895,744,899,733,903,739,906,753,908,753,913,759,920,770,922,755,933,770,933,769,936,786,942,784,945,779,944,764,942,766,951,778,957,795,957,799,965,797,971,793,972,800,977,794,980,802,985,801,992,796,991,783,997,778,996,765,1001,761,998,754,1002,748,1008,732,1004,718,1009,713,1007,708,1011,706,1021,701,1024,685,1025,682,1034,688,1036,675,1047,663,1047,658,1045,650,1046,646,1042,635,1042,632,1046,631,1056,625,1060,628,1064,643,1062,654,1067,649,1074,635,1076,636,1081,628,1084,623,1092,616,1096,620,1101,616,1106,618,1111,609,1116,599,1117,590,1114,587,1119,582,1120,575,1119,571,1122,563,1123,562,1131,556,1137,553,1137,557,1145,547,1151,551,1156,555,1157,550,1165,549,1177,558,1186,563,1187,560,1190,560,1194,567,1194,570,1197,579,1197,583,1200,602,1197,603,1199,594,1204,581,1204,573,1208,570,1214,556,1211,568,1218,585,1226,626,1251,631,1258,624,1264,608,1270,600,1275,610,1280,610,1284,602,1287,600,1291,601,1295,596,1296,592,1299,596,1302,593,1304,596,1311,602,1314,598,1322,582,1337,582,1339,599,1351,600,1354,587,1361,574,1364,569,1370,575,1375,568,1378,579,1380,588,1386,600,1388,605,1393,617,1391,617,1396,629,1394,641,1397,640,1399,659,1395,660,1393,644,1393,648,1390,668,1389,667,1383,674,1386,685,1386,697,1385,706,1386,717,1384,755,1374,769,1367,777,1366,791,1361,795,1363,808,1357,819,1354,823,1345,827,1344,824,1337,810,1329,802,1326,786,1323,768,1321,753,1323,746,1325,710,1328,696,1332,670,1335,657,1340,659,1342,638,1343,650,1340,649,1338,664,1331,673,1329,667,1327,682,1325,696,1317,692,1310,688,1308,696,1300,697,1291,709,1287,713,1288,723,1284,727,1280,749,1276,761,1281,759,1286,755,1288,744,1288,731,1297,738,1303,751,1302,760,1298,795,1292,801,1295,809,1296,806,1300,796,1307,796,1312,807,1315,814,1319,829,1322,844,1330,852,1328,865,1328,882,1320,882,1325,890,1333,886,1342,877,1344,877,1349,884,1360,883,1367,868,1372,869,1374,881,1371,902,1372,918,1370,934,1359,934,1357,911,1355,899,1350,899,1347,911,1344,920,1337,930,1336,953,1340,958,1349,958,1352,978,1355,974,1357,983,1357,999,1361,1017,1367,1040,1371,1046,1367,1054,1370,1047,1372,1054,1375,1076,1380,1090,1380,1077,1379,1075,1373,1079,1369,1065,1365,1079,1365,1091,1365,1097,1364,1098,1367,1108,1371,1121,1373,1143,1371,1163,1378,1181,1380,1187,1375,1182,1372,1182,1369,1192,1367,1198,1368,1198,1374,1210,1375,1219,1380,1213,1382,1203,1392,1220,1397,1235,1395,1253,1395,1267,1394,1284,1391,1301,1385,1328,1379,1340,1377,1355,1370,1367,1366,1377,1371,1383,1379,1371,1379,1362,1385,1360,1390,1341,1394,1336,1393,1339,1400,1345,1402,1343,1404,1346,1415,1336,1416,1333,1422,1338,1426,1351,1428,1365,1434,1372,1440,1381,1453,1388,1459,1393,1458,1430,1458,1449,1456,1456,1454,1453,1442,1446,1434,1437,1429,1442,1426,1452,1423,1455,1416,1454,1409,1449,1406,1452,1396,1451,1382,1454,1377,1471,1371,1463,1364,1463,1357,1452,1352,1437,1340,1427,1339,1431,1335,1414,1330,1408,1332,1414,1335,1406,1334,1398,1337,1380,1336,1384,1332,1407,1327,1423,1327,1438,1325,1446,1327,1448,1331,1470,1337,1476,1340,1482,1348,1495,1355,1495,1361,1488,1368,1492,1375,1502,1377,1529,1380,1545,1369,1544,1356,1554,1352,1578,1352,1552,1355,1551,1360,1553,1364,1560,1365,1553,1378,1520,1385,1508,1385,1496,1382,1480,1382,1476,1384,1478,1388,1471,1394,1477,1404,1487,1412,1486,1413,1470,1425,1462,1429,1473,1437,1486,1439,1500,1443,1502,1448,1496,1456,1507,1456,1515,1446,1505,1436,1510,1433,1507,1427,1522,1424,1552,1423,1561,1420,1571,1418,1582,1420,1572,1420,1564,1425,1550,1426,1526,1432,1521,1438,1528,1440,1541,1440,1551,1437,1565,1439,1560,1442,1550,1441,1549,1444,1570,1448,1588,1448,1599,1444,1615,1442,1617,1439,1630,1435,1642,1434,1660,1435,1665,1433,1658,1428,1646,1425,1645,1420,1647,1416,1645,1411,1652,1418,1660,1418,1661,1414,1658,1408,1654,1404,1662,1402,1661,1406,1670,1407,1675,1411,1672,1415,1663,1422,1671,1432,1664,1437,1653,1438,1644,1445,1626,1447,1617,1450,1613,1454,1617,1459,1610,1462,1608,1467,1612,1471,1636,1473,1671,1473,1695,1475,1709,1475,1712,1476,1732,1478,1741,1476,1717,1470,1716,1467,1734,1462,1719,1467,1719,1469,1728,1471,1742,1472,1751,1476,1744,1478,1731,1485,1720,1486,1724,1488,1745,1487,1728,1492,1716,1493,1724,1496,1733,1494,1748,1499,1749,1500,1739,1501,1743,1504,1753,1503,1786,1509,1792,1509,1804,1512,1830,1513,1837,1514,1871,1517,1883,1519,1858,1518,1859,1522,1873,1521,1891,1523,1922,1522,1913,1518,1930,1520,1930,1518,1973,1525,1991,1522,1997,1519,1996,1523,1976,1530,2006,1530,2017,1531,2032,1529,2034,1530,2019,1531,2022,1534,2020,1540,2030,1544,2063,1553,2071,1553,2080,1555,2114,1551,2121,1548,2108,1545,2084,1542,2113,1542,2114,1540,2139,1541,2149,1539,2128,1530,2152,1530,2161,1534,2187,1535,2200,1534,2209,1535,2222,1534,2236,1532,2252,1528,2256,1523,2265,1525,2271,1518,2277,1517,2272,1512,2253,1517,2259,1511,2263,1512,2275,1509,2272,1506,2258,1500,2237,1495,2226,1493,2197,1486,2196,1483,2182,1481,2164,1474,2145,1472,2134,1467,2124,1466,2114,1459,2103,1456,2114,1457,2130,1463,2155,1463,2167,1466,2182,1468,2187,1470,2197,1469,2217,1475,2195,1474,2197,1479,2205,1480,2221,1479,2223,1481,2228,1477,2243,1474,2256,1475,2257,1479,2268,1473,2263,1469,2270,1467,2269,1461,2263,1457,2266,1453,2274,1453,2264,1456,2271,1461,2271,1465,2278,1467,2270,1470,2281,1472,2296,1472,2307,1474,2330,1474,2346,1472,2369,1472,2379,1470,2369,1469,2369,1465,2395,1460,2420,1459,2438,1459,2441,1458,2455,1458,2452,1461,2463,1459,2472,1464,2466,1471,2470,1473,2476,1473,2488,1475,2496,1474,2512,1470,2512,1469,2525,1471,2531,1467,2541,1471,2555,1470,2578,1464,2581,1461,2572,1458,2580,1457,2585,1454,2568,1451,2582,1450,2588,1446,2586,1442,2579,1442,2556,1449,2557,1446,2567,1442,2578,1435,2584,1438,2589,1435,2577,1433,2583,1432,2595,1422,2606,1419,2623,1415,2631,1418,2638,1424,2645,1433,2653,1439,2655,1436,2669,1430,2682,1428,2694,1428,2700,1430,2718,1433,2728,1431,2757,1425,2766,1427,2758,1428,2762,1431,2773,1433,2784,1429,2800,1430,2794,1434,2793,1440,2803,1444,2784,1443,2783,1447,2792,1450,2809,1450,2822,1452,2814,1458,2826,1457,2841,1454,2870,1454,2904,1451,2925,1449,2925,1447,2896,1448,2883,1445,2889,1443,2901,1445,2932,1446,2936,1445,2928,1441,2920,1439,2925,1443,2914,1444,2915,1439,2903,1439,2900,1435,2904,1434,2916,1435,2927,1438,2938,1444,2949,1447,2968,1446,2990,1443,2999,1440,2998,1437,2981,1436,2979,1434,2990,1433,3001,1430,3013,1429,3005,1425,3019,1428,3032,1426,3042,1420,3035,1420,3050,1417,3076,1418,3101,1421,3118,1422,3149,1421,3161,1421,3187,1416,3195,1413,3200,1406,3195,1397,3197,1396,3218,1392,3221,1382,3227,1378,3231,1378,3231,1388,3247,1393,3264,1394,3283,1394,3290,1392,3315,1392,3338,1390,3353,1395,3363,1392,3366,1385,3386,1382,3392,1376,3411,1377,3420,1381,3412,1392,3403,1393,3410,1397,3410,1402,3425,1402,3451,1399,3466,1396,3469,1399,3475,1398,3496,1397,3515,1398,3522,1397,3539,1393,3577,1388,3597,1380,-3600,1380,-3577,1375,-3574,1371,-3562,1369,-3561,1365,-3556,1367,-3507,1354,-3505,1349,-3497,1347,-3499,1342,-3495,1336,-3498,1332,-3490,1331,-3487,1327,-3482,1329,-3480,1325,-3476,1329,-3485,1333,-3480,1336,-3482,1339,-3489,1342,-3474,1343,-3463,1341,-3465,1339,-3436,1339,-3427,1334,-3419,1331,-3405,1323,-3396,1323,-3408,1319,-3413,1312,-3429,1316,-3421,1311,-3438,1310,-3449,1313,-3456,1314,-3445,1309,-3444,1301,-3452,1298,-3460,1298,-3456,1296,-3458,1293,-3450,1291,-3448,1288,-3459,1290,-3460,1286,-3468,1287,-3467,1291,-3472,1287,-3480,1289,-3486,1293,-3501,1296,-3508,1296,-3517,1300,-3517,1305,-3522,1309,-3541,1312,-3550,1310,-3566,1310,-3570,1315,-3579,1321,-3575,1320,-3571,1328,-3578,1324,-3582,1327,-3587,1323,-3596,1320,-3595,1316,-3587,1313,-3587,1310,-3594,1304,-3600,1301,3597,1301,3589,1296,3570,1292,3555,1294,3544,1300,3538,1302,3544,1297,3541,1296,3529,1297,3521,1299,3527,1294,3535,1293,3548,1295,3549,1289,3559,1284,3565,1287,3573,1279,3575,1273,3569,1272,3576,1271,3581,1266,3587,1264,3585,1260,3591,1254,3584,1249,3582,1246,3560,1251,3546,1252,3547,1256,3540,1256,3543,1251,3534,1250,3527,1247,3494,1239,3490,1236,3472,1234,3463,1228,3457,1229,3458,1226,3448,1223,3448,1221,3419,1210,3412,1209,3407,1199,3400,1201,3392,1209,3385,1212,3363,1211,3345,1208,3339,1206,3327,1197,3323,1200,3327,1210,3302,1202,3300,1197,3288,1201,3276,1201,3268,1197,3265,1186,3260,1180,3249,1174,3243,1169,3239,1162,3241,1158,3249,1155,3254,1159,3265,1156,3264,1153,3256,1147,3256,1136,3265,1134,3267,1125,3261,1121,3253,1125,3260,1129,3253,1130,3251,1125,3242,1122,3236,1113,3235,1107,3242,1095,3235,1091,3223,1092,3215,1091,3201,1084,3197,1076,3200,1063,3192,1065,3179,1061,3172,1057,3169,1046,3162,1036,3151,1030,3144,1024,3135,1019,3131,1026,3130,1038,3127,1050,3122,1060,3118,1079,3112,1097,3111,1107,3114,1121,3120,1134,3135,1143,3140,1149,3136,1155,3140,1157,3149,1156,3153,1160,3164,1160,3181,1168,3192,1176,3197,1183,3211,1191,3217,1193,3229,1201,3235,1203,3240,1208,3259,1216,3274,1218,3271,1221,3280,1227,3276,1229,3280,1234,3284,1246,3292,1249,3302,1248,3308,1250,3285,1254,3267,1251,3260,1236,3265,1234,3260,1231,3257,1234,3248,1233,3221,1219,3215,1215,3203,1213,3208,1220,3196,1219,3198,1226,3206,1236,3204,1238,3191,1234,3186,1238,3182,1238,3161,1235,3149,1236,3134,1230,3133,1225,3121,1220,3114,1214,3099,1208,3086,1197,3083,1191,3092,1191,3103,1187,3103,1184,3094,1183,3089,1184,3080,1182,3074,1184,3067,1184,3058,1179,3048,1181,3042,1178,3027,1178,3022,1182,3045,1184,3036,1186,3030,1190,3013,1191,2993,1195,2981,1193,2984,1190,2976,1191,2978,1186,2970,1185,2965,1188,2950,1185,2929,1189,2925,1184,2919,1184,2911,1188,2890,1188,2877,1188,2864,1187,2852,1185,2841,1180,2835,1175,2820,1168,2814,1164,2809,1156,2800,1154,2789,1147,2784,1145,2773,1139,2754,1123,2736,1114,2729,1112,2724,1107,2711,1102,2705,1099,2705,1095,2717,1092,2736,1092,2734,1076,2743,1076,2745,1081,2742,1083,2748,1086,2753,1086,2747,1082,2757,1079,2744,1072,2755,1071,2765,1075,2768,1078,2771,1076,2765,1070,2773,1075,2774,1086,2786,1084,2794,1086,2804,1081,2807,1076,2820,1070,2828,1064,2824,1060,2817,1061,2825,1057,2823,1047,2830,1044,2827,1038,2819,1032,2814,1025,2810,1011,2811,1003,2810,992,2803,970,2800,966,2787,958,2780,948,2772,941,2767,931,2754,916,2736,903,2717,887,2710,877,2703,871,2674,857,2663,854,2654,858,2646,858,2646,866,2637,862,2636,865,2623,853,2614,853,2617,850,2614,846],[949,1617,969,1616,974,1613,952,1615,946,1612,934,1611,923,1609,919,1611,913,1611,898,1612,902,1613,936,1615,949,1617],[1006,1619,1016,1618,1034,1614,1019,1611,997,1610,992,1608,978,1607,980,1603,972,1604,968,1602,953,1602,960,1604,940,1604,933,1606,953,1610,968,1611,982,1610,985,1616,1006,1619],[1355,1525,1326,1520,1285,1514,1273,1513,1227,1506,1213,1501,1205,1499,1210,1498,1192,1492,1185,1494,1182,1490,1171,1490,1173,1486,1169,1483,1155,1480,1157,1476,1146,1476,1151,1473,1139,1467,1129,1466,1111,1467,1100,1469,1086,1467,1084,1471,1075,1475,1093,1479,1107,1488,1122,1490,1112,1493,1118,1496,1130,1499,1120,1500,1116,1502,1121,1504,1131,1502,1137,1507,1152,1507,1161,1513,1178,1517,1201,1520,1206,1522,1219,1521,1224,1526,1236,1526,1259,1525,1289,1528,1317,1532,1321,1535,1337,1538,1351,1540,1370,1539,1377,1536,1378,1531,1363,1526,1355,1525],[1106,1466,1129,1464,1124,1461,1122,1456,1114,1455,1107,1449,1110,1444,1106,1439,1121,1427,1138,1419,1152,1415,1143,1412,1125,1414,1131,1412,1114,1414,1092,1414,1068,1417,1072,1421,1083,1422,1066,1428,1067,1431,1058,1430,1048,1431,1036,1430,1029,1436,1032,1441,1045,1443,1053,1447,1058,1453,1051,1455,1056,1457,1067,1458,1064,1462,1067,1465,1082,1466,1096,1468,1106,1466],[1931,1622,1935,1619,1957,1616,1957,1614,1944,1613,1941,1611,1946,1607,1943,1605,1891,1603,1877,1600,1844,1604,1831,1607,1838,1610,1852,1611,1865,1616,1852,1616,1861,1620,1897,1623,1903,1625,1916,1626,1931,1622],[1953,1603,1960,1600,1953,1595,1961,1598,1965,1597,1972,1601,1986,1600,2001,1596,1996,1593,1994,1586,1981,1586,1996,1582,1999,1579,1989,1577,1968,1576,1951,1577,1936,1580,1916,1580,1911,1582,1896,1582,1884,1588,1861,1590,1868,1593,1885,1597,1887,1599,1900,1602,1928,1602,1953,1603],[2058,1585,2048,1577,2059,1581,2073,1583,2088,1580,2093,1577,2103,1576,2106,1570,2097,1567,2074,1565,2024,1564,2002,1559,1986,1561,2000,1567,2006,1574,2017,1576,2018,1580,2024,1584,2037,1587,2045,1585,2046,1589,2056,1588,2058,1585],[2801,1517,2808,1516,2812,1513,2819,1514,2821,1520,2830,1523,2849,1518,2864,1516,2874,1517,2905,1512,2895,1507,2898,1505,2880,1501,2863,1502,2855,1507,2855,1511,2860,1513,2851,1514,2842,1513,2843,1509,2852,1503,2863,1499,2849,1496,2840,1500,2805,1497,2792,1499,2787,1494,2782,1493,2762,1496,2754,1500,2744,1502,2740,1507,2746,1507,2745,1515,2754,1515,2750,1518,2764,1522,2778,1524,2801,1517],[2936,1507,2949,1509,2969,1508,2969,1505,3002,1504,3011,1502,3016,1503,3013,1499,2992,1495,2962,1497,2953,1499,2943,1500,2923,1504,2929,1511,2935,1510,2936,1507],[2855,1088,2860,1083,2858,1076,2865,1064,2866,1052,2863,1042,2866,1032,2869,1029,2876,1006,2881,998,2885,986,2892,976,2883,984,2875,986,2862,984,2851,961,2851,955,2860,944,2864,936,2870,935,2872,927,2869,921,2866,931,2852,934,2848,931,2842,918,2837,929,2841,943,2839,952,2844,960,2843,966,2837,975,2843,991,2843,1004,2841,1010,2844,1020,2842,1029,2834,1035,2833,1045,2836,1051,2837,1061,2837,1067,2843,1070,2851,1069,2854,1078,2847,1086,2855,1088],[-3600,1431,-3582,1432,-3567,1431,-3551,1425,-3556,1421,-3590,1418,-3600,1420,3598,1420,3593,1418,3576,1416,3573,1421,3578,1425,3598,1430,-3600,1431],[1172,1621,1177,1616,1159,1616,1144,1620,1161,1622,1172,1621],[1005,1384,992,1377,973,1375,969,1376,966,1381,968,1387,977,1390,985,1390,1003,1385,1005,1384],[1267,1614,1250,1616,1262,1619,1282,1620,1286,1623,1303,1623,1309,1619,1291,1615,1267,1614],[1159,1602,1148,1603,1142,1610,1170,1609,1185,1607,1168,1606,1159,1602],[1243,1617,1242,1612,1235,1612,1221,1608,1206,1610,1193,1609,1187,1610,1192,1616,1206,1616,1232,1618,1243,1617],[1070,1604,1057,1603,1044,1605,1057,1608,1067,1608,1077,1605,1070,1604],[1142,1607,1142,1602,1114,1602,1121,1607,1142,1607],[1156,1631,1169,1629,1157,1627,1160,1625,1149,1623,1136,1625,1130,1623,1114,1624,1109,1626,1123,1626,1142,1631,1156,1631],[1094,1622,1109,1620,1123,1621,1154,1616,1136,1613,1114,1613,1102,1615,1093,1615,1081,1616,1094,1622],[1854,1594,1843,1594,1823,1598,1828,1601,1843,1601,1876,1598,1872,1596,1854,1594],[1831,1623,1824,1621,1800,1622,1801,1624,1830,1624,1831,1623],[2820,1480,2810,1478,2804,1480,2802,1484,2817,1485,2822,1483,2820,1480],[2844,1478,2853,1476,2867,1471,2870,1465,2864,1464,2832,1466,2813,1469,2801,1467,2794,1468,2808,1470,2822,1477,2844,1478],[2719,1508,2709,1508,2714,1517,2723,1512,2719,1508],[2759,1102,2764,1101,2753,1093,2749,1097,2745,1096,2752,1104,2759,1102],[3384,1392,3367,1393,3356,1397,3367,1400,3388,1398,3384,1392],[3273,1172,3275,1180,3291,1184,3292,1178,3286,1177,3273,1172],[3333,1097,3333,1094,3326,1097,3321,1103,3315,1106,3326,1106,3325,1103,3333,1097],[3118,1006,3105,1002,3104,1006,3114,1008,3118,1014,3122,1015,3118,1006],[2994,913,2989,912,2993,917,3006,924,3011,924,2994,913],[2972,906,2965,904,2958,900,2953,900,2944,891,2938,888,2943,895,2958,905,2966,906,2972,910,2972,906],[2268,1488,2256,1482,2244,1483,2230,1487,2238,1487,2242,1491,2268,1488],[1413,1462,1398,1462,1403,1469,1419,1470,1432,1466,1432,1463,1413,1462],[1553,1446,1538,1446,1538,1447,1552,1453,1566,1451,1567,1450,1553,1446],[1590,1454,1578,1455,1573,1458,1583,1462,1591,1458,1590,1454],[1209,1399,1209,1395,1192,1395,1190,1397,1179,1398,1169,1405,1180,1409,1193,1404,1209,1399],[419,1106,412,1100,424,1099,425,1105,441,1101,451,1101,457,1097,454,1090,455,1087,404,1088,392,1089,399,1095,399,1098,410,1100,418,1106,419,1106],[672,922,673,924,694,920,700,915,707,907,711,906,726,909,731,908,728,901,717,900,711,902,702,896,694,896,678,888,669,891,672,898,671,902,658,907,650,908,663,915,673,919,672,922]]],["Romania","Europe",[[564,909,575,905,584,908,594,905,591,897,581,895,580,900,573,886,572,875,561,876,558,880,549,880,542,883,524,880,510,873,489,876,485,875,465,877,458,877,460,881,454,885,450,889,454,892,450,894,442,891,427,897,429,904,415,910,415,915,405,922,421,925,436,943,440,950,446,955,454,956,458,959,463,962,468,960,484,958,492,959,498,954,509,958,523,960,526,964,532,965,540,963,547,953,557,942,561,940,565,933,562,919,564,909]]],["Qatar","Asia",[[1025,492,1019,491,1016,496,1015,509,1020,520,1025,523,1031,518,1030,511,1032,503,1029,493,1025,492]]],["Portugal","Europe",[[-176,839,-164,843,-164,838,-148,837,-143,840,-132,839,-131,833,-124,831,-139,820,-136,807,-140,804,-138,800,-141,794,-151,793,-143,783,-140,781,-146,774,-147,769,-140,761,-144,760,-150,752,-148,744,-157,740,-172,742,-180,741,-176,749,-178,769,-184,769,-183,775,-189,775,-188,787,-183,791,-177,802,-178,804,-173,821,-178,837,-176,839]]],["Poland","Europe",[[472,1030,473,1026,482,1017,479,1008,474,1008,461,998,453,991,456,980,451,981,440,984,433,988,422,988,419,986,412,988,403,986,401,984,395,984,395,987,389,992,383,988,377,990,371,998,361,1001,358,999,348,1005,338,1009,340,1005,334,1002,324,1008,328,1011,320,1012,307,1016,300,1020,296,1017,300,1025,295,1030,292,1037,295,1042,291,1047,292,1051,283,1058,288,1066,285,1075,292,1073,291,1076,284,1077,284,1079,324,1086,331,1091,345,1095,366,1097,373,1089,380,1087,392,1089,404,1088,455,1087,467,1084,470,1079,478,1061,477,1053,468,1050,464,1045,473,1041,472,1030]]],["Philippines","Asia",[[2422,372,2437,366,2443,370,2446,368,2443,353,2450,342,2443,324,2432,319,2432,313,2428,306,2434,295,2433,290,2435,283,2442,279,2450,286,2457,285,2465,275,2466,281,2477,276,2471,273,2476,265,2476,262,2483,261,2481,251,2478,254,2478,259,2473,258,2466,261,2463,269,2452,278,2449,278,2454,265,2441,276,2436,279,2424,273,2417,278,2413,276,2412,284,2418,290,2419,293,2412,298,2412,290,2409,289,2405,296,2402,297,2398,317,2395,320,2397,327,2403,321,2408,324,2406,331,2408,339,2407,353,2412,370,2422,372],[2346,169,2347,174,2358,185,2361,185,2380,207,2384,210,2385,217,2390,227,2391,219,2394,211,2387,207,2384,201,2376,198,2375,195,2369,185,2363,182,2360,178,2346,169],[2450,232,2463,231,2462,224,2455,216,2444,212,2440,209,2439,217,2442,233,2439,238,2450,232],[2463,181,2451,190,2448,194,2449,199,2457,202,2456,210,2460,218,2465,220,2471,216,2463,197,2463,192,2466,185,2463,181],[2491,227,2499,227,2501,223,2500,216,2504,212,2505,205,2500,207,2501,201,2496,203,2496,214,2493,219,2489,218,2487,231,2491,227],[2505,251,2511,244,2510,232,2514,223,2505,223,2498,231,2498,236,2489,243,2486,251,2505,251],[2414,270,2424,269,2430,263,2431,253,2428,246,2425,244,2419,249,2415,259,2408,270,2414,270],[2520,186,2524,186,2526,177,2523,173,2527,170,2529,164,2529,157,2531,154,2532,145,2524,137,2524,126,2522,135,2516,147,2508,136,2512,129,2513,120,2509,113,2506,113,2505,121,2501,117,2484,125,2482,128,2480,137,2484,148,2479,153,2470,156,2468,148,2462,154,2457,151,2456,154,2450,153,2443,139,2439,139,2443,156,2447,161,2458,163,2463,170,2469,174,2477,169,2475,161,2484,165,2489,172,2495,171,2497,179,2503,177,2504,181,2510,180,2508,193,2510,195,2520,186],[2467,189,2468,199,2474,209,2481,225,2481,212,2479,206,2474,203,2467,189],[2492,196,2487,193,2479,192,2476,196,2483,203,2492,201,2492,196],[2474,246,2481,239,2481,235,2471,244,2463,239,2465,252,2474,246]]],["Peru","South America",[[-1399,-85,-1405,-86,-1408,-83,-1416,-83,-1419,-87,-1437,-90,-1454,-101,-1458,-102,-1460,-113,-1465,-122,-1463,-129,-1475,-138,-1475,-147,-1480,-151,-1474,-156,-1476,-159,-1471,-167,-1459,-180,-1464,-188,-1456,-188,-1448,-190,-1444,-200,-1425,-199,-1411,-189,-1413,-196,-1413,-220,-1408,-221,-1399,-219,-1392,-219,-1374,-250,-1380,-258,-1380,-270,-1382,-274,-1378,-284,-1385,-292,-1387,-299,-1383,-305,-1388,-312,-1384,-323,-1378,-325,-1380,-333,-1393,-344,-1390,-350,-1397,-354,-1399,-364,-1408,-367,-1427,-354,-1431,-346,-1442,-340,-1449,-334,-1456,-332,-1468,-326,-1476,-323,-1483,-318,-1502,-308,-1511,-298,-1519,-293,-1528,-277,-1524,-270,-1537,-247,-1543,-241,-1544,-233,-1553,-226,-1555,-217,-1564,-202,-1569,-187,-1580,-164,-1588,-157,-1595,-141,-1602,-133,-1623,-121,-1622,-116,-1618,-115,-1619,-109,-1623,-103,-1622,-101,-1627,-93,-1626,-86,-1616,-75,-1607,-68,-1604,-78,-1610,-81,-1607,-84,-1608,-89,-1603,-86,-1593,-89,-1587,-99,-1582,-100,-1574,-91,-1574,-87,-1568,-76,-1567,-68,-1564,-67,-1557,-60,-1534,-51,-1522,-43,-1511,-31,-1508,-18,-1505,-19,-1505,-11,-1513,-3,-1506,-2,-1503,-1,-1496,-4,-1488,-12,-1485,-19,-1473,-25,-1470,-34,-1464,-37,-1463,-46,-1458,-48,-1448,-49,-1440,-47,-1435,-43,-1428,-47,-1418,-44,-1402,-53,-1401,-55,-1415,-76,-1407,-76,-1399,-85]]],["Paraguay","South America",[[-1163,-403,-1157,-420,-1159,-442,-1139,-445,-1128,-442,-1124,-446,-1117,-446,-1112,-453,-1113,-456,-1108,-479,-1104,-480,-1093,-476,-1085,-481,-1089,-504,-1092,-512,-1094,-526,-1097,-533,-1103,-539,-1111,-543,-1116,-548,-1121,-546,-1127,-551,-1148,-549,-1163,-545,-1172,-546,-1173,-544,-1164,-533,-1164,-528,-1151,-511,-1156,-503,-1167,-499,-1184,-491,-1198,-482,-1210,-479,-1221,-475,-1224,-471,-1239,-461,-1244,-452,-1253,-445,-1246,-421,-1246,-411,-1238,-401,-1235,-393,-1200,-386,-1182,-386,-1164,-396,-1163,-403]]],["Papua New Guinea","Asia",[[3059,-95,3058,-97,3054,-90,3052,-80,3044,-70,3039,-69,3032,-63,3017,-54,3017,-51,3030,-59,3044,-68,3060,-82,3063,-87,3059,-95],[3038,-86,3042,-84,3048,-87,3048,-95,3045,-99,3040,-100,3043,-107,3037,-111,3030,-111,3025,-118,3009,-126,2993,-126,2990,-122,2983,-123,2968,-115,2967,-111,2980,-110,2985,-111,2999,-109,3001,-101,3002,-109,3006,-111,3019,-108,3027,-99,3033,-98,3032,-84,3038,-86],[2820,-182,2820,-138,2817,-135,2820,-127,2819,-52,2824,-53,2844,-62,2858,-66,2870,-69,2880,-76,2891,-77,2902,-87,2907,-88,2915,-96,2915,-108,2928,-112,2941,-118,2948,-119,2956,-126,2956,-134,2942,-134,2939,-139,2944,-148,2955,-158,2963,-162,2965,-171,2969,-174,2972,-181,2985,-181,2984,-188,2990,-192,2999,-193,2995,-196,2997,-200,3013,-205,3009,-206,3013,-210,3006,-213,3000,-212,2995,-207,2968,-204,2955,-201,2948,-193,2940,-188,2939,-181,2934,-180,2921,-162,2915,-159,2900,-156,2897,-153,2890,-151,2885,-155,2878,-153,2874,-150,2879,-159,2871,-160,2872,-164,2862,-166,2854,-165,2862,-169,2868,-176,2867,-179,2853,-187,2845,-183,2823,-184,2820,-182],[2941,-39,2948,-41,2944,-44,2931,-44,2933,-39,2941,-39],[3119,-134,3114,-137,3107,-134,3104,-126,3096,-119,3095,-109,3102,-112,3109,-123,3116,-128,3119,-134]]],["Panama","North America",[[-1547,173,-1550,170,-1544,161,-1547,154,-1551,151,-1554,154,-1558,145,-1563,151,-1568,161,-1562,168,-1582,180,-1589,180,-1594,177,-1595,172,-1607,166,-1609,162,-1600,150,-1609,145,-1617,144,-1623,157,-1624,152,-1630,154,-1635,163,-1643,164,-1645,166,-1654,166,-1658,161,-1660,166,-1657,169,-1658,175,-1655,178,-1659,181,-1659,189,-1651,192,-1647,189,-1645,181,-1636,179,-1627,176,-1617,178,-1611,182,-1603,184,-1592,192,-1570,188,-1562,185,-1547,173]]],["Pakistan","Asia",[[1535,713,1541,702,1532,695,1521,693,1514,690,1504,693,1486,695,1479,693,1476,686,1479,680,1485,680,1480,676,1483,670,1480,665,1486,660,1487,655,1493,655,1493,650,1507,646,1505,643,1495,639,1490,634,1492,629,1490,624,1493,621,1487,618,1478,609,1476,602,1468,599,1463,587,1458,581,1447,575,1437,559,1424,557,1418,554,1408,560,1403,557,1398,549,1391,543,1389,536,1403,529,1402,521,1405,514,1413,513,1413,508,1421,494,1421,488,1414,485,1411,488,1394,483,1391,485,1375,485,1374,479,1363,477,1353,476,1346,483,1343,495,1334,497,1334,505,1329,512,1325,509,1314,507,1296,506,1293,504,1283,507,1271,507,1270,504,1251,505,1246,503,1232,504,1233,515,1237,525,1245,527,1249,531,1263,533,1266,542,1263,545,1255,545,1256,550,1255,565,1238,571,1232,576,1226,587,1217,597,1250,588,1271,590,1282,588,1290,591,1304,592,1324,597,1328,618,1338,626,1346,624,1355,627,1352,630,1363,636,1372,636,1377,633,1386,639,1385,649,1390,660,1398,662,1405,666,1403,672,1397,678,1400,681,1408,679,1421,681,1422,687,1419,691,1432,704,1431,711,1424,721,1432,729,1435,729,1443,734,1452,737,1475,738,1480,736,1491,740,1507,738,1508,735,1517,733,1519,728,1518,722,1523,717,1531,718,1535,713]]],["Oman","Asia",[[1062,333,1055,346,1040,380,1100,400,1113,440,1104,454,1104,461,1110,474,1109,479,1120,481,1115,485,1116,497,1120,499,1121,495,1128,500,1133,489,1144,478,1152,476,1172,473,1175,470,1181,463,1191,452,1196,450,1196,444,1187,430,1178,422,1169,408,1162,411,1157,405,1154,392,1156,380,1144,378,1133,372,1131,363,1125,359,1110,357,1105,352,1106,348,1101,341,1081,340,1072,335,1062,333]]],["Norway","Europe",[[412,1381,402,1380,406,1375,399,1371,405,1370,399,1367,368,1371,363,1371,364,1364,358,1359,347,1362,336,1358,332,1353,323,1349,328,1341,308,1330,310,1326,301,1323,291,1323,293,1317,290,1306,273,1292,282,1289,283,1283,279,1280,266,1281,253,1279,243,1272,240,1266,244,1260,242,1252,246,1246,243,1234,258,1227,254,1221,246,1220,252,1209,250,1202,239,1197,234,1192,236,1186,233,1179,228,1181,217,1184,211,1192,208,1190,209,1186,204,1180,194,1180,170,1166,163,1163,149,1160,140,1160,138,1163,131,1162,128,1165,114,1170,110,1175,112,1180,122,1177,118,1181,119,1186,126,1191,107,1183,103,1185,106,1193,115,1193,124,1197,115,1197,123,1205,130,1208,131,1203,136,1210,123,1207,110,1197,102,1193,104,1202,108,1203,104,1206,105,1211,101,1214,100,1221,120,1222,141,1222,151,1224,133,1224,107,1222,100,1225,100,1229,107,1230,99,1234,100,1238,109,1238,120,1236,123,1237,103,1239,103,1243,118,1248,122,1247,125,1252,135,1253,154,1252,151,1253,161,1255,136,1254,140,1259,151,1262,162,1262,172,1257,163,1263,172,1266,168,1271,177,1273,186,1271,194,1273,200,1268,215,1269,215,1273,227,1276,224,1278,226,1281,218,1278,219,1275,207,1271,198,1270,192,1276,211,1288,231,1295,226,1295,230,1300,243,1304,247,1313,256,1319,256,1322,273,1324,279,1326,262,1325,264,1333,272,1336,273,1338,282,1342,309,1345,289,1346,299,1351,309,1349,306,1355,296,1354,301,1359,312,1360,306,1361,320,1365,325,1358,328,1362,323,1366,328,1368,337,1367,351,1369,332,1369,333,1373,348,1376,354,1382,362,1383,362,1386,366,1390,372,1389,380,1391,384,1395,394,1396,393,1388,401,1398,408,1397,406,1391,410,1391,412,1398,423,1398,429,1400,439,1396,438,1400,427,1405,436,1405,454,1407,459,1406,465,1400,468,1405,481,1410,488,1414,485,1417,495,1420,505,1417,515,1417,505,1411,500,1404,501,1402,530,1418,535,1417,531,1413,532,1408,540,1410,544,1415,551,1417,545,1419,552,1422,568,1420,564,1414,563,1406,572,1415,582,1417,596,1413,601,1414,604,1411,612,1410,619,1405,599,1402,576,1403,592,1400,593,1396,603,1395,604,1397,617,1396,617,1391,605,1393,600,1388,588,1386,579,1380,577,1384,587,1389,583,1393,568,1396,558,1401,542,1398,531,1398,520,1393,515,1385,515,1380,507,1377,499,1372,477,1376,466,1373,448,1374,446,1377,432,1385,421,1384,421,1381,412,1381],[469,1416,461,1412,447,1410,440,1413,459,1414,469,1416],[304,1379,308,1376,304,1372,290,1373,291,1376,296,1376,301,1380,304,1379],[385,1401,392,1399,383,1396,376,1392,366,1391,367,1395,374,1398,384,1405,385,1401],[350,1392,360,1390,359,1384,350,1384,343,1381,339,1383,340,1387,350,1392],[315,1371,327,1378,330,1373,318,1368,307,1368,293,1364,285,1364,292,1368,302,1369,308,1372,311,1377,310,1381,318,1386,322,1384,316,1380,319,1375,315,1371],[432,1572,441,1572,446,1565,460,1565,469,1563,462,1560,474,1558,485,1558,498,1555,483,1553,477,1550,456,1546,449,1546,455,1551,421,1549,417,1551,424,1552,433,1558,424,1560,411,1567,407,1570,432,1572],[418,1605,431,1605,446,1601,449,1608,460,1609,466,1608,462,1604,474,1604,486,1607,492,1606,517,1603,537,1603,544,1598,520,1592,513,1588,495,1587,479,1584,458,1585,457,1588,438,1588,417,1588,394,1592,410,1593,416,1595,379,1595,365,1599,377,1601,358,1603,376,1604,387,1602,391,1603,387,1606,395,1605,392,1609,407,1608,418,1605],[336,1598,339,1599,352,1598,359,1594,353,1588,365,1592,376,1589,374,1585,382,1583,403,1583,415,1581,410,1580,428,1575,422,1574,395,1572,381,1566,380,1562,369,1561,365,1550,357,1550,343,1541,340,1536,341,1533,334,1532,311,1538,303,1542,287,1545,280,1549,281,1551,294,1551,298,1554,324,1556,341,1556,337,1558,321,1557,312,1557,292,1555,282,1555,276,1557,274,1561,314,1565,313,1566,336,1567,329,1570,336,1573,319,1570,308,1569,306,1576,298,1573,289,1573,289,1570,293,1568,282,1565,263,1565,253,1568,245,1572,235,1574,237,1577,231,1580,245,1578,238,1583,242,1585,232,1586,224,1583,215,1590,214,1595,217,1596,234,1596,246,1594,246,1596,255,1596,274,1597,276,1594,261,1594,251,1591,267,1592,268,1590,279,1587,281,1592,292,1596,301,1593,313,1585,326,1580,316,1594,322,1600,330,1600,336,1598],[225,1572,236,1569,242,1565,222,1569,213,1575,211,1578,219,1577,225,1572]]],["North Korea","Asia",[[2568,772,2561,766,2546,766,2540,765,2533,756,2527,758,2522,755,2515,760,2507,754,2500,759,2505,761,2494,763,2501,771,2506,773,2503,777,2508,786,2507,791,2496,795,2493,792,2487,800,2488,802,2498,809,2508,813,2515,817,2520,818,2530,827,2532,833,2538,836,2544,831,2563,828,2566,831,2561,840,2578,841,2586,848,2594,850,2598,860,2605,858,2611,851,2614,846,2609,846,2601,841,2595,834,2594,817,2587,815,2582,810,2574,806,2566,801,2559,800,2551,796,2551,789,2548,784,2556,782,2568,772]]],["Nigeria","Africa",[[272,274,281,262,284,248,290,246,293,242,291,230,278,223,271,212,268,203,265,201,263,191,259,189,256,178,252,172,248,172,245,166,240,152,235,145,237,142,232,138,231,134,223,129,221,134,212,141,210,138,203,140,196,135,193,131,181,120,179,116,176,104,171,95,165,98,166,91,153,90,151,93,140,88,122,86,112,93,108,103,108,108,97,121,89,127,83,128,54,127,55,134,54,157,55,181,61,182,66,196,71,198,72,206,77,212,74,222,70,228,72,234,73,235,73,251,79,256,83,269,88,273,96,275,105,275,110,277,128,272,136,262,141,260,156,267,162,266,175,258,192,256,199,263,204,265,219,267,228,267,249,262,253,267,267,273,272,274]]],["Niger","Africa",[[272,274,267,273,253,267,249,262,228,267,219,267,204,265,199,263,192,256,175,258,162,266,156,267,141,260,136,262,128,272,110,277,105,275,96,275,88,273,83,269,79,256,73,251,73,235,72,234,58,247,47,244,48,238,41,247,44,248,42,254,31,253,20,261,20,267,24,267,12,274,3,290,4,298,19,300,26,305,60,307,61,309,70,307,70,310,78,315,84,332,85,340,85,383,115,389,117,390,150,417,239,470,270,464,285,452,300,460,303,438,304,430,312,419,312,415,319,406,315,398,309,338,287,315,276,299,269,288,272,274]]],["Nicaragua","North America",[[-1663,300,-1666,296,-1664,287,-1668,280,-1671,266,-1670,248,-1672,253,-1675,250,-1674,240,-1677,237,-1673,233,-1677,226,-1673,218,-1676,215,-1683,216,-1687,220,-1694,221,-1698,219,-1712,224,-1715,221,-1719,227,-1729,235,-1735,243,-1753,258,-1747,260,-1741,260,-1734,266,-1735,275,-1727,275,-1721,281,-1716,277,-1707,284,-1700,295,-1697,296,-1691,293,-1677,296,-1671,300,-1663,300]]],["New Zealand","Oceania",[[3462,-826,3475,-820,3486,-820,3482,-830,3486,-835,3471,-850,3464,-860,3458,-862,3455,-867,3456,-872,3461,-874,3461,-878,3455,-876,3444,-878,3429,-883,3425,-890,3423,-900,3414,-914,3416,-917,3408,-919,3394,-931,3382,-933,3368,-932,3364,-927,3357,-927,3354,-924,3347,-925,3335,-924,3338,-919,3333,-921,3330,-916,3339,-915,3335,-911,3338,-906,3345,-906,3341,-902,3367,-882,3376,-880,3397,-869,3421,-854,3425,-848,3430,-836,3437,-833,3440,-829,3443,-819,3453,-810,3455,-815,3460,-817,3462,-826],[3363,-937,3365,-941,3350,-945,3356,-938,3356,-934,3363,-937],[3465,-699,3477,-701,3486,-705,3492,-716,3488,-715,3496,-726,3494,-737,3506,-740,3508,-744,3511,-743,3509,-730,3518,-739,3521,-752,3535,-758,3547,-760,3560,-751,3571,-754,3568,-759,3565,-771,3560,-774,3558,-785,3556,-782,3548,-782,3539,-787,3542,-793,3537,-803,3528,-813,3520,-824,3506,-832,3503,-828,3498,-829,3493,-826,3503,-812,3505,-806,3500,-799,3491,-796,3487,-793,3479,-790,3476,-783,3488,-779,3492,-776,3494,-765,3499,-756,3492,-742,3499,-742,3496,-739,3489,-739,3484,-730,3488,-732,3488,-725,3478,-720,3479,-724,3462,-704,3464,-700,3454,-689,3459,-691,3465,-699]]],["Netherlands","Europe",[[120,1015,113,1017,117,1023,110,1026,95,1030,84,1028,76,1028,69,1031,84,1032,79,1036,90,1046,94,1056,107,1062,111,1065,121,1068,136,1069,144,1066,144,1060,140,1053,135,1053,135,1049,141,1048,134,1042,135,1038,119,1035,124,1030,123,1023,118,1020,120,1015]]],["Nepal","Asia",[[1762,557,1763,555,1760,543,1763,534,1761,529,1746,527,1740,531,1734,529,1727,531,1715,533,1711,537,1706,535,1694,541,1692,546,1682,550,1677,548,1669,549,1666,547,1655,550,1640,558,1637,557,1626,564,1623,567,1610,573,1608,572,1601,577,1605,588,1611,598,1620,603,1625,602,1628,607,1641,607,1643,602,1657,594,1663,592,1672,584,1682,584,1685,578,1694,572,1703,572,1702,566,1714,566,1719,559,1722,562,1728,559,1731,562,1743,557,1762,557]]],["Namibia","Africa",[[468,-353,485,-350,499,-351,505,-356,498,-356,491,-361,487,-360,472,-369,466,-361,462,-360,440,-364,420,-366,419,-440,400,-440,400,-496,400,-569,393,-570,385,-576,385,-578,366,-578,349,-574,348,-567,341,-561,339,-561,334,-570,329,-572,314,-559,307,-548,303,-536,303,-532,299,-526,297,-515,297,-501,290,-484,289,-466,288,-459,290,-454,286,-444,279,-435,269,-418,263,-404,261,-401,249,-379,242,-371,236,-360,235,-345,240,-343,251,-344,262,-339,268,-340,279,-348,368,-348,379,-356,408,-358,415,-360,428,-360,468,-353]]],["Mozambique","Africa",[[626,-448,629,-446,647,-427,650,-414,653,-410,660,-397,656,-388,657,-381,654,-377,658,-374,660,-366,659,-345,658,-338,659,-334,645,-329,639,-329,634,-324,625,-320,609,-320,608,-313,605,-300,613,-296,664,-280,673,-291,687,-288,690,-292,691,-306,685,-318,688,-324,706,-342,703,-331,707,-323,715,-321,718,-298,717,-293,705,-278,697,-270,691,-267,690,-253,687,-244,693,-232,699,-232,713,-232,716,-229,724,-233,730,-234,737,-231,747,-234,757,-230,758,-226,764,-226,770,-228,776,-225,786,-222,800,-216,809,-209,812,-213,811,-221,808,-227,811,-240,810,-250,812,-253,809,-260,811,-260,811,-269,813,-291,816,-289,817,-296,812,-302,811,-309,802,-320,797,-329,785,-336,782,-339,763,-345,745,-355,727,-376,722,-377,713,-383,707,-390,699,-396,695,-396,694,-408,700,-416,703,-428,705,-433,708,-449,710,-442,710,-453,711,-459,707,-476,711,-476,709,-483,703,-491,692,-496,667,-505,656,-513,652,-520,657,-525,659,-522,658,-537,642,-537,641,-520,639,-519,640,-513,640,-489,636,-478,631,-470,626,-448]]],["Morocco","Africa",[[-44,702,-36,695,-35,689,-34,666,-30,658,-21,649,-26,642,-49,643,-59,641,-60,637,-77,633,-77,624,-72,621,-86,614,-99,609,-109,599,-116,597,-130,596,-133,591,-142,593,-154,587,-173,574,-174,553,-176,553,-176,542,-188,542,-195,537,-205,537,-211,540,-218,540,-228,538,-227,533,-234,522,-241,521,-249,497,-261,488,-266,480,-278,474,-281,467,-284,446,-293,437,-297,429,-315,430,-335,429,-340,428,-339,438,-334,445,-327,452,-324,462,-316,475,-318,477,-301,491,-297,497,-296,508,-288,525,-272,535,-264,553,-259,558,-240,563,-229,568,-222,574,-210,581,-197,596,-193,602,-193,609,-198,614,-196,628,-194,634,-187,642,-185,651,-172,664,-166,667,-151,673,-138,679,-127,696,-118,716,-106,718,-107,715,-97,706,-87,703,-74,706,-64,705,-59,708,-57,703,-44,702]]],["W. Sahara","Africa",[[-174,553,-174,546,-174,520,-240,520,-240,469,-252,465,-261,460,-263,455,-262,450,-260,427,-339,427,-341,416,-340,428,-335,429,-315,430,-297,429,-293,437,-284,446,-281,467,-278,474,-266,480,-261,488,-249,497,-241,521,-234,522,-227,533,-228,538,-218,540,-211,540,-205,537,-195,537,-188,542,-176,542,-176,553,-174,553]]],["Montenegro","Europe",[[384,871,391,864,407,858,407,857,401,855,401,851,396,850,393,853,386,843,387,837,378,845,370,849,369,851,371,853,369,859,372,861,379,870,384,871]]],["Mongolia","Asia",[[1756,983,1762,985,1764,989,1780,989,1785,993,1793,994,1793,998,1800,1001,1813,1004,1820,1008,1827,1009,1836,1014,1844,1014,1847,1017,1853,1014,1859,1016,1862,1012,1885,1011,1887,1004,1892,1000,1902,999,1917,1000,1926,998,1940,998,1944,995,1962,1002,1966,1011,1961,1013,1957,1020,1959,1027,1967,1034,1973,1036,1978,1042,1998,1035,2009,1035,2028,1029,2042,1027,2046,1012,2054,1008,2073,1003,2084,1003,2089,1006,2108,1009,2124,1006,2134,1006,2145,1000,2159,998,2161,992,2172,986,2185,987,2204,983,2217,983,2227,987,2242,988,2261,992,2263,996,2272,1000,2286,1005,2295,1005,2305,999,2314,998,2323,1000,2334,996,2319,974,2316,965,2310,963,2311,959,2318,954,2325,957,2335,957,2347,953,2355,960,2370,960,2394,943,2398,937,2394,932,2383,933,2377,935,2366,934,2353,930,2348,931,2347,927,2337,928,2331,926,2324,918,2325,916,2314,909,2290,907,2281,899,2272,895,2252,898,2248,901,2238,901,2232,897,2228,887,2237,879,2239,874,2231,870,2220,867,2208,855,2189,849,2174,848,2163,849,2135,846,2104,835,2100,832,2090,833,2090,838,2074,835,2061,840,2039,844,2034,849,2000,854,1989,851,1944,856,1928,854,1926,859,1918,864,1911,879,1907,880,1907,886,1894,887,1884,893,1879,893,1873,898,1856,901,1849,900,1832,902,1818,904,1813,911,1814,915,1820,921,1818,925,1821,931,1817,939,1810,946,1806,954,1801,958,1796,957,1791,960,1781,960,1772,964,1770,968,1760,971,1761,975,1755,978,1756,983]]],["Moldova","Europe",[[532,965,537,968,545,967,551,970,569,962,575,962,582,960,584,955,583,949,591,945,591,939,598,937,599,931,603,928,597,927,583,931,579,928,579,921,570,913,570,910,564,909,562,919,565,933,561,940,557,942,547,953,540,963,532,965]]],["Mexico","North America",[[-2343,651,-2294,654,-2297,650,-2221,627,-2164,627,-2164,636,-2129,635,-2110,620,-2100,613,-2094,603,-2090,594,-2082,588,-2065,580,-2058,584,-2055,593,-2045,597,-2031,596,-2013,581,-2006,567,-1995,555,-1990,551,-1989,541,-1982,529,-1966,522,-1956,521,-1947,517,-1943,519,-1944,512,-1950,500,-1953,488,-1955,466,-1955,459,-1957,452,-1953,432,-1942,412,-1929,397,-1926,387,-1920,381,-1916,375,-1904,374,-1896,370,-1891,363,-1884,364,-1871,369,-1858,369,-1854,372,-1840,374,-1836,369,-1831,369,-1825,372,-1829,378,-1815,387,-1814,395,-1810,398,-1810,411,-1807,420,-1796,426,-1778,428,-1763,432,-1745,429,-1743,432,-1736,428,-1737,418,-1744,410,-1749,402,-1749,398,-1754,393,-1749,392,-1753,385,-1750,386,-1757,365,-1761,370,-1761,377,-1766,369,-1770,369,-1776,359,-1783,359,-1783,356,-1820,356,-1820,345,-1828,345,-1814,334,-1808,328,-1809,321,-1835,321,-1844,306,-1842,301,-1845,291,-1856,303,-1878,321,-1893,324,-1898,328,-1909,320,-1924,314,-1930,313,-1944,318,-1955,319,-1963,324,-1970,326,-1975,331,-1994,334,-2001,338,-2017,344,-2032,353,-2037,358,-2054,361,-2069,367,-2078,377,-2099,386,-2110,400,-2113,408,-2105,412,-2110,416,-2105,422,-2104,430,-2109,432,-2113,440,-2113,447,-2116,453,-2128,464,-2142,480,-2159,492,-2164,499,-2161,501,-2175,508,-2181,510,-2178,515,-2184,512,-2188,515,-2188,521,-2184,526,-2190,534,-2195,534,-2199,542,-2210,546,-2212,553,-2211,557,-2222,559,-2229,568,-2234,569,-2243,580,-2244,585,-2255,600,-2256,606,-2262,616,-2261,624,-2272,627,-2279,633,-2283,630,-2299,638,-2296,633,-2298,623,-2295,619,-2291,600,-2277,589,-2270,579,-2264,576,-2262,570,-2257,568,-2255,557,-2247,550,-2244,544,-2240,542,-2237,534,-2236,538,-2231,534,-2227,523,-2226,516,-2221,511,-2214,496,-2213,487,-2207,482,-2205,487,-2200,483,-2188,470,-2189,464,-2198,458,-2202,460,-2207,472,-2213,475,-2221,482,-2228,487,-2241,497,-2243,501,-2241,510,-2244,518,-2248,524,-2260,532,-2263,539,-2265,536,-2272,534,-2277,539,-2289,544,-2291,549,-2301,557,-2291,556,-2286,557,-2283,553,-2284,560,-2281,569,-2283,572,-2300,588,-2313,595,-2316,599,-2316,606,-2320,608,-2321,616,-2326,619,-2327,624,-2333,631,-2332,637,-2337,640,-2343,651]]],["Mauritania","Africa",[[-246,296,-257,305,-260,310,-265,314,-267,319,-271,323,-277,323,-286,332,-300,334,-315,330,-325,331,-329,324,-331,317,-329,332,-322,351,-321,358,-322,370,-324,380,-330,387,-326,396,-324,405,-329,413,-332,413,-338,422,-341,416,-339,427,-260,427,-262,450,-263,455,-261,460,-252,465,-240,469,-240,520,-174,520,-174,546,-110,508,-96,500,-132,500,-113,331,-107,326,-110,310,-184,310,-199,307,-214,308,-218,303,-230,313,-235,309,-237,300,-242,295,-246,296]]],["Mali","Africa",[[-228,248,-228,259,-233,267,-237,266,-241,273,-239,277,-240,284,-245,289,-246,296,-242,295,-237,300,-235,309,-230,313,-218,303,-214,308,-199,307,-184,310,-110,310,-107,326,-113,331,-132,500,-96,500,-90,496,23,422,23,416,32,411,34,408,44,405,48,401,57,399,64,396,65,388,62,383,68,380,85,383,85,340,84,332,78,315,70,310,70,307,61,309,60,307,26,305,19,300,4,298,-5,301,-15,301,-21,296,-34,290,-39,289,-42,283,-49,285,-57,279,-58,274,-64,273,-66,266,-72,264,-81,268,-87,262,-85,256,-90,253,-89,247,-96,241,-106,237,-105,230,-106,224,-110,221,-110,209,-117,208,-121,204,-125,206,-125,214,-128,211,-133,213,-134,207,-139,204,-147,205,-153,209,-160,203,-165,210,-167,220,-173,221,-168,228,-176,233,-176,238,-181,248,-188,249,-187,245,-196,241,-206,244,-214,238,-219,244,-226,240,-230,244,-228,248]]],["Malaysia","Asia",[[2002,129,2004,133,2016,129,2021,125,2020,115,2022,113,2031,118,2037,116,2042,125,2047,123,2051,117,2060,110,2068,97,2069,88,2067,75,2069,70,2069,59,2076,52,2084,34,2086,28,2074,29,2070,27,2067,31,2055,37,2043,45,2036,51,2026,58,2026,65,2014,79,2012,93,2007,112,2007,120,2002,129],[2352,83,2342,87,2318,87,2311,79,2311,69,2309,61,2302,57,2303,50,2296,45,2297,40,2291,29,2278,29,2272,25,2260,29,2259,31,2250,31,2244,29,2242,23,2235,20,2219,20,2210,17,2193,32,2191,38,2193,41,2200,34,2207,34,2222,28,2225,43,2225,49,2229,48,2229,53,2235,57,2255,61,2261,64,2269,75,2278,85,2281,92,2292,80,2297,88,2295,94,2301,98,2302,88,2307,88,2303,98,2311,102,2308,108,2312,112,2316,111,2323,123,2330,130,2335,140,2336,132,2343,139,2346,134,2353,129,2352,119,2360,121,2362,117,2369,115,2372,112,2384,108,2383,102,2373,99,2365,100,2364,97,2372,89,2360,85,2355,87,2352,83]]],["Malawi","Africa",[[664,-280,660,-280,653,-272,659,-264,660,-253,668,-250,665,-242,665,-231,668,-223,665,-218,673,-212,671,-205,666,-201,664,-193,660,-192,658,-188,668,-192,679,-193,680,-190,690,-199,693,-214,692,-221,699,-232,693,-232,687,-244,690,-253,691,-267,697,-270,705,-278,717,-293,718,-298,715,-321,707,-323,703,-331,706,-342,688,-324,685,-318,691,-306,690,-292,687,-288,673,-291,664,-280]]],["Madagascar","Africa",[[991,-249,999,-261,1004,-281,1005,-295,1010,-308,1004,-319,1000,-316,998,-309,993,-311,994,-322,997,-325,995,-336,991,-341,989,-347,990,-353,987,-367,981,-382,972,-409,967,-427,959,-448,951,-477,944,-496,935,-503,923,-505,910,-511,902,-511,896,-507,887,-505,881,-500,877,-491,874,-487,873,-475,874,-471,871,-462,868,-458,865,-448,865,-441,870,-427,877,-422,878,-417,885,-408,888,-398,889,-389,885,-381,885,-375,881,-366,880,-348,888,-334,890,-324,898,-323,904,-319,912,-320,914,-316,927,-314,929,-310,938,-305,941,-309,942,-303,949,-294,951,-300,955,-293,955,-287,960,-279,958,-275,961,-272,965,-274,976,-265,978,-257,976,-249,984,-242,991,-249]]],["Macedonia","Europe",[[431,845,445,847,447,846,457,840,460,834,458,827,450,822,439,822,432,817,419,817,415,818,410,825,409,830,411,837,421,843,426,842,431,845]]],["Luxembourg","Europe",[[122,1002,123,999,130,996,127,989,116,991,115,998,120,1003,122,1002]]],["Lithuania","Europe",[[455,1087,454,1090,457,1097,451,1101,441,1101,425,1105,421,1121,433,1126,442,1128,458,1128,482,1125,498,1128,501,1124,512,1123,526,1115,532,1113,529,1107,535,1106,532,1103,526,1103,517,1098,511,1087,495,1079,470,1079,467,1084,455,1087]]],["Libya","Africa",[[190,605,198,608,204,616,205,621,202,629,217,642,230,648,230,664,246,657,255,656,266,658,285,654,290,650,304,648,307,643,310,633,314,629,322,625,336,624,347,622,364,616,379,606,386,606,394,610,400,616,403,622,399,636,402,644,407,649,421,656,429,656,433,659,444,658,462,652,462,647,466,644,476,643,483,640,494,640,501,638,503,633,497,627,500,616,494,604,500,584,500,440,500,400,480,400,480,390,320,469,300,460,285,452,270,464,239,470,230,486,214,491,209,490,205,492,201,501,200,507,189,521,190,527,197,531,198,537,195,547,198,556,196,571,197,579,193,593,186,602,190,605]]],["Liberia","Africa",[[-230,138,-225,145,-213,155,-211,161,-208,163,-206,170,-195,171,-190,167,-187,154,-189,148,-182,144,-178,145,-173,154,-170,151,-166,141,-167,136,-172,130,-164,126,-158,125,-156,120,-149,117,-148,111,-152,96,-151,87,-165,92,-183,101,-206,122,-216,126,-217,129,-226,134,-230,138]]],["Lesotho","Africa",[[575,-602,568,-603,560,-613,555,-612,548,-606,541,-593,546,-590,555,-579,573,-572,586,-582,588,-585,582,-598,575,-602]]],["Lebanon","Asia",[[720,693,729,692,732,684,722,677,717,669,708,661,702,662,713,685,720,693]]],["Latvia","Europe",[[532,1113,526,1115,512,1123,501,1124,498,1128,482,1125,458,1128,442,1128,433,1126,421,1121,421,1136,427,1140,429,1146,435,1151,451,1154,463,1146,466,1142,473,1139,486,1143,488,1147,486,1157,502,1161,520,1157,531,1151,539,1152,547,1151,557,1145,553,1137,556,1137,562,1131,563,1123,558,1122,552,1116,541,1117,532,1113]]],["Laos","Asia",[[2043,448,2052,438,2054,433,2059,434,2057,425,2062,418,2073,414,2081,419,2092,413,2087,409,2092,407,2099,400,2091,392,2081,393,2078,387,2094,376,2103,373,2102,369,2109,363,2114,355,2130,339,2131,333,2135,329,2148,321,2144,317,2147,311,2153,305,2150,300,2150,294,2142,288,2136,286,2130,292,2120,287,2122,281,2118,279,2111,283,2107,282,2104,287,2110,291,2111,299,2110,307,2112,314,2108,320,2101,323,2095,333,2096,346,2089,354,2081,364,2070,368,2066,368,2061,361,2054,358,2043,364,2022,350,2018,352,2022,361,2021,368,2026,380,2024,391,2019,392,2013,390,2008,395,2011,402,2007,407,2002,406,2005,415,2010,418,2015,426,2023,431,2024,424,2035,423,2035,437,2030,445,2033,449,2043,448]]],["Kyrgyzstan","Asia",[[1419,805,1428,806,1434,803,1443,809,1447,808,1462,816,1453,817,1443,823,1438,824,1433,831,1428,823,1416,825,1413,829,1409,828,1404,831,1417,840,1425,843,1419,845,1418,847,1425,855,1436,856,1446,855,1470,848,1468,852,1471,860,1484,865,1496,860,1513,856,1516,859,1530,858,1539,859,1560,857,1571,857,1583,856,1590,849,1598,848,1604,844,1604,841,1586,836,1567,827,1562,822,1552,820,1540,821,1536,820,1530,809,1514,806,1512,812,1505,810,1497,810,1497,807,1488,803,1480,801,1477,795,1478,792,1473,789,1465,787,1453,788,1445,784,1441,787,1436,786,1429,792,1415,788,1412,791,1392,791,1386,790,1386,799,1399,804,1409,801,1419,805]]],["Kuwait","Asia",[[969,571,953,571,949,580,931,582,938,591,943,600,953,602,960,600,963,591,959,592,954,588,961,587,969,571]]],["Kosovo","Europe",[[407,857,415,865,421,862,428,855,435,853,431,845,426,842,421,843,411,837,410,844,401,851,401,855,407,857]]],["Kenya","Africa",[[678,-20,679,3,683,12,690,21,696,25,699,33,698,50,695,56,689,63,689,72,683,76,680,84,705,110,715,107,715,96,722,89,738,88,762,73,790,69,797,77,815,85,824,79,838,80,827,64,819,56,820,-17,830,-31,831,-34,828,-37,818,-40,818,-44,813,-51,804,-54,802,-65,797,-72,790,-90,784,-94,756,-73,752,-69,753,-61,680,-20,678,-20]]],["Kazakhstan","Asia",[[1419,845,1412,841,1408,842,1402,836,1393,833,1381,827,1372,818,1372,813,1366,813,1361,816,1362,821,1359,824,1336,823,1333,825,1330,840,1320,840,1322,860,1316,858,1310,866,1298,874,1289,871,1264,873,1240,870,1223,883,1220,888,1173,910,1169,911,1120,900,1120,826,1111,825,1105,829,1098,838,1082,847,1065,844,1057,841,1050,836,1049,842,1052,849,1052,855,1039,857,1032,863,1026,863,1026,870,1017,884,1005,888,1008,892,1017,893,1024,890,1031,891,1021,896,1021,900,1028,907,1051,908,1064,907,1055,911,1063,924,1062,931,1063,933,1058,939,1050,940,1042,937,1033,940,1024,942,1008,938,1000,933,987,930,985,927,972,931,971,935,979,935,971,946,962,955,950,956,946,955,942,959,940,966,933,968,934,976,940,982,936,987,940,997,946,1001,947,1005,954,1008,964,999,969,997,977,1000,972,1012,976,1012,986,1017,990,1022,1005,1026,1016,1035,1023,1033,1027,1029,1032,1030,1040,1033,1047,1034,1051,1030,1067,1030,1081,1022,1093,1013,1093,1020,1111,1012,1116,1012,1130,1020,1140,1021,1149,1018,1157,1022,1167,1021,1178,1014,1189,1012,1190,1010,1196,1012,1200,1017,1206,1014,1219,1014,1228,1017,1232,1025,1227,1029,1209,1033,1201,1040,1213,1043,1220,1048,1216,1055,1221,1059,1239,1059,1240,1062,1224,1066,1225,1069,1231,1070,1220,1072,1223,1079,1227,1081,1239,1079,1261,1082,1264,1083,1280,1085,1289,1088,1303,1087,1310,1092,1324,1093,1354,1097,1365,1101,1380,1108,1390,1107,1404,1103,1415,1106,1418,1103,1424,1092,1422,1084,1427,1083,1445,1085,1448,1079,1452,1083,1474,1079,1468,1076,1467,1069,1477,1072,1487,1070,1489,1073,1501,1077,1513,1082,1537,1089,1533,1083,1528,1083,1531,1079,1554,1068,1570,1053,1589,1030,1600,1016,1608,1019,1609,1024,1618,1026,1623,1024,1621,1019,1628,1019,1629,1015,1650,1015,1655,1018,1667,1020,1679,1016,1686,1005,1700,1001,1704,993,1724,990,1732,995,1732,992,1746,982,1735,980,1734,974,1731,971,1715,968,1710,958,1713,945,1710,941,1696,937,1693,939,1680,939,1664,944,1660,941,1646,912,1652,909,1650,902,1640,903,1634,907,1617,903,1601,900,1600,896,1609,895,1607,889,1607,882,1610,878,1616,863,1608,861,1611,857,1603,853,1604,844,1598,848,1590,849,1583,856,1571,857,1560,857,1539,859,1530,858,1516,859,1513,856,1496,860,1484,865,1471,860,1468,852,1470,848,1446,855,1436,856,1425,855,1418,847,1419,845]]],["Jordan","Asia",[[716,655,727,648,736,646,775,667,781,650,785,647,783,643,780,640,739,630,760,610,753,606,749,600,735,597,730,590,720,584,699,587,699,591,703,603,703,608,709,623,709,630,711,635,711,648,711,653,716,655]]],["Japan","Asia",[[2876,882,2890,879,2896,879,2907,887,2902,875,2907,866,2917,868,2910,864,2893,859,2884,859,2872,852,2865,840,2850,845,2837,852,2828,851,2820,847,2814,851,2810,851,2806,847,2823,836,2813,836,2808,830,2803,828,2800,832,2802,838,2796,848,2798,853,2802,855,2810,861,2808,866,2826,864,2828,873,2833,880,2836,894,2832,903,2833,908,2839,910,2854,896,2866,888,2876,882],[2624,672,2632,673,2634,670,2631,665,2638,665,2640,657,2635,652,2629,638,2627,628,2621,629,2622,625,2614,620,2616,625,2613,634,2611,629,2612,624,2604,626,2606,632,2604,635,2604,642,2609,646,2613,652,2608,662,2603,662,2604,657,2595,651,2597,655,2592,665,2593,667,2607,673,2610,677,2619,677,2624,672],[2687,685,2693,685,2695,676,2688,672,2684,665,2679,669,2673,670,2666,667,2660,657,2653,655,2650,658,2650,666,2648,669,2642,667,2653,674,2656,680,2660,682,2663,679,2672,680,2674,685,2681,687,2687,685],[2825,827,2829,828,2828,822,2829,812,2836,806,2840,796,2838,782,2833,780,2829,768,2822,767,2819,759,2821,749,2819,740,2813,730,2812,721,2817,714,2809,710,2807,704,2798,698,2797,706,2802,711,2797,713,2793,708,2793,703,2785,706,2778,693,2775,694,2776,699,2772,702,2764,692,2751,693,2741,692,2745,695,2738,696,2737,701,2731,694,2738,689,2737,686,2727,684,2718,671,2709,671,2704,678,2702,686,2708,690,2707,693,2701,693,2695,695,2684,694,2679,691,2663,686,2653,685,2648,687,2645,685,2643,677,2635,681,2625,679,2618,680,2620,688,2627,688,2637,695,2658,710,2668,709,2684,711,2704,715,2707,711,2714,710,2722,715,2720,720,2734,735,2734,744,2737,748,2746,750,2739,743,2740,737,2747,735,2750,739,2766,744,2774,751,2778,757,2788,763,2792,772,2796,778,2801,788,2801,795,2795,798,2800,806,2798,812,2806,817,2808,825,2813,824,2814,818,2822,818,2824,825,2816,823,2819,830,2825,827]]],["Jamaica","North America",[[-1545,369,-1538,368,-1527,363,-1524,358,-1530,357,-1537,359,-1544,354,-1547,357,-1555,358,-1561,364,-1566,364,-1564,369,-1557,370,-1545,369]]],["Italy","Europe",[[140,919,151,920,156,918,167,929,169,925,179,917,185,926,185,930,191,926,199,927,204,932,209,931,209,937,221,936,223,939,235,940,243,942,248,934,274,930,268,925,273,924,270,921,271,917,278,912,274,912,273,915,264,915,261,913,245,909,244,905,250,899,245,894,248,884,254,880,270,872,274,868,280,854,284,850,297,841,303,839,319,839,323,835,318,832,320,829,342,821,359,813,367,807,370,802,367,796,362,799,357,806,350,806,344,810,339,809,331,797,332,793,342,788,343,780,335,778,331,774,331,768,326,765,321,759,314,759,313,764,316,766,319,774,324,775,320,787,314,800,306,801,299,805,300,808,295,813,287,812,289,815,282,817,275,825,262,825,253,829,233,846,226,848,214,859,206,870,205,877,201,880,186,886,175,888,171,887,162,878,150,875,154,882,147,883,138,887,137,890,141,894,133,902,142,905,143,908,136,914,140,919],[312,764,305,756,302,749,306,740,302,734,290,736,283,742,278,742,258,751,254,751,249,756,255,764,258,761,263,764,274,760,290,761,297,763,312,764],[193,818,196,811,193,805,194,802,192,787,190,783,181,785,178,778,173,779,168,784,168,790,171,797,168,798,169,806,164,813,164,818,171,817,185,825,192,820,193,818]]],["Israel","Asia",[[717,669,718,659,716,655,711,653,711,648,704,651,699,643,700,638,704,635,699,632,697,628,709,630,709,623,703,608,703,603,699,591,698,590,693,604,685,624,690,632,694,638,702,662,708,661,717,669]]],["Palestine","Asia",[[711,648,711,635,709,630,697,628,699,632,704,635,700,638,699,643,704,651,711,648]]],["Ireland","Europe",[[-144,1102,-155,1092,-162,1088,-157,1084,-147,1082,-141,1088,-133,1081,-124,1082,-127,1080,-123,1072,-121,1059,-124,1051,-129,1047,-126,1045,-151,1042,-153,1040,-176,1032,-186,1030,-197,1030,-192,1034,-202,1032,-195,1036,-202,1035,-208,1037,-199,1043,-208,1043,-203,1046,-195,1045,-198,1048,-193,1051,-176,1054,-198,1051,-190,1056,-186,1062,-179,1064,-189,1065,-196,1068,-202,1068,-202,1071,-194,1072,-198,1075,-192,1078,-198,1077,-197,1082,-201,1085,-186,1086,-171,1085,-172,1087,-163,1093,-175,1094,-168,1098,-165,1103,-151,1104,-145,1107,-139,1105,-144,1102]]],["Iraq","Asia",[[847,742,855,747,870,745,883,746,886,740,892,744,895,743,901,731,905,727,907,720,914,717,923,716,919,710,923,703,914,696,909,688,911,683,908,679,915,672,918,672,923,665,922,659,928,659,942,649,947,648,957,636,954,628,954,620,960,620,960,609,968,605,971,599,960,600,953,602,943,600,938,591,931,582,927,581,894,584,857,610,842,622,807,639,783,643,785,647,781,650,775,667,814,687,820,689,824,695,824,706,827,713,825,721,828,730,836,732,847,742]]],["Iran","Asia",[[1078,747,1084,747,1095,750,1102,758,1112,762,1125,761,1129,765,1144,764,1147,760,1162,756,1169,753,1176,754,1186,750,1191,744,1199,741,1207,733,1222,733,1223,731,1225,712,1223,702,1219,693,1215,690,1218,686,1213,686,1210,682,1210,673,1218,670,1211,663,1217,645,1216,633,1217,630,1233,628,1236,621,1236,617,1217,597,1226,587,1232,576,1238,571,1255,565,1256,550,1255,545,1263,545,1266,542,1263,533,1249,531,1245,527,1237,525,1233,515,1232,504,1228,502,1213,506,1192,508,1189,510,1181,508,1176,511,1164,512,1147,516,1142,527,1140,538,1136,542,1127,544,1113,540,1098,531,1093,530,1085,534,1074,535,1069,539,1054,546,1050,552,1041,556,1033,557,1026,563,1018,581,1014,583,1013,588,1003,598,1001,604,991,601,981,606,985,609,980,610,978,602,971,599,968,605,960,609,960,620,954,620,954,628,957,636,947,648,942,649,928,659,922,659,923,665,918,672,915,672,908,679,911,683,909,688,914,696,923,703,919,710,923,716,914,717,907,720,905,727,901,731,895,743,891,749,891,755,884,758,889,767,886,767,885,777,880,788,888,788,892,795,896,793,904,784,911,779,922,778,930,778,937,783,955,793,960,794,966,788,963,786,965,780,960,776,972,768,977,769,979,758,982,753,989,750,1003,748,1011,740,1022,735,1035,732,1044,732,1067,737,1079,736,1078,747]]],["Indonesia","Asia",[[1950,29,1959,19,1958,13,1954,12,1942,29,1950,29],[1983,-36,1977,-33,1972,-24,1974,-19,1977,-18,1985,-33,1983,-36],[2333,-172,2328,-179,2318,-177,2322,-175,2321,-169,2328,-164,2335,-168,2333,-172],[2309,-163,2314,-168,2307,-172,2304,-176,2297,-169,2292,-168,2290,-162,2300,-163,2303,-161,2309,-163],[2121,-33,2127,-49,2136,-51,2132,-58,2133,-61,2120,-57,2116,-44,2103,-41,2112,-31,2118,-30,2121,-33],[2464,-91,2461,-95,2460,-104,2464,-105,2456,-113,2452,-111,2455,-104,2457,-92,2459,-89,2464,-91],[2453,-105,2446,-106,2448,-101,2447,-95,2454,-92,2455,-99,2453,-105],[2164,-60,2160,-64,2152,-64,2153,-51,2161,-52,2166,-57,2164,-60],[2708,-13,2718,-15,2727,-22,2722,-24,2717,-22,2708,-13],[2709,-32,2724,-33,2738,-36,2729,-38,2710,-33,2709,-32],[2616,0,2626,-3,2627,-6,2620,-7,2612,-2,2614,-6,2605,-4,2606,-2,2616,0],[2563,-33,2551,-35,2548,-33,2553,-27,2563,-33],[2499,-34,2506,-36,2488,-40,2488,-34,2499,-34],[2626,-160,2622,-157,2625,-149,2633,-142,2634,-149,2626,-160],[2536,-153,2529,-159,2522,-158,2516,-160,2519,-153,2524,-154,2532,-151,2536,-153],[1930,105,1937,105,1949,105,1958,98,1965,88,1966,82,1976,75,1983,72,1995,64,2009,45,2018,39,2017,45,2021,45,2030,34,2036,32,2043,25,2045,20,2049,16,2057,14,2061,10,2056,5,2067,10,2073,6,2076,1,2069,-4,2069,-11,2074,-18,2087,-21,2090,-36,2097,-42,2093,-48,2095,-51,2101,-47,2112,-50,2121,-62,2117,-72,2119,-78,2117,-83,2118,-100,2116,-114,2112,-116,2107,-111,2102,-115,2093,-110,2092,-118,2081,-108,2077,-102,2058,-89,2051,-83,2043,-72,2032,-63,2026,-55,2022,-52,2017,-43,2017,-39,2010,-26,2006,-17,1997,-6,1992,2,1983,7,1976,30,1971,38,1954,47,1952,57,1948,60,1939,72,1929,76,1910,95,1904,106,1905,111,1913,112,1923,106,1930,105],[2456,-172,2442,-175,2433,-178,2428,-176,2421,-179,2411,-176,2402,-176,2398,-177,2396,-174,2398,-169,2405,-166,2412,-165,2430,-172,2439,-169,2445,-173,2457,-166,2460,-167,2456,-172],[2400,-188,2406,-193,2411,-194,2417,-201,2409,-206,2403,-204,2392,-195,2382,-194,2379,-190,2384,-188,2400,-188],[2365,-166,2372,-166,2374,-168,2380,-167,2383,-173,2370,-177,2368,-173,2364,-177,2341,-182,2336,-180,2337,-171,2343,-167,2351,-169,2356,-174,2365,-172,2356,-167,2355,-163,2362,-162,2365,-166],[2498,20,2489,9,2475,6,2465,7,2462,10,2437,9,2429,10,2420,9,2409,10,2404,5,2400,-4,2402,-13,2410,-21,2413,-27,2421,-28,2430,-17,2439,-19,2446,-15,2458,-15,2463,-11,2468,-13,2468,-20,2461,-17,2456,-19,2450,-27,2434,-37,2427,-39,2437,-47,2442,-55,2446,-58,2448,-64,2445,-72,2458,-82,2458,-87,2444,-90,2438,-97,2432,-95,2430,-92,2432,-82,2426,-78,2418,-71,2421,-64,2421,-55,2413,-53,2407,-57,2405,-61,2409,-74,2407,-82,2408,-95,2406,-103,2409,-112,2399,-112,2394,-114,2388,-108,2392,-88,2392,-81,2388,-69,2380,-71,2377,-68,2376,-55,2382,-50,2386,-39,2386,-28,2390,-18,2394,-14,2397,-17,2394,-2,2401,14,2406,20,2412,17,2418,26,2428,25,2432,21,2449,20,2458,17,2466,19,2477,17,2486,20,2500,34,2505,30,2498,20],[2147,-120,2153,-124,2166,-125,2174,-136,2209,-139,2215,-129,2219,-129,2223,-133,2231,-133,2242,-138,2251,-139,2256,-146,2256,-151,2265,-154,2281,-153,2289,-158,2288,-168,2292,-175,2274,-170,2265,-166,2254,-168,2242,-166,2230,-166,2212,-163,2197,-157,2186,-154,2175,-153,2169,-156,2158,-154,2146,-149,2129,-147,2130,-141,2119,-137,2105,-137,2110,-136,2116,-129,2117,-122,2121,-118,2137,-122,2141,-118,2147,-120],[2193,41,2191,38,2193,32,2210,17,2219,20,2235,20,2242,23,2244,29,2250,31,2259,31,2260,29,2272,25,2278,29,2291,29,2297,40,2296,45,2303,50,2302,57,2309,61,2311,69,2311,79,2318,87,2342,87,2352,83,2349,82,2356,74,2343,73,2348,67,2347,64,2352,61,2361,46,2356,41,2362,34,2373,26,2380,20,2371,16,2364,17,2358,22,2358,17,2355,15,2350,5,2349,-6,2352,-15,2345,-19,2326,-36,2328,-36,2331,-50,2327,-50,2327,-57,2323,-59,2325,-63,2319,-72,2294,-83,2293,-82,2291,-68,2289,-70,2282,-66,2276,-69,2271,-64,2267,-65,2261,-59,2259,-64,2252,-68,2246,-66,2236,-71,2236,-61,2227,-59,2219,-61,2211,-58,2206,-60,2202,-39,2199,-37,2200,-28,2196,-20,2185,-15,2187,-13,2183,-9,2185,1,2179,7,2178,16,2182,30,2188,38,2193,41],[2555,17,2558,17,2563,23,2564,28,2574,31,2574,22,2566,18,2565,15,2573,10,2578,4,2569,8,2560,9,2558,6,2560,-5,2565,-15,2561,-14,2554,-5,2554,6,2551,10,2552,17,2548,25,2553,37,2561,44,2558,37,2560,34,2560,27,2553,20,2555,17],[2595,-57,2600,-60,2608,-60,2611,-63,2617,-71,2616,-77,2600,-69,2597,-67,2590,-67,2589,-69,2575,-66,2568,-68,2562,-64,2558,-70,2558,-64,2564,-57,2589,-56,2595,-57],[2537,-62,2545,-68,2545,-73,2534,-76,2524,-72,2521,-63,2531,-61,2537,-62],[2498,-179,2503,-182,2500,-184,2501,-190,2489,-203,2477,-207,2473,-206,2472,-199,2474,-192,2481,-187,2486,-189,2489,-184,2498,-179],[2695,-114,2695,-123,2693,-127,2689,-127,2683,-121,2686,-120,2687,-114,2692,-109,2695,-114],[2691,-129,2687,-136,2681,-135,2682,-124,2691,-129],[2771,-165,2766,-168,2754,-168,2754,-165,2760,-153,2766,-149,2775,-148,2780,-154,2776,-161,2771,-165],[2819,-52,2820,-127,2817,-135,2820,-138,2820,-182,2799,-162,2788,-164,2784,-162,2779,-165,2777,-163,2782,-152,2775,-145,2781,-144,2772,-139,2777,-137,2769,-127,2766,-119,2768,-117,2761,-114,2761,-109,2755,-105,2742,-98,2732,-96,2720,-91,2704,-89,2695,-84,2694,-79,2685,-79,2679,-76,2673,-67,2665,-81,2659,-82,2655,-74,2657,-71,2655,-66,2647,-59,2639,-56,2645,-54,2654,-56,2664,-49,2672,-51,2678,-48,2678,-42,2670,-44,2659,-45,2646,-45,2640,-40,2639,-31,2626,-28,2620,-28,2624,-23,2625,-17,2636,-14,2643,-9,2652,-7,2669,-15,2679,-15,2685,-27,2682,-34,2683,-44,2689,-57,2693,-51,2694,-59,2697,-58,2701,-67,2710,-67,2725,-52,2728,-45,2737,-44,2743,-41,2742,-37,2756,-30,2773,-36,2796,-47,2812,-49,2819,-52],[2277,-142,2269,-144,2255,-143,2257,-138,2280,-137,2282,-140,2277,-142],[2326,-77,2322,-81,2320,-74,2322,-67,2325,-65,2326,-77]]],["India","Asia",[[1363,477,1374,479,1375,485,1391,485,1394,483,1411,488,1414,485,1421,488,1421,494,1413,508,1413,513,1405,514,1402,521,1403,529,1389,536,1391,543,1398,549,1403,557,1408,560,1418,554,1424,557,1437,559,1447,575,1458,581,1463,587,1468,599,1476,602,1478,609,1487,618,1493,621,1490,624,1492,629,1490,634,1495,639,1505,643,1507,646,1493,650,1493,655,1487,655,1486,660,1480,665,1483,670,1480,676,1485,680,1479,680,1476,686,1479,693,1486,695,1504,693,1514,690,1521,693,1532,695,1541,702,1556,710,1561,709,1560,705,1566,693,1573,690,1579,685,1575,682,1576,670,1582,665,1584,650,1578,647,1574,652,1568,650,1570,644,1575,639,1576,632,1575,626,1582,628,1591,619,1596,619,1604,615,1604,611,1614,608,1620,603,1611,598,1605,588,1601,577,1608,572,1610,573,1623,567,1626,564,1637,557,1640,558,1655,550,1666,547,1669,549,1677,548,1682,550,1692,546,1694,541,1706,535,1711,537,1715,533,1727,531,1734,529,1740,531,1746,527,1761,529,1763,534,1760,543,1763,555,1762,557,1772,562,1777,557,1775,550,1778,546,1775,544,1777,539,1795,534,1807,538,1815,535,1833,536,1841,538,1842,546,1840,549,1832,551,1833,555,1840,555,1853,559,1854,563,1862,568,1864,572,1878,576,1886,583,1892,586,1895,584,1908,581,1910,584,1921,589,1927,584,1922,582,1923,578,1929,581,1932,575,1926,568,1932,569,1942,567,1946,564,1947,559,1939,554,1938,549,1941,542,1933,547,1921,544,1918,541,1903,532,1903,521,1900,515,1891,505,1894,501,1886,486,1883,478,1874,480,1866,480,1868,474,1867,463,1863,461,1862,454,1863,447,1859,440,1854,443,1851,440,1850,454,1847,459,1845,474,1839,474,1839,470,1832,460,1829,464,1826,462,1823,472,1827,482,1838,484,1841,487,1845,498,1848,500,1841,503,1809,503,1797,506,1796,519,1792,524,1791,520,1786,521,1780,528,1779,525,1774,526,1770,530,1763,522,1762,518,1769,511,1775,510,1778,504,1769,504,1766,498,1763,498,1760,493,1763,490,1774,486,1771,473,1777,461,1781,442,1781,433,1777,435,1775,432,1775,440,1773,442,1772,433,1761,434,1763,442,1759,437,1754,433,1742,430,1737,425,1740,414,1735,406,1726,398,1711,394,1709,398,1703,392,1705,390,1695,381,1682,366,1673,361,1664,352,1652,345,1646,339,1645,331,1635,327,1626,327,1620,315,1613,318,1606,314,1601,301,1603,292,1602,284,1607,267,1605,254,1597,240,1595,231,1597,224,1597,206,1588,206,1580,194,1580,185,1568,182,1564,178,1561,168,1550,162,1539,168,1531,178,1527,189,1525,199,1527,198,1518,216,1514,227,1510,234,1504,241,1499,251,1495,262,1492,277,1488,290,1479,301,1479,308,1469,321,1467,329,1463,352,1457,374,1460,380,1457,380,1456,390,1453,397,1458,411,1456,422,1452,429,1460,434,1451,434,1454,439,1451,443,1456,445,1444,445,1446,444,1441,436,1445,431,1440,423,1420,415,1410,417,1401,424,1395,430,1380,444,1380,448,1386,446,1404,451,1409,459,1405,459,1393,455,1385,457,1373,464,1368,471,1376,477,1365,472,1363,477],[1854,231,1851,237,1854,247,1857,267,1861,271,1861,265,1858,259,1860,251,1854,231]]],["Iceland","Europe",[[-311,1325,-297,1328,-302,1322,-294,1320,-297,1316,-288,1316,-286,1314,-272,1310,-276,1307,-272,1301,-283,1294,-288,1295,-289,1290,-300,1286,-310,1285,-321,1282,-333,1277,-356,1274,-362,1270,-373,1268,-404,1271,-425,1279,-429,1277,-453,1277,-454,1282,-450,1280,-441,1281,-433,1288,-439,1286,-439,1290,-447,1293,-449,1296,-467,1296,-478,1295,-480,1297,-457,1300,-438,1301,-449,1305,-437,1309,-458,1312,-478,1308,-489,1310,-480,1312,-482,1315,-472,1314,-466,1315,-477,1317,-470,1318,-475,1321,-468,1324,-460,1320,-449,1321,-459,1324,-450,1325,-462,1327,-458,1329,-449,1329,-428,1321,-426,1318,-429,1314,-428,1309,-423,1305,-419,1311,-415,1313,-409,1311,-407,1321,-401,1321,-392,1316,-388,1322,-376,1323,-362,1317,-366,1323,-358,1323,-351,1319,-343,1324,-337,1322,-330,1324,-331,1329,-320,1330,-311,1325]]],["Hungary","Europe",[[443,968,455,962,458,959,454,956,446,955,440,950,436,943,421,925,405,922,391,923,378,919,369,915,356,916,348,919,335,928,330,930,326,937,322,937,329,940,329,948,332,949,331,955,341,954,343,960,355,955,375,956,376,960,389,962,393,964,398,963,407,966,410,971,429,971,435,967,443,968]]],["Honduras","North America",[[-1663,300,-1671,300,-1677,296,-1691,293,-1697,296,-1700,295,-1707,284,-1716,277,-1721,281,-1727,275,-1735,275,-1734,266,-1741,260,-1747,260,-1750,267,-1756,268,-1754,276,-1763,280,-1769,277,-1781,287,-1787,288,-1783,292,-1784,297,-1780,303,-1765,315,-1752,318,-1738,315,-1727,316,-1716,320,-1710,318,-1699,320,-1691,316,-1685,316,-1675,304,-1673,307,-1667,305,-1663,300]]],["Haiti","North America",[[-1436,394,-1433,383,-1436,380,-1435,375,-1440,372,-1435,367,-1435,361,-1441,365,-1458,363,-1468,365,-1475,364,-1478,361,-1490,369,-1485,373,-1472,370,-1456,369,-1447,373,-1456,381,-1454,389,-1461,392,-1468,393,-1466,397,-1458,399,-1444,395,-1436,394]]],["Guyana","South America",[[-1215,104,-1228,118,-1223,124,-1223,134,-1214,135,-1208,139,-1206,143,-1213,144,-1214,150,-1210,156,-1201,161,-1197,166,-1200,171,-1184,161,-1176,155,-1170,147,-1172,130,-1168,137,-1160,136,-1151,127,-1145,124,-1144,111,-1147,100,-1154,100,-1158,96,-1157,93,-1161,83,-1157,74,-1151,67,-1146,68,-1144,58,-1134,41,-1130,39,-1137,38,-1142,40,-1148,38,-1152,34,-1160,33,-1161,30,-1167,32,-1170,26,-1177,24,-1185,28,-1195,38,-1195,45,-1200,54,-1197,68,-1197,72,-1191,79,-1194,88,-1202,90,-1200,102,-1203,105,-1215,104]]],["Guinea-Bissau","Africa",[[-334,247,-323,249,-312,250,-304,254,-275,253,-274,246,-279,244,-275,240,-275,235,-285,233,-294,230,-301,219,-301,223,-308,224,-309,230,-301,232,-308,232,-309,239,-316,235,-319,239,-327,241,-334,247]]],["Guinea","Africa",[[-206,170,-214,167,-210,174,-214,186,-224,200,-238,200,-250,197,-255,187,-261,182,-266,181,-265,183,-273,193,-274,199,-279,199,-281,203,-289,205,-296,219,-301,219,-294,230,-285,233,-275,235,-275,240,-279,244,-274,246,-275,253,-262,253,-260,250,-246,247,-241,248,-228,248,-230,244,-226,240,-219,244,-214,238,-206,244,-196,241,-187,245,-188,249,-181,248,-176,238,-176,233,-168,228,-173,221,-167,220,-165,210,-160,203,-163,200,-163,190,-158,188,-156,182,-159,176,-156,174,-154,168,-165,169,-165,165,-160,163,-165,151,-170,151,-173,154,-178,145,-182,144,-189,148,-187,154,-190,167,-195,171,-206,170]]],["Guatemala","North America",[[-1845,291,-1842,301,-1844,306,-1835,321,-1809,321,-1808,328,-1814,334,-1828,345,-1820,345,-1820,356,-1783,356,-1785,318,-1778,318,-1772,315,-1772,319,-1765,315,-1780,303,-1784,297,-1783,292,-1787,288,-1802,277,-1802,275,-1812,279,-1823,279,-1836,285,-1845,291]]],["Greece","Europe",[[468,779,469,777,482,773,486,764,491,763,490,759,484,762,481,768,475,768,465,776,457,777,466,781,468,779],[528,787,532,781,523,781,517,784,523,787,528,787],[477,711,486,707,494,709,510,706,515,707,515,703,523,704,525,701,496,699,494,702,478,705,473,705,471,708,475,713,477,711],[526,834,532,832,532,828,527,825,527,819,521,815,517,817,502,820,496,817,490,819,482,814,475,815,477,808,474,806,479,802,479,799,473,804,466,804,458,808,458,812,453,810,452,801,466,786,457,785,459,781,452,778,465,773,474,767,479,765,481,754,479,754,472,760,461,758,464,752,470,749,463,747,455,751,460,740,460,731,456,736,452,736,448,730,448,734,442,741,438,735,432,742,434,746,431,751,423,757,428,764,433,764,437,767,458,759,463,764,448,769,429,766,422,768,416,779,421,778,422,781,416,780,406,787,400,794,404,793,408,796,406,800,413,802,416,809,421,812,419,817,432,817,439,822,450,822,458,827,473,828,481,831,490,831,505,825,523,828,521,833,526,834]]],["Ghana","Africa",[[-1,222,-1,213,8,206,6,194,5,189,11,188,10,177,7,175,14,166,12,163,12,155,10,151,13,147,10,137,15,129,24,122,19,116,5,115,-7,110,-16,105,-33,100,-40,95,-48,99,-62,102,-62,103,-60,103,-56,103,-56,112,-59,113,-64,127,-65,136,-60,144,-56,159,-50,164,-52,176,-55,181,-54,190,-55,193,-56,209,-58,212,-57,220,-14,220,-6,223,-1,222]]],["Germany","Europe",[[190,950,184,953,172,955,168,952,152,952,152,961,157,973,163,979,149,983,135,983,127,989,130,996,123,999,122,1002,127,1006,125,1012,120,1015,118,1020,123,1023,124,1030,119,1035,135,1038,134,1042,141,1048,135,1049,135,1053,140,1053,144,1060,144,1066,141,1068,146,1074,160,1074,165,1069,170,1070,172,1078,186,1077,180,1079,178,1085,173,1088,179,1091,173,1098,187,1096,195,1097,200,1093,197,1089,203,1090,215,1086,220,1088,218,1080,228,1079,236,1083,242,1083,252,1089,261,1088,269,1083,275,1083,277,1077,285,1075,288,1066,283,1058,292,1051,291,1047,295,1042,292,1037,295,1030,300,1025,296,1017,290,1020,287,1018,271,1014,269,1012,249,1007,244,1002,250,998,248,995,253,989,276,975,273,970,270,972,268,968,256,963,261,953,260,950,254,953,244,954,244,952,234,952,220,948,217,950,209,951,206,946,195,952,190,950]]],["Georgia","Europe",[[869,822,856,831,849,829,830,830,835,839,830,853,817,861,810,862,800,868,803,871,813,871,832,864,848,864,860,862,862,860,876,855,879,851,890,855,895,852,897,855,907,851,915,850,913,844,929,838,924,835,926,830,933,826,929,821,923,824,916,824,914,827,906,829,900,826,897,824,885,824,869,822]]],["Gambia","Africa",[[-331,272,-310,272,-309,275,-299,276,-288,270,-280,271,-277,267,-285,265,-303,271,-306,268,-316,266,-317,263,-333,263,-335,261,-336,267,-333,270,-331,266,-309,270,-323,269,-327,267,-331,272]]],["Gabon","Africa",[[266,43,263,33,266,25,277,28,284,27,289,18,285,11,282,11,278,4,277,-4,281,-5,290,-12,288,-19,289,-28,288,-38,285,-40,282,-49,278,-49,275,-43,269,-48,260,-46,256,-39,249,-39,249,-47,241,-48,232,-47,231,-57,235,-60,234,-63,239,-66,237,-74,230,-70,223,-78,207,-60,195,-50,186,-38,181,-26,186,-33,190,-32,181,-26,174,-12,176,-14,183,-11,186,-7,186,6,196,1,200,4,191,6,187,11,192,12,192,21,227,20,227,43,227,46,264,45,266,43]]],["France","Europe",[[190,856,191,843,184,828,176,832,178,834,172,839,174,842,171,847,174,851,183,855,186,854,187,860,190,856],[152,952,148,949,141,950,140,946,121,929,122,923,129,929,135,928,135,923,140,919,136,914,143,908,142,905,133,902,141,894,137,890,138,887,147,883,154,882,150,875,149,875,148,875,134,867,130,863,122,861,108,865,101,869,93,868,81,872,65,864,61,858,64,849,59,849,53,847,44,848,41,847,34,850,29,852,27,854,14,857,13,854,-1,854,-6,857,-12,856,-15,859,-30,861,-28,865,-36,868,-30,871,-25,891,-24,903,-22,911,-15,906,-21,915,-23,926,-36,930,-41,936,-40,941,-44,943,-39,946,-50,946,-49,949,-55,950,-63,954,-78,957,-86,956,-94,961,-87,963,-94,967,-94,971,-81,974,-74,974,-65,977,-60,976,-54,971,-49,973,-28,973,-31,976,-32,984,-37,994,-25,994,-23,988,-3,986,8,989,3,990,4,994,12,997,25,1000,32,1005,32,1015,38,1020,51,1022,57,1014,62,1016,65,1011,73,1009,73,1007,83,1005,83,1000,93,1000,97,1003,97,996,106,994,110,990,116,991,127,989,135,983,149,983,163,979,157,973,152,961,152,952],[1116,-427,1107,-425,1106,-418,1113,-418,1117,-423,1116,-427],[-1092,47,-1088,49,-1084,56,-1084,64,-1080,72,-1087,81,-1089,90,-1089,100,-1083,107,-1077,116,-1069,111,-1058,109,-1041,94,-1039,89,-1036,91,-1033,81,-1040,74,-1054,47,-1059,44,-1075,47,-1083,42,-1092,47]]],["New Caledonia","Oceania",[[3284,-405,3289,-406,3304,-415,3313,-425,3326,-433,3339,-442,3339,-446,3335,-448,3324,-442,3322,-439,3305,-431,3299,-426,3283,-410,3284,-405]]],["Fr. S. Antarctic Lands","Asia",[[1384,-982,1391,-979,1393,-985,1406,-981,1411,-984,1406,-989,1398,-987,1396,-990,1406,-992,1402,-994,1383,-991,1380,-994,1376,-993,1377,-989,1375,-981,1381,-973,1384,-982]]],["Finland","Europe",[[483,1316,478,1323,475,1324,474,1330,480,1336,472,1344,475,1348,469,1349,470,1357,473,1359,456,1368,440,1370,412,1381,421,1381,421,1384,432,1385,446,1377,448,1374,466,1373,477,1376,499,1372,507,1377,515,1380,515,1385,520,1393,531,1398,542,1398,558,1401,568,1396,583,1393,587,1389,577,1384,579,1380,568,1378,575,1375,569,1370,574,1364,587,1361,600,1354,599,1351,582,1339,582,1337,598,1322,602,1314,596,1311,593,1304,596,1302,592,1299,596,1296,601,1295,600,1291,602,1287,610,1284,610,1280,600,1275,608,1270,624,1264,631,1258,626,1251,585,1226,568,1218,556,1211,549,1209,545,1211,524,1208,515,1205,513,1207,503,1204,474,1199,469,1200,459,1197,464,1200,457,1204,456,1202,449,1201,452,1208,445,1208,429,1212,427,1219,432,1232,425,1240,427,1244,422,1252,424,1256,433,1261,431,1264,446,1266,451,1273,465,1278,486,1290,491,1296,506,1297,507,1310,492,1315,483,1316]]],["Fiji","Africa",[[3600,-323,3592,-331,3591,-335,3599,-330,3599,-335,3588,-336,3584,-334,3580,-338,3574,-340,3570,-336,3572,-332,3587,-328,3591,-325,3600,-323],[3566,-347,3572,-353,3573,-362,3563,-365,3557,-365,3546,-362,3545,-357,3552,-349,3564,-346,3566,-347],[3600,-331,3600,-330,-3600,-330,-3600,-331,3600,-331]]],["Ethiopia","Africa",[[705,110,702,113,694,133,681,145,678,150,673,153,665,155,660,159,665,168,679,169,682,172,682,189,686,202,685,211,691,218,695,215,699,217,699,226,702,236,712,251,722,255,724,265,728,273,730,285,740,285,745,289,751,283,758,297,770,289,781,293,784,290,791,291,804,289,815,283,827,270,835,264,839,258,848,249,835,232,836,220,839,219,851,222,858,220,853,212,857,204,864,198,870,188,880,180,938,161,960,160,928,130,899,98,881,99,871,97,860,91,856,86,841,83,838,80,824,79,815,85,797,77,790,69,762,73,738,88,722,89,715,96,715,107,705,110]]],["Estonia","Europe",[[547,1151,539,1152,531,1151,520,1157,502,1161,486,1157,491,1167,482,1165,475,1167,471,1172,469,1178,470,1184,482,1186,488,1189,509,1190,510,1193,532,1191,539,1189,558,1188,560,1190,563,1187,558,1186,549,1177,550,1165,555,1157,551,1156,547,1151],[452,1172,466,1170,455,1165,444,1163,438,1165,437,1170,445,1170,452,1172],[458,1177,451,1174,448,1177,441,1179,452,1182,458,1180,458,1177]]],["Eritrea","Asia",[[730,285,729,303,730,305,738,326,738,332,740,341,748,341,750,346,756,349,764,351,772,360,778,349,783,335,786,318,796,302,797,309,804,300,813,298,824,292,833,280,845,272,848,264,850,264,856,257,862,254,857,252,853,248,848,249,839,258,835,264,827,270,815,283,804,289,791,291,784,290,781,293,770,289,758,297,751,283,745,289,740,285,730,285]]],["Eq. Guinea","Africa",[[227,43,227,20,192,21,188,23,196,39,196,46,200,43,227,43]]],["El Salvador","North America",[[-1787,288,-1781,287,-1769,277,-1763,280,-1754,276,-1756,268,-1759,264,-1764,263,-1777,266,-1786,270,-1796,271,-1802,275,-1802,277,-1787,288]]],["Egypt","Africa",[[737,440,500,440,500,584,494,604,500,616,497,627,503,633,508,630,518,632,545,628,559,622,570,621,579,617,589,619,599,625,604,625,608,629,620,629,621,632,630,629,638,631,635,626,642,622,646,625,652,621,663,623,664,622,678,624,684,626,685,624,693,604,698,590,695,585,688,560,684,555,675,561,665,571,662,581,654,590,651,599,647,593,651,588,653,580,658,571,671,558,671,552,678,541,679,533,691,514,704,489,716,479,711,478,710,469,714,459,718,455,725,453,737,440]]],["Ecuador","South America",[[-1506,-2,-1513,-3,-1505,-11,-1505,-19,-1508,-18,-1511,-31,-1522,-43,-1534,-51,-1557,-60,-1564,-67,-1567,-68,-1568,-76,-1574,-87,-1574,-91,-1582,-100,-1587,-99,-1593,-89,-1603,-86,-1608,-89,-1607,-84,-1610,-81,-1604,-78,-1607,-68,-1598,-62,-1595,-52,-1596,-47,-1600,-47,-1606,-54,-1619,-44,-1615,-42,-1616,-28,-1618,-22,-1611,-17,-1610,-7,-1603,0,-1600,8,-1602,16,-1595,20,-1578,24,-1577,29,-1566,21,-1549,13,-1548,8,-1537,5,-1530,5,-1526,9,-1518,3,-1506,-2],[-1825,0,-1816,-15,-1818,-19,-1827,-20,-1829,-16,-1823,-12,-1827,-6,-1829,0,-1825,0]]],["Dominican Rep.","North America",[[-1435,361,-1435,367,-1440,372,-1435,375,-1436,380,-1433,383,-1436,394,-1431,398,-1419,398,-1403,393,-1399,393,-1395,386,-1386,387,-1392,382,-1374,378,-1367,372,-1374,364,-1379,368,-1395,369,-1404,365,-1410,364,-1413,367,-1421,365,-1428,353,-1433,355,-1435,361]]],["Djibouti","Africa",[[865,230,858,220,851,222,839,219,836,220,835,232,848,249,853,248,857,252,862,254,868,244,865,239,856,235,853,231,861,232,865,230]]],["Greenland","North America",[[-599,1671,-570,1669,-541,1668,-519,1666,-524,1664,-602,1663,-640,1662,-641,1660,-630,1660,-608,1662,-584,1662,-563,1661,-540,1661,-502,1663,-489,1658,-474,1656,-450,1656,-434,1654,-430,1652,-449,1648,-477,1646,-592,1643,-596,1639,-557,1641,-503,1640,-492,1638,-486,1634,-473,1635,-462,1640,-451,1641,-427,1641,-423,1639,-425,1632,-434,1627,-461,1619,-457,1618,-439,1621,-415,1626,-400,1631,-385,1633,-383,1630,-369,1630,-349,1628,-345,1629,-327,1635,-311,1637,-274,1636,-249,1634,-228,1630,-249,1625,-269,1621,-290,1619,-285,1617,-290,1615,-311,1613,-326,1613,-335,1611,-319,1609,-337,1604,-361,1603,-389,1605,-403,1600,-403,1596,-388,1595,-386,1594,-388,1587,-383,1587,-381,1583,-394,1581,-401,1577,-412,1576,-423,1573,-419,1571,-428,1561,-435,1556,-432,1553,-417,1558,-390,1554,-390,1551,-403,1554,-414,1552,-405,1547,-386,1544,-372,1546,-367,1544,-367,1538,-370,1536,-401,1539,-419,1538,-432,1534,-447,1536,-452,1534,-438,1531,-435,1528,-428,1525,-418,1526,-402,1524,-399,1520,-390,1515,-387,1508,-390,1504,-396,1503,-404,1506,-410,1506,-418,1503,-433,1500,-445,1502,-436,1499,-420,1501,-416,1498,-421,1493,-412,1495,-408,1500,-400,1500,-391,1492,-385,1490,-387,1486,-405,1486,-405,1484,-423,1482,-439,1485,-435,1490,-447,1486,-447,1482,-440,1479,-426,1479,-407,1477,-410,1470,-431,1469,-444,1465,-460,1467,-475,1471,-483,1475,-494,1472,-509,1476,-496,1470,-521,1465,-545,1469,-532,1466,-535,1463,-551,1463,-535,1462,-508,1466,-505,1467,-492,1468,-478,1468,-457,1462,-441,1458,-441,1448,-446,1447,-446,1442,-481,1450,-487,1454,-493,1461,-533,1454,-528,1453,-500,1458,-495,1457,-493,1449,-488,1447,-457,1439,-450,1438,-447,1435,-439,1435,-450,1430,-448,1425,-446,1429,-435,1430,-433,1417,-430,1411,-439,1409,-448,1409,-449,1417,-454,1409,-467,1409,-479,1413,-485,1421,-491,1424,-518,1431,-540,1433,-542,1431,-521,1430,-515,1429,-515,1424,-534,1419,-566,1420,-560,1418,-563,1413,-581,1409,-571,1410,-560,1408,-535,1410,-530,1408,-551,1402,-548,1400,-541,1404,-528,1404,-511,1407,-495,1406,-473,1403,-446,1403,-449,1400,-462,1398,-460,1396,-476,1395,-474,1393,-485,1392,-484,1390,-511,1381,-514,1378,-530,1374,-567,1369,-585,1366,-597,1366,-604,1364,-614,1365,-612,1362,-620,1361,-628,1363,-647,1369,-644,1365,-647,1364,-643,1360,-663,1353,-670,1347,-672,1343,-682,1335,-688,1333,-693,1329,-704,1325,-717,1329,-713,1323,-728,1317,-731,1320,-733,1316,-741,1317,-748,1313,-755,1312,-760,1314,-756,1320,-746,1326,-763,1328,-755,1325,-764,1317,-764,1314,-773,1313,-804,1310,-792,1307,-805,1301,-822,1302,-819,1297,-813,1298,-804,1290,-816,1284,-832,1286,-821,1282,-812,1283,-811,1275,-816,1271,-821,1270,-822,1265,-828,1261,-837,1261,-833,1259,-841,1254,-859,1254,-843,1251,-846,1243,-842,1237,-852,1234,-846,1234,-853,1221,-854,1215,-861,1210,-878,1212,-866,1209,-862,1201,-866,1199,-879,1200,-873,1197,-882,1197,-889,1200,-908,1204,-907,1207,-897,1211,-895,1213,-908,1209,-921,1212,-923,1216,-917,1224,-932,1219,-937,1216,-956,1217,-960,1214,-964,1217,-955,1220,-968,1220,-970,1224,-978,1226,-981,1230,-986,1232,-988,1238,-977,1242,-984,1242,-992,1240,-991,1245,-1006,1249,-1006,1254,-996,1261,-1008,1256,-1015,1261,-1029,1273,-1031,1280,-1010,1284,-1009,1286,-1021,1283,-1032,1282,-1034,1284,-1025,1291,-1007,1294,-1000,1289,-1002,1294,-1010,1295,-1019,1304,-1014,1296,-1028,1292,-1038,1284,-1042,1288,-1042,1294,-1045,1303,-1051,1307,-1032,1314,-1047,1309,-1055,1312,-1064,1312,-1062,1320,-1068,1321,-1041,1330,-1036,1334,-1058,1325,-1072,1323,-1073,1328,-1068,1333,-1061,1337,-1051,1338,-1069,1339,-1078,1343,-1076,1348,-1053,1355,-1038,1353,-1024,1353,-1019,1356,-1035,1355,-1047,1357,-1060,1355,-1068,1351,-1075,1351,-1072,1357,-1063,1364,-1032,1361,-1024,1367,-1029,1368,-1033,1365,-1044,1364,-1056,1366,-1068,1366,-1061,1372,-1046,1374,-1032,1371,-1023,1372,-1016,1376,-1025,1375,-1022,1383,-1008,1383,-1011,1385,-1022,1384,-1014,1395,-1007,1396,-1010,1399,-1006,1400,-1022,1401,-1028,1400,-1045,1401,-1055,1405,-1080,1408,-1090,1413,-1083,1416,-1056,1415,-1048,1414,-1031,1409,-1014,1408,-1026,1412,-1025,1417,-1035,1420,-1020,1420,-1028,1422,-1041,1422,-1051,1424,-1060,1424,-1062,1426,-1055,1430,-1039,1432,-1053,1433,-1063,1431,-1069,1432,-1067,1436,-1068,1440,-1078,1447,-1070,1437,-1080,1433,-1079,1429,-1094,1427,-1107,1429,-1112,1431,-1106,1442,-1097,1447,-1112,1444,-1112,1449,-1102,1450,-1096,1453,-1095,1457,-1101,1460,-1106,1459,-1114,1462,-1106,1465,-1109,1469,-1115,1468,-1122,1471,-1119,1478,-1128,1484,-1145,1482,-1134,1484,-1133,1489,-1125,1491,-1137,1494,-1141,1497,-1156,1501,-1172,1508,-1165,1510,-1170,1514,-1182,1515,-1203,1520,-1228,1524,-1256,1525,-1269,1527,-1279,1524,-1286,1526,-1298,1523,-1309,1523,-1318,1525,-1331,1523,-1341,1523,-1333,1520,-1363,1521,-1387,1527,-1388,1529,-1364,1534,-1385,1534,-1398,1537,-1394,1540,-1409,1536,-1423,1541,-1417,1543,-1393,1545,-1380,1544,-1372,1547,-1363,1548,-1339,1547,-1328,1546,-1326,1551,-1334,1554,-1350,1551,-1360,1550,-1372,1552,-1387,1549,-1400,1551,-1411,1554,-1402,1557,-1420,1556,-1441,1559,-1456,1563,-1454,1567,-1448,1570,-1433,1572,-1418,1573,-1399,1576,-1380,1577,-1381,1579,-1347,1582,-1319,1583,-1308,1587,-1302,1592,-1296,1600,-1284,1602,-1291,1603,-1316,1600,-1341,1602,-1344,1606,-1332,1611,-1313,1614,-1290,1620,-1278,1621,-1269,1620,-1261,1618,-1265,1622,-1260,1624,-1229,1623,-1222,1628,-1225,1634,-1217,1637,-1198,1639,-1186,1638,-1169,1634,-1150,1631,-1137,1628,-1137,1629,-1157,1633,-1185,1640,-1174,1642,-1132,1645,-1111,1645,-1095,1647,-1080,1646,-1072,1641,-1072,1634,-1061,1637,-1060,1646,-1055,1646,-1018,1638,-991,1638,-1014,1645,-1020,1649,-1001,1649,-977,1648,-947,1643,-932,1642,-906,1637,-895,1636,-891,1637,-893,1642,-885,1647,-892,1651,-911,1654,-901,1656,-853,1655,-838,1654,-829,1656,-895,1658,-923,1657,-930,1659,-923,1661,-908,1660,-893,1663,-864,1665,-845,1665,-826,1662,-807,1667,-779,1664,-766,1660,-760,1664,-771,1665,-775,1667,-757,1670,-734,1670,-732,1671,-693,1671,-677,1671,-660,1672,-614,1672,-599,1671],[-1055,1399,-1041,1396,-1038,1392,-1042,1390,-1072,1385,-1083,1389,-1073,1389,-1077,1391,-1090,1392,-1098,1394,-1097,1398,-1086,1399,-1095,1401,-1094,1405,-1087,1406,-1068,1404,-1055,1399],[-1020,1391,-1025,1391,-1027,1397,-1024,1398,-1014,1397,-1020,1391],[-897,1642,-935,1647,-946,1651,-945,1653,-928,1654,-908,1652,-895,1648,-897,1642],[-509,1418,-508,1413,-525,1409,-532,1411,-558,1409,-561,1410,-554,1414,-554,1418,-540,1417,-527,1418,-516,1421,-509,1418],[-352,1597,-361,1594,-381,1595,-380,1599,-360,1601,-349,1601,-352,1597],[-372,1521,-374,1520,-382,1529,-381,1534,-375,1533,-372,1521],[-360,1508,-358,1504,-350,1503,-352,1500,-373,1500,-378,1501,-377,1506,-360,1508]]],["Denmark","Europe",[[251,1116,244,1109,248,1106,242,1104,241,1096,237,1095,233,1104,226,1104,220,1114,226,1115,230,1119,234,1118,236,1114,237,1119,244,1122,252,1121,251,1116],[195,1097,187,1096,173,1098,172,1108,163,1112,164,1120,162,1123,163,1132,173,1130,181,1136,184,1134,185,1140,180,1140,175,1134,169,1133,166,1137,172,1142,186,1143,191,1145,199,1152,211,1155,209,1151,210,1145,206,1140,206,1132,217,1130,217,1126,206,1124,204,1117,192,1110,193,1105,189,1101,195,1097],[213,1112,216,1106,216,1103,209,1101,200,1103,197,1110,213,1112]]],["Czechia","Europe",[[377,990,372,990,363,985,362,981,355,978,344,977,339,972,330,976,321,975,306,979,299,980,298,975,294,972,281,972,276,975,253,989,248,995,250,998,244,1002,249,1007,269,1012,271,1014,287,1018,290,1020,296,1017,300,1020,307,1016,320,1012,328,1011,324,1008,334,1002,340,1005,338,1009,348,1005,358,999,361,1001,371,998,377,990]]],["N. Cyprus","Europe",[[680,701,671,701,668,703,657,702,654,703,659,708,669,707,681,709,691,713,679,706,680,701]]],["Cyprus","Africa",[[654,703,657,702,668,703,671,701,680,701,659,692,649,695,646,699,654,703]]],["Cuba","North America",[[-1637,463,-1624,461,-1613,462,-1607,459,-1601,459,-1594,455,-1585,448,-1574,447,-1553,436,-1550,437,-1533,426,-1512,420,-1513,415,-1499,413,-1490,408,-1483,406,-1485,402,-1493,401,-1502,398,-1511,398,-1523,400,-1554,397,-1551,402,-1544,406,-1545,413,-1560,414,-1570,421,-1573,430,-1576,432,-1585,431,-1605,437,-1610,441,-1619,441,-1636,444,-1642,448,-1635,449,-1638,454,-1655,454,-1668,444,-1679,443,-1681,439,-1690,436,-1690,439,-1698,438,-1687,441,-1687,448,-1681,453,-1665,459,-1653,461,-1642,464,-1637,463],[-1651,431,-1657,429,-1662,436,-1660,439,-1654,438,-1651,431]]],["Croatia","Europe",[[272,910,278,909,287,910,291,913,297,909,307,909,306,915,313,917,313,924,330,930,335,928,348,919,356,916,369,915,378,919,377,917,381,911,380,908,387,905,383,904,380,897,373,902,360,903,356,902,343,903,338,906,331,904,326,900,321,904,316,904,315,895,323,889,324,884,334,876,345,869,346,866,352,861,352,859,338,868,328,871,320,870,319,873,310,878,302,885,309,885,298,894,297,902,286,907,279,897,273,902,272,910]]],["Côte d'Ivoire","Africa",[[-160,203,-153,209,-147,205,-139,204,-134,207,-133,213,-128,211,-125,214,-125,206,-121,204,-117,208,-110,209,-102,205,-99,199,-87,193,-78,198,-64,198,-56,189,-54,190,-55,181,-52,176,-50,164,-56,159,-60,144,-65,136,-64,127,-59,113,-56,112,-56,103,-60,103,-65,107,-67,103,-82,106,-92,105,-81,105,-111,102,-118,100,-137,93,-151,87,-152,96,-148,111,-149,117,-156,120,-158,125,-164,126,-172,130,-167,136,-166,141,-170,151,-165,151,-160,163,-165,165,-165,169,-154,168,-156,174,-159,176,-156,182,-158,188,-163,190,-163,200,-160,203]]],["Costa Rica","North America",[[-1651,192,-1659,189,-1659,181,-1655,178,-1658,175,-1657,169,-1660,166,-1658,161,-1662,167,-1663,172,-1669,174,-1666,168,-1675,172,-1673,181,-1678,186,-1693,193,-1694,198,-1705,205,-1703,200,-1698,196,-1702,192,-1706,196,-1713,198,-1717,208,-1713,215,-1718,218,-1715,221,-1712,224,-1698,219,-1694,221,-1687,220,-1683,216,-1676,215,-1673,218,-1669,209,-1656,193,-1651,192]]],["Dem. Rep. Congo","Africa",[[615,-164,579,-169,578,-174,568,-184,573,-197,573,-213,571,-216,567,-230,570,-236,581,-247,589,-249,591,-244,596,-243,596,-268,591,-265,580,-267,567,-250,551,-244,544,-232,541,-232,539,-238,532,-239,521,-238,507,-232,506,-225,487,-227,486,-221,479,-217,477,-220,468,-220,463,-222,451,-221,446,-224,444,-218,446,-214,444,-201,436,-189,438,-167,436,-157,437,-148,435,-146,412,-146,410,-138,393,-141,391,-143,387,-159,373,-159,358,-161,351,-162,340,-145,335,-132,334,-123,326,-117,288,-118,261,-117,248,-120,244,-115,250,-114,250,-103,249,-101,257,-95,261,-93,268,-97,274,-94,274,-89,279,-90,287,-86,288,-97,296,-97,302,-89,312,-81,317,-79,323,-69,324,-61,324,-44,331,-37,340,-23,346,-20,355,-11,354,-6,359,11,358,22,361,31,361,40,364,48,370,58,372,70,371,85,381,98,390,103,396,102,405,97,411,89,431,85,434,86,448,83,455,93,462,95,468,93,486,100,495,99,505,100,511,106,536,101,542,104,548,102,556,93,564,87,569,87,575,90,583,88,589,92,594,92,604,80,610,77,612,72,617,70,615,61,617,57,615,49,624,45,625,41,619,34,604,19,599,16,599,10,594,2,591,-20,592,-28,587,-30,583,-37,582,-45,577,-49,580,-54,584,-61,584,-78,588,-89,587,-100,592,-114,590,-121,594,-132,602,-138,606,-144,615,-164]]],["Congo","Africa",[[223,-78,230,-70,237,-74,239,-66,234,-63,235,-60,231,-57,232,-47,241,-48,249,-47,249,-39,256,-39,260,-46,269,-48,275,-43,278,-49,282,-49,285,-40,288,-38,289,-28,288,-19,290,-12,281,-5,277,-4,278,4,282,11,285,11,289,18,284,27,277,28,266,25,263,33,266,43,290,43,298,40,315,38,321,34,324,45,329,57,331,69,349,74,363,70,369,72,372,70,370,58,364,48,361,40,361,31,358,22,359,11,354,-6,355,-11,346,-20,340,-23,331,-37,324,-44,324,-61,323,-69,317,-79,312,-81,302,-89,296,-97,288,-97,287,-86,279,-90,274,-89,274,-94,268,-97,261,-93,258,-89,248,-92,240,-100,236,-91,223,-78]]],["Colombia","South America",[[-1426,237,-1439,233,-1445,224,-1449,222,-1457,210,-1460,196,-1467,185,-1461,185,-1456,182,-1453,173,-1448,168,-1449,150,-1444,147,-1438,140,-1420,140,-1413,142,-1402,139,-1389,122,-1382,124,-1369,123,-1351,125,-1349,121,-1357,105,-1357,90,-1353,77,-1346,68,-1357,58,-1344,48,-1338,24,-1342,24,-1342,32,-1347,42,-1350,42,-1356,36,-1360,35,-1364,40,-1364,34,-1397,34,-1397,21,-1387,21,-1383,17,-1383,13,-1389,15,-1401,12,-1401,-3,-1393,-10,-1388,-24,-1399,-85,-1407,-76,-1415,-76,-1401,-55,-1402,-53,-1418,-44,-1428,-47,-1435,-43,-1440,-47,-1448,-49,-1458,-48,-1463,-46,-1464,-37,-1470,-34,-1473,-25,-1485,-19,-1488,-12,-1496,-4,-1503,-1,-1506,-2,-1518,3,-1526,9,-1530,5,-1537,5,-1548,8,-1549,13,-1566,21,-1577,29,-1581,32,-1576,37,-1572,35,-1572,46,-1571,48,-1562,50,-1553,58,-1547,67,-1542,78,-1547,79,-1548,85,-1546,94,-1548,108,-1551,111,-1545,116,-1549,124,-1547,130,-1558,145,-1554,154,-1551,151,-1547,154,-1544,161,-1550,170,-1547,173,-1535,160,-1538,171,-1526,180,-1523,185,-1513,189,-1514,195,-1509,212,-1497,222,-1489,220,-1488,215,-1481,227,-1466,226,-1454,234,-1446,238,-1443,244,-1434,248,-1425,247,-1423,241,-1426,237]]],["China","Asia",[[2159,430,2156,433,2147,432,2140,438,2133,440,2131,448,2136,456,2131,458,2117,458,2105,467,2097,463,2096,458,2087,454,2081,455,2078,451,2072,456,2069,452,2066,455,2060,449,2049,455,2043,448,2033,449,2030,445,2035,437,2035,423,2024,424,2023,431,2022,435,2011,429,2004,429,2000,434,1998,441,1984,443,1988,457,1987,462,1977,464,1977,472,1974,477,1977,482,1960,481,1953,478,1953,488,1951,490,1958,505,1963,512,1967,512,1972,517,1975,536,1973,551,1966,551,1962,563,1953,570,1946,564,1942,567,1932,569,1926,568,1932,575,1929,581,1923,578,1922,582,1927,584,1921,589,1910,584,1908,581,1895,584,1892,586,1886,583,1878,576,1864,572,1862,568,1854,563,1853,559,1840,555,1833,555,1832,559,1825,561,1822,559,1807,562,1807,565,1800,566,1791,562,1779,549,1778,546,1775,550,1777,557,1772,562,1762,557,1743,557,1731,562,1728,559,1722,562,1719,559,1714,566,1702,566,1703,572,1694,572,1685,578,1682,584,1672,584,1663,592,1657,594,1643,602,1641,607,1628,607,1625,602,1620,603,1614,608,1604,611,1604,615,1596,619,1591,619,1582,628,1575,626,1576,632,1575,639,1570,644,1568,650,1574,652,1578,647,1584,650,1582,665,1576,670,1575,682,1579,685,1573,690,1566,693,1560,705,1561,709,1556,710,1549,710,1535,713,1531,718,1523,717,1518,722,1519,728,1517,733,1508,735,1507,738,1491,740,1487,743,1495,746,1498,745,1502,748,1498,752,1499,755,1495,770,1486,773,1481,771,1476,772,1474,777,1476,780,1472,785,1473,789,1478,792,1477,795,1480,801,1488,803,1497,807,1497,810,1505,810,1512,812,1514,806,1530,809,1536,820,1540,821,1552,820,1562,822,1567,827,1586,836,1604,841,1604,844,1603,853,1611,857,1608,861,1616,863,1610,878,1607,882,1607,889,1609,895,1600,896,1601,900,1617,903,1634,907,1640,903,1650,902,1652,909,1646,912,1660,941,1664,944,1680,939,1693,939,1696,937,1710,941,1713,945,1710,958,1715,968,1731,971,1734,974,1735,980,1746,982,1756,983,1755,978,1761,975,1760,971,1770,968,1772,964,1781,960,1791,960,1796,957,1801,958,1806,954,1810,946,1817,939,1821,931,1818,925,1820,921,1814,915,1813,911,1818,904,1832,902,1849,900,1856,901,1873,898,1879,893,1884,893,1894,887,1907,886,1907,880,1911,879,1918,864,1926,859,1928,854,1944,856,1989,851,2000,854,2034,849,2039,844,2061,840,2074,835,2090,838,2090,833,2100,832,2104,835,2135,846,2163,849,2174,848,2189,849,2208,855,2220,867,2231,870,2239,874,2237,879,2228,887,2232,897,2238,901,2248,901,2252,898,2272,895,2281,899,2290,907,2314,909,2325,916,2324,918,2331,926,2337,928,2347,927,2348,931,2353,930,2366,934,2377,935,2383,933,2394,932,2398,937,2394,943,2370,960,2355,960,2347,953,2335,957,2325,957,2318,954,2311,959,2310,963,2316,965,2319,974,2334,996,2345,992,2357,990,2369,997,2385,1001,2387,1006,2383,1008,2401,1032,2414,1039,2415,1042,2413,1051,2401,1053,2402,1056,2414,1063,2420,1066,2442,1069,2472,1071,2496,1063,2501,1064,2513,1061,2521,1055,2520,1052,2526,1048,2530,1039,2536,1030,2538,1022,2547,1012,2548,1006,2552,1004,2550,997,2560,991,2575,992,2582,987,2590,988,2604,978,2611,977,2611,972,2616,967,2615,960,2620,954,2636,954,2651,955,2654,959,2663,962,2669,962,2677,965,2686,967,2691,966,2691,960,2695,954,2690,949,2683,946,2684,943,2677,930,2677,925,2670,918,2669,912,2664,910,2662,903,2659,901,2640,905,2637,907,2629,900,2622,898,2621,893,2625,881,2623,874,2625,868,2621,858,2608,855,2611,851,2605,858,2598,860,2594,850,2586,848,2578,841,2561,840,2566,831,2563,828,2544,831,2538,836,2532,833,2530,827,2520,818,2515,817,2508,813,2498,809,2488,802,2487,800,2482,797,2461,793,2447,787,2433,777,2423,775,2422,778,2434,782,2436,788,2426,788,2425,791,2430,793,2430,797,2436,799,2445,811,2437,817,2424,818,2415,812,2410,805,2392,798,2388,795,2384,788,2378,783,2366,781,2361,785,2356,783,2351,772,2355,766,2360,764,2379,761,2382,754,2379,747,2389,743,2395,743,2398,747,2415,757,2433,749,2441,751,2452,749,2450,739,2447,737,2439,739,2420,732,2414,727,2414,723,2408,721,2407,725,2402,722,2406,720,2401,717,2389,706,2384,700,2384,695,2405,685,2410,673,2417,660,2417,653,2428,647,2428,644,2437,638,2437,634,2427,637,2419,637,2410,642,2404,639,2414,640,2433,626,2438,618,2431,617,2420,611,2416,607,2409,608,2413,603,2423,606,2429,605,2434,600,2442,597,2430,590,2439,592,2438,583,2434,585,2429,583,2433,580,2429,573,2432,567,2425,564,2422,566,2412,552,2411,546,2406,542,2402,533,2398,532,2396,537,2392,536,2398,527,2385,519,2392,520,2392,507,2383,508,2386,505,2381,504,2378,499,2373,496,2371,492,2362,493,2361,485,2353,477,2349,477,2333,467,2329,459,2325,460,2310,454,2304,456,2297,452,2293,455,2291,451,2285,451,2280,450,2272,457,2272,463,2267,458,2271,452,2271,445,2270,444,2246,435,2239,437,2232,431,2220,430,2211,424,2208,427,2204,417,2210,410,2209,407,2202,405,2196,412,2194,423,2199,430,2191,431,2182,429,2181,433,2175,433,2170,438,2170,433,2159,430],[2218,400,2220,393,2216,391,2211,383,2209,375,2190,364,2174,371,2173,377,2174,387,2186,395,2186,398,2208,401,2214,403,2218,400]]],["Chile","South America",[[-1408,-367,-1399,-364,-1397,-354,-1390,-350,-1386,-359,-1382,-361,-1379,-379,-1369,-389,-1374,-394,-1372,-401,-1375,-402,-1375,-409,-1370,-412,-1371,-418,-1364,-426,-1364,-432,-1360,-441,-1358,-456,-1352,-458,-1344,-456,-1340,-460,-1347,-481,-1365,-488,-1370,-493,-1371,-497,-1368,-502,-1372,-510,-1368,-523,-1372,-530,-1366,-538,-1367,-541,-1377,-543,-1383,-558,-1393,-568,-1397,-582,-1401,-586,-1399,-595,-1399,-607,-1403,-609,-1410,-623,-1412,-631,-1403,-649,-1400,-665,-1396,-666,-1398,-675,-1397,-684,-1401,-686,-1406,-695,-1409,-707,-1408,-721,-1415,-728,-1421,-730,-1424,-737,-1422,-742,-1423,-755,-1421,-761,-1419,-775,-1429,-780,-1431,-792,-1434,-793,-1433,-798,-1436,-804,-1434,-807,-1439,-814,-1437,-818,-1438,-833,-1435,-842,-1442,-846,-1443,-860,-1436,-863,-1438,-869,-1435,-872,-1434,-879,-1436,-888,-1424,-889,-1425,-895,-1439,-896,-1441,-898,-1432,-900,-1427,-905,-1430,-910,-1435,-912,-1433,-919,-1438,-923,-1435,-934,-1439,-937,-1438,-944,-1447,-950,-1450,-958,-1447,-962,-1447,-967,-1452,-970,-1452,-976,-1460,-980,-1463,-986,-1469,-986,-1472,-992,-1469,-996,-1470,-1002,-1463,-1015,-1450,-1012,-1446,-1018,-1448,-1031,-1438,-1040,-1399,-1040,-1369,-1046,-1369,-1047,-1385,-1044,-1392,-1049,-1416,-1055,-1419,-1065,-1420,-1076,-1426,-1078,-1444,-1073,-1448,-1069,-1446,-1065,-1439,-1065,-1436,-1070,-1435,-1065,-1428,-1062,-1423,-1057,-1428,-1055,-1449,-1065,-1451,-1069,-1461,-1065,-1458,-1059,-1454,-1055,-1449,-1056,-1442,-1053,-1430,-1052,-1445,-1050,-1449,-1053,-1453,-1051,-1462,-1061,-1467,-1061,-1473,-1057,-1465,-1054,-1480,-1053,-1486,-1042,-1477,-1045,-1474,-1042,-1463,-1043,-1454,-1040,-1450,-1035,-1459,-1037,-1468,-1041,-1473,-1037,-1484,-1034,-1479,-1032,-1478,-1027,-1482,-1024,-1496,-1021,-1502,-1014,-1494,-1013,-1493,-1007,-1487,-1010,-1484,-1016,-1477,-1019,-1475,-1011,-1480,-1017,-1484,-1010,-1493,-1004,-1487,-1000,-1480,-1000,-1486,-996,-1486,-992,-1478,-992,-1482,-989,-1481,-981,-1484,-990,-1487,-988,-1487,-972,-1483,-969,-1490,-969,-1492,-960,-1477,-961,-1468,-964,-1472,-960,-1474,-953,-1479,-959,-1487,-959,-1493,-954,-1491,-951,-1483,-952,-1490,-949,-1483,-944,-1486,-936,-1490,-938,-1500,-935,-1503,-932,-1510,-933,-1510,-939,-1514,-935,-1513,-932,-1499,-923,-1501,-918,-1483,-915,-1481,-908,-1476,-909,-1482,-923,-1478,-917,-1474,-917,-1476,-928,-1473,-926,-1472,-916,-1475,-910,-1464,-907,-1469,-905,-1467,-900,-1455,-895,-1453,-889,-1465,-883,-1464,-878,-1460,-873,-1462,-869,-1458,-861,-1456,-846,-1453,-844,-1449,-849,-1450,-840,-1456,-838,-1453,-833,-1460,-831,-1465,-836,-1475,-835,-1479,-822,-1473,-802,-1468,-796,-1465,-784,-1470,-772,-1469,-761,-1473,-754,-1472,-744,-1464,-743,-1462,-734,-1457,-728,-1456,-720,-1452,-715,-1453,-712,-1444,-702,-1441,-692,-1440,-683,-1433,-673,-1435,-662,-1432,-659,-1428,-648,-1434,-615,-1433,-607,-1428,-603,-1426,-593,-1430,-579,-1424,-568,-1421,-555,-1418,-550,-1418,-544,-1413,-527,-1414,-516,-1409,-503,-1411,-493,-1410,-476,-1408,-471,-1412,-467,-1411,-461,-1407,-457,-1402,-430,-1404,-415,-1403,-394,-1405,-385,-1407,-368,-1408,-367],[-1373,-1053,-1373,-1097,-1382,-1098,-1390,-1097,-1394,-1094,-1401,-1096,-1410,-1096,-1429,-1092,-1437,-1093,-1432,-1090,-1414,-1087,-1414,-1090,-1406,-1090,-1415,-1085,-1417,-1078,-1411,-1073,-1408,-1080,-1413,-1080,-1403,-1088,-1395,-1086,-1385,-1091,-1381,-1088,-1400,-1082,-1403,-1075,-1387,-1070,-1390,-1067,-1402,-1068,-1409,-1064,-1408,-1061,-1403,-1059,-1408,-1055,-1400,-1056,-1390,-1050,-1383,-1053,-1376,-1052,-1373,-1053],[-1342,-1103,-1345,-1106,-1351,-1104,-1361,-1104,-1366,-1100,-1362,-1099,-1345,-1100,-1342,-1103],[-1475,-867,-1482,-867,-1487,-864,-1484,-858,-1483,-844,-1481,-836,-1471,-838,-1469,-849,-1476,-852,-1469,-859,-1475,-863,-1475,-867],[-1490,-983,-1491,-1000,-1495,-1000,-1498,-995,-1495,-988,-1499,-991,-1501,-997,-1511,-996,-1506,-990,-1509,-987,-1502,-985,-1504,-982,-1499,-979,-1496,-974,-1491,-975,-1490,-983],[-1510,-975,-1513,-972,-1510,-967,-1511,-961,-1508,-960,-1503,-969,-1503,-972,-1510,-975],[-1491,-972,-1498,-973,-1504,-963,-1504,-959,-1497,-957,-1491,-972],[-1458,-1070,-1450,-1072,-1444,-1076,-1451,-1081,-1459,-1081,-1455,-1077,-1466,-1079,-1466,-1075,-1477,-1071,-1469,-1068,-1458,-1070],[-1496,-1033,-1496,-1036,-1491,-1040,-1494,-1046,-1497,-1045,-1502,-1036,-1496,-1033],[-1394,-1098,-1378,-1100,-1369,-1099,-1372,-1103,-1366,-1105,-1361,-1113,-1372,-1109,-1377,-1109,-1378,-1105,-1386,-1103,-1388,-1109,-1394,-1104,-1400,-1103,-1398,-1098,-1394,-1098],[-1428,-1081,-1420,-1082,-1423,-1087,-1429,-1085,-1439,-1086,-1444,-1081,-1440,-1078,-1428,-1081],[-1475,-888,-1480,-890,-1475,-902,-1477,-907,-1482,-906,-1487,-898,-1492,-893,-1490,-889,-1482,-888,-1478,-883,-1475,-888],[-1460,-896,-1467,-897,-1469,-893,-1464,-887,-1455,-891,-1460,-896]]],["Chad","Africa",[[480,390,480,316,462,314,459,311,459,303,453,294,448,291,450,283,443,278,442,275,445,267,440,262,437,256,447,253,451,233,458,227,457,218,450,220,441,216,434,211,434,207,425,199,415,188,407,183,393,180,383,180,378,177,382,173,372,161,353,160,336,151,331,157,328,154,317,150,310,150,309,157,302,171,287,184,280,194,285,200,297,199,313,200,306,207,301,222,302,231,302,237,295,253,290,260,281,262,272,274,269,288,276,299,287,315,309,338,315,398,319,406,312,415,312,419,304,430,303,438,300,460,320,469,480,390]]],["Central African Rep.","Africa",[[483,173,486,166,497,163,505,154,504,150,508,147,518,141,527,133,526,129,530,121,542,116,548,102,542,104,536,101,511,106,505,100,495,99,486,100,468,93,462,95,455,93,448,83,434,86,431,85,411,89,405,97,396,102,390,103,381,98,371,85,372,70,369,72,363,70,349,74,331,69,329,57,324,45,321,58,315,63,303,77,300,87,294,93,291,106,292,117,289,121,295,126,305,145,310,150,317,150,328,154,331,157,336,151,353,160,372,161,382,173,378,177,383,180,393,180,407,183,415,188,425,199,434,207,434,211,441,216,450,220,457,218,466,208,473,196,472,187,469,182,471,176,483,173]]],["Canada","North America",[[-2653,1083,-2647,1082,-2644,1076,-2651,1074,-2644,1074,-2643,1081,-2633,1083,-2640,1065,-2650,1064,-2655,1066,-2649,1067,-2657,1070,-2661,1076,-2661,1083,-2653,1083],[-2635,1064,-2633,1058,-2638,1057,-2629,1054,-2632,1052,-2624,1043,-2645,1058,-2643,1060,-2651,1063,-2635,1064],[-2544,1013,-2534,1010,-2510,1006,-2493,989,-2480,984,-2476,982,-2470,972,-2466,969,-2472,967,-2494,972,-2502,975,-2497,981,-2509,979,-2517,982,-2513,984,-2525,989,-2531,988,-2527,993,-2538,999,-2542,998,-2545,1003,-2557,1003,-2558,1009,-2550,1008,-2549,1012,-2561,1010,-2567,1015,-2558,1017,-2544,1013],[-2600,1118,-2602,1122,-2608,1122,-2615,1127,-2632,1132,-2636,1132,-2637,1136,-2642,1137,-2641,1141,-2647,1142,-2645,1144,-2676,1174,-2686,1178,-2689,1182,-2699,1186,-2701,1192,-2709,1196,-2726,1192,-2732,1183,-2736,1183,-2749,1178,-2752,1185,-2773,1196,-2774,1198,-2784,1202,-2782,1207,-2794,1207,-2799,1204,-2809,1206,-2811,1204,-2820,1206,-2820,1393,-2800,1392,-2784,1390,-2763,1383,-2734,1378,-2722,1378,-2707,1374,-2708,1377,-2718,1378,-2712,1380,-2718,1382,-2714,1386,-2706,1386,-2703,1389,-2689,1390,-2688,1394,-2678,1390,-2684,1385,-2663,1389,-2657,1393,-2649,1393,-2629,1398,-2623,1398,-2619,1401,-2610,1403,-2599,1402,-2595,1404,-2593,1400,-2619,1393,-2637,1391,-2647,1386,-2654,1385,-2668,1378,-2654,1376,-2654,1382,-2638,1386,-2636,1389,-2620,1389,-2619,1384,-2607,1393,-2582,1398,-2579,1394,-2568,1399,-2566,1402,-2554,1405,-2563,1408,-2560,1411,-2543,1405,-2532,1395,-2521,1389,-2508,1387,-2503,1389,-2507,1393,-2504,1397,-2489,1402,-2488,1395,-2482,1394,-2490,1389,-2487,1387,-2472,1388,-2464,1391,-2461,1396,-2441,1396,-2419,1393,-2406,1388,-2377,1385,-2362,1381,-2346,1379,-2321,1377,-2325,1379,-2313,1379,-2292,1375,-2279,1368,-2282,1365,-2295,1365,-2303,1363,-2309,1358,-2303,1356,-2274,1354,-2249,1354,-2220,1356,-2202,1360,-2193,1355,-2182,1354,-2176,1349,-2172,1352,-2158,1343,-2164,1341,-2170,1342,-2146,1329,-2154,1335,-2152,1340,-2143,1338,-2159,1355,-2156,1361,-2147,1361,-2129,1364,-2128,1366,-2116,1371,-2119,1373,-2129,1370,-2132,1367,-2143,1366,-2152,1367,-2155,1363,-2165,1363,-2174,1366,-2166,1372,-2149,1374,-2123,1378,-2114,1377,-2109,1369,-2104,1367,-2093,1365,-2090,1361,-2084,1361,-2069,1362,-2054,1356,-2031,1354,-2009,1357,-1995,1356,-1981,1354,-1968,1357,-1974,1359,-1973,1361,-1959,1354,-1949,1352,-1943,1355,-1944,1357,-1955,1360,-1962,1358,-1973,1367,-1964,1366,-1956,1368,-1959,1370,-1945,1369,-1940,1365,-1929,1366,-1934,1361,-1919,1365,-1927,1350,-1923,1346,-1914,1346,-1908,1340,-1927,1340,-1918,1335,-1919,1339,-1907,1340,-1905,1345,-1913,1355,-1909,1360,-1897,1361,-1873,1373,-1874,1378,-1878,1380,-1881,1376,-1890,1375,-1891,1378,-1882,1383,-1885,1386,-1872,1388,-1875,1385,-1869,1387,-1873,1390,-1885,1389,-1893,1393,-1896,1392,-1921,1397,-1930,1402,-1931,1407,-1925,1411,-1918,1411,-1918,1414,-1924,1413,-1931,1416,-1928,1425,-1920,1428,-1911,1427,-1908,1430,-1917,1432,-1904,1438,-1891,1440,-1886,1435,-1876,1435,-1875,1433,-1865,1429,-1859,1425,-1860,1417,-1848,1413,-1840,1406,-1836,1407,-1831,1404,-1840,1403,-1846,1405,-1850,1402,-1840,1401,-1858,1393,-1850,1394,-1838,1391,-1828,1393,-1826,1391,-1811,1390,-1816,1386,-1825,1386,-1815,1382,-1809,1377,-1812,1370,-1804,1365,-1798,1370,-1793,1380,-1787,1385,-1781,1385,-1761,1376,-1756,1368,-1757,1365,-1767,1366,-1764,1355,-1745,1344,-1731,1350,-1727,1356,-1719,1361,-1715,1369,-1715,1373,-1710,1375,-1697,1375,-1702,1377,-1697,1381,-1708,1385,-1710,1393,-1708,1397,-1700,1396,-1685,1397,-1673,1394,-1652,1394,-1647,1393,-1655,1390,-1646,1388,-1643,1385,-1628,1384,-1627,1382,-1639,1378,-1628,1377,-1626,1373,-1638,1369,-1651,1369,-1644,1363,-1640,1363,-1640,1357,-1625,1349,-1629,1342,-1637,1340,-1644,1335,-1653,1332,-1670,1327,-1678,1334,-1684,1335,-1691,1339,-1697,1339,-1684,1333,-1677,1326,-1686,1326,-1690,1324,-1704,1327,-1712,1331,-1733,1331,-1732,1326,-1720,1324,-1721,1320,-1746,1307,-1759,1307,-1773,1312,-1795,1319,-1797,1317,-1820,1319,-1829,1319,-1821,1317,-1820,1318,-1796,1315,-1779,1307,-1764,1306,-1748,1305,-1741,1304,-1746,1297,-1762,1284,-1776,1280,-1792,1281,-1796,1284,-1802,1283,-1797,1279,-1803,1280,-1800,1276,-1805,1273,-1816,1272,-1831,1275,-1847,1276,-1869,1281,-1874,1283,-1871,1277,-1868,1279,-1844,1274,-1846,1271,-1837,1274,-1815,1267,-1814,1262,-1817,1259,-1829,1256,-1841,1257,-1847,1256,-1839,1253,-1851,1251,-1855,1248,-1851,1243,-1863,1247,-1858,1244,-1860,1242,-1872,1239,-1866,1235,-1874,1232,-1882,1226,-1883,1220,-1893,1208,-1896,1199,-1896,1185,-1897,1182,-1894,1178,-1886,1174,-1887,1166,-1881,1175,-1866,1175,-1849,1145,-1854,1139,-1847,1139,-1822,1145,-1812,1144,-1796,1140,-1779,1137,-1762,1129,-1751,1121,-1717,1113,-1704,1107,-1707,1102,-1701,1106,-1694,1105,-1678,1106,-1652,1103,-1644,1096,-1648,1087,-1643,1076,-1643,1065,-1645,1059,-1631,1047,-1631,1045,-1619,1039,-1613,1035,-1610,1026,-1602,1026,-1594,1022,-1594,1027,-1587,1033,-1581,1029,-1578,1024,-1575,1030,-1580,1035,-1570,1045,-1574,1053,-1574,1057,-1578,1061,-1582,1074,-1580,1080,-1585,1082,-1593,1094,-1578,1098,-1558,1105,-1543,1113,-1533,1122,-1531,1127,-1530,1138,-1533,1148,-1543,1160,-1560,1168,-1570,1174,-1569,1178,-1555,1188,-1555,1194,-1547,1196,-1546,1201,-1554,1209,-1550,1211,-1556,1213,-1552,1216,-1564,1216,-1555,1224,-1555,1229,-1550,1231,-1559,1235,-1563,1242,-1561,1247,-1547,1251,-1538,1250,-1516,1246,-1507,1246,-1493,1242,-1493,1244,-1475,1249,-1453,1241,-1455,1237,-1450,1238,-1445,1237,-1440,1232,-1433,1232,-1437,1229,-1428,1223,-1414,1221,-1406,1221,-1402,1218,-1389,1220,-1389,1216,-1395,1209,-1393,1202,-1412,1200,-1396,1199,-1392,1194,-1394,1187,-1388,1187,-1391,1177,-1395,1179,-1403,1175,-1396,1174,-1385,1178,-1374,1178,-1368,1176,-1365,1168,-1355,1168,-1354,1160,-1351,1164,-1332,1171,-1326,1176,-1318,1171,-1321,1176,-1312,1182,-1308,1191,-1308,1196,-1303,1198,-1299,1205,-1294,1207,-1288,1203,-1295,1200,-1286,1201,-1285,1195,-1281,1196,-1275,1190,-1279,1188,-1271,1187,-1270,1182,-1261,1178,-1257,1173,-1268,1169,-1263,1168,-1252,1170,-1260,1162,-1250,1163,-1246,1159,-1238,1157,-1239,1152,-1249,1149,-1237,1148,-1240,1145,-1233,1144,-1227,1140,-1227,1134,-1241,1134,-1250,1136,-1235,1131,-1240,1129,-1229,1127,-1234,1125,-1227,1124,-1229,1120,-1220,1117,-1217,1119,-1207,1116,-1208,1113,-1204,1110,-1212,1101,-1204,1105,-1195,1106,-1189,1104,-1195,1098,-1185,1104,-1180,1103,-1176,1097,-1168,1095,-1159,1098,-1159,1095,-1148,1091,-1154,1088,-1163,1087,-1173,1081,-1178,1081,-1190,1077,-1196,1077,-1203,1072,-1207,1065,-1197,1070,-1186,1073,-1173,1080,-1162,1082,-1164,1085,-1148,1083,-1143,1075,-1150,1073,-1147,1069,-1137,1075,-1129,1075,-1122,1072,-1116,1064,-1118,1060,-1116,1053,-1126,1051,-1117,1050,-1114,1043,-1120,1039,-1140,1029,-1155,1029,-1169,1026,-1192,1010,-1202,1005,-1226,1004,-1234,1002,-1238,1005,-1254,1006,-1265,1005,-1275,1006,-1297,1006,-1305,1006,-1323,1004,-1330,1004,-1339,1000,-1347,987,-1361,985,-1379,977,-1387,968,-1393,964,-1410,967,-1395,962,-1398,957,-1409,948,-1414,943,-1425,936,-1438,934,-1454,926,-1460,924,-1469,915,-1474,914,-1481,910,-1480,907,-1494,900,-1504,898,-1529,881,-1536,873,-1574,872,-1583,869,-1578,858,-1581,856,-1605,847,-1626,844,-1649,834,-1654,834,-1663,840,-1661,846,-1651,852,-1648,861,-1643,871,-1651,907,-1672,916,-1669,920,-1672,922,-1680,922,-1684,931,-1691,929,-1698,938,-1729,951,-1768,966,-1785,960,-1800,960,-1802,962,-1815,962,-1817,964,-1830,961,-1843,967,-1848,966,-1850,969,-1860,972,-1874,971,-1881,973,-1892,975,-1896,980,-1897,986,-1903,987,-1903,980,-2456,980,-2461,980,-2467,989,-2471,988,-2478,990,-2481,993,-2475,993,-2480,998,-2486,995,-2496,1000,-2501,1010,-2519,1010,-2529,1011,-2530,1021,-2533,1018,-2541,1017,-2554,1023,-2553,1030,-2557,1033,-2556,1044,-2543,1048,-2544,1051,-2556,1046,-2562,1036,-2567,1043,-2561,1046,-2561,1051,-2565,1047,-2562,1058,-2567,1057,-2573,1065,-2582,1067,-2582,1073,-2571,1068,-2575,1076,-2574,1078,-2584,1073,-2586,1068,-2591,1065,-2598,1071,-2607,1074,-2601,1083,-2609,1088,-2598,1103,-2591,1109,-2596,1111,-2597,1106,-2601,1101,-2600,1107,-2602,1114,-2600,1118],[-2196,1573,-2187,1570,-2188,1567,-2215,1566,-2223,1568,-2229,1566,-2243,1567,-2263,1566,-2263,1568,-2244,1571,-2234,1571,-2221,1574,-2208,1575,-2196,1573],[-2209,1562,-2193,1562,-2195,1559,-2217,1557,-2202,1554,-2204,1551,-2214,1549,-2239,1547,-2247,1547,-2263,1551,-2264,1558,-2224,1562,-2209,1562],[-2311,1547,-2312,1545,-2326,1542,-2317,1539,-2325,1537,-2319,1535,-2324,1532,-2340,1531,-2343,1526,-2350,1525,-2360,1529,-2356,1536,-2366,1535,-2369,1531,-2376,1530,-2373,1527,-2383,1523,-2390,1527,-2394,1522,-2391,1521,-2398,1517,-2408,1517,-2415,1523,-2420,1520,-2429,1520,-2438,1521,-2448,1519,-2452,1523,-2458,1523,-2447,1528,-2432,1529,-2420,1534,-2382,1546,-2360,1548,-2346,1546,-2334,1548,-2341,1549,-2337,1551,-2324,1550,-2311,1547],[-2166,1521,-2157,1521,-2155,1519,-2160,1516,-2148,1518,-2142,1517,-2138,1514,-2134,1516,-2137,1519,-2128,1521,-2112,1519,-2110,1515,-2117,1504,-2122,1502,-2143,1499,-2156,1500,-2167,1499,-2177,1501,-2190,1498,-2211,1496,-2219,1493,-2235,1490,-2260,1488,-2273,1489,-2288,1493,-2283,1495,-2257,1500,-2236,1500,-2221,1505,-2245,1503,-2252,1504,-2259,1502,-2274,1501,-2278,1504,-2269,1508,-2280,1509,-2283,1505,-2290,1506,-2289,1502,-2302,1500,-2306,1502,-2315,1499,-2330,1503,-2350,1504,-2352,1506,-2343,1509,-2322,1510,-2302,1514,-2321,1512,-2340,1512,-2339,1515,-2300,1518,-2327,1518,-2333,1519,-2332,1521,-2324,1524,-2299,1523,-2316,1525,-2312,1529,-2300,1530,-2284,1529,-2276,1524,-2263,1525,-2254,1524,-2237,1519,-2241,1517,-2230,1516,-2221,1511,-2182,1510,-2179,1514,-2196,1517,-2189,1520,-2194,1524,-2206,1527,-2187,1535,-2177,1536,-2169,1535,-2170,1529,-2162,1525,-2166,1521],[-2290,1452,-2270,1454,-2264,1460,-2255,1460,-2241,1458,-2225,1454,-2227,1451,-2238,1447,-2233,1446,-2225,1449,-2223,1447,-2216,1451,-2204,1453,-2213,1460,-2200,1460,-2182,1455,-2174,1450,-2164,1435,-2158,1433,-2146,1438,-2154,1443,-2165,1462,-2159,1464,-2161,1467,-2142,1464,-2139,1466,-2116,1460,-2108,1456,-2105,1448,-2095,1437,-2088,1432,-2088,1427,-2091,1423,-2079,1415,-2062,1410,-2061,1413,-2040,1406,-2033,1405,-2031,1403,-2023,1403,-2019,1401,-2019,1394,-2024,1394,-2030,1397,-2033,1394,-2045,1397,-2052,1394,-2052,1391,-2067,1394,-2061,1390,-2062,1384,-2049,1390,-2040,1388,-2037,1380,-2058,1376,-2069,1376,-2087,1379,-2091,1377,-2102,1378,-2100,1382,-2125,1384,-2128,1388,-2133,1389,-2149,1380,-2167,1379,-2179,1375,-2199,1373,-2226,1371,-2263,1370,-2272,1377,-2274,1384,-2286,1385,-2312,1386,-2331,1389,-2342,1397,-2343,1402,-2331,1404,-2292,1406,-2253,1405,-2233,1406,-2242,1409,-2275,1414,-2297,1412,-2320,1412,-2327,1412,-2352,1413,-2368,1419,-2359,1423,-2328,1427,-2318,1428,-2320,1429,-2307,1429,-2312,1431,-2354,1428,-2364,1429,-2355,1433,-2377,1434,-2379,1440,-2364,1445,-2370,1449,-2363,1453,-2345,1458,-2331,1461,-2293,1467,-2283,1465,-2282,1457,-2290,1452],[-2395,1482,-2384,1484,-2383,1481,-2371,1485,-2359,1485,-2344,1483,-2310,1472,-2309,1469,-2330,1465,-2379,1454,-2388,1447,-2404,1444,-2409,1433,-2412,1430,-2429,1428,-2435,1429,-2443,1425,-2457,1422,-2468,1424,-2480,1434,-2506,1439,-2517,1440,-2508,1448,-2500,1452,-2499,1457,-2492,1459,-2497,1462,-2488,1468,-2482,1471,-2476,1475,-2485,1479,-2494,1487,-2469,1489,-2452,1489,-2435,1491,-2426,1491,-2411,1487,-2391,1485,-2395,1482],[-1390,1660,-1368,1660,-1362,1659,-1328,1659,-1337,1656,-1369,1653,-1348,1653,-1315,1657,-1306,1656,-1298,1658,-1290,1656,-1273,1656,-1272,1655,-1262,1651,-1265,1649,-1250,1650,-1230,1649,-1225,1646,-1244,1641,-1292,1635,-1305,1635,-1310,1633,-1332,1632,-1338,1630,-1374,1626,-1366,1625,-1315,1630,-1296,1630,-1310,1626,-1356,1617,-1373,1614,-1388,1608,-1395,1607,-1413,1610,-1405,1605,-1441,1602,-1432,1601,-1418,1602,-1415,1600,-1427,1598,-1428,1595,-1449,1594,-1469,1597,-1483,1598,-1493,1597,-1469,1595,-1465,1593,-1467,1590,-1510,1588,-1538,1590,-1522,1587,-1502,1584,-1490,1585,-1491,1581,-1505,1581,-1518,1582,-1548,1581,-1572,1582,-1558,1579,-1537,1580,-1525,1580,-1516,1578,-1502,1577,-1489,1574,-1498,1571,-1527,1570,-1504,1567,-1511,1564,-1517,1560,-1534,1559,-1560,1559,-1562,1550,-1574,1547,-1598,1546,-1611,1546,-1633,1550,-1626,1547,-1641,1546,-1637,1544,-1622,1545,-1606,1543,-1587,1543,-1584,1539,-1576,1538,-1566,1540,-1560,1535,-1566,1531,-1590,1526,-1614,1524,-1620,1524,-1617,1528,-1623,1530,-1636,1530,-1651,1534,-1645,1529,-1678,1529,-1684,1533,-1686,1527,-1703,1526,-1722,1529,-1729,1532,-1734,1528,-1747,1529,-1750,1528,-1768,1528,-1770,1535,-1771,1528,-1791,1530,-1790,1537,-1768,1542,-1737,1543,-1742,1546,-1756,1550,-1762,1554,-1750,1557,-1740,1558,-1723,1555,-1712,1549,-1695,1547,-1674,1548,-1658,1555,-1654,1559,-1669,1552,-1676,1551,-1690,1551,-1697,1550,-1706,1551,-1706,1555,-1711,1559,-1692,1564,-1698,1565,-1696,1571,-1700,1566,-1708,1563,-1724,1562,-1718,1567,-1738,1563,-1751,1564,-1750,1568,-1736,1575,-1705,1578,-1678,1577,-1665,1575,-1649,1578,-1683,1579,-1691,1582,-1672,1581,-1684,1584,-1702,1592,-1721,1594,-1728,1597,-1732,1602,-1726,1606,-1674,1605,-1648,1598,-1637,1594,-1621,1592,-1602,1593,-1620,1594,-1659,1606,-1651,1608,-1620,1609,-1601,1611,-1593,1613,-1568,1616,-1537,1618,-1571,1618,-1573,1621,-1566,1623,-1538,1629,-1559,1627,-1575,1623,-1586,1622,-1591,1618,-1603,1615,-1620,1613,-1647,1611,-1658,1612,-1644,1615,-1668,1614,-1682,1611,-1706,1611,-1725,1611,-1732,1613,-1725,1616,-1705,1620,-1667,1622,-1666,1623,-1716,1621,-1747,1613,-1754,1613,-1778,1616,-1785,1618,-1768,1620,-1748,1620,-1730,1621,-1699,1626,-1717,1625,-1732,1622,-1745,1622,-1792,1621,-1799,1623,-1784,1625,-1793,1626,-1778,1629,-1752,1631,-1770,1631,-1806,1628,-1811,1629,-1797,1632,-1813,1633,-1826,1631,-1834,1633,-1824,1636,-1810,1638,-1788,1638,-1771,1641,-1753,1642,-1740,1639,-1733,1641,-1711,1639,-1706,1641,-1732,1644,-1698,1649,-1672,1647,-1660,1643,-1647,1642,-1653,1645,-1611,1640,-1589,1637,-1603,1641,-1640,1646,-1649,1649,-1634,1650,-1642,1653,-1632,1653,-1616,1652,-1624,1655,-1613,1655,-1602,1654,-1575,1654,-1597,1656,-1603,1658,-1584,1659,-1571,1658,-1552,1658,-1528,1653,-1520,1651,-1511,1652,-1538,1658,-1543,1660,-1515,1661,-1488,1660,-1465,1655,-1453,1654,-1469,1658,-1456,1662,-1440,1662,-1428,1660,-1417,1662,-1399,1662,-1390,1660],[-1910,1556,-1872,1555,-1863,1553,-1870,1549,-1920,1550,-1925,1552,-1923,1554,-1910,1556],[-1871,1501,-1871,1494,-1894,1493,-1906,1496,-1917,1497,-1932,1501,-1923,1507,-1913,1511,-1901,1512,-1889,1512,-1875,1507,-1871,1501],[-2000,1479,-1983,1475,-1952,1478,-1944,1477,-1940,1473,-1952,1471,-1945,1468,-1956,1466,-1969,1460,-1950,1460,-1942,1455,-1943,1453,-1931,1454,-1929,1450,-1936,1446,-1932,1444,-1935,1441,-1932,1437,-1952,1433,-1964,1433,-1969,1435,-1964,1429,-1973,1426,-1983,1427,-1995,1435,-2012,1443,-2025,1446,-2034,1446,-2039,1450,-2048,1452,-2054,1456,-2047,1461,-2038,1461,-2027,1455,-2010,1455,-2008,1460,-2002,1459,-2009,1465,-1999,1464,-2005,1467,-2018,1466,-2029,1469,-2026,1471,-2020,1472,-2018,1476,-2000,1476,-2000,1479],[-1698,1305,-1692,1309,-1682,1304,-1668,1302,-1664,1299,-1653,1296,-1641,1293,-1636,1289,-1634,1283,-1638,1281,-1617,1282,-1606,1275,-1621,1269,-1639,1273,-1648,1274,-1649,1279,-1661,1280,-1661,1283,-1672,1281,-1675,1276,-1686,1272,-1693,1266,-1699,1264,-1710,1263,-1716,1274,-1744,1272,-1738,1278,-1725,1283,-1727,1291,-1724,1300,-1722,1308,-1719,1314,-1711,1318,-1702,1312,-1705,1310,-1698,1305],[-1954,1529,-1951,1524,-1952,1517,-1958,1515,-1948,1513,-1947,1508,-1953,1510,-1958,1508,-1953,1503,-1961,1504,-1959,1501,-1971,1500,-1988,1501,-1993,1500,-2005,1500,-2009,1504,-2003,1505,-2015,1507,-1992,1513,-1998,1514,-2024,1512,-2029,1512,-2051,1510,-2056,1512,-2039,1518,-2025,1515,-2037,1522,-2031,1524,-2043,1526,-2037,1529,-2027,1528,-2021,1525,-2000,1519,-1994,1519,-2002,1522,-1991,1523,-2008,1525,-2000,1526,-2018,1530,-2008,1532,-1993,1532,-1983,1529,-1978,1529,-1980,1532,-1974,1534,-1954,1529],[-2069,1586,-2058,1585,-2053,1582,-2052,1578,-2048,1580,-2034,1582,-2021,1578,-2018,1576,-2009,1576,-1992,1572,-1997,1569,-1995,1566,-1983,1562,-1983,1557,-1999,1556,-2012,1558,-2021,1564,-2037,1565,-2052,1565,-2055,1567,-2086,1565,-2095,1567,-2100,1570,-2095,1572,-2075,1570,-2072,1572,-2080,1573,-2067,1575,-2080,1575,-2078,1578,-2083,1580,-2096,1576,-2098,1581,-2111,1581,-2108,1586,-2074,1587,-2069,1586],[-1838,1623,-1825,1617,-1814,1614,-1813,1612,-1797,1610,-1783,1610,-1784,1605,-1777,1603,-1764,1602,-1772,1605,-1773,1608,-1762,1609,-1753,1607,-1753,1604,-1758,1602,-1744,1601,-1740,1598,-1746,1592,-1733,1593,-1724,1592,-1720,1590,-1713,1592,-1701,1587,-1706,1584,-1722,1582,-1740,1578,-1752,1574,-1757,1574,-1762,1579,-1765,1573,-1763,1570,-1775,1572,-1772,1568,-1776,1564,-1782,1564,-1801,1572,-1801,1571,-1790,1563,-1803,1566,-1813,1566,-1807,1564,-1812,1563,-1838,1565,-1854,1568,-1854,1570,-1837,1571,-1865,1572,-1873,1575,-1863,1576,-1878,1577,-1883,1580,-1866,1583,-1854,1584,-1851,1586,-1827,1587,-1845,1587,-1856,1589,-1879,1586,-1879,1588,-1888,1588,-1902,1586,-1915,1588,-1913,1591,-1890,1593,-1888,1595,-1906,1593,-1920,1594,-1932,1598,-1935,1603,-1916,1601,-1893,1601,-1892,1604,-1908,1603,-1913,1605,-1927,1606,-1922,1608,-1911,1607,-1923,1611,-1923,1614,-1905,1614,-1898,1611,-1879,1611,-1892,1613,-1896,1615,-1910,1617,-1905,1620,-1877,1622,-1867,1622,-1868,1624,-1884,1625,-1884,1627,-1867,1627,-1848,1626,-1838,1623],[-1886,1538,-1876,1538,-1864,1535,-1871,1529,-1860,1532,-1846,1532,-1836,1534,-1823,1533,-1815,1532,-1817,1529,-1786,1526,-1788,1524,-1806,1523,-1825,1525,-1826,1523,-1805,1521,-1784,1515,-1793,1511,-1778,1509,-1777,1512,-1771,1513,-1764,1510,-1755,1512,-1751,1510,-1745,1512,-1736,1510,-1719,1508,-1721,1510,-1700,1513,-1692,1513,-1679,1516,-1665,1515,-1643,1517,-1623,1515,-1620,1513,-1606,1513,-1606,1510,-1593,1509,-1593,1504,-1607,1501,-1595,1500,-1588,1498,-1603,1496,-1606,1492,-1625,1491,-1636,1490,-1659,1491,-1662,1496,-1671,1498,-1667,1495,-1672,1491,-1689,1490,-1701,1492,-1702,1491,-1719,1490,-1735,1491,-1733,1490,-1768,1490,-1771,1492,-1767,1496,-1771,1497,-1777,1494,-1797,1491,-1811,1492,-1823,1495,-1830,1493,-1839,1496,-1849,1508,-1841,1513,-1844,1517,-1862,1527,-1873,1525,-1895,1526,-1905,1525,-1921,1530,-1919,1531,-1938,1535,-1928,1536,-1935,1539,-1917,1541,-1886,1538],[-1924,1571,-1911,1570,-1898,1567,-1907,1564,-1899,1562,-1902,1560,-1940,1556,-1942,1559,-1953,1562,-1939,1563,-1956,1565,-1965,1569,-1961,1571,-1964,1576,-1952,1576,-1932,1574,-1924,1571],[-1863,1483,-1844,1479,-1833,1481,-1822,1480,-1807,1477,-1819,1471,-1832,1461,-1842,1455,-1848,1454,-1867,1456,-1884,1455,-1875,1453,-1871,1448,-1877,1445,-1881,1441,-1904,1441,-1905,1450,-1911,1456,-1913,1474,-1908,1475,-1896,1473,-1902,1480,-1890,1482,-1863,1483],[-1949,1393,-1945,1393,-1926,1387,-1914,1375,-1928,1369,-1949,1371,-1965,1375,-1966,1377,-1977,1377,-1989,1378,-1989,1383,-1978,1383,-1969,1387,-1971,1391,-1963,1390,-1965,1395,-1956,1397,-1949,1393],[-1222,919,-1217,919,-1221,914,-1214,915,-1209,919,-1215,919,-1206,926,-1197,923,-1197,919,-1208,913,-1226,911,-1230,919,-1217,936,-1208,940,-1207,935,-1212,923,-1222,919],[-1342,903,-1349,906,-1349,912,-1356,914,-1356,942,-1365,947,-1377,944,-1385,949,-1400,934,-1405,925,-1406,918,-1414,911,-1418,905,-1427,906,-1430,900,-1494,900,-1471,908,-1463,920,-1438,933,-1425,935,-1410,941,-1392,956,-1380,966,-1365,973,-1351,977,-1324,984,-1310,985,-1297,984,-1285,978,-1290,977,-1285,974,-1287,968,-1305,960,-1319,964,-1329,961,-1315,957,-1310,954,-1300,957,-1294,955,-1298,947,-1306,942,-1297,941,-1298,938,-1291,925,-1278,923,-1281,920,-1266,915,-1254,915,-1250,912,-1239,917,-1238,914,-1230,914,-1226,909,-1229,907,-1221,906,-1250,897,-1266,893,-1272,894,-1275,890,-1280,893,-1287,889,-1286,887,-1297,877,-1307,873,-1307,871,-1315,871,-1318,876,-1323,876,-1324,883,-1322,887,-1313,895,-1298,902,-1287,906,-1287,903,-1267,907,-1282,908,-1298,907,-1286,917,-1292,916,-1298,913,-1318,904,-1322,905,-1329,902,-1337,901,-1342,903],[-1109,1031,-1112,1028,-1121,1027,-1116,1021,-1134,1001,-1136,992,-1125,1002,-1123,999,-1111,1000,-1121,994,-1117,993,-1122,989,-1104,990,-1105,984,-1089,991,-1089,987,-1079,989,-1072,986,-1071,983,-1083,976,-1074,974,-1081,968,-1071,970,-1061,973,-1063,968,-1072,964,-1071,962,-1077,956,-1072,953,-1066,960,-1057,962,-1063,953,-1062,949,-1056,955,-1053,951,-1062,933,-1072,934,-1072,943,-1081,936,-1084,938,-1077,948,-1080,955,-1084,957,-1091,947,-1097,948,-1106,938,-1116,937,-1117,941,-1110,943,-1104,949,-1097,951,-1107,953,-1109,950,-1117,951,-1117,956,-1124,953,-1139,951,-1167,954,-1182,951,-1187,957,-1185,960,-1167,970,-1183,970,-1174,972,-1168,982,-1162,982,-1160,985,-1164,988,-1160,991,-1156,990,-1159,994,-1146,1014,-1135,1026,-1121,1031,-1114,1029,-1109,1031],[-1732,1420,-1713,1423,-1702,1423,-1697,1420,-1693,1430,-1694,1433,-1705,1434,-1718,1440,-1706,1445,-1687,1441,-1697,1446,-1692,1448,-1707,1448,-1713,1453,-1712,1456,-1705,1459,-1686,1457,-1708,1461,-1709,1462,-1700,1467,-1688,1469,-1676,1468,-1675,1472,-1653,1475,-1639,1475,-1628,1473,-1623,1466,-1612,1462,-1612,1459,-1606,1455,-1625,1446,-1612,1448,-1619,1444,-1614,1442,-1617,1438,-1602,1444,-1601,1448,-1593,1447,-1586,1448,-1580,1445,-1580,1441,-1572,1438,-1577,1442,-1574,1447,-1555,1444,-1551,1444,-1566,1447,-1567,1452,-1551,1455,-1538,1454,-1524,1451,-1514,1451,-1506,1450,-1501,1445,-1512,1438,-1498,1442,-1485,1441,-1486,1437,-1498,1435,-1494,1434,-1497,1428,-1488,1433,-1476,1435,-1474,1434,-1484,1428,-1474,1432,-1464,1426,-1466,1431,-1458,1434,-1433,1430,-1425,1427,-1430,1422,-1437,1422,-1453,1417,-1446,1417,-1440,1420,-1424,1420,-1416,1422,-1413,1420,-1415,1416,-1432,1411,-1426,1410,-1429,1403,-1420,1412,-1411,1415,-1399,1417,-1383,1415,-1370,1412,-1367,1410,-1377,1406,-1386,1406,-1401,1401,-1398,1401,-1385,1404,-1375,1404,-1380,1400,-1375,1399,-1362,1406,-1357,1406,-1347,1401,-1344,1395,-1360,1395,-1385,1390,-1370,1392,-1361,1390,-1347,1389,-1334,1386,-1336,1383,-1350,1383,-1359,1385,-1372,1384,-1355,1381,-1358,1376,-1366,1377,-1377,1375,-1367,1375,-1361,1371,-1334,1369,-1341,1367,-1337,1364,-1324,1366,-1328,1357,-1319,1361,-1320,1359,-1310,1359,-1311,1355,-1300,1361,-1300,1356,-1293,1357,-1283,1352,-1280,1347,-1294,1347,-1287,1345,-1277,1345,-1272,1348,-1261,1345,-1265,1340,-1274,1336,-1259,1339,-1248,1338,-1239,1340,-1226,1333,-1231,1331,-1238,1334,-1242,1333,-1233,1330,-1231,1327,-1237,1326,-1251,1328,-1251,1325,-1240,1321,-1252,1321,-1248,1317,-1253,1313,-1263,1313,-1269,1317,-1267,1312,-1268,1302,-1272,1299,-1278,1302,-1287,1303,-1285,1308,-1291,1302,-1302,1309,-1308,1316,-1297,1320,-1289,1326,-1300,1322,-1316,1320,-1319,1323,-1330,1326,-1336,1331,-1346,1330,-1346,1326,-1357,1330,-1354,1325,-1344,1321,-1351,1318,-1357,1319,-1369,1325,-1375,1324,-1364,1322,-1365,1319,-1357,1315,-1358,1311,-1351,1313,-1342,1309,-1347,1307,-1333,1299,-1324,1297,-1319,1298,-1305,1293,-1310,1291,-1302,1289,-1307,1285,-1303,1281,-1294,1281,-1288,1274,-1291,1274,-1290,1265,-1293,1265,-1298,1271,-1304,1275,-1300,1267,-1301,1265,-1294,1259,-1303,1259,-1304,1253,-1324,1262,-1328,1261,-1344,1266,-1358,1275,-1354,1268,-1370,1275,-1378,1274,-1363,1263,-1354,1262,-1340,1254,-1333,1252,-1326,1246,-1320,1244,-1321,1238,-1325,1237,-1349,1243,-1368,1245,-1382,1248,-1391,1255,-1405,1255,-1425,1261,-1439,1269,-1429,1270,-1435,1274,-1444,1274,-1445,1278,-1450,1276,-1453,1280,-1469,1288,-1465,1292,-1478,1292,-1490,1293,-1493,1296,-1498,1296,-1493,1291,-1501,1289,-1514,1290,-1515,1288,-1534,1285,-1556,1287,-1563,1292,-1562,1299,-1558,1301,-1547,1304,-1547,1309,-1530,1307,-1517,1305,-1514,1306,-1503,1306,-1501,1307,-1488,1308,-1485,1310,-1471,1310,-1475,1315,-1489,1323,-1466,1334,-1461,1335,-1456,1341,-1444,1345,-1451,1353,-1466,1367,-1473,1366,-1479,1372,-1488,1372,-1498,1380,-1509,1379,-1528,1374,-1532,1374,-1531,1380,-1519,1381,-1513,1383,-1516,1386,-1528,1389,-1530,1394,-1535,1391,-1543,1393,-1540,1397,-1552,1397,-1555,1405,-1566,1405,-1581,1412,-1587,1407,-1579,1406,-1576,1401,-1586,1398,-1622,1402,-1633,1402,-1618,1397,-1618,1395,-1631,1399,-1643,1397,-1663,1400,-1677,1399,-1709,1402,-1716,1401,-1726,1403,-1733,1408,-1743,1408,-1758,1405,-1768,1409,-1777,1410,-1784,1415,-1789,1421,-1770,1421,-1757,1419,-1744,1420,-1757,1424,-1782,1426,-1797,1430,-1800,1439,-1793,1443,-1797,1448,-1787,1456,-1785,1461,-1774,1468,-1754,1474,-1735,1477,-1719,1477,-1702,1476,-1699,1474,-1714,1469,-1722,1465,-1733,1457,-1733,1455,-1726,1449,-1727,1442,-1721,1435,-1700,1427,-1708,1425,-1719,1423,-1732,1420],[-1236,982,-1244,982,-1261,985,-1271,988,-1278,993,-1289,997,-1283,999,-1257,994,-1236,986,-1236,982],[-1276,929,-1274,931,-1263,928,-1243,930,-1240,928,-1251,924,-1251,920,-1258,920,-1261,925,-1266,923,-1273,925,-1275,928,-1282,928,-1288,933,-1280,941,-1282,936,-1276,929],[-1640,1259,-1642,1253,-1660,1244,-1674,1243,-1678,1250,-1668,1258,-1640,1259],[-1591,1248,-1586,1245,-1586,1241,-1593,1233,-1598,1233,-1606,1237,-1605,1243,-1597,1248,-1591,1248],[-1513,1366,-1503,1365,-1503,1351,-1508,1347,-1516,1346,-1534,1345,-1540,1345,-1546,1354,-1545,1357,-1535,1365,-1527,1366,-1513,1366],[-1591,1473,-1566,1473,-1544,1470,-1526,1462,-1522,1458,-1528,1456,-1557,1458,-1566,1458,-1590,1455,-1599,1457,-1604,1465,-1616,1468,-1616,1475,-1608,1475,-1591,1473],[-1615,1055,-1620,1055,-1641,1061,-1637,1064,-1623,1064,-1615,1058,-1615,1055],[-1579,1125,-1583,1118,-1584,1124,-1588,1119,-1595,1116,-1590,1122,-1598,1117,-1600,1119,-1590,1127,-1589,1124,-1585,1132,-1579,1128,-1579,1125],[-1797,1545,-1805,1544,-1823,1548,-1823,1552,-1817,1553,-1803,1552,-1794,1549,-1797,1545],[-2091,1543,-2104,1544,-2121,1554,-2112,1555,-2091,1547,-2091,1543],[-1976,1600,-1977,1595,-1990,1598,-2000,1598,-2003,1600,-1996,1603,-1983,1602,-1976,1600],[-2106,1458,-2121,1464,-2124,1466,-2138,1470,-2132,1474,-2110,1475,-2102,1475,-2093,1472,-2092,1467,-2096,1463,-2106,1458],[-2045,1520,-2041,1519,-2052,1516,-2066,1515,-2061,1518,-2075,1518,-2076,1521,-2085,1521,-2087,1524,-2062,1526,-2052,1526,-2050,1522,-2045,1520],[-2080,1532,-2074,1532,-2061,1529,-2069,1527,-2085,1527,-2092,1532,-2084,1533,-2080,1532],[-2367,1512,-2376,1510,-2388,1512,-2373,1518,-2355,1522,-2353,1519,-2367,1512],[-2277,1555,-2292,1555,-2301,1559,-2287,1562,-2275,1558,-2277,1555],[-2571,1059,-2570,1050,-2574,1046,-2575,1055,-2578,1053,-2583,1059,-2581,1066,-2573,1062,-2571,1059],[-1472,1356,-1491,1357,-1494,1361,-1488,1362,-1469,1359,-1472,1356],[-1558,1269,-1551,1266,-1559,1262,-1570,1269,-1558,1269],[-1965,1477,-1979,1476,-1988,1478,-1978,1480,-1954,1482,-1955,1480,-1965,1477],[-1589,1396,-1591,1393,-1601,1393,-1600,1390,-1616,1394,-1604,1396,-1599,1395,-1589,1396],[-1584,1377,-1588,1378,-1578,1383,-1572,1387,-1565,1386,-1577,1378,-1584,1377],[-1674,1316,-1665,1314,-1667,1313,-1682,1315,-1688,1323,-1674,1318,-1674,1316],[-1732,1355,-1737,1356,-1739,1362,-1734,1366,-1729,1365,-1728,1359,-1732,1355],[-2034,1554,-2048,1555,-2049,1557,-2033,1558,-2020,1555,-2034,1554],[-1795,1530,-1803,1530,-1810,1536,-1799,1537,-1794,1535,-1795,1530],[-2082,1501,-2098,1503,-2093,1507,-2087,1509,-2076,1507,-2073,1504,-2082,1501]]],["Cameroon","Africa",[[171,95,176,104,179,116,181,120,193,131,196,135,203,140,210,138,212,141,221,134,223,129,231,134,232,138,237,142,235,145,240,152,245,166,248,172,252,172,256,178,259,189,263,191,265,201,268,203,271,212,278,223,291,230,293,242,290,246,284,248,281,262,290,260,295,253,302,237,302,231,301,222,306,207,313,200,297,199,285,200,280,194,287,184,302,171,309,157,310,150,305,145,295,126,289,121,292,117,291,106,294,93,300,87,303,77,315,63,321,58,324,45,321,34,315,38,298,40,290,43,266,43,264,45,227,46,227,43,200,43,196,46,199,62,191,76,195,77,190,81,189,78,180,82,178,91,171,91,171,95]]],["Cambodia","Asia",[[2150,294,2147,283,2152,269,2149,261,2151,251,2148,245,2143,246,2139,242,2128,239,2128,234,2120,235,2117,233,2117,226,2123,220,2123,216,2115,220,2100,218,2101,215,2097,211,2089,208,2079,212,2071,212,2074,218,2071,223,2067,218,2063,218,2062,229,2059,234,2055,242,2055,249,2050,253,2046,271,2051,272,2058,283,2064,287,2072,288,2076,287,2096,289,2101,285,2104,287,2107,282,2111,283,2118,279,2122,281,2120,287,2130,292,2136,286,2142,288,2150,294]]],["Myanmar","Asia",[[2002,406,1998,408,1989,407,1990,404,1980,401,1978,395,1965,394,1960,395,1956,389,1954,379,1955,372,1950,370,1953,366,1956,354,1969,340,1970,335,1976,324,1972,321,1971,308,1964,304,1965,296,1971,287,1979,281,1983,274,1982,262,1984,255,1988,251,1992,236,1984,222,1975,213,1974,204,1971,201,1969,214,1974,220,1975,232,1973,235,1974,245,1971,263,1965,275,1963,273,1962,283,1956,297,1954,318,1952,320,1954,331,1948,330,1944,341,1939,346,1938,341,1932,331,1915,323,1908,314,1907,321,1904,317,1899,316,1897,321,1893,318,1894,328,1889,322,1885,320,1892,351,1889,364,1882,377,1881,386,1879,378,1874,381,1870,387,1877,385,1880,389,1867,401,1860,401,1861,408,1858,407,1854,411,1854,406,1846,416,1844,426,1847,429,1853,426,1851,440,1854,443,1859,440,1863,447,1862,454,1863,461,1867,463,1868,474,1866,480,1874,480,1883,478,1886,486,1894,501,1891,505,1900,515,1903,521,1903,532,1918,541,1921,544,1933,547,1941,542,1938,549,1939,554,1947,559,1946,564,1953,570,1962,563,1966,551,1973,551,1975,536,1972,517,1967,512,1963,512,1958,505,1951,490,1953,488,1953,478,1960,481,1977,482,1974,477,1977,472,1977,464,1987,462,1988,457,1984,443,1998,441,2000,434,2004,429,2011,429,2022,435,2023,431,2015,426,2010,418,2005,415,2002,406]]],["Burundi","Africa",[[611,-48,609,-57,616,-60,616,-66,609,-72,603,-82,594,-89,588,-89,584,-78,584,-61,580,-54,581,-52,588,-56,597,-54,599,-47,611,-48]]],["Burkina Faso","Africa",[[18,220,10,220,-1,222,-6,223,-14,220,-57,220,-58,212,-56,209,-55,193,-54,190,-56,189,-64,198,-78,198,-87,193,-99,199,-102,205,-110,209,-110,221,-106,224,-105,230,-106,237,-96,241,-89,247,-90,253,-85,256,-87,262,-81,268,-72,264,-66,266,-64,273,-58,274,-57,279,-49,285,-42,283,-39,289,-34,290,-21,296,-15,301,-5,301,4,298,3,290,12,274,24,267,20,267,20,261,31,253,42,254,44,248,41,247,48,238,40,228,29,229,18,220]]],["Bulgaria","Europe",[[560,839,551,838,546,842,532,839,526,834,521,833,523,828,505,825,490,831,481,831,473,828,458,827,460,834,457,840,447,846,450,849,449,857,454,858,460,864,451,869,448,874,448,880,454,885,460,881,458,877,465,877,485,875,489,876,510,873,524,880,542,883,549,880,558,880,561,876,572,875,569,868,563,868,559,864,558,855,550,849,554,847,560,839]]],["Brunei","Asia",[[2301,98,2295,94,2297,88,2292,80,2281,92,2286,92,2297,99,2301,98]]],["Brazil","South America",[[-1338,24,-1326,15,-1314,20,-1311,14,-1302,22,-1295,25,-1282,32,-1281,38,-1268,44,-1268,48,-1281,50,-1281,56,-1284,64,-1284,72,-1296,85,-1285,83,-1280,79,-1266,78,-1259,72,-1255,73,-1254,80,-1248,83,-1243,82,-1231,86,-1226,90,-1220,91,-1212,100,-1215,104,-1203,105,-1200,102,-1202,90,-1194,88,-1191,79,-1197,72,-1197,68,-1200,54,-1195,45,-1195,38,-1185,28,-1177,24,-1170,26,-1167,32,-1161,30,-1160,33,-1152,34,-1148,38,-1142,40,-1137,38,-1130,39,-1120,37,-1118,41,-1123,46,-1119,50,-1115,48,-1100,52,-1092,47,-1083,42,-1075,47,-1059,44,-1054,47,-1040,74,-1033,81,-1031,86,-1024,82,-1022,73,-1021,66,-1014,44,-1009,37,-999,33,-998,23,-1006,17,-1016,3,-1026,-2,-1028,-8,-1034,-15,-1034,-20,-1040,-28,-1045,-27,-1053,-31,-1039,-32,-1018,-19,-1018,-22,-1014,-35,-1008,-40,-1000,-37,-994,-39,-986,-35,-991,-50,-990,-52,-984,-38,-980,-37,-974,-30,-969,-32,-969,-23,-962,-15,-948,-13,-936,-16,-932,-19,-924,-21,-913,-27,-909,-27,-907,-34,-902,-29,-893,-35,-891,-41,-895,-45,-893,-47,-889,-43,-894,-63,-889,-59,-886,-51,-882,-50,-884,-56,-879,-52,-869,-50,-868,-48,-859,-49,-845,-56,-838,-55,-826,-59,-809,-56,-799,-57,-770,-74,-761,-84,-753,-92,-746,-94,-744,-98,-732,-102,-720,-101,-711,-103,-705,-111,-700,-128,-696,-146,-697,-159,-703,-179,-707,-185,-717,-195,-728,-210,-739,-216,-748,-230,-754,-242,-765,-257,-770,-259,-774,-252,-777,-256,-777,-263,-782,-272,-780,-282,-781,-293,-778,-317,-782,-335,-784,-346,-783,-354,-790,-360,-795,-373,-794,-386,-797,-393,-800,-395,-808,-411,-816,-418,-821,-430,-820,-438,-822,-442,-834,-446,-840,-452,-841,-459,-859,-459,-862,-454,-864,-460,-874,-460,-877,-458,-893,-461,-891,-465,-899,-468,-908,-474,-909,-476,-919,-476,-937,-485,-943,-490,-958,-500,-964,-508,-968,-505,-974,-510,-968,-512,-971,-516,-974,-534,-971,-544,-973,-551,-972,-562,-976,-572,-985,-577,-995,-587,-1001,-596,-1006,-609,-1012,-618,-1023,-630,-1041,-642,-1041,-637,-1034,-636,-1023,-627,-1023,-622,-1014,-614,-1013,-605,-1019,-607,-1024,-604,-1026,-615,-1029,-621,-1039,-628,-1044,-638,-1043,-643,-1047,-649,-1053,-663,-1067,-675,-1071,-672,-1071,-663,-1062,-655,-1072,-648,-1075,-641,-1084,-637,-1092,-630,-1105,-624,-1111,-618,-1120,-622,-1120,-617,-1124,-613,-1137,-602,-1144,-606,-1152,-604,-1144,-596,-1139,-592,-1130,-582,-1125,-575,-1115,-564,-1102,-557,-1097,-551,-1087,-548,-1077,-542,-1073,-525,-1078,-513,-1083,-510,-1092,-512,-1089,-504,-1085,-481,-1093,-476,-1104,-480,-1108,-479,-1113,-456,-1112,-453,-1117,-446,-1124,-446,-1128,-442,-1139,-445,-1159,-442,-1157,-420,-1163,-403,-1157,-400,-1163,-395,-1156,-382,-1151,-366,-1157,-350,-1160,-350,-1168,-345,-1169,-333,-1167,-326,-1171,-327,-1204,-325,-1205,-310,-1212,-302,-1205,-302,-1206,-292,-1210,-284,-1210,-276,-1222,-270,-1236,-271,-1243,-263,-1255,-260,-1261,-253,-1267,-254,-1272,-250,-1288,-249,-1290,-245,-1300,-240,-1308,-225,-1306,-220,-1309,-212,-1306,-205,-1308,-194,-1325,-197,-1335,-200,-1342,-205,-1352,-210,-1354,-214,-1361,-214,-1368,-220,-1375,-222,-1377,-220,-1392,-219,-1399,-219,-1408,-221,-1413,-220,-1413,-196,-1411,-189,-1425,-199,-1444,-200,-1448,-190,-1456,-188,-1464,-188,-1459,-180,-1471,-167,-1476,-159,-1474,-156,-1480,-151,-1475,-147,-1475,-138,-1463,-129,-1465,-122,-1460,-113,-1458,-102,-1454,-101,-1437,-90,-1419,-87,-1416,-83,-1408,-83,-1405,-86,-1399,-85,-1388,-24,-1393,-10,-1401,-3,-1401,12,-1389,15,-1383,13,-1383,17,-1387,21,-1397,21,-1397,34,-1364,34,-1364,40,-1360,35,-1356,36,-1350,42,-1347,42,-1342,32,-1342,24,-1338,24],[-993,-5,-982,-3,-972,-5,-968,-7,-971,-17,-977,-25,-979,-30,-983,-28,-985,-32,-990,-30,-996,-36,-1010,-36,-1015,-25,-1012,-21,-1016,-20,-1015,-13,-1013,-5,-1005,-2,-993,-5],[-1037,-29,-1031,-13,-1025,-11,-1023,-13,-1026,-20,-1037,-29]]],["Botswana","Africa",[[505,-356,504,-358,515,-373,523,-391,534,-398,544,-403,546,-410,554,-411,553,-421,561,-431,580,-436,582,-441,587,-444,583,-444,574,-451,564,-454,555,-464,546,-469,540,-474,537,-485,528,-492,518,-495,512,-512,509,-514,495,-516,478,-512,465,-505,458,-509,453,-521,444,-528,442,-532,433,-537,415,-537,413,-529,416,-523,416,-518,407,-501,400,-496,400,-440,419,-440,420,-366,440,-364,462,-360,466,-361,472,-369,487,-360,491,-361,498,-356,505,-356]]],["Bosnia and Herz.","Europe",[[384,871,379,870,372,861,369,859,371,853,369,851,353,858,352,859,352,861,346,866,345,869,334,876,324,884,323,889,315,895,316,904,321,904,326,900,331,904,338,906,343,903,356,902,360,903,373,902,380,897,387,898,383,891,383,886,392,881,385,879,390,874,384,871]]],["Bolivia","South America",[[-1390,-350,-1393,-344,-1380,-333,-1378,-325,-1384,-323,-1388,-312,-1383,-305,-1387,-299,-1385,-292,-1378,-284,-1382,-274,-1380,-270,-1380,-258,-1374,-250,-1392,-219,-1377,-220,-1375,-222,-1368,-220,-1361,-214,-1354,-214,-1352,-210,-1342,-205,-1335,-200,-1325,-197,-1308,-194,-1306,-205,-1309,-212,-1306,-220,-1308,-225,-1300,-240,-1290,-245,-1288,-249,-1272,-250,-1267,-254,-1261,-253,-1255,-260,-1243,-263,-1236,-271,-1222,-270,-1210,-276,-1210,-284,-1206,-292,-1205,-302,-1212,-302,-1205,-310,-1204,-325,-1171,-327,-1167,-326,-1169,-333,-1168,-345,-1160,-350,-1157,-350,-1151,-366,-1156,-382,-1163,-395,-1157,-400,-1163,-403,-1164,-396,-1182,-386,-1200,-386,-1235,-393,-1238,-401,-1246,-411,-1246,-421,-1253,-445,-1257,-440,-1276,-440,-1279,-441,-1286,-457,-1292,-445,-1301,-442,-1315,-442,-1324,-436,-1327,-442,-1334,-444,-1344,-456,-1352,-458,-1358,-456,-1360,-441,-1364,-432,-1364,-426,-1371,-418,-1370,-412,-1375,-409,-1375,-402,-1372,-401,-1374,-394,-1369,-389,-1379,-379,-1382,-361,-1386,-359,-1390,-350]]],["Bhutan","Asia",[[1833,555,1832,551,1840,549,1842,546,1841,538,1833,536,1815,535,1807,538,1795,534,1777,539,1775,544,1778,546,1779,549,1791,562,1800,566,1807,565,1807,562,1822,559,1825,561,1832,559,1833,555]]],["Benin","Africa",[[32,124,36,126,32,134,33,140,32,181,28,187,27,200,15,208,18,220,29,229,40,228,48,238,47,244,58,247,72,234,70,228,74,222,77,212,72,206,71,198,66,196,61,182,55,181,54,157,55,134,54,127,32,124]]],["Belize","North America",[[-1783,356,-1783,359,-1776,359,-1770,369,-1766,369,-1762,362,-1765,352,-1766,333,-1774,325,-1778,318,-1785,318,-1783,356]]],["Belgium","Europe",[[84,1028,95,1030,110,1026,117,1023,113,1017,120,1015,125,1012,127,1006,122,1002,120,1003,115,998,116,991,110,990,106,994,97,996,97,1003,93,1000,83,1000,83,1005,73,1007,73,1009,65,1011,62,1016,57,1014,51,1022,67,1028,78,1024,84,1028]]],["Belarus","Europe",[[635,1042,620,1041,611,1032,611,1025,603,1030,587,1028,583,1032,575,1029,572,1031,545,1032,543,1035,519,1038,505,1039,487,1037,479,1032,472,1030,473,1041,464,1045,468,1050,477,1053,478,1061,470,1079,495,1079,511,1087,517,1098,526,1103,532,1103,535,1106,529,1107,532,1113,541,1117,552,1116,558,1122,563,1123,571,1122,575,1119,582,1120,587,1119,590,1114,599,1117,609,1116,618,1111,616,1106,620,1101,616,1096,623,1092,628,1084,636,1081,635,1076,649,1074,654,1067,643,1062,628,1064,625,1060,631,1056,632,1046,635,1042]]],["Bangladesh","Asia",[[1781,442,1777,461,1771,473,1774,486,1763,490,1760,493,1763,498,1766,498,1769,504,1778,504,1775,510,1769,511,1762,518,1763,522,1770,530,1774,526,1779,525,1780,528,1786,521,1791,520,1792,524,1796,519,1797,506,1809,503,1841,503,1848,500,1845,498,1841,487,1838,484,1827,482,1823,472,1826,462,1829,464,1832,460,1839,470,1839,474,1845,474,1847,459,1850,454,1851,440,1853,426,1847,429,1844,426,1846,416,1841,423,1840,434,1836,445,1830,458,1824,453,1819,452,1812,463,1809,455,1812,445,1805,437,1801,438,1804,443,1799,440,1798,448,1796,440,1787,434,1782,437,1781,442]]],["Bahamas","North America",[[-1553,485,-1551,483,-1552,475,-1555,475,-1560,484,-1553,485],[-1555,494,-1555,489,-1561,486,-1569,493,-1563,500,-1559,502,-1555,494]]],["Azerbaijan","Asia",[[896,793,895,794,901,795,909,790,915,791,915,788,922,778,911,779,904,784,896,793],[977,769,972,768,960,776,965,780,963,786,966,788,960,794,955,793,937,783,930,778,928,788,930,791,924,792,912,800,917,800,919,805,911,808,908,813,912,817,900,826,906,829,914,827,916,824,923,824,929,821,933,826,926,830,924,835,929,838,935,836,944,829,945,826,957,824,961,829,968,832,971,837,982,826,985,821,996,812,1000,812,1007,806,998,806,991,804,987,792,987,787,984,781,980,783,977,776,977,769]]],["Austria","Europe",[[191,945,190,950,195,952,206,946,209,951,217,950,220,948,234,952,244,952,244,954,254,953,260,950,261,953,256,963,268,968,270,972,273,970,276,975,281,972,294,972,298,975,299,980,306,979,321,975,330,976,339,972,337,968,343,960,341,954,331,955,332,949,329,948,329,940,322,937,319,934,300,933,290,928,274,930,248,934,243,942,235,940,223,939,221,936,209,937,204,937,192,941,191,945]]],["Australia","Oceania",[[2864,-239,2862,-246,2868,-253,2872,-269,2871,-275,2875,-287,2879,-289,2889,-285,2893,-290,2906,-299,2905,-310,2909,-321,2909,-328,2918,-341,2923,-353,2920,-364,2927,-371,2926,-377,2930,-382,2940,-385,2943,-388,2948,-388,2952,-392,2958,-397,2972,-403,2978,-410,2974,-412,2984,-422,2989,-432,2992,-445,3000,-451,3002,-443,3011,-451,3012,-447,3015,-452,3017,-469,3030,-480,3038,-484,3043,-492,3049,-496,3053,-504,3058,-509,3058,-514,3063,-519,3062,-526,3063,-540,3062,-544,3072,-565,3072,-577,3067,-586,3065,-598,3061,-611,3061,-618,3059,-629,3051,-641,3049,-649,3036,-658,3026,-672,3025,-681,3019,-686,3014,-704,3011,-704,3004,-717,3000,-734,2999,-751,2990,-755,2965,-757,2958,-759,2948,-764,2937,-773,2926,-774,2929,-777,2928,-783,2923,-777,2919,-778,2916,-773,2908,-771,2911,-768,2906,-765,2899,-770,2898,-767,2902,-762,2898,-758,2888,-763,2893,-764,2882,-769,2871,-776,2865,-775,2852,-769,2834,-765,2829,-767,2820,-762,2813,-761,2796,-745,2795,-741,2797,-733,2791,-722,2779,-712,2787,-709,2784,-707,2770,-713,2764,-712,2768,-707,2770,-695,2762,-683,2758,-689,2754,-703,2738,-705,2740,-698,2748,-698,2750,-692,2750,-683,2753,-677,2759,-672,2757,-664,2760,-662,2756,-652,2756,-656,2749,-664,2745,-673,2729,-681,2718,-693,2720,-699,2713,-699,2705,-692,2709,-692,2704,-678,2698,-673,2696,-667,2686,-663,2682,-655,2685,-651,2671,-644,2664,-644,2655,-639,2644,-640,2634,-634,2623,-630,2616,-632,2603,-632,2579,-634,2561,-641,2546,-645,2536,-646,2518,-646,2495,-658,2487,-659,2483,-663,2477,-672,2473,-677,2464,-680,2456,-678,2443,-680,2441,-677,2428,-677,2408,-679,2397,-679,2389,-687,2378,-690,2363,-700,2352,-702,2330,-700,2320,-696,2314,-691,2300,-685,2300,-670,2304,-673,2310,-671,2314,-664,2312,-653,2314,-651,2315,-638,2302,-611,2300,-604,2299,-589,2293,-577,2291,-571,2283,-562,2281,-547,2274,-537,2267,-528,2268,-522,2272,-531,2275,-532,2277,-527,2272,-522,2268,-514,2271,-512,2274,-517,2274,-522,2278,-521,2282,-528,2284,-526,2284,-517,2273,-500,2268,-489,2270,-477,2275,-468,2276,-458,2274,-453,2279,-439,2282,-437,2283,-450,2288,-447,2292,-439,2297,-435,2309,-430,2320,-421,2334,-413,2348,-414,2364,-407,2375,-405,2382,-400,2392,-401,2404,-398,2418,-393,2424,-390,2430,-382,2437,-370,2447,-361,2445,-359,2443,-346,2449,-339,2454,-336,2459,-329,2463,-337,2471,-350,2472,-340,2476,-343,2476,-337,2470,-330,2475,-324,2477,-328,2483,-326,2489,-327,2492,-322,2488,-315,2489,-310,2495,-306,2501,-309,2497,-303,2501,-301,2507,-302,2504,-294,2512,-290,2518,-292,2520,-290,2524,-280,2531,-283,2538,-275,2553,-284,2564,-295,2561,-307,2565,-305,2563,-301,2570,-296,2581,-298,2585,-302,2585,-297,2593,-303,2593,-297,2597,-297,2594,-291,2588,-288,2594,-280,2597,-271,2605,-266,2603,-259,2608,-254,2612,-253,2612,-249,2617,-251,2617,-247,2626,-241,2629,-246,2645,-244,2648,-246,2653,-241,2653,-233,2650,-230,2643,-230,2636,-225,2645,-224,2654,-230,2660,-229,2664,-234,2678,-237,2685,-240,2695,-240,2704,-244,2716,-238,2714,-243,2719,-243,2722,-248,2725,-249,2725,-243,2731,-239,2739,-247,2731,-256,2732,-260,2729,-265,2726,-263,2719,-266,2720,-276,2718,-283,2708,-295,2711,-300,2724,-308,2726,-311,2734,-314,2736,-318,2740,-318,2754,-325,2765,-334,2780,-338,2785,-347,2801,-354,2810,-353,2817,-348,2819,-340,2824,-333,2828,-321,2829,-312,2833,-301,2830,-289,2832,-283,2829,-276,2833,-265,2832,-259,2838,-256,2834,-247,2839,-238,2843,-225,2843,-219,2849,-214,2854,-220,2857,-226,2857,-236,2864,-239],[2734,-276,2738,-286,2727,-284,2729,-277,2734,-276],[2612,-228,2620,-227,2625,-224,2631,-229,2629,-232,2619,-239,2610,-232,2607,-224,2612,-228],[2752,-715,2761,-715,2760,-718,2753,-718,2749,-722,2735,-721,2731,-718,2733,-715,2747,-712,2752,-715],[2901,-816,2906,-815,2916,-820,2926,-823,2940,-820,2949,-820,2952,-817,2959,-816,2966,-819,2966,-841,2964,-839,2958,-851,2960,-863,2956,-864,2951,-857,2947,-859,2945,-864,2942,-866,2937,-872,2931,-870,2921,-871,2920,-868,2910,-859,2905,-851,2904,-845,2909,-850,2910,-847,2898,-833,2893,-820,2894,-813,2901,-816]]],["Armenia","Asia",[[895,794,886,801,880,800,874,803,871,810,874,814,869,822,885,824,897,824,900,826,912,817,908,813,911,808,919,805,917,800,912,800,924,792,930,791,928,788,930,778,922,778,915,788,915,791,909,790,901,795,895,794]]],["Argentina","South America",[[-1152,-604,-1157,-612,-1156,-617,-1161,-630,-1160,-632,-1164,-638,-1164,-649,-1163,-659,-1168,-662,-1171,-673,-1168,-684,-1170,-686,-1166,-694,-1155,-698,-1146,-704,-1143,-710,-1147,-714,-1145,-723,-1134,-729,-1133,-737,-1142,-749,-1148,-755,-1151,-762,-1164,-769,-1180,-773,-1197,-777,-1222,-780,-1232,-780,-1248,-777,-1246,-785,-1241,-787,-1243,-797,-1246,-798,-1248,-809,-1245,-813,-1248,-818,-1259,-822,-1275,-823,-1297,-816,-1303,-818,-1303,-822,-1300,-831,-1301,-839,-1298,-843,-1290,-845,-1291,-848,-1282,-848,-1285,-844,-1276,-842,-1272,-848,-1274,-856,-1283,-857,-1286,-851,-1293,-851,-1301,-855,-1286,-859,-1300,-866,-1306,-873,-1305,-881,-1307,-890,-1313,-893,-1313,-900,-1324,-899,-1332,-904,-1339,-905,-1351,-919,-1351,-927,-1348,-931,-1336,-940,-1320,-942,-1315,-947,-1319,-957,-1316,-959,-1328,-967,-1341,-973,-1349,-979,-1354,-985,-1356,-997,-1365,-1002,-1373,-995,-1373,-999,-1368,-1003,-1379,-1008,-1384,-1020,-1381,-1031,-1387,-1031,-1378,-1034,-1368,-1046,-1369,-1047,-1369,-1046,-1399,-1040,-1438,-1040,-1448,-1031,-1446,-1018,-1450,-1012,-1463,-1015,-1470,-1002,-1469,-996,-1472,-992,-1469,-986,-1463,-986,-1460,-980,-1452,-976,-1452,-970,-1447,-967,-1447,-962,-1450,-958,-1447,-950,-1438,-944,-1439,-937,-1435,-934,-1438,-923,-1433,-919,-1435,-912,-1430,-910,-1427,-905,-1432,-900,-1441,-898,-1439,-896,-1425,-895,-1424,-889,-1436,-888,-1434,-879,-1435,-872,-1438,-869,-1436,-863,-1443,-860,-1442,-846,-1435,-842,-1438,-833,-1437,-818,-1439,-814,-1434,-807,-1436,-804,-1433,-798,-1434,-793,-1431,-792,-1429,-780,-1419,-775,-1421,-761,-1423,-755,-1422,-742,-1424,-737,-1421,-730,-1415,-728,-1408,-721,-1409,-707,-1406,-695,-1401,-686,-1397,-684,-1398,-675,-1396,-666,-1400,-665,-1403,-649,-1412,-631,-1410,-623,-1403,-609,-1399,-607,-1399,-595,-1401,-586,-1397,-582,-1393,-568,-1383,-558,-1377,-543,-1367,-541,-1366,-538,-1372,-530,-1368,-523,-1372,-510,-1368,-502,-1371,-497,-1370,-493,-1365,-488,-1347,-481,-1340,-460,-1344,-456,-1334,-444,-1327,-442,-1324,-436,-1315,-442,-1301,-442,-1292,-445,-1286,-457,-1279,-441,-1276,-440,-1257,-440,-1253,-445,-1244,-452,-1239,-461,-1224,-471,-1221,-475,-1210,-479,-1198,-482,-1184,-491,-1167,-499,-1156,-503,-1151,-511,-1164,-528,-1164,-533,-1173,-544,-1172,-546,-1163,-545,-1148,-549,-1127,-551,-1121,-546,-1116,-548,-1111,-543,-1103,-539,-1097,-533,-1094,-526,-1092,-512,-1083,-510,-1078,-513,-1073,-525,-1077,-542,-1087,-548,-1097,-551,-1102,-557,-1115,-564,-1125,-575,-1130,-582,-1139,-592,-1144,-596,-1152,-604],[-1373,-1097,-1373,-1053,-1367,-1058,-1370,-1065,-1363,-1066,-1360,-1071,-1346,-1081,-1325,-1091,-1315,-1093,-1304,-1094,-1307,-1098,-1317,-1098,-1330,-1101,-1339,-1098,-1364,-1096,-1373,-1097]]],["Angola","Africa",[[261,-93,257,-95,249,-101,250,-103,250,-114,244,-115,244,-107,240,-100,248,-92,258,-89,261,-93],[479,-217,481,-228,479,-233,480,-248,478,-256,479,-260,440,-260,440,-319,443,-332,446,-334,468,-353,428,-360,415,-360,408,-358,379,-356,368,-348,279,-348,268,-340,262,-339,251,-344,240,-343,235,-345,236,-334,235,-317,239,-313,246,-293,248,-281,251,-269,258,-261,260,-256,268,-250,274,-242,276,-236,277,-221,274,-213,271,-208,264,-194,260,-181,267,-174,268,-167,257,-145,257,-139,250,-132,246,-122,256,-120,261,-117,288,-118,326,-117,334,-123,335,-132,340,-145,351,-162,358,-161,373,-159,387,-159,391,-143,393,-141,410,-138,412,-146,435,-146,437,-148,436,-157,438,-167,436,-189,444,-201,446,-214,444,-218,446,-224,451,-221,463,-222,468,-220,477,-220,479,-217]]],["Algeria","Africa",[[172,739,164,730,167,727,165,717,168,704,165,695,150,682,150,677,155,665,162,662,167,651,181,641,190,605,186,602,193,593,197,579,196,571,198,556,195,547,198,537,197,531,190,527,189,521,200,507,201,501,205,492,209,490,214,491,230,486,239,470,150,417,117,390,115,389,85,383,68,380,62,383,65,388,64,396,57,399,48,401,44,405,34,408,32,411,23,416,23,422,-90,496,-96,500,-110,508,-174,546,-174,553,-173,574,-154,587,-142,593,-133,591,-130,596,-116,597,-109,599,-99,609,-86,614,-72,621,-77,624,-77,633,-60,637,-59,641,-49,643,-26,642,-21,649,-30,658,-34,666,-35,689,-36,695,-44,702,-38,702,-27,707,-22,712,-9,717,1,718,10,725,25,730,52,732,59,736,70,736,76,738,95,738,104,734,108,734,125,739,130,742,139,738,144,742,158,737,172,739]]],["Albania","Europe",[[387,837,386,843,393,853,396,850,401,851,410,844,411,837,409,830,410,825,415,818,419,817,421,812,416,809,413,802,406,800,408,796,404,793,400,794,397,801,390,804,387,813,389,819,389,829,392,836,387,837]]],["Afghanistan","Asia",[[1330,747,1341,747,1346,744,1355,743,1361,739,1373,745,1379,746,1385,742,1388,744,1390,751,1405,753,1404,758,1412,767,1418,769,1425,766,1426,758,1431,759,1429,743,1432,735,1436,734,1447,740,1453,741,1458,745,1470,749,1474,748,1475,745,1485,748,1493,748,1498,745,1495,746,1487,743,1491,740,1480,736,1475,738,1452,737,1443,734,1435,729,1432,729,1424,721,1431,711,1432,704,1419,691,1422,687,1421,681,1408,679,1400,681,1397,678,1403,672,1405,666,1398,662,1390,660,1385,649,1386,639,1377,633,1372,636,1363,636,1352,630,1355,627,1346,624,1338,626,1328,618,1324,597,1304,592,1290,591,1282,588,1271,590,1250,588,1217,597,1236,617,1236,621,1233,628,1217,630,1216,633,1217,645,1211,663,1218,670,1210,673,1210,682,1213,686,1218,686,1215,690,1219,693,1223,702,1225,712,1231,709,1239,709,1246,703,1254,705,1261,709,1262,716,1277,720,1290,727,1296,743,1302,745,1311,745,1315,751,1322,748,1330,747]]],["Siachen Glacier","Asia",[[1541,702,1535,713,1549,710,1556,710,1541,702]]]];
... [truncated for diff preview]
/* 184 · ZERO TO HERO (000 combo) board animation + chained-lock slot.
   zeroLockFX(winner, target, slot) -> Promise<void>
   winner: 0 = player row (slot0i), 1 = AI row (slot1i); target: the row that gets locked; slot: 0..2
   Sequence (~4.2 s): the three 0s glow and lift off the winner's cards, fly in an arc to the
   target slot, merge into a shockwave, two red chains slam across the slot in an X, the chained
   no-entry sign stamps in, then a ZERO TO HERO banner sweeps the board. */
(function(){
const ICON='./icons/slot-lock.png';
const CHAIN='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="26" height="18" shape-rendering="crispEdges"><rect x="1" y="2" width="18" height="14" fill="#120810"/><rect x="3" y="4" width="14" height="10" fill="#e8262e"/><rect x="6" y="7" width="8" height="4" fill="#120810"/><rect x="4" y="5" width="6" height="2" fill="#ff7a6b"/><rect x="17" y="6" width="10" height="6" fill="#120810"/><rect x="17" y="8" width="10" height="2" fill="#96101a"/></svg>`);
const css=`
.zfx-dim{position:fixed;inset:0;z-index:140;background:radial-gradient(circle at 50% 50%,#0a1a3a55,#05000fcc);opacity:0;pointer-events:none}
.zfx-layer{position:fixed;inset:0;z-index:150;pointer-events:none;overflow:hidden}
.zfx-zero{position:fixed;left:0;top:0;font-family:'184 Pixel',var(--pn,monospace);color:#bff6ff;line-height:1;will-change:transform;
 text-shadow:3px 0 0 #0a2a4a,-3px 0 0 #0a2a4a,0 3px 0 #0a2a4a,0 -3px 0 #0a2a4a,0 0 14px #48d8ff,0 0 28px #48d8ff}
.slot.zfx-glow .card{box-shadow:0 0 0 3px #0c0614,0 0 0 6px #6fe3ff,0 0 26px 6px #48d8ffaa!important;animation:zfxPulse .32s steps(2) infinite}
@keyframes zfxPulse{50%{filter:brightness(1.35)}}
.zfx-box{position:fixed;overflow:hidden;border-radius:10px}
.zfx-flash{position:absolute;inset:0;background:#e9fdff}
.zfx-chain{position:absolute;left:50%;top:50%;height:26px;background:url("${CHAIN}") repeat-x left center/38px 26px;image-rendering:pixelated;filter:drop-shadow(0 3px 0 #0006)}
.zfx-icon{position:fixed;image-rendering:pixelated;filter:drop-shadow(0 4px 0 #0009)}
.zfx-spark{position:fixed;width:6px;height:6px;background:#ff3b3b;box-shadow:0 0 0 2px #120810}
.zfx-spark.c{background:#8ff0ff}
.zfx-ring{position:fixed;border-radius:50%;border:6px solid #8ff0ff;box-shadow:0 0 0 3px #0a2a4a,0 0 24px #48d8ff,inset 0 0 0 3px #0a2a4a}
.zfx-band{position:fixed;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 0 10px;
 background:repeating-linear-gradient(0deg,#0b1430 0 3px,#0e1a3c 3px 6px);border-top:3px solid #6fe3ff;border-bottom:3px solid #6fe3ff;box-shadow:0 0 0 3px #0c0614,0 0 30px #48d8ff66}
.zfx-band b{font:400 clamp(22px,7.4vw,40px)/1 '184 Pixel',var(--pn,monospace);color:#bff6ff;letter-spacing:.06em;text-shadow:3px 3px 0 #0a2a4a,0 0 16px #48d8ff;white-space:nowrap}
.zfx-band small{font:400 clamp(10px,3.1vw,14px)/1.2 '184 Pixel',var(--pf,monospace);color:#ffb3ae;letter-spacing:.1em;text-shadow:2px 2px 0 #3a0610;white-space:nowrap}
.zfx-shake{animation:zfxShake .32s steps(6)}
@keyframes zfxShake{0%{transform:translate(0)}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,-2px)}80%{transform:translate(3px,3px)}100%{transform:translate(0)}}
/* locked slot: the no-entry sign wrapped in red chains */
.slot.is-blocked{background:repeating-linear-gradient(135deg,#3a0f1a 0 8px,#2a0a14 8px 16px)!important;border:2px dashed #ff4d4d!important;box-shadow:inset 0 0 0 2px #0c0614,inset 0 0 26px #ff2a2a33!important}
.slot.is-blocked:after{content:'LOCKED'!important;position:absolute;inset:0;display:flex!important;flex-direction:column;align-items:center;justify-content:flex-end;gap:0;padding-bottom:8px;
 background:url('${ICON}') center 42%/min(74%,82px) auto no-repeat;image-rendering:pixelated;color:#ffb3ae!important;font:400 11px/1 '184 Pixel',var(--pf,monospace)!important;letter-spacing:.12em;text-shadow:2px 2px 0 #120810;z-index:2;pointer-events:none}
.slot.is-blocked.zfx-new:after{animation:zfxStamp .42s cubic-bezier(.2,1.6,.4,1)}
@keyframes zfxStamp{from{transform:scale(1.8);opacity:0}to{transform:scale(1);opacity:1}}
`;
function inject(){if(document.getElementById('zfxStyle'))return;const s=document.createElement('style');s.id='zfxStyle';s.textContent=css;document.head.appendChild(s)}
inject();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=(cls,parent)=>{const e=document.createElement('div');e.className=cls;(parent||document.body).appendChild(e);return e};
const center=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function shake(){const b=document.querySelector('.board')||document.body;b.classList.remove('zfx-shake');void b.offsetWidth;b.classList.add('zfx-shake');setTimeout(()=>b.classList.remove('zfx-shake'),360)}
function sparks(layer,x,y,n,cyan){for(let i=0;i<n;i++){const s=el('zfx-spark'+(cyan&&i%2?' c':''),layer);const a=Math.PI*2*i/n+Math.random()*.5,d=40+Math.random()*60;
 s.style.left=x+'px';s.style.top=y+'px';s.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d+20}px))`,opacity:0}],{duration:520+Math.random()*200,easing:'steps(7)',fill:'forwards'})}}

window.zeroLockFX=async function(winner,target,slot){
 inject();
 const tSlot=document.getElementById('slot'+target+slot);if(!tSlot)return;
 const srcSlots=[0,1,2].map(i=>document.getElementById('slot'+winner+i)).filter(Boolean);
 const dim=el('zfx-dim');const layer=el('zfx-layer');
 dim.animate([{opacity:0},{opacity:1}],{duration:260,fill:'forwards'});
 const tr=tSlot.getBoundingClientRect(),tc=center(tr);
 const cleanup=()=>{srcSlots.forEach(s=>s.classList.remove('zfx-glow'));layer.remove();dim.remove()};
 try{
 if(reduced()){
  stamp(layer,tr);await band(layer,target,slot,tr,1400);
  await dim.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).finished;return;
 }
 // 1. the three 0s glow, then lift off the winner's cards
 srcSlots.forEach(s=>s.classList.add('zfx-glow'));
 await wait(420);
 const zeros=srcSlots.map((s,i)=>{const num=s.querySelector('.number')||s;const r=num.getBoundingClientRect(),c=center(r);
  const z=el('zfx-zero',layer);z.textContent='0';z.style.fontSize=Math.max(28,r.height*1.05)+'px';
  const zr=z.getBoundingClientRect();z._w=zr.width;z._h=zr.height;z._x=c.x;z._y=c.y;
  z.style.transform=`translate(${c.x-z._w/2}px,${c.y-z._h/2}px)`;return z});
 await Promise.all(zeros.map((z,i)=>z.animate([
  {transform:`translate(${z._x-z._w/2}px,${z._y-z._h/2}px) scale(1)`},
  {transform:`translate(${z._x-z._w/2}px,${z._y-z._h/2-26}px) scale(1.55) rotate(${(i-1)*8}deg)`}],
  {duration:300,delay:i*110,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'forwards'}).finished));
 srcSlots.forEach(s=>s.classList.remove('zfx-glow'));
 // 2. arc flight into the target slot
 const lift=winner===target?-160:(tc.y<zeros[0]._y?-60:60);
 await Promise.all(zeros.map((z,i)=>{const sx=z._x-z._w/2,sy=z._y-z._h/2-26,ex=tc.x-z._w/2,ey=tc.y-z._h/2;
  const mx=(sx+ex)/2+(i-1)*70,my=Math.min(sy,ey)+lift;
  return z.animate([
   {transform:`translate(${sx}px,${sy}px) scale(1.55) rotate(0deg)`,opacity:1},
   {transform:`translate(${mx}px,${my}px) scale(1.25) rotate(${180*(i%2?1:-1)}deg)`,opacity:1,offset:.5},
   {transform:`translate(${ex}px,${ey}px) scale(.7) rotate(${360*(i%2?1:-1)}deg)`,opacity:.9}],
   {duration:620,delay:i*90,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'}).finished}));
 zeros.forEach(z=>z.remove());
 // 3. impact: flash, shockwave rings, shake
 const box=el('zfx-box',layer);Object.assign(box.style,{left:tr.left+'px',top:tr.top+'px',width:tr.width+'px',height:tr.height+'px'});
 const fl=el('zfx-flash',box);fl.animate([{opacity:.95},{opacity:0}],{duration:260,easing:'steps(4)',fill:'forwards'});
 for(let k=0;k<2;k++){const r=el('zfx-ring',layer);const d=Math.min(tr.width,tr.height)*.6;Object.assign(r.style,{left:tc.x-d/2+'px',top:tc.y-d/2+'px',width:d+'px',height:d+'px'});
  r.animate([{transform:'scale(.4)',opacity:1},{transform:`scale(${2.6+k})`,opacity:0}],{duration:520,delay:k*120,easing:'steps(8)',fill:'forwards'})}
 sparks(layer,tc.x,tc.y,10,true);shake();
 await wait(220);
 // 4. two chains slam across the slot in an X
 const len=Math.hypot(tr.width,tr.height)*1.25;
 const chains=[38,-38].map(a=>{const c=el('zfx-chain',box);c.style.width=len+'px';c._a=a;return c});
 for(let k=0;k<2;k++){const c=chains[k],from=k?1:-1;
  await c.animate([{transform:`translate(-50%,-50%) rotate(${c._a}deg) translateX(${from*len}px)`},{transform:`translate(-50%,-50%) rotate(${c._a}deg) translateX(${-from*8}px)`,offset:.8},{transform:`translate(-50%,-50%) rotate(${c._a}deg) translateX(0)`}],
   {duration:240,easing:'cubic-bezier(.3,0,.3,1)',fill:'forwards'}).finished;
  shake();sparks(layer,tc.x,tc.y,6,false)}
 await wait(120);
 // 5. the chained no-entry sign stamps in
 stamp(layer,tr);shake();sparks(layer,tc.x,tc.y,12,false);
 await wait(380);
 // 6. banner sweep
 await band(layer,target,slot,tr,1500);
 await Promise.all([layer.animate([{opacity:1},{opacity:0}],{duration:280,fill:'forwards'}).finished,dim.animate([{opacity:1},{opacity:0}],{duration:280,fill:'forwards'}).finished]);
 }finally{cleanup()}
};
function stamp(layer,tr){const img=document.createElement('img');img.src=ICON;img.alt='';img.className='zfx-icon';layer.appendChild(img);
 const s=Math.min(tr.width*.86,tr.height*.7,96);const c=center(tr);Object.assign(img.style,{width:s+'px',height:s+'px',left:c.x-s/2+'px',top:c.y-s/2+'px'});
 img.animate([{transform:'scale(2.4)',opacity:0},{transform:'scale(.86)',opacity:1,offset:.6},{transform:'scale(1)',opacity:1}],{duration:360,easing:'ease-out',fill:'forwards'})}
async function band(layer,target,slot,tr,hold){const b=el('zfx-band',layer);
 b.innerHTML=`<b>ZERO TO HERO</b><small>${target===1?'AI':'YOUR'} SLOT ${slot+1} LOCKED NEXT ROUND</small>`;
 const board=(document.querySelector('.board')||document.body).getBoundingClientRect();
 const y=target===1?Math.min(innerHeight-90,board.top+board.height*.62):Math.max(10,board.top+board.height*.12);
 b.style.top=y+'px';
 await b.animate([{transform:'translateX(-110%) skewX(-12deg)'},{transform:'translateX(4%) skewX(-6deg)',offset:.75},{transform:'translateX(0) skewX(0)'}],{duration:320,easing:'ease-out',fill:'forwards'}).finished;
 await wait(hold);
 await b.animate([{transform:'translateX(0)',opacity:1},{transform:'translateX(110%)',opacity:0}],{duration:260,easing:'ease-in',fill:'forwards'}).finished}
})();

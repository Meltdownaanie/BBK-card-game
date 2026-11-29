/* 184 · ZERO TO HERO (000 combo) end-of-round animation + chained locked slot.
   zeroLockFX(winner, target, slot, mine) -> Promise<void>
   winner: row of the 000 cards (0 = slot0i player row, 1 = slot1i AI row)
   target: row that gets locked; slot: 0..2; mine: true when the local player made the combo.
   Sequence: the three 0s (in their card's suit colour) lift off, fly to the target slot and line up
   on its "/" diagonal like chain links, fuse into a red chain that grows corner to corner, the second
   chain whips in on the "\" diagonal with a hit-stop impact, the slot turns red, then a notice
   window for each side. Locked slots keep the two chains corner to corner, no text. */
(function(){
const ICON='./icons/fx-lock.png',TILE='./icons/chain-tile.png';
const OUTLINE='drop-shadow(1px 0 0 #120810) drop-shadow(-1px 0 0 #120810) drop-shadow(0 1px 0 #120810) drop-shadow(0 -1px 0 #120810) drop-shadow(0 3px 2px #0009)';
const css=`
.zfx-dim{position:fixed;inset:0;z-index:140;background:#05000f;opacity:0;pointer-events:none}
.zfx-layer{position:fixed;inset:0;z-index:150;pointer-events:none;overflow:hidden;will-change:transform}
.zfx-zero{position:fixed;left:0;top:0;font-family:var(--pn,'184 Pixel',monospace);line-height:1;will-change:transform,opacity;
 text-shadow:3px 0 0 #120810,-3px 0 0 #120810,0 3px 0 #120810,0 -3px 0 #120810,0 0 12px currentColor}
.slot.zfx-glow .card{box-shadow:0 0 0 3px #0c0614,0 0 0 6px var(--sc),0 0 24px 6px var(--sc)!important;animation:zfxPulse .5s ease-in-out infinite alternate}
@keyframes zfxPulse{to{filter:brightness(1.3)}}
.zfx-box{position:fixed;overflow:hidden;border-radius:10px;will-change:transform}
.zfx-red{position:absolute;inset:0;background:repeating-linear-gradient(135deg,#8c1624 0 8px,#771220 8px 16px);box-shadow:inset 0 0 0 2px #ff4d4d}
.zfx-chain{position:absolute;left:50%;top:50%;background:url('${TILE}') center/auto 100% repeat-x;image-rendering:pixelated;filter:${OUTLINE};will-change:transform,clip-path}
.zfx-line{position:absolute;left:50%;top:50%;height:4px;background:#fff6e0;box-shadow:0 0 10px 3px #ff5a4a;border-radius:2px}
.zfx-glowbox{position:fixed;border-radius:12px;pointer-events:none}
.zfx-spark{position:fixed;left:0;top:0;width:6px;height:6px;box-shadow:0 0 0 2px #120810;will-change:transform,opacity}
.zfx-note{position:fixed;inset:0;z-index:160;display:flex;align-items:center;justify-content:center;padding:18px;pointer-events:auto}
.zfx-note .box{width:min(92vw,400px);display:flex;flex-direction:column;align-items:center;gap:10px;padding:18px 16px 16px;text-align:center;border-radius:14px;background:#1c1533;border:3px solid #0c0614;box-shadow:0 0 0 3px var(--zc),0 6px 0 3px #0c0614,0 0 40px var(--zc)}
.zfx-note.win{--zc:#ffcf33}.zfx-note.lose{--zc:#ff4d4d}
.zfx-note img{width:64px;height:64px;image-rendering:pixelated;filter:drop-shadow(2px 0 0 #120810) drop-shadow(-2px 0 0 #120810) drop-shadow(0 2px 0 #120810) drop-shadow(0 -2px 0 #120810)}
.zfx-note b{font:400 clamp(17px,5.4vw,24px)/1.25 var(--pn,'184 Pixel',monospace);color:var(--zc);text-shadow:3px 3px 0 #0c0614;letter-spacing:.02em}
.zfx-note span{font:400 13px/1.4 var(--pf,'184 Pixel',monospace);color:#efe6ff;letter-spacing:.06em}
.zfx-note small{font:400 10px/1 var(--pf,'184 Pixel',monospace);color:#9d8fc4;letter-spacing:.1em}
/* locked slot: red slot, two red chains from corner to corner, no text (slot is always 5:7) */
.slot.is-blocked{overflow:hidden;background:repeating-linear-gradient(135deg,#8c1624 0 8px,#771220 8px 16px)!important;border:2px solid #ff4d4d!important;box-shadow:inset 0 0 0 2px #0c0614,0 0 14px #ff2a2a55!important}
.slot.is-blocked:before,.slot.is-blocked:after{content:''!important;position:absolute;left:50%;top:50%;right:auto;bottom:auto;width:186%;height:17.14%;display:block!important;
 background:url('${TILE}') center/auto 100% repeat-x;image-rendering:pixelated;filter:${OUTLINE};z-index:2;pointer-events:none;transform:translate(-50%,-50%) rotate(-54.46deg)}
.slot.is-blocked:after{transform:translate(-50%,-50%) rotate(54.46deg)}
.slot.is-blocked.zfx-new:before,.slot.is-blocked.zfx-new:after{animation:zfxIn .35s ease-out both}
@keyframes zfxIn{from{opacity:0}to{opacity:1}}
`;
function inject(){if(document.getElementById('zfxStyle'))return;const s=document.createElement('style');s.id='zfxStyle';s.textContent=css;document.head.appendChild(s)}
inject();
[ICON,TILE].forEach(src=>{const i=new Image();i.src=src});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=(tag,cls,parent)=>{const e=document.createElement(tag);e.className=cls;(parent||document.body).appendChild(e);return e};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const board=()=>document.querySelector('.board')||document.body;
// smooth decaying shake applied to the board and the effect layer together so they stay aligned
function shake(targets,power,ms){const k=[];const n=10;for(let i=0;i<=n;i++){const f=(1-i/n)**1.6*power,a=i*2.4;k.push({transform:i===n?'translate(0,0)':`translate(${Math.cos(a)*f}px,${Math.sin(a*1.3)*f*.8}px)`})}
 targets.forEach(t=>t&&t.animate(k,{duration:ms,easing:'linear'}))}
function sparks(layer,x,y,n,spread){const cols=['#ff3b3b','#ff8a3d','#fff1c9','#e8262e'];for(let i=0;i<n;i++){const s=el('div','zfx-spark',layer);s.style.background=cols[i%cols.length];
 const sz=4+Math.random()*5;s.style.width=s.style.height=sz+'px';const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.6,d=spread*(.5+Math.random()*.8),vx=Math.cos(a)*d,vy=Math.sin(a)*d;
 s.animate([{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x+vx*.6}px,${y+vy*.6}px)`,opacity:1,offset:.45},{transform:`translate(${x+vx}px,${y+vy+spread*.9}px)`,opacity:0}],
  {duration:620+Math.random()*260,easing:'cubic-bezier(.15,.7,.4,1)',fill:'forwards'})}}
function place(e,x,y,w,h){Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}

window.zeroLockFX=async function(winner,target,slot,mine){
 inject();
 const tSlot=document.getElementById('slot'+target+slot);if(!tSlot)return;
 const srcSlots=[0,1,2].map(i=>document.getElementById('slot'+winner+i)).filter(Boolean);
 const dim=el('div','zfx-dim'),layer=el('div','zfx-layer');
 dim.animate([{opacity:0},{opacity:.5}],{duration:300,easing:'ease-out',fill:'forwards'});
 const tr=tSlot.getBoundingClientRect(),W=tr.width,H=tr.height,cx=tr.left+W/2,cy=tr.top+H/2;
 const diag=Math.hypot(W,H),ang=Math.atan2(H,W)*180/Math.PI;           // "/" uses -ang, "\" uses +ang
 const chainH=Math.max(12,W*.24),scale=chainH/14,len=diag*1.08;
 const box=el('div','zfx-box',layer);place(box,tr.left,tr.top,W,H);
 const red=el('div','zfx-red',box);red.style.opacity=0;
 const mk=a=>{const c=el('div','zfx-chain',box);Object.assign(c.style,{width:len+'px',height:chainH+'px',opacity:0,transform:`translate(-50%,-50%) rotate(${a}deg)`});return c};
 const chainB=mk(-ang),chainA=mk(ang);
 const cleanup=()=>{srcSlots.forEach(s=>s.classList.remove('zfx-glow'));layer.remove();dim.remove()};
 try{
  if(reduced()){red.style.opacity=1;chainB.style.opacity=1;chainA.style.opacity=1;await wait(700);await notice(slot,mine);return}
  // 1. the three 0 cards glow, their 0s rise in the card's suit colour
  srcSlots.forEach(s=>s.classList.add('zfx-glow'));
  await wait(420);
  const zeros=srcSlots.map(s=>{const card=s.querySelector('.card'),num=s.querySelector('.number')||s;const r=num.getBoundingClientRect();
   const z=el('div','zfx-zero',layer);z.textContent='0';z.style.fontSize=Math.max(28,r.height)+'px';
   z.style.color=(card&&getComputedStyle(card).getPropertyValue('--sc').trim())||'#bff6ff';
   const zr=z.getBoundingClientRect();z._w=zr.width;z._h=zr.height;z._x=r.left+r.width/2-zr.width/2;z._y=r.top+r.height/2-zr.height/2;
   z.style.transform=`translate(${z._x}px,${z._y}px)`;return z});
  await Promise.all(zeros.map((z,i)=>z.animate([{transform:`translate(${z._x}px,${z._y}px) scale(1)`},{transform:`translate(${z._x}px,${z._y-36}px) scale(1.55)`}],
   {duration:380,delay:i*120,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'forwards'}).finished));
  srcSlots.forEach(s=>s.classList.remove('zfx-glow'));
  // 2. swoop to the target slot and line up on its "/" diagonal like chain links
  const linkLen=15*scale*1.15,rot=-ang+90+360;
  await Promise.all(zeros.map((z,i)=>{const t=[.22,.5,.78][i],px=tr.left+t*W,py=tr.top+H-t*H;
   const ex=px-z._w/2,ey=py-z._h/2,sx=z._x,sy=z._y-36,k=linkLen/z._h,mx=(sx+ex)/2+(i-1)*60,my=Math.min(sy,ey)-110;
   return z.animate([{transform:`translate(${sx}px,${sy}px) scale(1.55) rotate(0deg)`},
    {transform:`translate(${mx}px,${my}px) scale(1.25) rotate(${rot*.55}deg)`,offset:.5},
    {transform:`translate(${ex}px,${ey}px) scale(${k*1.35}) rotate(${rot}deg)`,offset:.86},
    {transform:`translate(${ex}px,${ey}px) scale(${k}) rotate(${rot}deg)`}],
    {duration:820,delay:i*110,easing:'cubic-bezier(.45,.05,.35,1)',fill:'forwards'}).finished}));
  shake([board(),layer],3,220);
  // 3. the 0s heat up and fuse into the first chain, growing out to both corners
  zeros.forEach((z,i)=>z.animate([{color:z.style.color},{color:'#fff6e0',offset:.45},{color:'#ff3b3b'}],{duration:340,delay:i*60,easing:'ease-in-out',fill:'forwards'}));
  const line=el('div','zfx-line',box);line.style.width=len+'px';
  line.animate([{transform:`translate(-50%,-50%) rotate(${-ang}deg) scaleX(0)`,opacity:1},{transform:`translate(-50%,-50%) rotate(${-ang}deg) scaleX(1)`,opacity:1,offset:.6},{transform:`translate(-50%,-50%) rotate(${-ang}deg) scaleX(1)`,opacity:0}],
   {duration:520,delay:200,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
  await wait(420);
  red.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out',fill:'forwards'});
  chainB.style.opacity=1;
  chainB.animate([{clipPath:'inset(0 50% 0 50%)',filter:'brightness(3.2) '+OUTLINE},{clipPath:'inset(0 0 0 0)',filter:'brightness(1.6) '+OUTLINE,offset:.55},{clipPath:'inset(0 0 0 0)',filter:'brightness(1) '+OUTLINE}],
   {duration:560,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
  chainB.animate([{transform:`translate(-50%,-50%) rotate(${-ang}deg) scale(1,1.5)`},{transform:`translate(-50%,-50%) rotate(${-ang}deg) scale(1.04,.85)`,offset:.5},{transform:`translate(-50%,-50%) rotate(${-ang}deg) scale(1,1)`}],
   {duration:520,easing:'ease-out'});
  zeros.forEach(z=>z.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-in',fill:'forwards'}));
  shake([board(),layer],5,320);
  await wait(760);
  // 4. the second chain whips in from the top-left corner: accelerate, hit-stop, heavy impact
  const from=`translate(-50%,-50%) rotate(${ang}deg) translateX(${-len*1.15}px)`,to=`translate(-50%,-50%) rotate(${ang}deg) translateX(0)`;
  const ghosts=[.45,.22].map((o,i)=>{const g=mk(ang);g.style.opacity=o;g.animate([{transform:from},{transform:to}],{duration:200,delay:(i+1)*28,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'});return g});
  chainA.style.opacity=1;
  await chainA.animate([{transform:from},{transform:to}],{duration:200,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'}).finished;
  ghosts.forEach(g=>g.animate([{opacity:g.style.opacity},{opacity:0}],{duration:120,fill:'forwards'}));
  chainA.animate([{filter:'brightness(4) '+OUTLINE},{filter:'brightness(4) '+OUTLINE,offset:.25},{filter:'brightness(1) '+OUTLINE}],{duration:380,easing:'ease-out',fill:'forwards'});
  await wait(70);                                                       // hit-stop
  shake([board(),layer],13,560);
  box.animate([{transform:'scale(1)'},{transform:'scale(.9)',offset:.18},{transform:'scale(1.05)',offset:.5},{transform:'scale(.99)',offset:.78},{transform:'scale(1)'}],{duration:520,easing:'ease-out'});
  [chainA,chainB].forEach(c=>{const a=c===chainA?ang:-ang;c.animate([{transform:`translate(-50%,-50%) rotate(${a}deg) scale(1.03,1.45)`},{transform:`translate(-50%,-50%) rotate(${a}deg) scale(.99,.9)`,offset:.45},{transform:`translate(-50%,-50%) rotate(${a}deg) scale(1,1)`}],{duration:460,easing:'ease-out',fill:'forwards'})});
  const gb=el('div','zfx-glowbox',layer);place(gb,tr.left,tr.top,W,H);
  gb.animate([{boxShadow:'0 0 0 0 #ff2a2a00'},{boxShadow:'0 0 46px 16px #ff2a2acc',offset:.2},{boxShadow:'0 0 0 0 #ff2a2a00'}],{duration:700,easing:'ease-out',fill:'forwards'});
  const fl=el('div','zfx-glowbox',layer);place(fl,tr.left,tr.top,W,H);fl.style.background='#fff3e0';
  fl.animate([{opacity:.85},{opacity:0}],{duration:240,easing:'ease-out',fill:'forwards'});
  sparks(layer,cx,cy,22,Math.max(70,W*1.2));
  await wait(820);
  // 5. notice window for each side
  await notice(slot,mine);
  await Promise.all([layer.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}).finished,dim.animate([{opacity:.5},{opacity:0}],{duration:260,fill:'forwards'}).finished]);
 }finally{cleanup()}
};
function notice(slot,mine){return new Promise(done=>{
 const n=el('div','zfx-note '+(mine?'win':'lose'));
 n.innerHTML=`<div class="box"><img src="${ICON}" alt="">`+(mine
  ?`<b>WHEN THE WEAK FIGHT BACK!!</b><span>OPPONENT SLOT ${slot+1} IS LOCKED NEXT ROUND</span>`
  :`<b>YOU HAVE BEEN LOCKED AWAY.<br>SUFFER YOUR FATE.</b><span>YOUR SLOT ${slot+1} IS LOCKED NEXT ROUND</span>`)+
  `<small>TAP TO CONTINUE</small></div>`;
 const box=n.firstElementChild;box.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'});
 let closed=false;const close=()=>{if(closed)return;closed=true;clearTimeout(t);box.animate([{opacity:1},{opacity:0,transform:'scale(.92)'}],{duration:200,fill:'forwards'}).finished.then(()=>{n.remove();done()})};
 const t=setTimeout(close,2800);n.addEventListener('click',close);
})}
})();

/* 184 · ZERO TO HERO (000 combo) end-of-round animation + chained locked slot. Pixel-art version.
   zeroLockFX(winner, target, slot, mine) -> Promise<void>
   winner: row of the 000 cards (0 = slot0i player row, 1 = slot1i AI row)
   target: row that gets locked; slot: 0..2; mine: true when the local player made the combo.
   The chains are pixel sprites on the slot's 40x60 grid (tools/make-chain-sprites.py): identical links on an exact
   2:3 pixel slope, "\" mirrors "/". Hard pixel outlines, no blurred glows, no screen dimming; motion is smooth.
   After the lock closes, pixel blood drips from the rings and falls to the bottom of the slot. */
(function(){
const ICON='./icons/fx-lock.png',BG='./icons/lock-bg.png',SLASH='./icons/chain-slash.png',HOT='./icons/chain-slash-hot.png',BACK='./icons/chain-back.png',DRIPS='./icons/chain-drips.png';
const GW=40,GH=60;                             // slot pixel grid (sprites are 40x60, stretched to the 5:7 slot)
const LINKS=[[.3,.7],[.5,.5],[.7,.3]];        // the 3 face rings around the centre of the "/" chain
const DRIP=[[12,24,2],[27,24,2],[19,36,2]];   // grid x, y, stub length (same as chain-drips.png)
const css=`
.zfx-layer{position:fixed;inset:0;z-index:150;pointer-events:none;overflow:hidden}
.zfx-zero{position:fixed;left:0;top:0;font-family:var(--pn,'184 Pixel',monospace);line-height:1;-webkit-font-smoothing:none;font-smooth:never;
 text-shadow:3px 0 0 #120810,-3px 0 0 #120810,0 3px 0 #120810,0 -3px 0 #120810,3px 3px 0 #120810,-3px 3px 0 #120810,3px -3px 0 #120810,-3px -3px 0 #120810}
.slot.zfx-glow .card{box-shadow:0 0 0 3px #0c0614,0 0 0 6px var(--sc),0 0 0 9px #0c0614!important;animation:zfxBlink .5s ease-in-out infinite alternate}
@keyframes zfxBlink{to{box-shadow:0 0 0 3px #0c0614,0 0 0 6px #fff4e2,0 0 0 9px #0c0614}}
.zfx-box{position:fixed;overflow:hidden;border-radius:6px}
.zfx-box.in{position:absolute;inset:0;left:0;top:0;width:auto;height:auto;border-radius:inherit;z-index:5;pointer-events:none}
.zfx-spr{position:absolute;inset:0;background:center/100% 100% no-repeat;image-rendering:pixelated;opacity:0}
.zfx-rect{position:fixed;pointer-events:none;border-radius:2px}
.zfx-drip{position:absolute;background:#c40a18;box-shadow:1px 0 0 #120810,-1px 0 0 #120810,0 1px 0 #120810;transform-origin:top center}
.zfx-px{position:fixed;left:0;top:0;box-shadow:0 0 0 2px #120810}
.zfx-note{position:fixed;inset:0;z-index:160;display:flex;align-items:center;justify-content:center;padding:18px;pointer-events:auto}
.zfx-note .box{position:relative;width:min(92vw,380px);padding:30px;border-radius:4px;background:#8c1624;border:3px solid #0c0614;
 box-shadow:inset 3px 3px 0 #d23a48,inset -3px -3px 0 #5a0d18,0 0 0 3px #ff4d4d,0 0 0 6px #0c0614,0 10px 0 6px #0c0614}
.zfx-note .box>i{position:absolute;image-rendering:pixelated;pointer-events:none}
.zfx-note .box>i.t,.zfx-note .box>i.b{left:28px;right:28px;height:21px;background:url('./icons/chain-h.png') center 0/36px 21px repeat-x}
.zfx-note .box>i.t{top:3px}.zfx-note .box>i.b{bottom:3px}
.zfx-note .box>i.l,.zfx-note .box>i.r{top:28px;bottom:28px;width:21px;background:url('./icons/chain-v.png') 0 center/21px 36px repeat-y}
.zfx-note .box>i.l{left:3px}.zfx-note .box>i.r{right:3px}
.zfx-note .box>u{position:absolute;width:24px;height:24px;background:#2a0a10;border:3px solid #0c0614;box-shadow:inset 3px 3px 0 #ff6a5e,inset -3px -3px 0 #96101a;z-index:1}
.zfx-note .box>u:after{content:'';position:absolute;left:5px;top:5px;width:6px;height:6px;background:#0c0614;box-shadow:2px 2px 0 #ff6a5e}
.zfx-note .box>u.tl{left:-6px;top:-6px}.zfx-note .box>u.tr{right:-6px;top:-6px}.zfx-note .box>u.bl{left:-6px;bottom:-6px}.zfx-note .box>u.br{right:-6px;bottom:-6px}
.zfx-note .box>em{position:absolute;left:50%;top:-16px;transform:translateX(-50%);z-index:2;padding:6px 12px 5px;background:#0c0614;border:3px solid #ff4d4d;box-shadow:0 3px 0 #0c0614;
 font:400 11px/1 var(--pn,'184 Pixel',monospace);font-style:normal;color:#ffcf33;letter-spacing:.12em;white-space:nowrap}
.zfx-note .in{display:flex;flex-direction:column;align-items:center;gap:10px;padding:20px 14px 16px;text-align:center;background:repeating-linear-gradient(0deg,#3d0811 0 3px,#45091a 3px 6px);
 border:3px solid #0c0614;box-shadow:inset 3px 3px 0 #250409,inset -3px -3px 0 #5e1220}
.zfx-note.win{--zc:#ffcf33}.zfx-note.lose{--zc:#fff0e0}
.zfx-note .mini{display:block;flex:none;width:46px;height:69px;border:3px solid #0c0614;border-radius:4px;image-rendering:pixelated;background:url('${DRIPS}') center/100% 100% no-repeat,url('${SLASH}') center/100% 100% no-repeat,url('${BACK}') center/100% 100% no-repeat,url('${BG}') center/100% 100% no-repeat}
.zfx-note b{font:400 clamp(16px,5vw,22px)/1.35 var(--pn,'184 Pixel',monospace);color:var(--zc);text-shadow:3px 3px 0 #0c0614;letter-spacing:.02em;-webkit-font-smoothing:none}
.zfx-note .in>span:not(.mini){font:400 12px/1.4 var(--pf,'184 Pixel',monospace);color:#ffd9d4;letter-spacing:.06em;padding:5px 8px;background:#0c061466;border-radius:3px}
.zfx-note small{font:400 10px/1 var(--pf,'184 Pixel',monospace);color:#ff9d94;letter-spacing:.1em;animation:zfxBlinkTxt 1s steps(1) infinite}
@keyframes zfxBlinkTxt{50%{opacity:0}}
/* locked slot: pixel red slot with two pixel chains corner to corner, no text */
.slot.is-blocked{background:url('${SLASH}') center/100% 100% no-repeat,url('${BACK}') center/100% 100% no-repeat,url('${BG}') center/100% 100% no-repeat!important;
 image-rendering:pixelated;border-style:solid!important;border-color:#ff4d4d!important;box-shadow:none!important}
/* no lock banner above the board: it pushed the board down and changed its size; the red chained slot says it all */
#blockAlert,.block-alert{display:none!important}
/* the same red frame while a lock / unlock animation runs, so the slot looks identical before and after */
.slot.zfx-frame{border-style:solid!important;border-color:#ff4d4d!important;box-shadow:none!important}
.slot.is-blocked{overflow:hidden}
.slot.is-blocked:before,.slot.is-blocked:after{content:none!important;display:none!important}
.zfx-bd{position:absolute;z-index:3;pointer-events:none;background:#c40a18;box-shadow:1px 0 0 #120810,-1px 0 0 #120810,0 1px 0 #120810,inset 1px 1px 0 #ff5a4e;transform-origin:top center}
.slot.is-blocked.zfx-new{animation:zfxIn .35s ease-out both}
@keyframes zfxIn{from{opacity:0}to{opacity:1}}
`;
function inject(){if(document.getElementById('zfxStyle'))return;const s=document.createElement('style');s.id='zfxStyle';s.textContent=css;document.head.appendChild(s)}
inject();
[ICON,BG,SLASH,HOT,BACK,DRIPS,'./icons/chain-h.png','./icons/chain-v.png'].forEach(src=>{const i=new Image();i.src=src});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=(tag,cls,parent)=>{const e=document.createElement(tag);e.className=cls;(parent||document.body).appendChild(e);return e};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const board=()=>document.querySelector('.board')||document.body;
// shake in whole game pixels, decaying, applied to board and effect layer together
function shake(targets,px,power,ms){const k=[],n=14;for(let i=0;i<=n;i++){const f=(1-i/n)**1.6*power*px,a=i*2.3;
 k.push({transform:i===n?'translate(0,0)':`translate(${Math.round(Math.cos(a)*f)}px,${Math.round(Math.sin(a*1.4)*f*.7)}px)`})}
 targets.forEach(t=>t&&t.animate(k,{duration:ms,easing:'linear'}))}
function debris(layer,x,y,n,spread,px){const cols=['#ff3b3b','#ff8a3d','#fff1c9','#e8262e'];for(let i=0;i<n;i++){const s=el('div','zfx-px',layer);
 const sz=px*(1+(i%3===0));s.style.width=s.style.height=sz+'px';s.style.background=cols[i%cols.length];
 const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.7,d=spread*(.45+Math.random()*.8),vx=Math.cos(a)*d,vy=Math.sin(a)*d,snap=v=>Math.round(v/px)*px;
 s.animate([{transform:`translate(${snap(x)}px,${snap(y)}px)`},{transform:`translate(${snap(x+vx*.6)}px,${snap(y+vy*.6)}px)`,offset:.4},{transform:`translate(${snap(x+vx)}px,${snap(y+vy+spread*.9)}px)`,opacity:1,offset:.9},{transform:`translate(${snap(x+vx)}px,${snap(y+vy+spread)}px)`,opacity:0}],
  {duration:680+Math.random()*260,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'})}}
// the slot's inner box (inside its border) and corner radius, so overlays fit the slot frame exactly
function innerRect(slotEl){const r=slotEl.getBoundingClientRect(),cs=getComputedStyle(slotEl),bl=parseFloat(cs.borderLeftWidth)||0,bt=parseFloat(cs.borderTopWidth)||0,br=parseFloat(cs.borderRightWidth)||0,bb=parseFloat(cs.borderBottomWidth)||0;
 const rad=Math.max(0,(parseFloat(cs.borderTopLeftRadius)||0)-Math.max(bl,bt));return {left:r.left+bl,top:r.top+bt,width:r.width-bl-br,height:r.height-bt-bb,radius:rad}}
// overlay box living inside the slot itself, so it always sits exactly in the slot frame even if the board moves
function slotBox(slotEl){const b=document.createElement('div');b.className='zfx-box in';slotEl.appendChild(b);return b}
function place(e,x,y,w,h){Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}
function spr(parent,src){const s=el('div','zfx-spr',parent);s.style.backgroundImage=`url('${src}')`;return s}

window.zeroLockFX=async function(winner,target,slot,mine){
 inject();announced.add('slot'+target+slot);
 const tSlot=document.getElementById('slot'+target+slot);if(!tSlot)return;
 const srcSlots=[0,1,2].map(i=>document.getElementById('slot'+winner+i)).filter(Boolean);
 const layer=el('div','zfx-layer');
 const tr=innerRect(tSlot),W=tr.width,H=tr.height,cx=tr.left+W/2,cy=tr.top+H/2,px=Math.max(2,Math.round(W/32)),gx=W/GW,gy=H/GH;
 const box=slotBox(tSlot);
 const bg=spr(box,BG),back=spr(box,BACK),slash=spr(box,SLASH),hot=spr(box,HOT),stubs=spr(box,DRIPS);
 const cleanup=()=>{srcSlots.forEach(s=>s.classList.remove('zfx-glow'));layer.remove();box.remove();tSlot.classList.remove('zfx-frame')};
 try{
  if(reduced()){[bg,slash,back,stubs].forEach(s=>s.style.opacity=1);tSlot.classList.add('zfx-frame');await wait(700);await notice(slot,mine);return}
  // 1. the three 0 cards blink, their 0s pop up in the card's suit colour
  srcSlots.forEach(s=>s.classList.add('zfx-glow'));
  await wait(480);
  const zeros=srcSlots.map(s=>{const card=s.querySelector('.card'),num=s.querySelector('.number')||s;const r=num.getBoundingClientRect();
   const z=el('div','zfx-zero',layer);z.textContent='0';z.style.fontSize=Math.max(28,Math.round(r.height))+'px';
   z.style.color=(card&&getComputedStyle(card).getPropertyValue('--sc').trim())||'#bff6ff';
   const zr=z.getBoundingClientRect();z._w=zr.width;z._h=zr.height;z._x=Math.round(r.left+r.width/2-zr.width/2);z._y=Math.round(r.top+r.height/2-zr.height/2);
   z.style.transform=`translate(${z._x}px,${z._y}px)`;return z});
  await Promise.all(zeros.map((z,i)=>z.animate([{transform:`translate(${z._x}px,${z._y}px) scale(1)`},{transform:`translate(${z._x}px,${z._y-40}px) scale(1.5)`,offset:.7},{transform:`translate(${z._x}px,${z._y-34}px) scale(1.5)`}],
   {duration:360,delay:i*120,easing:'cubic-bezier(.3,1.4,.6,1)',fill:'forwards'}).finished));
  srcSlots.forEach(s=>s.classList.remove('zfx-glow'));
  // 2. arc to the target slot, each 0 lands on one link of the "/" diagonal
  const zH=Math.max(14,gx*9.5);
  await Promise.all(zeros.map((z,i)=>{const [fx,fy]=LINKS[i],ex=Math.round(tr.left+fx*W-z._w/2),ey=Math.round(tr.top+fy*H-z._h/2),sx=z._x,sy=z._y-34,k=zH/z._h,mx=(sx+ex)/2+(i-1)*56,my=Math.min(sy,ey)-100;
   return z.animate([{transform:`translate(${sx}px,${sy}px) scale(1.5)`},{transform:`translate(${mx}px,${my}px) scale(1.2)`,offset:.5},
    {transform:`translate(${ex}px,${ey}px) scale(${k*1.3})`,offset:.85},{transform:`translate(${ex}px,${ey}px) scale(${k})`}],
    {duration:780,delay:i*110,easing:'cubic-bezier(.45,.05,.35,1)',fill:'forwards'}).finished}));
  shake([board(),layer],px,2,200);
  // 3. the 0s flash white-hot and fuse into the first chain, which grows out to both corners
  zeros.forEach((z,i)=>z.animate([{color:z.style.color},{color:'#fff4e2'}],{duration:220,delay:i*70,easing:'ease-in',fill:'forwards'}));
  await wait(320);
  hot.style.opacity=1;
  hot.animate([{clipPath:'inset(20% 20% 20% 20%)',opacity:0},{clipPath:'inset(0 0 0 0)',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
  zeros.forEach(z=>z.animate([{opacity:1,transform:getComputedStyle(z).transform},{opacity:0}],{duration:260,easing:'ease-in',fill:'forwards'}));
  bg.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out',fill:'forwards'});tSlot.classList.add('zfx-frame');
  await wait(420);
  slash.style.opacity=1;
  hot.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out',fill:'forwards'});
  slash.animate([{transform:'scale(1.08)'},{transform:'scale(.97)',offset:.45},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
  shake([board(),layer],px,3,260);
  await wait(700);
  // 4. the second chain whips in from the top-left corner: accelerate, hit-stop, heavy impact
  const from=`translate(${-W*1.1}px,${-H*1.1}px)`;
  const ghosts=[.5,.25].map((o,i)=>{const g=spr(box,BACK);g.style.opacity=o;g.animate([{transform:from},{transform:'translate(0,0)'}],{duration:190,delay:(i+1)*30,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'});return g});
  back.style.opacity=1;
  await back.animate([{transform:from},{transform:'translate(0,0)'}],{duration:190,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'}).finished;
  ghosts.forEach(g=>g.remove());
  const flash=el('div','zfx-rect',layer);place(flash,tr.left,tr.top,W,H);flash.style.background='#fff4e2';
  flash.animate([{opacity:.95},{opacity:.95,offset:.25},{opacity:0}],{duration:260,easing:'ease-out',fill:'forwards'});
  await wait(70);                                                       // hit-stop
  shake([board(),layer],px,6,520);
  box.animate([{transform:'scale(1)'},{transform:'scale(.9)',offset:.18},{transform:'scale(1.05)',offset:.5},{transform:'scale(.99)',offset:.78},{transform:'scale(1)'}],{duration:520,easing:'ease-out'});
  slash.animate([{transform:'scale(1.06,1.03)'},{transform:'scale(.98)',offset:.5},{transform:'scale(1)'}],{duration:460,easing:'ease-out'});
  for(let k=0;k<3;k++){const r=el('div','zfx-rect',layer),g=(k+1)*px*3;place(r,tr.left-g,tr.top-g,W+g*2,H+g*2);
   r.style.border=`${px*2}px solid ${k===1?'#fff4e2':'#ff3b3b'}`;r.style.boxShadow=`0 0 0 ${px}px #120810,inset 0 0 0 ${px}px #120810`;r.style.opacity=0;
   r.animate([{opacity:1,transform:'scale(.92)'},{opacity:1,transform:'scale(1.06)',offset:.6},{opacity:0,transform:'scale(1.12)'}],{duration:480,delay:k*80,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'})}
  debris(layer,cx,cy,24,Math.max(70,W*1.25),px);
  await wait(420);
  // 5. pixel blood drips from the rings and falls to the bottom of the slot
  await bleed(box,gx,gy,H);
  await wait(250);
  // 6. notice window for each side
  await notice(slot,mine);
  await Promise.all([layer.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease-in',fill:'forwards'}).finished]);
 }finally{cleanup()}
};
// blood: each drip point swells into a stub, a drop stretches, breaks off, falls with gravity and splats
async function bleed(box,gx,gy,H){const src=(window.__zfxSlotPts&&window.__zfxSlotPts.length)?window.__zfxSlotPts:null;
 const picks=src?Array.from({length:3+Math.floor(Math.random()*3)},()=>{const p=src[Math.floor(Math.random()*src.length)];return [p[0],p[1]-1,1+Math.floor(Math.random()*2)]}):DRIP;
 const jobs=picks.map(([x,y,n],i)=>(async()=>{
  await wait(i*110+Math.random()*120);
  const w=Math.max(2,Math.round(gx)),stub=el('div','zfx-drip',box);Object.assign(stub.style,{left:Math.round(x*gx)+'px',top:Math.round(y*gy)+'px',width:w+'px',height:Math.round(n*gy)+'px'});
  await stub.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:320,easing:'ease-out',fill:'forwards'}).finished;
  for(let r=0;r<1;r++){
   const d=el('div','zfx-drip',box),top=Math.round((y+n)*gy),dh=Math.round(2*gy);Object.assign(d.style,{left:Math.round(x*gx)+'px',top:top+'px',width:w+'px',height:dh+'px'});
   await d.animate([{transform:'scaleY(.2)'},{transform:'scaleY(1.5)'},{transform:'scaleY(1)'}],{duration:260,easing:'ease-in-out',fill:'forwards'}).finished;
   const fall=Math.max(0,H-top-dh-Math.round(2*gy));
   await d.animate([{transform:'translateY(0) scaleY(1)'},{transform:`translateY(${fall}px) scaleY(1.3)`}],{duration:240+fall*2.2,easing:'cubic-bezier(.55,0,1,.45)',fill:'forwards'}).finished;
   d.remove();const sp=el('div','zfx-drip',box);Object.assign(sp.style,{left:Math.round((x-1)*gx)+'px',top:Math.round(H-3*gy)+'px',width:Math.round(3*gx)+'px',height:Math.max(2,Math.round(gy))+'px'});
   sp.animate([{transform:'scaleX(.3)',opacity:1},{transform:'scaleX(1)',opacity:1,offset:.3},{transform:'scaleX(1.2)',opacity:0}],{duration:520,easing:'ease-out',fill:'forwards'});
   await wait(120+Math.random()*200)}
  stub.remove()})());
 await Promise.all(jobs)}
function notice(slot,mine){if(window.zfxNotice)return window.zfxNotice(slot,mine);return new Promise(done=>{
 const n=el('div','zfx-note '+(mine?'win':'lose'));
 n.innerHTML=`<div class="box"><i class="t"></i><i class="b"></i><i class="l"></i><i class="r"></i><u class="tl"></u><u class="tr"></u><u class="bl"></u><u class="br"></u><em>000 · ZERO TO HERO</em><div class="in"><span class="mini"></span>`+(mine
  ?`<b>WHEN THE WEAK FIGHT BACK!!</b><span>OPPONENT SLOT ${slot+1} IS LOCKED NEXT ROUND</span>`
  :`<b>YOU HAVE BEEN LOCKED AWAY.<br>SUFFER YOUR FATE.</b><span>YOUR SLOT ${slot+1} IS LOCKED NEXT ROUND</span>`)+
  `<small>TAP TO CONTINUE</small></div></div>`;
 const box=n.firstElementChild;box.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.6},{transform:'scale(1)',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'});
 let closed=false;const close=()=>{if(closed)return;closed=true;clearTimeout(t);box.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.6)'}],{duration:200,easing:'ease-in',fill:'forwards'}).finished.then(()=>{n.remove();done()})};
 const t=setTimeout(close,2800);n.addEventListener('click',close);
})}

// The round after: the chains are pulled back out through the slot corners they came from, the red fades, the slot opens.
// Call when a locked slot opens again (the slot should already be rendered unlocked).
window.zeroUnlockFX=async function(row,slot){
 inject();const tSlot=document.getElementById('slot'+row+slot);if(!tSlot)return;
 const tr=innerRect(tSlot),W=tr.width,H=tr.height,px=Math.max(2,Math.round(W/32));
 const layer=el('div','zfx-layer'),box=slotBox(tSlot);tSlot.classList.add('zfx-frame');
 const bg=spr(box,BG),back=spr(box,BACK),slash=spr(box,SLASH);[bg,back,slash].forEach(e=>e.style.opacity=1);
 try{
  if(reduced()){await bg.parentNode.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).finished;return}
  // a short tug, then each chain is reeled out along its own diagonal
  const out=[[slash,W*1.15,-H*1.15],[back,-W*1.15,-H*1.15]];
  await Promise.all(out.map(([c,x,y],k)=>c.animate([{transform:'translate(0,0)'},{transform:`translate(${-x*.04}px,${-y*.04}px)`,offset:.3},{transform:`translate(${x*.02}px,${y*.02}px)`,offset:.55},{transform:'translate(0,0)'}],
   {duration:360,delay:k*60,easing:'ease-in-out'}).finished));
  await Promise.all(out.map(([c,x,y],k)=>c.animate([{transform:'translate(0,0)'},{transform:`translate(${x}px,${y}px)`}],{duration:420,delay:k*140,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'}).finished));
  const gl=el('div','zfx-spr',box);gl.style.opacity=1;gl.style.boxShadow=`inset 0 0 0 ${px*2}px #fff4e2`;
  gl.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'});
  await bg.animate([{opacity:1},{opacity:0}],{duration:360,easing:'ease-out',fill:'forwards'}).finished;
 }finally{layer.remove();box.remove();tSlot.classList.remove('zfx-frame')}
};
// Any slot-block effect (not the 000 combo): just the two chains slam across the slot in an X, the slot turns red, blood drips.
window.chainLockFX=async function(row,slot){
 inject();const tSlot=document.getElementById('slot'+row+slot);if(!tSlot)return;
 const tr=innerRect(tSlot),W=tr.width,H=tr.height,cx=tr.left+W/2,cy=tr.top+H/2,px=Math.max(2,Math.round(W/32)),gx=W/GW,gy=H/GH;
 const layer=el('div','zfx-layer'),box=slotBox(tSlot);tSlot.classList.add('zfx-frame');
 const bg=spr(box,BG),back=spr(box,BACK),slash=spr(box,SLASH);
 try{
  if(reduced()){[bg,back,slash].forEach(e=>e.style.opacity=1);await wait(500);return}
  bg.animate([{opacity:0},{opacity:1}],{duration:300,easing:'ease-out',fill:'forwards'});
  const hit=async(c,fx,fy,power)=>{c.style.opacity=1;
   await c.animate([{transform:`translate(${fx}px,${fy}px)`},{transform:'translate(0,0)'}],{duration:200,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'}).finished;
   const fl=el('div','zfx-spr',box);fl.style.background='#fff4e2';fl.animate([{opacity:.85},{opacity:0}],{duration:220,easing:'ease-out',fill:'forwards'});
   box.animate([{transform:'scale(1)'},{transform:'scale(.92)',offset:.2},{transform:'scale(1.04)',offset:.55},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
   shake([board(),layer],px,power,460);debris(layer,cx,cy,12,Math.max(60,W),px)};
  await hit(slash,W*1.1,-H*1.1,4);
  await wait(140);
  await hit(back,-W*1.1,-H*1.1,6);
  await wait(300);
  await bleed(box,gx,gy,H);
  await wait(200);
 }finally{layer.remove();box.remove();tSlot.classList.remove('zfx-frame')}
};

/* ---- shared chain helpers: pixel chain drawn on any grid, drip points, falling blood drops ---- */
const PAL={HI:'#ff7c70',RED:'#e8262e',SH:'#96101a',OUT:'#120810'};
// "/" chain from bottom-left to top-right of a gw x gh grid, links every 7.2 cells (face rings alternate with edge links)
function chainCanvas(gw,gh){const L=Math.hypot(gw,gh),ux=gw/L,uy=-gh/L,nx=-uy,ny=ux,cx=gw/2,cy=gh/2,STEP=7.2;
 const face=new Int8Array(gw*gh),edge=new Int8Array(gw*gh),shade=new Float32Array(gw*gh),SS=3;
 const stad=(u,v,a,b)=>{const d=Math.max(Math.abs(u)-(a-b),0);return Math.hypot(d,v)};
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=y*gw+x;let fc=0,ec=0;
  for(let sy=0;sy<SS;sy++)for(let sx=0;sx<SS;sx++){const dx=x+(sx+.5)/SS-cx,dy=y+(sy+.5)/SS-cy,u=dx*ux+dy*uy,v=dx*nx+dy*ny,k0=Math.round(u/STEP);
   for(let k=k0-1;k<=k0+1;k++){const du=u-k*STEP;if(k%2===0){const d=stad(du,v,5.6,3.5);if(d>1.45&&d<=3.5){fc++;break}}else{if(stad(du,v,5,1.5)<=1.5){ec++;break}}}}
  const dx=x+.5-cx,dy=y+.5-cy;shade[i]=dx*nx+dy*ny;
  if(fc>=SS*SS/2)face[i]=1;else if(ec>=SS*SS/2)edge[i]=1}
 const c=document.createElement('canvas');c.width=gw;c.height=gh;const g=c.getContext('2d');
 const put=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)};
 const body=i=>face[i]||edge[i];
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=y*gw+x;
  if(body(i)){put(x,y,PAL.RED);continue}
  const n=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const X=x+a,Y=y+b;return X>=0&&Y>=0&&X<gw&&Y<gh&&body(Y*gw+X)});if(n)put(x,y,PAL.OUT)}
 // highlight / shadow rows: top edge of the chain body lighter, bottom edge darker
 const img=g.getImageData(0,0,gw,gh),d=img.data,isRed=i=>d[i*4]===232&&d[i*4+1]===38,isT=i=>d[i*4+3]===0;
 for(let y=1;y<gh-1;y++)for(let x=0;x<gw;x++){const i=y*gw+x;if(!isRed(i))continue;
  const up=(y-1)*gw+x,dn=(y+1)*gw+x;if(!body(up)){d[i*4]=255;d[i*4+1]=124;d[i*4+2]=112}else if(!body(dn)){d[i*4]=150;d[i*4+1]=16;d[i*4+2]=26}}
 // dark rim where an edge link passes under a face ring
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=y*gw+x;if(!edge[i])continue;
  if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const X=x+a,Y=y+b;return X>=0&&Y>=0&&X<gw&&Y<gh&&face[Y*gw+X]})){d[i*4]=18;d[i*4+1]=8;d[i*4+2]=16}}
 g.putImageData(img,0,0);c._face=face;return c}
function mirror(src){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(src,0,0);return c}
// cells of a chain image where blood can gather: chain pixels with empty space right below them
function dripPoints(canvas){const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,d=g.getImageData(0,0,w,h).data,a=i=>d[i*4+3],red=i=>d[i*4]>140&&d[i*4+1]<130;
 const pts=[];for(let y=0;y<h-3;y++)for(let x=0;x<w;x++){const i=y*w+x;if(red(i)&&a((y+1)*w+x)&&!red((y+1)*w+x)&&!a((y+2)*w+x))pts.push([x,y+1])}return pts}
// one drop: swells under the chain, stretches, falls with gravity to `floor` (px), splats, then is removed
function drop(host,x,y,cell,floor){const w=Math.max(2,Math.round(cell)),h=Math.max(3,Math.round(cell*2)),e=document.createElement('div');e.className='zfx-bd';
 Object.assign(e.style,{left:Math.round(x)+'px',top:Math.round(y)+'px',width:w+'px',height:h+'px'});host.appendChild(e);
 const fall=Math.max(0,floor-y-h);
 e.animate([{transform:'translateY(0) scaleY(0)'},{transform:'translateY(0) scaleY(1)',offset:.3},{transform:'translateY(0) scaleY(1.5)',offset:.42},{transform:`translateY(${fall}px) scaleY(1.2)`,offset:.95},{transform:`translateY(${fall}px) scaleY(.3)`}],
  {duration:900+fall*2.4,easing:'cubic-bezier(.55,0,1,.45)'}).finished.then(()=>e.remove(),()=>e.remove())}
window.zfxChains={chainCanvas,mirror,dripPoints,drop,PAL};
// random blood on every locked slot, forever: drops spawn at random points under the slot's chains
let slotPts=null;
function loadSlotPts(){const imgs=['./icons/chain-slash.png','./icons/chain-back.png'].map(src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src}));
 Promise.all(imgs).then(list=>{const pts=[];list.forEach(im=>{if(!im)return;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);pts.push(...dripPoints(c))});slotPts={pts,gw:40,gh:60};window.__zfxSlotPts=pts})}
loadSlotPts();
setInterval(()=>{if(!slotPts||!slotPts.pts.length||document.hidden||reduced())return;
 document.querySelectorAll('.slot.is-blocked').forEach(s=>{if(Math.random()>.4||s.querySelectorAll('.zfx-bd').length>2)return;
  const r=innerRect(s),cw=r.width/slotPts.gw,ch=r.height/slotPts.gh,[x,y]=slotPts.pts[Math.floor(Math.random()*slotPts.pts.length)];
  drop(s,x*cw,y*ch,cw,r.height)})},450);

// Watch every board slot: when a slot becomes locked, play the two-chain lock (unless the 000 animation already
// showed it); when a lock is lifted, reel the chains back out. Works the same in every game mode.
const announced=new Set();
window.zfxAnnounce=id=>announced.add(id);
function watchSlots(){if(!document.body)return;
 new MutationObserver(list=>{for(const m of list){const e=m.target;if(!e.classList||!e.classList.contains('slot')||!/^slot[01][0-2]$/.test(e.id||''))continue;
  const was=/(^|\s)is-blocked(\s|$)/.test(m.oldValue||''),now=e.classList.contains('is-blocked');if(was===now)continue;
  const row=+e.id[4],slot=+e.id[5];
  if(now){if(announced.has(e.id)){announced.delete(e.id);continue}if(e.offsetParent)window.chainLockFX(row,slot)}
  else if(e.offsetParent)window.zeroUnlockFX(row,slot)}})
 .observe(document.body,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchSlots);else watchSlots();
})();

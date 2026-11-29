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
.zfx-spr{position:absolute;inset:0;background:center/100% 100% no-repeat;image-rendering:pixelated;opacity:0}
.zfx-rect{position:fixed;pointer-events:none;border-radius:2px}
.zfx-drip{position:absolute;background:#e8262e;box-shadow:1px 0 0 #120810,-1px 0 0 #120810,0 1px 0 #120810;transform-origin:top center}
.zfx-px{position:fixed;left:0;top:0;box-shadow:0 0 0 2px #120810}
.zfx-note{position:fixed;inset:0;z-index:160;display:flex;align-items:center;justify-content:center;padding:18px;pointer-events:auto}
.zfx-note .box{position:relative;width:min(92vw,400px);display:flex;flex-direction:column;align-items:center;gap:10px;padding:30px 30px 26px;text-align:center;border-radius:6px;
 background:repeating-linear-gradient(0deg,#7a1220 0 3px,#6a0f1b 3px 6px);border:3px solid #0c0614;box-shadow:0 0 0 3px #ff4d4d,0 0 0 6px #0c0614,0 9px 0 6px #0c0614}
.zfx-note .box>i{position:absolute;image-rendering:pixelated;pointer-events:none}
.zfx-note .box>i.t,.zfx-note .box>i.b{left:-4px;right:-4px;height:21px;background:url('./icons/chain-h.png') 0 0/36px 21px repeat-x}
.zfx-note .box>i.t{top:-12px}.zfx-note .box>i.b{bottom:-12px}
.zfx-note .box>i.l,.zfx-note .box>i.r{top:-4px;bottom:-4px;width:21px;background:url('./icons/chain-v.png') 0 0/21px 36px repeat-y}
.zfx-note .box>i.l{left:-12px}.zfx-note .box>i.r{right:-12px}
.zfx-note.win{--zc:#ffcf33}.zfx-note.lose{--zc:#fff0e0}
.zfx-note .mini{display:block;flex:none;width:48px;height:72px;border:2px solid #0c0614;border-radius:5px;box-shadow:0 0 0 2px #ff4d4d;image-rendering:pixelated;background:url('${DRIPS}') center/100% 100% no-repeat,url('${SLASH}') center/100% 100% no-repeat,url('${BACK}') center/100% 100% no-repeat,url('${BG}') center/100% 100% no-repeat}
.zfx-note img{width:64px;height:64px;image-rendering:pixelated;filter:drop-shadow(2px 0 0 #120810) drop-shadow(-2px 0 0 #120810) drop-shadow(0 2px 0 #120810) drop-shadow(0 -2px 0 #120810)}
.zfx-note b{font:400 clamp(17px,5.4vw,24px)/1.3 var(--pn,'184 Pixel',monospace);color:var(--zc);text-shadow:3px 3px 0 #0c0614;letter-spacing:.02em;-webkit-font-smoothing:none}
.zfx-note span{font:400 13px/1.4 var(--pf,'184 Pixel',monospace);color:#ffd9d4;letter-spacing:.06em}
.zfx-note small{font:400 10px/1 var(--pf,'184 Pixel',monospace);color:#ff9d94;letter-spacing:.1em;animation:zfxBlinkTxt 1s steps(1) infinite}
@keyframes zfxBlinkTxt{50%{opacity:0}}
/* locked slot: pixel red slot with two pixel chains corner to corner, no text */
.slot.is-blocked{background:url('${DRIPS}') center/100% 100% no-repeat,url('${SLASH}') center/100% 100% no-repeat,url('${BACK}') center/100% 100% no-repeat,url('${BG}') center/100% 100% no-repeat!important;
 image-rendering:pixelated;border:2px solid #0c0614!important;box-shadow:0 0 0 2px #ff4d4d!important}
.slot.is-blocked:before,.slot.is-blocked:after{content:none!important;display:none!important}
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
function place(e,x,y,w,h){Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}
function spr(parent,src){const s=el('div','zfx-spr',parent);s.style.backgroundImage=`url('${src}')`;return s}

window.zeroLockFX=async function(winner,target,slot,mine){
 inject();
 const tSlot=document.getElementById('slot'+target+slot);if(!tSlot)return;
 const srcSlots=[0,1,2].map(i=>document.getElementById('slot'+winner+i)).filter(Boolean);
 const layer=el('div','zfx-layer');
 const tr=tSlot.getBoundingClientRect(),W=tr.width,H=tr.height,cx=tr.left+W/2,cy=tr.top+H/2,px=Math.max(2,Math.round(W/32)),gx=W/GW,gy=H/GH;
 const box=el('div','zfx-box',layer);place(box,tr.left,tr.top,W,H);
 const bg=spr(box,BG),back=spr(box,BACK),slash=spr(box,SLASH),hot=spr(box,HOT),stubs=spr(box,DRIPS);
 const cleanup=()=>{srcSlots.forEach(s=>s.classList.remove('zfx-glow'));layer.remove()};
 try{
  if(reduced()){[bg,slash,back,stubs].forEach(s=>s.style.opacity=1);await wait(700);await notice(slot,mine);return}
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
  bg.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out',fill:'forwards'});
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
  await bleed(box,gx,gy,H);stubs.style.opacity=1;
  await wait(250);
  // 6. notice window for each side
  await notice(slot,mine);
  await Promise.all([layer.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease-in',fill:'forwards'}).finished]);
 }finally{cleanup()}
};
// blood: each drip point swells into a stub, a drop stretches, breaks off, falls with gravity and splats
async function bleed(box,gx,gy,H){const jobs=DRIP.map(([x,y,n],i)=>(async()=>{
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
function notice(slot,mine){return new Promise(done=>{
 const n=el('div','zfx-note '+(mine?'win':'lose'));
 n.innerHTML=`<div class="box"><i class="t"></i><i class="b"></i><i class="l"></i><i class="r"></i><span class="mini"></span>`+(mine
  ?`<b>WHEN THE WEAK FIGHT BACK!!</b><span>OPPONENT SLOT ${slot+1} IS LOCKED NEXT ROUND</span>`
  :`<b>YOU HAVE BEEN LOCKED AWAY.<br>SUFFER YOUR FATE.</b><span>YOUR SLOT ${slot+1} IS LOCKED NEXT ROUND</span>`)+
  `<small>TAP TO CONTINUE</small></div>`;
 const box=n.firstElementChild;box.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.6},{transform:'scale(1)',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'});
 let closed=false;const close=()=>{if(closed)return;closed=true;clearTimeout(t);box.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.6)'}],{duration:200,easing:'ease-in',fill:'forwards'}).finished.then(()=>{n.remove();done()})};
 const t=setTimeout(close,2800);n.addEventListener('click',close);
})}
})();

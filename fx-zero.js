/* 184 · ZERO TO HERO (000 combo) end-of-round animation + chained locked slot.
   zeroLockFX(winner, target, slot, mine) -> Promise<void>
   winner: row of the 000 cards (0 = slot0i player row, 1 = slot1i AI row)
   target: row that gets locked; slot: 0..2; mine: true when the local player made the combo.
   Sequence: the three 0s (in their card's suit colour) lift off, fly to the target slot and line up
   on the "/" diagonal like chain links, turn into the red chain from the tier LOCK icon, the second
   chain slams across on the "\" diagonal, the slot turns red, then a notice window for each side. */
(function(){
const ICON='./icons/fx-lock.png',ARM_A='./icons/lock-arm-a.png',ARM_B='./icons/lock-arm-b.png';
// link centres of the "/" arm inside the 64px lock icon, bottom-left to top-right
const LINKS=[[15/64,47.3/64],[31.3/64,31.2/64],[48.2/64,13.5/64]];
const OUTLINE='drop-shadow(2px 0 0 #120810) drop-shadow(-2px 0 0 #120810) drop-shadow(0 2px 0 #120810) drop-shadow(0 -2px 0 #120810)';
const css=`
.zfx-dim{position:fixed;inset:0;z-index:140;background:#05000f;opacity:0;pointer-events:none}
.zfx-layer{position:fixed;inset:0;z-index:150;pointer-events:none;overflow:hidden}
.zfx-zero{position:fixed;left:0;top:0;font-family:var(--pn,'184 Pixel',monospace);line-height:1;will-change:transform;
 text-shadow:3px 0 0 #120810,-3px 0 0 #120810,0 3px 0 #120810,0 -3px 0 #120810,0 0 12px currentColor}
.slot.zfx-glow .card{box-shadow:0 0 0 3px #0c0614,0 0 0 6px var(--sc),0 0 24px 6px var(--sc)!important;animation:zfxPulse .3s steps(2) infinite}
@keyframes zfxPulse{50%{filter:brightness(1.3)}}
.zfx-red{position:fixed;border-radius:10px;background:repeating-linear-gradient(135deg,#8c1624 0 8px,#771220 8px 16px);box-shadow:inset 0 0 0 2px #ff4d4d,0 0 18px #ff2a2a66}
.zfx-arm{position:fixed;image-rendering:pixelated;filter:${OUTLINE};will-change:transform}
.zfx-spark{position:fixed;width:6px;height:6px;background:#ff3b3b;box-shadow:0 0 0 2px #120810}
.zfx-shake{animation:zfxShake .3s steps(6)}
@keyframes zfxShake{0%,100%{transform:translate(0)}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,-2px)}80%{transform:translate(3px,3px)}}
.zfx-note{position:fixed;inset:0;z-index:160;display:flex;align-items:center;justify-content:center;padding:18px;pointer-events:auto}
.zfx-note .box{width:min(92vw,400px);display:flex;flex-direction:column;align-items:center;gap:10px;padding:18px 16px 16px;text-align:center;border-radius:14px;background:#1c1533;border:3px solid #0c0614;box-shadow:0 0 0 3px var(--zc),0 6px 0 3px #0c0614,0 0 40px var(--zc)}
.zfx-note.win{--zc:#ffcf33}.zfx-note.lose{--zc:#ff4d4d}
.zfx-note img{width:64px;height:64px;image-rendering:pixelated;filter:${OUTLINE}}
.zfx-note b{font:400 clamp(17px,5.4vw,24px)/1.25 var(--pn,'184 Pixel',monospace);color:var(--zc);text-shadow:3px 3px 0 #0c0614;letter-spacing:.02em}
.zfx-note span{font:400 13px/1.4 var(--pf,'184 Pixel',monospace);color:#efe6ff;letter-spacing:.06em}
.zfx-note small{font:400 10px/1 var(--pf,'184 Pixel',monospace);color:#9d8fc4;letter-spacing:.1em}
/* locked slot: red slot with the crossed red chains, no text */
.slot.is-blocked{background:repeating-linear-gradient(135deg,#8c1624 0 8px,#771220 8px 16px)!important;border:2px solid #ff4d4d!important;box-shadow:inset 0 0 0 2px #0c0614,0 0 14px #ff2a2a55!important}
.slot.is-blocked:after{content:''!important;position:absolute;inset:6px;display:block!important;background:url('${ICON}') center/contain no-repeat;image-rendering:pixelated;filter:${OUTLINE};z-index:2;pointer-events:none}
.slot.is-blocked.zfx-new:after{animation:zfxStamp .4s cubic-bezier(.2,1.6,.4,1)}
@keyframes zfxStamp{from{transform:scale(1.6);opacity:0}to{transform:scale(1);opacity:1}}
`;
function inject(){if(document.getElementById('zfxStyle'))return;const s=document.createElement('style');s.id='zfxStyle';s.textContent=css;document.head.appendChild(s)}
inject();
[ICON,ARM_A,ARM_B].forEach(src=>{const i=new Image();i.src=src});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=(tag,cls,parent)=>{const e=document.createElement(tag);e.className=cls;(parent||document.body).appendChild(e);return e};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function shake(){const b=document.querySelector('.board')||document.body;b.classList.remove('zfx-shake');void b.offsetWidth;b.classList.add('zfx-shake');setTimeout(()=>b.classList.remove('zfx-shake'),340)}
function sparks(layer,x,y,n){for(let i=0;i<n;i++){const s=el('div','zfx-spark',layer);const a=Math.PI*2*i/n+Math.random()*.5,d=30+Math.random()*55;
 s.style.left=x+'px';s.style.top=y+'px';s.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d+18}px))`,opacity:0}],{duration:480+Math.random()*200,easing:'steps(7)',fill:'forwards'})}}
function place(e,x,y,w,h){Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}

window.zeroLockFX=async function(winner,target,slot,mine){
 inject();
 const tSlot=document.getElementById('slot'+target+slot);if(!tSlot)return;
 const srcSlots=[0,1,2].map(i=>document.getElementById('slot'+winner+i)).filter(Boolean);
 const dim=el('div','zfx-dim'),layer=el('div','zfx-layer');
 dim.animate([{opacity:0},{opacity:.45}],{duration:240,fill:'forwards'});
 const tr=tSlot.getBoundingClientRect();
 const S=Math.min(tr.width,tr.height)-12,bx=tr.left+(tr.width-S)/2,by=tr.top+(tr.height-S)/2;
 const red=el('div','zfx-red',layer);place(red,tr.left,tr.top,tr.width,tr.height);red.style.opacity=0;
 const armB=el('img','zfx-arm',layer),armA=el('img','zfx-arm',layer);armB.src=ARM_B;armA.src=ARM_A;
 [armB,armA].forEach(a=>{place(a,bx,by,S,S);a.style.opacity=0});
 const cleanup=()=>{srcSlots.forEach(s=>s.classList.remove('zfx-glow'));layer.remove();dim.remove()};
 try{
  if(reduced()){red.style.opacity=1;armB.style.opacity=1;armA.style.opacity=1;await wait(700);await notice(target,slot,mine);return}
  // 1. the three 0 cards glow, their 0s lift off in the card's suit colour
  srcSlots.forEach(s=>s.classList.add('zfx-glow'));
  await wait(380);
  const zeros=srcSlots.map(s=>{const card=s.querySelector('.card'),num=s.querySelector('.number')||s;const r=num.getBoundingClientRect();
   const z=el('div','zfx-zero',layer);z.textContent='0';z.style.fontSize=Math.max(28,r.height)+'px';
   z.style.color=(card&&getComputedStyle(card).getPropertyValue('--sc').trim())||'#bff6ff';
   const zr=z.getBoundingClientRect();z._w=zr.width;z._h=zr.height;z._x=r.left+r.width/2-zr.width/2;z._y=r.top+r.height/2-zr.height/2;
   z.style.transform=`translate(${z._x}px,${z._y}px)`;return z});
  await Promise.all(zeros.map((z,i)=>z.animate([{transform:`translate(${z._x}px,${z._y}px) scale(1)`},{transform:`translate(${z._x}px,${z._y-30}px) scale(1.5)`}],
   {duration:280,delay:i*110,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'forwards'}).finished));
  srcSlots.forEach(s=>s.classList.remove('zfx-glow'));
  // 2. fly up and line up on the "/" diagonal like chain links, rotated to the link angle
  const linkLen=S*.52;
  await Promise.all(zeros.map((z,i)=>{const [fx,fy]=LINKS[i],ex=bx+fx*S-z._w/2,ey=by+fy*S-z._h/2,sx=z._x,sy=z._y-30;
   const k=linkLen/z._h,mx=(sx+ex)/2+(i-1)*50,my=Math.min(sy,ey)-90;
   return z.animate([{transform:`translate(${sx}px,${sy}px) scale(1.5) rotate(0deg)`},
    {transform:`translate(${mx}px,${my}px) scale(1.2) rotate(${i%2?-200:200}deg)`,offset:.55},
    {transform:`translate(${ex}px,${ey}px) scale(${k}) rotate(405deg)`}],
    {duration:640,delay:i*100,easing:'cubic-bezier(.45,0,.4,1)',fill:'forwards'}).finished}));
  shake();await wait(160);
  // 3. the three 0s turn red and become the first chain
  zeros.forEach((z,i)=>z.animate([{color:z.style.color},{color:'#fff4e2',offset:.4},{color:'#e8262e'}],{duration:260,delay:i*70,fill:'forwards'}));
  await wait(360);
  armB.animate([{opacity:0,filter:'brightness(3) '+OUTLINE},{opacity:1,filter:'brightness(1) '+OUTLINE}],{duration:240,easing:'steps(4)',fill:'forwards'});
  zeros.forEach(z=>z.animate([{opacity:1},{opacity:0}],{duration:200,easing:'steps(3)',fill:'forwards'}));
  red.animate([{opacity:0},{opacity:1}],{duration:300,fill:'forwards'});
  await wait(420);
  // 4. the second chain slams across on the "\" diagonal
  armA.style.opacity=1;
  await armA.animate([{transform:`translate(${-S*.9}px,${-S*.9}px)`},{transform:'translate(4px,4px)',offset:.8},{transform:'translate(0,0)'}],{duration:230,easing:'cubic-bezier(.3,0,.3,1)',fill:'forwards'}).finished;
  shake();sparks(layer,tr.left+tr.width/2,tr.top+tr.height/2,12);
  await wait(650);
  // 5. notice window for each side
  await notice(target,slot,mine);
  await Promise.all([layer.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).finished,dim.animate([{opacity:.45},{opacity:0}],{duration:240,fill:'forwards'}).finished]);
 }finally{cleanup()}
};
function notice(target,slot,mine){return new Promise(done=>{
 const n=el('div','zfx-note '+(mine?'win':'lose'));
 const who=mine?'OPPONENT':'YOUR';
 n.innerHTML=`<div class="box"><img src="${ICON}" alt="">`+(mine
  ?`<b>WHEN THE WEAK FIGHT BACK!!</b>`
  :`<b>YOU HAVE BEEN LOCKED AWAY.<br>SUFFER YOUR FATE.</b>`)+
  `<span>${who} SLOT ${slot+1} IS LOCKED NEXT ROUND</span><small>TAP TO CONTINUE</small></div>`;
 const box=n.firstElementChild;box.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],{duration:280,easing:'ease-out'});
 let closed=false;const close=()=>{if(closed)return;closed=true;clearTimeout(t);box.animate([{opacity:1},{opacity:0,transform:'scale(.9)'}],{duration:180,fill:'forwards'}).finished.then(()=>{n.remove();done()})};
 const t=setTimeout(close,2800);n.addEventListener('click',close);
})}
})();

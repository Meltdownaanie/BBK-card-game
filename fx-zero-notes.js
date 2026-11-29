/* 184 · FATE SEALED (000 combo) notice, shown to both players after the slot is chained.
   zfxNotice(slot, mine) -> Promise   (mine: true for the player who made the combo)
   The screen darkens like the 777 jackpot, two red pixel chains slam in from the screen corners and cross,
   FATE SEALED appears in white with a red aura, then a flavour line, a plain explanation and TAP TO CONTINUE.
   Closes by itself after 6 s, or on tap. The chains are drawn like the locked-slot chains and drip blood at random. */
(function(){
const HOLD=6000;
const TILE='./icons/chain-h.png';                 // 12x7 red chain tile, drawn at 4x
const css=`
.zfate{position:fixed;inset:0;z-index:160;pointer-events:auto;overflow:hidden;background:#05030c00;transition:background .3s ease}
.zfate.on{background:#05030cdd}
.zfate canvas.ch{position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;will-change:transform;opacity:0}
.zfate .blood{position:absolute;inset:0;pointer-events:none}
.zfate .veil{position:absolute;inset:0;background:#05030c;opacity:0;pointer-events:none}
.zfate .aura{position:absolute;left:50%;top:50%;width:min(130vw,640px);height:min(80vw,380px);transform:translate(-50%,-50%);pointer-events:none;opacity:0;
 background:radial-gradient(closest-side,#ff2a2a66 0%,#c8101e44 45%,#7a081422 70%,transparent 100%)}
@keyframes zfAura{from{transform:translate(-50%,-50%) scale(.96);filter:brightness(.9)}to{transform:translate(-50%,-50%) scale(1.04);filter:brightness(1.15)}}
.zfate .flash{position:absolute;inset:0;background:#fff3e0;opacity:0;pointer-events:none}
.zfate .txt{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,380px);display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;
 padding:0;z-index:2}
.zfate .t{font:400 clamp(30px,10vw,48px)/1 var(--pn,'184 Pixel',monospace);letter-spacing:.04em;-webkit-font-smoothing:none;
 color:#ffffff;background:linear-gradient(180deg,#ffffff 0 30%,#f3eefc 30% 72%,#cfc6e2 72%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
 filter:drop-shadow(3px 0 0 #120810) drop-shadow(-3px 0 0 #120810) drop-shadow(0 3px 0 #120810) drop-shadow(0 -3px 0 #120810) drop-shadow(0 4px 0 #3a0610) drop-shadow(0 0 10px #ff2a2acc) drop-shadow(0 0 22px #ff2a2a88)}
.zfate .m{font:400 clamp(13px,4vw,16px)/1.35 var(--pn,'184 Pixel',monospace);color:var(--zc);text-shadow:2px 0 0 #05030c,-2px 0 0 #05030c,0 2px 0 #05030c,0 -2px 0 #05030c,3px 3px 0 #05030c}
.zfate .e{font:400 12px/1.5 var(--pf,'184 Pixel',monospace);color:#e6e0f2;letter-spacing:.04em;max-width:32ch;text-shadow:2px 0 0 #05030c,-2px 0 0 #05030c,0 2px 0 #05030c,0 -2px 0 #05030c}
.zfate .e b{color:#ff6a5e;font-weight:400}
.zfate .tap{font:400 10px/1 var(--pf,'184 Pixel',monospace);letter-spacing:.2em;color:#b9b2cc;text-shadow:2px 2px 0 #05030c;animation:zfBlink 1s steps(1) infinite}
@keyframes zfBlink{50%{opacity:0}}
.zfate.win{--zc:#ffcf33}.zfate.lose{--zc:#ffffff}
`;
function inject(){if(document.getElementById('zfateStyle'))return;const s=document.createElement('style');s.id='zfateStyle';s.textContent=css;document.head.appendChild(s)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function shake(els,px,ms){const k=[];for(let i=0;i<=10;i++){const f=Math.round((1-i/10)**1.5*px);k.push({transform:`translate(${i%2?f:-f}px,${(i%3-1)*Math.round(f/2)}px)`})}
 els.filter(Boolean).forEach(e=>e.animate(k,{duration:ms}))}

window.zfxNotice=function(slot,mine){inject();return new Promise(async done=>{
 const n=document.createElement('div');n.className='zfate '+(mine?'win':'lose');
 const s=slot+1;
 const flavour=mine?'WHEN THE WEAK FIGHT BACK!!':'YOU HAVE BEEN LOCKED AWAY.';
 const explain=mine
  ?`Your three <b>0</b>s won the round. The opponent's <b>slot ${s}</b> is chained and can't be used next round.`
  :`The opponent won the round with three <b>0</b>s. Your <b>slot ${s}</b> is chained and can't be used next round.`;
 n.innerHTML=`<div class="blood"></div><div class="veil"></div><div class="aura"></div><div class="flash"></div><div class="txt"><div class="t">FATE SEALED</div><div class="m">${flavour}</div><div class="e">${explain}</div><div class="tap">TAP TO CONTINUE</div></div>`;
 document.body.appendChild(n);
 const W=innerWidth,H=innerHeight,CELL=4,gw=Math.ceil(W/CELL),gh=Math.ceil(H/CELL),C=window.zfxChains;
 const slash=C.chainCanvas(gw,gh),back=C.mirror(slash);slash.className=back.className='ch';
 n.insertBefore(back,n.firstChild);n.insertBefore(slash,n.firstChild);
 const pts=[...C.dripPoints(slash),...C.dripPoints(back)];
 const fl=n.querySelector('.flash'),txt=n.querySelector('.txt'),blood=n.querySelector('.blood'),veil=n.querySelector('.veil'),aura=n.querySelector('.aura');
 txt.style.opacity=0;
 let closed=false,timer,bleedT;const close=()=>{if(closed)return;closed=true;clearTimeout(timer);clearInterval(bleedT);n.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}).finished.then(()=>{n.remove();done()})};
 n.addEventListener('click',close);timer=setTimeout(close,HOLD);
 requestAnimationFrame(()=>n.classList.add('on'));
 const slam=async(c,fx,fy)=>{if(closed)return;c.style.opacity=1;
  await c.animate([{transform:`translate(${fx}px,${fy}px)`},{transform:'translate(0,0)'}],{duration:240,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'}).finished;
  fl.animate([{opacity:.7},{opacity:0}],{duration:200,easing:'ease-out'});
  c.animate([{transform:'translate(0,0)'},{transform:`translate(${-fx*.02}px,${-fy*.02}px)`,offset:.3},{transform:'translate(0,0)'}],{duration:320,easing:'ease-out'});
  shake([document.querySelector('.board')],9,420)};
 await wait(160);
 await slam(back,-W*1.05,-H*1.05);   // "\" from the top-left corner
 await wait(120);
 await slam(slash,W*1.05,-H*1.05);   // "/" from the top-right corner
 // random blood from the chains for as long as the notice is up
 bleedT=setInterval(()=>{if(closed||!pts.length)return;for(let k=0;k<1;k++){const [x,y]=pts[Math.floor(Math.random()*pts.length)];C.drop(blood,x*CELL,y*CELL,CELL,H)}},320);
 await wait(140);
 // chains locked: darken screen and chains so the text, lit by a red aura, reads clearly
 veil.animate([{opacity:0},{opacity:.6}],{duration:420,easing:'ease-out',fill:'forwards'});
 aura.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out',fill:'forwards'});
 aura.style.animation='zfAura 1.2s .4s ease-in-out infinite alternate';
 txt.style.opacity=1;
 txt.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:0},{transform:'translate(-50%,-50%) scale(1.06)',opacity:1,offset:.6},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:300,easing:'cubic-bezier(.2,.9,.3,1)'});
 [...txt.children].slice(1).forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,delay:220+i*140,fill:'backwards'}));
})};
})();

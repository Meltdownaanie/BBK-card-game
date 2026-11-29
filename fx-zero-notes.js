/* 184 · FATE SEALED (000 combo) notice, shown to both players after the slot is chained.
   zfxNotice(slot, mine) -> Promise   (mine: true for the player who made the combo)
   The screen darkens like the 777 jackpot, two red pixel chains slam in from the screen corners and cross,
   FATE SEALED appears in the chain's red, then a flavour line, a plain explanation and TAP TO CONTINUE.
   Closes by itself after 3.6 s, or on tap. */
(function(){
const HOLD=3600;
const TILE='./icons/chain-h.png';                 // 12x7 red chain tile, drawn at 4x
const css=`
.zfate{position:fixed;inset:0;z-index:160;pointer-events:auto;overflow:hidden;background:#05030c00;transition:background .3s ease}
.zfate.on{background:#05030cdd}
.zfate .ch{position:absolute;left:50%;top:50%;height:28px;background:url('${TILE}') center/48px 28px repeat-x;image-rendering:pixelated;will-change:transform;
 filter:drop-shadow(0 4px 0 #0009)}
.zfate .flash{position:absolute;inset:0;background:#fff3e0;opacity:0;pointer-events:none}
.zfate .txt{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,380px);display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;
 padding:16px 14px 14px;background:#05030cee;box-shadow:0 0 0 3px #05030cee}
.zfate .t{font:400 clamp(30px,10vw,48px)/1 var(--pn,'184 Pixel',monospace);letter-spacing:.04em;-webkit-font-smoothing:none;
 color:#e8262e;background:linear-gradient(180deg,#ff7c70 0 28%,#e8262e 28% 72%,#96101a 72%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
 filter:drop-shadow(3px 0 0 #120810) drop-shadow(-3px 0 0 #120810) drop-shadow(0 3px 0 #120810) drop-shadow(0 -3px 0 #120810) drop-shadow(0 4px 0 #3a0610)}
.zfate .m{font:400 clamp(13px,4vw,16px)/1.35 var(--pn,'184 Pixel',monospace);color:var(--zc);text-shadow:2px 2px 0 #0c0614}
.zfate .e{font:400 12px/1.5 var(--pf,'184 Pixel',monospace);color:#d9d2ea;letter-spacing:.04em;max-width:32ch}
.zfate .e b{color:#ff6a5e;font-weight:400}
.zfate .tap{font:400 10px/1 var(--pf,'184 Pixel',monospace);letter-spacing:.2em;color:#a39cb8;animation:zfBlink 1s steps(1) infinite}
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
 n.innerHTML=`<div class="ch a"></div><div class="ch b"></div><div class="flash"></div><div class="txt"><div class="t">FATE SEALED</div><div class="m">${flavour}</div><div class="e">${explain}</div><div class="tap">TAP TO CONTINUE</div></div>`;
 document.body.appendChild(n);
 const W=innerWidth,H=innerHeight,len=Math.hypot(W,H)*1.1,ang=Math.atan2(H,W)*180/Math.PI;
 const [a,b]=n.querySelectorAll('.ch'),fl=n.querySelector('.flash'),txt=n.querySelector('.txt');
 [a,b].forEach(c=>{c.style.width=len+'px';c.style.marginLeft=-len/2+'px';c.style.marginTop='-14px';c.style.opacity=0});
 txt.style.opacity=0;
 let closed=false,timer;const close=()=>{if(closed)return;closed=true;clearTimeout(timer);n.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).finished.then(()=>{n.remove();done()})};
 n.addEventListener('click',close);timer=setTimeout(close,HOLD);
 requestAnimationFrame(()=>n.classList.add('on'));
 const slam=async(c,rot,from)=>{if(closed)return;c.style.opacity=1;
  await c.animate([{transform:`rotate(${rot}deg) translateX(${from}px)`},{transform:`rotate(${rot}deg) translateX(0)`}],{duration:230,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'}).finished;
  fl.animate([{opacity:.7},{opacity:0}],{duration:200,easing:'ease-out'});
  c.animate([{transform:`rotate(${rot}deg) scaleY(1.5)`},{transform:`rotate(${rot}deg) scaleY(.85)`,offset:.45},{transform:`rotate(${rot}deg) scaleY(1)`}],{duration:380,easing:'ease-out',fill:'forwards'});
  shake([document.querySelector('.board')],9,420)};
 await wait(160);
 await slam(a,ang,-len);            // top-left corner -> bottom-right
 await wait(120);
 await slam(b,-ang,len);            // top-right corner -> bottom-left
 await wait(140);
 txt.style.opacity=1;
 txt.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:0},{transform:'translate(-50%,-50%) scale(1.06)',opacity:1,offset:.6},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:300,easing:'cubic-bezier(.2,.9,.3,1)'});
 [...txt.children].slice(1).forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,delay:220+i*140,fill:'backwards'}));
})};
})();

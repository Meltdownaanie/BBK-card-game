/* 184 · FATE SEALED (000 combo) notice windows, 4 styles to choose from.
   zfxNotice(style, slot, mine) -> Promise   style: 'bars' | 'seal' | 'lock' | 'card'
   mine: true for the player who made the combo. Both sides see the combo name FATE SEALED.
   All art is pixel art (pixel maps drawn to canvas, hard edges, no blur). */
(function(){
const NAME='FATE SEALED';
const lines=(slot,mine)=>mine
 ?{main:'WHEN THE WEAK FIGHT BACK!!',sub:`OPPONENT SLOT ${slot+1} IS LOCKED NEXT ROUND`}
 :{main:'YOU HAVE BEEN LOCKED AWAY.',sub:`YOUR SLOT ${slot+1} IS LOCKED NEXT ROUND`};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// pixel map -> canvas (each char is a colour key; '.' is transparent)
function pix(rows,pal,scale){const h=rows.length,w=rows[0].length,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch!=='.'&&pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1)}}));
 Object.assign(c.style,{width:w*scale+'px',height:h*scale+'px',imageRendering:'pixelated',display:'block'});return c}
const IRON={O:'#0c0a12',H:'#d4d7e2',M:'#8d91a3',S:'#555a6c',K:'#ff3b3b',k:'#7a0b14'};
const SHACKLE=["....OOOOOO....","...OHHHHHHO...","..OHMOOOOMHO..","..OHO....OHO..","..OHO....OHO..","..OHO....OHO..","..OMO....OMO..","..OMO....OMO.."];
const BODY=["OOOOOOOOOOOOOO","OHHHHHHHHHHHHO","OHMMMMMMMMMMHO","OMMMMMOOMMMMMO","OMMMMOKKOMMMMO","OMMMMOKKOMMMMO","OMMMMMOkOMMMMO","OMMMMMOkOMMMMO","OSMMMMMOMMMMSO","OSSSSSSSSSSSSO","OOOOOOOOOOOOOO"];
function padlock(scale){const w=document.createElement('div');w.className='zn-padlock';const sh=pix(SHACKLE,IRON,scale),bd=pix(BODY,IRON,scale);sh.className='sh';w.append(sh,bd);return w}
function seal(scale){const n=18,rows=[];for(let y=0;y<n;y++){let r='';for(let x=0;x<n;x++){const d=Math.hypot(x-8.5,y-8.5);const wob=(Math.sin(x*1.7+y)*.6);
  if(d>8.6+wob)r+='.';else if(d>7.6+wob)r+='O';else if(d>6.6)r+= (x+y<17?'H':'S');else{const a=Math.abs(x-y)<=1,b=Math.abs(x+y-17)<=1;r+=(a||b)&&d<5.4?'L':(d<5.8&&d>4.6?'S':'M')}}rows.push(r)}
 return pix(rows,{O:'#2a0408',H:'#e2475a',M:'#b51d31',S:'#7e0f1f',L:'#f3d9a8'},scale)}
const css=`
.zn{position:fixed;inset:0;z-index:160;display:flex;align-items:center;justify-content:center;pointer-events:auto;font-family:var(--pf,'184 Pixel',monospace);-webkit-font-smoothing:none}
.zn .k{font:400 11px/1 var(--pf,'184 Pixel',monospace);letter-spacing:.3em;color:#b9b2cc}
.zn .t{font:400 clamp(24px,7.6vw,36px)/1.1 var(--pn,'184 Pixel',monospace);letter-spacing:.04em;text-shadow:3px 3px 0 #0c0614}
.zn .m{font:400 clamp(13px,4vw,17px)/1.35 var(--pn,'184 Pixel',monospace);text-shadow:2px 2px 0 #0c0614}
.zn .s{font:400 11px/1.4 var(--pf,'184 Pixel',monospace);letter-spacing:.08em}
.zn .tap{font:400 9px/1 var(--pf,'184 Pixel',monospace);letter-spacing:.2em;opacity:.7;animation:znBlink 1s steps(1) infinite}
@keyframes znBlink{50%{opacity:0}}
.zn-padlock{position:relative;display:flex;flex-direction:column;align-items:center}.zn-padlock .sh{margin-bottom:-3px}
/* A · BARS: a dark band, iron bars slam down over the verdict, padlock on the crossbar */
.zn.zbars{background:#05030acc}
.zn.zbars .band{position:relative;width:100%;padding:30px 18px 84px;background:repeating-linear-gradient(0deg,#120e1a 0 3px,#17121f 3px 6px);border-top:3px solid #0c0614;border-bottom:3px solid #0c0614;box-shadow:0 -3px 0 #3a3448,0 3px 0 #3a3448;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;overflow:hidden}
.zn.zbars .t{color:#f1ecff}.zn.zbars .m{color:var(--zc)}.zn.zbars .s{color:#a39cb8}.zn.zbars .tap{color:#a39cb8}
.zn.zbars .bars{position:absolute;inset:0;display:flex;justify-content:space-evenly;pointer-events:none}
.zn.zbars .bar{width:8px;height:100%;background:linear-gradient(90deg,#0c0a12 0 2px,#d4d7e2 2px 4px,#8d91a3 4px 6px,#0c0a12 6px)}
.zn.zbars .cross{position:absolute;left:0;right:0;bottom:44px;height:12px;background:linear-gradient(0deg,#0c0a12 0 2px,#555a6c 2px 5px,#8d91a3 5px 8px,#d4d7e2 8px 10px,#0c0a12 10px)}
.zn.zbars .zn-padlock{position:absolute;left:50%;bottom:6px;transform:translateX(-50%)}
.zn.zbars .txt{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;z-index:0}
/* B · SEAL: a parchment verdict unrolls, the red seal of fate is stamped on it */
.zn.zseal{background:#05030aa6}
.zn.zseal .scroll{position:relative;width:min(88vw,360px);padding:24px 22px 26px;background:#ead6ac;border:3px solid #2b1a0e;box-shadow:inset 0 3px 0 #f8ebcd,inset 0 -3px 0 #c9ab78,0 6px 0 #0c0614;
 display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center;color:#3a2412;background-image:repeating-linear-gradient(0deg,transparent 0 5px,#d9c08f55 5px 6px)}
.zn.zseal .scroll:before,.zn.zseal .scroll:after{content:'';position:absolute;left:-12px;right:-12px;height:14px;background:linear-gradient(0deg,#2b1a0e 0 3px,#6b4423 3px 6px,#9a6a3a 6px 10px,#c79563 10px 11px,#2b1a0e 11px);border-radius:3px}
.zn.zseal .scroll:before{top:-12px}.zn.zseal .scroll:after{bottom:-12px}
.zn.zseal .k{color:#7a5a36}.zn.zseal .t{color:#2b1a0e;text-shadow:2px 2px 0 #c9ab78}.zn.zseal .m{color:#5a1010;text-shadow:none}.zn.zseal .s{color:#5c4024}.zn.zseal .tap{color:#7a5a36}
.zn.zseal .rule{width:70%;height:3px;background:#2b1a0e;box-shadow:0 3px 0 #c9ab78}
.zn.zseal .stamp{position:absolute;right:-14px;bottom:-22px;transform:rotate(-12deg)}
/* C · LOCK: no box; a big padlock snaps shut, the sentence types itself out */
.zn.zlock{background:#000000d9;flex-direction:column;gap:14px;text-align:center;padding:20px}
.zn.zlock .t{color:#ffffff}.zn.zlock .m{color:var(--zc)}.zn.zlock .s{color:#8f8aa3}.zn.zlock .tap{color:#8f8aa3}
.zn.zlock .line{width:min(70vw,260px);height:3px;background:#2e2a3a}
/* D · CARD: a card of destiny is dealt face down and flips to THE CHAINED */
.zn.ztarot{background:#07040fcc;flex-direction:column;gap:12px;text-align:center;padding:20px}
.zn.ztarot .tc{position:relative;width:118px;height:168px;perspective:600px}
.zn.ztarot .f,.zn.ztarot .bk{position:absolute;inset:0;border-radius:8px;border:3px solid #0c0614;backface-visibility:hidden;box-shadow:0 6px 0 #0c0614}
.zn.ztarot .bk{background:repeating-linear-gradient(45deg,#3a2a6a 0 6px,#2c1f52 6px 12px);box-shadow:inset 0 0 0 3px #ffcf33,inset 0 0 0 6px #0c0614,0 6px 0 #0c0614}
.zn.ztarot .f{transform:rotateY(180deg);background:#efe6ff;box-shadow:inset 0 0 0 3px #ffcf33,inset 0 0 0 6px #0c0614,0 6px 0 #0c0614;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
.zn.ztarot .f .art{width:58px;height:87px;border:3px solid #0c0614;border-radius:4px;image-rendering:pixelated}
.zn.ztarot .f em{font:400 8px/1 var(--pn,'184 Pixel',monospace);font-style:normal;color:#2c1f52;letter-spacing:.06em}
.zn.ztarot .flip{position:absolute;inset:0;transform-style:preserve-3d}
.zn.ztarot .t{color:#ffcf33}.zn.ztarot .m{color:var(--zc)}.zn.ztarot .s{color:#b9a9e6}.zn.ztarot .tap{color:#b9a9e6}
.zn.win{--zc:#ffcf33}.zn.lose{--zc:#ff6a5e}
.zn.ztarot.win{--zc:#ffffff}
`;
function inject(){if(document.getElementById('znStyle'))return;const s=document.createElement('style');s.id='znStyle';s.textContent=css;document.head.appendChild(s)}
function shake(px){const t=[document.querySelector('.board'),document.querySelector('.zn')].filter(Boolean);const k=[];for(let i=0;i<=8;i++){const f=Math.round((1-i/8)*px);k.push({transform:`translate(${i%2?f:-f}px,${i%3?0:f/2}px)`})}t.forEach(e=>e.animate(k,{duration:320}))}
function shell(style,mine){inject();const n=document.createElement('div');n.className='zn '+style+' '+(mine?'win':'lose');document.body.appendChild(n);return n}
function finish(n,hold){return new Promise(done=>{let closed=false;const close=()=>{if(closed)return;closed=true;clearTimeout(t);n.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}).finished.then(()=>{n.remove();done()})};
 const t=setTimeout(close,hold);n.addEventListener('click',close)})}
const typeOut=async(el,text,ms)=>{el.textContent='';for(const ch of text){el.textContent+=ch;await wait(ms)}};

const STYLES={
 async bars(slot,mine){const L=lines(slot,mine),n=shell('zbars',mine);
  n.innerHTML=`<div class="band"><div class="txt"><div class="k">THE LOCK FALLS</div><div class="t">${NAME}</div><div class="m">${L.main}</div><div class="s">${L.sub}</div><div class="tap">TAP TO CONTINUE</div></div><div class="bars"></div><div class="cross"></div></div>`;
  const band=n.querySelector('.band'),bars=n.querySelector('.bars'),cross=n.querySelector('.cross');
  for(let i=0;i<8;i++){const b=document.createElement('div');b.className='bar';bars.appendChild(b)}
  band.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:220,easing:'cubic-bezier(.2,.9,.3,1)'});
  cross.style.opacity=0;
  await bars.animate([{transform:'translateY(-105%)'},{transform:'translateY(0)',offset:.82},{transform:'translateY(-4%)',offset:.91},{transform:'translateY(0)'}],{duration:520,delay:260,easing:'cubic-bezier(.55,0,1,.45)',fill:'backwards'}).finished;
  shake(6);cross.style.opacity=1;cross.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:200,easing:'ease-out'});
  await wait(220);const lk=padlock(4);band.appendChild(lk);const sh=lk.querySelector('.sh');
  lk.animate([{transform:'translate(-50%,-40px)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],{duration:260,easing:'cubic-bezier(.3,1.5,.5,1)'});
  await sh.animate([{transform:'translateY(-14px)'},{transform:'translateY(-14px)',offset:.6},{transform:'translateY(0)'}],{duration:520,easing:'ease-in'}).finished;
  shake(4);return finish(n,3000)},
 async seal(slot,mine){const L=lines(slot,mine),n=shell('zseal',mine);
  n.innerHTML=`<div class="scroll"><div class="k">BY DECREE OF FATE</div><div class="t">${NAME}</div><div class="rule"></div><div class="m">${L.main}</div><div class="s">${L.sub}</div><div class="tap">TAP TO CONTINUE</div></div>`;
  const sc=n.querySelector('.scroll');
  await sc.animate([{clipPath:'inset(0 50% 0 50%)'},{clipPath:'inset(0 0 0 0)'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'}).finished;
  await wait(380);const st=document.createElement('div');st.className='stamp';st.appendChild(seal(4));sc.appendChild(st);
  await st.animate([{transform:'rotate(-12deg) scale(2.6)',opacity:0},{transform:'rotate(-12deg) scale(.92)',opacity:1,offset:.75},{transform:'rotate(-12deg) scale(1)',opacity:1}],{duration:300,easing:'ease-in'}).finished;
  shake(6);return finish(n,3200)},
 async lock(slot,mine){const L=lines(slot,mine),n=shell('zlock',mine);
  const lk=padlock(7);n.appendChild(lk);const sh=lk.querySelector('.sh');
  n.insertAdjacentHTML('beforeend',`<div class="t"></div><div class="line"></div><div class="m"></div><div class="s"></div><div class="tap">TAP TO CONTINUE</div>`);
  const [t,line,m,s,tap]=[...n.children].slice(1);[line,tap].forEach(e=>e.style.opacity=0);
  lk.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:240,easing:'ease-out'});
  await sh.animate([{transform:'translateY(-26px)'},{transform:'translateY(-26px)',offset:.55},{transform:'translateY(2px)',offset:.9},{transform:'translateY(0)'}],{duration:640,easing:'ease-in'}).finished;
  shake(8);lk.animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],{duration:260});
  await typeOut(t,NAME,55);line.style.opacity=1;line.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:240});
  await typeOut(m,L.main,26);s.textContent=L.sub;s.animate([{opacity:0},{opacity:1}],{duration:300});tap.style.opacity='';
  return finish(n,2600)},
 async card(slot,mine){const L=lines(slot,mine),n=shell('ztarot',mine);
  n.innerHTML=`<div class="tc"><div class="flip"><div class="bk"></div><div class="f"><div class="art"></div><em>THE CHAINED</em></div></div></div><div class="t">${NAME}</div><div class="m">${L.main}</div><div class="s">${L.sub}</div><div class="tap">TAP TO CONTINUE</div>`;
  const art=n.querySelector('.art');
  art.style.background="url('./icons/chain-drips.png') center/100% 100% no-repeat,url('./icons/chain-slash.png') center/100% 100% no-repeat,url('./icons/chain-back.png') center/100% 100% no-repeat,url('./icons/lock-bg.png') center/100% 100% no-repeat";
  const txt=[...n.children].slice(1);txt.forEach(e=>e.style.opacity=0);
  const flip=n.querySelector('.flip');
  await n.querySelector('.tc').animate([{transform:'translateY(-60vh) rotate(-20deg)'},{transform:'translateY(0) rotate(0)'}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1)'}).finished;
  await wait(200);
  await flip.animate([{transform:'rotateY(0)'},{transform:'rotateY(180deg)'}],{duration:520,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished;
  shake(5);for(const [i,e] of txt.entries()){e.style.opacity='';e.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:240,delay:i*120,fill:'backwards'})}
  return finish(n,3200)}
};
window.zfxNotice=(style,slot,mine)=>(STYLES[style]||STYLES.bars)(slot,mine);
})();

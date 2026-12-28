//@@HELPERS
/* the opponent's slot that stays empty this round (too few cards, or a banned suit) is NOT revealed while planning:
   it looks face-down like the others, and only the reveal shows it is empty (a direct hit) */
const stdRenderSlots0=renderSlots;
renderSlots=function(){stdRenderSlots0();if(S.phase!=='plan')return;for(let i=0;i<3;i++){const sl=$('slot1'+i);if(!sl||S.slots[1][i]||isBlocked(1,i))continue;
 sl.innerHTML='<div class="card back" aria-label="Face-down AI card"></div>'}};
/* ===================== STANDARD MODE (TEST BUILD) ===================== */
const C=window.Std184;
const STD={hist:[],tap:{i:-1,t:0},h9show:[false,false],h9was:[false,false],anim:0,fxNew:new Set(),g:null,mine:0,theirs:0,theirName:'',level:'expert',aiRow:null,ctx:null,rows:null,lastLog:[]};
const OBJ=[{},{}];
function objOf(p,c){return OBJ[p][c]||(OBJ[p][c]={id:`${p}-${ORDER[C.S(c)]}-${C.N(c)}`,suit:ORDER[C.S(c)],n:C.N(c),origin:'hand'})}
const intOf=o=>ORDER.indexOf(o.suit)*10+o.n;
const ownerOf=o=>String(o.id).charAt(0)==='1'?1:0;
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function stdActive(p,c){return !!STD.g&&(STD.g.active[p]&C.bit(c))!==0}
function stdCls(o){if(!STD.g||!/^[01]-/.test(String(o.id)))return '';const c=intOf(o),p=ownerOf(o);if(c===9&&STD.g.h9[p]&&!STD.h9show[p])return '';return stdActive(p,c)?'fx fx-t'+(C.tier(c)+1):''}
function stdStar(o){return stdCls(o)?'<i class="fx-stars" aria-hidden="true">'+'<b>★</b>'.repeat(C.tier(intOf(o))+1)+'</i>':''}
function stdTitle(o){return ''}
/* Effect tooltip: finger down on an effect card (or mouse hover) shows what the card does. A quick tap still plays the card; a long hold only reads it. */
const stdTip={timer:0,el:null,card:null,t0:0,x:0,y:0,moved:false,block:false};
/* effect groups (icon + label) shown with every card effect */
const STD_GRP={0:['heal'],1:['draw'],2:['passive'],3:['block'],4:['heal'],5:['draw'],6:['lock'],7:['draw'],8:['lock'],9:['passive'],
 10:['discard'],11:['draw','discard'],12:['draw'],13:['draw'],14:['draw'],15:['block'],16:['draw'],17:['damage'],18:['draw'],19:['draw'],
 20:['draw'],21:['discard'],22:['discard'],23:['damage'],24:['discard'],25:['damage'],26:['discard'],27:['discard'],28:['discard','damage'],29:['discard']};
function stdGrpHTML(c){return (STD_GRP[c]||[]).map(g=>'<img class="fx-ico" src="./icons/fx-'+g+'.png" alt="'+g+'" title="'+g.toUpperCase()+'" draggable="false">').join('')}
/* effect text highlights: a named card / suit takes its suit colour, bonuses & multipliers gold, other numbers bright */
/* keyword verbs (see C.KEYWORDS) are tinted and carry their definition as a tooltip */
const STD_KW=(()=>{const m={};for(const [k,v] of C.KEYWORDS)for(const w of k.split(' / '))m[w.toLowerCase()]=v;return m})();
function stdFxText(t){return esc(t).replace(/\b(Hammer|Paper|Scissors)( \d\b)?|×\s?\d+|\+\s?\d+|\b(Win|Lose):|\b(discard counter|draw|search|call|recover|discard|heal|ban|block)\b|\b\d+\b/gi,(m,suit,num,wl,kw)=>{
  if(suit&&/^[A-Z]/.test(suit))return '<span class="fxt s-'+suit.toLowerCase()+'">'+m+'</span>';
  if(suit)return m;
  if(wl)return '<span class="fxt '+(/^w/i.test(wl)?'win':'lose')+'">'+m+'</span>';
  if(kw)return '<span class="fxt kw" title="'+esc(STD_KW[kw.toLowerCase()]||'')+'">'+m+'</span>';
  if(/^[×+]/.test(m))return '<span class="fxt bonus">'+m+'</span>';
  return '<span class="fxt num">'+m+'</span>'})}
function stdInfoHTML(c,on,used){const f=C.FX[c],t=C.tier(c)+1;
 if(!on||!f)return '<b>'+esc(C.VI(c))+'<span class="plain">PLAIN</span></b>'+(used?'<p>Effect already used this game.</p>':'');
 return '<b>'+esc(C.VI(c))+'<span>'+'★'.repeat(t)+' TIER '+t+'</span></b><i>'+esc(f[0])+'</i><p>'+stdGrpHTML(c)+stdFxText(f[1])+'</p>'}
function stdTipHide(){if(stdTip.el)stdTip.el.hidden=true;stdTip.card=null}
function stdTipFind(x,y){const t=document.elementFromPoint(x,y);if(!t||!t.closest)return null;const tag=t.closest('.fx-trig');if(tag){const c=tag.parentElement&&tag.parentElement.querySelector('.card');if(c)return c}const c=t.closest('.card');return c&&/^[01]-[a-z]+-\d$/.test(c.dataset.id||'')?c:null}
function stdTipShow(card,dock){
 const m=/^([01])-([a-z]+)-(\d)$/.exec(card.dataset.id||'');if(!m)return;const c=ORDER.indexOf(m[2])*10+ +m[3];
 let el=stdTip.el;if(!el){el=stdTip.el=document.createElement('div');el.id='stdTip';el.setAttribute('role','tooltip');document.body.appendChild(el)}
 const on=card.classList.contains('fx'),t=C.tier(c)+1,used=c===9&&STD.g&&STD.g.h9[+m[1]];if(!on&&!used){stdTipHide();return}  // plain cards: no popup
 el.className='std-tip '+(on?'t'+t:'tp');el.innerHTML=stdInfoHTML(c,on,used);el.hidden=false;
 if(dock){el.classList.add('dock');const w=el.offsetWidth,h=el.offsetHeight,f=(document.querySelector('.app')||document.body).getBoundingClientRect();
  let top=Infinity;$('hand').querySelectorAll('.card').forEach(x=>{const r=x.getBoundingClientRect();if(r.width)top=Math.min(top,r.top)});if(!isFinite(top))top=$('hand').getBoundingClientRect().top;
  const cx=f.width?f.left+f.width/2:innerWidth/2;el.style.left=Math.max(6,Math.min(innerWidth-w-6,cx-w/2))+'px';el.style.top=Math.max(6,top-h-30)+'px';stdTip.card=card;return}
 const r=card.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;let top=r.top-h-12;if(top<6)top=Math.min(innerHeight-h-6,r.bottom+12);
 el.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';el.style.top=Math.max(6,top)+'px';stdTip.card=card}
function stdTipInit(){
 // Touch: tap and drag work exactly like Classic. The effect panel only opens after the finger rests on a card for a moment without moving.
 const HOLD=280;
 document.addEventListener('pointerdown',e=>{stdTip.prev=stdTip.card;if(e.pointerType==='mouse')return;clearTimeout(stdTip.timer);stdTip.block=false;stdTipHide();const card=stdTipFind(e.clientX,e.clientY);if(!card)return;
  stdTip.t0=performance.now();stdTip.x=e.clientX;stdTip.y=e.clientY;stdTip.moved=false;stdTip.scrub=null;
  // a card in the hand: its panel opens at once above the hand; sliding the finger sideways reads card after card (like a mouse hover)
  if(S.phase==='plan'&&card.closest('#hand')){stdTip.scrub={id:e.pointerId,on:false};stdTipShow(card,true);stdTip.timer=setTimeout(()=>{if(!stdTip.moved)stdTip.held=true},HOLD);return}
  stdTip.timer=setTimeout(()=>{if(!stdTip.moved&&document.contains(card))stdTipShow(card)},HOLD)},true);
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){if(e.buttons){stdTipHide();return}const card=stdTipFind(e.clientX,e.clientY);if(card!==stdTip.card){if(card)stdTipShow(card);else stdTipHide()}return}
  const sc=stdTip.scrub;
  if(sc&&sc.id===e.pointerId){
   if(sc.on){e.stopPropagation();if(e.cancelable)e.preventDefault();const card=stdTipFind(e.clientX,e.clientY);if(card&&card!==stdTip.card&&card.closest('#hand'))stdTipShow(card,true);return}
   const dx=e.clientX-stdTip.x,dy=e.clientY-stdTip.y;if(Math.hypot(dx,dy)<=9)return;
   const h=$('hand'),scrolls=h.dataset.many&&h.scrollWidth>h.clientWidth+2;
   if(!scrolls&&Math.abs(dx)>Math.abs(dy)*1.2){sc.on=true;stdTip.moved=true;clearTimeout(stdTip.timer);e.stopPropagation();if(e.cancelable)e.preventDefault();if(typeof touchDrag!=='undefined')touchDrag=null;return}
   stdTip.scrub=null}
  if(!stdTip.moved&&Math.hypot(e.clientX-stdTip.x,e.clientY-stdTip.y)>9){stdTip.moved=true;clearTimeout(stdTip.timer);stdTipHide()}},{capture:true,passive:false});
 const up=e=>{if(e.pointerType==='mouse')return;clearTimeout(stdTip.timer);const sc=stdTip.scrub;stdTip.scrub=null;
  if(sc&&sc.id===e.pointerId){const held=stdTip.held;stdTip.held=false;
   if(sc.on||held){e.stopPropagation();stdTip.block=true;suppressClick=true;setTimeout(()=>{stdTip.block=false;suppressClick=false},350);return}   // read only: keep the panel, do not play the card
   stdTipHide();return}   // a quick tap plays the card as before
  stdTip.held=false;if(stdTip.card&&!stdTip.moved){stdTip.block=true;setTimeout(()=>{stdTip.block=false},350);return}stdTipHide()};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',e=>{if(e.pointerType!=='mouse'){clearTimeout(stdTip.timer);stdTipHide()}},true);
 document.addEventListener('click',e=>{
  if(stdTip.block){stdTip.block=false;e.stopPropagation();e.preventDefault();return}
  if(S.phase==='discard'&&S.canPick&&e.isTrusted!==undefined){const sl=e.target.closest&&e.target.closest('.slot.mine');if(sl&&sl.querySelector('.card')){const i=+sl.id.slice(-1),now=performance.now();
   if(STD.tap.i===i&&now-STD.tap.t<450){STD.tap={i:-1,t:0};return}
   STD.tap={i,t:now};e.stopPropagation();e.preventDefault();document.querySelectorAll('.slot.mine .card.tap1').forEach(c=>c.classList.remove('tap1'));const c=sl.querySelector('.card');c.classList.add('tap1');setTimeout(()=>c.classList.remove('tap1'),460);msg('Double-tap a card to discard it · hold to read its effect')}}},true);
 $('stdUnpeek').addEventListener('click',()=>$('stdModal').classList.remove('peek'));
 document.addEventListener('click',e=>{const pc=e.target.closest&&e.target.closest('#pileOverlay .card');if(!pc)return;const card=stdTipFind(e.clientX,e.clientY)||pc;if(e.pointerType==='mouse'){stdTipShow(card);return}if(stdTip.card===card||stdTip.prev===card){stdTip.prev=null;stdTipHide();return}stdTipShow(card)});
 addEventListener('scroll',e=>{if(stdTip.card&&e.target&&e.target.contains&&e.target.contains(stdTip.card))stdTipHide()},true);addEventListener('blur',stdTipHide)}
function stdBanned(p,o){return !!STD.g&&!C.allowed(STD.g,p,intOf(o))}
function stdBanText(){const g=STD.g;if(!g||!g.ban[0])return '';const l=[0,1,2].filter(s=>g.ban[0]&(1<<s)).map(s=>C.SUIT_VI[s]);return l.join(', ')+' is banned for you this round'}
function stdSyncCards(){const g=STD.g;for(let p=0;p<2;p++){S.hand[p]=g.hand[p].map(c=>objOf(p,c));S.deck[p]=g.deck[p].map(c=>objOf(p,c));S.discard[p]=g.disc[p].map(c=>objOf(p,c))}}
function stdSync(){const g=STD.g;S.hp=[g.hp[0],g.hp[1]];stdSyncCards();S.blocked=[g.blocked[0]<0?null:g.blocked[0],g.blocked[1]<0?null:g.blocked[1]];S.endgameBlocked=[];S.nextBlocked=[null,null]}
function stdHud(){const g=STD.g;if(!g)return;
 for(let p=0;p<2;p++){const id=document.querySelector(p===0?'.player-hud .who-id':'.enemy-hud .who-id');if(!id)continue;let line=id.querySelector('.std-nameline');
  if(!line){line=document.createElement('div');line.className='std-nameline';const name=id.querySelector('span');name.textContent=p===0?'YOU':'AI';id.insertBefore(line,name);line.appendChild(name);const t=document.createElement('span');t.className='std-tags';line.appendChild(t)}
  const t=line.querySelector('.std-tags'),tags=[];if(g.dbl[p])tags.push('<b class="t2x">+10</b>');else if(g.dblNext[p])tags.push('<b class="t2x soon">+10</b>');if(g.cnt[p]>0)tags.push('<b class="tdc">D'+g.cnt[p]+'</b>');
  const html=tags.join('');if(t.innerHTML!==html)t.innerHTML=html}}
function stdFan(){const h=$('hand'),it=[...h.children],n=it.length,many=h.dataset.many==='1';it.forEach((el,i)=>{const k=i-(n-1)/2,a=Math.abs(k);el.style.setProperty('--r',(many?0:k*6)+'deg');el.style.setProperty('--y',(many?0:Math.round(3.5*a*a))+'px')})}
function stdAfterHand(){stdFan();stdLogPos();if(!STD.g)return;$('hand').querySelectorAll('button.card').forEach(b=>{const o=S.hand[0].find(x=>x.id===b.dataset.id);b.classList.toggle('std-banned',!!o&&stdBanned(0,o))})}
/* ---- the player did not get to choose (lost the round, or a draw): show which played card is discarded before it flies to the pile ---- */
async function stdLossDiscard(ctx,tok){STD.lossPick=null;const g=STD.g,row=STD.rows[0],played=row.filter(c=>c>=0);if(!played.length)return;
 const P0=C.parse('P0'),S1=C.parse('S1');
 let pick=ctx.winner===1&&played.includes(P0)&&ctx.on[0]&&(g.active[0]&C.bit(P0))?P0:played[Math.floor(Math.random()*played.length)];
 STD.lossPick=pick;const i=row.indexOf(pick),el=$('slot0'+i)&&$('slot0'+i).querySelector('.card');if(!el)return;
 const saved=pick===S1&&ctx.on[0]&&(g.active[0]&C.bit(S1));
 document.querySelectorAll('.slot.mine .card').forEach(c=>{if(c!==el)c.classList.add('std-keep')});
 el.classList.add('std-lossdisc');el.dataset.shown='1';const tag=stdTag(saved?'BACK TO HAND':'DISCARD',el,saved?'gain low':'loss low');
 msg(saved?'Scissors 1 was chosen for discard: it returns to your hand.':(ctx.winner===1?'Round lost':'Draw')+': your '+cardName(objOf(0,pick))+' is discarded.');
 await sleep(reducedMotion()?250:480);tag.remove();if(tok!==S.token)return;
 document.querySelectorAll('.slot.mine .card.std-keep').forEach(c=>c.classList.remove('std-keep'));el.classList.remove('std-lossdisc');
 if(!saved)S.pickIdx[0]=i}
/* ---- effect animations: cards drawn / returned / discarded by card effects ---- */
const STD_BACK='<div class="mu-back"></div>';
function stdAnchor(p,what){const hud=p===0?'.player-hud':'.enemy-hud';
 if(what==='deck')return document.querySelector(hud+' .deck-stack');
 if(what==='pile')return document.querySelector(p===0?'#openDiscard .pile':'.enemy-hud .discard-counter .pile')||document.querySelector(hud+' .discard-counter');
 return p===0?$('hand'):($('oppHandCount')||document.querySelector('.enemy-hud'))}
function stdBump(el){if(!el)return;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');setTimeout(()=>el.classList.remove('bump'),400)}
function stdTag(text,at,cls){const r=at.getBoundingClientRect(),t=document.createElement('div');t.className='mu-tag std-flytag '+(cls||'');t.textContent=text;t.style.left=Math.max(52,Math.min(innerWidth-52,r.left+r.width/2))+'px';t.style.top=(/low/.test(cls||'')?r.bottom+6:Math.max(18,r.top-4))+'px';document.body.appendChild(t);return t}
async function stdFly(html,from,to,cls){
 if(reducedMotion()||!from||!to)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(!a.width||!b.width)return;
 const w=54,h=75,el=document.createElement('div');el.className='std-fly '+(cls||'');el.style.cssText=`position:fixed;left:${a.left+a.width/2-w/2}px;top:${a.top+a.height/2-h/2}px;width:${w}px;height:${h}px;z-index:1000;pointer-events:none`;
 el.innerHTML=html;const inner=el.firstElementChild;if(inner){inner.style.cssText+=';width:100%!important;height:100%!important;min-width:0;position:static'}document.body.appendChild(el);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2),lift=dy>0?-16:16;
 try{await el.animate([{transform:'translate(0,0) scale(.35)',opacity:.2,offset:0},{transform:`translate(${dx*.12}px,${dy*.12+lift}px) scale(1.15) rotate(-5deg)`,opacity:1,offset:.28},{transform:`translate(${dx*.2}px,${dy*.2+lift}px) scale(1.15) rotate(5deg)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.3) rotate(${dx<0?-160:160}deg)`,opacity:.35,offset:1}],{duration:560,easing:'ease-in-out',fill:'forwards'}).finished}catch(e){}
 el.remove();stdBump(to)}
/* a card arrives in the player's hand from the deck or the discard pile */
async function stdToHand(o,src){
 if(reducedMotion())return;const target=[...$('hand').querySelectorAll('button.card')].find(el=>el.dataset.id===o.id);if(!target||!src)return;
 const end=target.getBoundingClientRect(),start=src.getBoundingClientRect();if(!end.width||!start.width)return;
 const {copy}=flightCopy(target);target.style.visibility='hidden';const x0=start.left+start.width/2-end.width/2,y0=start.top+start.height/2-end.height/2;
 copy.style.left=x0+'px';copy.style.top=y0+'px';copy.classList.add('std-gain');const dx=end.left-x0,dy=end.top-y0;
 try{await copy.animate([{transform:'translate(0,0) rotate(-14deg) scale(.4)',opacity:.15},{transform:`translate(${dx*.5}px,${dy*.5-22}px) rotate(8deg) scale(1.15)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) rotate(0) scale(1)`,opacity:1}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'}).finished}catch(e){}
 copy.remove();target.style.visibility=''}
function stdShift(p,c,from,to){const o=objOf(p,c);S[from][p]=S[from][p].filter(x=>x!==o);if(!S[to][p].includes(o))S[to][p].push(o);return o}
async function stdMove(m,gen,tok){
 const live=()=>gen===STD.anim&&tok===S.token,p=m.p,o=objOf(p,m.c);
 if(m.k==='draw'||m.k==='back'){const from=m.k==='draw'?'deck':'discard',src=stdAnchor(p,m.k==='draw'?'deck':'pile');
  if(p===0){STD.fxNew.add(m.c);o.origin='new';stdShift(0,m.c,from,'hand');renderHud();renderHand();const tag=stdTag(m.k==='draw'?'DRAW':'FROM DISCARD',$('hand'),'gain');await stdToHand(o,src);tag.remove()}
  else{const tag=stdTag(m.k==='draw'?'DRAW':'FROM DISCARD',stdAnchor(1,'deck'),'gain low');await stdFly(STD_BACK,src,stdAnchor(1,'hand'),'gain');tag.remove();if(!live())return;stdShift(1,m.c,from,'hand');renderHud()}
  return}
 if(m.k==='drop'){await animateHandLimit(p,p===0?o:null,tok,'DISCARD');if(!live())return;stdShift(p,m.c,'hand','discard');renderHud();if(p===0)renderHand();return}
 if(m.k==='mill'){const tag=stdTag('DISCARD',stdAnchor(p,'deck'),'loss'+(p===1?' low':''));await stdFly(p===0?cardHTML(o):STD_BACK,stdAnchor(p,'deck'),stdAnchor(p,'pile'),'loss');tag.remove();if(!live())return;stdShift(p,m.c,'deck','discard');renderHud()}}
async function stdPlayMoves(mv,gen,tok){for(const m of mv){if(gen!==STD.anim||tok!==S.token)return;await stdMove(m,gen,tok);await sleep(90)}}
/* effect log panel: lines appear one by one over the board; tap to skip */
function stdPanel(title,lines,opt={}){return new Promise(res=>{
  if(!lines.length){res();return}
  document.querySelectorAll('.std-fxlog').forEach(e=>{if(e._finish)e._finish();else e.remove()});
  const board=document.querySelector('.board').getBoundingClientRect();
  const el=document.createElement('div');el.className='std-fxlog';el.style.top=Math.max(8,board.top+8)+'px';
  el.innerHTML='<div class="std-fxlog-h">'+esc(title)+'</div><div class="std-fxlog-b"></div>'+(opt.block?'<div class="std-fxlog-f">tap to continue</div>':'');
  document.body.appendChild(el);const body=el.querySelector('.std-fxlog-b');
  let i=0,done=false,timer=null,skipped=false;const step=reducedMotion()?60:(opt.step||650),hold=opt.hold||1300;
  const finish=()=>{if(done)return;done=true;clearTimeout(timer);el.remove();res()};
  el._finish=finish;
  const add=()=>{if(done)return;if(i<lines.length){const d=document.createElement('div');d.className='std-line '+(lines[i].cls||'');d.innerHTML=lines[i].html;body.appendChild(d);const ln=lines[i];i++;if(ln.mv&&opt.onLine){Promise.resolve(opt.onLine(ln)).catch(()=>{}).then(()=>{if(!done&&!skipped)timer=setTimeout(add,Math.min(step,300))})}else timer=setTimeout(add,step)}else timer=setTimeout(finish,hold)};
  el.addEventListener('click',()=>{if(i<lines.length){skipped=true;if(opt.onSkip)opt.onSkip();while(i<lines.length){const d=document.createElement('div');d.className='std-line '+(lines[i].cls||'');d.innerHTML=lines[i].html;body.appendChild(d);i++}clearTimeout(timer);timer=setTimeout(finish,hold)}else finish()});
  add()})}
function stdLine(e){const who=e.p===0?'YOU':'AI';return {cls:e.p===0?'me':'ai',html:'<b>'+who+' · '+esc(C.VI(e.c))+(e.sys?'':' ★')+'</b> '+esc(e.t||'Effect triggered')}}
/* star burst when an effect triggers: as many stars as the card's tier, in the tier colour, popping out of the card like a clash spark */
function stdStarBurst(card,tier){
 if(!card||reducedMotion())return;const r=card.getBoundingClientRect();if(!r.width)return;
 const col=['#3aa8ff','#b277ff','#ffc21a'][tier-1],cx=r.left+r.width/2,cy=r.top+r.height/2,n=tier,spread=[[0],[-26,26],[-34,0,34]][n-1];
 const ring=document.createElement('div');ring.className='std-burst-ring';ring.style.cssText=`left:${cx}px;top:${cy}px;border-color:${col}`;document.body.appendChild(ring);
 ring.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(1.5)',opacity:0}],{duration:520,easing:'ease-out'}).finished.then(()=>ring.remove(),()=>ring.remove());
 for(let k=0;k<n;k++){const st=document.createElement('div');st.className='std-burst-star';st.textContent='★';st.style.cssText=`left:${cx}px;top:${cy}px;color:${col}`;document.body.appendChild(st);
  const dx=spread[k],dy=-(r.height*.62+(k===(n-1)/2?10:0));
  st.animate([{transform:'translate(-50%,-50%) scale(.2) rotate(0)',opacity:0,offset:0},{transform:`translate(calc(-50% + ${dx*.7}px),calc(-50% + ${dy*.75}px)) scale(1.45) rotate(${dx>0?20:-20}deg)`,opacity:1,offset:.32},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.1) rotate(${dx>0?28:-28}deg)`,opacity:1,offset:.7},{transform:`translate(calc(-50% + ${dx*1.1}px),calc(-50% + ${dy-14}px)) scale(.6)`,opacity:0,offset:1}],{duration:900,easing:'cubic-bezier(.2,.9,.3,1)',delay:k*70}).finished.then(()=>st.remove(),()=>st.remove())}}
/* Hammer 9 after its one and only use: its stars crack and fall off and the card turns plain */
async function stdH9Spend(slot,used){
 const card=slot&&slot.querySelector('.card');if(!card)return;const stars=card.querySelector('.fx-stars');
 const tag=document.createElement('span');tag.className='std-spent '+(used?'used':'lost');tag.textContent=used?'EFFECT USED':'EFFECT LOST';slot.appendChild(tag);
 if(stars&&!reducedMotion()){const r=stars.getBoundingClientRect();
  [...stars.children].forEach((b,k)=>{const q=b.getBoundingClientRect(),f=document.createElement('div');f.className='std-burst-star fall';f.textContent='★';f.style.cssText=`left:${q.left+q.width/2}px;top:${q.top+q.height/2}px;color:#ffc21a;font-size:${Math.max(10,q.height)}px`;document.body.appendChild(f);
   f.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(calc(-50% + ${(k-1)*10}px),calc(-50% - 6px)) rotate(${(k-1)*25}deg) scale(1.2)`,opacity:1,offset:.25},{transform:`translate(calc(-50% + ${(k-1)*18}px),calc(-50% + 46px)) rotate(${(k-1)*90}deg) scale(.6)`,opacity:0}],{duration:800,easing:'cubic-bezier(.5,0,.8,.6)',delay:k*60}).finished.then(()=>f.remove(),()=>f.remove())});
  stars.style.visibility='hidden'}
 card.classList.add('std-spending');await sleep(reducedMotion()?200:950);
 if(stars)stars.remove();card.classList.remove('fx','fx-t1','fx-t2','fx-t3','std-spending');
 setTimeout(()=>tag.remove(),reducedMotion()?600:1400)}
/* Coin rain for the jackpot: thick pixel-art gold coins stamped with the Hammer / Paper / Scissors icon pour from the top,
   very dense at first then thinning out, tumbling and spilling out past the bottom of the screen. One canvas behind the banner. */
function stdCoinRain(){
 const cv=document.createElement('canvas');cv.className='jp-coins';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
 const ctx=cv.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1),W=innerWidth,H=innerHeight;
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
 const D=Math.round(Math.max(26,Math.min(44,W*.085))),G=20;   // coin drawn on a 20 x 20 pixel grid, scaled up crisp
 const px=(x,c,x0,y0,w,h)=>{x.fillStyle=c;x.fillRect(x0,y0,w,h)};
 const disc=(x,fill,edge)=>{for(let y=0;y<G;y++)for(let i=0;i<G;i++){const dx=i+.5-G/2,dy=y+.5-G/2,d=Math.hypot(dx,dy);if(d<=G/2-.2)px(x,d>G/2-1.4?edge:fill,i,y,1,1)}};
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=G;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x]};
 // rim (side of the coin) and face sprites
 const [rim,rx]=mk();disc(rx,'#b8700c','#5a3203');
 const face=suit=>{const [c,x]=mk();
  for(let y=0;y<G;y++)for(let i=0;i<G;i++){const dx=i+.5-G/2,dy=y+.5-G/2,d=Math.hypot(dx,dy);if(d>G/2-.2)continue;
   let col=d>G/2-1.4?'#5a3203':d>G/2-2.4?'#e0a020':'#ffd23a';if(d<=G/2-2.4&&dx+dy<-3.5)col='#ffef8a';if(d<=G/2-2.4&&d>G/2-3.4&&dx+dy>2)col='#e8a91f';px(x,col,i,y,1,1)}
  px(x,'#fffbd0',5,4,2,1);px(x,'#fffbd0',4,5,1,2);
  const img=new Image();img.onload=()=>{const t=document.createElement('canvas');t.width=t.height=G;const y=t.getContext('2d');y.imageSmoothingEnabled=false;y.drawImage(img,4,4,12,12);y.globalCompositeOperation='source-in';y.fillStyle='#8a4f05';y.fillRect(0,0,G,G);x.drawImage(t,0,0)};img.src='./icons/'+suit+'.png';return c};
 const faces=['hammer','paper','scissors'].map(face);
 const fall=[];let t0=performance.now(),last=t0,acc=0,alive=true,raf=0;
 const spawn=el=>{const z=.75+Math.random()*.5;fall.push({x:Math.random()*W,y:-D*z-Math.random()*D*2,vy:(el<.4?260:120)+Math.random()*200,vx:(Math.random()-.5)*70,a:(Math.random()-.5)*.8,va:(Math.random()-.5)*3,flip:Math.random()*6.28,vf:(4+Math.random()*7)*(Math.random()<.5?-1:1),s:Math.floor(Math.random()*3),z})};
 const draw=o=>{const w=D*o.z,c=Math.cos(o.flip),sx=Math.max(.08,Math.abs(c)),th=w*.2*Math.sqrt(1-c*c),dir=c>=0?1:-1,ca=Math.cos(o.a),sa=Math.sin(o.a);
  // thickness: the rim drawn twice behind the face, shifted toward the side the coin is turning to
  for(const f of [1,.5]){const ox=dir*th*f;ctx.setTransform(dpr*ca*sx,dpr*sa*sx,-dpr*sa,dpr*ca,dpr*(o.x+ox*ca),dpr*(o.y+ox*sa));ctx.drawImage(rim,-w/2,-w/2,w,w)}
  ctx.setTransform(dpr*ca*sx,dpr*sa*sx,-dpr*sa,dpr*ca,dpr*o.x,dpr*o.y);ctx.drawImage(faces[o.s],-w/2,-w/2,w,w)};
 const tick=now=>{if(!alive)return;const dt=Math.min(.05,(now-last)/1000),el=(now-t0)/1000;last=now;
  const rate=el<7.6?220*Math.exp(-el/1.6)+7:0;acc+=rate*dt;while(acc>=1){acc--;spawn(el)}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.imageSmoothingEnabled=false;
  for(let k=fall.length-1;k>=0;k--){const o=fall[k];o.vy=Math.min(1100,o.vy+820*dt);o.y+=o.vy*dt;o.x+=o.vx*dt;o.a+=o.va*dt;o.flip+=o.vf*dt;
   if(o.y-D>H){fall.splice(k,1);continue}draw(o)}
  raf=requestAnimationFrame(tick)};
 raf=requestAnimationFrame(tick);
 return {remove(){alive=false;cancelAnimationFrame(raf);cv.remove()}}}
/* golden aura radiating from behind a stopped 7 (behind the card, never over its face) */
function stdAura(card,extra){const r=card.getBoundingClientRect();if(!r.width)return;const a=document.createElement('div');a.className='jp-aura';a.setAttribute('aria-hidden','true');
 const s=Math.max(r.width,r.height)*2.2;a.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;width:${s}px;height:${s}px`;document.body.appendChild(a);extra.push(a);card._aura=a}
/* 7 7 7 JACKPOT: the screen darkens, the three sevens glow and float up into one row (Hammer, Paper, Scissors),
   each card becomes a slot-machine reel of whole cards rolling top to bottom, stopping on its 7 left to right,
   then the Congratulation · JackPot Win · 777 · 7 Heaven banner holds 7.77 s before the end screen. */
function stdJackpot(w,token){return new Promise(res=>{
 const slots=[0,1,2].map(i=>$('slot'+w+i)&&$('slot'+w+i).querySelector('.card')).filter(Boolean);
 const cards=slots.map(el=>({el,suit:ORDER.findIndex(s=>el.classList.contains(s))})).sort((a,b)=>a.suit-b.suit);
 const ov=document.createElement('div');ov.className='jp-overlay';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Jackpot: three sevens');document.body.appendChild(ov);
 const extra=[],live=()=>token===S.token&&document.body.contains(ov);let done=false;
 const end=()=>{if(done)return;done=true;clones.forEach(c=>c.remove());extra.forEach(x=>x.remove());cards.forEach(c=>c.el.style.visibility='');ov.remove();res(token===S.token)};
 const rm=reducedMotion();
 const plain=c=>{c.classList.remove('win','lose','pick','tap1','fx','fx-t1','fx-t2','fx-t3','discarded');c.querySelectorAll('.fx-stars,.fx-trig').forEach(x=>x.remove());c.removeAttribute('id');c.disabled=true;return c};
 const clones=cards.map(({el})=>{const r=el.getBoundingClientRect(),c=plain(el.cloneNode(true));c.classList.add('jp-card');c.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;c._r=r;document.body.appendChild(c);el.style.visibility='hidden';return c});
 const step=async()=>{
  ov.classList.add('dim');await sleep(rm?0:550);if(!live())return end();
  clones.forEach((c,k)=>{c.classList.add('glow');if(!rm)c.animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'}],{duration:700,delay:k*90,easing:'ease-out',fill:'forwards'})});
  await sleep(rm?0:820);if(!live())return end();
  // one row, Hammer · Paper · Scissors
  const r0=clones[0]._r,h0=r0.height,w0=r0.width,frame=(document.querySelector('.app')||document.body).getBoundingClientRect(),fw=frame.width||innerWidth;
  const gap=12,ww=w0+12,sc=Math.max(.8,Math.min(1.7,(Math.min(fw,innerWidth)*.92-2*gap)/(3*ww),(innerHeight*.34)/(h0*1.55))),cx=(frame.width?frame.left+fw/2:innerWidth/2),cy=innerHeight*.44;
  const xs=[-1,0,1].map(k=>cx+k*(ww*sc+gap));
  await Promise.all(clones.map((c,k)=>{const r=c._r,tx=xs[k]-(r.left+r.width/2),ty=cy-(r.top+r.height/2);c._t=`translate(${tx}px,${ty}px) scale(${sc})`;
   return c.animate([{transform:'translateY(-14px)'},{transform:`translate(${tx*.5}px,${ty*.5-36}px) scale(${(1+sc)/2}) rotate(${k===1?0:k?8:-8}deg)`,offset:.55},{transform:c._t}],{duration:rm?1:820,delay:rm?0:k*110,easing:'cubic-bezier(.3,.8,.3,1)',fill:'forwards'}).finished.catch(()=>{})}));
  if(!live())return end();
  // reels: a window per card, a strip of whole cards of that suit rolling downwards, ending on the 7
  const pitch=h0+Math.round(h0*.12),winH=Math.round(h0*1.34),off=(winH-h0)/2;
  const reels=clones.map((c,k)=>{
   const reel=document.createElement('div');reel.className='jp-reel-win';reel.style.cssText=`left:${xs[k]-(w0+12)/2}px;top:${cy-winH/2}px;width:${w0+12}px;height:${winH}px;transform:scale(${sc})`;
   const strip=document.createElement('div');strip.className='jp-strip';const n=16+k*5,nums=[7];
   for(let j=1;j<n;j++){let v;do v=Math.floor(Math.random()*10);while(v===7||v===nums[j-1]);nums.push(v)}nums.push(7);
   nums.forEach((v,j)=>{const it=plain(c.cloneNode(true));it.className=it.className.replace(/\bjp-card\b|\bglow\b/g,'').trim()+' jp-item';it.style.cssText=`top:${off+j*pitch}px;width:${w0}px;height:${h0}px`;const nu=it.querySelector('.number');if(nu)nu.textContent=v;strip.appendChild(it)});
   const mk=document.createElement('div');mk.className='jp-reel-mask';mk.appendChild(strip);reel.appendChild(mk);document.body.appendChild(reel);extra.push(reel);reel._strip=strip;reel._n=nums.length-1;return reel});
  clones.forEach(c=>c.style.opacity='0');
  ov.classList.add('reels');
  await Promise.all(reels.map((reel,k)=>new Promise(r2=>{const st=reel._strip,from=-reel._n*pitch;st.style.transform=`translateY(${from}px)`;
   if(rm){reel.style.visibility='hidden';clones[k].style.opacity='1';clones[k].classList.add('aura');stdAura(clones[k],extra);reel.classList.add('stopped');return r2()}
   st.classList.add('spin');
   st.animate([{transform:`translateY(${from}px)`},{transform:`translateY(${Math.round(pitch*.14)}px)`,offset:.93},{transform:'translateY(0)'}],{duration:1500+k*650,easing:'cubic-bezier(.3,.05,.25,1)',fill:'forwards'}).finished.then(()=>{st.classList.remove('spin');if(!live())return r2();reel.classList.add('stopped');const c=clones[k];reel.style.visibility='hidden';c.style.opacity='1';c.classList.remove('glow');c.classList.add('aura');stdAura(c,extra);
    c.animate([{transform:c._t},{transform:c._t+' scale(1.1)'},{transform:c._t}],{duration:300,easing:'ease-out'});r2()},()=>r2())})));
  if(!live())return end();await sleep(rm?0:250);if(!live())return end();
  // right after the three 7s light up: the headline appears above them (no sign board), the coins start falling
  const top=cy-(h0*sc)/2,hit=document.createElement('div');hit.className='jp-hit'+(w===0?'':' ai');hit.setAttribute('role','status');
  hit.innerHTML='<div class="jp-hit-1">7 HEAVEN WIN</div><div class="jp-hit-2">'+(w===0?'INSTANT WIN!':'AI · INSTANT WIN!')+'</div>';
  hit.style.left=cx+'px';hit.style.top=Math.max(8,top-18)+'px';document.body.appendChild(hit);extra.push(hit);ov.classList.add('win');
  const tPop=performance.now();
  if(!rm)extra.push(stdCoinRain());
  if(!rm){const cols=['#3aa8ff','#b277ff','#ffc21a','#ffc21a'];let alive=true;extra.push({remove:()=>{alive=false}});
   const burst=()=>{if(!alive||!live())return;
    for(let k=0;k<4;k++){const c0=clones[Math.floor(Math.random()*3)],r=c0.getBoundingClientRect();const st=document.createElement('i');st.className='jp-star';st.textContent='★';const col=cols[Math.floor(Math.random()*cols.length)],ang=Math.random()*Math.PI*2,dist=70+Math.random()*90,sz=12+Math.random()*14;
     st.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;color:${col};font-size:${sz}px`;document.body.appendChild(st);
     st.animate([{transform:'translate(-50%,-50%) scale(.2) rotate(0)',opacity:0},{transform:`translate(calc(-50% + ${Math.cos(ang)*dist*.45}px),calc(-50% + ${Math.sin(ang)*dist*.45}px)) scale(1.2) rotate(${ang*40}deg)`,opacity:1,offset:.35},{transform:`translate(calc(-50% + ${Math.cos(ang)*dist}px),calc(-50% + ${Math.sin(ang)*dist}px)) scale(.7) rotate(${ang*80}deg)`,opacity:0}],{duration:1100+Math.random()*500,easing:'cubic-bezier(.2,.8,.3,1)'}).finished.then(()=>st.remove(),()=>st.remove())}
    setTimeout(burst,360)};setTimeout(burst,300)}
  await sleep(Math.max(0,7770-(performance.now()-tPop)));end()};
 step()})}
/* demo of the 7 7 7 animation from the deck builder: every effect off, you (or the AI) play Hammer 7, Paper 7, Scissors 7 and sweep the round */
async function stdDemo777(who){stdEmblems(false);
 STD.mine=0;STD.theirs=0;STD.theirName='Plain cards';STD.level='easy';$('stdBuilder').hidden=true;newGame();
 const tok=S.token;for(let k=0;k<200;k++){if(tok!==S.token)return;if(S.phase==='plan'&&/REVEAL/.test($('mainButton').textContent))break;await sleep(60)}
 const g=STD.g,me=who===0?[7,17,27]:[1,12,23],ai=who===0?[1,12,23]:[7,17,27];
 for(const p of [0,1]){const row=p?ai:me,all=g.deck[p].concat(g.hand[p]);g.hand[p]=row.slice().concat(g.hand[p].filter(c=>!row.includes(c)).slice(0,2));g.deck[p]=all.filter(c=>!g.hand[p].includes(c))}
 stdSync();S.slots[0]=me.map(c=>objOf(0,c));S.slots[1]=ai.map(c=>objOf(1,c));S.hand[0]=S.hand[0].filter(o=>!S.slots[0].includes(o));S.hand[1]=S.hand[1].filter(o=>!S.slots[1].includes(o));render();
 await sleep(500);if(tok===S.token)reveal()}
/* effect notice: appears right when a slot clashes, stays 3 s (tap to close) */
function stdToast(slot,lines,ms){return new Promise(res=>{
  document.querySelectorAll('.std-fxlog').forEach(e=>{if(e._finish)e._finish();else e.remove()});
  const el=document.createElement('div');el.className='std-fxlog std-toast';el.setAttribute('role','status');
  el.innerHTML='<div class="std-fxlog-h">SLOT '+(slot+1)+' · EFFECT</div>'+lines.map(l=>'<div class="std-line '+(l.cls||'')+'">'+l.html+'</div>').join('');
  document.body.appendChild(el);{const f=(document.querySelector('.app')||document.body).getBoundingClientRect(),cx=f.width?f.left+f.width/2:innerWidth/2;el.style.left=Math.round(cx)+'px';el.style.top=Math.round(innerHeight/2)+'px'}
  let done=false;const finish=skip=>{if(done)return;done=true;clearTimeout(timer);el.remove();res(skip===true)};
  const timer=setTimeout(finish,ms);el._finish=finish;el.addEventListener('click',()=>finish(true))})}
/* effect log: every effect that fired, round by round; opened with the small icon on the left edge */
/* counters and lasting effects, for the battle log: discard counter, draw counter (Bao 7), Búa 9 */
function stdStat(g){const h9=p=>!(g.active[p]&C.bit(9))?null:g.dbl[p]?'on':g.dblNext[p]?'on from next round':g.h9[p]?'lost':'not played yet';
 return {dn:[g.dn[0],g.dn[1]],od:[g.cnt[0]-g.dn[0],g.cnt[1]-g.dn[1]],cnt:[g.cnt[0],g.cnt[1]],drawn:[g.drawnN[0],g.drawnN[1]],h9:[h9(0),h9(1)],on:[g.dbl[0]?1:g.dblNext[0]?2:0,g.dbl[1]?1:g.dblNext[1]?2:0]}}
function stdStatHTML(st){const who=['You','AI'],ic=g=>'<img class="fx-ico" src="./icons/fx-'+g+'.png" alt="" draggable="false">';
 return '<div class="std-stat">'+[0,1].map(p=>'<div class="std-stat-row '+(p?'ai':'me')+'"><span>'+who[p]+'</span><em title="Cards drawn by your own effects">'+ic('draw')+'Draw <b>'+st.drawn[p]+'</b></em><em title="Discard counter">'+ic('discard')+'Discard <b>'+st.cnt[p]+'</b></em><em title="Hammer 9 passive">'+ic('passive')+'Passive <b class="'+(st.on[p]?'on':'off')+'">'+(st.on[p]===2?'NEXT':st.on[p]?'ON':'OFF')+'</b></em></div>').join('')+'</div>'}
/* one battle-log entry: card chip in its suit colour, who + card + slot caption, the effect's group icon and the highlighted text */
function stdLogRow(e){const s=ORDER[C.S(e.c)],me=e.p===0,g=(STD_GRP[e.c]||[])[0];
 return '<div class="lg-row '+(me?'me':'ai')+'"><span class="lg-card '+s+'">'+SUITS[s].icon+'<b>'+C.N(e.c)+'</b></span><div class="lg-main"><div class="lg-cap"><span class="lg-who">'+(me?'YOU':'AI')+'</span> · '+esc(C.VI(e.c))+(e.slot>=0?' · SLOT '+(e.slot+1):'')+'</div><div class="lg-txt">'+(g?'<img class="fx-ico" src="./icons/fx-'+g+'.png" alt="" draggable="false">':'')+stdFxText(e.t||'Effect triggered')+'</div></div></div>'}
/* round header: damage dealt / taken / healed as coloured chips and both HP values */
function stdLogSum(h){const u=h.sum;if(!u)return '';
 return '<div class="lg-sum"><span class="lg-chip deal" title="Damage you dealt">DEALT '+u.deal+'</span><span class="lg-chip take" title="Damage you took">TAKEN '+u.take+'</span>'+(u.heal[0]?'<span class="lg-chip heal" title="You healed">HEALED +'+u.heal[0]+'</span>':'')+(u.heal[1]?'<span class="lg-chip heal ai" title="AI healed">AI HEALED +'+u.heal[1]+'</span>':'')+'<span class="lg-hp">HP <b class="me">'+u.hp[0]+'</b> / <b class="ai">'+u.hp[1]+'</b></span></div>'}
function stdLogStat(round){const h=STD.hist.find(x=>x.round===round);if(h&&STD.g)h.stat=stdStat(STD.g)}
function stdLogPush(round,ents,sum){const l=ents.filter(e=>!e.sys&&e.t);if(!l.length&&!sum)return;let h=STD.hist.find(x=>x.round===round);if(!h){h={round,log:[],sum:null};STD.hist.push(h)}h.log=h.log.concat(l);if(sum)h.sum=sum;const b=$('stdLogBtn');if(b&&$('stdLog').hidden)b.classList.add('new')}
function stdLogRender(){const box=$('stdLogBody');if(!box)return;box.innerHTML=(STD.g?'<h4>NOW</h4>'+stdStatHTML(stdStat(STD.g)):'')+(STD.hist.length?STD.hist.slice(-3).reverse().map(h=>'<h4>ROUND '+h.round+'</h4>'+stdLogSum(h)+(h.log.length?'':'<p class="std-log-empty">No effects this round.</p>')+h.log.map(stdLogRow).join('')).join(''):'<p class="std-log-empty">No rounds played yet.</p>')}
function stdLogFilter(f){const b=$('stdLogBody');if(!b)return;STD.logF=f;b.dataset.f=f;document.querySelectorAll('#stdLogTabs button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f===f?'true':'false'))}
function stdLogToggle(open){const ov=$('stdLog'),b=$('stdLogBtn');const show=open===undefined?ov.hidden:open;if(show){stdLogRender();b.classList.remove('new')}ov.hidden=!show;b.classList.toggle('open',show);b.setAttribute('aria-expanded',show?'true':'false')}
function stdLogPos(){const b=$('stdLogBtn'),v=$('vs0'),bd=document.querySelector('.board');if(!b||!v||!bd)return;const r=v.getBoundingClientRect(),br=bd.getBoundingClientRect();b.style.left=Math.max(2,br.left+2)+'px';b.style.top=(r.top+r.height/2-11)+'px';b.hidden=!STD.g}
function stdLogInit(){
 const b=document.createElement('button');b.type='button';b.id='stdLogBtn';b.hidden=true;b.setAttribute('aria-label','Effect log');b.setAttribute('aria-expanded','false');b.innerHTML='<span aria-hidden="true">≡</span>';document.body.appendChild(b);
 b.addEventListener('click',()=>stdLogToggle());
 {const h=document.querySelector('#stdLog .std-log-h');if(h&&!$('stdLogTabs')){const t=document.createElement('div');t.id='stdLogTabs';t.className='lg-tabs';t.setAttribute('role','group');t.setAttribute('aria-label','Show');t.innerHTML=[['all','ALL'],['me','YOU'],['ai','AI']].map(([f,l])=>'<button type="button" data-f="'+f+'" aria-pressed="false">'+l+'</button>').join('');h.after(t);t.addEventListener('click',e=>{const x=e.target.closest('button');if(x)stdLogFilter(x.dataset.f)})}stdLogFilter(STD.logF||'all')}
 $('stdLog').addEventListener('click',e=>{if(e.target===$('stdLog')||e.target.closest('#stdLogClose'))stdLogToggle(false)});
 addEventListener('resize',stdLogPos)}
/* choice dialog for "tìm" effects, Bao 1, Búa 8 and Kéo 7 */
function stdAsk(spec){return new Promise(res=>{
  const ov=$('stdModal'),box=ov.querySelector('.std-modal-box');
  const close=v=>{ov.hidden=true;ov.classList.remove('peek');box.innerHTML='';res(v)};
  ov.classList.remove('peek');
  let html='<div class="std-modal-head"><h3>'+esc(spec.title)+'</h3><button type="button" class="secondary std-hide" id="stdHide" aria-label="Hide this window to look at the table">HIDE ▾</button></div>';
  const wire=()=>{$('stdHide').addEventListener('click',()=>{ov.classList.add('peek');stdTipHide();const mb=$('mainButton'),u=$('stdUnpeek');if(mb&&u){const r=mb.getBoundingClientRect();if(r.height&&r.bottom>0&&r.top<innerHeight){u.style.top=(r.top+r.height/2)+'px';u.style.bottom='auto'}else{u.style.top='';u.style.bottom=''}}})};
  if(spec.kind==='suit'){html+='<div class="std-picks">'+[0,1,2].map(s=>'<button type="button" class="std-pick '+ORDER[s]+'" data-s="'+s+'">'+SUITS[ORDER[s]].icon+'<b>'+C.SUIT_VI[s]+'</b></button>').join('')+'</div>';box.innerHTML=html;wire();
   box.querySelectorAll('.std-pick').forEach(b=>b.addEventListener('click',()=>close(+b.dataset.s)));ov.hidden=false;return}
  const owner=spec.owner===undefined?0:spec.owner,k=Math.min(spec.k,spec.list.length),sel=new Set();
  html+='<div class="std-picks">'+spec.list.map((c,i)=>{const on=stdActive(owner,c);return '<button type="button" class="std-pick '+ORDER[C.S(c)]+(on?' fx fx-t'+(C.tier(c)+1):'')+'" data-i="'+i+'">'+SUITS[ORDER[C.S(c)]].icon+'<b>'+C.N(c)+'</b>'+(on?'<i class="fx-stars">'+'★'.repeat(C.tier(c)+1)+'</i>':'')+'</button>'}).join('')+'</div>';
  html+='<div class="std-pick-info" id="stdPickInfo"><p>Choose '+k+' card'+(k>1?'s':'')+'. Tap a card to read it.</p></div><div class="std-modal-actions">'+(spec.optional?'<button type="button" class="secondary" id="stdSkip">SKIP</button>':'')+'<button type="button" class="primary" id="stdOk" disabled>CONFIRM</button></div>';
  box.innerHTML=html;wire();
  const info=$('stdPickInfo'),ok=$('stdOk');
  box.querySelectorAll('.std-pick').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;if(sel.has(i))sel.delete(i);else{if(k===1)sel.clear();if(sel.size<k)sel.add(i)}
    box.querySelectorAll('.std-pick').forEach(x=>x.classList.toggle('sel',sel.has(+x.dataset.i)));ok.disabled=sel.size!==k;
    const c=spec.list[i],on=stdActive(owner,c);info.className='std-pick-info card-info '+(on?'t'+(C.tier(c)+1):'tp');info.innerHTML=stdInfoHTML(c,on)+'<small>'+(owner===1?'Opponent card':'Your card')+' · selected '+sel.size+' / '+k+'</small>'}));
  ok.addEventListener('click',()=>close([...sel].map(i=>spec.list[i])));
  if(spec.optional)$('stdSkip').addEventListener('click',()=>close([]));
  if(spec.list.length===k&&!spec.optional){spec.list.forEach((_,i)=>sel.add(i));box.querySelectorAll('.std-pick').forEach(x=>x.classList.add('sel'));ok.disabled=false;info.innerHTML='<p>Only '+k+' matching card'+(k>1?'s':'')+'. Tap a card to read it.</p>'}
  ov.hidden=false})}
/* run the round on a copy; whenever an effect needs the player's choice, ask, then replay with the answers so far */
async function stdResolve(rows,onNeed){
  const base=C.clone(STD.g),seed0=C.getSeed(),answers=[];
  for(;;){
    const t=C.clone(base);t.log=[];t.human=0;let qi=0;
    t.ask=spec=>{if(qi<answers.length)return answers[qi++];throw {need:spec}};
    C.setSeed(seed0);
    try{const ctx=C.resolve(t,rows);t.ask=null;t.human=-1;return {t,ctx}}
    catch(e){if(!e||!e.need)throw e;if(onNeed)await onNeed(t);answers.push(await stdAsk(e.need))}
  }
}
function stdGameOver(){const g=STD.g;S.phase='over';clearInterval(S.timer);render();stdCpResult(g.winner===0);
  let title,text;
  if(g.reason==='pack'){title=g.winner===0?'🏆 777 HEAVEN!':'AI WINS · 777 HEAVEN';text=g.winner===0?'You won the round with three sevens — instant victory!':'AI won the round with three sevens.'}
  else if(g.reason==='survive'){title='YOU SURVIVED!';text='You stayed alive for '+g.mod.survive+' rounds.'}
  else if(g.reason==='time'){title='TIME IS UP!';text='The boss is still standing after '+g.mod.limit+' rounds.'}
  else if(g.winner<0){title='DRAW!';text=g.reason==='cards'?'Out of cards with equal HP.':'Both players ran out of HP.'}
  else if(g.winner===0){title='YOU WIN!';text=g.reason==='cards'?'Out of cards: you have more HP.':'You defeated the AI.'}
  else{title='AI WINS!';text=g.reason==='cards'?'Out of cards: the AI has more HP.':'Try again.'}
  if(S.stats){S.stats.finish=g.reason==='pack'?'777':g.reason==='cards'?'cards':'hp';if(S.stats.drawn)S.stats.drawn=[g.drawnN[0],g.drawnN[1]]}
  stdEmblems(g.reason==='pack');showDialog(title,text)}
function stdEmblems(seven){document.querySelectorAll('#overlay .emblems .mini b').forEach((b,k)=>{b.textContent=seven?'7':['1','8','4'][k]});const e=document.querySelector('#overlay .emblems');if(e)e.classList.toggle('jp-777',!!seven)}
/* ---------- campaign: standard.html?campaign=<rock|paper|scissors>-<tier>-<match> ----------
   You play with the effect cards you crafted; the boss plays its suit's effect cards up to the match tier;
   AI level by tier; the result goes back to campaign.html (which gives the stars). */
const STD_CP=(()=>{try{const k=new URLSearchParams(location.search).get('campaign');if(!k||!/^(rock|paper|scissors)-[123]-[1-4]$/.test(k))return null;
  const c=JSON.parse(localStorage.getItem('184.campaign.v1')||'null')||{},[b,t,m]=k.split('-'),T=+t-1,L='HPS'['rock paper scissors'.split(' ').indexOf(b)];
  const boss=[];for(let tt=0;tt<=T;tt++)for(const n of [[0,1,2,3],[4,5,6],[7,8,9]][tt])boss.push(C.parse(L+n));
  return {key:k,stage:window.Stages184.get(k),t:T,m:+m-1,name:{rock:'HAMMER BOSS',paper:'PAPER BOSS',scissors:'SCISSORS BOSS'}[b],boss,level:['easy','normal','expert'][T],
   owned:new Set(Object.keys(c.owned||{}).filter(x=>c.owned[x]>0).map(Number))}}catch(e){return null}})();
/* the special rule of this campaign match (stages.js): name + round counter in the top bar, and what it does at the start of a round */
const stdMod=()=>STD_CP&&STD.g&&STD.g.mod;
function stdRuleHud(){const m=stdMod();if(!m)return;const n=m.survive||m.limit||0;$('round').innerHTML=Math.max(1,S.round)+(n?'<small class="cp-of"> / '+n+'</small>':'');
  const el=document.querySelector('.modepill');if(el&&!el.dataset.cp){el.dataset.cp=1;el.innerHTML='<b id="difficultyStatus"></b>';el.setAttribute('role','button');el.tabIndex=0;el.addEventListener('click',()=>stdPanel(STD_CP.stage.name,[{html:esc(STD_CP.stage.text)}],{step:100,hold:2600}))}
  $('difficultyStatus').textContent=STD_CP.stage.name}
function stdEvText(e){const m=STD.g.mod;if(e==='wave')return 'SECOND ENEMY: '+m.wave+' HP';if(e==='rain')return 'RAIN: both sides lose '+(m.rain||8)+' HP';
  if(e==='phase')return 'THE BOSS IS ANGRY! '+STD_CP.stage.text.split(': ').pop().replace(/^./,c=>c.toUpperCase());
  if(e.startsWith('drop:'))return 'The boss makes you discard '+C.VI(+e.slice(5));return ''}
function stdRuleLines(){const m=stdMod();if(!m)return [];const g=STD.g,st=g.ms,l=[],row=(t,cls)=>{if(t)l.push({cls:cls||'ai',html:esc(t)})};
  if(g.round===1&&!l.length)row(STD_CP.stage.text,'rule');
  for(const e of st.ev.splice(0))if(e!=='wave')row(stdEvText(e));
  if(m.wild)row('THIS ROUND · '+window.Stages184.WILD[st.wild].replace('%s',st.wild===1?C.SUIT_VI[st.arg]:st.arg+1),'rule');
  const left=(m.survive||m.limit||0)-g.round;if(left===0)row(m.survive?'LAST ROUND: stay alive!':'LAST ROUND: beat the boss now!','rule');
  if(STD.openSlot>=0)row('You see the boss card in slot '+(STD.openSlot+1),'me');return l}
if(STD_CP){const sd0=showDialog;showDialog=function(...a){sd0(...a);$('startButton').textContent='★ BACK TO CAMPAIGN'}}
function stdCpResult(won){if(!STD_CP)return;try{localStorage.setItem('184.campaign.result',JSON.stringify({key:STD_CP.key,won:!!won,reason:STD.g.winner<0?'draw':STD.g.reason,rounds:STD.g.round,id:Date.now()+'-'+Math.random().toString(36).slice(2)}))}catch(e){}}
/* ---------- deck builder v3: MY DECKS (list) -> NEW DECK (pick a play style, or start empty) -> EDIT (3 short steps, one per tier). Everything saves by itself. ---------- */
const DK=window.Decks184,DB={view:'list',id:null,t:2,on:()=>{},undo:null,tm:0},STD_CP_PICK='184.campaign.pick';
const DB_TAG={heal:'HEAL',draw:'DRAW',passive:'POWER UP',block:'BLOCK',lock:'BAN',discard:'DISCARD',damage:'DAMAGE'},DB_COL=['BLUE','PURPLE','GOLD'];
const dbCnt=l=>{const n=[0,0,0];for(const c of l)n[C.tier(c)]++;return n};
const dbChip=(c,x)=>'<span class="std-chip '+ORDER[C.S(c)]+(x?' '+x:'')+'">'+SUITS[ORDER[C.S(c)]].icon+'<b>'+C.N(c)+'</b></span>';
const dbGold=l=>'<span class="db-gold">'+l.filter(c=>C.tier(c)===2).sort((a,b)=>a-b).map(c=>dbChip(c)).join('')+'</span>';
function dbTags(l){const n={};for(const c of l)for(const g of STD_GRP[c]||[])n[g]=(n[g]||0)+1;const all={};for(const c in STD_GRP)for(const g of STD_GRP[c])all[g]=(all[g]||0)+1;return Object.keys(n).sort((a,b)=>n[b]/all[b]-n[a]/all[a]||n[b]-n[a]).slice(0,2).map(g=>DB_TAG[g]).join(' · ')||'PLAIN CARDS'}
const dbTiers=l=>{const n=dbCnt(l),m=C.limits(l);return '<span class="db-tiers">'+[0,1,2].map(t=>'<i class="t'+(t+1)+(n[t]<m[t]?' low':'')+'">★ '+n[t]+'/'+m[t]+'</i>').join('')+'</span>'};
/* campaign: only crafted cards can have their effect on; the quick pick turns on as many as the limits allow */
const dbOwned=c=>!STD_CP||STD_CP.owned.has(c),dbBest=()=>DK.fill([],dbOwned);
const dbPick=()=>{if(!STD_CP)return DK.activeId();let v=null;try{v=localStorage.getItem(STD_CP_PICK)}catch(e){}return v&&DK.get(v)?v:'best'};
function dbUse(id){if(!STD_CP)DK.use(id);else{try{localStorage.setItem(STD_CP_PICK,id)}catch(e){}if(id!=='best')DK.use(id)}}
function stdDeck(){const id=dbPick();return id==='best'?dbBest():DK.fit(DK.get(id).cards.filter(dbOwned))}
function dbToast(t,undo){clearTimeout(DB.tm);const el=$('dbToast');DB.undo=undo||null;el.innerHTML='<span>'+esc(t)+'</span>'+(undo?'<button type="button" data-a="undo">UNDO</button>':'');el.hidden=false;DB.tm=setTimeout(()=>{el.hidden=true;DB.undo=null},undo?6000:2200)}
function dbGo(v,id){DB.view=v;if(id!==undefined)DB.id=id;dbRender();$('stdBuilder').scrollTop=0}
function dbList(){const sel=dbPick(),all=DK.all();
 const tile=(id,name,l,sub)=>{const on=id===sel;return '<div class="db-deck'+(on?' on':'')+'" data-id="'+id+'"><button type="button" class="db-sel" data-a="use" aria-pressed="'+on+'"><b>'+esc(name)+'</b><small>'+sub+'</small>'+dbGold(l)+dbTiers(l)+'</button>'+(on&&id!=='best'?'<div class="db-acts"><button type="button" data-a="edit">EDIT</button><button type="button" data-a="copy">COPY</button>'+(all.length>1?'<button type="button" data-a="del">DELETE</button>':'')+'</div>':'')+'</div>'};
 return '<button type="button" class="db-new" data-a="new"'+(all.length>=DK.MAX?' disabled':'')+'><b>+ NEW DECK</b><small>'+(all.length>=DK.MAX?'You have '+DK.MAX+' decks. Delete one first.':'Pick a play style. Done in 2 taps.')+'</small></button><div class="db-list">'+
  (STD_CP?tile('best','BEST OF MY CARDS',dbBest(),STD_CP.owned.size+' / 30 crafted'):'')+
  all.map(k=>{const u=STD_CP?DK.fit(k.cards.filter(dbOwned)):k.cards;return tile(k.id,k.name,u,STD_CP?k.cards.filter(dbOwned).length+' of '+k.cards.length+' cards crafted':dbTags(k.cards))}).join('')+'</div>'}
function dbNew(){return '<div class="db-list">'+DK.STYLES.map((s,i)=>'<div class="db-deck"><button type="button" class="db-sel" data-a="style" data-i="'+i+'"><b>'+s.name+'</b><small>'+esc(s.info)+'</small>'+dbGold(s.cards)+'</button></div>').join('')+'<div class="db-deck empty"><button type="button" class="db-sel" data-a="empty"><b>PICK MY OWN CARDS</b><small>Pick Tier 1, 2, then 3. We can fill the rest for you.</small></button></div></div>'}
function dbEdit(){const k=DK.get(DB.id),l=k.cards,n=dbCnt(l),m=C.limits(l),t=DB.t;let rows='';
 for(let c=0;c<30;c++){if(C.tier(c)!==t)continue;const on=l.includes(c),lock=!on&&!dbOwned(c),f=C.FX[c];
  rows+='<button type="button" class="std-row'+(on?' on':'')+(lock?' std-locked':'')+'" data-a="card" data-c="'+c+'" aria-pressed="'+on+'"'+(lock?' disabled':'')+'>'+dbChip(c)+'<span class="txt"><small><span class="std-trg">'+esc(f[0])+'</span> '+esc(C.VI(c))+(dbOwned(c)?'':' · NOT CRAFTED')+'</small>'+stdGrpHTML(c)+stdFxText(f[1])+'</span><span class="db-tick" aria-hidden="true"></span></button>'}
 return '<label class="db-name"><span>DECK NAME</span><input id="dbName" maxlength="'+DK.LEN+'" value="'+esc(k.name)+'" autocomplete="off" spellcheck="false" enterkeyhint="done"></label>'+
  '<div class="db-steps" role="tablist">'+[0,1,2].map(x=>'<button type="button" role="tab" data-a="tier" data-t="'+x+'" class="t'+(x+1)+(n[x]>=m[x]?' full':'')+'" aria-selected="'+(x===t)+'"><small>TIER '+(x+1)+'</small><b>'+'★'.repeat(x+1)+' '+n[x]+' / '+m[x]+'</b></button>').join('')+'</div>'+
  '<p class="db-tip">'+(n[t]>=m[t]?'Tier '+(t+1)+' is full. Tap another card to swap it in.':'Pick '+(m[t]-n[t])+' more '+DB_COL[t].toLowerCase()+' card'+(m[t]-n[t]>1?'s':'')+'.')+'</p>'+rows}
function dbNext(){const l=DK.get(DB.id).cards,n=dbCnt(l),m=C.limits(l),free=t=>n[t]<m[t]&&[...Array(30).keys()].some(c=>C.tier(c)===t&&!l.includes(c)&&dbOwned(c));return [0,1,2].filter(t=>t!==DB.t).find(free)??(free(DB.t)?DB.t:-1)}
function dbRender(){const v=DB.view,P=$('stdBuilder');P.dataset.view=v;
 $('dbBody').innerHTML=v==='list'?dbList():v==='new'?dbNew():dbEdit();
 const T={list:STD_CP?'CHOOSE A DECK':'MY DECKS',new:'NEW DECK',edit:'EDIT DECK'};$('stdTitle').textContent=T[v];
 $('dbSub').textContent=v==='new'?'How do you want to win? You can change any card later.':v==='edit'?'Pick the cards whose effect is on. All 30 cards stay in your deck.':STD_CP?STD_CP.name+' · TIER '+(STD_CP.t+1)+' · MATCH '+(STD_CP.m+1)+' · '+STD_CP.stage.name:'Tap a deck to use it in Standard.';
 document.querySelector('.std-opp').hidden=v!=='list'||!!DB.ctx||!!STD_CP;$('stdBack').hidden=v!=='list';$('dbBack').hidden=v==='list';
 $('stdStart').hidden=v!=='list'||DB.ctx==='learn';$('stdStart').textContent='▶ PLAY';$('dbFill').hidden=$('dbNext').hidden=v!=='edit';
 $('stdCount').textContent=v==='list'?DK.all().length+' / '+DK.MAX+' decks':'';
 if(v==='edit'){const nx=dbNext(),l=DK.get(DB.id).cards,fill=DK.fill(l,dbOwned);$('dbFill').disabled=DK.same(fill,l);$('dbNext').textContent=nx<0?'✓ DONE':'NEXT ▶';$('dbNext').classList.toggle('go',nx<0||dbCnt(l)[DB.t]>=C.limits(l)[DB.t])}
 document.querySelectorAll('#stdLevelSeg button').forEach(b=>{const on=b.dataset.lv===$('stdLevel').value;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)})}
function dbSet(cards,why){const y=$('stdBuilder').scrollTop;DK.save(DB.id,{cards});dbRender();$('stdBuilder').scrollTop=y;DB.on(why||'card')}
function dbCard(c){const l=DK.get(DB.id).cards;
 if(l.includes(c)){const rest=l.filter(x=>x!==c),ok=DK.fit(rest),gone=rest.filter(x=>!ok.includes(x));dbSet(ok,'off');if(gone.length)dbToast('Without Hammer 2 you have 3 gold cards. '+C.VI(gone[0])+' was taken out.',()=>dbSet(l));return}
 if(C.validDeck([...l,c])){dbSet([...l,c],'on');return}
 /* the step is full: swap instead of blocking */
 const cur=l.filter(x=>C.tier(x)===C.tier(c)),sh=$('dbSwap');sh.innerHTML='<div class="db-swap" role="dialog" aria-modal="true" aria-labelledby="dbSwapT"><h3 id="dbSwapT">SWAP</h3><div class="db-in">'+dbChip(c)+'<p>'+stdFxText(C.FX[c][1])+'</p></div><p>Which card goes out?</p>'+cur.map(x=>'<button type="button" data-out="'+x+'">'+dbChip(x)+'<span>'+stdFxText(C.FX[x][1])+'</span></button>').join('')+'<button type="button" class="db-x" data-out="">CANCEL</button></div>';
 sh.hidden=false;const f=sh.querySelector('button');if(f)f.focus();
 sh.onclick=e=>{const b=e.target.closest('[data-out]');if(!b&&e.target!==sh)return;sh.hidden=true;if(!b||b.dataset.out==='')return;const o=+b.dataset.out;let nl=l.map(x=>x===o?c:x);nl=DK.fit(nl);dbSet(nl,'swap')}}
function stdBuilderWire(){
 $('stdBuilder').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,tile=b.closest('.db-deck'),id=tile&&tile.dataset.id;
  if(a==='use'){dbUse(id);const y=$('stdBuilder').scrollTop;dbRender();$('stdBuilder').scrollTop=y}
  else if(a==='new'){dbGo('new');DB.on('new')}
  else if(a==='style'){const s=DK.STYLES[+b.dataset.i],k=DK.add(s.name,s.cards);if(k){dbUse(k.id);dbGo('list');dbToast('Deck saved: '+k.name);DB.on('style')}}
  else if(a==='empty'){const k=DK.add('MY DECK',[]);if(k){dbUse(k.id);DB.t=0;dbGo('edit',k.id);DB.on('style')}}
  else if(a==='edit'){DB.t=0;dbGo('edit',id);DB.on('edit')}
  else if(a==='copy'){const o=DK.get(id),k=DK.add(o.name,o.cards);if(k){dbUse(k.id);dbGo('list');dbToast('Copied: '+k.name)}else dbToast('You have '+DK.MAX+' decks. Delete one first.')}
  else if(a==='del'){const r=DK.remove(id);if(r){dbUse(DK.activeId());dbRender();dbToast('Deleted: '+r.deck.name,()=>{DK.restore(r);dbUse(r.deck.id);dbRender()})}}
  else if(a==='undo'){const u=DB.undo;$('dbToast').hidden=true;DB.undo=null;if(u)u()}
  else if(a==='tier'){DB.t=+b.dataset.t;dbGo('edit')}
  else if(a==='card')dbCard(+b.dataset.c)
  else if(a==='fill'){const old=DK.get(DB.id).cards;dbSet(DK.fill(old,dbOwned),'fill');dbToast('Deck filled.',()=>dbSet(old))}
  else if(a==='next'){const nx=dbNext();if(nx<0){dbGo('list');dbToast('Deck saved: '+DK.get(DB.id).name);DB.on('done')}else{DB.t=nx;dbGo('edit')}}
  else if(a==='back')dbGo('list')});
 $('dbBody').addEventListener('change',e=>{if(e.target.id==='dbName'){const k=DK.save(DB.id,{name:e.target.value});e.target.value=k.name}});
 $('dbBody').addEventListener('keydown',e=>{if(e.target.id==='dbName'&&e.key==='Enter')e.target.blur()});
 document.addEventListener('keydown',e=>{if(e.key!=='Escape'||$('stdBuilder').hidden)return;if(!$('dbSwap').hidden){e.preventDefault();e.stopImmediatePropagation();$('dbSwap').hidden=true}else if(DB.view!=='list'){e.preventDefault();e.stopImmediatePropagation();dbGo('list')}},true);
 $('stdLevelSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('stdLevel').value=b.dataset.lv;dbRender()});
}
function stdOpenBuilder(){
  S.token++;clearInterval(S.timer);S.phase='idle';$('overlay').hidden=true;$('forfeitOverlay').hidden=true;closeDiscardPile();updateForfeitButton();
  const names=Object.keys(C.PRESETS);
  $('stdAi').innerHTML='<option value="rand">Random deck</option>'+names.map((n,i)=>'<option value="'+i+'">'+esc((DK.STYLES.find(s=>DK.same(s.cards,C.PRESETS[n].map(C.parse)))||{name:n}).name)+'</option>').join('')+'<option value="none">Plain cards (no effects)</option>';
  $('stdBuilder').hidden=false;dbGo('list')}
function stdStartMatch(){stdEmblems(false);
  const list=stdDeck();
  const names=Object.keys(C.PRESETS),a=$('stdAi').value;let ai=[],nm='Plain cards';
  if(a!=='none'){const i=a==='rand'?Math.floor(Math.random()*names.length):+a;nm=names[i];ai=C.PRESETS[nm].map(C.parse)}
  if(STD_CP){ai=STD_CP.boss;nm=STD_CP.name}
  STD.mine=C.mask(list);STD.theirs=C.mask(ai);STD.theirName=nm;STD.level=STD_CP?STD_CP.level:$('stdLevel').value;
  $('stdBuilder').hidden=true;newGame()}
function stdFillHelp(){
  const g=STD.g,mk=(p)=>{const l=C.unmask(g.active[p]);return l.length?l.map(c=>'<article><span class="tutorial-step">'+esc(C.VI(c))+'</span><div><strong>'+esc(C.FX[c][0])+'</strong><p>'+stdGrpHTML(c)+stdFxText(C.FX[c][1])+'</p></div></article>').join(''):'<p>No effect cards.</p>'};
  $('tutorialTitle').textContent='STANDARD · EFFECTS';
  const intro=document.querySelector('#tutorialOverlay .tutorial-intro');if(intro)intro.textContent=(STD_CP?STD_CP.stage.name+': '+STD_CP.stage.text+' ':'')+'Cards with stars have their effect on: 1 blue star = Tier 1, 2 purple stars = Tier 2, 3 gold stars = Tier 3. Hold a card (or hover) to read its effect. Effects trigger right after their slot is decided (a direct hit on an empty slot counts as a win), in order slot 1 → 2 → 3, winner before loser. Damage is totalled after slot 3.';
  const guide=document.querySelector('#tutorialOverlay .tutorial-guide');if(!guide)return;
  guide.innerHTML='<h3 class="std-help-h">YOUR EFFECT CARDS</h3>'+mk(0)+'<h3 class="std-help-h">AI EFFECT CARDS ('+esc(STD.theirName)+')</h3>'+mk(1)+'<h3 class="std-help-h">KEYWORDS</h3><dl class="std-kw">'+C.KEYWORDS.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'+(STD.lastLog.length?'<h3 class="std-help-h">LAST ROUND EFFECTS</h3>'+STD.lastLog.map(e=>'<p class="std-help-log">'+stdLine(e).html+'</p>').join(''):'')}
/* ---------- Standard lessons (standard.html?learn=1..9): one scripted round each on the real Standard board, inside the tutorial frame of index.html (TUT) ---------- */
const STD_LEARN=(()=>{const m=location.search.match(/[?&]learn=([1-9])(&|$)/);return m?+m[1]:0})();
function stdLearnSetup(){
 const P=C.parse,id=c=>ORDER[C.S(c)]+'-'+C.N(c),sid=n=>'0-'+id(P(n)),fired=(log,p,n)=>log.some(e=>e.p===p&&e.c===P(n)&&!/effect lost/.test(e.t||''));
 const box=n=>{const c=P(n);return '<div class="t-fx t'+(C.tier(c)+1)+'">'+tutCard(objOf(0,c))+'<div><small>'+esc(C.FX[c][0]).toUpperCase()+'</small>'+stdGrpHTML(c)+stdFxText(C.FX[c][1])+'</div></div>'};
 const L=(o)=>Object.assign({faceUp:true},o,{sol:o.sol&&o.sol.map(sid)});
 TUT.total=9;TUT.mode='STANDARD';TUT.home='./tutorial.html#lessons';TUT.read=new Set();
 TUT.label=function(){return 'LESSON '+this.k+' / 9'};
 TUT.dots=function(){return Array.from({length:9},(_,i)=>'<i class="'+(i+1<this.k?'d':i+1===this.k?'c':'')+'"></i>').join('')};
 TUT.allow=function(){return this.state==='play'&&this.k!==1};
 TUT.L={
  1:L({name:'EFFECT CARDS',fx:['H0','P5','H9'],hand:['H0','H9','P4','P5','S2'],bfx:[],opp:['S4','H6','P2'],bhand:['H5','P7'],
    brief:()=>'<p>Standard is Classic with <b>effect cards</b>. You start with <b>150 HP</b>.</p><div class="t-line">'+['H0','P5','H9','P4'].map(n=>'<span>'+tutCard(objOf(0,P(n)))+'<small>'+(n==='P4'?'PLAIN':'TIER '+(C.tier(P(n))+1))+'</small></span>').join('')+'</div><p><b>Stars</b> mean the card has an effect. More stars, stronger effect. No stars: a plain card.</p>',goal:'Read the 3 star cards in your hand.',
    checks:()=>[['Read Hammer 0 (1 star)',TUT.read.has(P('H0'))],['Read Paper 5 (2 stars)',TUT.read.has(P('P5'))],['Read Hammer 9 (3 stars)',TUT.read.has(P('H9'))]],text:()=>matchMedia('(hover:none)').matches?'Hold your finger on a star card.':'Move the mouse over a star card.'}),
  2:L({name:'WIN SLOT',fx:['H4'],hand:['H4','P9','S8','H1','P0'],hp:110,bfx:[],opp:['S2','H3','P1'],bhand:['H6','P4'],sol:['H4','P9','S8'],
    brief:()=>box('H4')+'<p>A <b>WIN SLOT</b> effect fires right after that card wins its slot.</p>',goal:'Win a slot with Hammer 4 to heal.',
    checks:pv=>[['Hammer 4 wins its slot',pv.win('hammer-4')]],text:()=>'You have 110 HP. Hammer beats Scissors.',
    ok:(c,g,log)=>fired(log,0,'H4'),good:(c)=>'You dealt '+c.dmg[1]+' damage, so Hammer 4 healed '+c.heal[0]+' HP.',bad:()=>'Hammer 4 did not win its slot, so its effect did not fire.',learn:['WIN SLOT: the card must win its slot','Healing stops at 150 HP']}),
  3:L({name:'LOSE SLOT',fx:['H3'],hand:['H3','H0','P1','S2','P0'],bfx:[],opp:['P9','S8','H7'],bhand:['H5','P4'],sol:['H3','H0','P1'],
    brief:()=>box('H3')+'<p>A <b>LOSE SLOT</b> effect fires when that card loses its slot. Let it lose on purpose.</p>',goal:'Take 0 damage this round.',
    checks:pv=>{const t=Math.max(0,pv.take-(pv.lose('hammer-3')?9:0));return [['Hammer 3 loses its slot',pv.lose('hammer-3')],['Take 0 damage ('+(pv.n<3?'–':t)+')',pv.n===3&&t===0]]},text:()=>'Win 2 slots. Hammer 3 soaks up the third.',
    ok:(c,g,log)=>fired(log,0,'H3')&&c.dmg[0]===0,good:()=>'Hammer 3 lost its slot and stopped the damage.',bad:(c,log)=>fired(log,0,'H3')?'Hammer 3 fired, but you still took '+c.dmg[0]+' damage. Win the other 2 slots.':'Hammer 3 did not lose its slot, so its effect did not fire. Paper beats Hammer.',learn:['LOSE SLOT: the card must lose its slot','Use it where you would lose anyway']}),
  4:L({name:'DRAW & SEARCH',fx:['P3','H1'],hand:['P3','H1','S5','H6','P8'],bfx:[],opp:['H2','S0','P4'],bhand:['H5','S9'],sol:['P3','H1','S5'],
    brief:()=>box('P3')+box('H1')+'<p><b>Draw</b> takes random cards. <b>Search</b> takes the card you want.</p>',goal:'Fire both effects in one round.',
    checks:pv=>[['Paper 3 wins its slot',pv.win('paper-3')],['Hammer 1 wins its slot',pv.win('hammer-1')]],text:()=>'Both are WIN SLOT effects.',
    ok:(c,g,log)=>fired(log,0,'P3')&&fired(log,0,'H1'),good:()=>'2 new cards went to your hand. One of them is Hammer 7.',bad:(c,log)=>(fired(log,0,'P3')?'Only Paper 3 fired.':fired(log,0,'H1')?'Only Hammer 1 fired.':'No effect fired.')+' Both cards must win their slots.',learn:['Draw: random cards from your deck','Search: a chosen card from your deck','Call: like Search, but also in your discard pile']}),
  5:L({name:'SLOT ORDER',fx:['P5'],hand:['P5','P9','S4','S1','P0'],bfx:['S6'],opp:['H2','S6','P3'],bhand:['H7','P6'],sol:['P5','S1','S4'],
    brief:()=>box('P5')+'<p>Effects fire in order: <b>slot 1, then 2, then 3</b>. In each slot the winner goes first.</p><p>The enemy has a star card in slot 2. Its effect makes you discard.</p>',goal:'Block the enemy effect before it fires.',
    checks:pv=>{const i=pv.at('paper-5');return [['Paper 5 wins its slot',pv.win('paper-5')],['Paper 5 is before slot 2',i===0]]},text:()=>'Which slot fires before slot 2?',
    ok:(c,g,log)=>!fired(log,1,'S6'),good:()=>'Paper 5 fired first in slot 1, so Scissors 6 was blocked.',bad:(c,log)=>fired(log,0,'P5')?'Paper 5 fired too late. Scissors 6 in slot 2 went first.':'Paper 5 did not win its slot, so nothing was blocked. Paper beats Hammer.',learn:['Slot 1 fires first, slot 3 last','An early effect can change the later slots']}),
  6:L({name:'DISCARD COUNTER',fx:['S9','S3'],hand:['S9','S3','P6','H0','H2'],bfx:[],opp:['P2','P5','H1'],bhand:['H5','S4'],sol:['S9','S3','P6'],
    brief:()=>box('S9')+box('S3')+'<p>Your <b>discard counter</b> goes up when your effects discard cards. Some cards turn it into damage.</p>',goal:'Give Scissors 3 a bonus of +3 damage.',
    checks:pv=>{const a=pv.at('scissors-9'),b=pv.at('scissors-3');return [['Scissors 9 wins its slot',pv.win('scissors-9')],['Scissors 3 wins a later slot',pv.win('scissors-3')&&a>=0&&b>a]]},text:()=>'Fill the counter first, then use it.',
    ok:(c,g,log)=>{const a=log.findIndex(e=>e.p===0&&e.c===P('S9')),b=log.findIndex(e=>e.p===0&&e.c===P('S3'));return a>=0&&b>a},good:()=>'Scissors 9 raised your counter to 3. Scissors 3 then added +3 damage.',bad:(c,log)=>fired(log,0,'S3')?'Scissors 3 fired while your counter was still 0. Scissors 9 must win an earlier slot.':'Scissors 3 did not win its slot. Scissors beats Paper.',learn:['Your own effects raise the counter','Build it first, spend it after']}),
  7:L({name:'DAMAGE × 2',fx:['S5'],hand:['S5','P8','H9','S0','P0'],bfx:[],opp:['P1','H2','S3'],bhand:['H5','P4'],bhp:40,sol:['S5','P8','H9'],
    brief:()=>box('S5')+'<p>It doubles the <b>whole round</b>, not only its own slot. The +5 for winning all 3 slots is doubled too.</p>',goal:'The enemy has 40 HP. Finish it this round.',
    checks:pv=>{const d=pv.deal*(pv.win('scissors-5')?2:1);return [['Scissors 5 wins its slot',pv.win('scissors-5')],['Deal 40 damage ('+d+' / 40)',d>=40]]},text:()=>'Win all 3 slots with big gaps.',
    ok:(c,g)=>g.hp[1]<=0,good:c=>c.dmg[1]+' damage. The enemy is out.',bad:(c,log)=>fired(log,0,'S5')?'Doubled, but only '+c.dmg[1]+' damage. Win all 3 slots with your biggest gaps.':'Scissors 5 did not win its slot, so nothing was doubled. Scissors beats Paper.',learn:['× 2 counts for every slot of the round','Save it for a round you win big']}),
  8:L({name:'YOUR CHOICE',fx:['S7'],hand:['S7','H4','P6','S1','H0'],bfx:['H9'],opp:['P3','S2','H5'],bhand:['P1','S6'],sol:['S7','H4','P6'],
    brief:()=>box('S7')+'<p>Some effects let <b>you choose a card</b>. A window opens during the round.</p><p>The enemy still has <b>Hammer 9</b> (3 stars) in its deck.</p>',goal:'Discard the enemy Hammer 9.',
    checks:pv=>[['Scissors 7 wins its slot',pv.win('scissors-7')],['Choose Hammer 9',false]],soft:1,text:()=>'Win with Scissors 7, then pick Hammer 9 in the window.',
    ok:(c,g)=>g.disc[1].includes(P('H9')),good:()=>'You looked at the enemy deck and removed its best card.',bad:(c,log)=>fired(log,0,'S7')?'You discarded another card. Pick Hammer 9 in the window.':'Scissors 7 did not win its slot, so no window opened. Scissors beats Paper.',learn:['Tap a card in the window, then confirm','HIDE lets you look at the board first']})
 };
 TUT.start=function(k,again){
  if(k===9){location.href='./standard.html?learn=9';return}
  const Z=this.L[k];this.enter(k);this.read.clear();S.token++;clearInterval(S.timer);S.timer=null;stdTipHide();document.querySelectorAll('.std-fxlog,.std-flytag,.fx-trig').forEach(e=>e.remove());$('stdModal').hidden=true;$('stdBuilder').hidden=true;$('overlay').hidden=true;closeDiscardPile();
  const mine=Z.hand.map(P),row=Z.opp.map(P),bh=Z.bhand.map(P),all=[...Array(30).keys()];
  OBJ[0]={};OBJ[1]={};STD.fxNew.clear();STD.h9show=[false,false];STD.anim++;STD.mine=C.mask(Z.fx.map(P));STD.theirs=C.mask(Z.bfx.map(P));STD.theirName='Training bot';STD.level='easy';STD.lastLog=[];STD.hist=[];STD.ctx=null;STD.rows=null;STD.lossPick=null;C.setSeed(184+k);
  const g=STD.g=C.newGame(STD.mine,STD.theirs);g.hand=[mine.slice(),row.concat(bh)];g.deck=[all.filter(c=>!mine.includes(c)),all.filter(c=>!row.includes(c)&&!bh.includes(c))];g.disc=[[],[]];g.hp=[Z.hp||C.MAXHP,Z.bhp||C.MAXHP];
  Object.assign(S,{messUp:[false,false],phase:'dealing',round:1,target:null,result:null,canPick:false,pickIdx:[null,null],history:[],playerObservations:[],difficulty:'easy',dragId:null,nextDraws:[1,1],roundHpStart:g.hp.slice(),kiantsBonus:null,slots:[[null,null,null],[null,null,null]]});S.animateHand.clear();resetStats();S.stats.fx=[0,0];S.stats.drawn=[0,0];
  $('difficultyStatus').textContent='STANDARD · TRAINING';$('comboCelebration').hidden=true;stdSync();S.slots[1]=row.map(c=>objOf(1,c));S.hand[1]=S.hand[1].filter(o=>!S.slots[1].includes(o));S.duration=roundTime();S.phase='plan';
  renderHistory();renderPreviousRound();render();if(again)this.play();else this.brief()};
 TUT.save=function(){try{let b=JSON.parse(localStorage.getItem('184.tutorial.std')||'[]');if(!Array.isArray(b))b=[];if(!b.includes(this.k)){b.push(this.k);localStorage.setItem('184.tutorial.std',JSON.stringify(b))}}catch(e){}};
 TUT.nextAct=function(){return ['NEXT LESSON ▶',()=>this.start(this.k+1),'primary']};
 TUT.stdDone=function(ctx,log){const Z=this.L[this.k],g=STD.g,ok=!!Z.ok(ctx,g,log);this.finish(ok,ok?Z.good(ctx,log):Z.bad(ctx,log),ok?Z.learn:[])};
 /* lesson 1: reading a star card (hold, or mouse over) ticks its goal */
 const show0=stdTipShow;stdTipShow=function(card){const r=show0.apply(this,arguments);if(TUT.on&&TUT.k===1&&TUT.state==='play'&&card&&card.closest&&card.closest('#hand')&&card.classList.contains('fx')){const m=String(card.dataset.id).split('-');TUT.read.add(ORDER.indexOf(m[1])*10+ +m[2]);TUT.after();
   if(TUT.L[1].checks().every(c=>c[1])&&!TUT.wait1){TUT.wait1=true;const tok=S.token,t=setInterval(()=>{if(tok!==S.token){clearInterval(t);TUT.wait1=false;return}if(!stdTip.card){clearInterval(t);TUT.wait1=false;TUT.finish(true,'You can read any star card this way, during any match.',['The first line says WHEN the effect fires','The text says WHAT it does','You can read the enemy star cards too'])}},250);setTimeout(()=>{if(tok===S.token&&TUT.wait1){stdTipHide()}},3500)}}return r};
 $('tutBack').hidden=false;$('tutBack').addEventListener('click',()=>{location.href=TUT.home});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();location.href=TUT.home}},true);
}
/* lesson 9: the real deck builder with a 3-step guide on top */
function stdLearnDeck(){
 TUT.k=9;$('stdBack').textContent='◂ LESSONS';$('stdBack').href='./tutorial.html#lessons';
 const G=document.createElement('div');G.className='std-guide';$('dbBody').before(G);let n=0;const steps=['Tap NEW DECK','Pick a play style','Tap EDIT, then change 1 card'];
 const draw=()=>{G.innerHTML='<b>LESSON 9 / 9 · YOUR DECK</b><ul class="tc-checks">'+steps.map((t,i)=>'<li class="'+(i<n?'ok':'')+'"><i></i><span>'+t+'</span></li>').join('')+'</ul>'};draw();
 DB.on=w=>{if(n===0&&w==='new')n=1;else if(n===1&&w==='style')n=2;else if(n===2&&/^(on|off|swap|fill)$/.test(w)){n=3;TUT.save();setTimeout(()=>TUT.sheet('result ok','ALL LESSONS COMPLETE','<p>Your deck is saved in MY DECKS. You can make up to '+DK.MAX+'.</p><h3>YOU LEARNED</h3><ul class="ts-list"><li>A deck has up to 3 gold, 6 purple and 9 blue effect cards</li><li>All other cards play as plain cards</li><li>Every change saves by itself</li></ul>',[['PLAY STANDARD ▶',()=>{location.href='./standard.html?go=1&lv=easy'},'primary'],['CAMPAIGN',()=>{location.href='./campaign.html'}],['LESSON LIST',()=>{location.href=TUT.home}]]),900)}draw()}}
function stdInit(){
  $('overlay').hidden=true;window.__STD={STD,S,render,C,objOf,sync:stdSync,ask:stdAsk,over:stdGameOver};   // test hook (test build only)
  $('showTutorialGame').textContent='★ EFFECTS';$('dialogBack').textContent='← MY DECKS';$('backToMenu').textContent='☰ CHANGE DECK / LEVEL';
  $('showTutorialGame').addEventListener('click',()=>{if(STD.g)stdFillHelp()},true);
  stdBuilderWire();
  $('stdStart').addEventListener('click',stdStartMatch);$('stdDemoMe').addEventListener('click',()=>stdDemo777(0));$('stdDemoAi').addEventListener('click',()=>stdDemo777(1));
  if(STD_CP){document.body.classList.add('std-cp');
    $('stdBack').textContent='◂ CAMPAIGN';$('stdBack').href='./campaign.html';
    const toCp=e=>{e.preventDefault();e.stopImmediatePropagation();location.href='./campaign.html'};
    for(const id of ['dialogBack','startButton'])$(id).addEventListener('click',toCp,true);
    $('dialogBack').textContent='← CAMPAIGN';$('startButton').textContent='★ BACK TO CAMPAIGN';$('backToMenu').textContent='☰ CHANGE DECK'}
  else if(STD_LEARN===9||new URLSearchParams(location.search).get('deck')==='1'){/* MY DECKS from the menu: make and pick decks; PLAY goes to the menu's play screen */
    DB.ctx=STD_LEARN?'learn':'deck';$('stdBack').textContent='◂ MENU';$('stdBack').href='./index.html';
    $('stdStart').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();try{localStorage.setItem('184.menu.mode',JSON.stringify({mode:'standard',type:'normal'}))}catch(err){}location.href='./index.html#play'},true);
    if(STD_LEARN){stdLearnSetup();stdLearnDeck()}}
  else{const lv=new URLSearchParams(location.search).get('lv');if(lv&&/^(easy|normal|expert)$/.test(lv))$('stdLevel').value=lv}
  stdTipInit();stdLogInit();if(STD_LEARN&&STD_LEARN<9){stdLearnSetup();TUT.start(STD_LEARN)}else{stdOpenBuilder();if(/[?&]go=1(&|$)/.test(location.search))stdStartMatch()}}   // go=1: straight from the menu with the saved deck
//@@NEWGAME
async function newGame(){
 S.token++;clearInterval(S.timer);C.setSeed((Date.now()^Math.floor(Math.random()*1e9))|0);
 OBJ[0]={};OBJ[1]={};STD.fxNew.clear();STD.h9show=[false,false];STD.anim++;STD.g=C.newGame(STD.mine,STD.theirs,STD_CP?STD_CP.stage.mod:null);STD.openSlot=-1;STD.lastLog=[];STD.hist=[];STD.ctx=null;STD.rows=null;
 S.messUp=[false,false];S.phase='dealing';S.round=0;S.target=null;S.result=null;S.canPick=false;S.pickIdx=[null,null];S.history=[];S.playerObservations=[];S.difficulty='hard';S.dragId=null;S.animateHand.clear();S.nextDraws=[1,1];S.roundHpStart=[...STD.g.hp];S.kiantsBonus=null;S.slots=[[null,null,null],[null,null,null]];
resetStats();S.stats.fx=[0,0];S.stats.drawn=[0,0];
 $('difficultyStatus').textContent='STANDARD · '+(STD.level==='easy'?'EASY':STD.level==='normal'?'NORMAL':'EXPERT');
 $('comboCelebration').hidden=true;$('comboCelebration').innerHTML='';closeDiscardPile();$('overlay').hidden=true;$('stdBuilder').hidden=true;
 stdSync();renderHistory();renderPreviousRound();updateForfeitButton();stdFillHelp();
 {const token=S.token,mine=S.hand[0].slice(),theirs=S.hand[1].slice(),zone=$('hand').closest('.hand-zone');
  S.deck[0]=S.deck[0].concat(mine);S.deck[1]=S.deck[1].concat(theirs);S.hand=[[],[]];$('hand').innerHTML='';render();msg('Dealing the opening five cards…');if(zone)zone.classList.add('is-dealing');
  for(let i=0;i<Math.max(mine.length,theirs.length);i++){
   if(theirs[i]){S.hand[1].push(theirs[i]);S.deck[1]=S.deck[1].filter(x=>x!==theirs[i])}
   const card=mine[i];if(card){card.origin='hand';S.hand[0].push(card);S.deck[0]=S.deck[0].filter(x=>x!==card)}
   renderHud();if(card){renderHand();await animateDealtCard(card,token)}
   if(token!==S.token)return;await sleep(reducedMotion()?0:110);if(token!==S.token)return}
  if(zone)zone.classList.remove('is-dealing');stdSync()}
 await startRound(true);
}
//@@AIPLAY
function aiPlay(){
 const g=STD.g;
 STD.aiRow=STD.level==='easy'?C.randomRow(g,1):C.planExpert(g,1,STD.level==='normal'?4:12,7);
 S.slots[1]=STD.aiRow.map(c=>c<0?null:objOf(1,c));S.hand[1]=S.hand[1].filter(o=>!S.slots[1].includes(o));
}
//@@STARTROUND
async function startRound(first=false){document.querySelectorAll('.std-flytag').forEach(e=>e.remove());
 const g=STD.g;clearInterval(S.timer);S.round=g.round;S.phase='dealing';
 S.slots=[[null,null,null],[null,null,null]];S.target=null;S.result=null;S.canPick=false;S.pickIdx=[null,null];
 STD.openSlot=-1;stdSync();stdRuleHud();renderPreviousRound();render();
 if(g.over){stdGameOver();return}
 aiPlay();if(g.mod&&g.mod.show){const o=[0,1,2].filter(i=>S.slots[1][i]);if(o.length)STD.openSlot=o[Math.floor(Math.random()*o.length)]}
 S.duration=roundTime();S.deadline=Date.now()+S.duration*1000;S.phase='plan';
 $('clock').classList.remove('urgent');S.timer=setInterval(tick,150);render();tick();
 const lines=stdRuleLines(),wild=!!(g.mod&&g.mod.wild);const bt=wild?'':stdBanText();if(bt)lines.push({cls:'ai',html:esc(bt)});
 if(g.ban[1]&&!wild)lines.push({cls:'me',html:[0,1,2].filter(s=>g.ban[1]&(1<<s)).map(s=>C.SUIT_VI[s]).join(', ')+' is banned for the AI'});
 if(g.blocked[0]>=0&&!(wild&&g.ms.wild===2))lines.push({cls:'ai',html:'Your slot '+(g.blocked[0]+1)+' is locked this round'});
 if(g.blocked[1]>=0&&!(wild&&g.ms.wild===2))lines.push({cls:'me',html:'AI slot '+(g.blocked[1]+1)+' is locked this round'});
 if(lines.length)stdPanel('ROUND '+g.round,lines,{step:250,hold:g.mod&&g.round===1?3200:1800});
}
//@@REVEAL
async function reveal(timeout=false){
 if(S.phase!=='plan')return;S.phase='reveal';clearInterval(S.timer);S.target=null;render();
 document.querySelectorAll('.std-fxlog').forEach(e=>e.remove());
 const tok=S.token,g=STD.g;
 const rows=[S.slots[0].map(c=>c?intOf(c):-1),S.slots[1].map(c=>c?intOf(c):-1)];
 g.hand[0]=C.withoutRow(g.hand[0],rows[0]);g.hand[1]=C.withoutRow(g.hand[1],rows[1]);
 S.roundHpStart=[...S.hp];
 await sleep(300);if(tok!==S.token)return;
 for(let i=0;i<3;i++)if(S.slots[1][i])$('slot1'+i).innerHTML=cardHTML(S.slots[1][i]);
 const out=C.outcomes(rows),gen=++STD.anim;
 STD.h9show=[0,1].map(p=>rows[p].includes(9)&&!!(g.active[p]&C.bit(9))&&!g.h9[p]);   // only an effect (Tier 3) Hammer 9 gets the USED / LOST tag
 const pill=(i,w,direct,d)=>{const v=$('vs'+i);v.className='versus '+(w===0?'me':w===1?'ai':'tie');v.innerHTML=`<span class="pill">${w<0?'Tie':(direct?'Direct hit ':w===0?'Deals ':'Received ')+d}</span>`};
 // Slot by slot (1 -> 3): the clash decides the slot, then that slot's effects fire at once (winner first, loser second) before the next slot clashes.
 // A dry run tells which cards will fire, so the TRIGGERED tag can show at the clash.
 const seed0=C.getSeed(),dry=C.clone(g);dry.log=[];C.resolve(dry,rows);C.setSeed(seed0);
 const fired=[[false,false,false],[false,false,false]];
 for(const e of dry.log)if(e.slot>=0&&!e.sys&&rows[e.p][e.slot]===e.c&&!/effect lost/.test(e.t))fired[e.p][e.slot]=true;
 let shown=-1;const told=[0,0,0],spent=[false,false,false];
 const slotOf=log=>{const r=log.map(e=>e.slot);for(let k=r.length-1;k>=0;k--)if(r[k]<0)r[k]=k+1<r.length?r[k+1]:Math.max(0,shown);return r};
 const present=async(t,upto,fin)=>{
  const log=t.log||[],where=slotOf(log);
  for(let i=0;i<=upto;i++){
   const r=out[i],a=S.slots[0][i],b=S.slots[1][i];
   if(i>shown){shown=i;if(r){
    const result={w:r[0],dmg:r[1],dbl:!!(a&&b&&a.suit!==b.suit&&a.n===b.n),direct:!(a&&b)};
    if(a&&b)await animateClash(i,result,tok,a,b);else await animateDirectHit(result.w,i,a||b,result.dmg,tok);
    if(tok!==S.token)return;
    pill(i,result.w,result.direct,result.dmg);
    if(result.w===0){$('slot0'+i).querySelector('.card')?.classList.add('win');$('slot1'+i).querySelector('.card')?.classList.add('lose')}
    else if(result.w===1){$('slot1'+i).querySelector('.card')?.classList.add('win');$('slot0'+i).querySelector('.card')?.classList.add('lose')}
    await sleep(reducedMotion()?80:260);if(tok!==S.token)return}}
   const ents=log.filter((e,k)=>where[k]===i).slice(told[i]);
   if(ents.length){told[i]+=ents.length;
    // one card's effect at a time: the slot winner's effect plays out fully (tag, moves, notice), then the loser's
    const groups=[];for(const e of ents){const last=groups[groups.length-1];if(last&&(last.p===e.p||e.sys))last.list.push(e);else groups.push({p:e.p,list:[e]})}
    for(const gr of groups){
     const p=gr.p,sl=$('slot'+p+i);if(fired[p]&&fired[p][i]&&sl&&!sl.querySelector('.fx-trig')){const m=document.createElement('span');m.className='fx-trig';m.textContent='TRIGGERED';sl.appendChild(m);stdStarBurst(sl.querySelector('.card'),C.tier(rows[p][i])+1)}
     const moves=(async()=>{for(const e of gr.list)if(e.mv)await stdPlayMoves(e.mv,gen,tok)})();
     const skipped=await stdToast(i,gr.list.map(stdLine),2700);if(tok!==S.token)return;
     if(!skipped)await moves;if(tok!==S.token)return}}
   for(let p=0;p<2;p++)if(fired[p][i]&&(fin||i<upto)){const sl=$('slot'+p+i);if(sl&&!sl.querySelector('.fx-trig')){const m=document.createElement('span');m.className='fx-trig';m.textContent='TRIGGERED';sl.appendChild(m)}}
   if(r&&r[0]>=0&&t.slotDmg&&t.slotDmg[i]!==r[1])pill(i,r[0],!(a&&b),t.slotDmg[i]);
   if(!spent[i]&&(fin||i<upto)){spent[i]=true;for(let p=0;p<2;p++)if(rows[p][i]===9&&STD.h9show[p]){await stdH9Spend($('slot'+p+i),fired[p][i]);if(tok!==S.token)return}}   // Kéo 5 / Kéo 3 changed this slot's damage
  }};
 const {t,ctx}=await stdResolve(rows,part=>present(part,part.curSlot<0?0:part.curSlot));if(tok!==S.token)return;
 await present(t,2,true);if(tok!==S.token)return;
 // After slot 3 is done, the total damage dealt / taken of the round is applied.
 const log=t.log||[];t.log=null;STD.g=t;STD.ctx=ctx;STD.rows=rows;STD.lastLog=log.slice();stdLogPush(S.round,log,{deal:ctx.dmg[1],take:ctx.dmg[0],heal:[ctx.heal[0],ctx.heal[1]],hp:[Math.max(0,t.hp[0]),Math.max(0,t.hp[1])]});stdLogStat(S.round);
 STD.anim++;for(const c of t.hand[0])if(!g.hand[0].includes(c)){STD.fxNew.add(c);objOf(0,c).origin='new'}stdSyncCards();renderHud();renderHand();
 if(ctx.sweep>=0)msg('⚡ PERFECT SWEEP — +5 BONUS DAMAGE!');
 const before=[S.hp[0],S.hp[1]];const wave=!!(t.ms&&t.ms.ev.includes('wave'));S.hp=[t.hp[0],wave?0:t.hp[1]];renderHud();
 try{recordRound(ctx.wins,out.map((r,i)=>{const a=S.slots[0][i],b=S.slots[1][i];return {w:r[0],dmg:r[1],dbl:!!(a&&b&&a.suit!==b.suit&&a.n===b.n),direct:!(a&&b)}}),ctx.winner,ctx.sweep>=0);const st=S.stats;if(st&&st.fx)for(let p=0;p<2;p++){st.fx[p]+=fired[p].filter(Boolean).length;st.drawn[p]=t.drawnN[p]}}catch(e){}
 for(let p=0;p<2;p++)if(ctx.dmg[p]>0)animateHpHit(p,ctx.dmg[p],before[p]);
 S.history.push({round:S.round,cards:S.slots[1].map(c=>c?{suit:c.suit,n:c.n}:null),playerCards:S.slots[0].map(c=>c?{suit:c.suit,n:c.n}:null),oppWins:ctx.wins[0],myWins:ctx.wins[1],oppDealt:ctx.dmg[1],myDealt:ctx.dmg[0]});
 renderHistory();renderPreviousRound();
 await sleep(reducedMotion()?150:700);if(tok!==S.token)return;
 if(wave){S.hp[1]=t.hp[1];renderHud();await stdPanel('ENEMY DOWN!',[{cls:'ai',html:esc(stdEvText('wave'))}],{step:200,hold:1700});if(tok!==S.token)return}
 if(TUT.on){TUT.stdDone(ctx,log);return}
 if(ctx.combo.pack>=0){const desc=ctx.combo.pack===0?'You won the round with three sevens — instant victory!':'AI won the round with three sevens — instant victory!';if(!await stdJackpot(ctx.combo.pack,S.token))return;stdGameOver();return}
 if(t.over){stdGameOver();return}
 if(ctx.combo.zero>=0){const w=ctx.combo.zero;S.pendingZero={w,t:1-w,s:t.nextBlocked[1-w]}}
 for(let p=0;p<2;p++){if(ctx.combo.charge[p]){if(!await flashCombo('charge',S.token))return}if(ctx.combo.messup[p]){if(!await flashCombo('messup',S.token))return}}
 S.phase='discard';S.result={wins:ctx.wins,winner:ctx.winner,bothPick:ctx.bothPick};S.pickIdx=[null,null];
 S.canPick=(ctx.winner===0||ctx.bothPick)&&S.slots[0].some(Boolean);
 S.discardDeadline=Date.now()+S.discardDuration*1000;clearInterval(S.timer);S.timer=setInterval(tick,150);$('clock').classList.remove('urgent');
 markDiscards();updateButton();if(S.canPick)tick();else{await stdLossDiscard(ctx,tok);if(tok!==S.token)return;completeDiscardSelection(false)}
}
//@@FINISHROUND
/* an active Scissors 1 that is chosen for discard goes back to the hand */
function discardReturns(i){const c=S.slots[0][i],S1=C.parse('S1');return !!c&&intOf(c)===S1&&STD.ctx.on[0]&&!!(STD.g.active[0]&C.bit(S1))}
async function finishRound(){if(S.phase!=='discard'||S.canPick)return;clearInterval(S.timer);
 const g=STD.g,tok=S.token;g.log=[];
 const myPick=S.pickIdx[0]!==null&&S.pickIdx[0]!==undefined&&S.slots[0][S.pickIdx[0]]?intOf(S.slots[0][S.pickIdx[0]]):null;
 const res=C.finishRound(g,STD.rows,STD.ctx,(gg,p,played,on)=>p===0&&myPick!==null&&played.includes(myPick)?myPick:C.chooseDiscardSmart(gg,p,played,on),[STD.lossPick,null]);STD.lossPick=null;
 const log=g.log;g.log=null;
 S.animateHand.clear();
 for(const c of g.hand[0]){const o=objOf(0,c);o.origin=res.drawn[0].includes(c)||STD.fxNew.has(c)?'new':STD.rows[0].includes(c)?'returned':'hand';if(o.origin!=='hand')S.animateHand.add(o.id)}
 for(const c of res.drawn[0])S.animateHand.delete(objOf(0,c).id);
 STD.fxNew.clear();STD.h9show=[false,false];S.slots=[[null,null,null],[null,null,null]];S.phase='dealing';stdSync();render();
 if(window.DiscardFX&&log.some(e=>e.p===1&&/^Discarded after/.test(e.t)))DiscardFX.foe();
 for(const c of res.drawn[0]){if(!g.hand[0].includes(c))continue;await animateDealtCard(objOf(0,c),tok);if(tok!==S.token)return}
 for(const e of log){const lim=/^Over 10/.test(e.t);if(!lim&&!/^No card played/.test(e.t))continue;await animateHandLimit(e.p,e.p===0?objOf(0,e.c):null,tok,lim?'HAND LIMIT 10':'NO CARD PLAYED');if(tok!==S.token)return}
 const lines=log.filter(e=>e.p===0||!e.sys||/MESS UP/.test(e.t)).map(e=>e.p===1&&e.sys?{cls:'ai',html:'<b>AI</b> '+esc(e.t)}:stdLine(e));
 STD.lastLog=STD.lastLog.concat(log.filter(e=>e.p===0||!e.sys));stdLogPush(g.round-1,log);stdLogStat(g.round-1);
 if(lines.length){await stdPanel('END OF ROUND',lines,{step:300,hold:1400});if(tok!==S.token)return}
 startRound(false)}

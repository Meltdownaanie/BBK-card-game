# Builds demo-000.html: the real Classic board (copy of index.html) plus fx-zero.js and a demo bar.
import re,sys
s=open('index.html',encoding='utf-8').read()
demo=r"""
<script src="./fx-zero.js?v=demo17"></script>
<script src="./fx-zero-notes.js?v=demo17"></script>
<style>
#zDemo{position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:200;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;width:min(96vw,460px);padding:8px;background:#1c1533ee;border:3px solid #0c0614;border-radius:12px;box-shadow:0 4px 0 #0c0614}
#zDemo button{flex:1 1 22%;}#zDemo button.zs{flex:1 1 22%;min-height:34px}#zDemo button.zs.on{background:#ffcf33}#zDemo button{min-height:40px;padding:4px 6px;border-radius:9px;border:2px solid #0c0614;background:#ffcf33;color:#1b0d22;font:400 11px/1.1 '184 Pixel',var(--pf),monospace;box-shadow:0 3px 0 #0c0614;cursor:pointer}
#zDemo button.alt{background:#6fe3ff}#zDemo button.ghost{background:#c8b8f0}
#zDemo button:disabled{opacity:.5}
#zDemo p{flex-basis:100%;margin:0;text-align:center;color:#efe6ff;font:400 10px/1.3 '184 Pixel',var(--pf),monospace;letter-spacing:.06em}
</style>
<div id="zDemo" hidden><p>DEMO · 000 FATE SEALED</p><button id="zYou">▶ YOU 000</button><button id="zAi" class="alt">▶ AI 000</button><button id="zLock" class="ghost">LOCKED SLOT</button><button id="zBlock" class="alt">▶ BLOCK (EFFECT)</button><button id="zUnlock" class="ghost">▶ UNLOCK</button></div>
<script>
(function(){
const G=()=>window.__G;const renderSlots=()=>G().renderSlots(),msg=t=>G().msg(t);
const C=(suit,n,id)=>({id:'z'+id,suit,n});
let busy=false,last={target:1,slot:1};
function setBoard(winner){const S=G().S;
 clearInterval(S.timer);S.token++;S.phase='reveal';S.blocked=[null,null];S.nextBlocked=[null,null];S.endgameBlocked=[];
 const zeros=[C('hammer',0,1),C('paper',0,2),C('scissors',0,3)],other=[C('scissors',4,4),C('hammer',6,5),C('paper',2,6)];
 S.slots[winner]=zeros;S.slots[1-winner]=other;
 document.querySelectorAll('.slot').forEach(s=>s.classList.remove('zfx-new','win','lose'));
 S.phase='idle';renderSlots();S.phase='reveal';renderSlots();try{msg('ROUND WON — three zeros!')}catch(e){}
}
async function play(winner){
 if(busy)return;busy=true;btns(true);
 setBoard(winner);
 for(let i=0;i<3;i++){document.querySelector('#slot'+winner+i+' .card')?.classList.add('win');document.querySelector('#slot'+(1-winner)+i+' .card')?.classList.add('lose')}
 msg(winner===0?'You won the round 3–0 with 0 · 0 · 0. Round over.':'AI won the round 3–0 with 0 · 0 · 0. Round over.');
 await new Promise(r=>setTimeout(r,1300));
 document.querySelectorAll('.slot .card').forEach(c=>c.classList.remove('win','lose'));
 const target=1-winner,slot=Math.floor(Math.random()*3);last={target,slot};
 await zeroLockFX(winner,target,slot,winner===0);
 showLock();busy=false;btns(false);
}
function showLock(){const S=G().S;
 clearInterval(S.timer);S.token++;S.phase='plan';S.endgameBlocked=[];
 S.slots=[[null,null,null],[null,null,null]];S.blocked=[null,null];S.blocked[last.target]=last.slot;
 renderSlots();const el=document.getElementById('slot'+last.target+last.slot);el.classList.add('zfx-new');setTimeout(()=>el.classList.remove('zfx-new'),600);
 try{msg('Next round: '+(last.target===1?'AI':'your')+' slot '+(last.slot+1)+' is locked.')}catch(e){}
}
function btns(d){['zYou','zAi','zLock','zBlock','zUnlock'].forEach(id=>document.getElementById(id).disabled=d);document.querySelectorAll('#zDemo .zs').forEach(b=>b.disabled=d)}
document.getElementById('zYou').onclick=()=>play(0);
document.getElementById('zAi').onclick=()=>play(1);
document.getElementById('zLock').onclick=()=>{if(!busy)showLock()};
document.getElementById('zBlock').onclick=async()=>{if(busy)return;busy=true;btns(true);const S=G().S;clearInterval(S.timer);S.token++;S.phase='plan';S.slots=[[null,null,null],[null,null,null]];S.blocked=[null,null];renderSlots();
 const slot=Math.floor(Math.random()*3);last={target:1,slot};msg('A card effect blocks AI slot '+(slot+1)+'.');await chainLockFX(1,slot);S.blocked=[null,slot];renderSlots();busy=false;btns(false)};
document.getElementById('zUnlock').onclick=async()=>{if(busy)return;busy=true;btns(true);const S=G().S;if(S.blocked[last.target]===null)showLock(),await new Promise(r=>setTimeout(r,700));
 S.blocked=[null,null];renderSlots();msg('Round 2: the chains break, slot '+(last.slot+1)+' is open again.');await zeroUnlockFX(last.target,last.slot);busy=false;btns(false)};

window.addEventListener('load',()=>{setTimeout(()=>{document.getElementById('menuAI').click();
 setTimeout(()=>{document.getElementById('zDemo').hidden=false;setBoard(0);setTimeout(()=>play(0),700)},1400)},400)});
})();
</script>
"""
k=s.index('const S={');k=s.index('\n',k)
s=s[:k]+'\nwindow.__G={get S(){return S},renderSlots:()=>renderSlots(),msg:t=>msg(t)};'+s[k:]
i=s.rindex('</body>')
s=s[:i]+demo+s[i:]
s=s.replace('<title>','<title>DEMO 000 · ',1)
assert "'🔒 '+(i+1)" in s
s=s.replace("'🔒 '+(i+1)","'LOCKED'")
open('demo-000.html','w',encoding='utf-8').write(s)
print('ok')

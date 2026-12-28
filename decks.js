/* 184 · the player's saved Standard decks (this device). Needs std-core.js. A deck = {id, name, cards:[0..29]} where cards are the ones with their effect on.
   Every deck kept here is always valid: anything over the tier limits is trimmed on load and on save. */
(function(){'use strict';
const X=window.Std184;if(!X||window.Decks184)return;
const KEY='184.decks.v1',OLD='bbk.std.deck.v1',MAX=20,LEN=18;
const STYLES=[['Hammer 9 core','LONG GAME','Win with Hammer 9 early. +10 damage and +10 heal every round after.'],['Card draw','CARD DRAW','Draw more cards than the enemy. Paper 7 turns them into damage.'],['Discard counter','DISCARD','Discard cards to raise your counter, then hit hard.'],['Control / heal','CONTROL','Ban suits, block effects and heal back up.'],['Combo 7 7 7','SEVENS','Search and draw toward your 7s.']]
 .map(([k,name,info])=>({name,info,cards:X.PRESETS[k].map(X.parse)}));
const uniq=l=>[...new Set((Array.isArray(l)?l:[]).filter(c=>Number.isInteger(c)&&c>=0&&c<30))];
function fit(l){l=uniq(l);for(let t=2;t>=0;t--)while(l.filter(c=>X.tier(c)===t).length>X.limits(l)[t])l.splice(l.map(X.tier).lastIndexOf(t),1);return l}
const clean=n=>String(n||'').replace(/\s+/g,' ').trim().slice(0,LEN).toUpperCase();
const mkId=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const same=(a,b)=>a.length===b.length&&a.every(c=>b.includes(c));
let mem=null;
function load(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){d=mem}
 if(!d||!Array.isArray(d.list)||!d.list.length){let old=null;try{old=JSON.parse(localStorage.getItem(OLD)||'null')}catch(e){}
  const cards=Array.isArray(old)&&X.validDeck(old)?uniq(old):STYLES[0].cards.slice(),s=STYLES.find(s=>same(s.cards,cards));d={list:[{id:mkId(),name:s?s.name:'MY DECK',cards}]};d.active=d.list[0].id;return put(d)}
 d.list=d.list.filter(k=>k&&k.id).map(k=>({id:String(k.id),name:clean(k.name)||'MY DECK',cards:fit(k.cards)}));if(!d.list.some(k=>k.id===d.active))d.active=d.list[0].id;return d}
function put(d){mem=d;const a=d.list.find(k=>k.id===d.active)||d.list[0];try{localStorage.setItem(KEY,JSON.stringify(d));localStorage.setItem(OLD,JSON.stringify(a.cards))}catch(e){}return d}
function unique(name,skip){name=clean(name)||'MY DECK';const has=n=>load().list.some(k=>k.id!==skip&&k.name===n);if(!has(name))return name;const base=name.replace(/ \d+$/,'');for(let i=2;;i++){const n=base.slice(0,LEN-1-String(i).length)+' '+i;if(!has(n))return n}}
window.Decks184={MAX,LEN,STYLES,fit,same,
 all:()=>load().list,activeId:()=>load().active,active(){const d=load();return d.list.find(k=>k.id===d.active)},get:id=>load().list.find(k=>k.id===id)||null,
 use(id){const d=load();if(d.list.some(k=>k.id===id)){d.active=id;put(d)}},
 step(n){const d=load(),i=d.list.findIndex(k=>k.id===d.active);d.active=d.list[(i+n+d.list.length)%d.list.length].id;put(d)},
 add(name,cards){const d=load();if(d.list.length>=MAX)return null;const k={id:mkId(),name:unique(name),cards:fit(cards)};d.list.unshift(k);d.active=k.id;put(d);return k},
 save(id,p){const d=load(),k=d.list.find(x=>x.id===id);if(!k)return null;if(p.cards)k.cards=fit(p.cards);if(p.name!==undefined&&clean(p.name))k.name=unique(p.name,id);put(d);return k},
 remove(id){const d=load(),i=d.list.findIndex(k=>k.id===id);if(i<0||d.list.length<2)return null;const [k]=d.list.splice(i,1),was=d.active===id;if(was)d.active=d.list[Math.min(i,d.list.length-1)].id;put(d);return {deck:k,i,was}},
 restore(r){const d=load();d.list.splice(r.i,0,r.deck);if(r.was)d.active=r.deck.id;put(d)},
 /* complete a deck around the cards already picked: follow the ready-made deck that shares most with them, then the next closest */
 fill(cards,allow){let l=fit(cards);const w=[1,2,4],sc=s=>s.cards.reduce((n,c)=>n+(l.includes(c)?w[X.tier(c)]:0),0),order=STYLES.map((s,i)=>[sc(s),-i,s]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]).flatMap(x=>x[2].cards).concat([...Array(30).keys()]);
  for(const t of [0,1,2])for(const c of order)if(X.tier(c)===t&&!l.includes(c)&&(!allow||allow(c))&&X.validDeck([...l,c]))l.push(c);return l}};
})();

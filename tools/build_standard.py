#!/usr/bin/env python3
"""Builds standard.html (Standard mode page) from index.html + tools/standard-patch.js.
The Classic page (index.html) is not modified. Run from the repo root: python3 tools/build_standard.py"""
import re, sys, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
patch = open(os.path.join(root, 'tools', 'standard-patch.js'), encoding='utf-8').read()
sec = {m.group(1): m.group(2).strip('\n') + '\n' for m in re.finditer(r'//@@(\w+)\n(.*?)(?=\n//@@|\Z)', patch, re.S)}

# the Classic-only add-on (Standard has its own copy of these features)
s = re.sub(r'\n<link rel="stylesheet" href="./classic-plus\.css[^"]*">', '', s)
s = re.sub(r'//@@CLASSIC_PLUS_BEGIN.*?//@@CLASSIC_PLUS_END\n', '', s, flags=re.S)
assert 'classic-plus' not in s

def cut(start, end, new):
    global s
    a = s.index(start); b = s.index(end, a)
    assert s.count(start) == 1, start
    s = s[:a] + new + s[b:]

def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (old[:70], s.count(old))
    s = s.replace(old, new)

cut('async function newGame(){', '// The AI uses only its cards', sec['HELPERS'] + sec['NEWGAME'])
cut('function aiPlay(){', 'async function startRound(', sec['AIPLAY'])
cut('async function startRound(first=false){', 'function tick(){', sec['STARTROUND'])
cut('async function reveal(timeout=false){', 'function markDiscards(){', sec['REVEAL'])
cut('async function finishRound(){', 'function canForfeit(){', sec['FINISHROUND'])

# cards: star + tooltip on effect cards
rep('class="card ${c.suit} ${extra}" data-id="${c.id}" aria-label="${cardName(c)}"><span class="number">',
    'class="card ${c.suit} ${extra} ${stdCls(c)}" data-id="${c.id}" aria-label="${cardName(c)}" title="${stdTitle(c)}">${stdStar(c)}<span class="number">')
rep("a?(S.phase==='plan'?'<div class=\"card back\"", "a?(S.phase==='plan'&&STD.openSlot!==i?'<div class=\"card back\"")   # campaign OPEN CARD
rep("$('round').textContent=Math.max(1,S.round);", "$('round').textContent=Math.max(1,S.round);stdRuleHud();")
# bans: banned suits cannot be placed and do not count as playable
rep('function requiredCards(p){return Math.min(openSlots(p).length,S.hand[p].length+playedCards(p))}',
    'function requiredCards(p){return Math.min(openSlots(p).length,S.hand[p].filter(c=>!stdBanned(p,c)).length+playedCards(p))}')
rep("function placeCard(id,i){", "function placeCard(id,i){{const c0=S.hand[0].find(x=>x.id===id);if(c0&&stdBanned(0,c0)){stdPanel('BANNED',[{cls:'ai',html:esc(stdBanText())}],{step:100,hold:1100});return false}}")
rep(";updateHandSwipe();fitManyHand()}", ";updateHandSwipe();fitManyHand();stdAfterHand()}")
rep("function renderHud(){", "function renderHud(){try{stdHud()}catch(e){}")
rep("Each player starts with 100 HP.", "Each player starts with 150 HP.")
# match stats: two Standard tiles (effects triggered, cards drawn)
rep("tile('W-L-T',`${st.rw[0]}-${st.rw[1]}-${st.ties}`)+tile('BIGGEST HIT',st.best[0])+", "tile('W-L-T',`${st.rw[0]}-${st.rw[1]}-${st.ties}`)+tile('BIGGEST HIT',st.best[0])+(st.fx?tile('EFFECTS',st.fx[0])+tile('EFFECT DRAWS',st.drawn[0]):'')+")
# Standard HP is 150: the bar and the low-HP alerts work on the share of 150
rep("const hp=Math.max(0,S.hp[p]);$('hp'+p).innerHTML=hp+' <small>HP</small>';", "const hp=Math.max(0,S.hp[p]),pc=Math.min(100,Math.round(hp*100/(STD.g?window.Std184.maxHp(STD.g,p):150)));$('hp'+p).innerHTML=hp+' <small>HP</small>';")
rep("fill.style.width=hp+'%';bar.classList.toggle('low',hp<=30);", "fill.style.width=pc+'%';bar.classList.toggle('low',pc<=30);")
rep("hud.classList.add(hpAlertClass(hp));hud.dataset.low=hp>0&&hp<=10?'10':hp>0&&hp<=20?'20':hp>0&&hp<=50?'50':'';", "hud.classList.add(hpAlertClass(pc));hud.dataset.low=hp>0&&pc<=10?'10':hp>0&&pc<=20?'20':hp>0&&pc<=50?'50':'';")
rep("function showMenu(){", "function showMenu(){stdOpenBuilder();return;")
rep("'Round won · tap one of your played cards to discard it'", "'Round won · double-tap a played card to discard it'")
rep("  if(n===0&&locked.length)return", "  if(n===0&&stdBanText())return stdBanText();\n  if(n===0&&locked.length)return")
# start-up
a = s.rindex("})();\n</script>", 0, s.index("document.getElementById('menuBoard')"))
s = s[:a] + "stdInit();\n" + s[a:]
# page chrome
rep('<title>184 — Tactical Card Duel</title>', '<title>184 — Standard</title>')
rep('<script src="./bot-brain.js', '<script src="./std-core.js?v=20261228a"></script>\n<script src="./stages.js?v=1"></script>\n<script src="./decks.js?v=1"></script>\n<script src="./bot-brain.js')
html = '''<div class="overlay std-builder" id="stdBuilder" hidden><section class="std-panel" role="dialog" aria-modal="true" aria-labelledby="stdTitle">
 <h2 id="stdTitle">MY DECKS</h2><p class="db-sub" id="dbSub"></p>
 <div id="dbBody"></div>
 <div class="std-step std-opp"><h3 class="std-sh">YOUR OPPONENT</h3>
  <div class="std-seg" id="stdLevelSeg" role="radiogroup" aria-label="AI level"><button type="button" data-lv="easy" role="radio"><b>EASY</b><small>Plays at random</small></button><button type="button" data-lv="normal" role="radio"><b>NORMAL</b><small>Picks strong cards</small></button><button type="button" data-lv="expert" role="radio"><b>EXPERT</b><small>Reads your hand</small></button></div>
  <label class="std-ailab">AI deck <select id="stdAi" aria-label="AI deck"></select></label>
  <select id="stdLevel" aria-label="Level" hidden><option value="expert">EXPERT</option><option value="normal">NORMAL</option><option value="easy">EASY</option></select></div>
 <div class="std-demo" hidden><span>777 DEMO</span><button type="button" id="stdDemoMe">YOU WIN</button><button type="button" id="stdDemoAi">AI WINS</button></div><div class="std-bar"><a href="./index.html" class="std-back" id="stdBack">◂ MENU</a><button type="button" class="std-back" id="dbBack" data-a="back" hidden>◂ MY DECKS</button><span id="stdCount"></span><button type="button" class="std-back" id="dbFill" data-a="fill" hidden>FILL THE REST</button><button type="button" id="dbNext" class="primary" data-a="next" hidden>NEXT ▶</button><button type="button" id="stdStart" class="primary">▶ PLAY</button></div>
<div id="dbToast" class="db-toast" role="status" hidden></div><div id="dbSwap" class="db-swapv" hidden></div>
</section></div>
<div class="overlay std-modal" id="stdModal" hidden><section class="std-modal-box" role="dialog" aria-modal="true"></section><button type="button" class="std-unpeek" id="stdUnpeek">▴ BACK TO CHOICE</button></div>
<div class="overlay std-modal std-logov" id="stdLog" hidden><section class="std-modal-box" role="dialog" aria-modal="true" aria-labelledby="stdLogTitle"><div class="std-log-h"><h3 id="stdLogTitle">EFFECT LOG</h3><button type="button" id="stdLogClose" aria-label="Close">✕</button></div><div id="stdLogBody"></div></section></div>
'''
rep('<div id="forfeitOverlay"', html + '<div id="forfeitOverlay"')
css = open(os.path.join(root, 'tools', 'standard.css'), encoding='utf-8').read()
assert css.count('{') == css.count('}'), 'standard.css: unbalanced braces'
rep('</head><body>', '<style id="std-style">\n' + css + '</style>\n</head><body>')
open(os.path.join(root, 'standard.html'), 'w', encoding='utf-8').write(s)
print('standard.html written', len(s))

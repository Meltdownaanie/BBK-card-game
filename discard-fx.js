/* The discard animation, the same one in Classic, Standard and Online: the card lifts with a red edge and the word DISCARD,
   then flies in an arc into the discard pile, face readable all the way. The opponent's card flies face down: which card it was stays secret. */
(function () {
  const rm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  /* o: from (element), to (element), back (show a card back), label, good (returns to the hand instead), hide (hide `from` while it flies) */
  async function fly(o) {
    const { from, to } = o; if (!from || !to) return;
    let a = from.getBoundingClientRect(); const b = to.getBoundingClientRect(); if (!a.width || !b.width) return;
    if (o.back) a = { left: Math.max(6, a.left + a.width / 2 - 25), top: Math.max(34, a.top + a.height / 2 - 34), width: 50, height: 69 };
    const arc = o.back ? 34 : -46, quick = from.dataset && from.dataset.shown === '1';   // quick: a lost round has already shown the card with its DISCARD tag
    let el;
    if (o.back) { el = document.createElement('div'); el.innerHTML = '<div class="mu-back"></div>'; }
    else {
      el = from.cloneNode(true); el.removeAttribute('id'); el.removeAttribute('data-id'); el.disabled = true;
      el.classList.remove('discarded', 'pick', 'tap1', 'win', 'lose', 'std-lossdisc', 'std-keep'); el.querySelectorAll('.fx-trig').forEach((x) => x.remove());
    }
    el.classList.add('dc-flight'); if (o.good) el.classList.add('good'); el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;margin:0;z-index:1000;pointer-events:none`;
    document.body.appendChild(el); if (o.hide) from.style.visibility = 'hidden';
    const tag = document.createElement('div'); tag.className = 'dc-tag' + (o.good ? ' good' : ''); tag.textContent = o.label || 'DISCARD';
    tag.style.left = Math.max(56, Math.min(innerWidth - 56, a.left + a.width / 2)) + 'px'; tag.style.top = (a.top - 14) + 'px'; if (!quick) document.body.appendChild(tag);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), sc = Math.max(.3, Math.min(1, b.width / a.width)), dir = dx < 0 ? -1 : 1;
    try {
      if (rm()) { await wait(450); }
      else {
        await el.animate([{ transform: 'none' }, { transform: 'translateY(-12px) scale(1.12) rotate(-4deg)', offset: .35 }, { transform: 'translateY(-12px) scale(1.12) rotate(4deg)', offset: .65 }, { transform: 'translateY(-12px) scale(1.12)' }], { duration: quick ? 160 : 380, easing: 'ease-out', fill: 'forwards' }).finished;
        tag.classList.add('off');
        await el.animate([{ transform: 'translate(0,-12px) scale(1.12)', easing: 'ease-in' },
          { transform: `translate(${dx * .45}px,${dy * .45 + arc}px) scale(${(1.12 + sc) / 2}) rotate(${dir * 14}deg)`, offset: .5, easing: 'ease-in' },
          { transform: `translate(${dx}px,${dy}px) scale(${sc}) rotate(${dir * 6}deg)` }], { duration: 560, fill: 'forwards' }).finished;
      }
    } catch (e) {}
    el.remove(); tag.remove();
    if (!o.good) { to.classList.remove('dc-hit'); void to.offsetWidth; to.classList.add('dc-hit'); setTimeout(() => to.classList.remove('dc-hit'), 460); }
  }
  const pile = (p) => document.querySelector(p === 0 ? '#openDiscard .pile' : '.enemy-hud .discard-counter .pile');
  window.DiscardFX = {
    mine: (el, back) => fly({ from: el, to: back ? document.getElementById('hand') : pile(0), hide: true, good: !!back, label: back ? 'BACK TO HAND' : 'DISCARD' }),
    foe: () => fly({ from: document.getElementById('oppHandCount') || document.querySelector('.enemy-hud'), to: pile(1), back: true }),   // from the hand counter, never from a slot: the slot would give the card away
  };
})();

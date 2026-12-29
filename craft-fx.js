/* Craft and uncraft animations (campaign.html). Pixel particles on one canvas, the card itself is the game's own card.
   CraftFX.craft({tier, front, from, stars, kind, onStar, land}) : stars fly from the wallet into a face-down card, it charges, flips and bursts,
     then moves onto land() (the card in the result box). With `cards` (html of the melted cards) those circle and melt into it instead of stars. Tap or press a key to skip. CraftFX.uncraft({tier, from, to, stars, onStar}). */
(function () {
  const COL = [['#4da6ff', '#a9d6ff', '#1f5fae'], ['#b57bff', '#e2c8ff', '#6a35b0'], ['#ffd34d', '#fff3b8', '#c98a12']];
  const TIME = [{ fly: 800, charge: 500 }, { fly: 850, charge: 900 }, { fly: 900, charge: 1500 }];
  const STAR = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'];
  const rm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a), mid = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  let busy = false;
  function layer(cls) {
    const o = document.createElement('div'); o.className = 'cfx ' + cls; o.setAttribute('aria-hidden', 'true'); o.innerHTML = '<div class="cfx-rays"></div><canvas></canvas>'; document.body.appendChild(o);
    const cv = o.querySelector('canvas'), d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; const g = cv.getContext('2d'); g.scale(d, d);
    return { o, g, stars: [], bits: [], rings: [] };
  }
  function star(g, x, y, p, c) { g.fillStyle = c; x = Math.round(x - p * 3.5); y = Math.round(y - p * 3.5); for (let r = 0; r < 7; r++) for (let k = 0; k < 7; k++) if (STAR[r][k] === '#') g.fillRect(x + k * p, y + r * p, p, p); }
  function draw(L, now, dt) {
    const g = L.g; g.clearRect(0, 0, innerWidth, innerHeight);
    for (const s of L.stars) {
      if (s.done || now < s.t0) continue; const k = Math.min(1, (now - s.t0) / s.d), e = k * k * (3 - 2 * k), q = 1 - e;
      const x = q * q * s.a.x + 2 * q * e * s.m.x + e * e * s.b.x, y = q * q * s.a.y + 2 * q * e * s.m.y + e * e * s.b.y;
      if (!s.out) { s.out = true; if (s.start) s.start(); }
      if (Math.random() < .5) L.bits.push({ x, y, vx: rnd(-20, 20), vy: rnd(-10, 40), l: .35, m: .35, s: 3, c: s.c[1] });
      star(g, x, y, s.p, s.c[0]); if (k >= 1) { s.done = true; if (s.end) s.end(); }
    }
    for (const r of L.rings) { r.t += dt; const k = r.t / r.d; if (k >= 1) continue; g.globalAlpha = 1 - k; g.fillStyle = r.c; const R = r.r * (1 - Math.pow(1 - k, 3)), n = 40; for (let i = 0; i < n; i++) { const a = i / n * 6.283; g.fillRect(Math.round(r.x + Math.cos(a) * R), Math.round(r.y + Math.sin(a) * R), 7, 7); } g.globalAlpha = 1; }
    L.bits = L.bits.filter((b) => (b.l -= dt) > 0);
    for (const b of L.bits) { b.vy += (b.g || 0) * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.globalAlpha = Math.min(1, b.l / b.m * 1.8); g.fillStyle = b.c; g.fillRect(Math.round(b.x / 2) * 2, Math.round(b.y / 2) * 2, b.s, b.s); }
    g.globalAlpha = 1;
  }
  function burst(L, x, y, n, cs, v, grav) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), s = rnd(v * .2, v), l = rnd(.5, 1.2); L.bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .25, g: grav, l, m: l, s: [4, 6, 8, 10][i % 4], c: cs[i % cs.length] }); } }
  function loop(L) { let last = performance.now(); (function f(now) { if (L.end) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (L.tick) L.tick(now, dt); draw(L, now, dt); requestAnimationFrame(f); })(last); }
  const ended = (a) => a.finished.catch(() => {});

  async function craft(o) {
    if (busy || rm()) { for (let i = 0; i < o.stars; i++) o.onStar && o.onStar(); return; }
    busy = true; const T = TIME[o.tier], C = COL[o.tier], L = layer('t' + (o.tier + 1)), W = innerWidth, H = innerHeight;
    const cx = W / 2, cy = H * .45, big = Math.max(1.35, Math.min(2.6, H / 330, W / 190));
    const card = document.createElement('div'); card.className = 'cfx-card'; card.innerHTML = '<div class="cfx-in"><div class="cfx-back mu-back"></div><div class="cfx-front">' + o.front + '</div></div>'; L.o.appendChild(card);
    const inn = card.firstChild, w = card.offsetWidth, h = card.offsetHeight; card.style.left = cx - w / 2 + 'px'; card.style.top = cy - h / 2 + 'px';
    const tag = document.createElement('div'); tag.className = 'cfx-tag ' + o.kind; tag.textContent = { new: 'NEW CARD!', dup: 'DUPLICATE', same: 'SAME AGAIN!', pick: 'YOUR PICK!' }[o.kind]; tag.style.top = cy - h * big / 2 - 20 + 'px'; L.o.appendChild(tag);
    let power = 0, skip, stage = 0; const skipped = new Promise((r) => { skip = r; });
    const wait = (ms) => Promise.race([new Promise((r) => setTimeout(r, ms)), skipped]);
    const onSkip = (e) => { if (e.type === 'keydown' && e.key === 'Tab') return; e.preventDefault(); if (stage < 2) skip(); }; L.o.addEventListener('pointerdown', onSkip); addEventListener('keydown', onSkip, true);
    const t0 = performance.now(), a = mid(o.from), n = o.stars; let left = n, paid = () => { if (left > 0) { left--; o.onStar && o.onStar(); } };
    for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1; L.stars.push({ t0: t0 + 180 + i * (T.fly * .62 / n), d: T.fly * .6, a, b: { x: cx + rnd(-16, 16), y: cy + rnd(-20, 20) }, m: { x: cx + side * rnd(W * .12, Math.min(W * .45, 420)), y: cy - rnd(-60, H * .3) }, p: 3, c: C, start: paid, end: () => { power += .5 / n; burst(L, cx, cy, 5, C, 190, 200); if (stage < 1) inn.animate([{ scale: 1.09 }, { scale: 1 }], { duration: 130 }); } }); }
    /* melting: the cards circle the face-down card and are pulled in one by one */
    const ring = (o.cards || []).map((h, i) => { const e = document.createElement('div'); e.className = 'cfx-melt'; e.innerHTML = h; L.o.appendChild(e); return { e, i }; }), R0 = Math.min(W * .4, H * .36, 330);
    L.tick = (now, dt) => {
      for (const m of ring) { if (m.done) continue; const el = now - t0, k = Math.max(0, Math.min(1, (el - 520 - m.i * 130) / 520)), q = k * k, a = m.i / ring.length * 6.283 - 1.57 + el / 900 + q * 2.4, R = R0 * Math.min(1, el / 260) * (1 - q), x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * (H > W ? 1.15 : .95), s = Math.max(.42, Math.min(.8, H / 1000)) * (1 - q * .7);
        m.e.style.transform = `translate(${x - 48}px,${y - 60}px) scale(${s}) rotate(${(q * 200).toFixed(1)}deg)`; m.e.style.filter = `brightness(${1 + q * 2})`;
        if (k > .25 && Math.random() < .8) L.bits.push({ x: x + rnd(-14, 14), y: y + rnd(-18, 18), vx: (cx - x) * 1.6, vy: (cy - y) * 1.6, l: .45, m: .45, s: 6, c: Math.random() < .5 ? '#fff7e8' : C[0] });
        if (k >= 1) { m.done = true; m.e.remove(); power += .5 / ring.length; burst(L, cx, cy, 16, C.concat('#fff7e8'), 260, 260); inn.animate([{ scale: 1.14 }, { scale: 1 }], { duration: 150 }); } }
      if (stage === 1) { power = Math.min(1, power + dt / (T.charge / 1000) * .5); if (Math.random() < .35 + power * .6) { const q = rnd(0, 6.283), R = rnd(130, 260); L.bits.push({ x: cx + Math.cos(q) * R, y: cy + Math.sin(q) * R, vx: -Math.cos(q) * R * 1.9, vy: -Math.sin(q) * R * 1.9, l: .5, m: .5, s: 6, c: C[(Math.random() * 2) | 0] }); } }
      if (stage < 2) { const k = stage ? power * (3 + o.tier * 2.5) : 0; card.style.transform = `translate(${rnd(-k, k).toFixed(1)}px,${(rnd(-k, k) + (stage ? 0 : Math.sin(now / 260) * 5)).toFixed(1)}px) scale(${big * (1 - power * .1)})`; }
      L.o.style.setProperty('--p', power.toFixed(3));
    };
    card.animate([{ opacity: 0, translate: '0 60px' }, { opacity: 1, translate: '0 0' }], { duration: 220, easing: 'ease-out' }); loop(L);
    await wait(ring.length ? 560 + ring.length * 130 + 520 : 180 + T.fly * 1.25); stage = 1; await wait(T.charge);
    // reveal
    stage = 2; while (left > 0) paid(); L.stars = []; for (const m of ring) { m.done = true; m.e.remove(); } power = 1; L.o.style.setProperty('--p', 1); L.o.classList.add('open'); card.style.transform = `scale(${big})`;
    const flash = document.createElement('div'); flash.className = 'cfx-flash'; L.o.appendChild(flash);
    burst(L, cx, cy, [60, 100, 170][o.tier], C.concat('#fff7e8'), [430, 560, 760][o.tier], 620); L.rings.push({ x: cx, y: cy, r: [190, 260, 380][o.tier], d: .55, t: 0, c: C[1] }); if (o.tier === 2) L.rings.push({ x: cx, y: cy, r: 260, d: .8, t: -.12, c: C[0] });
    if (o.tier === 2) L.o.animate([{ translate: '0 0' }, { translate: '-9px 5px' }, { translate: '8px -6px' }, { translate: '-5px -4px' }, { translate: '0 0' }], { duration: 300 });
    await ended(inn.animate([{ transform: 'rotateY(0) scale(.9)' }, { transform: 'rotateY(200deg) scale(1.18)', offset: .6 }, { transform: 'rotateY(180deg) scale(1)' }], { duration: 460, easing: 'ease-out', fill: 'forwards' }));
    tag.classList.add('on'); await new Promise((r) => setTimeout(r, o.kind === 'new' ? 750 + o.tier * 200 : 650));
    // land on the card of the result box
    const box = o.land && o.land(), r = box && box.getBoundingClientRect(); tag.classList.remove('on'); L.o.classList.add('out');
    if (r && r.width) await ended(card.animate([{ transform: `scale(${big})` }, { transform: `translate(${r.left + r.width / 2 - cx}px,${r.top + r.height / 2 - cy}px) scale(${r.width / w})` }], { duration: 260, easing: 'ease-in-out', fill: 'forwards' }));
    removeEventListener('keydown', onSkip, true); L.end = true; L.o.remove(); busy = false;
  }

  async function uncraft(o) {
    if (busy || rm() || !o.from) { for (let i = 0; i < o.stars; i++) o.onStar && o.onStar(); return; }
    busy = true; const C = COL[o.tier], L = layer('un'), r = o.from.getBoundingClientRect(), b = mid(o.to), x = r.left + r.width / 2, y = r.top + r.height / 2; loop(L);
    const g = o.from.cloneNode(true); g.classList.add('cfx-ghost'); g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0`; L.o.appendChild(g);
    await ended(g.animate([{ transform: 'none', filter: 'none' }, { transform: 'translateX(-5px) scale(1.04)', filter: 'brightness(1.3)' }, { transform: 'translateX(5px) scale(1.08)', filter: 'brightness(1.8)' }, { transform: 'translateX(-4px) scale(1.12)', filter: 'brightness(3)' }], { duration: 320 })); g.remove();
    for (let yy = 0; yy < r.height; yy += 9) for (let xx = 0; xx < r.width; xx += 9) { const l = rnd(.35, .85); L.bits.push({ x: r.left + xx, y: r.top + yy, vx: (xx - r.width / 2) * rnd(1.5, 5), vy: (yy - r.height / 2) * rnd(1.5, 5) - 60, g: 520, l, m: l, s: 8, c: ['#fff7e8', '#fff7e8', C[0], C[1]][(Math.random() * 4) | 0] }); }
    const n = Math.max(1, o.stars), now = performance.now(); let k = 0;
    await new Promise((done) => { for (let i = 0; i < n; i++) L.stars.push({ t0: now + 60 + i * Math.min(45, 500 / n), d: 520, a: { x: x + rnd(-24, 24), y: y + rnd(-30, 30) }, m: { x: x + rnd(-130, 130), y: y + rnd(-20, 90) }, b, p: 3, c: C, end: () => { o.onStar && o.onStar(); burst(L, b.x, b.y, 3, C, 90, 100); if (++k === n) setTimeout(done, 160); } }); });
    L.end = true; L.o.remove(); busy = false;
  }
  window.CraftFX = { craft, uncraft, get busy() { return busy; } };
})();

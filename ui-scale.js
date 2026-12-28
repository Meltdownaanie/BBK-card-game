/* Fits the menu, campaign, deck builder and tutorial to the screen: on tablets, laptops and big monitors the whole screen
   is enlarged to use the space. Phones keep size 1 (their layouts are in CSS). Sets `zoom` and --z on the screen's root. */
(function () {
  const vis = (e) => e && !e.hidden && e.getClientRects().length > 0;
  function target() {
    const m = document.getElementById('menuPane'), d = document.querySelector('#overlay .dialog');
    if (vis(m)) { const home = !document.querySelector('.hub-scr[data-screen="home"]').hidden; return { el: d, wide: home ? 1150 : 600, tall: 540, measure: true }; }
    const c = document.querySelector('.cp'); if (c) return { el: c, wide: 1050, wideH: 690, tall: 590, tallH: 860 };
    const s = document.querySelector('.std-builder:not([hidden]) .std-panel'); if (s) return { el: s, wide: 900, wideH: 720, tall: 640, tallH: 900 };
    const t = document.querySelector('#app.crt-wrap'); if (t) return { el: t, wide: 1080, wideH: 720, tall: 460, tallH: 900 };
    return null;
  }
  let last = null, raf = 0;
  function fit() {
    raf = 0; const t = target(), w = innerWidth, h = innerHeight;
    if (last && (!t || last !== t.el)) { last.style.zoom = ''; last.style.removeProperty('--z'); last = null; }
    if (!t) return;
    let z = 1;
    if (w >= 600 && h >= 520) {
      const big = w >= 1000 && w > h; let H = big ? t.wideH : t.tallH;
      if (t.measure) { const o = t.el.style.zoom; t.el.style.zoom = 1; t.el.style.minHeight = '0'; H = t.el.offsetHeight; t.el.style.zoom = o; }
      z = Math.max(1, Math.min(2.4, w * .97 / (big ? t.wide : t.tall), h * .98 / H));
      z = Math.floor(z * 50) / 50;
    }
    t.el.style.zoom = z; t.el.style.setProperty('--z', z); last = t.el;
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(fit); };
  addEventListener('resize', ask); addEventListener('orientationchange', ask); addEventListener('load', ask);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ask);
  const mo = new MutationObserver(ask);
  document.querySelectorAll('#overlay,#menuPane,.hub-scr,.std-builder').forEach((e) => mo.observe(e, { attributes: true, attributeFilter: ['hidden'] }));
  const acc = document.getElementById('accountBar'); if (acc) mo.observe(acc, { childList: true, subtree: true });
  fit(); window.UIScale = { fit };
})();

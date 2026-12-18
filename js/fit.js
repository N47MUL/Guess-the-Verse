/* Guess the Verse - keeps quiz screens inside the viewport. If the verse box, option list or an adventure stage
 * would need scrolling, its content is scaled down (CSS zoom) just enough to fit, but never below MIN; nothing changes when it already fits. */
(function () {
  'use strict';
  const SEL = '.quiz .vbox, .quiz .options, .adv-stage';
  const MIN = 0.8; /* never shrink text below 80%: past that the stage scrolls instead (see adventure.css) */
  let busy = false, queued = false;

  /* the element that actually scrolls: the box itself or its nearest scrolling ancestor */
  function scroller(box) {
    for (let e = box; e && e !== document.body; e = e.parentElement) if (/(auto|scroll)/.test(getComputedStyle(e).overflowY)) return e;
    return box;
  }

  function fitOne(box) {
    const kids = Array.from(box.children);
    const set = (z) => kids.forEach((k) => { k.style.zoom = z === 1 ? '' : String(z); });
    const sc = scroller(box);
    const over = () => sc.scrollHeight > sc.clientHeight + 1;
    set(1);
    if (!sc.clientHeight || !over()) return;
    let z = 1;
    while (z > MIN && over()) { z = Math.max(MIN, +(z - 0.04).toFixed(2)); set(z); }
  }

  function run() {
    if (busy) { queued = true; return; }
    busy = true;
    try { document.querySelectorAll(SEL).forEach(fitOne); } finally { busy = false; }
    if (queued) { queued = false; requestAnimationFrame(run); }
  }
  let raf = 0;
  let t1 = 0, t2 = 0;
  /* run now, and again once fonts / images / animations have settled */
  const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); clearTimeout(t1); clearTimeout(t2); t1 = setTimeout(run, 350); t2 = setTimeout(run, 1000); };

  new MutationObserver((muts) => {
    if (busy) return;
    if (muts.some((m) => m.type === 'childList' || (m.type === 'attributes' && m.attributeName === 'class'))) schedule();
  }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', schedule);
  window.addEventListener('orientationchange', schedule);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  schedule();
})();

// Scroll progress for the one-page site.
//
// Drives three things from one passive scroll listener, at most once a frame:
//  - the thin bar under the header (overall progress, scaleX),
//  - the section rail on wide screens (fills node to node, scaleY),
//  - which section is current (nav pill, rail nodes, the label on phones).
// Section positions are measured only on load and when the layout changes,
// so a scroll frame does no layout reads, just two transform writes.

export function startProgress() {
  const secs = [...document.querySelectorAll<HTMLElement>('[data-section]')];
  if (secs.length < 2) return;
  const bar = document.querySelector<HTMLElement>('.progress i');
  const fill = document.querySelector<HTMLElement>('.rail-line i');
  const line = document.querySelector<HTMLElement>('.rail-line');
  const head = document.querySelector<HTMLElement>('.rail-head');
  const pct = document.querySelector<HTMLElement>('[data-pct]');
  let lineH = 0;
  let lastPct = -1;
  const railLinks = [...document.querySelectorAll<HTMLElement>('.rail a[data-sec]')];
  const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('.nav-links a[data-sec]')];
  const pill = document.querySelector<HTMLElement>('.nav-pill');
  const where = document.querySelector<HTMLElement>('[data-where]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let anchors: number[] = [];
  let max = 1;
  let active = -1;
  let queued = false;

  // Scroll position at which each section becomes "current": when its top
  // passes 35% of the way down the screen (clamped to what can be scrolled).
  const measure = () => {
    const vh = innerHeight;
    max = Math.max(1, document.documentElement.scrollHeight - vh);
    anchors = secs.map((el, i) => {
      if (i === 0) return 0;
      const top = el.getBoundingClientRect().top + scrollY;
      return Math.min(max, Math.max(0, top - vh * 0.35));
    });
    for (let i = 1; i < anchors.length; i++) anchors[i] = Math.max(anchors[i], anchors[i - 1]);
    lineH = line?.offsetHeight ?? 0;
    update();
  };

  const movePill = (link?: HTMLElement) => {
    if (!pill) return;
    if (!link) { pill.style.opacity = '0'; return; }
    pill.style.opacity = '1';
    // Measure the <li>: the link's own offsetLeft is relative to it.
    const li = link.parentElement!;
    pill.style.width = `${li.offsetWidth}px`;
    pill.style.transform = `translateX(${li.offsetLeft}px)`;
  };

  const setActive = (i: number) => {
    if (i === active) return;
    active = i;
    const id = secs[i].id;
    railLinks.forEach((a, j) => { a.classList.toggle('on', j <= i); a.classList.toggle('now', j === i); });
    let lit: HTMLElement | undefined;
    navLinks.forEach((a) => {
      const on = a.dataset.sec === id;
      if (on) { a.setAttribute('aria-current', 'true'); lit = a; } else a.removeAttribute('aria-current');
    });
    movePill(lit);
    if (where) {
      where.textContent = secs[i].dataset.section ?? '';
      if (!reduce) where.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  };

  const update = () => {
    queued = false;
    const y = Math.min(max, Math.max(0, scrollY));
    if (bar) bar.style.transform = `scaleX(${(y / max).toFixed(4)})`;
    // Which gap between anchors are we in, and how far through it?
    let i = 0;
    while (i < anchors.length - 1 && y >= anchors[i + 1] - 1) i++;
    let pos = i;
    if (i < anchors.length - 1) {
      const span = anchors[i + 1] - anchors[i];
      if (span > 0) pos += (y - anchors[i]) / span;
    }
    const f = pos / (anchors.length - 1);
    if (fill) fill.style.transform = `scaleY(${f.toFixed(4)})`;
    if (head) head.style.transform = `translateY(${(f * lineH).toFixed(1)}px)`;
    const p = Math.round((y / max) * 100);
    if (pct && p !== lastPct) { lastPct = p; pct.textContent = String(p); }
    setActive(i);
  };

  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', measure, { passive: true });
  // Fonts, lazy islands and reveals can change heights after load.
  new ResizeObserver(measure).observe(document.body);
  measure();
  // The pill needs the fonts to know link widths.
  document.fonts?.ready.then(() => { const a = active; active = -1; setActive(a); });
}

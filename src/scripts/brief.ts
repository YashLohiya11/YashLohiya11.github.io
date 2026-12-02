// Opens and closes "The 30-second brief" dialog.
// - Any [data-brief-open] button opens it; /#brief opens it on load, so the
//   brief can be linked to directly.
// - Escape, the close button, a click on the backdrop, or a [data-brief-close]
//   link closes it. Closing plays a short exit, skipped for reduced motion.
// - While open, a hairline fills over 30 seconds (CSS only, no timers).

export function startBrief() {
  const dlg = document.querySelector<HTMLDialogElement>('dialog.brief');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const heading = dlg.querySelector<HTMLElement>('#brief-h');

  const open = () => {
    if (dlg.open) return;
    dlg.classList.remove('closing', 'done');
    dlg.showModal();
    root.classList.add('brief-open');
    // Land on the title so screen readers announce it; Tab goes on from there.
    heading?.focus({ preventScroll: true });
    dlg.scrollTop = 0;
    dlg.querySelector('.brief-in')!.scrollTop = 0;
  };

  const finish = () => {
    dlg.classList.remove('closing');
    if (dlg.open) dlg.close();
  };
  const close = () => {
    if (!dlg.open || dlg.classList.contains('closing')) return;
    if (reduce.matches) return finish();
    dlg.classList.add('closing');
    // The exit animation is ~180ms; the timeout is a fallback if it never fires.
    const t = window.setTimeout(finish, 320);
    dlg.addEventListener('animationend', () => { clearTimeout(t); finish(); }, { once: true });
  };

  dlg.addEventListener('close', () => {
    root.classList.remove('brief-open');
    if (location.hash === '#brief') history.replaceState(null, '', location.pathname + location.search);
  });
  // Escape: play the exit instead of snapping shut.
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  // A click on the backdrop lands on the <dialog> itself, not its content.
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.querySelectorAll('[data-brief-close]').forEach((el) => el.addEventListener('click', close));
  dlg.querySelector('.brief-timer i')?.addEventListener('animationend', () => dlg.classList.add('done'));

  document.querySelectorAll('[data-brief-open]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); open(); }));
  const fromHash = () => { if (location.hash === '#brief') open(); };
  addEventListener('hashchange', fromHash);
  fromHash();

  // The header button sweeps its dial once, shortly after the page settles,
  // so the eye finds it. Never repeats.
  const btn = document.querySelector<HTMLElement>('.brief-btn');
  if (btn && !reduce.matches) window.setTimeout(() => btn.classList.add('intro'), 1400);
}

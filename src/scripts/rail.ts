// Section dial: turns the dial so the current scroll position sits under the
// needle. The dial eases toward its target (a little inertia, like a real
// instrument) and stops its loop once it settles, so an idle page runs no
// animation frames. Called by progress.ts; does nothing when not rendered.

export function startRail() {
  const rail = document.querySelector<HTMLElement>('.dial');
  if (!rail) return null;
  const step = Number(rail.dataset.step ?? 24);
  const layers = [...rail.querySelectorAll<HTMLElement>('[data-rate]')].map((el) => ({ el, rate: Number(el.dataset.rate) }));
  const labels = [...rail.querySelectorAll<HTMLElement>('.d-label')];
  const majors = [...rail.querySelectorAll<SVGLineElement>('line.mj')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let target = 0;
  let shown = 0;
  let loop = 0;

  // Dwell on each section, then swing to the next one as it approaches:
  // the dial holds still through the first half of each gap and turns
  // through the second, landing exactly when the next section takes over.
  const dwell = (p: number) => {
    const i = Math.floor(p), f = p - i;
    const t = Math.min(1, Math.max(0, (f - 0.5) / 0.5));
    return i + t * t * (3 - 2 * t);
  };
  let lit = -1;
  const paint = () => {
    const d = dwell(shown);
    for (const { el, rate } of layers) el.style.transform = `rotate(${(-d * step * rate).toFixed(3)}deg)`;
    const k = Math.floor(d + 1e-4);
    if (k !== lit) {
      lit = k;
      labels.forEach((a, j) => { a.classList.toggle('now', j === k); a.classList.toggle('past', j < k); });
      majors.forEach((l) => { const n = Number(l.dataset.k); l.classList.toggle('now', n === k); l.classList.toggle('past', n < k); });
    }
  };

  const tick = () => {
    const d = target - shown;
    shown = reduce || Math.abs(d) < 0.0005 ? target : shown + d * 0.16;
    paint();
    loop = shown !== target ? requestAnimationFrame(tick) : 0;
  };

  const frame = (pos: number) => {
    target = pos;
    if (!loop) loop = requestAnimationFrame(tick);
  };

  // The dial lights the section under its needle itself (see paint).
  const active = (_i: number) => {};

  return { frame, active };
}

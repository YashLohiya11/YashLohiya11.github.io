// Constellation navigator: draws the line between section-stars as you
// scroll, with a comet at its tip whose tail stretches and brightens with
// scroll speed and settles back when you stop. Arriving at a section sends a
// shockwave from its star and decodes its name. Called by progress.ts; does
// nothing when the rail isn't rendered.

type Pt = { x: number; y: number };
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/<>+*#01';

export function startRail() {
  const rail = document.querySelector<HTMLElement>('.rail');
  if (!rail) return null;
  const pts: Pt[] = JSON.parse(rail.dataset.pts ?? '[]');
  const prog = rail.querySelector<SVGPathElement>('.c-prog');
  const tail = rail.querySelector<SVGPathElement>('.c-tail');
  const core = rail.querySelector<SVGPathElement>('.c-core');
  const head = rail.querySelector<HTMLElement>('.c-head');
  const stars = [...rail.querySelectorAll<HTMLElement>('.star')];
  const name = rail.querySelector<HTMLElement>('[data-name]');
  const idx = rail.querySelector<HTMLElement>('[data-idx]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cumulative length at each star, so "section 2.5" maps to halfway
  // along the third segment.
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = cum[cum.length - 1] || 1;

  let target = 0;   // where the scroll says we are, in sections
  let drawn = -1;   // what is drawn now
  let speed = 0;    // smoothed sections per frame
  let loop = 0;
  let scramble = 0;

  const draw = (pos: number) => {
    const i = Math.min(pts.length - 2, Math.max(0, Math.floor(pos)));
    const t = Math.min(1, Math.max(0, pos - i));
    const a = pts[i], b = pts[i + 1];
    const f = (cum[i] + t * (cum[i + 1] - cum[i])) / total;
    if (prog) prog.style.strokeDashoffset = (1 - f).toFixed(4);
    // The comet: a bright dash that ends at the head. Its length follows the
    // scroll speed, so a fast flick leaves a long streak that then shrinks.
    const c = Math.min(f, 0.02 + Math.min(0.18, speed * 3));
    if (tail) { tail.style.strokeDasharray = `${c.toFixed(4)} 2`; tail.style.strokeDashoffset = (c - f).toFixed(4); tail.style.opacity = String(Math.min(1, 0.25 + speed * 18)); }
    if (core) { const k = c * 0.45; core.style.strokeDasharray = `${k.toFixed(4)} 2`; core.style.strokeDashoffset = (k - f).toFixed(4); }
    if (head) head.style.transform = `translate(${(a.x + (b.x - a.x) * t).toFixed(1)}px, ${(a.y + (b.y - a.y) * t).toFixed(1)}px) scale(${(1 + Math.min(1.1, speed * 14)).toFixed(3)})`;
  };

  // Runs only while something is moving: the scroll changed, or the comet
  // is still shrinking back after a fast scroll.
  const tick = () => {
    const v = drawn < 0 ? 0 : Math.abs(target - drawn);
    speed = reduce ? 0 : speed * 0.92 + v * 0.08;
    drawn = target;
    draw(drawn);
    loop = speed > 0.0004 ? requestAnimationFrame(tick) : 0;
    if (!loop) { speed = 0; draw(drawn); }
  };

  const frame = (pos: number) => {
    target = pos;
    if (!loop) loop = requestAnimationFrame(tick);
  };

  const decode = (text: string) => {
    if (!name) return;
    cancelAnimationFrame(scramble);
    if (reduce) { name.textContent = text; return; }
    const t0 = performance.now();
    const step = (now: number) => {
      const el = now - t0;
      let out = '';
      for (let k = 0; k < text.length; k++) out += el > 90 + k * 45 ? text[k] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      name.textContent = out;
      if (el < 90 + text.length * 45) scramble = requestAnimationFrame(step);
      else name.textContent = text;
    };
    scramble = requestAnimationFrame(step);
  };

  let first = true;
  const active = (i: number) => {
    stars.forEach((s, j) => { s.classList.toggle('on', j <= i); s.classList.toggle('now', j === i); });
    if (idx) idx.textContent = String(i).padStart(2, '0');
    const label = stars[i]?.getAttribute('aria-label') ?? '';
    if (first) { first = false; if (name) name.textContent = label; return; }
    decode(label);
    // Shockwave from the star we just reached (restart the one-shot animation).
    const w = stars[i]?.querySelector<HTMLElement>('.wave');
    if (w && !reduce) { w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
  };

  return { frame, active };
}

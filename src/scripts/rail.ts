// Constellation navigator: draws the line between section-stars as you
// scroll, moves a glowing head along it, and decodes the current section's
// name. Called by progress.ts; does nothing when the rail isn't rendered.

type Pt = { x: number; y: number };
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/<>+*#01';

export function startRail() {
  const rail = document.querySelector<HTMLElement>('.rail');
  if (!rail) return null;
  const pts: Pt[] = JSON.parse(rail.dataset.pts ?? '[]');
  const prog = rail.querySelector<SVGPathElement>('.c-prog');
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
  let lastOffset = '';
  let scramble = 0;

  const frame = (pos: number) => {
    const i = Math.min(pts.length - 2, Math.floor(pos));
    const t = Math.min(1, Math.max(0, pos - i));
    const a = pts[i], b = pts[i + 1];
    const len = cum[i] + t * (cum[i + 1] - cum[i]);
    const off = (1 - len / total).toFixed(4);
    if (prog && off !== lastOffset) { lastOffset = off; prog.style.strokeDashoffset = off; }
    if (head) head.style.transform = `translate(${(a.x + (b.x - a.x) * t).toFixed(1)}px, ${(a.y + (b.y - a.y) * t).toFixed(1)}px)`;
  };

  const decode = (text: string) => {
    if (!name) return;
    cancelAnimationFrame(scramble);
    if (reduce) { name.textContent = text; return; }
    const t0 = performance.now();
    const step = (now: number) => {
      const el = now - t0;
      let out = '';
      for (let k = 0; k < text.length; k++) {
        out += el > 90 + k * 45 ? text[k] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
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
  };

  return { frame, active };
}

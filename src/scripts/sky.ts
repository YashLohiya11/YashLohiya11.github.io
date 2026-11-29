// Twinkling stars drawn on one small canvas. It renders at 1x resolution,
// about 12 frames a second, and pauses while the page scrolls or is hidden,
// so it never competes with scrolling.
export function startSky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  type Star = { x: number; y: number; r: number; p: number; s: number; c: string };
  let stars: Star[] = [];
  let W = 0, H = 0;

  const seed = (n: number) => { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };
  function size() {
    W = canvas.width = Math.round(innerWidth);
    H = canvas.height = Math.round(innerHeight);
    const count = Math.round((W * H) / 26000); // ~50 on desktop, ~13 on phones
    stars = Array.from({ length: count }, (_, i) => ({
      x: seed(i + 1) * W,
      y: seed(i + 101) * H,
      r: seed(i + 201) < 0.18 ? 1.4 : 0.9,
      p: seed(i + 301) * Math.PI * 2,
      s: 0.6 + seed(i + 401) * 1.2,
      c: seed(i + 501) < 0.2 ? '255,216,176' : '255,255,255',
    }));
  }

  function draw(t: number) {
    ctx!.clearRect(0, 0, W, H);
    for (const st of stars) {
      const a = reduce ? 0.6 : 0.15 + 0.8 * (0.5 + 0.5 * Math.sin(st.p + (t / 1000) * st.s));
      ctx!.fillStyle = `rgba(${st.c},${a.toFixed(2)})`;
      ctx!.beginPath(); ctx!.arc(st.x, st.y, st.r, 0, 6.283); ctx!.fill();
    }
  }

  let lastScroll = 0, last = 0;
  addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  addEventListener('resize', () => { size(); draw(performance.now()); });
  size(); draw(0);
  if (reduce) return;
  const loop = (t: number) => {
    if (t - last > 80 && t - lastScroll > 200) { last = t; draw(t); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

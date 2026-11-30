// The whole starfield lives on one canvas fixed to the screen, so no star
// moves when the page scrolls. A layer of faint static stars is painted
// once; on top of it, every visible star "breathes": it swells and fades
// on its own slow, eased rhythm (4–12 s), and now and then a star rises
// into a long, soft glow. Drawing runs at ~30 fps and stops while the
// page scrolls or the tab is hidden, so it never competes with scrolling.
export function startSky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  // Pre-rendered soft star sprites (one per tint).
  const sprite = (rgb: string) => {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, `rgba(${rgb},1)`);
    grad.addColorStop(0.12, `rgba(${rgb},.95)`);
    grad.addColorStop(0.3, `rgba(${rgb},.28)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad; g.fillRect(0, 0, 32, 32);
    return c;
  };
  const tints = ['255,255,255', '255,224,190', '205,255,236'];
  const sprites = tints.map(sprite);

  type Star = {
    x: number; y: number; size: number; img: HTMLCanvasElement;
    lo: number; hi: number; period: number; phase: number;   // breathing
    swellAt: number; swellDur: number; swellPeak: number;    // occasional glow
  };
  let stars: Star[] = [];
  let backdrop: HTMLCanvasElement | null = null;
  let W = 0, H = 0, dpr = 1;

  const pickTint = () => { const r = Math.random(); return r < 0.72 ? 0 : r < 0.9 ? 1 : 2; };
  const nextSwell = (s: Star, now: number, first = false) => {
    s.swellDur = rnd(3500, 7000);
    s.swellAt = now + (first ? rnd(-s.swellDur, 12000) : rnd(6000, 22000));
    s.swellPeak = rnd(0.85, 1);
  };

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Faint static stars, painted once into an offscreen canvas.
    backdrop = document.createElement('canvas');
    backdrop.width = canvas.width; backdrop.height = canvas.height;
    const b = backdrop.getContext('2d')!;
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    const faint = Math.round((W * H) / 5200);
    for (let i = 0; i < faint; i++) {
      const d = rnd(1.6, 3.2);
      b.globalAlpha = rnd(0.12, 0.42);
      b.drawImage(sprites[pickTint()], rnd(0, W) - d / 2, rnd(0, H) - d / 2, d, d);
    }

    // Breathing stars.
    const count = Math.max(30, Math.round((W * H) / 11000)); // ~120 desktop, ~30 phone
    const now = performance.now();
    stars = Array.from({ length: count }, () => {
      const big = Math.random() < 0.18;
      const s: Star = {
        x: rnd(0, W), y: rnd(0, H),
        size: big ? rnd(5, 7.5) : rnd(2.6, 4.4),
        img: sprites[pickTint()],
        lo: rnd(0.06, 0.22), hi: rnd(0.45, big ? 0.95 : 0.75),
        period: rnd(4000, 12000), phase: rnd(0, TAU),
        swellAt: 0, swellDur: 0, swellPeak: 1,
      };
      nextSwell(s, now, true);
      return s;
    });
  }

  // Smooth, symmetric easing (0→1→0) used for the slow swells.
  const swell = (p: number) => { const x = Math.sin(Math.PI * p); return x * x * (3 - 2 * x); };

  function draw(t: number) {
    ctx!.clearRect(0, 0, W, H);
    if (backdrop) ctx!.drawImage(backdrop, 0, 0, W, H);
    for (const s of stars) {
      // Breathing: an eased sine between lo and hi.
      const k = 0.5 - 0.5 * Math.cos(s.phase + (t / s.period) * TAU);
      let a = s.lo + (s.hi - s.lo) * (k * k * (3 - 2 * k));
      let grow = 1;
      if (!reduce) {
        const p = (t - s.swellAt) / s.swellDur;
        if (p >= 1) nextSwell(s, t);
        else if (p > 0) { const e = swell(p); a += (s.swellPeak - a) * e; grow = 1 + 0.6 * e; }
      }
      const d = s.size * grow;
      ctx!.globalAlpha = a;
      ctx!.drawImage(s.img, s.x - d / 2, s.y - d / 2, d, d);
    }
    ctx!.globalAlpha = 1;
  }

  let last = 0, raf = 0, timer = 0;
  const loop = (t: number) => {
    if (t - last >= 33) { last = t; draw(t); }
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const busy = () => { stop(); clearTimeout(timer); timer = window.setTimeout(start, 250); };
  for (const ev of ['scroll', 'wheel', 'touchmove']) addEventListener(ev, busy, { passive: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = window.setTimeout(() => { size(); draw(performance.now()); }, 150); });
  size(); draw(performance.now());
  if (!reduce) start();
}

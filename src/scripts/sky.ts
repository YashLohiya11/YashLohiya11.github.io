// Twinkling stars drawn on one canvas at 1x resolution, ~25 fps.
// Each star has its own random rhythm: some breathe slowly, others sit dim
// and then flare up at random moments. Drawing pauses while the page
// scrolls or the tab is hidden, so it never competes with scrolling.
export function startSky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);

  // Pre-rendered star sprites (one per colour), drawn with drawImage,
  // which is much cheaper per frame than building paths.
  const sprite = (rgb: string) => {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, `rgba(${rgb},1)`); grad.addColorStop(0.18, `rgba(${rgb},1)`);
    grad.addColorStop(0.35, `rgba(${rgb},.35)`); grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad; g.fillRect(0, 0, 16, 16);
    return c;
  };
  const sprites: Record<string, HTMLCanvasElement> = {};
  for (const k of ['255,255,255', '255,214,172', '200,255,232']) sprites[k] = sprite(k);

  type Star = {
    x: number; y: number; r: number; c: string; img?: HTMLCanvasElement; d?: number;
    base: number; peak: number;
    // flare timing (ms)
    start: number; dur: number;
    // gentle breathing
    ph: number; sp: number;
  };
  let stars: Star[] = [];
  let W = 0, H = 0;

  const schedule = (s: Star, now: number, first = false) => {
    s.dur = rnd(700, 2600);
    s.start = now + (first ? rnd(-s.dur, 4000) : rnd(400, 5500));
    s.peak = rnd(0.55, 1);
  };

  function size() {
    W = canvas.width = Math.round(innerWidth);
    H = canvas.height = Math.round(innerHeight);
    const count = Math.max(24, Math.round((W * H) / 15000)); // ~85 on desktop, ~24 on phones
    const now = performance.now();
    stars = Array.from({ length: count }, () => {
      const s: Star = {
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() < 0.15 ? rnd(1.2, 1.7) : rnd(0.6, 1.1),
        c: Math.random() < 0.18 ? '255,214,172' : Math.random() < 0.1 ? '200,255,232' : '255,255,255',
        base: rnd(0.08, 0.3), peak: 1, start: 0, dur: 1,
        ph: rnd(0, Math.PI * 2), sp: rnd(0.25, 0.9),
      };
      s.img = sprites[s.c]; s.d = s.r * 5.5; // sprite size in px
      schedule(s, now, true);
      return s;
    });
  }

  // Smooth bell curve 0 → 1 → 0 over p in [0, 1].
  const bell = (p: number) => { const x = Math.sin(Math.PI * p); return x * x; };

  function draw(t: number) {
    ctx!.clearRect(0, 0, W, H);
    for (const s of stars) {
      let a = s.base * (0.75 + 0.25 * Math.sin(s.ph + (t / 1000) * s.sp));
      if (!reduce) {
        const p = (t - s.start) / s.dur;
        if (p >= 1) schedule(s, t);
        else if (p > 0) a += (s.peak - a) * bell(p);
      }
      ctx!.globalAlpha = a > 1 ? 1 : a;
      ctx!.drawImage(s.img!, s.x - s.d! / 2, s.y - s.d! / 2, s.d!, s.d!);
    }
    ctx!.globalAlpha = 1;
  }

  // Run ~25 fps; stop completely while the user scrolls (no rAF at all),
  // and restart 400 ms after the last scroll, wheel or touch.
  let last = 0, raf = 0, timer = 0;
  const loop = (t: number) => {
    if (t - last >= 40) { last = t; draw(t); }
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const busy = () => { stop(); clearTimeout(timer); timer = window.setTimeout(start, 400); };
  for (const ev of ['scroll', 'wheel', 'touchmove']) addEventListener(ev, busy, { passive: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  addEventListener('resize', () => { size(); draw(performance.now()); });
  size(); draw(performance.now());
  if (!reduce) start();
}

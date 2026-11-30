// Star drawing shared by the worker (OffscreenCanvas) and the main-thread
// fallback. Stars are generated once from a fixed seed in 0..1 coordinates,
// so a resize rescales the same sky instead of reshuffling it.

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Img = HTMLCanvasElement | OffscreenCanvas;
type Star = {
  x: number; y: number; size: number; tint: number;
  lo: number; hi: number; period: number; phase: number;
  swellAt: number; swellDur: number; swellPeak: number;
};

const TAU = Math.PI * 2;
const MAX = 420;

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSky(make: (w: number, h: number) => Img, reduce: boolean) {
  const rand = mulberry32(20261130);
  const rnd = (a: number, b: number) => a + rand() * (b - a);
  const tintOf = () => { const r = rand(); return r < 0.72 ? 0 : r < 0.9 ? 1 : 2; };

  const sprites = ['255,255,255', '255,224,190', '205,255,236'].map((rgb) => {
    const c = make(32, 32);
    const g = c.getContext('2d') as Ctx;
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, `rgba(${rgb},1)`);
    grad.addColorStop(0.12, `rgba(${rgb},.95)`);
    grad.addColorStop(0.3, `rgba(${rgb},.28)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad; g.fillRect(0, 0, 32, 32);
    return c;
  });

  // Faint static stars (fixed seed) and breathing stars.
  const faint = Array.from({ length: 1400 }, () => ({
    x: rand(), y: rand(), d: rnd(1.6, 3.2), a: rnd(0.12, 0.42), tint: tintOf(),
  }));
  const stars: Star[] = Array.from({ length: MAX }, () => {
    const big = rand() < 0.18;
    return {
      x: rand(), y: rand(), size: big ? rnd(5, 7.5) : rnd(2.6, 4.4), tint: tintOf(),
      lo: rnd(0.06, 0.22), hi: rnd(0.45, big ? 0.95 : 0.75),
      period: rnd(5000, 13000), phase: rnd(0, TAU),
      swellAt: 0, swellDur: 0, swellPeak: 1,
    };
  });
  const nextSwell = (s: Star, now: number, first = false) => {
    s.swellDur = 3500 + Math.random() * 3500;
    s.swellAt = now + (first ? Math.random() * 14000 - s.swellDur : 6000 + Math.random() * 16000);
    s.swellPeak = 0.85 + Math.random() * 0.15;
  };
  const t0 = 0;
  stars.forEach((s) => nextSwell(s, t0, true));

  let W = 0, H = 0, dpr = 1, count = 0;
  let backdrop: Img | null = null;

  // Smoothstep-eased breathing: no sharp turns at the top or bottom.
  const ease = (k: number) => k * k * (3 - 2 * k);

  return {
    resize(ctx: Ctx, w: number, h: number, ratio: number) {
      W = w; H = h; dpr = ratio;
      const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
      ctx.canvas.width = cw; ctx.canvas.height = ch;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      backdrop = make(cw, ch);
      const b = backdrop.getContext('2d') as Ctx;
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(faint.length, Math.round((W * H) / 5200));
      for (let i = 0; i < n; i++) {
        const f = faint[i];
        b.globalAlpha = f.a;
        b.drawImage(sprites[f.tint], f.x * W - f.d / 2, f.y * H - f.d / 2, f.d, f.d);
      }
      count = Math.min(MAX, Math.max(30, Math.round((W * H) / 11000)));
    },
    draw(ctx: Ctx, t: number) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      if (backdrop) ctx.drawImage(backdrop, 0, 0, W, H);
      for (let i = 0; i < count; i++) {
        const s = stars[i];
        const k = 0.5 - 0.5 * Math.cos(s.phase + (t / s.period) * TAU);
        let a = s.lo + (s.hi - s.lo) * ease(k);
        let grow = 1;
        if (!reduce) {
          const p = (t - s.swellAt) / s.swellDur;
          if (p >= 1) nextSwell(s, t);
          else if (p > 0) {
            const e = ease(Math.sin(Math.PI * p) ** 2);
            a += (s.swellPeak - a) * e; grow = 1 + 0.55 * e;
          }
        }
        const d = s.size * grow;
        ctx.globalAlpha = a;
        ctx.drawImage(sprites[s.tint], s.x * W - d / 2, s.y * H - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    },
  };
}

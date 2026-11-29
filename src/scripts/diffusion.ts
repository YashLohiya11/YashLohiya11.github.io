// Hero: thousands of particles start as Gaussian noise and "denoise" into
// Yash's name, like a diffusion model's reverse process. The cursor adds
// noise back locally; particles then settle again.
export function startDiffusion(canvas: HTMLCanvasElement, stepEl: HTMLElement | null) {
  const ctx = canvas.getContext('2d')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1;
  type P = { x: number; y: number; tx: number; ty: number; nx: number; ny: number; vx: number; vy: number; c: number; s: number; ph: number };
  let ps: P[] = [];
  let bg: { x: number; y: number; v: number; s: number }[] = [];
  let t0 = performance.now();
  const DUR = 2600;
  const mouse = { x: -9999, y: -9999, on: false };

  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  const build = () => {
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Draw the name offscreen and sample its pixels as targets.
    const narrow = w < 720;
    const off = document.createElement('canvas');
    off.width = Math.round(w); off.height = Math.round(h);
    const o = off.getContext('2d')!;
    const lines = narrow ? ['Yash', 'Lohiya'] : ['Yash Lohiya'];
    let size = narrow ? Math.min(w * 0.3, h * 0.17) : Math.min(w * 0.135, h * 0.26);
    o.font = `400 ${size}px "Instrument Serif", serif`;
    const widest = Math.max(...lines.map((l) => o.measureText(l).width));
    if (widest > w * 0.9) { size *= (w * 0.9) / widest; o.font = `400 ${size}px "Instrument Serif", serif`; }
    o.fillStyle = '#fff';
    o.textBaseline = 'alphabetic';
    const lh = size * 0.95;
    const left = narrow ? w * 0.06 : Math.max(22, (w - 1216) / 2 + 22);
    const topY = narrow ? h * 0.2 : h * 0.34;
    lines.forEach((l, i) => o.fillText(l, left, topY + size * 0.8 + i * lh));
    const img = o.getImageData(0, 0, off.width, off.height).data;
    const step = narrow ? 2 : 2;
    const targets: [number, number][] = [];
    for (let y = 0; y < off.height; y += step)
      for (let x = 0; x < off.width; x += step)
        if (img[(y * off.width + x) * 4 + 3] > 140) targets.push([x, y]);

    const cx = w * 0.55, cy = h * 0.45;
    ps = targets.map(([tx, ty]) => {
      const nx = cx + gauss() * w * 0.28, ny = cy + gauss() * h * 0.25;
      return { x: nx, y: ny, tx, ty, nx, ny, vx: 0, vy: 0, c: Math.random() < 0.12 ? 1 : 0, s: Math.random() * 0.7 + (narrow ? 1.1 : 1.4), ph: Math.random() * Math.PI * 2 };
    });
    bg = Array.from({ length: narrow ? 70 : 160 }, () => ({ x: Math.random() * w, y: Math.random() * h, v: Math.random() * 0.25 + 0.05, s: Math.random() * 1.2 + 0.3 }));
  };

  const ease = (t: number) => 1 - Math.pow(1 - t, 3);
  let raf = 0, running = true;

  const frame = (now: number) => {
    const t = reduce ? 1 : Math.min(1, (now - t0) / DUR);
    const k = ease(t);
    ctx.clearRect(0, 0, w, h);

    // drifting background noise
    for (const b of bg) {
      if (!reduce) { b.y -= b.v; if (b.y < -2) { b.y = h + 2; b.x = Math.random() * w; } }
      ctx.fillStyle = 'rgba(241,237,228,0.18)';
      ctx.fillRect(b.x, b.y, b.s, b.s);
    }

    const time = now / 1000;
    for (const p of ps) {
      // reverse diffusion: target + shrinking noise
      const noise = (1 - k) * 22;
      let gx = p.nx + (p.tx - p.nx) * k + Math.sin(time * 3 + p.ph) * noise;
      let gy = p.ny + (p.ty - p.ny) * k + Math.cos(time * 2.6 + p.ph) * noise;
      if (t >= 1 && !reduce) { gx += Math.sin(time * 0.9 + p.ph) * 0.6; gy += Math.cos(time * 0.8 + p.ph) * 0.6; }

      if (t < 1) { p.x = gx; p.y = gy; }
      else {
        // spring back to target + cursor repulsion
        if (mouse.on) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy, R = 110;
          if (d2 < R * R) { const d = Math.sqrt(d2) || 1; const f = (1 - d / R) * 3.2; p.vx += (dx / d) * f + (Math.random() - .5) * 1.2; p.vy += (dy / d) * f + (Math.random() - .5) * 1.2; }
        }
        p.vx += (gx - p.x) * 0.045; p.vy += (gy - p.y) * 0.045;
        p.vx *= 0.86; p.vy *= 0.86;
        p.x += p.vx; p.y += p.vy;
      }
      const disp = Math.min(1, Math.hypot(p.x - p.tx, p.y - p.ty) / 30);
      ctx.fillStyle = p.c ? `rgba(217,183,121,${0.95 - disp * 0.4})` : `rgba(241,237,228,${0.88 - disp * 0.45})`;
      ctx.fillRect(p.x, p.y, p.s, p.s);
    }
    if (stepEl) stepEl.textContent = String(Math.round((1 - k) * 1000)).padStart(4, '0');
    if (running && !reduce) raf = requestAnimationFrame(frame);
  };

  const start = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  const init = () => { build(); t0 = performance.now(); running = true; raf = requestAnimationFrame(frame); };
  (document.fonts?.load('400 64px "Instrument Serif"') ?? Promise.resolve()).then(init, init);

  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(() => { const done = performance.now() - t0 > DUR; build(); if (done) t0 = performance.now() - DUR; if (reduce) frame(performance.now()); }, 150); });
  canvas.parentElement!.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true; });
  canvas.parentElement!.addEventListener('pointerleave', () => { mouse.on = false; });
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}

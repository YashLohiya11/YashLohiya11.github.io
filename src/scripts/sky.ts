// One starfield, fixed to the screen. It is drawn in a worker where the
// browser supports it, so the stars keep breathing smoothly while the page
// scrolls. The canvas is sized to the tallest viewport (100lvh), so a phone's
// address bar hiding or showing never resizes or reshuffles the sky.
import { createSky } from './sky-core';

export function startSky(canvas: HTMLCanvasElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dims = () => ({
    w: canvas.clientWidth || innerWidth,
    h: canvas.clientHeight || innerHeight,
    dpr: Math.min(devicePixelRatio || 1, 1.5),
  });
  let cur = dims();

  let post: (m: object) => void;
  if ('transferControlToOffscreen' in canvas && typeof Worker !== 'undefined') {
    const worker = new Worker(new URL('./sky.worker.ts', import.meta.url), { type: 'module' });
    const off = canvas.transferControlToOffscreen();
    worker.postMessage({ type: 'init', canvas: off, reduce, ...cur }, [off]);
    post = (m) => worker.postMessage(m);
  } else {
    // Fallback: same drawing on the main thread at ~30 fps.
    const ctx = canvas.getContext('2d')!;
    const sky = createSky((w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), reduce);
    sky.resize(ctx, cur.w, cur.h, cur.dpr);
    sky.draw(ctx, performance.now());
    let raf = 0, last = 0, on = !reduce;
    const loop = (t: number) => {
      if (t - last >= 33) { last = t; sky.draw(ctx, t); }
      raf = on ? requestAnimationFrame(loop) : 0;
    };
    if (on) raf = requestAnimationFrame(loop);
    post = (m: any) => {
      if (m.type === 'resize') { sky.resize(ctx, m.w, m.h, m.dpr); sky.draw(ctx, performance.now()); }
      if (m.type === 'visible' && !reduce) { on = m.on; if (on && !raf) raf = requestAnimationFrame(loop); }
    };
  }

  document.addEventListener('visibilitychange', () => post({ type: 'visible', on: !document.hidden }));
  let rz = 0;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = window.setTimeout(() => {
      const n = dims();
      // Ignore height-only changes from mobile browser bars.
      if (Math.abs(n.w - cur.w) < 1 && Math.abs(n.h - cur.h) < 120 && n.dpr === cur.dpr) return;
      cur = n; post({ type: 'resize', ...n });
    }, 200);
  });
}

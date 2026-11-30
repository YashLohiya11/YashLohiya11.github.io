// Draws the starfield off the main thread, so scrolling and page work never
// interrupt the breathing.
import { createSky } from './sky-core';

let ctx: OffscreenCanvasRenderingContext2D | null = null;
let sky: ReturnType<typeof createSky> | null = null;
let running = false, reduce = false;
const raf: (cb: (t: number) => void) => unknown =
  (self as any).requestAnimationFrame?.bind(self) ?? ((cb) => setTimeout(() => cb(performance.now()), 16));

const loop = (t: number) => {
  if (!running) return;
  sky!.draw(ctx!, t);
  raf(loop);
};

self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  if (m.type === 'init') {
    reduce = m.reduce;
    ctx = (m.canvas as OffscreenCanvas).getContext('2d');
    sky = createSky((w, h) => new OffscreenCanvas(w, h), reduce);
    sky.resize(ctx!, m.w, m.h, m.dpr);
    sky.draw(ctx!, performance.now());
    if (!reduce) { running = true; raf(loop); }
  } else if (m.type === 'resize' && sky) {
    sky.resize(ctx!, m.w, m.h, m.dpr);
    sky.draw(ctx!, performance.now());
  } else if (m.type === 'visible' && sky && !reduce) {
    if (m.on && !running) { running = true; raf(loop); }
    if (!m.on) running = false;
  }
};

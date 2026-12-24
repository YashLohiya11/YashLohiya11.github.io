// The live demo on the video-streaming page. Markup and the first drawing are
// in src/components/figures/StreamingDemo.astro.
import dataUrl from '../../data/streaming.json?url';
import { agent, bufferBased, planner, playVideo, rateBased, readLayers } from './sim.js';
import { PICKS, PLAYERS, describe, freezes, nowShowing, qualityPath, screenAt, speedLine, speedPath, summary } from './view.js';
import { drawScene } from './scene';

const RATE = 10; // seconds of video for each second of the demo
const WIDTHS = [28, 48, 80, 136, 240, 640]; // pixels across at each quality, exaggerated
const rivals = { rateBased, bufferBased, planner } as Record<string, () => (s: unknown) => number>;
type Run = ReturnType<typeof playVideo>;

export function startDemo(root: HTMLElement) {
  const one = <T extends Element>(q: string) => root.querySelector<T>(q)!;
  const all = <T extends Element>(q: string) => [...root.querySelectorAll<T>(q)];
  const video = one<HTMLSelectElement>('[data-video]');
  const rival = one<HTMLSelectElement>('[data-rival]');
  const picks = all<HTMLButtonElement>('[data-pick]');
  const play = one<HTMLButtonElement>('[data-play]');
  const seek = one<HTMLInputElement>('[data-seek]');
  const chart = one<HTMLElement>('[data-chart]');
  const head = one<HTMLElement>('[data-head]');
  const clock = one<HTMLElement>('[data-time]');
  const screens = all<HTMLCanvasElement>('[data-canvas]').map((canvas, i) => ({
    ctx: canvas.getContext('2d')!, now: all<HTMLElement>('[data-now]')[i], spin: all<HTMLElement>('[data-spin]')[i], shown: '',
  }));
  const small = document.createElement('canvas');
  const pen = small.getContext('2d')!;

  let data: any, mine: any, names: Record<string, { long: string; short: string }>;
  let runs: Run[] = [], end = 1, time = 0, raf = 0, last = 0;

  const stamp = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  function paint() {
    runs.forEach((run, i) => {
      const s = screenAt(run, time), view = screens[i];
      const w = WIDTHS[s.quality];
      small.width = w; small.height = Math.round((w * 9) / 16);
      drawScene(pen, small.width, small.height, s.at / RATE);
      view.ctx.imageSmoothingEnabled = false;
      view.ctx.drawImage(small, 0, 0, 640, 360);
      view.spin.hidden = s.state === 'playing' || s.state === 'ended';
      const text = nowShowing(s);
      if (text !== view.shown) view.now.textContent = view.shown = text;
    });
    head.style.left = `${(time / end) * 100}%`;
    seek.value = String(time);
    seek.setAttribute('aria-valuetext', stamp(time));
    clock.textContent = `${stamp(time)} at ${RATE}×`;
  }

  const stop = () => { cancelAnimationFrame(raf); raf = 0; play.textContent = time >= end ? 'Replay' : 'Play'; };
  function frame(now: number) {
    time = Math.min(end, time + ((now - last) / 1000) * RATE);
    last = now;
    paint();
    if (time >= end) stop(); else raf = requestAnimationFrame(frame);
  }
  const start = () => { if (time >= end) time = 0; play.textContent = 'Pause'; last = performance.now(); raf = requestAnimationFrame(frame); };
  const goTo = (t: number) => { time = Math.min(end, Math.max(0, t)); if (!raf) play.textContent = time >= end ? 'Replay' : 'Play'; paint(); };

  // Run both players on the chosen video and redraw everything.
  function choose() {
    const [name, from] = video.value.split('|');
    const recording = data.recordings.find((r: any) => r.name === name);
    runs = [mine, rivals[rival.value]].map((player) => playVideo(player, recording, data.sizes, +from));
    end = Math.max(...runs.map((r) => r.end));

    all<SVGElement>('.sd-row svg').forEach((svg) => svg.setAttribute('viewBox', `0 0 ${end} 100`));
    one('[data-speed]').setAttribute('d', speedPath(speedLine(recording, +from, end)));
    all('[data-quality]').forEach((path, i) => path.setAttribute('d', qualityPath(runs[i])));
    all('[data-freezes]').forEach((g, i) => {
      g.replaceChildren(...freezes(runs[i]).map((f: { from: number; to: number }) => {
        const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        r.setAttribute('x', String(f.from)); r.setAttribute('width', String(f.to - f.from)); r.setAttribute('y', '0'); r.setAttribute('height', '100');
        return r;
      }));
    });
    const other = PLAYERS[rival.value as keyof typeof PLAYERS];
    root.querySelectorAll<HTMLElement>('.sd-screen:not(.mine) [data-name], .sd-row:not(.mine) [data-name], thead [data-name]').forEach((el) => (el.textContent = other));
    const stats = runs.map(summary);
    all<HTMLElement>('[data-stat]').forEach((td, i) => (td.textContent = stats[i % 2][td.dataset.stat as keyof (typeof stats)[0]]));

    const pick = PICKS.findIndex((p) => p.recording === name && p.start === +from);
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(i === pick)));
    const gap = runs[0].score - runs[1].score, rivalName = other === 'Planner (RobustMPC)' ? 'the planner' : `the ${other.toLowerCase()} method`;
    one('[data-note]').textContent = pick >= 0 && rival.value === 'rateBased'
      ? PICKS[pick].note
      : `${names[name].long}, from minute ${+from / 60}. The agent scores ${Math.abs(gap) < 0.005 ? 'the same as' : `${Math.abs(gap).toFixed(2)} a chunk ${gap > 0 ? 'more' : 'less'} than`} ${rivalName}.`;
    seek.max = end.toFixed(1);
    // Open where the two pictures differ most, so the point shows before anyone presses play.
    let best = -1;
    for (let t = 20; t < end - 20; t += 2) {
      const [a, b] = runs.map((r) => screenAt(r, t));
      const d = a.state === 'playing' && b.state === 'playing' ? Math.abs(a.quality - b.quality) : 0;
      if (d > best) { best = d; time = t; }
    }
    goTo(time);
  }

  async function load() {
    try { data = await (await fetch(dataUrl)).json(); }
    catch { clock.textContent = "Couldn't load"; return; }
    mine = agent(readLayers(data.weights, data.shapes));
    names = describe(data.recordings);
    play.disabled = seek.disabled = false;
    choose();
    video.addEventListener('change', choose);
    rival.addEventListener('change', choose);
    picks.forEach((b, i) => b.addEventListener('click', () => { video.value = `${PICKS[i].recording}|${PICKS[i].start}`; choose(); }));
    play.addEventListener('click', () => (raf ? stop() : start()));
    seek.addEventListener('input', () => goTo(+seek.value));
    // Drag across the chart to move through the video.
    const at = (e: PointerEvent) => { const r = chart.getBoundingClientRect(); goTo(((e.clientX - r.left) / r.width) * end); };
    chart.addEventListener('pointerdown', (e) => { if (e.button === 0) { stop(); chart.setPointerCapture(e.pointerId); at(e); } });
    chart.addEventListener('pointermove', (e) => { if (chart.hasPointerCapture(e.pointerId)) at(e); });
    // Pause when it leaves the screen.
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && raf) stop(); }).observe(root);
  }

  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '400px 0px' });
  near.observe(root);
}

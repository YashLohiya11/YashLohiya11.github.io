// Small force layout for the hero graph: anchors, edge springs and box
// collision. Nodes can be dragged; hovering highlights a node's neighbours.

type N = {
  id: string; el: SVGGElement; fx: number; fy: number;
  x: number; y: number; vx: number; vy: number; ax: number; ay: number;
  hw: number; hh: number; oy: number; pinned: boolean;
};

export function startGraph(svg: SVGSVGElement) {
  const stage = svg.parentElement as HTMLElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lines = [...svg.querySelectorAll<SVGLineElement>('.ge')];
  const nodes: N[] = [...svg.querySelectorAll<SVGGElement>('.gn')].map((el) => ({
    id: el.dataset.id!, el, fx: +el.dataset.fx!, fy: +el.dataset.fy!,
    x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, hw: 0, hh: 0, oy: 0, pinned: false,
  }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const links = lines.map((l) => ({ el: l, a: byId.get(l.dataset.a!)!, b: byId.get(l.dataset.b!)! }));
  const nbrs = new Map<string, Set<string>>();
  for (const { a, b } of links) {
    (nbrs.get(a.id) ?? nbrs.set(a.id, new Set()).get(a.id)!).add(b.id);
    (nbrs.get(b.id) ?? nbrs.set(b.id, new Set()).get(b.id)!).add(a.id);
  }

  let W = 0, H = 0, alpha = 0, raf = 0;

  // Fit project boxes to their text, and record each node's collision box.
  for (const n of nodes) {
    if (n.el.classList.contains('project')) {
      const rect = n.el.querySelector('rect')!;
      const w = Math.max(...[...n.el.querySelectorAll('text')].map((t) => t.getBBox().width)) + 30;
      rect.setAttribute('x', String(-w / 2)); rect.setAttribute('width', String(w));
    }
    const bb = n.el.getBBox();
    n.hw = bb.width / 2 + 6; n.hh = bb.height / 2 + 5; n.oy = bb.y + bb.height / 2;
  }

  function layout(scatter: boolean) {
    const r = stage.getBoundingClientRect();
    W = Math.max(280, r.width); H = Math.max(300, r.height);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    for (const n of nodes) {
      n.ax = n.fx * W; n.ay = n.fy * H; n.pinned = false;
      const s = scatter && !reduce ? 0.18 : 0;
      n.x = n.ax + (W / 2 - n.ax) * s; n.y = n.ay + (H / 2 - n.ay) * s; n.vx = n.vy = 0;
    }
  }

  function tick() {
    const k = Math.min(W, H) * 0.34;
    for (const n of nodes) {
      n.vx += (n.ax - n.x) * 0.03; n.vy += (n.ay - n.y) * 0.03;
    }
    for (const { a, b } of links) {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const f = ((d - k) / d) * 0.006;
      a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
    }
    for (const n of nodes) {
      if (n.pinned) { n.vx = n.vy = 0; continue; }
      n.vx *= 0.72; n.vy *= 0.72; n.x += n.vx; n.y += n.vy;
    }
    // Resolve overlaps between boxes (positional, so it never explodes).
    for (let it = 0; it < 2; it++) {
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = b.x - a.x, dy = (b.y + b.oy) - (a.y + a.oy);
        const ox = a.hw + b.hw - Math.abs(dx), oy = a.hh + b.hh - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        const wa = a.pinned ? 0 : b.pinned ? 1 : 0.5, wb = 1 - wa;
        if (ox < oy) { const s = Math.sign(dx) || 1; a.x -= s * ox * wa; b.x += s * ox * wb; }
        else { const s = Math.sign(dy) || 1; a.y -= s * oy * wa; b.y += s * oy * wb; }
      }
    }
    for (const n of nodes) {
      n.x = Math.min(W - n.hw - 4, Math.max(n.hw + 4, n.x));
      n.y = Math.min(H - n.hh - n.oy - 4, Math.max(n.hh - n.oy + 4, n.y));
    }
  }

  function draw() {
    for (const n of nodes) n.el.setAttribute('transform', `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`);
    for (const { el, a, b } of links) {
      el.setAttribute('x1', a.x.toFixed(1)); el.setAttribute('y1', a.y.toFixed(1));
      el.setAttribute('x2', b.x.toFixed(1)); el.setAttribute('y2', b.y.toFixed(1));
    }
  }

  function loop() {
    tick(); draw();
    alpha *= 0.96;
    // Stop as soon as nothing visibly moves, so the page goes fully idle.
    const moving = nodes.some((n) => Math.abs(n.vx) + Math.abs(n.vy) > 0.05);
    raf = alpha > 0.02 && (moving || alpha > 0.5) ? requestAnimationFrame(loop) : 0;
  }
  function heat(a = 1) {
    if (reduce) { for (let i = 0; i < 300; i++) tick(); draw(); return; }
    alpha = Math.max(alpha, a);
    if (!raf) raf = requestAnimationFrame(loop);
  }

  // Settle once before showing, so the first frame is already tidy.
  layout(false);
  for (let i = 0; i < 300; i++) tick();
  const settled = nodes.map((n) => [n.x, n.y]);
  nodes.forEach((n, i) => { n.ax = settled[i][0]; n.ay = settled[i][1]; });
  if (!reduce) {
    for (const n of nodes) { n.x = n.ax + (W / 2 - n.ax) * 0.25; n.y = n.ay + (H / 2 - n.ay) * 0.25; }
  }
  draw();
  svg.classList.add('ready');
  setTimeout(() => svg.classList.add('settled'), reduce ? 0 : 1900);
  heat(1);

  let lastW = W;
  new ResizeObserver(() => {
    const w = stage.getBoundingClientRect().width;
    if (Math.abs(w - lastW) < 2) return;
    lastW = w; layout(false); for (let i = 0; i < 300; i++) tick(); draw();
  }).observe(stage);

  // Hover / focus highlighting.
  const focus = (id: string | null) => {
    svg.classList.toggle('focus', !!id);
    const set = id ? new Set([id, ...(nbrs.get(id) ?? [])]) : new Set<string>();
    for (const n of nodes) n.el.classList.toggle('hl', set.has(n.id));
    for (const { el, a, b } of links) el.classList.toggle('hl', !!id && (a.id === id || b.id === id));
  };

  // Dragging.
  const toLocal = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  let drag: { n: N; dx: number; dy: number; moved: number; sx: number; sy: number } | null = null;
  // Moves are followed on the window. Capturing the pointer on the node instead
  // would redirect the click to it, and the link inside would never open.
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const { n } = drag;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy));
    if (drag.moved < 4) return;
    const p = toLocal(e);
    n.x = p.x + drag.dx; n.y = p.y + drag.dy; n.ax = n.x; n.ay = n.y;
    heat(0.6);
  };
  const end = () => {
    if (!drag) return;
    const { n, moved } = drag;
    n.pinned = false; n.el.classList.remove('dragging');
    n.el.dataset.moved = moved >= 4 ? '1' : '';
    drag = null; heat(0.5);
    removeEventListener('pointermove', move);
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  for (const n of nodes) {
    n.el.addEventListener('pointerenter', () => { if (!drag) focus(n.id); });
    n.el.addEventListener('pointerleave', () => { if (!drag) focus(null); });
    // Focus listeners go on the project links only: Chromium makes any SVG
    // element with a focus listener a tab stop, which put every skill dot in
    // the keyboard order.
    const link = n.el.querySelector('a');
    link?.addEventListener('focus', () => focus(n.id));
    link?.addEventListener('blur', () => focus(null));
    n.el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const p = toLocal(e);
      drag = { n, dx: n.x - p.x, dy: n.y - p.y, moved: 0, sx: e.clientX, sy: e.clientY };
      n.pinned = true; n.el.classList.add('dragging');
      focus(n.id);
      addEventListener('pointermove', move);
    });
    // Links are draggable by default, which would cancel our own dragging.
    n.el.addEventListener('dragstart', (e) => e.preventDefault());
    n.el.addEventListener('click', (e) => { if (n.el.dataset.moved) { e.preventDefault(); n.el.dataset.moved = ''; } });
  }
}

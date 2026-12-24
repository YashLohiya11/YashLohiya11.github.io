// The "video": an evening view from a train, drawn in code. `t` is the time in
// the scene, in seconds. Drawn small and scaled up, it looks like low quality.
const TAU = Math.PI * 2;
const hash = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

export function drawScene(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.setTransform(w / 320, 0, 0, h / 180, 0, 0); // draw as if on 320 × 180
  const sky = ctx.createLinearGradient(0, 0, 0, 130);
  sky.addColorStop(0, '#232a52'); sky.addColorStop(0.55, '#8d5a7b'); sky.addColorStop(1, '#f6a56b');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 320, 180);

  ctx.fillStyle = '#ffe2b0';
  ctx.beginPath(); ctx.arc(226, 96, 17, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e9e6ff';
  for (let i = 0; i < 26; i++) ctx.fillRect(hash(i) * 320, hash(i + 50) * 52, 1, 1);

  // A few birds: thin lines, the first thing to go when quality drops.
  ctx.strokeStyle = '#2a2440'; ctx.lineWidth = 0.9;
  for (let i = 0; i < 6; i++) {
    const x = (((90 + i * 13 + t * 7) % 360) + 360) % 360 - 20, y = 58 + (i % 3) * 7, f = 2.4 + Math.sin(t * 9 + i) * 1.6;
    ctx.beginPath(); ctx.moveTo(x - 4, y - f); ctx.quadraticCurveTo(x - 1, y - 1, x, y); ctx.quadraticCurveTo(x + 1, y - 1, x + 4, y - f); ctx.stroke();
  }

  const ridge = (color: string, base: number, size: number, speed: number, k: number) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 180);
    for (let x = 0; x <= 320; x += 4) {
      const u = (x + t * speed) * k;
      ctx.lineTo(x, base - size * (0.5 + 0.3 * Math.sin(u) + 0.2 * Math.sin(u * 2.3 + 1) + 0.12 * Math.sin(u * 5.1 + 2)));
    }
    ctx.lineTo(320, 180); ctx.fill();
  };
  ridge('#6a4a72', 122, 46, 3, 0.02);
  ridge('#40345a', 138, 34, 9, 0.027);

  // Houses with lit windows, then fir trees, passing at different speeds.
  const pass = (count: number, gap: number, speed: number, draw: (x: number, i: number) => void) => {
    const span = count * gap, first = Math.floor((t * speed) / gap);
    for (let j = -1; j < Math.ceil(320 / gap) + 2; j++) { const i = first + j; draw(i * gap - t * speed + hash(((i % span) + span) % span) * gap * 0.6, i); }
  };
  ctx.fillStyle = '#231d38'; ctx.fillRect(0, 132, 320, 48);
  pass(40, 74, 26, (x, i) => {
    if (hash(i + 9) < 0.35) return;
    ctx.fillStyle = '#17132a'; ctx.fillRect(x, 119, 26, 15);
    ctx.beginPath(); ctx.moveTo(x - 3, 119); ctx.lineTo(x + 13, 109); ctx.lineTo(x + 29, 119); ctx.fill();
    ctx.fillStyle = '#ffd27a'; ctx.fillRect(x + 4, 123, 4, 5); ctx.fillRect(x + 11, 123, 4, 5); ctx.fillRect(x + 18, 123, 4, 5);
  });
  pass(60, 23, 62, (x, i) => {
    const s = 0.75 + hash(i + 3) * 0.75;
    ctx.fillStyle = '#0e1020'; ctx.fillRect(x - 1, 146, 2, 14);
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x, 146 - (30 - k * 9) * s); ctx.lineTo(x - (5 + k * 3) * s, 150 - (16 - k * 8) * s); ctx.lineTo(x + (5 + k * 3) * s, 150 - (16 - k * 8) * s); ctx.fill(); }
  });
  ctx.fillStyle = '#0a0b16'; ctx.fillRect(0, 156, 320, 24);
  // Poles and a wire beside the track.
  ctx.strokeStyle = '#0a0b16'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(320, 44); ctx.stroke();
  ctx.fillStyle = '#0a0b16';
  pass(20, 190, 150, (x) => { ctx.fillRect(x, 38, 4, 130); ctx.fillRect(x - 9, 44, 22, 2.5); });
}

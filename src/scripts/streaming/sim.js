// The streaming simulator and the players from github.com/YashLohiya11/abr-rl,
// ported from Python so the trained agent can run in the page.
// tests/streaming.test.js checks that every decision on all 84 test videos
// matches the Python version.

export const KBPS = [300, 750, 1200, 1850, 2850, 4300]; // six quality levels
export const LINES = ['240p', '360p', '480p', '720p', '1080p', '1440p'];
const MBPS = KBPS.map((k) => k / 1000);
export const CHUNKS = 48; // one video = 48 chunks of 4 seconds
export const CHUNK_S = 4;
const MAX_BUFFER_S = 60;
const RTT_S = 0.08;
const PAYLOAD = 0.95;
const FREEZE_PENALTY = 4.3;
const HISTORY = 8;

export class Stream {
  // recording: { t: sample times (s), v: speeds (Mbit/s) }, sizes: [quality][chunk] in bytes
  constructor(recording, sizes, startS = 0) {
    this.durations = recording.t.slice(1).map((t, i) => t - recording.t[i]);
    this.speeds = recording.v.slice(1); // a sample describes the interval that ends at its time
    this.sizes = sizes;
    this.seg = 0;
    this.offset = 0;
    if (startS > 0) this.move(startS, null);
    this.chunk = 0;
    this.buffer = 0;
    this.last = 1;
    this.clock = 0;
    this.speedHistory = new Array(HISTORY).fill(0);
    this.timeHistory = new Array(HISTORY).fill(0);
  }

  // Move along the recording for some seconds, or until some bits have arrived.
  move(seconds, bits) {
    let elapsed = 0;
    for (;;) {
      const left = this.durations[this.seg] - this.offset;
      if (bits !== null) {
        const rate = this.speeds[this.seg] * 1e6 * PAYLOAD;
        if (rate > 0 && rate * left >= bits) {
          this.offset += bits / rate;
          return elapsed + bits / rate;
        }
        bits -= rate * left;
      } else {
        if (left >= seconds) {
          this.offset += seconds;
          return elapsed + seconds;
        }
        seconds -= left;
      }
      elapsed += left;
      this.seg = (this.seg + 1) % this.durations.length;
      this.offset = 0;
    }
  }

  // Download one chunk at the chosen quality.
  step(quality) {
    const from = this.clock;
    const before = this.buffer;
    const bits = this.sizes[quality][this.chunk] * 8;
    const download = this.move(0, bits) + RTT_S;
    const freeze = Math.max(download - before, 0);
    this.buffer = Math.max(before - download, 0) + CHUNK_S;
    let wait = 0;
    if (this.buffer > MAX_BUFFER_S) {
      wait = Math.ceil((this.buffer - MAX_BUFFER_S) / 0.5 - 1e-9) * 0.5;
      this.move(wait, null);
      this.buffer -= wait;
    }
    const reward = MBPS[quality] - FREEZE_PENALTY * freeze - Math.abs(MBPS[quality] - MBPS[this.last]);
    this.speedHistory = [...this.speedHistory.slice(1), bits / download / 1e6];
    this.timeHistory = [...this.timeHistory.slice(1), download];
    this.last = quality;
    this.chunk += 1;
    this.clock += download + wait;
    // shown: when this chunk reaches the screen, after what was already stored has played
    return { quality, reward, freeze, shown: from + Math.max(before, download) };
  }

  // The 25 numbers the agent sees.
  observation() {
    const next = MBPS.map((_, q) => (this.chunk < CHUNKS ? this.sizes[q][this.chunk] / 1e6 : 0));
    return [
      MBPS[this.last] / MBPS[5],
      this.buffer / MAX_BUFFER_S,
      ...this.speedHistory.map((s) => s / 5),
      ...this.timeHistory.map((s) => s / 10),
      ...next,
      (CHUNKS - this.chunk) / CHUNKS,
    ].map((x) => Math.fround(Math.min(10, Math.max(0, x))));
  }
}

// ---- Players: each returns a function (stream) => quality ----

const recentSpeeds = (s) => s.speedHistory.slice(-5).filter((x) => x > 0);
const harmonicMean = (xs) => xs.length / xs.reduce((sum, x) => sum + 1 / x, 0);

// Highest quality that fits under the recent speed.
export const rateBased = () => (s) => {
  const past = recentSpeeds(s);
  if (!past.length) return 0;
  const kbps = harmonicMean(past) * 1000;
  return Math.max(0, KBPS.findLastIndex((k) => k <= kbps));
};

// Decides from the buffer alone (Huang et al., SIGCOMM 2014).
export const bufferBased = () => (s) => {
  if (s.buffer < 5) return 0;
  if (s.buffer >= 15) return 5;
  return Math.floor((5 * (s.buffer - 5)) / 10);
};

// RobustMPC (Yin et al., SIGCOMM 2015): predicts the speed, tries every plan for the next five chunks.
export const planner = () => {
  const errors = [];
  let lastPrediction = null;
  return (s) => {
    const past = recentSpeeds(s);
    if (!past.length) return 0;
    const actual = past[past.length - 1];
    if (lastPrediction !== null) errors.push(Math.abs(lastPrediction - actual) / actual);
    let speed = harmonicMean(past);
    lastPrediction = speed;
    if (errors.length) speed /= 1 + Math.max(...errors.slice(-5));

    const depth = Math.min(5, CHUNKS - s.chunk);
    const downloads = [];
    for (let i = 0; i < depth; i++)
      downloads.push(MBPS.map((_, q) => (s.sizes[q][s.chunk + i] * 8) / 1e6 / speed + RTT_S));
    let best = -Infinity;
    let choice = 0;
    // Depth-first, first quality first, so ties go to the same plan as in Python.
    const search = (i, buffer, last, score, first) => {
      if (i === depth) {
        if (score > best) {
          best = score;
          choice = first;
        }
        return;
      }
      for (let q = 0; q < 6; q++) {
        const d = downloads[i][q];
        const freeze = Math.max(d - buffer, 0);
        const after = Math.min(Math.max(buffer - d, 0) + CHUNK_S, MAX_BUFFER_S);
        const gain = MBPS[q] - FREEZE_PENALTY * freeze - Math.abs(MBPS[q] - MBPS[last]);
        search(i + 1, after, q, score + gain, i ? first : q);
      }
    };
    search(0, s.buffer, s.last, 0, 0);
    return choice;
  };
};

// The trained agent: a small neural network, 25 inputs -> 128 -> 128 -> one value per quality.
export const agent = (layers) => () => (s) => {
  let x = s.observation();
  layers.forEach(({ w, b, rows, cols }, l) => {
    const y = new Array(rows);
    for (let r = 0; r < rows; r++) {
      let sum = b[r];
      for (let c = 0; c < cols; c++) sum += w[r * cols + c] * x[c];
      y[r] = l < layers.length - 1 ? Math.max(sum, 0) : sum;
    }
    x = y;
  });
  return x.indexOf(Math.max(...x));
};

// Weights are stored as base64 float32, layer by layer: weights, then biases.
export function readLayers(base64, shapes) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const all = new Float32Array(bytes.buffer);
  let at = 0;
  return shapes.map(([rows, cols]) => {
    const w = all.subarray(at, (at += rows * cols));
    const b = all.subarray(at, (at += rows));
    return { w, b, rows, cols };
  });
}

export function playVideo(makePlayer, recording, sizes, startS) {
  const stream = new Stream(recording, sizes, startS);
  const choose = makePlayer();
  const chunks = [];
  while (stream.chunk < CHUNKS) chunks.push(stream.step(choose(stream)));
  const later = chunks.slice(1); // the first wait is start-up, not a freeze
  return {
    chunks,
    end: chunks[CHUNKS - 1].shown + CHUNK_S,
    score: chunks.reduce((sum, c) => sum + c.reward, 0) / CHUNKS,
    freeze: later.reduce((sum, c) => sum + c.freeze, 0),
    kbps: chunks.reduce((sum, c) => sum + KBPS[c.quality], 0) / CHUNKS,
    switches: later.filter((c, i) => c.quality !== chunks[i].quality).length,
  };
}

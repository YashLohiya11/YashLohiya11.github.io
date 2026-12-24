// Turns simulator runs into words and drawings. Pure functions, used both when
// the site is built (so the demo works before any script runs) and in the page.
import { CHUNK_S, KBPS, LINES } from './sim.js';

export const PLAYERS = {
  rateBased: 'Speed-based',
  bufferBased: 'Buffer-based',
  planner: 'Planner (RobustMPC)',
};

// Videos picked to show a fair range. Their notes say how each was chosen.
export const PICKS = [
  {
    label: 'A typical one', recording: 'train.vestby-oslo-report.2011-02-11_1530CET.log', start: 1200,
    note: "In the middle of the 84 test videos for how much the agent gains over the speed-based method. The agent keeps a sharper picture, but changes quality more often.",
  },
  {
    label: 'One it loses', recording: 'trace_941752_http---www.facebook.com', start: 0,
    note: 'The test video where the agent does worst against the speed-based method. The connection is slow, the agent aims too high, and the picture freezes.',
  },
  {
    label: 'The connection dies', recording: 'trace_397686_http---www.facebook.com', start: 1500,
    note: 'The hardest test video. The connection drops for over a minute, so every player freezes. The agent freezes for the shortest time, then makes a mistake: it jumps straight to the top quality.',
  },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Plain names for the recordings, a long and a short one:
// "bus.ljansbakken-oslo-report.2010-09-29_1628CEST.log" -> "3G on a bus in Oslo, 29 Sep 2010 at 16:28" and "Bus, 29 Sep 16:28"
export function describe(recordings) {
  let home = 0;
  return Object.fromEntries(recordings.map(({ name }) => {
    const m = name.match(/^([a-z]+)\..*\.(\d{4})-(\d\d)-(\d\d)_(\d\d)(\d\d)/);
    if (!m) { home++; return [name, { long: `US home broadband, connection ${home}`, short: `US home ${home}` }]; }
    const [, by, year, month, date, hour, minute] = m;
    const day = `${+date} ${months[month - 1]}`;
    return [name, {
      long: `3G on a ${by} ${by === 'train' ? 'to' : 'in'} Oslo, ${day} ${year} at ${hour}:${minute}`,
      short: `${by[0].toUpperCase()}${by.slice(1)}, ${day} ${hour}:${minute}`,
    }];
  }));
}

// What is on the screen at a given moment?
export function screenAt(run, time) {
  if (time < run.chunks[0].shown) return { state: 'loading', quality: 0, at: 0 };
  const i = run.chunks.findLastIndex((c) => c.shown <= time);
  const into = time - run.chunks[i].shown;
  if (into < CHUNK_S) return { state: 'playing', quality: run.chunks[i].quality, at: i * CHUNK_S + into };
  if (i === run.chunks.length - 1) return { state: 'ended', quality: run.chunks[i].quality, at: (i + 1) * CHUNK_S };
  return { state: 'frozen', quality: run.chunks[i].quality, at: (i + 1) * CHUNK_S };
}

// Speed of the connection, sampled once a second.
export function speedLine(recording, start, end) {
  const span = recording.t[recording.t.length - 1] - recording.t[0];
  const points = [];
  let i = 0;
  for (let s = 0; s <= Math.ceil(end); s++) {
    const at = recording.t[0] + ((start + s) % span);
    if (i && at < recording.t[i - 1]) i = 0;
    while (i < recording.t.length - 1 && recording.t[i] < at) i++;
    points.push(recording.v[i]);
  }
  return points;
}

const n = (x) => +x.toFixed(2);
// An area chart of the speed, 100 units high. The scale is the same for every
// video: 0 to 5 Mbit/s, just above what the top quality needs.
export function speedPath(points) {
  return `M0 100${points.map((v, s) => `L${s} ${n(100 - Math.min(v / 5, 1) * 100)}`).join('')}L${points.length - 1} 100Z`;
}
// A step line of the quality on screen, 100 units high, with gaps where the picture is frozen.
export function qualityPath(run) {
  const y = (q) => n(92 - q * 16.8);
  let d = '';
  let last = null;
  for (const c of run.chunks) {
    const joined = last && c.shown - last.end < 0.02;
    d += `${joined ? (c.quality === last.q ? '' : `V${y(c.quality)}`) : `M${n(c.shown)} ${y(c.quality)}`}H${n(c.shown + CHUNK_S)}`;
    last = { q: c.quality, end: c.shown + CHUNK_S };
  }
  return d;
}
export function freezes(run) {
  const out = [];
  run.chunks.forEach((c, i) => {
    if (!i) return;
    const from = run.chunks[i - 1].shown + CHUNK_S;
    if (c.shown - from > 0.02) out.push({ from, to: c.shown });
  });
  return out;
}

const seconds = (s) => (s < 0.05 ? 'none' : `${s < 10 ? s.toFixed(1) : Math.round(s)} s`);
export const summary = (run) => ({
  quality: `${Math.round(run.kbps).toLocaleString('en-US')} kbit/s`,
  frozen: seconds(run.freeze),
  changes: String(run.switches),
  score: run.score.toFixed(2).replace('-', '−'),
});
export const nowShowing = ({ state, quality }) =>
  state === 'loading' ? 'loading' : state === 'frozen' ? 'frozen' : `${LINES[quality]}, ${KBPS[quality].toLocaleString('en-US')} kbit/s`;

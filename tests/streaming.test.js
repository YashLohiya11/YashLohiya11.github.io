// The streaming demo runs a JavaScript copy of the simulator and the trained
// agent. This checks the copy against the Python project: the same decision
// for every chunk of all 84 test videos, for all four players.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHUNKS, CHUNK_S, agent, bufferBased, planner, playVideo, rateBased, readLayers } from '../src/scripts/streaming/sim.js';

const read = (path) => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const data = read('../src/data/streaming.json');
const expected = read('./streaming-reference.json');
const recordings = Object.fromEntries(data.recordings.map((r) => [r.name, r]));
const players = { agent: agent(readLayers(data.weights, data.shapes)), rateBased, bufferBased, planner };

for (const [name, player] of Object.entries(players)) {
  test(`${name} makes the same decisions as in Python on all 84 videos`, () => {
    assert.equal(expected[name].length, 84);
    for (const video of expected[name]) {
      const run = playVideo(player, recordings[video.recording], data.sizes, video.start);
      const where = `${video.recording} from ${video.start} s`;
      assert.equal(run.chunks.map((c) => c.quality).join(''), video.qualities, where);
      // Recording times are stored rounded to a millisecond, which moves the score a little.
      assert.ok(Math.abs(run.score - video.score) < 1e-3, `score, ${where}`);
      assert.ok(Math.abs(run.freeze - video.freeze) < 1e-3, `freeze, ${where}`);
    }
  });
}

test('chunks reach the screen in order, and gaps between them are the freezes', () => {
  for (const player of Object.values(players)) {
    for (const { recording, start } of expected.agent) {
      const { chunks, freeze } = playVideo(player, recordings[recording], data.sizes, start);
      let gaps = 0;
      for (let i = 1; i < CHUNKS; i++) {
        const gap = chunks[i].shown - chunks[i - 1].shown - CHUNK_S;
        assert.ok(gap > -1e-6);
        gaps += gap;
      }
      assert.ok(Math.abs(gaps - freeze) < 1e-6);
    }
  }
});

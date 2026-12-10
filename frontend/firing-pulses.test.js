import assert from 'node:assert/strict';
import test from 'node:test';
import { FiringPulses, PULSE_MS } from './firing-pulses.js';
import { blendRows } from './scene-math.js';

const tag = '9007199254740993';
const row = (cooldown = 0) => [tag, 48, 1, 1, 2, 14, 0.5, 0, 1, 1, 0, cooldown];
const packet = (frame, loop, units = [row()], extra = {}) => ({
  session_id: 'session',
  frame_id: frame,
  game_loop: loop,
  units,
  state: { paused: false, speed: 1 },
  ...extra,
});
const ranged = new Set([48]);
const players = new Set([1]);
const update = (f, p, now) => f.update(p, now, ranged, players);
function baseline() {
  const f = new FiringPulses();
  update(f, packet(1, 100), 0);
  return f;
}

test('a reported cooldown rise produces a brief fading pulse with the exact tag', () => {
  const f = baseline();
  update(f, packet(2, 102, [row(11.09)]), 67);
  assert.equal(f.strength(tag, 67), 1);
  assert.equal(f.strength('9007199254740992', 67), 0);
  assert.ok(Math.abs(f.strength(tag, 67 + PULSE_MS / 2) - 0.5) < 1e-9);
  assert.equal(f.strength(tag, 67 + PULSE_MS), 0);
});

test('new connections, new units, missing and invalid cooldowns do not infer shots', () => {
  for (const before of [null, undefined, NaN, Infinity, -1]) {
    const initial = row();
    initial[11] = before;
    const f = new FiringPulses();
    update(f, packet(1, 100, [initial]), 0);
    update(f, packet(2, 102, [row(10)]), 67);
    assert.equal(f.pulses.size, 0);
  }
  const f = new FiringPulses();
  update(f, packet(1, 100, [row(10)]), 0);
  assert.equal(f.pulses.size, 0);
  const added = row(10);
  added[0] = 'new';
  update(f, packet(2, 102, [added]), 67);
  assert.equal(f.pulses.size, 0);
});

test('missing ranged-type data disables firing hints instead of guessing', () => {
  const noTypes = new FiringPulses();
  noTypes.update(packet(1, 100), 0, new Set(), players);
  noTypes.update(packet(2, 102, [row(10)]), 67, new Set(), players);
  assert.equal(noTypes.pulses.size, 0);
});

test('active pulses are removed if that unit morphs, changes owner/mode or teleports', () => {
  for (const change of [
    (r) => (r[1] = 49),
    (r) => (r[2] = 2),
    (r) => (r[10] = 1),
    (r) => (r[3] += 10),
  ]) {
    const f = baseline();
    update(f, packet(2, 102, [row(10)]), 67);
    assert.equal(f.pulses.size, 1);
    const next = row(9);
    change(next);
    update(f, packet(3, 104, [next]), 100);
    assert.equal(f.pulses.size, 0);
  }
});

test('unchanged, falling, jittering or absent cooldowns do not pulse', () => {
  for (const after of [10, 2, 0, null, undefined, NaN, Infinity, -1, 10.01]) {
    const f = new FiringPulses();
    update(f, packet(1, 100, [row(10)]), 0);
    update(f, packet(2, 102, [row(after)]), 67);
    assert.equal(f.pulses.size, 0);
  }
});

test('melee/unknown types, neutral owners and reported zero-health units do not pulse', () => {
  for (const change of [
    (r) => (r[1] = 105),
    (r) => (r[2] = 16),
    (r) => (r[8] = 0),
  ]) {
    const before = row();
    const after = row(10);
    change(before);
    change(after);
    const f = new FiringPulses();
    update(f, packet(1, 100, [before]), 0);
    update(f, packet(2, 102, [after]), 67);
    assert.equal(f.pulses.size, 0);
  }
});

test('same-capture selection/role updates neither retrigger nor extend an existing pulse', () => {
  const f = baseline();
  const p = packet(2, 102, [row(10)]);
  update(f, p, 67);
  update(f, { ...p, state: { ...p.state, is_controller: true } }, 150);
  assert.ok(Math.abs(f.strength(tag, 150) - (1 - 83 / PULSE_MS)) < 1e-9);
  update(f, p, 400);
  assert.equal(f.pulses.size, 0);
});

test('morphs, ownership/mode changes and teleports do not manufacture firing events', () => {
  for (const change of [
    (r) => (r[1] = 49),
    (r) => (r[2] = 2),
    (r) => (r[10] = 1),
    (r) => (r[3] += 10),
  ]) {
    const f = baseline();
    const r = row(10);
    change(r);
    update(f, packet(2, 102, [r]), 67);
    assert.equal(f.pulses.size, 0);
  }
});

test('long wall/loop gaps, backwards loops and session changes reset the baseline', () => {
  for (const [p, time] of [
    [packet(2, 102, [row(10)]), 300],
    [packet(2, 200, [row(10)]), 67],
    [packet(2, 99, [row(10)]), 67],
    [packet(2, 102, [row(10)], { session_id: 'next' }), 67],
  ]) {
    const f = baseline();
    update(f, p, time);
    assert.equal(f.pulses.size, 0);
  }
});

test('pause/resume and speed changes clear pulses without stale resets firing again', () => {
  for (const state of [
    { paused: true, speed: 1 },
    { paused: false, speed: 2 },
  ]) {
    const f = baseline();
    update(f, packet(2, 102, [row(10)]), 67);
    update(f, packet(2, 102, [row(10)], { state }), 80);
    assert.equal(f.pulses.size, 0);
    update(f, packet(3, 104, [row(20)]), 100);
    assert.equal(f.pulses.size, 0);
  }
});

test('unreported units clear active pulses and reappearance establishes a fresh baseline', () => {
  const f = baseline();
  update(f, packet(2, 102, [row(10)]), 67);
  update(f, packet(3, 104, []), 100);
  assert.equal(f.pulses.size, 0);
  update(f, packet(4, 106, [row(15)]), 150);
  assert.equal(f.pulses.size, 0);
});

test('a newly detected rise can pulse again and explicit reset clears all history', () => {
  const f = baseline();
  update(f, packet(2, 102, [row(10)]), 67);
  update(f, packet(3, 110, [row(2)]), 100);
  update(f, packet(4, 118, [row(11)]), 150);
  assert.equal(f.strength(tag, 150), 1);
  f.reset();
  assert.equal(f.pulses.size, 0);
  update(f, packet(5, 126, [row(20)]), 200);
  assert.equal(f.pulses.size, 0);
});

test('cooldowns hold to capture boundaries and do not pulse from future interpolated rows', () => {
  const a = packet(1, 100);
  const b = packet(2, 102, [row(11)]);
  const f = new FiringPulses();
  update(f, a, 0);
  const interpolated = blendRows(a.units, b.units, 0.5, true);
  assert.equal(interpolated[0][11], 0);
  update(f, { ...a, units: interpolated }, 67);
  assert.equal(f.pulses.size, 0);
  update(f, b, 100);
  assert.equal(f.strength(tag, 100), 1);
});

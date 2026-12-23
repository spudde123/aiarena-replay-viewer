import assert from 'node:assert/strict';
import test from 'node:test';
import { viewer } from './viewer-harness.js';

const origin = 'https://pi.example';
const channel = 'sc2-replay-control';
const timelineId = 'a101_s8_p0';

const commands = [
  'get_state',
  'seek_and_pause',
  'set_paused',
  'step',
  'focus_point',
  'get_roster',
  'focus_unit',
  'get_combat_bounds',
];

function setup(options = {}) {
  const replies = [];
  const seeks = [];
  const steps = [];
  const rosterQueries = [];
  const parent = {
    postMessage: (reply, to) =>
      replies.push({ reply: structuredClone(reply), to }),
  };
  const manifest = {
    timeline_id: timelineId,
    match_id: '101',
    status: 'baking',
    duration_loops: 640,
    buffered_loops: 160,
    chunks: [{ start_loop: 0 }],
  };
  const v = viewer({
    controlOrigins: 'https://PI.example:443',
    parent,
    timeline: {
      manifest,
      async seekLoop(loop, { pause, signal }) {
        seeks.push({ loop, pause, signal });
        return capture(3, 16, true);
      },
      async stepCapture(delta, { signal }) {
        steps.push({ delta, signal });
        return capture(delta > 0 ? 5 : 3, delta > 0 ? 32 : 16, true);
      },
      roster(query) {
        rosterQueries.push(query.toString());
        return {
          available: true,
          error: null,
          omitted_units: 0,
          items: [
            {
              tag: '4294967297',
              player_id: 1,
              type_id: 48,
              name: 'Marine',
              is_structure: false,
              health: 45,
              health_max: 45,
              build_progress: 1,
              loaded: false,
            },
          ],
          page: 0,
          pages: 1,
          page_size: 40,
          total: 1,
          session_id: timelineId,
          frame_id: 4,
          game_loop: 24,
        };
      },
    },
    ...options,
  });
  v.run(`
    window.TacticalView.focusPoint = (x, y, zoom, span) => {
      globalThis.__points.push({ x, y, zoom, span });
      if (x < 0 || y < 0 || x > 200 || y > 200) {
        return { ok: false, error: 'invalid_point' };
      }
      return { ok: true };
    };
    window.TacticalView.focus = (tag, opts) => {
      globalThis.__units.push({ tag, opts });
      return tag === '4294967297';
    };
  `);
  // Expose arrays on vm context by attaching cleanly via helper functions.
  const send = (data = {}, event = {}) =>
    v.listeners.get('message')({
      origin,
      source: parent,
      data: {
        channel,
        version: 1,
        kind: 'request',
        id: 'test-1',
        command: 'get_state',
        ...data,
      },
      ...event,
    });
  return {
    v,
    send,
    replies,
    seeks,
    steps,
    rosterQueries,
    manifest,
  };
}

function capture(frameId, loop, paused = false) {
  return {
    session_id: timelineId,
    state: paused ? 'paused' : 'running',
    frame_id: frameId,
    game_loop: loop,
    speed: 1,
    paused,
  };
}

const seek = { command: 'seek_and_pause', timeline_id: timelineId, loop: 19 };

test('only an allowed parent can call the versioned protocol on an enabled frame', async () => {
  const { v, send, replies, seeks } = setup();
  v.present(capture(1, 0));
  await send(seek, { origin: 'https://pi.example.evil.test' });
  await send(seek, { origin: 'null' });
  await send(seek, { source: {} });
  await send({ ...seek, version: 2 });
  await send({ ...seek, kind: 'result' });
  await send({ ...seek, id: ' '.repeat(65) });
  assert.equal(replies.length, 0);
  assert.equal(seeks.length, 0);
  assert.equal(setup({ parent: undefined }).v.listeners.has('message'), false);
  assert.equal(
    setup({ controlOrigins: undefined }).v.listeners.has('message'),
    false,
  );
  assert.equal(
    setup({
      controlOrigins:
        "'self' https: https://*.example https://wrong@pi.example",
    }).v.listeners.has('message'),
    false,
  );
});

test('get_state signals readiness only after a frame has been drawn', async () => {
  const { v, send, replies } = setup();
  await send();
  assert.deepEqual(replies.pop(), {
    reply: {
      channel,
      version: 1,
      kind: 'result',
      id: 'test-1',
      ok: false,
      state: null,
      error: 'not_ready',
    },
    to: origin,
  });
  v.present(capture(4, 24));
  await send({ id: 'ready' });
  assert.deepEqual(replies.pop(), {
    reply: {
      channel,
      version: 1,
      kind: 'result',
      id: 'ready',
      ok: true,
      error: null,
      state: {
        timeline_id: timelineId,
        match_id: '101',
        frame_id: 4,
        game_loop: 24,
        paused: false,
        speed: 1,
        buffered_loops: 160,
        duration_loops: 640,
        bake_status: 'baking',
        commands,
      },
    },
    to: origin,
  });
});

test('seek validates the requested loop and timeline before moving playback', async () => {
  const { v, send, replies, seeks, manifest } = setup();
  v.present(capture(1, 0));
  for (const [args, error] of [
    [{ ...seek, timeline_id: 'old' }, 'wrong_timeline'],
    [{ ...seek, loop: 25.4 }, 'invalid_loop'],
    [{ ...seek, loop: -1 }, 'invalid_loop'],
    [{ ...seek, loop: '16' }, 'invalid_loop'],
    [{ ...seek, loop: 161 }, 'not_buffered'],
    [{ command: 'eval' }, 'unsupported_command'],
  ]) {
    await send(args);
    assert.equal(replies.pop().reply.error, error);
  }
  manifest.status = 'ready';
  await send({ ...seek, loop: 161 });
  assert.equal(replies.pop().reply.error, 'invalid_loop');
  assert.equal(seeks.length, 0);
});

test('seek reports the actual paused capture only after it is presented', async () => {
  const { v, send, replies, seeks } = setup();
  v.present(capture(1, 0));
  const done = send({ ...seek, id: 'jump' });
  await send({ ...seek, id: 'another' });
  assert.equal(replies.pop().reply.error, 'busy');
  assert.equal(seeks.length, 1);
  assert.equal(seeks[0].loop, 19);
  assert.equal(seeks[0].pause, true);
  v.present(capture(3, 16));
  await Promise.resolve();
  assert.equal(
    replies.length,
    0,
    'matching loop alone does not acknowledge pause',
  );
  v.present(capture(3, 16, true));
  await done;
  const { reply, to } = replies.pop();
  assert.equal(to, origin);
  assert.equal(reply.id, 'jump');
  assert.equal(reply.ok, true);
  assert.equal(reply.state.game_loop, 16);
  assert.equal(reply.state.paused, true);
  // Seeking within a capture that is already paused does not need a new draw.
  await send(seek);
  assert.equal(replies.pop().reply.ok, true);
});

test('manual transport supersedes a seek that has not been presented yet', async () => {
  const { v, send, replies, seeks } = setup();
  v.present(capture(1, 0));
  const done = send(seek);
  await Promise.resolve();
  v.element('#step').click();
  await done;
  assert.equal(seeks[0].signal.aborted, true);
  assert.equal(replies.pop().reply.error, 'superseded');
  assert.equal(v.sent.at(-1).type, 'step');
  v.present(capture(3, 16, true));
  assert.equal(replies.length, 0);
});

test('set_paused and step validate arguments, respect busy, and wait for presentation', async () => {
  const { v, send, replies, steps } = setup();
  v.present(capture(4, 24, false));

  await send({ command: 'set_paused', timeline_id: timelineId, paused: 'yes' });
  assert.equal(replies.pop().reply.error, 'invalid_arg');
  await send({ command: 'set_paused', timeline_id: 'other', paused: true });
  assert.equal(replies.pop().reply.error, 'wrong_timeline');

  const pausing = send({
    command: 'set_paused',
    timeline_id: timelineId,
    paused: true,
    id: 'pause-1',
  });
  await send({
    command: 'step',
    timeline_id: timelineId,
    delta: 1,
    id: 'step-while-busy',
  });
  assert.equal(replies.pop().reply.error, 'busy');
  assert.deepEqual(v.sent.at(-1), { type: 'pause', paused: true });
  v.present(capture(4, 24, true));
  await pausing;
  let res = replies.pop().reply;
  assert.equal(res.ok, true);
  assert.equal(res.state.paused, true);

  await send({ command: 'step', timeline_id: timelineId, delta: 2 });
  assert.equal(replies.pop().reply.error, 'invalid_arg');

  const stepping = send({
    command: 'step',
    timeline_id: timelineId,
    delta: 1,
    id: 'step-1',
  });
  await Promise.resolve();
  assert.equal(steps.length, 1);
  assert.equal(steps[0].delta, 1);
  v.present(capture(5, 32, true));
  await stepping;
  res = replies.pop().reply;
  assert.equal(res.ok, true);
  assert.equal(res.state.frame_id, 5);
  assert.equal(res.state.game_loop, 32);
  assert.equal(res.state.paused, true);
});

test('get_roster, focus_point, and focus_unit validate inputs and return bounded results', async () => {
  const { v, send, replies, rosterQueries } = setup();
  v.run('globalThis.__points = []; globalThis.__units = [];');
  v.present(capture(4, 24, true));

  await send({
    command: 'get_roster',
    timeline_id: timelineId,
    player: 'bad',
  });
  assert.equal(replies.pop().reply.error, 'invalid_arg');
  await send({
    command: 'get_roster',
    timeline_id: timelineId,
    search: 'x'.repeat(65),
  });
  assert.equal(replies.pop().reply.error, 'invalid_arg');
  await send({
    command: 'get_roster',
    timeline_id: timelineId,
    search: 'marine',
    player: 1,
    page: 0,
    id: 'roster-1',
  });
  const rosterReply = replies.pop().reply;
  assert.equal(rosterReply.ok, true);
  assert.equal(rosterReply.roster.total, 1);
  assert.equal(rosterReply.roster.items[0].tag, '4294967297');
  assert.deepEqual(rosterQueries, ['search=marine&player=1&page=0']);

  await send({
    command: 'focus_point',
    timeline_id: timelineId,
    x: '10',
    y: 20,
  });
  assert.equal(replies.pop().reply.error, 'invalid_point');
  await send({
    command: 'focus_point',
    timeline_id: timelineId,
    x: 10,
    y: 20,
    zoom: 99,
  });
  assert.equal(replies.pop().reply.error, 'invalid_arg');
  await send({
    command: 'focus_point',
    timeline_id: timelineId,
    x: 999,
    y: 20,
  });
  assert.equal(replies.pop().reply.error, 'invalid_point');
  await send({
    command: 'focus_point',
    timeline_id: timelineId,
    x: 42.5,
    y: 88,
    zoom: 6,
    id: 'pt-1',
  });
  assert.equal(replies.pop().reply.ok, true);
  assert.deepEqual(structuredClone(v.run('globalThis.__points.at(-1)')), {
    x: 42.5,
    y: 88,
    zoom: 6,
    span: null,
  });

  await send({
    command: 'focus_unit',
    timeline_id: timelineId,
    tag: 4294967297,
  });
  assert.equal(replies.pop().reply.error, 'invalid_tag');
  await send({
    command: 'focus_unit',
    timeline_id: timelineId,
    tag: '4294967297',
    select: 'yes',
  });
  assert.equal(replies.pop().reply.error, 'invalid_arg');
  await send({
    command: 'focus_unit',
    timeline_id: timelineId,
    tag: '999',
  });
  assert.equal(replies.pop().reply.error, 'unit_not_found');
  assert.equal(v.sent.length, 0);

  await send({
    command: 'focus_unit',
    timeline_id: timelineId,
    tag: '4294967297',
    select: true,
    id: 'unit-1',
  });
  assert.equal(replies.pop().reply.ok, true);
  assert.deepEqual(structuredClone(v.run('globalThis.__units.at(-1)')), {
    tag: '4294967297',
    opts: { silent: true },
  });
  assert.deepEqual(v.sent.at(-1), { type: 'select', tag: '4294967297' });
});

test('focus_point fits a span of map cells instead of a zoom', async () => {
  const { v, send, replies } = setup();
  v.run('globalThis.__points = [];');
  v.present(capture(4, 24, true));
  const at = { command: 'focus_point', timeline_id: timelineId, x: 10, y: 20 };
  for (const extra of [
    { span: -1 },
    { span: 257 },
    { span: '15' },
    { span: 15, zoom: 4 },
  ]) {
    await send({ ...at, ...extra });
    assert.equal(replies.pop().reply.error, 'invalid_arg');
  }
  assert.equal(v.run('globalThis.__points.length'), 0);
  await send({ ...at, span: 15 });
  assert.equal(replies.pop().reply.ok, true);
  assert.deepEqual(structuredClone(v.run('globalThis.__points.at(-1)')), {
    x: 10,
    y: 20,
    zoom: null,
    span: 15,
  });
});

test('get_combat_bounds checks its window and never touches playback', async () => {
  const asked = [];
  let result = { center: { x: 5, y: 6 }, span: 4, events: 2 };
  const manifest = {
    timeline_id: timelineId,
    status: 'baking',
    duration_loops: 5000,
    buffered_loops: 2000,
    chunks: [{ start_loop: 8 }],
  };
  const { v, send, replies } = setup({
    timeline: {
      manifest,
      async combatBounds(start, end) {
        asked.push([start, end]);
        if (result instanceof Error) {
          throw result;
        }
        return result;
      },
    },
  });
  v.present(capture(4, 24, true));
  const ask = {
    command: 'get_combat_bounds',
    timeline_id: timelineId,
    start_loop: 100,
    end_loop: 772,
  };
  for (const [args, error] of [
    [{ timeline_id: 'old' }, 'wrong_timeline'],
    [{ start_loop: undefined }, 'invalid_loop'],
    [{ start_loop: 100.5 }, 'invalid_loop'],
    [{ start_loop: 0 }, 'invalid_loop'],
    [{ end_loop: 99 }, 'invalid_loop'],
    [{ end_loop: 773 }, 'invalid_arg'],
    [{ start_loop: 1900, end_loop: 2001 }, 'not_buffered'],
  ]) {
    await send({ ...ask, ...args });
    assert.equal(replies.pop().reply.error, error, JSON.stringify(args));
  }
  manifest.status = 'ready';
  await send({ ...ask, start_loop: 1900, end_loop: 2001 });
  assert.equal(replies.pop().reply.error, 'invalid_loop');
  assert.equal(asked.length, 0);

  await send(ask);
  assert.deepEqual(asked, [[100, 772]]);
  assert.deepEqual(replies.pop().reply.bounds, result);
  result = null;
  await send(ask);
  const quiet = replies.pop().reply;
  assert.equal(quiet.ok, true);
  assert.equal(quiet.bounds, null);
  result = new Error('chunk unavailable');
  await send(ask);
  assert.equal(replies.pop().reply.error, 'unavailable');
  assert.equal(v.sent.length, 0);
});

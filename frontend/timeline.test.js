import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(
  new URL('../src/sc2_remote_viewer/static/timeline.js', import.meta.url),
  'utf8',
);

function loadDecoder() {
  const context = vm.createContext({
    window: {},
    fetch: () => new Promise(() => {}),
    AbortSignal,
    URLSearchParams,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
  });
  vm.runInContext(source, context);
  return context.window.TimelineDecoder;
}

test('decodeChunk expands keyframes and row/detail/creep/activity deltas accurately', () => {
  const { decodeChunk } = loadDecoder();
  const creep1 = {
    width: 2,
    height: 2,
    encoding: 'u1-base64',
    origin: 'bottom_left',
    data: Buffer.from([0b10100000]).toString('base64'),
  };
  const chunk = {
    version: 1,
    index: 0,
    start_loop: 0,
    end_loop: 16,
    frames: [
      {
        frame_id: 1,
        game_loop: 0,
        omitted_units: 0,
        creep_available: true,
        creep: creep1,
        activity: {
          available: true,
          game_loop: 0,
          frame_id: 1,
          production: [],
          inventory: [],
        },
        details_available: true,
        details_error: null,
        omitted_details: 0,
        units: [
          ['10', 48, 1, 10, 10, 0, 0.5, 0, 1, 1, 0, null],
          ['20', 105, 2, 20, 20, 0, 0.5, 0, 1, 1, 0, null],
        ],
        details: [
          { tag: '10', name: 'Marine', player_id: 1, type_id: 48 },
          { tag: '20', name: 'Zergling', player_id: 2, type_id: 105 },
        ],
      },
      {
        frame_id: 2,
        game_loop: 8,
        omitted_units: 0,
        creep_available: true,
        creep: null,
        activity_unchanged: true,
        details_available: true,
        details_error: null,
        omitted_details: 0,
        units_delta: {
          set: [['10', 48, 1, 12, 10, 0, 0.5, 0, 0.9, 1, 0, 4]],
          del: ['20'],
        },
        details_delta: {
          set: [
            { tag: '10', name: 'Marine', player_id: 1, type_id: 48, hp: 40 },
          ],
          del: ['20'],
        },
      },
      {
        frame_id: 3,
        game_loop: 16,
        omitted_units: 0,
        creep_available: false,
        creep: null,
        activity_unchanged: true,
        details_available: true,
        details_error: null,
        omitted_details: 0,
        units_delta: { set: [], del: [] },
        details_delta: { set: [], del: [] },
      },
    ],
  };

  const decoded = decodeChunk(chunk);
  assert.equal(decoded.frames.length, 3);
  assert.equal(decoded.frames[0].units.length, 2);
  assert.equal(decoded.frames[1].units.length, 1);
  assert.equal(decoded.frames[1].units[0][3], 12);
  assert.equal(decoded.frames[1].creep, creep1);
  assert.equal(decoded.frames[1].activity.game_loop, 8);
  assert.equal(decoded.frames[1].detailsByTag.get('10').hp, 40);
  assert.equal(decoded.frames[1].detailsByTag.has('20'), false);
  assert.equal(decoded.frames[2].creep, null);
});

test('evaluateReplay computes economy, 15s recent deaths, and bounded chat at any loop', () => {
  const { evaluateReplay } = loadDecoder();
  const replay = {
    tracker_available: true,
    deaths_available: true,
    error: null,
    participants: [
      { id: 1, name: 'Alpha', race: 'Terran', color: '#112233' },
      { id: 2, name: 'Beta', race: 'Zerg', color: '#445566' },
    ],
    timelines: {
      1: [
        { sample_loop: 10, minerals: 50 },
        { sample_loop: 200, minerals: 300 },
      ],
      2: [{ sample_loop: 50, minerals: 100 }],
    },
    deaths: [
      [10, 1, 'SCV'],
      [300, 1, 'Marine'],
      [350, 2, 'Zergling'],
    ],
    chat: [
      { game_loop: 5, player_id: 1, message: 'glhf', channel: 0 },
      { game_loop: 400, player_id: 2, message: 'gg', channel: 0 },
    ],
  };

  const early = JSON.parse(
    JSON.stringify(evaluateReplay(replay, 150, 10, null)),
  );
  assert.equal(early.players[0].stats.minerals, 50);
  assert.equal(early.players[0].stats.age_loops, 140);
  assert.deepEqual(early.recent_deaths, [
    { player_id: 1, name: 'SCV', count: 1 },
  ]);
  assert.equal(early.chat.length, 1);

  const later = JSON.parse(
    JSON.stringify(evaluateReplay(replay, 350, 40, null)),
  );
  assert.equal(later.players[0].stats.minerals, 300);
  // Loop 10 is outside (350 - 336 = 14) window
  assert.deepEqual(later.recent_deaths, [
    { player_id: 1, name: 'Marine', count: 1 },
    { player_id: 2, name: 'Zergling', count: 1 },
  ]);
  assert.equal(later.chat.length, 1);

  const end = JSON.parse(JSON.stringify(evaluateReplay(replay, 400, 50, null)));
  assert.equal(end.chat.length, 2);
});

test('compact-v1 details expand with current unit position and filter roster cleanly', () => {
  const { decodeChunk, expandDetail, filterRoster } = loadDecoder();
  const typeNames = new Map([
    [48, 'Marine'],
    [105, 'Zergling'],
  ]);
  const chunk = {
    version: 1,
    details_format: 'compact-v1',
    index: 0,
    start_loop: 0,
    end_loop: 8,
    frames: [
      {
        frame_id: 1,
        game_loop: 0,
        omitted_units: 0,
        creep_available: false,
        creep: null,
        activity: null,
        details_available: true,
        details_error: null,
        omitted_details: 0,
        units: [['10', 48, 1, 10, 20, 8, 0.5, 0, 1, 1, 0, null]],
        details: [
          [
            '10',
            1,
            48,
            null,
            [45, 45, 0, 0, 0, 0],
            1,
            256 | 1 | 4 | 16,
            0,
            0,
            null,
            0,
          ],
        ],
      },
      {
        frame_id: 2,
        game_loop: 8,
        omitted_units: 0,
        creep_available: false,
        creep: null,
        activity_unchanged: true,
        details_available: true,
        details_error: null,
        omitted_details: 0,
        units_delta: {
          set: [['10', 48, 1, 14.5, 22, 8, 0.5, 0, 1, 1, 0, null]],
          del: [],
        },
        details_delta: { set: [], del: [] },
      },
    ],
  };

  const decoded = decodeChunk(chunk);
  const f1 = decoded.frames[1];
  const expanded = JSON.parse(
    JSON.stringify(
      expandDetail(
        f1.detailsByTag.get('10'),
        f1.unitsByTag.get('10'),
        typeNames,
      ),
    ),
  );
  assert.equal(expanded.name, 'Marine');
  assert.deepEqual(expanded.position, { x: 14.5, y: 22, z: 8 });
  assert.equal(expanded.flying, false);
  assert.equal(expanded.burrowed, false);
  assert.equal(expanded.hallucination, false);
  assert.equal(expanded.can_focus, true);
  assert.equal(expanded.focus_source, 'unit');
  assert.deepEqual(expanded.orders, []);

  const roster = JSON.parse(
    JSON.stringify(
      filterRoster(f1, 'demo', new URLSearchParams('search=marine'), typeNames),
    ),
  );
  assert.equal(roster.total, 1);
  assert.equal(roster.items[0].name, 'Marine');
  assert.equal(roster.items[0].tag, '10');
});

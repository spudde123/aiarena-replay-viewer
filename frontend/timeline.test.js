import assert from 'node:assert/strict';
import test from 'node:test';
import {
  combatBounds,
  decodeBinaryChunk,
  decodeChunk,
  evaluateReplay,
  expandDetail,
  FROM_UNIT,
  filterRoster,
  TimelinePlayer,
} from './ui/timeline.js';

test('decodeChunk expands keyframes and row/detail/creep/activity deltas accurately', () => {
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

test('TimelinePlayer paused seeks snap to decoded captures and a newer seek wins', async () => {
  const presented = [];
  const player = new TimelinePlayer({
    tacticalView: {
      presentTimeline: (packet) => presented.push(packet.state),
    },
  });
  player.timelineId = 'demo';
  player.manifest = {
    status: 'ready',
    buffered_loops: 32,
    chunks: [{ start_loop: 0 }, { start_loop: 16 }],
  };
  const frame = (index) => ({
    frame_id: index + 1,
    game_loop: index * 8,
    units: [],
  });
  const early = { frames: [frame(0), frame(1)] };
  const late = { frames: [frame(2), frame(3)] };
  player.chunks.set(0, early);
  player.chunks.set(1, late);
  const delayed = Promise.withResolvers();
  player.loadChunk = (index) => (index === 1 ? delayed.promise : early);
  const superseded = player.seekLoop(19);
  const result = await player.seekLoop(9, { pause: true });
  delayed.resolve(late);
  assert.equal(await superseded, undefined);
  assert.equal(player.playheadLoop, 9);
  assert.equal(result.game_loop, 8);
  assert.equal(result.frame_id, 2);
  assert.equal(result.paused, true);
  assert.deepEqual(presented, [result]);

  const cancel = new AbortController();
  const aborted = player.seekLoop(24, { pause: true, signal: cancel.signal });
  cancel.abort();
  assert.equal(await aborted, undefined);
  assert.deepEqual(presented, [result]);
});

test('TimelinePlayer halts cleanly on 404 chunk or manifest without retrying in a storm', async () => {
  const requests = [];
  const errors = [];
  let timers = [];
  const chunk0 = {
    version: 1,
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
        units: [],
        details: [],
      },
    ],
  };
  let chunk1Status = 503;
  let manifestStatus = 200;
  const player = new TimelinePlayer({
    tacticalView: {
      async startTimeline() {},
      presentTimeline() {},
    },
    fetch: async (url) => {
      requests.push(url);
      if (url.endsWith('/manifest')) {
        if (manifestStatus !== 200) {
          return {
            ok: false,
            status: manifestStatus,
            text: async () => 'Timeline unavailable',
          };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            status: 'baking',
            duration_loops: 1000,
            buffered_loops: 344,
            chunks: [
              { index: 0, start_loop: 0, end_loop: 8, frames: 1 },
              { index: 1, start_loop: 16, end_loop: 344, frames: 1 },
            ],
          }),
        };
      }
      if (url.endsWith('/bootstrap')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            terrain: { types: [] },
            replay: null,
            source: 'sc2',
          }),
        };
      }
      if (url.endsWith('/chunks/0')) {
        return { ok: true, status: 200, json: async () => chunk0 };
      }
      if (url.endsWith('/chunks/1')) {
        return {
          ok: false,
          status: chunk1Status,
          text: async () => 'Chunk unavailable',
        };
      }
      throw new Error(`Unexpected URL: ${url}`);
    },
    setTimeout: (fn) => {
      timers.push(fn);
      return timers.length;
    },
    clearTimeout: () => {
      timers = [];
    },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
  });
  await player.start('a5200299_s8_p0', {
    onError: (msg) => errors.push(msg),
  });

  // Chunk 1 failed with transient 503 during initial prefetch -> must back off and not retry on every tick!
  const chunk1CallsBefore = requests.filter((u) =>
    u.endsWith('/chunks/1'),
  ).length;
  player.playheadLoop = 20;
  player.lastTick = 0;
  player.tick(16);
  player.tick(32);
  player.tick(48);
  assert.equal(
    requests.filter((u) => u.endsWith('/chunks/1')).length,
    chunk1CallsBefore,
    'Transient chunk failure must back off instead of retrying every frame',
  );

  // When manifest returns 404 (aborted bake), player must halt and stop polling completely!
  manifestStatus = 404;
  chunk1Status = 404;
  const poll = timers.shift();
  await poll();
  assert.equal(player.unavailable, true);
  assert.equal(player.paused, true);
  assert.equal(timers.length, 0, '404 manifest must not schedule another poll');
  assert.ok(errors.some((m) => m.includes('Return to the lobby')));
});

// Combat rows: [tag, type, owner, x, y, z, radius, facing, health, build, flags].
const combatTypes = new Map([
  [48, 'Marine'],
  [73, 'Zealot'],
  [45, 'SCV'],
  [18, 'CommandCenter'],
  [268, 'MULE'],
]);
const fighter = (tag, type, owner, x, y, health = 1, flags = 0) => [
  tag,
  type,
  owner,
  x,
  y,
  10,
  0.5,
  0,
  health,
  1,
  flags,
  null,
];
const combatFrame = (loop, rows, vitals = {}) => ({
  game_loop: loop,
  unitsByTag: new Map(rows.map((r) => [r[0], r])),
  detailsByTag: new Map(
    Object.entries(vitals).map(([tag, v]) => [tag, [tag, 1, 73, null, v]]),
  ),
});
const combat = (frames, deaths = [], start = 0, end = 100, available = true) =>
  combatBounds(
    frames,
    { deaths_available: available, deaths },
    combatTypes,
    start,
    end,
  );

test('combatBounds boxes hurt units and matched deaths', () => {
  const frames = [
    combatFrame(0, [
      fighter('1', 48, 1, 50, 60),
      fighter('2', 73, 2, 56, 62),
      fighter('3', 45, 1, 52, 70),
    ]),
    combatFrame(8, [
      fighter('1', 48, 1, 51, 60, 0.5),
      fighter('2', 73, 2, 56, 62),
    ]),
  ];
  assert.deepEqual(combat(frames, [[5, 1, 'SCV']]), {
    start_loop: 0,
    end_loop: 100,
    center: { x: 51.5, y: 65 },
    min: { x: 51, y: 60 },
    max: { x: 52, y: 70 },
    span: 10,
    events: 2,
  });
});

test('combatBounds counts shield loss but not healing or changed maximums', () => {
  const zealot = [fighter('2', 73, 2, 56, 62)];
  const hit = (before, after) =>
    combat([
      combatFrame(0, zealot, { 2: before }),
      combatFrame(8, zealot, { 2: after }),
    ]);
  assert.equal(hit([100, 100, 50, 50], [100, 100, 20, 50]).events, 1);
  assert.equal(hit([90, 100, 20, 50], [100, 100, 50, 50]), null);
  assert.equal(hit([100, 100, 50, 50], [80, 80, 50, 50]), null);
});

test('combatBounds ignores quiet changes that look like losses', () => {
  const before = [
    fighter('1', 45, 1, 50, 60),
    fighter('2', 18, 1, 40, 60, 0.3, 4),
    fighter('3', 268, 1, 45, 60),
    fighter('4', 48, 1, 47, 60),
    fighter('5', 48, 0, 20, 20),
  ];
  const after = [
    // Hurt worker, burning building, expired MULE, loaded marine, neutral unit.
    fighter('1', 45, 1, 50, 60, 0.5),
    fighter('2', 18, 1, 40, 60, 0.2, 4),
    fighter('5', 48, 0, 20, 20, 0.5),
  ];
  const frames = [combatFrame(0, before), combatFrame(8, after)];
  // The same type died, but another player's or at another time.
  const deaths = [
    [4, 1, 'MULE'],
    [5, 2, 'Marine'],
    [40, 1, 'Marine'],
  ];
  assert.equal(combat(frames, deaths), null);
  assert.equal(combat(frames, [[5, 1, 'Marine']]).events, 1);
  assert.equal(combat(frames, [[5, 1, 'Marine']], 0, 100, false), null);
});

test('combatBounds keeps to its window and to the busiest of two fights', () => {
  const at = (loop, health) =>
    combatFrame(loop, [
      fighter('1', 48, 1, 20, 20, health),
      fighter('2', 48, 1, 24, 20, health),
      fighter('3', 48, 2, 150, 140, health),
    ]);
  const frames = [at(0, 1), at(8, 0.8), at(16, 0.6)];
  const both = combat(frames);
  assert.deepEqual([both.events, both.span], [4, 4]);
  assert.deepEqual(both.center, { x: 22, y: 20 });
  assert.equal(
    combat(frames, [], 8, 16).events,
    2,
    'start capture is baseline',
  );
  assert.equal(combat(frames, [], 0, 7), null);
  assert.equal(combat(frames, [], 16, 90), null);
});

test('TimelinePlayer.combatBounds loads its chunks without moving playback', async () => {
  const player = new TimelinePlayer();
  player.manifest = {
    chunks: [0, 16, 32].map((start_loop) => ({ start_loop })),
  };
  player.typeNames = combatTypes;
  player.bootstrap = { replay: null };
  const at = (loop, health) =>
    combatFrame(loop, [fighter('1', 48, 1, 20, 20, health)]);
  const chunks = [
    { frames: [at(0, 1), at(8, 1)] },
    { frames: [at(16, 0.9), at(24, 0.8)] },
  ];
  const loaded = [];
  player.loadChunk = async (index) => {
    loaded.push(index);
    return chunks[index];
  };
  // The drop between chunks counts too.
  assert.equal((await player.combatBounds(8, 24)).events, 2);
  assert.deepEqual(loaded, [0, 1]);
  assert.deepEqual(
    [player.playheadLoop, player.currentChunkIndex, player.positionRequest],
    [0, 0, 0],
  );
});

test('expandDetail resolves FROM_UNIT order target_name and target_position from live unit row', () => {
  const typeNames = new Map([
    [48, 'Marine'],
    [105, 'Zergling'],
  ]);
  const unitsByTag = new Map([
    ['10', ['10', 48, 1, 10, 10, 8, 0.5, 0, 1, 1, 0, null]],
    ['20', ['20', 105, 2, 22.5, 33.25, 9, 0.5, 0, 1, 1, 0, null]],
  ]);
  const item = [
    '10',
    1,
    48,
    null,
    [45, 45, 0, 0, 0, 0],
    1,
    256,
    0,
    0,
    null,
    [[23, 'Attack', null, null, '20', FROM_UNIT, FROM_UNIT]],
  ];
  const expanded = expandDetail(
    item,
    unitsByTag.get('10'),
    typeNames,
    unitsByTag,
  );
  assert.equal(expanded.orders[0].target_name, 'Zergling');
  assert.deepEqual(expanded.orders[0].target_position, {
    x: 22.5,
    y: 33.25,
    z: 9,
  });
});

test('decodeBinaryChunk validates headers and TimelinePlayer loads octet-stream chunks', async () => {
  assert.throws(
    () => decodeBinaryChunk(new Uint8Array([0, 1, 2, 3, 4, 5])),
    /magic/,
  );
  const badVer = new Uint8Array([0x53, 0x43, 0x32, 0x43, 99, 0]);
  assert.throws(() => decodeBinaryChunk(badVer), /version/);

  // Static SC2C v2 payload generated from demo_sample(0) and demo_sample(8)
  const rawBuf = Buffer.from(
    'U0MyQwIAAAAQAhoNAQcKBgEoAgECAAAAAAAAAAEgAQAADQABAAIGQXR0YWNrBE1vdmUAAhcAABABAAKBgICAgICAEAICACQCEAQAAgAwAcC4AuDXAn70AwAIALYG6AcBaQLwpQOglgN+9AMACADoB+gHAAEAAZADAAIAsAEAAIAC2gqIoQLI3wIBsAEAAIAC2gq4kQK4kQIAAAECAAEBCAHg1APg1AMA',
    'base64',
  );
  const ab = rawBuf.buffer.slice(
    rawBuf.byteOffset,
    rawBuf.byteOffset + rawBuf.byteLength,
  );

  const requestedUrls = [];
  const player = new TimelinePlayer({
    fetch: async (url) => {
      requestedUrls.push(url);
      return {
        ok: true,
        status: 200,
        headers: {
          get: (k) => (k === 'content-type' ? 'application/octet-stream' : ''),
        },
        arrayBuffer: async () => ab,
      };
    },
  });
  player.timelineId = 'demo';
  player.manifest = { version: 2 };
  player.typeNames = new Map([
    [48, 'Marine'],
    [105, 'Zergling'],
  ]);
  const chunk = await player.loadChunk(0);
  assert.deepEqual(requestedUrls, ['/timelines/demo/chunks/0?v=2']);
  assert.equal(chunk.index, 0);
  assert.equal(chunk.frames.length, 2);
  assert.equal(chunk.frames[0].units[0][0], '9007199254740993');
  assert.equal(chunk.frames[1].units[1][0], '9007199254740995');
});

function encodeUvarint(n) {
  const out = [];
  let v = n;
  while (v >= 0x80) {
    out.push((v & 0x7f) | 0x80);
    v = Math.floor(v / 128);
  }
  out.push(v);
  return out;
}

test('decodeBinaryChunk rejects corrupted huge counts and stream lengths without RangeError', () => {
  const huge = encodeUvarint(2 ** 32);
  // Header with numFrames = 2^32
  const badFrames = new Uint8Array([
    0x53,
    0x43,
    0x32,
    0x43,
    2,
    0,
    0,
    0,
    0, // index, start_loop, end_loop
    ...huge,
    26,
    ...new Array(26).fill(0),
  ]);
  assert.throws(() => decodeBinaryChunk(badFrames), /Truncated/);

  // Header with huge stream length
  const badStreamLen = new Uint8Array([
    0x53,
    0x43,
    0x32,
    0x43,
    2,
    0,
    0,
    0,
    0,
    1,
    26,
    ...huge,
    ...new Array(25).fill(0),
  ]);
  assert.throws(() => decodeBinaryChunk(badStreamLen), /stream lengths/);

  // Valid header whose S0 string count = 2^32
  const badStrCount = new Uint8Array([
    0x53,
    0x43,
    0x32,
    0x43,
    2,
    0,
    0,
    0,
    0,
    1,
    26,
    huge.length,
    ...new Array(25).fill(0),
    ...huge,
  ]);
  assert.throws(() => decodeBinaryChunk(badStrCount), /Truncated/);
});

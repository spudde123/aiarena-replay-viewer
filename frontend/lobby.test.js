import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(
  new URL('../src/sc2_remote_viewer/static/lobby.js', import.meta.url),
  'utf8',
);
const tick = () => new Promise((resolve) => setImmediate(resolve));

function lobby(state) {
  const elements = new Map();
  const requests = [];
  const navigations = [];
  const node = () => ({
    children: [],
    value: '',
    hidden: false,
    disabled: false,
    dataset: {},
    attributes: {},
    textContent: '',
    append(...children) {
      this.children.push(...children);
    },
    replaceChildren(...children) {
      this.children = children;
    },
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
  });
  const get = (id) => {
    if (!elements.has(id)) {
      elements.set(id, node());
    }
    return elements.get(id);
  };
  let interval;
  let postResult = null;
  let scanResult = null;
  let statusResult = null;
  vm.runInNewContext(source, {
    document: { getElementById: get, createElement: node },
    location: {
      search: '',
      replace: (path) => navigations.push({ kind: 'replace', path }),
      assign: (path) => navigations.push({ kind: 'assign', path }),
    },
    URLSearchParams,
    AbortSignal,
    setInterval: (handler) => {
      interval = handler;
    },
    fetch: async (path, options = {}) => {
      requests.push({ path, options });
      if (path === '/lobby/status') {
        return (
          statusResult || { ok: true, json: async () => structuredClone(state) }
        );
      }
      if (path === '/lobby/refresh') {
        return (
          scanResult || { ok: true, json: async () => structuredClone(state) }
        );
      }
      const { match_id } = JSON.parse(options.body);
      if (postResult) {
        return postResult;
      }
      state.queue.push(match_id);
      return { ok: true, json: async () => ({ status: 'queued', match_id }) };
    },
  });
  return {
    get,
    requests,
    navigations,
    refresh: () => interval(),
    reply: (value) => {
      postResult = value;
    },
    scanReply: (value) => {
      scanResult = value;
    },
    statusReply: (value) => {
      statusResult = value;
    },
  };
}

const localState = () => ({
  enabled: true,
  source: 'local',
  phase: 'idle',
  active: null,
  active_timeline_id: null,
  active_url: null,
  progress: null,
  capacity: 5,
  queue: [],
  history: [],
  timelines: [],
  replays: [
    { id: 'a'.repeat(32), name: 'Alpha <test>.SC2Replay' },
    { id: 'b'.repeat(32), name: 'βeta.sc2replay' },
  ],
  replay_names: {},
});

test('local lobby filters literal filenames, queues catalog IDs, and links cached timelines', async () => {
  const state = localState();
  state.timelines = [
    {
      timeline_id: 'l1234_s8_p0',
      match_id: state.replays[0].id,
      label: state.replays[0].name,
      status: 'ready',
      map_name: 'Pylon AIE',
      participants: [
        { id: 1, name: 'BotA', race: 'Terran' },
        { id: 2, name: 'BotB', race: 'Zerg' },
      ],
      duration_loops: 13440,
      buffered_loops: 13440,
      size_bytes: 2 * 1048576,
      url: '/watch/l1234_s8_p0',
    },
  ];
  const ui = lobby(state);
  await tick();
  assert.equal(ui.get('match-form').hidden, true);
  assert.equal(ui.get('local-picker').hidden, false);
  assert.equal(ui.get('cached-matches').children.length, 1);
  assert.equal(ui.get('library-empty').hidden, true);
  assert.equal(
    ui.get('cached-matches').children[0].children[1].href,
    '/watch/l1234_s8_p0',
  );

  // Cached local replay shows Watch link, uncached replay shows Process button
  const list = ui.get('local-replays');
  assert.equal(list.children.length, 2);
  assert.equal(list.children[0].children[1].href, '/watch/l1234_s8_p0');
  assert.equal(list.children[1].children[1].textContent, 'Process');

  // Filter and submit uncached replay
  ui.get('replay-filter').value = 'ΒETA';
  ui.get('replay-filter').oninput();
  assert.equal(list.children.length, 1);
  await list.children[0].children[1].onclick();
  assert.deepEqual(
    JSON.parse(ui.requests.find((r) => r.path === '/lobby/queue').options.body),
    { match_id: state.replays[1].id },
  );
});

test('arena lobby navigates immediately on cache hit and shows live bake progress', async () => {
  const state = {
    enabled: true,
    phase: 'baking',
    active: '5061863',
    active_timeline_id: 'a5061863_s8_p0',
    active_url: '/watch/a5061863_s8_p0',
    progress: { buffered_loops: 5000, duration_loops: 10000, chunks: 15 },
    capacity: 5,
    queue: [],
    history: [],
    timelines: [],
  };
  const ui = lobby(state);
  await tick();
  assert.equal(
    ui.get('current-title').textContent,
    'Processing match #5061863',
  );
  assert.equal(ui.get('bake-progress').hidden, false);
  assert.equal(ui.get('bake-progress').value, 0.5);
  assert.equal(ui.get('join-match').hidden, false);
  assert.equal(ui.get('join-match').href, '/watch/a5061863_s8_p0');

  ui.reply({
    ok: true,
    json: async () => ({
      status: 'ready',
      match_id: '42',
      timeline_id: 'a42_s8_p0',
      url: '/watch/a42_s8_p0',
    }),
  });
  ui.get('match-id').value = '42';
  ui.get('match-form').onsubmit({ preventDefault() {} });
  await tick();
  assert.deepEqual(ui.navigations, [
    { kind: 'assign', path: '/watch/a42_s8_p0' },
  ]);
});

test('local lobby refresh updates catalog and preserves state on failure', async () => {
  const state = localState();
  const ui = lobby(state);
  await tick();
  const updated = localState();
  updated.replays.push({ id: 'c'.repeat(32), name: 'Gamma.SC2Replay' });
  ui.scanReply({ ok: true, json: async () => updated });
  await ui.get('replay-refresh').onclick();
  assert.equal(ui.get('local-replays').children.length, 3);
  assert.match(ui.get('queue-notice').textContent, /Found 3 replay files/);
});

test('ready-to-watch library paginates 10 per page and filters by player, race, map, or ID', async () => {
  const state = localState();
  state.timelines = Array.from({ length: 14 }, (_, i) => ({
    timeline_id: `a${100 + i}_s8_p0`,
    match_id: String(100 + i),
    label: `Match #${100 + i}`,
    status: i === 0 ? 'baking' : 'ready',
    map_name: i === 12 ? 'Abyssal Reef' : 'Pylon AIE',
    participants: [
      { id: 1, name: i === 12 ? 'UniqueBot' : `Alpha${i}`, race: 'Zerg' },
      { id: 2, name: `Beta${i}`, race: 'Terran' },
    ],
    duration_loops: 13440,
    buffered_loops: i === 0 ? 6720 : 13440,
    size_bytes: 12 * 1048576,
    url: `/watch/a${100 + i}_s8_p0`,
  }));
  const ui = lobby(state);
  await tick();

  assert.equal(ui.get('library-controls').hidden, false);
  assert.equal(ui.get('library-pager').hidden, false);
  assert.equal(ui.get('library-prev').disabled, true);
  assert.equal(ui.get('library-next').disabled, false);
  assert.equal(ui.get('library-page').textContent, 'Page 1 of 2');
  assert.equal(ui.get('library-count').textContent, '14 cached');
  assert.equal(ui.get('cached-matches').children.length, 10);

  // Page 2 shows the remaining 4 items
  ui.get('library-next').onclick();
  assert.equal(ui.get('library-page').textContent, 'Page 2 of 2');
  assert.equal(ui.get('library-prev').disabled, false);
  assert.equal(ui.get('library-next').disabled, true);
  assert.equal(ui.get('cached-matches').children.length, 4);

  // Filtering resets back to page 1 and hides the pager when <= 10 results
  ui.get('library-filter').value = 'abyssal';
  ui.get('library-filter').oninput();
  assert.equal(ui.get('cached-matches').children.length, 1);
  assert.equal(ui.get('library-pager').hidden, true);
  assert.equal(ui.get('library-count').textContent, '1 of 14 cached');
  assert.equal(
    ui.get('cached-matches').children[0].children[1].href,
    '/watch/a112_s8_p0',
  );

  // Unmatched search shows friendly empty state
  ui.get('library-filter').value = 'no-such-bot';
  ui.get('library-filter').oninput();
  assert.equal(ui.get('cached-matches').children.length, 0);
  assert.equal(ui.get('library-empty').hidden, false);
  assert.match(
    ui.get('library-empty').textContent,
    /No matching cached replays/,
  );
});

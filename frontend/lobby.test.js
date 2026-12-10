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
  const redirects = [];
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
    location: { search: '', replace: (path) => redirects.push(path) },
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
    redirects,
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
  joinable: false,
  viewers: 0,
  capacity: 5,
  queue: [],
  history: [],
  replays: [
    { id: 'a'.repeat(32), name: 'Alpha <test>.SC2Replay' },
    { id: 'b'.repeat(32), name: 'βeta.sc2replay' },
  ],
});

test('local lobby filters literal filenames and queues only catalog IDs, without auto-joining', async () => {
  const state = localState();
  const ui = lobby(state);
  await tick();
  assert.equal(ui.get('match-form').hidden, true);
  assert.equal(ui.get('local-picker').hidden, false);
  const list = ui.get('local-replays');
  assert.equal(list.children.length, 2);
  assert.equal(list.children[0].children[0].textContent, state.replays[0].name);
  const first = list.children[0];
  await ui.refresh();
  assert.equal(
    list.children[0],
    first,
    'unchanged polling must not rebuild the file picker',
  );
  ui.get('replay-filter').value = 'ΒETA';
  ui.get('replay-filter').oninput();
  assert.equal(list.children.length, 1);
  assert.equal(list.children[0].children[0].textContent, 'βeta.sc2replay');
  await list.children[0].children[1].onclick();
  const post = ui.requests.find((request) => request.path === '/lobby/queue');
  assert.deepEqual(JSON.parse(post.options.body), {
    match_id: state.replays[1].id,
  });
  assert.equal(list.children[0].children[1].disabled, true);
  assert.match(ui.get('queue-notice').textContent, /βeta.sc2replay queued/);
  assert.deepEqual(ui.redirects, []);
  state.active = state.replays[1].id;
  state.queue = [];
  state.phase = 'playing';
  state.joinable = true;
  await ui.refresh();
  assert.equal(ui.get('current-title').textContent, 'βeta.sc2replay');
  assert.equal(ui.get('join-match').href, `/watch?match=${state.active}`);
  assert.equal(ui.get('join-match').hidden, false);
});

test('AI Arena numeric form and secret-word clearing remain available', async () => {
  const state = { ...localState(), source: undefined, replays: undefined };
  const ui = lobby(state);
  await tick();
  assert.equal(ui.get('match-form').hidden, false);
  assert.equal(ui.get('local-picker').hidden, true);
  ui.get('match-id').value = ' 5040313 ';
  ui.get('match-form').onsubmit({ preventDefault() {} });
  await tick();
  assert.deepEqual(
    JSON.parse(ui.requests.find((r) => r.path === '/lobby/queue').options.body),
    { match_id: '5040313' },
  );
  ui.reply({ ok: true, json: async () => ({ status: 'cleared', count: 1 }) });
  ui.get('match-id').value = 'private-clear-word';
  ui.get('match-form').onsubmit({ preventDefault() {} });
  await tick();
  assert.match(ui.get('queue-notice').textContent, /Cleared 1 waiting matches/);
  assert.ok(!ui.get('queue-notice').textContent.includes('private-clear-word'));
  assert.ok(ui.requests.every((r) => !r.path.includes('private-clear-word')));
});

test('completed matches retain their text nodes across unchanged polls and unrelated updates', async () => {
  const state = {
    ...localState(),
    source: undefined,
    replays: undefined,
    history: [{ match_id: '5040313', status: 'finished' }],
  };
  const ui = lobby(state);
  await tick();
  const list = ui.get('recent-matches');
  const first = list.children[0];
  assert.equal(first.textContent, 'Match #5040313 · Replay finished');
  await ui.refresh();
  assert.equal(list.children[0], first);
  state.viewers = 3;
  state.queue = ['5040314'];
  state.phase = 'playing';
  await ui.refresh();
  assert.equal(
    list.children[0],
    first,
    'unrelated lobby updates must not disrupt selection',
  );
  state.history[0] = {
    match_id: '5040313',
    status: 'error',
    error: 'Loading failed',
  };
  await ui.refresh();
  assert.equal(list.children[0].textContent, 'Match #5040313 · Loading failed');
  assert.equal(list.children[0].className, 'lobby-error');
  state.history = [];
  await ui.refresh();
  assert.equal(list.children.length, 0);
  assert.equal(ui.get('recent-empty').hidden, false);
});

test('on-screen card leaves unchanged text untouched but updates changed details', async () => {
  const state = {
    ...localState(),
    source: undefined,
    replays: undefined,
    active: '5040313',
    phase: 'playing',
    joinable: true,
    viewers: 1,
  };
  const ui = lobby(state);
  await tick();
  const writes = [];
  for (const id of ['current-title', 'current-detail', 'join-match']) {
    const element = ui.get(id);
    let text = element.textContent;
    Object.defineProperty(element, 'textContent', {
      get: () => text,
      set: (value) => {
        writes.push(id);
        text = value;
      },
    });
  }
  await ui.refresh();
  state.queue = ['5040314'];
  await ui.refresh();
  assert.deepEqual(
    writes,
    [],
    'unchanged card text must retain its text nodes',
  );
  state.viewers = 2;
  await ui.refresh();
  assert.deepEqual(writes, ['current-detail']);
  assert.match(ui.get('current-detail').textContent, /2 viewers/);
  writes.length = 0;
  state.active = '5040314';
  await ui.refresh();
  assert.deepEqual(writes, ['current-title']);
  assert.equal(ui.get('current-title').textContent, 'Match #5040314');
  assert.equal(ui.get('join-match').href, '/watch?match=5040314');
});

test('waiting queue preserves unchanged rows and count, and reflects queue changes', async () => {
  const state = {
    ...localState(),
    source: undefined,
    replays: undefined,
    queue: ['5040313', '5040314'],
  };
  const ui = lobby(state);
  await tick();
  const list = ui.get('match-queue');
  const first = list.children[0];
  const count = ui.get('queue-count');
  let countText = count.textContent;
  let countWrites = 0;
  Object.defineProperty(count, 'textContent', {
    get: () => countText,
    set: (value) => {
      countWrites++;
      countText = value;
    },
  });
  await ui.refresh();
  state.viewers = 3;
  await ui.refresh();
  assert.equal(list.children[0], first);
  assert.equal(countWrites, 0);
  state.queue.reverse();
  await ui.refresh();
  assert.equal(list.children[0].textContent, 'Match #5040314');
  assert.equal(list.children[1].textContent, 'Match #5040313');
  assert.equal(countWrites, 0);
  state.capacity = 6;
  await ui.refresh();
  assert.equal(count.textContent, '2 / 6');
  state.queue = [];
  await ui.refresh();
  assert.equal(list.children.length, 0);
  assert.equal(count.textContent, '0 / 6');
  assert.equal(ui.get('queue-empty').hidden, false);
  state.queue.push('5040315');
  await ui.refresh();
  assert.equal(list.children[0].textContent, 'Match #5040315');
  assert.equal(ui.get('queue-empty').hidden, true);
});

test('waiting local replay labels update when their names change', async () => {
  const state = localState();
  state.queue = [state.replays[0].id];
  const ui = lobby(state);
  await tick();
  state.replays[0].name = 'Renamed.SC2Replay';
  await ui.refresh();
  assert.equal(
    ui.get('match-queue').children[0].textContent,
    'Renamed.SC2Replay',
  );
});

test('completed local replay labels update when their names change', async () => {
  const state = localState();
  state.history = [{ match_id: state.replays[0].id, status: 'finished' }];
  const ui = lobby(state);
  await tick();
  state.replays[0].name = 'Renamed.SC2Replay';
  await ui.refresh();
  assert.equal(
    ui.get('recent-matches').children[0].textContent,
    'Renamed.SC2Replay · Replay finished',
  );
});

test('failed local admission restores buttons and reports the server error', async () => {
  const ui = lobby(localState());
  await tick();
  ui.reply({ ok: false, text: async () => 'The waiting queue is full' });
  await ui.get('local-replays').children[0].children[1].onclick();
  assert.equal(ui.get('queue-notice').textContent, 'The waiting queue is full');
  assert.equal(ui.get('local-replays').children[0].children[1].disabled, false);
});

test('refresh discovers files without clearing filters or navigating, and serializes button clicks', async () => {
  const ui = lobby(localState());
  await tick();
  ui.get('replay-filter').value = 'ALPHA';
  ui.get('replay-filter').oninput();
  let complete;
  ui.scanReply(
    new Promise((resolve) => {
      complete = resolve;
    }),
  );
  const request = ui.get('replay-refresh').onclick();
  assert.equal(ui.get('replay-refresh').disabled, true);
  await ui.get('replay-refresh').onclick();
  assert.equal(
    ui.requests.filter((r) => r.path === '/lobby/refresh').length,
    1,
  );
  const fresh = localState();
  fresh.replays.unshift({ id: 'c'.repeat(32), name: 'Alpha new.SC2Replay' });
  complete({ ok: true, json: async () => fresh });
  await request;
  assert.equal(ui.get('replay-refresh').disabled, false);
  assert.equal(ui.get('replay-filter').value, 'ALPHA');
  assert.equal(ui.get('local-replays').children.length, 2);
  assert.equal(
    ui.get('local-replays').children[0].children[0].textContent,
    'Alpha new.SC2Replay',
  );
  assert.equal(ui.get('queue-notice').textContent, 'Found 3 replay files.');
  assert.deepEqual(
    JSON.parse(
      ui.requests.find((r) => r.path === '/lobby/refresh').options.body,
    ),
    {},
  );
  assert.deepEqual(ui.redirects, []);
});

test('a delayed pre-refresh poll cannot overwrite the new catalog or removed-file labels', async () => {
  const old = localState();
  const ui = lobby(old);
  await tick();
  let complete;
  ui.statusReply(
    new Promise((resolve) => {
      complete = resolve;
    }),
  );
  const poll = ui.refresh();
  const fresh = {
    ...localState(),
    active: old.replays[0].id,
    phase: 'playing',
    joinable: true,
    replays: [],
    replay_names: { [old.replays[0].id]: old.replays[0].name },
  };
  ui.scanReply({ ok: true, json: async () => fresh });
  await ui.get('replay-refresh').onclick();
  complete({ ok: true, json: async () => old });
  await poll;
  assert.equal(ui.get('local-replays').children.length, 0);
  assert.equal(ui.get('current-title').textContent, old.replays[0].name);
  assert.equal(ui.get('join-match').hidden, false);
});

test('refresh failures keep the existing list and restore the refresh button', async () => {
  const ui = lobby(localState());
  await tick();
  ui.scanReply({
    ok: false,
    text: async () => 'Could not refresh replay list',
  });
  await ui.get('replay-refresh').onclick();
  assert.equal(ui.get('replay-refresh').disabled, false);
  assert.equal(ui.get('local-replays').children.length, 2);
  assert.equal(
    ui.get('queue-notice').textContent,
    'Could not refresh replay list',
  );
});

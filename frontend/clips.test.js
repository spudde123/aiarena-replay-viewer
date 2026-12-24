import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createClipHistoryStore,
  createClipPlayer,
  initClipHistory,
} from './ui/clips.js';

function player() {
  const elements = new Map();
  const packets = [];
  const calls = [];
  const requests = [];
  const ticks = [];
  const storage = new Map();
  const element = (id) => {
    if (!elements.has(id)) {
      elements.set(id, {
        value: '0',
        hidden: false,
        checked: true,
        dataset: {},
      });
    }
    return elements.get(id);
  };
  const frames = [0, 22, 44].map((loop, i) => ({
    session_id: 'session',
    frame_id: i + 1,
    game_loop: loop,
    visibility: i === 0 ? { data: 'first' } : null,
    visibility_available: i !== 2,
    creep: i === 1 ? { data: 'second' } : null,
    creep_available: i === 1,
    state: { inspection: { status: 'none', omitted_units: 0 } },
    details:
      i === 2
        ? []
        : [
            {
              tag: '9007199254740993',
              name: 'Marine',
              type_id: 48,
              player_id: 1,
            },
          ],
  }));
  const doc = {
    getElementById: (id) => (id === 'your-clips' ? null : element(id)),
    querySelector: element,
  };
  const api = createClipPlayer({
    clipId: 'abcdefghijklmnopqrstuvwx',
    document: doc,
    tacticalView: {
      async startClip() {},
      presentClip(packet, nextPacket = null, fraction = 1, allowBlend = false) {
        packets.push(packet);
        calls.push({ packet, nextPacket, fraction, allowBlend });
      },
    },
    fetch: async (url) => {
      requests.push(url);
      return {
        ok: true,
        json: async () => ({
          version: 1,
          duration: 44 / 22.4,
          frames,
          terrain: {},
        }),
      };
    },
    requestAnimationFrame: (fn) => {
      ticks.push(fn);
      return ticks.length;
    },
    cancelAnimationFrame() {},
  });
  const created = createClipHistoryStore({
    getItem: (key) => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
  });
  return {
    api,
    created,
    element,
    packets,
    calls,
    requests,
    ticks,
  };
}

test('clip playback stays offline, scrubs grids backwards, and inspects exact captured tags', async () => {
  const p = player();
  await p.api.start();
  assert.equal(p.requests.length, 1);
  assert.match(p.requests[0], /\/clips\/.+\/data$/);
  p.api.command('select', { tag: '9007199254740993' });
  assert.equal(p.packets.at(-1).state.inspection.unit.tag, '9007199254740993');
  p.api.command('step', {});
  assert.equal(p.packets.at(-1).creep.data, 'second');
  p.api.command('step', {});
  assert.equal(p.packets.at(-1).creep, null);
  assert.equal(p.packets.at(-1).visibility, null);
  assert.equal(p.packets.at(-1).state.inspection.status, 'not_reported');
  p.element('clip-position').oninput({ target: { value: '0' } });
  assert.equal(p.packets.at(-1).visibility.data, 'first');
  assert.equal(p.packets.at(-1).creep, null);
  assert.equal(p.packets.at(-1).state.inspection.status, 'reported');
  const roster = p.api.roster(
    new URLSearchParams({ search: '#9007199254740993' }),
  );
  assert.equal(roster.items[0].tag, '9007199254740993');
  assert.equal(p.api.roster(new URLSearchParams({ search: '#9007' })).total, 0);
  assert.equal(roster.frame_id, p.packets.at(-1).frame_id);
  assert.equal(p.api.roster(new URLSearchParams({ player: '2' })).total, 0);
});

test('clip play, speed, end and looping controls only affect local playback', async () => {
  const p = player();
  await p.api.start();
  p.api.command('speed', { speed: 2 });
  p.api.command('pause', { paused: false });
  assert.equal(p.packets.at(-1).state.speed, 2);
  assert.equal(p.packets.at(-1).state.paused, false);
  p.ticks.shift()(0);
  p.ticks.shift()(250);
  assert.equal(p.element('clip-position').value, '0.5');
  const mid = p.calls.at(-1);
  assert.equal(mid.allowBlend, true);
  assert.equal(mid.packet.frame_id, 1);
  assert.equal(mid.nextPacket.frame_id, 2);
  assert.ok(
    mid.fraction > 0.45 && mid.fraction < 0.55,
    `Expected mid-frame blend fraction ~0.51, got ${mid.fraction}`,
  );
  p.element('clip-loop').checked = false;
  for (let i = 2; i < 7; i++) {
    p.ticks.shift()(i * 250);
  }
  assert.equal(p.packets.at(-1).state.paused, true);
  assert.equal(p.calls.at(-1).allowBlend, false);
  p.api.command('pause', { paused: false });
  assert.equal(p.packets.at(-1).frame_id, 1);
  p.element('clip-loop').checked = true;
  for (let i = 7; i < 12; i++) {
    p.ticks.shift()(i * 250);
  }
  assert.equal(p.packets.at(-1).state.paused, false);
  assert.equal(p.requests.length, 1);
});

test('v2 compact clip decodes chunks, evaluates panels, and inspects exact tags', async () => {
  const elements = new Map();
  const packets = [];
  const element = (id) => {
    if (!elements.has(id)) {
      elements.set(id, {
        value: '0',
        hidden: false,
        checked: true,
        dataset: {},
      });
    }
    return elements.get(id);
  };
  const v2Clip = {
    version: 2,
    timeline_id: 'a100_s8_p0',
    source: 'sc2',
    duration: 24 / 22.4,
    terrain: { types: [[48, 'Marine', false]] },
    replay: {
      filename: 'test.SC2Replay',
      map_name: 'TestMap',
      build: 75689,
      duration_loops: 1000,
      participants: [
        { id: 1, name: 'Alpha', race: 'Terran', color: '#72a9ff' },
      ],
      tracker_available: true,
      deaths_available: true,
      timelines: { 1: [{ sample_loop: 0, minerals: 50, vespene: 0 }] },
      deaths: [],
      chat: [],
    },
    chunk: {
      version: 1,
      details_format: 'compact-v1',
      index: 0,
      start_loop: 0,
      end_loop: 24,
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
          units: [
            ['9007199254740993', 48, 1, 10, 20, 8, 0.5, 0, 1, 1, 0, null],
          ],
          details: [
            ['9007199254740993', 1, 48, null, [45, 45, 0, 0, 0, 0], 1, 256],
          ],
        },
        {
          frame_id: 2,
          game_loop: 24,
          omitted_units: 0,
          creep_available: false,
          creep: null,
          activity_unchanged: true,
          details_available: true,
          details_error: null,
          omitted_details: 0,
          units_delta: {
            set: [
              ['9007199254740993', 48, 1, 12, 20, 8, 0.5, 0, 1, 1, 0, null],
            ],
            del: [],
          },
          details_delta: { set: [], del: [] },
        },
      ],
    },
  };
  const api = createClipPlayer({
    clipId: 'abcdefghijklmnopqrstuvwx',
    document: {
      getElementById: (id) => (id === 'your-clips' ? null : element(id)),
      querySelector: element,
    },
    tacticalView: {
      async startClip() {},
      presentClip(packet) {
        packets.push(packet);
      },
    },
    fetch: async () => ({ ok: true, json: async () => v2Clip }),
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
  });
  await api.start();
  api.command('select', { tag: '9007199254740993' });
  const first = packets.at(-1);
  assert.equal(first.state.inspection.unit.name, 'Marine');
  assert.deepEqual(first.state.inspection.unit.position, {
    x: 10,
    y: 20,
    z: 8,
  });
  assert.equal(first.state.panels.players[0].stats.minerals, 50);
  api.command('step', {});
  const second = packets.at(-1);
  assert.deepEqual(second.state.inspection.unit.position, {
    x: 12,
    y: 20,
    z: 8,
  });
  const roster = api.roster(
    new URLSearchParams({ search: '#9007199254740993' }),
  );
  assert.equal(roster.total, 1);
  assert.equal(roster.items[0].name, 'Marine');
});

test('browser creation history deduplicates and never stores clip payloads', () => {
  const p = player();
  const clip = {
    id: 'abcdefghijklmnopqrstuvwx',
    duration: 10,
    created_at: 1,
    size: 42,
  };
  assert.equal(p.created.add(clip), true);
  p.created.add(clip);
  assert.equal(p.created.list().length, 1);
  assert.equal(p.created.list()[0].size, 42);
});

test('lobby history paginates only browser-owned links and marks removed clips', async () => {
  const elements = new Map();
  const requests = [];
  const make = () => ({
    children: [],
    textContent: '',
    hidden: false,
    append(item) {
      this.children.push(item);
    },
    replaceChildren(...items) {
      this.children = items;
    },
    querySelector() {
      return this.children[0];
    },
    removeAttribute(name) {
      delete this[name];
    },
  });
  const element = (id) => {
    if (!elements.has(id)) {
      elements.set(id, make());
    }
    return elements.get(id);
  };
  const clips = Array.from({ length: 12 }, (_, i) => ({
    id: String(i).padStart(24, 'a'),
    duration: 10,
    created_at: 1,
  }));
  initClipHistory({
    window: { addEventListener() {} },
    document: { getElementById: element, createElement: make },
    localStorage: { getItem: () => JSON.stringify(clips) },
    fetch: async (url) => {
      requests.push(url);
      return { status: 404 };
    },
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(element('created-clips').children.length, 10);
  assert.equal(element('clips-prev').disabled, true);
  assert.match(element('created-clips').children[0].textContent, /Removed/);
  assert.equal(
    element('created-clips').children[0].children[0].href,
    undefined,
  );
  element('clips-next').onclick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(element('created-clips').children.length, 2);
  assert.equal(element('clips-next').disabled, true);
  assert.equal(requests.length, 12);
});

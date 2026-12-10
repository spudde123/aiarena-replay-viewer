import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const script = readFileSync(
  new URL('../src/sc2_remote_viewer/static/inspector.js', import.meta.url),
  'utf8',
);

function inspector() {
  let document;
  class Element {
    constructor(tag = 'div') {
      this.tag = tag;
      this.children = [];
      this.dataset = {};
      this.className = '';
      this.open = false;
      this.hidden = false;
      this._scrollTop = 0;
      this.scrollWrites = 0;
      this.value = '';
      this.detaches = 0;
      this.ownText = '';
    }
    get scrollTop() {
      return this._scrollTop;
    }
    set scrollTop(value) {
      this._scrollTop = value;
      this.scrollWrites++;
    }
    get isConnected() {
      return this === root || !!this.parent?.isConnected;
    }
    get firstElementChild() {
      return this.children[0];
    }
    get textContent() {
      return this.ownText + this.children.map((c) => c.textContent).join(' ');
    }
    set textContent(value) {
      this.replaceChildren();
      this.ownText = String(value);
    }
    append(...nodes) {
      for (const child of nodes) {
        if (child.parent) {
          child.parent.children = child.parent.children.filter(
            (c) => c !== child,
          );
          child.detaches++;
        }
        child.parent = this;
        this.children.push(child);
      }
    }
    replaceChildren(...nodes) {
      for (const child of this.children) {
        child.parent = null;
        child.detaches++;
      }
      this.children = [];
      this.ownText = '';
      this.append(...nodes);
    }
    querySelectorAll(selector) {
      return this.children.flatMap((child) => [
        ...((
          selector.startsWith('.')
            ? child.className.split(' ').includes(selector.slice(1))
            : child.tag === selector
        )
          ? [child]
          : []),
        ...child.querySelectorAll(selector),
      ]);
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
    closest(selector) {
      return this.className.split(' ').includes(selector.slice(1))
        ? this
        : this.parent?.closest(selector) || null;
    }
    setAttribute() {}
    focus() {
      document.activeElement = this;
    }
  }
  const root = new Element();
  const ids = new Map();
  const get = (selector) => {
    if (!ids.has(selector)) {
      const node = new Element();
      ids.set(selector, node);
      root.append(node);
    }
    return ids.get(selector);
  };
  document = {
    querySelector: get,
    querySelectorAll: (selector) => root.querySelectorAll(selector),
    createElement: (tag) => new Element(tag),
    addEventListener() {},
    dispatchEvent() {},
    activeElement: null,
  };
  get('#panel-units').hidden = true;
  const context = vm.createContext({
    document,
    window: {},
    Intl,
    URLSearchParams,
    AbortController,
    CustomEvent: class {},
    setInterval() {},
    setTimeout() {},
    clearTimeout() {},
  });
  vm.runInContext(script, context);
  return {
    get,
    document,
    update: (value) => context.window.UnitInspector.update(value, true),
  };
}
function state(frame = 1, tag = '9007199254740993', session = 'replay') {
  const unit = {
    tag,
    type_id: 48,
    name: 'Marine',
    player_id: 1,
    is_structure: false,
    vitals: {
      health: 45 - frame / 100,
      health_max: 45,
      shield: 0,
      shield_max: 0,
      energy: 0,
      energy_max: 0,
    },
    position: { x: frame, y: 4, z: 16 },
    build_progress: 1,
    upgrades: { attack: 0, armor: 0, shield: 0 },
    orders: [],
    passengers: [],
    can_focus: true,
  };
  return {
    session_id: session,
    replay: { participants: [{ id: 1, name: 'Player' }] },
    inspection: {
      selected_tag: tag,
      status: 'reported',
      frame_id: frame,
      game_loop: frame,
      unit,
    },
  };
}

test('live inspector refreshes never detach the disclosure control or steal its focus', () => {
  const view = inspector();
  view.update(state());
  const container = view.get('#unit-detail');
  const details = container.querySelector('.unit-more');
  const summary = details.querySelector('summary');
  summary.focus();
  // Represents updates arriving between pointer-down and pointer-up on this summary.
  for (let frame = 2; frame < 40; frame++) {
    view.update(state(frame));
  }
  assert.equal(container.querySelector('.unit-more'), details);
  assert.equal(details.querySelector('summary'), summary);
  assert.ok(summary.isConnected);
  assert.equal(details.detaches, 0);
  assert.equal(view.document.activeElement, summary);
  assert.equal(details.open, false);
  assert.match(details.textContent, /39, 4, 16/);
});

test('expansion and scroll position persist while capture-paired facts keep changing', () => {
  const view = inspector();
  view.update(state());
  const container = view.get('#unit-detail');
  const details = container.querySelector('.unit-more');
  details.open = true;
  container.scrollTop = 42;
  const writes = container.scrollWrites;
  view.update(state(2));
  assert.equal(
    container.scrollWrites,
    writes,
    'streaming updates must not reset native touch scrolling',
  );
  assert.equal(details.open, true);
  assert.equal(container.scrollTop, 42);
  assert.match(details.textContent, /2, 4, 16/);
});

test('a new selected tag or replay gets a fresh collapsed disclosure', () => {
  for (const next of [
    state(2, '9007199254740995'),
    state(2, '9007199254740993', 'another-replay'),
  ]) {
    const view = inspector();
    view.update(state());
    const before = view.get('#unit-detail').querySelector('.unit-more');
    before.open = true;
    view.update(next);
    const after = view.get('#unit-detail').querySelector('.unit-more');
    assert.notEqual(after, before);
    assert.equal(after.open, false);
    assert.equal(before.isConnected, false);
  }
});

test('an unreported selection still clears all stale unit facts', () => {
  const view = inspector();
  view.update(state());
  const next = state(2);
  next.inspection.unit = null;
  next.inspection.status = 'not_reported';
  view.update(next);
  const container = view.get('#unit-detail');
  assert.equal(container.querySelector('.unit-more'), null);
  assert.match(container.textContent, /not currently visible/);
});

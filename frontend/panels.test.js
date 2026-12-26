import assert from 'node:assert/strict';
import test from 'node:test';
import { initPanels } from './ui/panels.js';

function harness({ wide = false, theater = false, fullscreen = false } = {}) {
  let activeElement = null;
  let focusCalls = 0;
  class Element {
    constructor(tag = 'div') {
      this.tagName = tag;
      this.children = [];
      this.parentNode = null;
      this.dataset = {};
      this.attributes = {};
      this.style = { setProperty() {} };
      this.className = '';
      this.value = '';
      this._text = '';
      this._scrollTop = 0;
      this.scrollWrites = 0;
      this.classList = {
        contains: (name) => this.className.split(' ').includes(name),
      };
    }
    get textContent() {
      return this._text + this.children.map((c) => c.textContent).join('');
    }
    set textContent(value) {
      this._text = String(value);
      this.replaceChildren();
    }
    get scrollTop() {
      return this._scrollTop;
    }
    set scrollTop(value) {
      this.scrollWrites++;
      this._scrollTop = value;
    }
    append(...nodes) {
      for (const node of nodes) {
        this.insertBefore(node, null);
      }
    }
    insertBefore(node, reference) {
      node.remove();
      const index =
        reference === null
          ? this.children.length
          : this.children.indexOf(reference);
      assert.ok(index >= 0, 'insertBefore reference must be attached');
      this.children.splice(index, 0, node);
      node.parentNode = this;
    }
    remove() {
      if (this.parentNode) {
        const children = this.parentNode.children;
        children.splice(children.indexOf(this), 1);
        this.parentNode = null;
      }
    }
    replaceChildren(...nodes) {
      this.children.forEach((node) => {
        node.parentNode = null;
      });
      this.children = [];
      this.append(...nodes);
    }
    setAttribute(key, value) {
      this.attributes[key] = value;
    }
    querySelectorAll(selector) {
      return this.children.flatMap((child) => [
        ...(child.classList.contains(selector.slice(1)) ? [child] : []),
        ...child.querySelectorAll(selector),
      ]);
    }
    closest(selector) {
      return this.classList.contains(selector.slice(1))
        ? this
        : this.parentNode?.closest(selector) || null;
    }
    contains(node) {
      return (
        node === this || this.children.some((child) => child.contains(node))
      );
    }
    focus() {
      activeElement = this;
      focusCalls++;
    }
  }
  const elements = new Map();
  const get = (selector) => {
    if (!elements.has(selector)) {
      elements.set(selector, new Element());
    }
    return elements.get(selector);
  };
  get('#inventory-filter').value = 'all';
  const media = { matches: wide, addEventListener() {} };
  const api = initPanels({
    window: { matchMedia: () => media },
    document: {
      get fullscreenElement() {
        return fullscreen ? get('#stage') : null;
      },
      body: { classList: { contains: () => theater } },
      querySelector: get,
      createElement: (tag) => new Element(tag),
      get activeElement() {
        return activeElement;
      },
      dispatchEvent() {},
    },
  });
  return {
    render: (value) => api.render(value),
    layout: api.layout,
    setDockOpen: api.setDockOpen,
    isDockOpen: api.isDockOpen,
    fullscreen: (value) => {
      fullscreen = value;
      api.layout();
    },
    media,
    get,
    focusCalls: () => focusCalls,
    active: () => activeElement,
  };
}
const job = (id, progress = [0.1]) => ({
  player_id: 1,
  id,
  name: `Unit${id}`,
  kind: 'unit',
  is_structure: false,
  count: Math.max(1, progress.length),
  progress,
  unknown_progress: 0,
  more: 0,
});
function state(jobs, options = {}) {
  return {
    session_id: 'one',
    source: 'sc2',
    game_loop: 100,
    panels: {
      game_loop: 100,
      players: [
        {
          id: 1,
          name: 'Player',
          race: 'Terran',
          color: '#123456',
          stats: null,
        },
      ],
      recent_deaths: null,
      chat: [],
      activity: {
        available: true,
        production: jobs,
        inventory: [],
        ...options,
      },
    },
  };
}
const lists = (ui) =>
  ui.get('#production-content').querySelectorAll('.production-list');

test('live production updates preserve scroller, rows, progress bars, focus and scroll ownership', () => {
  const ui = harness();
  ui.render(state([job(1), job(2)]));
  const firstPlayerCard = ui.get('#players').children[0];
  const aged = state([job(1), job(2)]);
  aged.panels.players[0].stats = {
    sample_loop: 100,
    age_loops: 22,
    minerals: 150,
    vespene: 50,
    workers: 12,
    supply_used: 14,
    supply_cap: 15,
  };
  ui.render(aged);
  assert.strictEqual(ui.get('#players').children[0], firstPlayerCard);
  assert.match(firstPlayerCard.textContent, /150/);
  assert.doesNotMatch(firstPlayerCard.textContent, /old|Sample/);
  assert.match(firstPlayerCard.title, /^Replay stats from \d\d:\d\d/);
  const list = lists(ui)[0];
  const row = list.children[0];
  const progress = row.querySelectorAll('.job-progress')[0];
  const meter = progress.children[0];
  list.scrollTop = 177;
  list.focus();
  const writes = list.scrollWrites;
  const focusCalls = ui.focusCalls();
  for (let i = 1; i <= 30; i++) {
    ui.render(state([job(1, [i / 100]), job(2, [i / 100 + 0.1])]));
  }
  assert.equal(lists(ui)[0], list);
  assert.equal(list.children[0], row);
  assert.equal(row.querySelectorAll('.job-progress')[0], progress);
  assert.equal(progress.children[0], meter);
  assert.equal(meter.value, 0.3);
  assert.equal(progress.children[1].textContent, '30%');
  assert.equal(list.scrollTop, 177);
  assert.equal(list.scrollWrites, writes, 'updates must never write scrollTop');
  assert.equal(ui.active(), list);
  assert.equal(
    ui.focusCalls(),
    focusCalls,
    'updates must never refocus the list',
  );
});

test('actual job additions, removals and reorderings preserve surviving nodes and clear stale details', () => {
  const ui = harness();
  ui.render(state([job(1), job(2)]));
  const list = lists(ui)[0];
  const one = list.children[0];
  const two = list.children[1];
  ui.render(
    state([
      job(2, [0.4, 0.3]),
      { ...job(1, []), count: 3, unknown_progress: 1, more: 2 },
      job(3),
    ]),
  );
  assert.equal(lists(ui)[0], list);
  assert.equal(list.children[0], two);
  assert.equal(list.children[1], one);
  assert.equal(two.querySelectorAll('.job-progress').length, 2);
  assert.match(one.textContent, /progress not reported/);
  assert.match(one.textContent, /\+2 more/);
  ui.render(state([job(2, [0.8]), job(1, [0.2])]));
  assert.equal(two.querySelectorAll('.job-progress').length, 1);
  assert.equal(list.children.length, 2);
  assert.equal(one.querySelectorAll('.unknown-progress').length, 0);
  assert.ok(!one.textContent.includes('more active'));
  ui.render(state([]));
  assert.equal(lists(ui)[0], list);
  assert.match(list.textContent, /No resolved active production/);
  ui.render(state([job(4)]));
  assert.equal(lists(ui)[0], list);
  assert.equal(list.children.length, 1);
  assert.ok(!list.textContent.includes('No resolved'));
});

test('warnings do not remount production; session changes and unavailable data clear old jobs', () => {
  const ui = harness();
  ui.render(state([job(1)]));
  const original = lists(ui)[0];
  ui.render(state([job(1)], { unresolved_orders: 2 }));
  assert.equal(lists(ui)[0], original);
  assert.match(
    ui.get('#production-content').textContent,
    /2 active production orders/,
  );
  ui.render({ ...state([job(2)]), session_id: 'two' });
  assert.notEqual(lists(ui)[0], original);
  assert.ok(!lists(ui)[0].textContent.includes('Unit 1'));
  ui.render(state([], { available: false, error: 'No data' }));
  assert.equal(lists(ui).length, 0);
  assert.equal(ui.get('#production-content').textContent, 'No data');
  ui.render(state([job(3)]));
  assert.equal(lists(ui).length, 1);
});

test('players and products with the same numeric ID have independent stable rows', () => {
  const ui = harness();
  const initial = state([
    job(1),
    { ...job(1), kind: 'research', name: 'Upgrade' },
    { ...job(1), player_id: 2 },
  ]);
  initial.panels.players.push({
    id: 2,
    name: 'Other player',
    race: 'Zerg',
    color: '#ff8844',
    stats: null,
  });
  ui.render(initial);
  const [first, second] = lists(ui);
  const unit = first.children[0];
  const research = first.children[1];
  const opponent = second.children[0];
  const next = structuredClone(initial);
  next.panels.activity.production[1].progress = [0.7];
  next.panels.activity.production[2].count = 3;
  next.panels.activity.production[2].more = 2;
  ui.render(next);
  assert.equal(lists(ui)[0], first);
  assert.equal(lists(ui)[1], second);
  assert.equal(first.children[0], unit);
  assert.equal(first.children[1], research);
  assert.equal(second.children[0], opponent);
  assert.match(research.textContent, /70%/);
  assert.match(opponent.textContent, /×3/);
});

test('map insights are only rendered for wide expanded views; resizing uses the latest capture', () => {
  const normal = harness({ wide: true });
  normal.render(state([job(1)]));
  assert.equal(normal.get('#match-dock').hidden, true);
  assert.equal(normal.get('#dock-production').children.length, 0);
  normal.fullscreen(true);
  assert.equal(normal.get('#match-dock').hidden, false);
  normal.fullscreen(false);
  assert.equal(normal.get('#match-dock').hidden, true);
  const ui = harness({ theater: true });
  ui.render(state([job(1)]));
  assert.equal(ui.get('#match-dock').hidden, true);
  const original = lists(ui)[0];
  ui.media.matches = true;
  ui.layout();
  assert.equal(ui.get('#match-dock').hidden, false);
  assert.equal(
    ui.get('#dock-production').querySelectorAll('.production-list').length,
    1,
  );
  ui.media.matches = false;
  ui.layout();
  assert.equal(ui.get('#match-dock').hidden, true);
  assert.equal(lists(ui)[0], original);
});

test('map production has independent stable nodes and resumes current data after collapse', () => {
  const ui = harness({ wide: true, theater: true });
  ui.render(state([job(1)]));
  const list = ui
    .get('#dock-production')
    .querySelectorAll('.production-list')[0];
  const row = list.children[0];
  assert.notEqual(list, lists(ui)[0]);
  list.scrollTop = 83;
  const writes = list.scrollWrites;
  const scroller = ui.get('.match-dock-scroll');
  scroller.scrollTop = 70;
  const outerWrites = scroller.scrollWrites;
  ui.render(state([job(1, [0.2])]));
  assert.equal(list.children[0], row);
  ui.get('#dock-toggle').onclick();
  assert.equal(ui.get('#match-dock-content').hidden, true);
  assert.equal(ui.get('#dock-toggle').attributes['aria-expanded'], 'false');
  ui.render(state([job(1, [0.8])]));
  assert.match(row.textContent, /20%/);
  ui.get('#dock-toggle').onclick();
  assert.match(row.textContent, /80%/);
  assert.equal(list.scrollTop, 83);
  assert.equal(list.scrollWrites, writes);
  assert.equal(scroller.scrollTop, 70);
  assert.equal(scroller.scrollWrites, outerWrites);
});

test('map inventory is read-only, capture-paired, and updates existing rows in place', () => {
  const ui = harness({ wide: true, theater: true });
  const first = state([]);
  first.panels.activity.inventory = [
    {
      id: 48,
      name: 'Marine',
      player_id: 1,
      is_structure: false,
      ready: 8,
      pending: 2,
    },
  ];
  ui.render(first);
  ui.get('#dock-show-inventory').onclick();
  assert.equal(ui.get('#dock-production').hidden, true);
  assert.equal(ui.get('#dock-inventory').hidden, false);
  assert.equal(
    ui.get('#dock-show-inventory').attributes['aria-pressed'],
    'true',
  );
  assert.match(ui.get('#dock-caption').textContent, /Observed types/);
  const container = ui.get('#dock-inventory');
  const table = container.querySelectorAll('.dock-inventory-table')[0];
  const row = table.children[1].children[0];
  assert.equal(row.children[1].textContent, '8');
  assert.equal(row.children[2].textContent, '2');
  assert.equal(container.querySelectorAll('.inspect-type').length, 0);
  const next = structuredClone(first);
  next.panels.activity.inventory[0].ready = 9;
  next.panels.activity.inventory[0].pending = 1;
  ui.render(next);
  assert.equal(table.children[1].children[0], row);
  assert.equal(row.children[1].textContent, '9');
  assert.equal(row.children[2].textContent, '1');
  next.panels.activity.inventory = [];
  ui.render(next);
  assert.match(table.textContent, /No observed types/);
});

test('economy updates existing table rows in place without remounting', () => {
  const ui = harness();
  const first = state([]);
  first.panels.players[0].stats = {
    sample_loop: 160,
    minerals: 100,
    vespene: 25,
    mineral_income: 420,
    vespene_income: 120,
    workers: 16,
    supply_used: 18,
    supply_cap: 23,
  };
  ui.render(first);
  const container = ui.get('#economy-content');
  const table = container.children[0].children[0];
  const row = table.children[1].children[0];
  assert.match(row.textContent, /100 M/);
  assert.match(row.textContent, /18 \/ 23/);
  const next = structuredClone(first);
  next.panels.players[0].stats.sample_loop = 320;
  next.panels.players[0].stats.minerals = 350;
  next.panels.players[0].stats.supply_used = 24;
  ui.render(next);
  assert.equal(container.children[0].children[0], table);
  assert.equal(table.children[1].children[0], row);
  assert.match(row.textContent, /350 M/);
  assert.match(row.textContent, /24 \/ 23/);
});

test('narrow expanded views open insights on demand as a drawer with live economy view', () => {
  const ui = harness({ wide: false, theater: true });
  const first = state([job(1, [0.3])]);
  first.panels.players[0].stats = {
    sample_loop: 160,
    minerals: 250,
    vespene: 80,
    mineral_income: 520,
    vespene_income: 160,
    workers: 22,
    supply_used: 30,
    supply_cap: 39,
  };
  ui.render(first);
  assert.equal(ui.get('#match-dock').hidden, true);
  assert.equal(ui.isDockOpen(), false);
  assert.equal(ui.get('#dock-production').children.length, 0);

  // Even if desktop collapse had been toggled earlier, drawer mode shows content.
  ui.get('#dock-toggle').onclick();
  assert.equal(ui.setDockOpen(true), true);
  assert.equal(ui.get('#match-dock').hidden, false);
  assert.equal(ui.get('#match-dock').dataset.drawer, 'open');
  assert.equal(ui.get('#match-dock-content').hidden, false);
  assert.match(ui.get('#dock-production').textContent, /30%/);

  ui.get('#dock-show-economy').onclick();
  assert.equal(ui.get('#dock-economy').hidden, false);
  assert.equal(ui.get('#dock-production').hidden, true);
  assert.match(ui.get('#dock-economy').textContent, /250 M/);
  assert.match(ui.get('#dock-economy').textContent, /22/);
  assert.match(ui.get('#dock-economy').textContent, /30 \/ 39/);

  const card = ui.get('#dock-economy').children[0].children[0];
  const next = structuredClone(first);
  next.panels.players[0].stats.sample_loop = 320;
  next.panels.players[0].stats.minerals = 600;
  ui.render(next);
  assert.equal(ui.get('#dock-economy').children[0].children[0], card);
  assert.match(ui.get('#dock-economy').textContent, /600 M/);

  // Switching to wide desktop exits drawer mode and keeps the docked sidebar visible.
  ui.media.matches = true;
  ui.layout();
  assert.equal(ui.isDockOpen(), false);
  assert.equal(ui.get('#match-dock').dataset.drawer, 'off');
  assert.equal(ui.get('#match-dock').hidden, false);
});

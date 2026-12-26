import assert from 'node:assert/strict';
import test from 'node:test';
import { initViewer } from './ui/app.js';

function createNode(name) {
  const node = {
    name,
    disabled: false,
    hidden: false,
    textContent: '',
    value: '1',
    dataset: {},
    attributes: {},
    children: [],
    parentNode: null,
    style: { setProperty() {} },
    options: ['0.25', '0.5', '1', '2', '4', '8', '16'].map((value) => ({
      value,
    })),
    listeners: new Map(),
    setAttribute(key, value) {
      this.attributes[key] = value;
    },
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) {
        this.listeners.set(type, new Set());
      }
      this.listeners.get(type).add(fn);
    },
    focus() {},
    click() {
      this.onclick?.();
      for (const fn of this.listeners.get('click') ?? []) {
        fn();
      }
    },
    append(...items) {
      for (const item of items) {
        if (item.parentNode) {
          const siblings = item.parentNode.children;
          const idx = siblings.indexOf(item);
          if (idx >= 0) {
            siblings.splice(idx, 1);
          }
        }
        item.parentNode = this;
        this.children.push(item);
      }
    },
  };
  return node;
}

function harness({
  compactNormal = true,
  compactExpanded = true,
  embed = false,
  fullscreenEnabled = true,
  fullscreenReject = false,
} = {}) {
  const elements = new Map();
  const get = (selector) => {
    if (!elements.has(selector)) {
      elements.set(selector, createNode(selector));
    }
    return elements.get(selector);
  };
  get('#scene-hud').append(get('#scene-hud-controls'));
  get('#stage').append(get('#clip-tools'));
  get('#stage').requestFullscreen = async () => {
    if (fullscreenReject) {
      throw new Error('Unsupported');
    }
    doc.fullscreenElement = get('#stage');
    for (const fn of docListeners.get('fullscreenchange') ?? []) {
      fn();
    }
  };

  const classes = new Set(embed ? ['embed'] : []);
  const docListeners = new Map();
  const winListeners = new Map();
  const mediaQueries = new Map();
  const makeMedia = (query, matches) => {
    const listeners = new Set();
    const mql = {
      query,
      matches,
      addEventListener(_type, fn) {
        listeners.add(fn);
      },
      set(value) {
        this.matches = value;
        for (const fn of listeners) {
          fn();
        }
      },
    };
    mediaQueries.set(query, mql);
    return mql;
  };
  const normalMql = makeMedia(
    '(max-width: 900px), (max-height: 540px)',
    compactNormal,
  );
  const expandedMql = makeMedia(
    '(max-width: 1199px), (max-height: 540px)',
    compactExpanded,
  );

  let dockOpen = false;
  const sent = [];
  const doc = {
    fullscreenElement: null,
    fullscreenEnabled,
    async exitFullscreen() {
      this.fullscreenElement = null;
      for (const fn of docListeners.get('fullscreenchange') ?? []) {
        fn();
      }
    },
    querySelector: get,
    querySelectorAll: () => [],
    addEventListener(name, fn) {
      if (!docListeners.has(name)) {
        docListeners.set(name, new Set());
      }
      docListeners.get(name).add(fn);
    },
    removeEventListener(name, fn) {
      docListeners.get(name)?.delete(fn);
    },
    body: {
      dataset: {},
      classList: {
        contains: (name) => classes.has(name),
        toggle: (name) => {
          if (classes.has(name)) {
            classes.delete(name);
            return false;
          }
          classes.add(name);
          return true;
        },
      },
    },
  };
  const win = {
    addEventListener: (name, fn) => winListeners.set(name, fn),
    matchMedia: (query) => mediaQueries.get(query) || makeMedia(query, false),
  };
  win.parent = win;

  const panels = {
    time: () => '00:00',
    render() {},
    layout() {
      if (!classes.has('theater') && doc.fullscreenElement !== get('#stage')) {
        dockOpen = false;
      }
    },
    setDockOpen(open) {
      dockOpen =
        Boolean(open) &&
        (classes.has('theater') || doc.fullscreenElement === get('#stage'));
      return dockOpen;
    },
    isDockOpen: () => dockOpen,
  };

  const api = initViewer({
    document: doc,
    window: win,
    location: {
      search: '',
      pathname: '/watch/demo',
      protocol: 'http:',
      host: 'test',
      replace() {},
      assign() {},
    },
    fetch: () => new Promise(() => {}),
    tacticalView: { stop() {}, fail() {}, invalidateLayout() {} },
    timelinePlayer: {
      async start() {},
      stop() {},
      currentCapture: () => ({ timeline_id: 'demo', frame_id: 1 }),
      command(type, values = {}) {
        sent.push({ type, ...values });
      },
    },
    panels,
    initialState: {
      session_id: 'demo',
      state: 'running',
      paused: false,
      speed: 1,
      inspection: { selected_tag: '42' },
    },
  });

  return {
    get,
    doc,
    classes,
    sent,
    normalMql,
    expandedMql,
    api,
    pressKey(key) {
      let prevented = false;
      winListeners.get('keydown')({
        key,
        defaultPrevented: false,
        isComposing: false,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        repeat: false,
        target: { isContentEditable: false, closest: () => null },
        preventDefault() {
          prevented = true;
        },
      });
      return prevented;
    },
    pressEscape() {
      return this.pressKey('Escape');
    },
  };
}

test('compact viewports tuck map and clip tools into Tools panel and restore on desktop', () => {
  const h = harness({ compactNormal: true, compactExpanded: true });
  assert.equal(h.get('#stage').dataset.overlayMode, 'compact');
  assert.equal(
    h.get('#scene-hud-controls').parentNode,
    h.get('#stage-tools-body'),
  );
  assert.equal(h.get('#clip-tools').parentNode, h.get('#stage-tools-body'));
  assert.equal(h.get('#stage-tools-panel').hidden, true);

  h.get('#overlay-tools').click();
  assert.equal(h.get('#stage-tools-panel').hidden, false);
  assert.equal(h.get('#overlay-scrim').hidden, false);

  // Clicking Fit map closes the Tools panel without suppressing its own handler.
  let fitClicks = 0;
  h.get('#scene-reset').onclick = () => fitClicks++;
  h.get('#scene-reset').click();
  assert.equal(fitClicks, 1);
  assert.equal(h.get('#stage-tools-panel').hidden, true);

  h.normalMql.set(false);
  assert.equal(h.get('#stage').dataset.overlayMode, 'default');
  assert.equal(h.get('#scene-hud-controls').parentNode, h.get('#scene-hud'));
  assert.equal(h.get('#clip-tools').parentNode, h.get('#stage'));
  assert.equal(h.get('#stage-tools-panel').hidden, true);
  assert.equal(h.get('#overlay-scrim').hidden, true);
});

test('embeds keep inline tools and never relocate controls', () => {
  const h = harness({
    compactNormal: true,
    compactExpanded: true,
    embed: true,
  });
  assert.equal(h.get('#scene-hud-controls').parentNode, h.get('#scene-hud'));
  assert.equal(h.get('#clip-tools').parentNode, h.get('#stage'));
});

test('mobile theater coordinates Insights, Tools, Hide HUD, and Escape dismissal', () => {
  const h = harness({ compactNormal: true, compactExpanded: true });
  h.get('#overlay-expand').click();
  assert.equal(h.classes.has('theater'), true);
  assert.equal(h.get('#stage').dataset.overlayMode, 'expanded');

  // H shortcut opens and closes the Insights drawer in expanded overlay mode.
  assert.equal(h.pressKey('h'), true);
  assert.equal(h.get('#overlay-insights').attributes['aria-expanded'], 'true');
  assert.equal(h.pressKey('H'), true);
  assert.equal(h.get('#overlay-insights').attributes['aria-expanded'], 'false');

  // Opening Insights then Tools enforces mutual exclusion.
  h.get('#overlay-insights').click();
  assert.equal(h.get('#overlay-insights').attributes['aria-expanded'], 'true');
  assert.equal(h.get('#overlay-scrim').hidden, false);

  h.get('#overlay-tools').click();
  assert.equal(h.get('#overlay-insights').attributes['aria-expanded'], 'false');
  assert.equal(h.get('#stage-tools-panel').hidden, false);

  // First Escape closes the Tools sheet without clearing unit selection.
  assert.equal(h.pressEscape(), true);
  assert.equal(h.get('#stage-tools-panel').hidden, true);
  assert.equal(h.sent.length, 0);

  // Second Escape clears unit selection as before.
  assert.equal(h.pressEscape(), true);
  assert.deepEqual(h.sent.at(-1), { type: 'select', tag: null });

  // Hide HUD closes drawers and toggles data-hud on #stage.
  h.get('#overlay-insights').click();
  h.get('#overlay-hud-toggle').click();
  assert.equal(h.get('#stage').dataset.hud, 'hidden');
  assert.equal(h.get('#overlay-insights').attributes['aria-expanded'], 'false');
  assert.equal(h.get('#overlay-scrim').hidden, true);

  // Exit button leaves Theater and resets HUD visibility.
  h.get('#overlay-exit').click();
  assert.equal(h.classes.has('theater'), false);
  assert.equal(h.get('#stage').dataset.hud, 'visible');
});

test('fullscreen failure falls back to theater mode and hides fullscreen when unavailable', async () => {
  const fallback = harness({ fullscreenReject: true });
  await fallback.get('#fullscreen').onclick();
  assert.equal(fallback.classes.has('theater'), true);

  const unavailable = harness({ fullscreenEnabled: false });
  assert.equal(unavailable.get('#fullscreen').hidden, true);
  assert.equal(unavailable.get('#tools-fullscreen').hidden, true);
});

/* Execute the real viewer controller without networking or a GPU. */

import { initViewer } from './ui/app.js';

export function viewer({
  controlOrigins,
  parent,
  timeline = {},
  path = '/watch/demo',
} = {}) {
  const elements = new Map();
  const sent = [];
  const listeners = new Map();
  const documentListeners = new Map();
  const element = (selector) => {
    if (!elements.has(selector)) {
      elements.set(selector, {
        disabled: false,
        hidden: false,
        dataset: {},
        style: { setProperty() {} },
        value: '1',
        options: ['0.25', '0.5', '1', '2', '4', '8', '16'].map((value) => ({
          value,
        })),
        setAttribute() {},
        addEventListener() {},
        click() {
          this.onclick?.();
        },
      });
    }
    return elements.get(selector);
  };
  const win = {
    addEventListener: (name, handler) => listeners.set(name, handler),
  };
  win.parent = parent ?? win;
  const tacticalView = {
    stop() {},
    fail() {},
  };
  const timelinePlayer = {
    async start() {},
    stop() {},
    currentCapture: () => ({ timeline_id: 'demo', frame_id: 1 }),
    command(type, values = {}) {
      sent.push({ type, ...values });
    },
    ...timeline,
  };
  const doc = {
    querySelector: element,
    querySelectorAll: () => [],
    addEventListener(name, handler) {
      if (!documentListeners.has(name)) {
        documentListeners.set(name, new Set());
      }
      documentListeners.get(name).add(handler);
    },
    removeEventListener(name, handler) {
      documentListeners.get(name)?.delete(handler);
    },
    body: {
      dataset: { controlOrigins },
      classList: {
        toggle: () => true,
      },
    },
  };
  const api = initViewer({
    document: doc,
    window: win,
    location: {
      search: '',
      pathname: path,
      protocol: 'http:',
      host: 'test',
      replace() {},
      assign() {},
    },
    fetch: () => new Promise(() => {}),
    tacticalView,
    timelinePlayer,
    panels: { time: () => '', render() {}, layout() {} },
    initialState: {
      session_id: 'demo',
      state: 'running',
      paused: false,
      speed: 1,
    },
  });
  return {
    element,
    sent,
    listeners,
    tacticalView,
    timelinePlayer,
    api,
    present(detail) {
      for (const handler of documentListeners.get('scene-presented') ?? []) {
        handler({ detail });
      }
    },
    setState: api.setState,
    setReplayStartFailed: api.setReplayStartFailed,
  };
}

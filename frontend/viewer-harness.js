/* Execute the actual plain-browser app handlers without networking or a GPU. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(
  new URL('../src/sc2_remote_viewer/static/app.js', import.meta.url),
  'utf8',
);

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
  const context = vm.createContext({
    document: {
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
    },
    window: {
      addEventListener: (name, handler) => listeners.set(name, handler),
      TacticalView: {
        stop() {},
        fail() {},
      },
      TimelinePlayer: {
        async start() {},
        stop() {},
        currentCapture: () => ({ timeline_id: 'demo', frame_id: 1 }),
        command(type, values = {}) {
          sent.push({ type, ...values });
        },
        ...timeline,
      },
    },
    location: {
      search: '',
      pathname: path,
      protocol: 'http:',
      host: 'test',
      replace() {},
      assign() {},
    },
    sent,
    fetch: () => new Promise(() => {}),
    AbortController,
    AbortSignal,
    URL,
    URLSearchParams,
    ReplayPanels: { time: () => '', render() {}, layout() {} },
    setInterval() {},
    setTimeout() {},
    clearTimeout() {},
  });
  context.window.parent = parent ?? context.window;
  vm.runInContext(source, context);
  vm.runInContext(
    `state={session_id:'demo',state:'running',paused:false,speed:1};
    enableControls();`,
    context,
  );
  return {
    element,
    sent,
    listeners,
    present(detail) {
      for (const handler of documentListeners.get('scene-presented') ?? []) {
        handler({ detail });
      }
    },
    run: (script) => vm.runInContext(script, context),
  };
}

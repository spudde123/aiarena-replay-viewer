/* Execute the actual plain-browser app handlers without networking or a GPU. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(
  new URL('../src/sc2_remote_viewer/static/app.js', import.meta.url),
  'utf8',
);

export function viewer() {
  const elements = new Map();
  const sent = [];
  const listeners = new Map();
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
      addEventListener() {},
      body: {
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
      },
    },
    location: {
      search: '',
      pathname: '/watch/demo',
      protocol: 'http:',
      host: 'test',
      replace() {},
      assign() {},
    },
    sent,
    fetch: () => new Promise(() => {}),
    AbortSignal,
    URLSearchParams,
    ReplayPanels: { time: () => '', render() {}, layout() {} },
    setInterval() {},
    setTimeout() {},
    clearTimeout() {},
  });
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
    run: (script) => vm.runInContext(script, context),
  };
}

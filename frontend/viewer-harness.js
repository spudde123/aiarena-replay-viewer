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
  const inputBlocks = [];
  let requests = 0;
  const element = (selector) => {
    if (!elements.has(selector)) {
      elements.set(selector, {
        disabled: false,
        hidden: false,
        open: false,
        dataset: {},
        value: '1',
        options: ['0.25', '0.5', '1', '2', '4', '8', '16'].map((value) => ({
          value,
        })),
        setAttribute() {},
        showModal() {
          this.open = true;
        },
        close() {
          this.open = false;
          this.onclose?.();
        },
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
    },
    window: {
      addEventListener: (name, handler) => listeners.set(name, handler),
      TacticalView: {
        stop() {},
        fail() {},
        setInputBlocked: (value) => inputBlocks.push(value),
      },
    },
    WebSocket: { OPEN: 1 },
    location: {
      search: '',
      pathname: '/',
      protocol: 'http:',
      host: 'test',
      replace() {},
      assign() {},
    },
    crypto: {
      randomUUID: () => (requests++ ? `request_${requests}` : 'end-request'),
    },
    sent,
    fetch: () => new Promise(() => {}),
    AbortSignal,
    URLSearchParams,
    ReplayPanels: { time: () => '', render() {} },

    setInterval() {},
    setTimeout() {},
    clearTimeout() {},
    confirm() {
      throw new Error('Native confirmation must not be used');
    },
  });
  vm.runInContext(source, context);
  vm.runInContext(
    `socket={readyState:1,send:value=>sent.push(JSON.parse(value))};
    isController=true; lobbyMode=true; state={session_id:'match-one',state:'running',paused:false,speed:1};
    enableControls();`,
    context,
  );
  return {
    element,
    sent,
    listeners,
    inputBlocks,
    run: (script) => vm.runInContext(script, context),
  };
}

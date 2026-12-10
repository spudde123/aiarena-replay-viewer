import assert from 'node:assert/strict';
import test from 'node:test';
import { viewer } from './viewer-harness.js';

function press(view, key, options = {}) {
  let prevented = false;
  view.listeners.get('keydown')({
    key,
    code: '',
    target: { closest: () => null },
    preventDefault() {
      prevented = true;
    },
    ...options,
  });
  return prevented;
}

test('plus, equals and minus use the actual speed handler and existing speed ladder', () => {
  const view = viewer();
  assert.equal(press(view, '+'), true);
  assert.equal(view.sent.at(-1).speed, 2);
  press(view, '=');
  assert.equal(view.sent.at(-1).speed, 4);
  press(view, '-');
  assert.equal(view.sent.at(-1).speed, 2);
  assert.equal(view.element('#speed').value, '2');
  for (const value of view.sent) {
    assert.deepEqual(Object.keys(value).sort(), ['id', 'speed', 'type']);
  }
  assert.ok(view.sent.every((value) => value.type === 'speed'));
  assert.equal(new Set(view.sent.map((value) => value.id)).size, 3);
});

test('speed shortcuts reach both endpoints and never wrap or send redundant endpoint commands', () => {
  const view = viewer();
  for (let n = 0; n < 8; n++) {
    press(view, '-');
  }
  assert.deepEqual(
    view.sent.map((value) => value.speed),
    [0.5, 0.25],
  );
  for (let n = 0; n < 8; n++) {
    press(view, '+');
  }
  assert.deepEqual(
    view.sent.slice(2).map((value) => value.speed),
    [0.5, 1, 2, 4, 8, 16],
  );
});

test('changing speed while paused does not resume or step the replay', () => {
  const view = viewer();
  view.run("state.paused=true;state.state='paused';enableControls();");
  press(view, '=');
  assert.equal(view.sent.length, 1);
  assert.equal(view.sent[0].type, 'speed');
  assert.equal(view.run('state.paused'), true);
});

test('spectators, disconnected viewers and terminal states cannot use speed shortcuts', () => {
  for (const setup of [
    'isController=false',
    'socket.readyState=3',
    ...['ended', 'error', 'closed'].map((state) => `state.state='${state}'`),
  ]) {
    const view = viewer();
    view.run(`${setup};enableControls();`);
    assert.equal(press(view, '='), false);
    assert.equal(press(view, '-'), false);
    assert.equal(view.sent.length, 0, setup);
  }
});

test('typing, native controls and disclosure summaries retain their keyboard behavior', () => {
  for (const tag of [
    'input',
    'select',
    'textarea',
    'button',
    'summary',
    '[role=tab]',
    '[role=button]',
    '.match-dock',
  ]) {
    const view = viewer();
    const target = {
      closest: (selector) => (selector.split(',').includes(tag) ? {} : null),
    };
    assert.equal(press(view, '=', { target }), false);
    assert.equal(press(view, '-', { target }), false);
    assert.equal(press(view, ' ', { code: 'Space', target }), false);
    assert.equal(view.sent.length, 0, tag);
  }
  const view = viewer();
  press(view, '=', {
    target: { isContentEditable: true, closest: () => null },
  });
  assert.equal(view.sent.length, 0);
});

test('dialog, browser modifiers, key repeat, composition and handled events suppress speed shortcuts', () => {
  for (const options of [
    { ctrlKey: true },
    { metaKey: true },
    { altKey: true },
    { repeat: true },
    { isComposing: true },
    { defaultPrevented: true },
  ]) {
    const view = viewer();
    assert.equal(press(view, '+', options), false);
    assert.equal(view.sent.length, 0);
  }
  const view = viewer();
  view.element('#end-match').onclick();
  assert.equal(press(view, '+'), false);
  assert.equal(view.sent.length, 0);
});

test('older displayed captures do not undo a pending speed choice between quick keypresses', () => {
  const view = viewer();
  press(view, '=');
  view.run('showState({...state,speed:1,scene_available:true})');
  assert.equal(view.element('#speed').value, '2');
  press(view, '=');
  assert.deepEqual(
    view.sent.map((v) => v.speed),
    [2, 4],
  );
});

test('speed acknowledgements do not overwrite newer requests, and rejection restores the last applied speed', () => {
  const view = viewer();
  press(view, '=');
  press(view, '=');
  view.run(`acknowledgeCommand({id:'${view.sent[0].id}',status:'applied'})`);
  assert.equal(view.element('#speed').value, '4');
  view.run(
    `acknowledgeCommand({id:'${view.sent[1].id}',status:'error',error:'Rejected'})`,
  );
  assert.equal(view.element('#speed').value, '2');
  assert.equal(view.element('#command-status').textContent, 'Rejected');
});

test('older captures cannot undo an acknowledged speed; later controller snapshots can', () => {
  const view = viewer();
  press(view, '=');
  view.run(
    `acknowledgeCommand({id:'${view.sent[0].id}',status:'applied'});showState({...state,speed:1,scene_available:true})`,
  );
  assert.equal(view.element('#speed').value, '2');
  press(view, '-');
  assert.equal(view.sent[1].speed, 1);
  view.run(
    `acknowledgeCommand({id:'${view.sent[1].id}',status:'applied'});controlSpeed=.5;syncSpeed()`,
  );
  assert.equal(view.element('#speed').value, '0.5');
});

test('disconnect clears speed requests and acknowledged control state', () => {
  const view = viewer();
  press(view, '=');
  view.run('socket.close=()=>{};stop();syncSpeed(.25)');
  assert.equal(view.element('#speed').value, '0.25');
  assert.equal(view.run('speedRequests.size'), 0);
  assert.equal(view.run('controlSpeed'), null);
});

test('shift-plus works, while unrelated keys leave playback alone', () => {
  const view = viewer();
  press(view, '+', { shiftKey: true, code: 'Equal' });
  assert.equal(view.sent[0].speed, 2);
  for (const key of ['ArrowRight', 'ArrowLeft', 'a', 'Shift']) {
    assert.equal(press(view, key), false);
  }
  assert.equal(view.sent.length, 1);
});

test('F, T and H route through local buttons, including uppercase and focused view controls', () => {
  const view = viewer();
  const clicks = [];
  for (const [key, selector] of [
    ['f', '#fullscreen'],
    ['t', '#theater'],
    ['h', '#dock-toggle'],
  ]) {
    view.element(selector).onclick = () => clicks.push(selector);
    assert.equal(press(view, key), true);
    assert.equal(
      press(view, key.toUpperCase(), {
        shiftKey: true,
        target: {
          closest: (selector) =>
            selector.split(',').includes('button') ? {} : null,
        },
      }),
      true,
    );
  }
  assert.deepEqual(clicks, [
    '#fullscreen',
    '#fullscreen',
    '#theater',
    '#theater',
    '#dock-toggle',
    '#dock-toggle',
  ]);
  assert.equal(view.sent.length, 0);
});

test('local view shortcuts work for spectators and disconnected viewers; H is inactive when the dock is absent', () => {
  const view = viewer();
  const clicks = [];
  view.run('isController=false;socket.readyState=3;enableControls()');
  for (const selector of ['#fullscreen', '#theater', '#dock-toggle']) {
    view.element(selector).onclick = () => clicks.push(selector);
  }
  for (const key of ['f', 't', 'h']) {
    assert.equal(press(view, key), true);
  }
  view.element('#match-dock').hidden = true;
  assert.equal(press(view, 'h'), false);
  assert.equal(clicks.length, 3);
  assert.equal(view.sent.length, 0);
});

test('view shortcuts respect text entry, modal dialogs, modifiers, repeat and handled events', () => {
  const view = viewer();
  let clicks = 0;
  for (const selector of ['#fullscreen', '#theater', '#dock-toggle']) {
    view.element(selector).onclick = () => clicks++;
  }
  const cases = [
    { ctrlKey: true },
    { metaKey: true },
    { altKey: true },
    { repeat: true },
    { isComposing: true },
    { defaultPrevented: true },
    { target: { isContentEditable: true, closest: () => null } },
    ...['input', 'select', 'textarea', '[role=textbox]', '[role=combobox]'].map(
      (tag) => ({
        target: {
          closest: (selector) =>
            selector.split(',').includes(tag) ? {} : null,
        },
      }),
    ),
  ];
  for (const options of cases) {
    for (const key of ['f', 't', 'h']) {
      assert.equal(press(view, key, options), false);
    }
  }
  view.element('#end-match-dialog').open = true;
  for (const key of ['f', 't', 'h']) {
    assert.equal(press(view, key), false);
  }
  assert.equal(clicks, 0);
  assert.equal(view.sent.length, 0);
});

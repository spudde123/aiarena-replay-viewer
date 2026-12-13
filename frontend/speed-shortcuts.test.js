import assert from 'node:assert/strict';
import test from 'node:test';
import { viewer } from './viewer-harness.js';

function press(v, key, options = {}) {
  const {
    code = '',
    selector = null,
    isContentEditable = false,
    ...rest
  } = options;
  let prevented = false;
  v.listeners.get('keydown')({
    key,
    code,
    defaultPrevented: false,
    isComposing: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    repeat: false,
    ...rest,
    target: {
      isContentEditable,
      closest: (s) =>
        selector && s.split(',').some((p) => p.trim() === selector) ? {} : null,
    },
    preventDefault() {
      prevented = true;
    },
  });
  return prevented;
}

test('plus, equals, and minus step through the speed ladder without wrapping', () => {
  const v = viewer();
  assert.equal(press(v, '+'), true);
  assert.equal(v.element('#speed').value, '2');
  assert.deepEqual(v.sent.at(-1), { type: 'speed', speed: 2 });

  assert.equal(press(v, '='), true);
  assert.equal(v.element('#speed').value, '4');

  assert.equal(press(v, '+'), true);
  assert.equal(press(v, '+'), true);
  assert.equal(v.element('#speed').value, '16');

  const count = v.sent.length;
  assert.equal(press(v, '+'), true);
  assert.equal(
    v.sent.length,
    count,
    'top endpoint must not send redundant speed',
  );

  for (let i = 0; i < 8; i++) {
    press(v, '-');
  }
  assert.equal(v.element('#speed').value, '0.25');
});

test('transport shortcuts support Space, comma, period, and Left/Right arrows', () => {
  const v = viewer();
  assert.equal(press(v, ' ', { code: 'Space' }), true);
  assert.deepEqual(v.sent.at(-1), { type: 'pause', paused: true });

  assert.equal(press(v, '.'), true);
  assert.deepEqual(v.sent.at(-1), { type: 'step' });

  assert.equal(press(v, ','), true);
  assert.deepEqual(v.sent.at(-1), { type: 'step_back' });

  assert.equal(press(v, 'ArrowLeft'), true);
  assert.deepEqual(v.sent.at(-1), { type: 'skip', seconds: -10 });

  assert.equal(press(v, 'ArrowRight'), true);
  assert.deepEqual(v.sent.at(-1), { type: 'skip', seconds: 10 });
});

test('shortcuts respect text inputs, modifiers, repeat, and view shortcuts F/T/H', () => {
  const v = viewer();
  assert.equal(press(v, '+', { selector: 'input' }), false);
  assert.equal(press(v, '-', { ctrlKey: true }), false);
  assert.equal(press(v, '=', { repeat: true }), false);
  assert.equal(press(v, 'ArrowLeft', { selector: 'select' }), false);
  assert.equal(v.sent.length, 0);

  let theaterClicks = 0;
  v.element('#theater').onclick = () => theaterClicks++;
  assert.equal(press(v, 't'), true);
  assert.equal(press(v, 'T'), true);
  assert.equal(theaterClicks, 2);

  let dockClicks = 0;
  v.element('#dock-toggle').onclick = () => dockClicks++;
  v.element('#match-dock').hidden = true;
  assert.equal(press(v, 'h'), false);
  v.element('#match-dock').hidden = false;
  assert.equal(press(v, 'h'), true);
  assert.equal(dockClicks, 1);
});

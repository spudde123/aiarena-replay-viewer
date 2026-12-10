import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TacticalInput } from './tactical-input.js';

function view() {
  const document = new EventTarget();
  const window = new EventTarget();
  const canvas = new EventTarget();
  const popup = new EventTarget();
  const button = {};
  document.defaultView = window;
  document.hidden = false;
  const captured = new Set();
  const released = [];
  const taps = [];
  let time = 0;
  Object.assign(canvas, {
    ownerDocument: document,
    style: {},
    clientWidth: 800,
    clientHeight: 600,
    getRootNode: () => document,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
    setPointerCapture: (id) => captured.add(id),
    hasPointerCapture: (id) => captured.has(id),
    releasePointerCapture: (id) => {
      captured.delete(id);
      released.push(id);
    },
  });
  popup.contains = (target) => target === popup || target === button;
  const camera = new THREE.OrthographicCamera(-20, 20, 15, -15, 0.1, 100);
  camera.position.set(0, 20, 10);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const controls = new OrbitControls(camera, canvas);
  controls.enableRotate = false;
  const input = new TacticalInput(canvas, controls, {
    popup,
    onTap: (e) => taps.push(e.pointerId),
    now: () => time,
  });
  input.setActive(true);
  function send(type, { target = canvas, ...values } = {}) {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, {
      pointerId: 1,
      pointerType: 'touch',
      isPrimary: true,
      button: 0,
      buttons: 1,
      clientX: 100,
      clientY: 100,
      pageX: 100,
      pageY: 100,
      ...values,
    });
    Object.defineProperty(event, 'target', { value: target });
    if (type === 'click' || type === 'lostpointercapture') {
      canvas.dispatchEvent(event);
    } else if (type === 'pointercancel') {
      if (target === canvas) {
        canvas.dispatchEvent(event);
      }
      document.dispatchEvent(event);
    } else {
      document.dispatchEvent(event);
      if (type === 'pointerdown' && target === canvas) {
        canvas.dispatchEvent(event);
      }
    }
  }
  return {
    input,
    controls,
    canvas,
    popup,
    button,
    document,
    window,
    captured,
    released,
    taps,
    send,
    advance: (n) => {
      time += n;
    },
    dispose() {
      input.dispose();
      controls.dispose();
    },
  };
}

test('a completed primary tap selects once; one-finger movement pans without rotating', () => {
  const v = view();
  v.send('pointerdown');
  v.send('pointerup');
  v.send('click');
  v.send('click');
  assert.deepEqual(v.taps, [1]);
  const before = v.controls.target.clone();
  v.send('pointerdown');
  v.send('pointermove', { clientX: 130, pageX: 130 });
  v.send('pointerup', { clientX: 130, pageX: 130 });
  v.send('click', { clientX: 130 });
  assert.ok(v.controls.target.distanceTo(before) > 0);
  assert.deepEqual(v.taps, [1]);
  v.dispose();
});

test('dragging out and back, pinch and right-click do not become unit taps', () => {
  const v = view();
  v.send('pointerdown');
  v.send('pointermove', { clientX: 130, pageX: 130 });
  v.send('pointermove');
  v.send('pointerup');
  v.send('click');
  v.send('pointerdown');
  v.send('pointerdown', {
    pointerId: 2,
    isPrimary: false,
    clientX: 200,
    pageX: 200,
  });
  const zoom = v.controls.object.zoom;
  v.send('pointermove', {
    pointerId: 2,
    isPrimary: false,
    clientX: 250,
    pageX: 250,
  });
  assert.ok(v.controls.object.zoom > zoom, 'two-finger spread still zooms');
  v.send('pointerup', { pointerId: 2 });
  v.send('pointerup');
  v.send('click');
  v.send('pointerdown', { button: 2 });
  v.send('pointerup', { button: 2 });
  v.send('click', { button: 2 });
  assert.deepEqual(v.taps, []);
  v.dispose();
});

test('cancelled or lost captures reset real OrbitControls and allow a fresh gesture', () => {
  for (const event of ['pointercancel', 'lostpointercapture']) {
    const v = view();
    v.send('pointerdown');
    assert.equal(v.captured.has(1), true);
    v.send(event);
    v.send('click');
    assert.deepEqual(v.taps, []);
    assert.equal(v.captured.size, 0);
    assert.equal(v.controls.state, -1);
    v.send('pointerdown', { pointerId: 3 });
    v.send('pointerup', { pointerId: 3 });
    v.send('click', { pointerId: 3 });
    assert.deepEqual(v.taps, [3]);
    v.dispose();
  }
});

test('starting on overlay controls releases stale canvas capture without moving the camera', () => {
  const v = view();
  v.send('pointerdown');
  v.send('pointerdown', { target: v.button, pointerId: 2 });
  assert.equal(v.captured.size, 0);
  assert.ok(v.released.includes(1));
  assert.equal(v.input.popupHeld, true);
  const before = v.controls.target.clone();
  v.send('pointermove', {
    target: v.button,
    pointerId: 2,
    clientX: 200,
    pageX: 200,
  });
  v.send('pointerup', { target: v.button, pointerId: 2 });
  assert.equal(v.controls.target.distanceTo(before), 0);
  v.advance(201);
  assert.equal(v.input.popupHeld, false);
  v.dispose();
});

test('modal blocking cancels capture and suppresses canvas input until closed', () => {
  const v = view();
  v.send('pointerdown');
  v.input.setBlocked(true);
  assert.equal(v.captured.size, 0);
  assert.equal(v.controls.enabled, false);
  v.send('pointerup');
  v.send('click');
  v.send('pointerdown');
  v.send('pointerup');
  v.send('click');
  assert.deepEqual(v.taps, []);
  v.input.setBlocked(false);
  v.send('pointerdown');
  v.send('pointerup');
  v.send('click');
  assert.deepEqual(v.taps, [1]);
  v.dispose();
});

test('blur, tab hiding, fullscreen and stop/restart cannot retain a gesture or delayed click', () => {
  for (const reason of ['blur', 'resize', 'hidden', 'fullscreen', 'restart']) {
    const v = view();
    v.send('pointerdown');
    if (reason === 'blur') {
      v.window.dispatchEvent(new Event('blur'));
    }
    if (reason === 'resize') {
      v.window.dispatchEvent(new Event('resize'));
    }
    if (reason === 'fullscreen') {
      v.document.dispatchEvent(new Event('fullscreenchange'));
    }
    if (reason === 'hidden') {
      v.document.hidden = true;
      v.document.dispatchEvent(new Event('visibilitychange'));
      assert.equal(v.controls.enabled, false);
      v.document.hidden = false;
      v.document.dispatchEvent(new Event('visibilitychange'));
    }
    if (reason === 'restart') {
      v.input.setActive(false);
      v.input.setActive(true);
    }
    assert.equal(v.captured.size, 0);
    v.send('pointerup');
    v.send('click');
    assert.deepEqual(v.taps, []);
    v.send('pointerdown');
    v.send('pointerup');
    v.send('click');
    assert.deepEqual(v.taps, [1]);
    v.dispose();
  }
});

test('stale or mismatched clicks are ignored and native popup scroll holds layout briefly', () => {
  const v = view();
  v.send('pointerdown');
  v.send('pointerup');
  v.send('click', { pointerId: 9 });
  v.send('pointerdown');
  v.send('pointerup');
  v.advance(801);
  v.send('click');
  assert.deepEqual(v.taps, []);
  v.popup.dispatchEvent(new Event('scroll'));
  assert.equal(v.input.popupHeld, true);
  v.advance(201);
  assert.equal(v.input.popupHeld, false);
  v.dispose();
});

test('touch taps tolerate small finger wobble without relaxing mouse drag suppression', () => {
  const v = view();
  for (const pointerType of ['touch', 'mouse']) {
    v.send('pointerdown', { pointerType });
    v.send('pointermove', { pointerType, clientX: 108, pageX: 108 });
    v.send('pointerup', { pointerType, clientX: 108, pageX: 108 });
    v.send('click', { pointerType, clientX: 108 });
  }
  assert.deepEqual(v.taps, [1]);
  v.dispose();
});

test('a new primary gesture recovers even if no pointer-up/cancel/loss signal arrived', () => {
  const v = view();
  v.send('pointerdown');
  v.send('pointerdown', { pointerId: 8 });
  assert.ok(v.released.includes(1));
  assert.equal(v.captured.has(1), false);
  v.send('pointerup', { pointerId: 8 });
  v.send('click', { pointerId: 8 });
  assert.deepEqual(v.taps, [8]);
  assert.equal(v.controls.state, -1);
  v.dispose();
});

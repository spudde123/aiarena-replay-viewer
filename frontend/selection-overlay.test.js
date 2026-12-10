import assert from 'node:assert/strict';
import test from 'node:test';
import {
  arrowOrders,
  clipSegment,
  inside,
  popupRect,
  surfaceHeight,
  targetPoint,
} from './selection-overlay.js';

test('only the first order gets an arrow; queued scouting destinations stay hidden', () => {
  const first = { target_position: { x: 10, y: 20 } };
  const second = { target_position: { x: 30, y: 40 } };
  const orders = [first, second];
  assert.deepEqual(arrowOrders({ orders }), [first]);
  assert.equal(orders.length, 2); // the inspector's full queue remains intact
  const unavailable = { target_tag: '9007199254740993' };
  assert.deepEqual(arrowOrders({ orders: [unavailable, second] }), [
    unavailable,
  ]);
  assert.equal(
    targetPoint(arrowOrders({ orders: [unavailable, second] })[0], new Map()),
    null,
  );
  assert.deepEqual(arrowOrders({ orders: [{}, second] }), [{}]);
  assert.deepEqual(arrowOrders({ orders: null }), []);
  assert.deepEqual(arrowOrders({ orders: [] }), []);
  assert.deepEqual(arrowOrders({ orders, container_tag: '1' }), []);
});
test('targets resolve exact uint64 strings from current rows, not stale snapshots', () => {
  const tag = '9007199254740993';
  const row = [tag, 48, 1, 10, 12, 4];
  const rows = new Map([[tag, row]]);
  assert.deepEqual(targetPoint({ target_tag: tag }, rows), {
    x: 10,
    y: 12,
    z: 4,
  });
  assert.equal(
    targetPoint(
      { target_tag: '9007199254740992', target_position: { x: 99, y: 99 } },
      rows,
    ),
    null,
  );
  assert.equal(targetPoint({ target_tag: tag }, new Map()), null);
  assert.deepEqual(targetPoint({ target_position: { x: 6, y: 7 } }, rows), {
    x: 6,
    y: 7,
  });
  assert.equal(targetPoint({}, rows), null);
  assert.equal(targetPoint({ target_position: { x: NaN, y: 2 } }, rows), null);
});
test('2D location targets use the captured terrain height without fabricated unit poses', () => {
  const terrain = {
    heights: { width: 2, height: 2 },
    height_offset: -16,
    height_scale: 32 / 255,
  };
  assert.equal(
    surfaceHeight({ x: 1.5, y: 0.5 }, terrain, new Uint8Array([0, 255, 0, 0])),
    16,
  );
  assert.equal(
    surfaceHeight({ x: 1, y: 1, z: 8 }, terrain, new Uint8Array(4)),
    8,
  );
  assert.equal(
    surfaceHeight({ x: -1, y: 0 }, terrain, new Uint8Array(4)),
    null,
  );
});
test('order arrows clip to the canvas and preserve endpoints and vertical segments', () => {
  assert.deepEqual(clipSegment({ x: 50, y: 50 }, { x: 200, y: 50 }, 100, 100), {
    a: { x: 50, y: 50 },
    b: { x: 100, y: 50 },
  });
  assert.deepEqual(clipSegment({ x: 50, y: 50 }, { x: 50, y: -50 }, 100, 100), {
    a: { x: 50, y: 50 },
    b: { x: 50, y: 0 },
  });
  assert.equal(
    clipSegment({ x: -10, y: 0 }, { x: -10, y: 50 }, 100, 100),
    null,
  );
  assert.equal(inside({ x: 10, y: 10, z: 2 }, 100, 100), false);
});
test('popup stays beside the unit, within the viewport and outside the HUD', () => {
  const hud = { x: 0, y: 0, width: 1000, height: 70 };
  const point = { x: 500, y: 280, z: 0 };
  const b = popupRect(point, 320, 340, 1000, 600, [hud]);
  assert.ok(
    b &&
      b.x >= 518 &&
      b.y >= 70 &&
      b.x + b.width <= 992 &&
      b.y + b.height <= 592,
  );
  const large = popupRect(point, 320, 340, 1000, 600, [hud], { x: 70, y: 50 });
  assert.ok(large && large.x >= 582);
  const right = popupRect({ x: 980, y: 300, z: 0 }, 320, 340, 1000, 600, [hud]);
  assert.ok(right && right.x + right.width < 980);
  assert.equal(popupRect({ x: -1, y: 200, z: 0 }, 320, 340, 1000, 600), null);
  const small = popupRect({ x: 180, y: 210, z: 0 }, 280, 340, 360, 440, [
    { x: 0, y: 0, width: 360, height: 60 },
  ]);
  assert.ok(
    small &&
      small.y >= 60 &&
      small.y + small.height <= 432 &&
      small.height < 340,
  );
  assert.equal(popupRect(point, 320, 340, 200, 150), null);
});

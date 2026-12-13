import assert from 'node:assert/strict';
import test from 'node:test';
import { decodeGrid } from './scene-math.js';

const descriptor = Object.getOwnPropertyDescriptor(Uint8Array, 'fromBase64');
const native = Uint8Array.fromBase64;
const reference = (data) => Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
const grid = (bytes, width, height) => ({
  width,
  height,
  origin: 'bottom_left',
  encoding: 'u8-base64',
  data: Buffer.from(bytes).toString('base64'),
});
function withDecoder(mode, run) {
  let calls = 0;
  Object.defineProperty(Uint8Array, 'fromBase64', {
    configurable: true,
    writable: true,
    value:
      mode === 'fallback'
        ? undefined
        : (data) => {
            calls++;
            return native ? native.call(Uint8Array, data) : reference(data);
          },
  });
  try {
    run(() => calls);
  } finally {
    if (descriptor) {
      Object.defineProperty(Uint8Array, 'fromBase64', descriptor);
    } else {
      delete Uint8Array.fromBase64;
    }
  }
}

for (const mode of ['native', 'fallback']) {
  test(`${mode} grid decoder preserves every byte and bottom-left layout at bounded sizes`, () =>
    withDecoder(mode, (calls) => {
      for (const [width, height] of [
        [1, 1],
        [16, 16],
        [184, 184],
        [200, 184],
        [248, 248],
        [1024, 1024],
      ]) {
        const bytes = Uint8Array.from(
          { length: width * height },
          (_, i) => (i * 73 + (i >>> 8)) & 255,
        );
        const input = grid(bytes, width, height);
        const encoded = input.data;
        const result = decodeGrid(input);
        assert.ok(result instanceof Uint8Array);
        assert.deepEqual(result, bytes);
        assert.equal(input.data, encoded);
        result[0] ^= 255;
        assert.deepEqual(
          decodeGrid(input),
          bytes,
          'fresh arrays do not alias old textures',
        );
      }
      assert.equal(calls() > 0, mode === 'native');
    }));

  test(`${mode} grid decoder keeps forgiving standard Base64 compatibility`, () =>
    withDecoder(mode, () => {
      for (const data of ['AA==', 'AA', ' A\tA==\r\n', 'AB==']) {
        assert.deepEqual(
          decodeGrid({
            width: 1,
            height: 1,
            origin: 'bottom_left',
            encoding: 'u8-base64',
            data,
          }),
          reference(data),
        );
      }
      for (const data of ['AAA', 'AAB=', ' A A A =\n']) {
        assert.deepEqual(
          decodeGrid({
            width: 2,
            height: 1,
            origin: 'bottom_left',
            encoding: 'u8-base64',
            data,
          }),
          reference(data),
        );
      }
    }));

  test(`${mode} grid decoder rejects malformed Base64 and wrong decoded lengths`, () =>
    withDecoder(mode, () => {
      const input = grid([0], 1, 1);
      for (const data of [
        '',
        'A',
        'AA=',
        'A===',
        'AA===',
        'AA==AAAA',
        'AA-AA',
        'AA_AA',
        '@@@@',
        'AA\u000b==',
        'AA\u00a0==',
        '====',
        'AAA=',
      ]) {
        assert.throws(() => decodeGrid({ ...input, data }), data);
      }
      for (const data of [null, undefined, 0, false, {}]) {
        assert.throws(
          () => decodeGrid({ ...input, data }),
          /Invalid tactical grid data/,
        );
      }
    }));

  test(`${mode} grid decoder validates metadata before decoding`, () =>
    withDecoder(mode, (calls) => {
      const input = grid([0], 1, 1);
      for (const patch of [
        { width: 0 },
        { height: -1 },
        { width: 1.5 },
        { width: 1025 },
        { height: 1025 },
        { width: NaN },
        { height: Infinity },
        { width: '1' },
        { origin: 'top_left' },
        { encoding: 'u2-base64' },
      ]) {
        assert.throws(
          () => decodeGrid({ ...input, ...patch }),
          /Invalid tactical grid/,
        );
      }
      assert.equal(calls(), 0);
    }));

  test(`${mode} grid decoder unpacks MSB-first u1-base64 bit masks`, () =>
    withDecoder(mode, () => {
      // 9 cells (3x3): bits 1,0,1,1,0,0,1,0 | 1,0,0,0,0,0,0,0 => 0b10110010=0xb2, 0b10000000=0x80
      const packed = Buffer.from([0xb2, 0x80]).toString('base64');
      const decoded = decodeGrid({
        width: 3,
        height: 3,
        encoding: 'u1-base64',
        origin: 'bottom_left',
        data: packed,
      });
      assert.deepEqual([...decoded], [1, 0, 1, 1, 0, 0, 1, 0, 1]);
      assert.throws(
        () =>
          decodeGrid({
            width: 3,
            height: 3,
            encoding: 'u1-base64',
            origin: 'bottom_left',
            data: Buffer.from([0xb2]).toString('base64'),
          }),
        /Invalid tactical grid length/,
      );
    }));
}

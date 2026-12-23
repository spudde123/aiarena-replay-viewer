import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(
  new URL('../src/sc2_remote_viewer/static/style.css', import.meta.url),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '');

const depthAt = (index) =>
  (css.slice(0, index).match(/\{/g) || []).length -
  (css.slice(0, index).match(/\}/g) || []).length;

test('embeds hide the site header and fill their frame at every size', () => {
  // A bad merge once moved these inside a width query, where they rarely apply.
  for (const rule of [
    /\.embed \.app-header\s*\{\s*display: none/,
    /\.embed \.stage\s*\{[^}]*height: calc\(100dvh/,
    /\.embed \.viewport\s*\{[^}]*flex: 1/,
  ]) {
    const index = css.search(rule);
    assert.ok(index >= 0, String(rule));
    assert.equal(depthAt(index), 0, `${rule} must not sit in a media query`);
  }
  assert.equal(depthAt(css.length), 0, 'balanced braces');
});

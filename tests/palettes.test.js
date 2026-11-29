import assert from 'node:assert/strict';
import test from 'node:test';
import { colord } from 'colord';
import { generatePalettes } from '../theme.js';

test('generated palettes stay distinct and readable across repeated loads', () => {
  const orders = new Set();
  const batches = new Set();
  for (let load = 0; load < 200; load++) {
    const palettes = generatePalettes();
    assert.equal(palettes.length, 4);
    assert.equal(new Set(palettes.map(({ paper }) => paper)).size, 4);
    const lightness = palettes.map(({ paper }) => colord(paper).toHsl().l);
    assert(Math.min(...lightness) < 28);
    assert(Math.max(...lightness) >= 89);
    for (const { ink, paper } of palettes) {
      assert(colord(ink).isReadable(paper), `${ink} on ${paper}`);
    }
    orders.add(lightness.map(value => value < 28 ? 'dark' : value < 66 ? 'bright' : value < 89 ? 'pastel' : 'paper').join(','));
    batches.add(JSON.stringify(palettes));
  }
  assert(orders.size > 1, 'tile order varies across loads');
  assert.equal(batches.size, 200, 'colors vary across loads');
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalogue } from '../shopify.mjs';

test('fixture product data reaches the soapsister metafields', () => {
  const { products } = catalogue();
  const m = products['duschmousse-lollipop'].metafields.soapsister;
  assert.match(m.inci.value, /Aloe Barbadensis Leaf Juice/);
  assert.equal(m.mousse_farbe.value, 'rosa');
  assert.equal(m.scent.value, 'Orange und Granatapfel');
});

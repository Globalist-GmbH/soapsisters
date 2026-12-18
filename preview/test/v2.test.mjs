import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPage, catalogue } from '../shopify.mjs';

const html = await renderPage('theme/templates/index.json');
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const between = (open, close) => { const i = html.indexOf(open); return i < 0 ? '' : html.slice(i, html.indexOf(close, i) + close.length); };

test('preview exposes the duschmousse collection with three products', () => {
  const c = catalogue().collections.duschmousse;
  assert.equal(c.products.length, 3);
  assert.equal(c.products[0].variants.length, 2);
  assert.ok(c.products[0].metafields.soapsister.scent);
});

// Round 3 (client decision 3): no discount promise while Klaviyo is not live; the bar carries facts only.
test('announcement shows delivery facts and no discount', () => {
  const bar = between('<div class="announcement"', '</div>');
  assert.doesNotMatch(text(bar), /%|Rabatt|Code/);
  assert.match(text(bar), /1 bis 3 Werktage/);
  assert.ok(html.indexOf('class="announcement"') < html.indexOf('<header'));
});


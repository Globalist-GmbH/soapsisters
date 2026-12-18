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

test('hero h1 says what the product is, with a shop button first', () => {
  const hero = between('<section class="hero-product"', '</section>');
  const h1 = hero.match(/<h1[\s\S]*?<\/h1>/)[0];
  assert.match(text(h1), /Duschmousse/);
  const buttons = hero.match(/<a [^>]*class="button[^"]*"[^>]*>[\s\S]*?<\/a>/g) || [];
  assert.ok(buttons.length >= 1);
  assert.match(buttons[0], /href="#shop"/);
  assert.match(hero, /<img [^>]*alt="[^"]+"/);
});

test('usp bar lists four known facts', () => {
  const bar = between('<section class="usp"', '</section>');
  const items = bar.match(/<li[\s>]/g) || [];
  assert.equal(items.length, 4);
  assert.doesNotMatch(text(bar), /96 %/);
  assert.match(text(bar), /Mit Aloe Vera und Mandelöl/); // label wording, CI p. 9
});

test('shop shows three product cards with price and add to cart', () => {
  const shop = between('<section class="shop"', '</section>');
  assert.match(html, /<section class="shop"[^>]*id="shop"/);
  const cards = shop.match(/<article class="card[^"]*"/g) || [];
  assert.equal(cards.length, 3);
  assert.equal((shop.match(/<form [^>]*action="\/cart\/add"/g) || []).length, 3);
  assert.equal((shop.match(/<button [^>]*type="submit"[^>]*>[^<]*In den Warenkorb/g) || []).length, 3);
  assert.match(text(shop), /15,90 €/);
  assert.match(text(shop), /Orange und Granatapfel/);
  assert.doesNotMatch(shop, /0,00 €|NaN/);
});

test('size choice is a radio group posting the variant id', () => {
  const shop = between('<section class="shop"', '</section>');
  const card = shop.slice(shop.indexOf('<article'), shop.indexOf('</article>'));
  const radios = card.match(/<input [^>]*type="radio"[^>]*name="id"[^>]*>/g) || [];
  assert.equal(radios.length, 2);
  assert.equal((card.match(/checked/g) || []).length, 1);
});

test('shop falls back to a link when the collection is empty, no radios for one variant', async () => {
  const page = await renderPage('preview/test/fixtures/shop-edge.json');
  const empty = page.slice(page.indexOf('id="shopify-section-empty"'), page.indexOf('id="shopify-section-single"'));
  assert.doesNotMatch(empty, /<article/);
  assert.match(empty, /href="\/collections\/all"/);
  const single = page.slice(page.indexOf('id="shopify-section-single"'));
  assert.equal((single.match(/<article/g) || []).length, 1);
  assert.doesNotMatch(single, /type="radio"/);
  assert.match(single, /<input type="hidden" name="id" value="401"/);
});

test('how-to explains duschmousse in three ordered steps', () => {
  const sec = between('<section class="howto"', '</section>');
  assert.match(html, /<section class="howto"[^>]*id="so-gehts"/);
  assert.match(text(sec.match(/<h2[\s\S]*?<\/h2>/)[0]), /Duschmousse/);
  const steps = [...sec.matchAll(/<h3 class="howto__verb">([^<]+)</g)].map((m) => m[1].trim());
  assert.deepEqual(steps, ['Nehmen', 'Aufschäumen', 'Abspülen']);
  assert.match(sec, /<ol class="howto__steps"/);
  for (const i of sec.match(/<img [^>]*>/g)) assert.match(i, /alt="[^"]+"/);
});


test('ingredients highlight the actives and list INCI per flavour', () => {
  const sec = between('<section class="ingredients"', '</section>');
  assert.match(sec, /<h2[\s>]/);
  assert.equal((sec.match(/<details/g) || []).length, 3);
  assert.match(sec, /Aloe Barbadensis Leaf Juice/);
  assert.match(sec, /CI 42090/);
});

// Round 3: the Ladies Wiesn story is not released by the client (facts.md 5), it stays off the old homepage.
test('brand story carries the claim and Veronika, not the unreleased Wiesn story', () => {
  const sec = between('<section class="brand"', '</section>');
  const h2 = text(sec.match(/<h2[\s\S]*?<\/h2>/)[0]);
  assert.equal(h2, 'For skin, soul and sisterhood.');
  assert.match(text(sec), /Veronika Löwen/);
  assert.doesNotMatch(text(sec), /Ladies Wiesn|200/);
});

test('homepage follows the planned red thread', async () => {
  const { readFileSync } = await import('node:fs');
  const t = JSON.parse(readFileSync(new URL('../../theme/templates/index.json', import.meta.url), 'utf8'));
  assert.deepEqual(t.order.map((id) => t.sections[id].type),
    ['hero-product', 'usp-bar', 'product-shop', 'how-to', 'feelgood', 'ingredients', 'brand-story', 'faq', 'signup']);
});

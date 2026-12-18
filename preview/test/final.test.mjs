import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { renderPage, catalogue } from '../shopify.mjs';

// Final version (03.11.2026): staging theme and our theme merged. Real shop handles, one homepage, contact page.
const theme = new URL('../../theme/', import.meta.url);
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('final: the shop handles are the real ones from the staging shop', () => {
  const { products } = catalogue();
  for (const h of ['duschmousse-lollipop', 'duschmousse-coconut', 'duschmousse-marshmallow', 'netzschwamm-rosa', 'netzschwamm-weiss', 'netzschwamm-blau', 'badeente-rosa', 'badeente-weiss', 'badeente-blau']) assert.ok(products[h], h);
  const tpl = readFileSync(new URL('templates/index.json', theme), 'utf8');
  assert.doesNotMatch(tpl, /": "(lollipop|coconut|marshmallow|schwamm-rosa|ente-rosa)"/);
});

test('final: one homepage, the old sections are gone', () => {
  assert.ok(!existsSync(new URL('templates/index.buehne.json', theme)));
  for (const s of ['hero-product', 'usp-bar', 'product-shop', 'how-to', 'feelgood', 'ingredients', 'brand-story', 'faq', 'about-founder', 'home-reviews']) assert.ok(!existsSync(new URL(`sections/${s}.liquid`, theme)), s);
  const order = JSON.parse(readFileSync(new URL('templates/index.json', theme), 'utf8')).order;
  assert.deepEqual(order, ['hero2', 'shop', 'film', 'set', 'gallery', 'brand', 'faq', 'signup']);
});

test('final: footer names the GmbH, links the contact page and TikTok', async () => {
  const html = await renderPage('theme/templates/index.json');
  const foot = html.slice(html.indexOf('<footer'));
  assert.match(foot, /SOAPSISTER GmbH, Adolf-Kolping-Str\. 9, 80336 München/);
  assert.match(foot, /<a href="\/pages\/kontakt">Kontaktformular<\/a>/);
  assert.match(foot, /<a href="https:\/\/www\.tiktok\.com\/@soapsister\.de" rel="noopener">TikTok<\/a>/);
});

test('final: contact page has a labelled form with email and message', async () => {
  const html = await renderPage('theme/templates/page.contact.json', { page: { title: 'Kontakt', content: '' }, template: { name: 'page', suffix: 'contact' } });
  assert.match(html, /<h1 class="page__title" id="ContactTitle-main">Kontakt<\/h1>/);
  assert.match(html, /<label class="page-form__label" for="ContactEmail">E-Mail<\/label>/);
  assert.match(html, /name="contact\[email\]"[^>]*required/);
  assert.match(html, /<textarea [^>]*name="contact\[body\]"[^>]*required/);
  assert.match(html, /<button class="button" type="submit">Nachricht senden<\/button>/);
});

test('final: with a set product the set box posts that one product at its own price, otherwise the three parts', async () => {
  const plain = await renderPage('theme/templates/index.json');
  const box = plain.slice(plain.indexOf('id="home-set-panel-lollipop"'), plain.indexOf('id="home-set-panel-coconut"'));
  assert.match(box, /name="items\[2\]\[id\]"/, 'no set product in the preview shop: three parts');
  const tpl = JSON.parse(readFileSync(new URL('templates/index.json', theme), 'utf8'));
  const set = tpl.sections.set;
  set.blocks.lollipop.settings.set_product = 'duschmousse-coconut'; // stand-in product that exists in the preview data
  const file = new URL('./fixtures/set-product.tmp.json', import.meta.url);
  writeFileSync(file, JSON.stringify({ sections: { set }, order: ['set'] }));
  try {
    const html = await renderPage('preview/test/fixtures/set-product.tmp.json');
    const p = html.slice(html.indexOf('id="home-set-panel-lollipop"'), html.indexOf('id="home-set-panel-coconut"'));
    assert.match(p, /<span>Set-Preis<\/span> <span class="home-set__total-price">15,90 €<\/span>/);
    assert.match(p, /name="items\[0\]\[id\]" value="201"/);
    assert.doesNotMatch(p, /items\[1\]|home-set__part-price/);
    assert.match(p, /href="\/cart\/201:1" data-home-set-checkout/);
    assert.match(p, /<li><span>Netzschwamm Rosa<\/span><\/li>/);
  } finally { unlinkSync(file); }
});

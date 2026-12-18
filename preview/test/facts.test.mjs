// Pinnt die Produktdaten der Vorschau auf das Datenblatt der Kundin
// (Produkte_Artikeldaten.xlsx, Stand 09.08.2026, siehe docs/superpowers/sprint/facts.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const raw = await readFile(path.join(root, 'preview', 'fixtures', 'products.json'), 'utf8');
const { products } = JSON.parse(raw);
const facts = await readFile(path.join(root, 'docs', 'superpowers', 'sprint', 'facts.md'), 'utf8');

const sheet = {
  'duschmousse-lollipop': { '250 g': ['8164461SOA', '4015953773518'], '75 g': ['8164464SOA', '4015953773549'] },
  'duschmousse-coconut': { '250 g': ['8164462SOA', '4015953773525'], '75 g': ['8164465SOA', '4015953773556'] },
  'duschmousse-marshmallow': { '250 g': ['8164463SOA', '4015953773532'], '75 g': ['8164466SOA', '4015953773563'] },
  'netzschwamm-rosa': { 'Default Title': ['3264468SOA', '4015953773570'] },
  'netzschwamm-weiss': { 'Default Title': ['3264469SOA', '4015953773587'] },
  'netzschwamm-blau': { 'Default Title': ['3264470SOA', '4015953773594'] },
  'badeente-rosa': { 'Default Title': ['3264458SOA', '4015953773488'] },
  'badeente-weiss': { 'Default Title': ['3264459SOA', '4015953773495'] },
  'badeente-blau': { 'Default Title': ['3264460SOA', '4015953773501'] },
};

test('every shop product carries the SKU and EAN from the product sheet', () => {
  for (const [handle, variants] of Object.entries(sheet)) {
    const p = products[handle];
    assert.ok(p, handle);
    assert.deepEqual(p.variants.map((v) => v.title).sort(), Object.keys(variants).sort(), `${handle} sizes`);
    for (const v of p.variants) {
      assert.equal(v.sku, variants[v.title][0], `${handle} ${v.title} sku`);
      assert.equal(v.barcode, variants[v.title][1], `${handle} ${v.title} EAN`);
      assert.match(v.barcode, /^\d{13}$/);
    }
  }
});

test('mousse sizes are grams (sheet says 250g / 75g), so the unit price is per kg', () => {
  for (const h of ['duschmousse-lollipop', 'duschmousse-coconut', 'duschmousse-marshmallow']) {
    for (const v of products[h].variants) assert.match(v.title, /^(250|75) g$/);
  }
});

test('scents and INCI follow the sheet', () => {
  assert.equal(products['duschmousse-lollipop'].scent, 'Orange und Granatapfel');
  assert.equal(products['duschmousse-coconut'].scent, 'Kokos');
  assert.equal(products['duschmousse-marshmallow'].scent, 'Buttermilch');
  assert.match(products['duschmousse-lollipop'].inci, /^Aqua, Glycerin, .*CI 16255$/);
  assert.match(products['duschmousse-marshmallow'].inci, /CI 42090$/);
  assert.match(products['duschmousse-coconut'].inci, /Citrus Aurantium Peel Oil$/);
});

test('facts file and fixture never contain the em dash', () => {
  assert.ok(!raw.includes('—'));
  assert.ok(!facts.includes('—'));
});

test('facts file names its sources and keeps credentials out', () => {
  assert.match(facts, /Produkte_Artikeldaten\.xlsx/);
  assert.match(facts, /CI-Guide/);
  assert.doesNotMatch(facts, /passwort|password|IBAN|BIC/i);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const theme = (p) => new URL(`../../theme/${p}`, import.meta.url);
const css = readFileSync(theme('assets/base.css'), 'utf8');
const layout = readFileSync(theme('layout/theme.liquid'), 'utf8');
const root = css.match(/:root \{[\s\S]*?\n\}/)[0];

test('typography: CI colour tokens exist with the CI values', () => {
  const want = { coconut: '#EAEDE8', 'coconut-dark': '#CAC8C4', pink: '#E08FBC', plum: '#751F65', sky: '#21B5EA', navy: '#1D3F51', 'bill-grey': '#7F8486', 'bill-pink': '#F2619D', 'bill-blue': '#375DA8', ink: '#1D1D1B', white: '#FFFFFF' };
  for (const [name, hex] of Object.entries(want)) assert.match(root, new RegExp(`--${name}: ${hex};`), name);
});

test('typography: base.css uses no colour outside the CI tokens', () => {
  const outside = css.replace(root, '');
  const hexes = (outside.match(/#[0-9a-fA-F]{3,8}\b/g) || []).filter((h) => !/^#fff$/i.test(h));
  assert.deepEqual(hexes, []);
  assert.doesNotMatch(outside, /rgba\(255, 255, 255/);
  assert.doesNotMatch(css, /gradient\(/);
});

test('typography: font tokens and the measured CI tracking', () => {
  // r3: Ostrich Sans 900 has no Ä Ö Ü É €; the derivative 'Soap Display' (own name, OFL Reserved Font Name) leads the stack
  assert.match(root, /--font-display: 'Soap Display', 'Arial Narrow', sans-serif;/);
  assert.match(root, /--font-text: 'Soap Text', 'Trade Gothic Next Condensed', 'Trade Gothic LT Std', 'Barlow Condensed', 'Arial Narrow', sans-serif;/);
  assert.match(root, /--track-display: \.055em;/);
  assert.match(root, /--track-subline: \.1em;/);
  assert.match(root, /--track-micro: \.05em;/);
  assert.match(root, /--track-body: \.02em;/);
});

test('typography: role classes exist, subline and micro are uppercase and tracked', () => {
  for (const c of ['t-headline', 't-subline', 't-body', 't-micro']) assert.match(css, new RegExp(`\\.${c} \\{`), c);
  assert.match(css, /\.t-subline \{[^}]*letter-spacing: var\(--track-subline\);[^}]*text-transform: uppercase/);
  assert.match(css, /\.t-micro \{[^}]*letter-spacing: var\(--track-micro\);[^}]*text-transform: uppercase/);
  assert.match(css, /\.t-headline \{[^}]*letter-spacing: var\(--track-display\)/);
});

test('typography: no negative letter-spacing and every Ostrich headline is tracked', () => {
  assert.doesNotMatch(css, /letter-spacing:\s*-/);
  const rules = css.match(/[^{}\n]+\{[^}]*font-family: var\(--font-display\)[^}]*\}/g);
  for (const r of rules) {
    if (/::after/.test(r)) continue;
    assert.match(r, /letter-spacing: var\(--track-display\)/, r.slice(0, 40));
  }
  assert.match(css, /body \{[^}]*font-family: var\(--font-text\)[^}]*line-height: var\(--lh-body\)/);
});

test('typography: one-line font swap in the layout, files and licences present', () => {
  assert.equal((layout.match(/assign text_font = /g) || []).length, 1);
  assert.match(layout, /font-family: 'Soap Text'; font-weight: 300 500;[^}]*text_font \| append: '-400-normal\.woff2'/);
  assert.match(layout, /font-family: 'Soap Text'; font-weight: 600 900;[^}]*text_font \| append: '-600-normal\.woff2'/);
  for (const f of ['barlow-condensed-latin-400-normal.woff2', 'barlow-condensed-latin-600-normal.woff2', 'barlow-condensed-OFL.txt', 'ostrich-sans-OFL.txt', 'ostrich-sans-latin-900-normal.woff2', 'soap-display-900.woff2']) {
    assert.ok(existsSync(theme(`assets/${f}`)), f);
  }
  assert.doesNotMatch(css + layout, /\u2014/, 'no em dash');
});

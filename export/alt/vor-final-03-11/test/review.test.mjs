import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderPage } from '../shopify.mjs';

const read = (p) => readFileSync(new URL(`../../theme/${p}`, import.meta.url), 'utf8');
const css = read('assets/base.css');
const layout = read('layout/theme.liquid');
const html = await renderPage('theme/templates/index.json');
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// Round 3 (global): the PNG mask is gone, every layout shows the CI SVG wordmark; --wordmark has no user left.
test('wordmark comes from the CI SVG through asset_url, no mask token left', () => {
  assert.doesNotMatch(css, /url\(['"]?\/assets\//);
  assert.doesNotMatch(layout + css, /--wordmark|wordmark\.png/);
  assert.match(css, /\.wordmark__img \{/);
});

test('signup shows success and error feedback', () => {
  const src = read('sections/signup.liquid');
  assert.match(src, /form\.posted_successfully\?/);
  assert.match(src, /form\.errors/);
  assert.match(html, /class="signup"/);
});

test('focus ring stays visible on the plum signup band', () => {
  assert.match(css, /\.signup :focus-visible\s*\{[^}]*outline-color:\s*var\(--pink\)/);
});

test('small text on pink uses ink, signup button sits on the light ground', () => {
  assert.match(css, /\.footer__top, \.footer__meta\s*\{[^}]*color:\s*var\(--bg\)/);
  assert.match(css, /\.site-footer\s*\{[^}]*background:\s*var\(--ink\)/);
  // Round 3: colour reaches the one .button rule through --btn-bg instead of a second background rule.
  assert.match(css, /\.signup__button\s*\{[^}]*--btn-bg:\s*var\(--bg\)/);
});

test('copy invents no legal form and does not imply a bundle', () => {
  const t = text(html);
  assert.doesNotMatch(t, /GmbH/);
  assert.doesNotMatch(t, /kommt mit Schwamm|mit Schwamm und Badeente\./);
});

test('hero cannot push the page sideways while fonts load', () => {
  assert.match(css, /\.hero-product\s*\{[^}]*overflow-x:\s*clip/);
  // r3: the preloaded headline face is Soap Display (Ostrich Sans Black plus umlauts, OFL derivative)
  assert.match(layout, /<link rel="preload"[^>]*soap-display-900\.woff2/);
});

test('section presets ship with default blocks', () => {
  for (const name of ['how-to', 'usp-bar', 'ingredients', 'faq']) {
    const schema = JSON.parse(read(`sections/${name}.liquid`).match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/)[1]);
    assert.ok(schema.presets[0].blocks && schema.presets[0].blocks.length > 0, name);
  }
});

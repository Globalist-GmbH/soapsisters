// Round 3, global rules agent: type roles, the one button, announcement, old homepage, layouts, pages.css.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { renderPage } from '../shopify.mjs';

const theme = (p) => new URL(`../../theme/${p}`, import.meta.url);
const read = (p) => readFileSync(theme(p), 'utf8');
const base = read('assets/base.css');
const pages = read('assets/pages.css');
const layout = read('layout/theme.liquid');
const password = read('layout/password.liquid');
const gift = read('templates/gift_card.liquid');
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

test('global: the non-CI statement role is gone from every stylesheet', () => {
  for (const f of readdirSync(theme('assets')).filter((x) => x.endsWith('.css'))) {
    assert.doesNotMatch(read(`assets/${f}`), /--step-statement/, f);
  }
});

test('global: size tokens exist for the four roles, buttons and small headlines', () => {
  const root = base.match(/:root \{[\s\S]*?\n\}/)[0];
  for (const t of ['step-headline', 'step-headline-s', 'step-subline', 'step-body', 'step-small', 'step-micro', 'step-button']) {
    assert.match(root, new RegExp(`--${t}: `), t);
  }
  assert.match(base, /\.t-headline--s \{ font-size: var\(--step-headline-s\); \}/);
});

test('global: one button rule, micro role in the bold cut, colour only through --btn-*', () => {
  const rules = strip(base).match(/(^|\n)\.button \{[^}]*\}/g) || [];
  assert.equal(rules.length, 1);
  const r = rules[0];
  for (const want of ['font-family: var(--font-text)', 'font-weight: var(--weight-bold)', 'font-size: var(--step-button)', 'letter-spacing: var(--track-micro)', 'text-transform: uppercase', 'min-height: 56px', 'background: var(--btn-bg, var(--plum))', 'color: var(--btn-ink, var(--white))']) {
    assert.ok(r.includes(want), want);
  }
  assert.match(base, /\.button--small \{ min-height: 44px;/);
  assert.match(base, /\.button--pink \{ --btn-bg: var\(--plum\); \}/);
  assert.match(base, /\.button--blue \{ --btn-bg: var\(--navy\); \}/);
  assert.match(base, /\.button--grey \{ --btn-bg: var\(--ink\); \}/);
  assert.match(base, /\.button--outline, \.button--quiet \{/);
  // no second button look in my files
  for (const css of [base, pages]) {
    for (const m of strip(css).matchAll(/([^{}\n]*\.button[^{}\n]*)\{([^}]*)\}/g)) {
      if (/^\s*\.button \{/.test(m[0]) || /^\s*\.button:hover/.test(m[1].trim())) continue;
      assert.doesNotMatch(m[2], /font-size|letter-spacing|text-transform|font-family/, m[1]);
    }
  }
});

test('global: announcement carries facts only, one 44px row per item', async () => {
  const src = read('sections/announcement.liquid');
  assert.doesNotMatch(src, /\d ?%|Rabatt|newsletter/i);
  assert.match(src, /1 bis 3 Werktage mit DHL/);
  assert.match(base, /\.announcement__item \{[^}]*min-height: 44px/);
  assert.match(base, /\.announcement \{[^}]*letter-spacing: var\(--track-micro\);[^}]*text-transform: uppercase/);
  for (const tpl of ['index.json', 'index.buehne.json', 'product.json']) {
    const html = await renderPage(`theme/templates/${tpl}`);
    const bar = html.slice(html.indexOf('<div class="announcement"'), html.indexOf('</div>', html.indexOf('<div class="announcement"')));
    assert.doesNotMatch(text(bar), /\d+ ?%/, tpl);
  }
});

test('global: old homepage renders without discount, Wiesn or 96 % claims', async () => {
  const html = await renderPage('theme/templates/index.json');
  const main = text(html.slice(html.indexOf('<main'), html.indexOf('</main>')));
  assert.match(main, /Mit Aloe Vera und Mandelöl/);
  assert.match(main, /Abgefüllt in Franken|Franken/);
  assert.doesNotMatch(main, /\d+ ?%|Rabatt|Code anfordern|Ladies Wiesn|200 von Hand|Fingerspitze/);
  for (const f of ['signup', 'brand-story', 'usp-bar']) assert.doesNotMatch(read(`sections/${f}.liquid`), /10 %|Ladies Wiesn|96 %/, f);
});

test('global: Organization logo is a 600px PNG export of the CI wordmark, no --wordmark left', () => {
  assert.match(layout, /"logo":"https:\{\{ 'logo-wortmarke\.png' \| asset_url \}\}"/);
  const png = readFileSync(theme('assets/logo-wortmarke.png'));
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.equal(png.readUInt32BE(16), 600);
  for (const s of [layout, password, gift, base, pages]) assert.doesNotMatch(s, /--wordmark|wordmark\.png/);
});

test('global: password and gift card use the same Soap Text font as the shop', () => {
  const swap = layout.match(/assign text_font = '([^']+)'/)[1];
  for (const s of [password, gift]) {
    assert.equal(s.match(/assign text_font = '([^']+)'/)[1], swap);
    assert.match(s, /font-family: 'Soap Text'; font-weight: 300 500;[^}]*text_font \| append: '-400-normal\.woff2'/);
    assert.match(s, /font-family: 'Soap Text'; font-weight: 600 900;[^}]*text_font \| append: '-600-normal\.woff2'/);
    assert.doesNotMatch(s, /font-family: 'Barlow Condensed'/);
    assert.match(s, /class="wordmark__img" src="\{\{ 'logo-wortmarke\.svg' \| asset_url \}\}" alt="\{\{ shop\.name \}\}/);
  }
});

test('global: pages.css sits on the role tokens with CI colours only', () => {
  const css = strip(pages);
  assert.doesNotMatch(css, /letter-spacing:\s*-/);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, 'no raw hex (the select arrow data URI is %23-encoded ink)');
  assert.doesNotMatch(css, /rgba?\(|hsla?\(|gradient|color-mix/);
  for (const m of css.matchAll(/font-weight:\s*([^;]+);/g)) assert.match(m[1], /^var\(--weight-(display|text|bold)\)( !important)?$/, m[1]);
  for (const r of css.match(/[^{}\n]+\{[^}]*font-family: var\(--font-display\)[^}]*\}/g) || []) {
    assert.match(r, /letter-spacing: var\(--track-display\)/, r.slice(0, 40));
    assert.match(r, /line-height: var\(--lh-display\)/, r.slice(0, 40));
  }
  assert.match(css, /\.page__title \{[^}]*font-size: var\(--step-headline\)/);
});

test('global: typography.md documents the roles, the button and the contrast pairs', () => {
  const doc = readFileSync(new URL('../../docs/superpowers/sprint/typography.md', import.meta.url), 'utf8');
  assert.match(doc, /## Rollen im Shop/);
  assert.match(doc, /## Ein Button/);
  assert.match(doc, /## Kontrast: erlaubte Paare/);
  assert.doesNotMatch(doc, /—/);
  assert.ok(existsSync(theme('assets/logo-wortmarke.svg')));
});

test('global r3: headline face is Soap Display (Ostrich Sans 900 plus umlauts), own name per OFL', () => {
  const root = base.match(/:root \{[\s\S]*?\n\}/)[0];
  assert.match(root, /--font-display: 'Soap Display', 'Arial Narrow', sans-serif;/);
  for (const s of [layout, password, gift]) {
    assert.match(s, /@font-face \{ font-family: 'Soap Display'; font-weight: 900;[^}]*'soap-display-900\.woff2'/);
    assert.doesNotMatch(s, /font-family: 'Ostrich Sans'/, 'the Reserved Font Name is not used for the derivative');
  }
  assert.match(layout, /<link rel="preload" href="\{\{ 'soap-display-900\.woff2' \| asset_url \}\}" as="font"/);
  const woff = readFileSync(theme('assets/soap-display-900.woff2'));
  assert.equal(woff.toString('ascii', 0, 4), 'wOF2');
  assert.ok(existsSync(theme('assets/ostrich-sans-OFL.txt')));
});

test('global r3: old homepage Feelgood panels carry tax note and the mousse unit price (PAngV)', async () => {
  const html = await renderPage('theme/templates/index.json');
  const sec = html.slice(html.indexOf('<section class="feelgood"'), html.indexOf('</section>', html.indexOf('<section class="feelgood"')));
  const panels = sec.split('class="feelgood__panel ').slice(1);
  assert.equal(panels.length, 3);
  for (const p of panels) {
    assert.match(p, /feelgood__set-price/);
    assert.match(p, /class="tax-note">inkl\. MwSt\., zzgl\./);
    assert.match(text(p), /darin Duschmousse \w+ 250 g: \(\d+,\d\d € \/ kg\)/);
  }
});

test('global r3: no empty colour box on the old brand section, How-to default photo matches the sky world', () => {
  assert.doesNotMatch(read('sections/brand-story.liquid'), /brand__bubble/);
  assert.doesNotMatch(base, /\.brand__bubble/);
  const howto = read('sections/how-to.liquid');
  assert.doesNotMatch(howto, /swirl-cut/);
  assert.match(howto, /photo-hand-marshmallow-1600\.webp/);
});

test('global r3: inline links get a 44px hit area, small body text tracks in em, units stay lower case', () => {
  const css = strip(base);
  assert.match(css, /:is\(\.tax-note, \.page-tax, \.cart-foot__note\) a, :where\(p, dd\) a:not\(\.button\) \{ display: inline-block; padding: 14px 4px; margin: -14px -4px; \}/);
  for (const sel of ['.t-body--s', '.tax-note', '.unit-price', '.footer__cookie', '.signup__fine']) {
    const r = css.match(new RegExp(`(^|\\n)${sel.replace(/[.]/g, '\\.')} \\{[^}]*\\}`));
    assert.ok(r, sel);
    assert.match(r[0], /letter-spacing: var\(--track-body\)/, sel);
  }
  assert.match(css, /\.unit-price \{[^}]*text-transform: none/);
  assert.match(css, /\.t-unit \{ text-transform: none; \}/);
});

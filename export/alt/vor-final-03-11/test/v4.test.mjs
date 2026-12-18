import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderPage } from '../shopify.mjs';

const html = await renderPage('theme/templates/index.json');
const read = (p) => readFileSync(new URL(`../../theme/${p}`, import.meta.url), 'utf8');
const css = read('assets/base.css');
const js = read('assets/theme.js');
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const section = (cls) => { const i = html.indexOf(`<section class="${cls}`); return i < 0 ? '' : html.slice(i, html.indexOf('</section>', i)); };
const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
const footer = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
const drawer = html.slice(html.indexOf('<aside id="cart-drawer"'), html.indexOf('</aside>'));

test('global links work from every page, not only the homepage', () => {
  for (const a of ['/#shop', '/#so-gehts', '/#zubehoer', '/#ueber-uns']) assert.ok(header.includes(`href="${a}"`), a);
  assert.doesNotMatch(footer, /href="#(shop|zubehoer|fragen)"/);
  // Round 3: the announcement no longer links to a newsletter offer.
  assert.doesNotMatch(html, /class="announcement__item" href="\/#newsletter"/);
});

test('sticky header sits on the Shopify section wrapper', () => {
  assert.match(css, /#shopify-section-header\s*\{[^}]*position:\s*sticky/);
  assert.doesNotMatch(css, /\.site-header\s*\{[^}]*position:\s*sticky/);
  assert.match(css, /\.nav__cart\s*\{[^}]*white-space:\s*nowrap/);
});

test('unproven claims are off the homepage', () => {
  assert.doesNotMatch(text(html), /96 %|natürlichen Ursprungs|Rasur/);
  assert.doesNotMatch(text(html), /Pflegeprodukt/);
});

test('feelgood offers the whole set in one click and labels buttons clearly', () => {
  const s = section('feelgood');
  assert.equal((s.match(/class="feelgood__set-form"/g) || []).length, 3);
  assert.match(s, /name="items\[0\]\[id\]" value="101"/);
  assert.match(text(s), /Set in den Warenkorb/);
  assert.match(text(s), /Hinzufügen/);
  assert.doesNotMatch(text(s), /\bDazu\b/);
  assert.match(text(s), /Feelgood-Set/);
});

test('every product form on the page has a unique id', () => {
  const ids = [...html.matchAll(/<form [^>]*action="\/cart\/add"[^>]*>/g)].map((m) => (m[0].match(/ id="([^"]+)"/) || [])[1]).filter(Boolean);
  assert.ok(ids.length >= 12, `forms with id: ${ids.length}`);
  assert.equal(new Set(ids).size, ids.length);
});

test('drawer upsell items carry their colour and the checkout stays reachable', () => {
  assert.match(drawer, /data-upsell-variant="401"[^>]*data-colour="pink"/);
  assert.match(drawer, /class="drawer__scroll"/);
  assert.match(drawer, /aria-live="polite"/);
  assert.match(css, /\.drawer__foot\s*\{[^}]*position:\s*sticky/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.drawer/);
});

test('cart script handles errors, busy state, colours and focus', () => {
  assert.match(js, /err\.handled|handled/);
  assert.match(js, /button\.disabled = true/);
  assert.match(js, /data-colour|dataset\.colour/);
  assert.match(js, /Intl\.NumberFormat/);
  assert.match(js, /unit_price_measurement/);
  assert.match(js, /items\[/);
  assert.match(js, /Escape/);
  assert.match(js, /focusVisible/);
});

test('faq covers shipping cost and returns and emits FAQPage data', () => {
  const s = section('faq');
  assert.match(text(s), /Was kostet der Versand\?/);
  assert.match(text(s), /14 Tage Widerrufsrecht/);
  assert.match(html, /"@type":"FAQPage"/);
});

test('seo head has description fallback, twitter card and organisation data', () => {
  const layout = read('layout/theme.liquid');
  assert.match(layout, /og:description/);
  assert.match(layout, /twitter:card/);
  assert.match(layout, /"@type":"Organization"/);
});

test('newsletter consent mentions tracking and withdrawal, button says what it does', () => {
  const s = section('signup');
  assert.match(text(s), /werten aus, ob du unsere E-Mails öffnest/);
  assert.match(text(s), /jederzeit widerrufen/);
  // Round 3: no code to request while there is no live offer.
  assert.match(s, />Eintragen</);
  assert.doesNotMatch(text(s), /10 %|Code/);
});

test('footer has the withdrawal link and the calmer claim', () => {
  assert.match(footer, /href="\/pages\/widerruf"[^>]*>Vertrag widerrufen</);
  // Round 2 (CI p. 2 to 5): the claim never carries a full stop after "Together in care"; it sits in the Wortmarke + Claim lock-up.
  assert.match(footer, /class="footer__lockup" role="img" aria-label="Soapsister, Together in care, For skin, soul and sisterhood\."/);
  assert.doesNotMatch(footer, /Together in care\./i);
});

test('hero product images ship a smaller copy for phones', () => {
  const hero = section('hero-product');
  assert.match(hero, /srcset="[^"]*jar-cut-lollipop-600\.webp 600w/);
});

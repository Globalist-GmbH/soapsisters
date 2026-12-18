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

test('every in-page link points at an id that exists', () => {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const anchors = [...html.matchAll(/href="\/?#([^"]+)"/g)].map((m) => m[1]);
  assert.ok(anchors.length > 4);
  for (const a of anchors) assert.ok(ids.has(a), `#${a} missing`);
});

test('header has a mobile menu and links to shop, how-to, accessories and about', () => {
  const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
  assert.match(header, /<details class="menu"/);
  for (const a of ['/#shop', '/#so-gehts', '/#zubehoer', '/#ueber-uns']) assert.ok(header.includes(`href="${a}"`), a);
});

test('hero answers what it is, shows a from-price with unit price and tax note', () => {
  const hero = section('hero-product');
  assert.match(text(hero.match(/<h1[\s\S]*?<\/h1>/)[0]), /Duschmousse/);
  assert.match(text(hero), /ab 6,90 €/);
  assert.match(text(hero), /92,00 € \/ kg/);
  assert.match(hero, /inkl\. MwSt\., zzgl\. <a [^>]*href="[^"]*shipping[^"]*"/);
  assert.equal((hero.match(/<img [^>]*jar-cut-/g) || []).length, 3);
});

test('product cards show unit price, tax note and name the product in the button', () => {
  const shop = section('shop');
  assert.match(text(shop), /15,90 € \(63,60 € \/ kg\)/);
  assert.match(shop, /inkl\. MwSt\., zzgl\. <a /);
  assert.match(shop, /In den Warenkorb<span class="visually-hidden">[^<]*Lollipop/);
  assert.match(shop, /<article class="card card--grey"/);
});

test('feelgood set offers sponge and duck per flavour', () => {
  const set = section('feelgood');
  assert.match(html, /<section class="feelgood"[^>]*id="zubehoer"/);
  assert.equal((set.match(/<div class="feelgood__panel/g) || []).length, 3);
  assert.equal((set.match(/action="\/cart\/add"/g) || []).length, 9);
});

test('brand claim shows the word soul and is marked as English', () => {
  const brand = section('brand');
  const h2 = brand.match(/<h2[^>]*>[\s\S]*?<\/h2>/)[0];
  assert.match(h2, /lang="en"/);
  assert.doesNotMatch(h2, /visually-hidden/);
  assert.equal(text(h2), 'For skin, soul and sisterhood.');
});

test('faq has a real heading and the not-edible note', () => {
  const faq = section('faq');
  assert.match(faq, /<h2 class="faq__title/);
  assert.match(text(faq), /nicht zum Verzehr/i);
  assert.doesNotMatch(text(faq), /Klarna|Apple Pay/);
});

test('newsletter carries consent text, privacy link and double opt-in success text', () => {
  const s = section('signup');
  assert.match(s, /href="[^"]*privacy-policy[^"]*"/);
  assert.match(text(s), /jederzeit widerrufen/);
  const src = read('sections/signup.liquid');
  assert.match(src, /bestätige deine Anmeldung/);
  assert.match(src, /aria-describedby/);
});

test('footer links the legal pages and cookie settings and is not a giant email', () => {
  const foot = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  // AGB only once the shop has terms of service (facts.md gap 6), see cart.test.mjs
  for (const l of ['Impressum', 'Datenschutz', 'Widerruf', 'Versand und Zahlung', 'Cookie-Einstellungen']) assert.match(text(foot), new RegExp(l));
  assert.doesNotMatch(css, /\.site-footer \{[^}]*min-height: 90svh/);
});

test('cart drawer exists as a dialog with checkout and an upsell', () => {
  assert.match(html, /<aside id="cart-drawer"[^>]*role="dialog"[^>]*aria-modal="true"/);
  const drawer = html.slice(html.indexOf('<aside id="cart-drawer"'), html.indexOf('</aside>'));
  assert.match(drawer, /name="checkout"/);
  assert.match(drawer, /class="drawer__upsell/);
});

test('theme.js skips the hero, respects the editor and has no dead v1 hooks', () => {
  assert.match(js, /hero-product/);
  assert.match(js, /designMode/);
  assert.doesNotMatch(js, /\.step\b|flavours__name/);
  assert.match(js, /cart\/add\.js/);
});

test('css fixes focus on dark bars, forced colours and print', () => {
  assert.match(css, /\.announcement :focus-visible\s*\{[^}]*outline-color:\s*#fff/);
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /@media print/);
  assert.doesNotMatch(css, /\.flavours|\.step__|\.features__|\.hero__claim/);
});

test('theme settings and SEO head', () => {
  const schema = JSON.parse(read('config/settings_schema.json'));
  assert.equal(schema[0].name, 'theme_info');
  const layout = read('layout/theme.liquid');
  assert.match(layout, /rel="canonical"/);
  assert.match(layout, /og:title/);
  assert.match(layout, /page_description/);
});

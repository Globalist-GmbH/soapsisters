import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPage } from '../shopify.mjs';

const html = await renderPage('theme/templates/index.json');

test('index renders the layout shell', () => {
  assert.match(html, /<html lang="de"/);
  assert.match(html, /<meta name="viewport"/);
  assert.match(html, /\/assets\/base\.css/);
});

test('index renders exactly one h1', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const between = (open, close) => html.slice(html.indexOf(open), html.indexOf(close, html.indexOf(open)) + close.length);



test('header has wordmark link, four nav links and a cart link', () => {
  const header = between('<header', '</header>');
  assert.match(header, /class="wordmark"/);
  assert.equal((header.match(/<a [^>]*class="nav__link"/g) || []).length, 4);
  assert.match(header, /href="\/cart"/);
});



test('no broken price output anywhere', () => {
  assert.doesNotMatch(html, /NaN|undefined|0,00 €|translation missing/);
});




test('about floats portrait when set', async () => {
  const page = await renderPage('preview/test/fixtures/about-portrait.json');
  const sec = page.slice(page.indexOf('<section class="about"'));
  assert.match(sec, /<img [^>]*class="about__portrait"[^>]*alt="Testbild"/);
});

test('faq answers are all open and only use known facts', () => {
  const sec = between('<section class="faq"', '</section>');
  assert.doesNotMatch(sec, /<details/);
  const qs = sec.match(/class="faq__q"/g) || [];
  assert.ok(qs.length >= 4, `questions: ${qs.length}`);
  assert.doesNotMatch(text(sec), /\d+,\d\d €|kostenlos|gratis/);
  assert.match(sec, /<h2[\s>]/);
});

test('signup has a labelled email field and one submit button', () => {
  const sec = between('<section class="signup"', '</section>');
  const id = sec.match(/<input [^>]*type="email"[^>]*id="([^"]+)"/)[1];
  assert.match(sec, new RegExp(`<label [^>]*for="${id}"`));
  assert.equal((sec.match(/<button [^>]*type="submit"/g) || []).length, 1);
  assert.match(sec, /name="contact\[tags\]" value="newsletter"/);
});

test('footer shows the email as a mailto display line and legal links', () => {
  const foot = between('<footer', '</footer>');
  assert.match(foot, /<a [^>]*class="footer__contact"[^>]*href="mailto:hello@soapsister.de"/);
  for (const l of ['Impressum', 'Datenschutz', 'Widerruf']) assert.match(foot, new RegExp(l));
});

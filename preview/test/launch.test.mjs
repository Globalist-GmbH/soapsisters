import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { renderPage } from '../shopify.mjs';

// Launch page (03.11.2026): until the shop opens, Shopify shows the password page to every visitor, so that page collects
// the leads. One picture, the black logo, one sentence and the form in a square see-through panel, the rendered product scene (client wish). With the Klaviyo site key and list id set, launch.js signs the address up in that Klaviyo list; without JS or
// when Klaviyo fails, the plain Shopify customer form keeps the lead (tag launch).
const theme = new URL('../../theme/', import.meta.url);
const shop = { name: 'Soapsister', password_message: '' };
const page = (settings = {}) => {
  const tpl = JSON.parse(readFileSync(new URL('templates/password.json', theme), 'utf8'));
  Object.assign(tpl.sections.main.settings, settings);
  return tpl;
};
const render = async (settings) => {
  const { writeFileSync, unlinkSync } = await import('node:fs');
  const file = new URL('./fixtures/launch.tmp.json', import.meta.url);
  writeFileSync(file, JSON.stringify(page(settings)));
  try { return await renderPage('preview/test/fixtures/launch.tmp.json', { shop }); } finally { unlinkSync(file); }
};
const main = (h) => h.slice(h.indexOf('<main'), h.indexOf('</main>'));
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('launch: one picture, the black logo, one sentence and the form in a square soap-film panel', async () => {
  const html = await renderPage('theme/templates/password.json', { shop });
  assert.match(html, /<body class="password-layout">/);
  const m = main(html);
  assert.equal((m.match(/<h1/g) || []).length, 1);
  assert.match(m, /<h1 class="launch__title" id="LaunchTitle"><span class="launch__logo" role="img" aria-label="Soapsister"><\/span><span class="visually-hidden">: Duschmousse, bald im Shop<\/span><\/h1>/);
  assert.match(m, /--logo: url\('\/assets\/logo-wortmarke-claim\.svg'\)/);
  assert.match(m, /<img class="launch__img" src="\/assets\/launch-scene-2400\.webp"[^>]*fetchpriority="high"/);
  assert.match(text(m), /Jetzt eintragen und als Erstes vom Launch erfahren!/);
  const css = readFileSync(new URL('assets/launch.css', theme), 'utf8');
  assert.match(css, /\.launch__logo \{[^}]*background: var\(--ink\)/);
  assert.match(m, /<div class="launch__box">/);
  assert.doesNotMatch(css.match(/\.launch__box \{[^}]*\}/)[0], /border-radius/, 'the panel stays square');
  assert.doesNotMatch(css, /launch-rise|launch__bubble/);
  assert.match(html, /launch\.css/);
});

test('launch: the Shopify form keeps every lead with the tag launch, labelled, with consent and privacy link', async () => {
  const m = main(await renderPage('theme/templates/password.json', { shop }));
  const form = m.slice(m.indexOf('<form'), m.indexOf('</form>'));
  assert.match(form, /name="contact\[tags\]" value="launch"/);
  assert.match(form, /<label class="visually-hidden" for="LaunchEmail">E-Mail-Adresse<\/label>/);
  assert.match(form, /<input class="launch__input" type="email" id="LaunchEmail" name="contact\[email\]"[^>]*required/);
  assert.match(m, /<p class="launch__consent" id="LaunchConsent">[^<]*<a href="\/policies\/privacy-policy">Datenschutzerklärung<\/a>/);
  assert.match(form, /<button class="button launch__button" type="submit">Auf die Liste<\/button>/);
  assert.match(m, /<p class="launch__done" role="status" tabindex="-1" data-launch-done hidden>/);
  assert.match(m, /name="password"/, 'owner can still enter the shop');
  assert.match(m, /href="\/policies\/legal-notice">Impressum/);
});

test('launch: Klaviyo ids only reach the form when both are set, and launch.js loads only then', async () => {
  const off = main(await render({}));
  assert.doesNotMatch(off, /data-klaviyo-company/);
  assert.doesNotMatch(off, /launch\.js/);
  assert.doesNotMatch(off, /launch__bubble/, 'no flying bubbles (client decision)');
  const on = main(await render({ klaviyo_company_id: 'AbC123', klaviyo_list_id: 'XyZ9' }));
  assert.match(on, /<div class="launch__fields" data-launch-form data-klaviyo-company="AbC123" data-klaviyo-list="XyZ9" data-launch-source="Launch-Seite">/);
  assert.match(on, /<script src="\/assets\/launch\.js" defer><\/script>/);
  const half = main(await render({ klaviyo_company_id: 'AbC123' }));
  assert.doesNotMatch(half, /data-klaviyo-company/);
});

test('launch: the start date and text come from settings, no unproven claims', async () => {
  const m = text(main(await render({ launch_date: 'Start am 1. Dezember' })));
  assert.match(m, /Start am 1\. Dezember/);
  assert.doesNotMatch(m, /96 %|10 %|Rabatt|Gutschein/);
});

// launch.js against a small DOM stand-in: Klaviyo gets the JSON:API subscription, success shows the message;
// a failed call falls back to the plain Shopify form.
const runScript = (fetchImpl) => {
  const calls = { submitted: false, prevented: false };
  const handlers = {};
  const done = { hidden: true, focus() { calls.focused = true; } };
  const button = { disabled: false };
  const email = { value: 'lea@example.com', checkValidity: () => true };
  const form = {
    dataset: { klaviyoCompany: 'AbC123', klaviyoList: 'XyZ9', launchSource: 'Launch-Seite' }, hidden: false,
    addEventListener: (t, fn) => { handlers[t] = fn; },
    querySelector: (s) => (s.includes('email') ? email : button),
    submit: () => { calls.submitted = true; },
  };
  const document = { querySelectorAll: (s) => (s === '[data-launch-form]' ? [form] : []), querySelector: (s) => (s === '[data-launch-done]' ? done : null) };
  const sandbox = { document, window: { fetch: fetchImpl }, fetch: fetchImpl, JSON, encodeURIComponent, Promise };
  vm.runInNewContext(readFileSync(new URL('assets/launch.js', theme), 'utf8'), sandbox);
  return { submit: () => handlers.submit({ preventDefault: () => { calls.prevented = true; } }), calls, form, done, button };
};

test('launch.js: posts the address to the Klaviyo list and shows the message in place', async () => {
  let req;
  const r = runScript((url, opts) => { req = { url, opts }; return Promise.resolve({ ok: true, status: 202 }); });
  await r.submit();
  await new Promise((res) => setTimeout(res, 0));
  assert.ok(r.calls.prevented);
  assert.equal(req.url, 'https://a.klaviyo.com/client/subscriptions?company_id=AbC123');
  assert.equal(req.opts.method, 'POST');
  assert.equal(req.opts.headers['Content-Type'], 'application/vnd.api+json');
  assert.match(req.opts.headers.revision, /^\d{4}-\d{2}-\d{2}$/);
  const body = JSON.parse(req.opts.body);
  assert.equal(body.data.type, 'subscription');
  assert.equal(body.data.attributes.profile.data.attributes.email, 'lea@example.com');
  assert.equal(body.data.attributes.custom_source, 'Launch-Seite');
  assert.equal(body.data.relationships.list.data.id, 'XyZ9');
  assert.equal(r.form.hidden, true);
  assert.equal(r.done.hidden, false);
  assert.ok(r.calls.focused);
  assert.equal(r.calls.submitted, false);
});

test('launch.js: when Klaviyo fails the Shopify form is sent, so no lead is lost', async () => {
  const r = runScript(() => Promise.resolve({ ok: false, status: 400 }));
  await r.submit();
  await new Promise((res) => setTimeout(res, 0));
  assert.equal(r.calls.submitted, true);
  assert.equal(r.done.hidden, true);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderPage, catalogue } from '../shopify.mjs';

const read = (p) => readFileSync(new URL(`../../theme/${p}`, import.meta.url), 'utf8');
const js = read('assets/theme.js');
const css = read('assets/cart.css');
const text = (s) => s.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const main = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const drawerOf = (html) => html.slice(html.indexOf('<aside id="cart-drawer"'), html.indexOf('</aside>'));
const { products } = catalogue();

const home = await renderPage('theme/templates/index.json');
const drawer = drawerOf(home);
const colourMap = JSON.parse(drawer.match(/<script type="application\/json" data-colour-map>([\s\S]*?)<\/script>/)[1]);

// The drawer rules live in theme.js; pull the pure functions out and run them against the drawer markup.
const fnSource = (name) => {
  const start = js.indexOf(`const ${name} = `);
  const end = js.indexOf('\n  };\n', start);
  return js.slice(start + `const ${name} = `.length, end + 4);
};
const cards = [...drawer.matchAll(/<li class="cart-upsell__card[^"]*" ([^>]*)>/g)].map(([, attrs]) => {
  const get = (k) => (attrs.match(new RegExp(`data-${k}="([^"]*)"`)) || [])[1];
  return { dataset: { upsellVariant: get('upsell-variant'), colour: get('colour'), kind: get('kind'), handle: get('handle'), available: get('available') } };
});
const info = (item) => {
  const v = colourMap[String(item.variant_id)] || {};
  return { c: v.c || '', k: v.k || '', h: v.h || '' };
};
const colourName = { pink: 'Rosa', grey: 'Weiß', blue: 'Blau' };
// eslint-disable-next-line no-new-func
const pickUpsell = new Function('info', 'cards', `return ${fnSource('pickUpsell')}`)(info, cards);
const setGroup = new Function('info', `return ${fnSource('setGroup')}`)(info);
const makeSet = (setText) => new Function('info', 'colourName', 'setText', 'setGroup', `return ${fnSource('setMessage')}`)(info, colourName, setText, setGroup);
const item = (id) => ({ variant_id: id });
const names = (list) => list.map((li) => li.dataset.handle);

test('cart drawer: colour map covers every mousse and accessory variant with colour and kind', () => {
  for (const id of [101, 102, 201, 202, 301, 302]) assert.equal(colourMap[id].k, 'mousse', `variant ${id}`);
  // Round 2: every entry also names its photo-thumb image (photos-manifest.md, Warenkorb).
  assert.deepEqual(colourMap[101], { c: 'pink', k: 'mousse', h: 'duschmousse-lollipop', t: '/assets/photo-thumb-lollipop-400.webp' });
  assert.deepEqual(colourMap[202], { c: 'grey', k: 'mousse', h: 'duschmousse-coconut', t: '/assets/photo-thumb-coconut-400.webp' });
  assert.deepEqual(colourMap[401], { c: 'pink', k: 'sponge', h: 'netzschwamm-rosa', t: '/assets/photo-thumb-schwamm-rosa-400.webp' });
  assert.deepEqual(colourMap[503], { c: 'blue', k: 'duck', h: 'badeente-blau', t: '/assets/photo-thumb-ente-blau-400.webp' });
  assert.match(js, /data-colour-map/);
});

test('cart drawer upsell: a Lollipop in the cart offers only the pink sponge and pink duck', () => {
  assert.deepEqual(names(pickUpsell([item(101)])), ['netzschwamm-rosa', 'badeente-rosa']);
  assert.deepEqual(names(pickUpsell([item(102)])), ['netzschwamm-rosa', 'badeente-rosa'], '75 g too');
  for (const li of pickUpsell([item(101)])) assert.equal(li.dataset.colour, 'pink');
});

test('cart drawer upsell: never repeats what is in the cart, accessories ask for their mousse, max two', () => {
  assert.deepEqual(names(pickUpsell([item(101), item(401)])), ['badeente-rosa']);
  assert.deepEqual(names(pickUpsell([item(101), item(401), item(501)])), []);
  assert.deepEqual(names(pickUpsell([item(503)])), ['duschmousse-marshmallow']);
  assert.deepEqual(names(pickUpsell([item(503), item(301)])), ['netzschwamm-blau']);
  assert.ok(pickUpsell([item(101), item(201), item(301)]).length <= 2);
});

test('cart drawer: Feelgood-Set note is descriptive, set benefit only from the setting', () => {
  const set = makeSet('');
  assert.equal(set([item(101)]).text, 'Mit Netzschwamm und Badeente in Rosa wird daraus dein Feelgood-Set.');
  assert.equal(set([item(101), item(401)]).text, 'Für dein Feelgood-Set in Rosa fehlt noch die Badeente.');
  assert.equal(set([item(301), item(503)]).text, 'Für dein Feelgood-Set in Blau fehlt noch der Netzschwamm.');
  assert.deepEqual(set([item(101), item(401), item(501)]), { done: true, text: 'Das ist dein Feelgood-Set in Rosa.' });
  assert.equal(set([item(401)]), null, 'no note without a mousse');
  assert.equal(makeSet('Im Set 10 % günstiger.')([item(101), item(401), item(501)]).text, 'Das ist dein Feelgood-Set in Rosa. Im Set 10 % günstiger.');
  assert.match(drawer, /data-set-text=""/);
});

test('r3 fix drawer: the Feelgood-Set note follows the item just added, not the first line', () => {
  const set = makeSet('');
  // Lollipop is the first line, Coconut was just added: the note talks about Weiß.
  assert.equal(set([item(101), item(201)], ['201']).text, 'Mit Netzschwamm und Badeente in Weiß wird daraus dein Feelgood-Set.');
  assert.equal(set([item(101), item(301)], ['301']).text, 'Mit Netzschwamm und Badeente in Blau wird daraus dein Feelgood-Set.');
  // An accessory just added steers to its colour when that colour has a mousse.
  assert.equal(set([item(101), item(201), item(401)], ['401']).text, 'Für dein Feelgood-Set in Rosa fehlt noch die Badeente.');
  // An accessory without its mousse does not steer; the most complete colour stays.
  assert.equal(set([item(101), item(401), item(503)], ['503']).text, 'Für dein Feelgood-Set in Rosa fehlt noch die Badeente.');
  // Nothing just added (drawer opened from the header): the most complete colour.
  assert.equal(set([item(201), item(101), item(401)]).text, 'Für dein Feelgood-Set in Rosa fehlt noch die Badeente.');
  assert.match(js, /setMessage\(cart\.items, lastAdded\)/);
  assert.match(js, /setGroup\(cart\.items, lastAdded\)/);
});

test('cart drawer: empty state leads back to the three scents, totals and legal links stay reachable', () => {
  const t = text(drawer);
  assert.match(t, /Noch nichts drin\. Such dir eine Sorte aus\./);
  for (const h of ['duschmousse-lollipop', 'duschmousse-coconut', 'duschmousse-marshmallow']) assert.match(drawer, new RegExp(`class="cart-empty__tile cart-tint--\\w+" href="/products/${h}"`));
  assert.match(drawer, /href="\/collections\/duschmousse">Alle Düfte ansehen/);
  assert.match(drawer, /data-cart-foot hidden/);
  assert.match(t, /Zwischensumme/);
  // Round 2 (QA finding 7): one line for tax and shipping, the separate "Versand wird im Checkout berechnet" is gone.
  const foot = drawer.slice(drawer.indexOf('data-cart-foot'));
  assert.equal((text(foot).match(/Versand/g) || []).length, 1, text(foot));
  assert.match(drawer, /class="tax-note">inkl\. MwSt\., zzgl\. <a href="\/policies\/shipping-policy">Versand<\/a>/);
  // Round 3: no discount hint while no codes exist (Klaviyo not live); only a setting with an empty default.
  assert.doesNotMatch(t, /Rabatt/);
  assert.match(read('sections/cart-drawer.liquid'), /"id": "checkout_hint"(?![^}]*"default")/);
  // Round 5: the Widerruf link lives on /cart and in the footer, not in the drawer.
  assert.doesNotMatch(drawer, /Widerrufsbelehrung/);
  assert.match(drawer, /<button class="button drawer__checkout-button" type="submit" name="checkout"[^>]*>Zur Kasse<\/button>/);
  // Round 2: "Geschenkkarte" is a payment method from facts.md (Versand_Zahlung), gift wording stays out.
  assert.doesNotMatch(t, /sicher zur Kasse|Rabattcode eingeben|Geschenk(?!karte)|Bestseller|[\u2013\u2014]/);
  assert.doesNotMatch(drawer, /name="discount"/);
});

test('cart drawer: no free-shipping bar without a threshold, a labelled progressbar with one', async () => {
  assert.doesNotMatch(drawer, /role="progressbar"/);
  assert.match(drawer, /data-threshold="0"/);
  const set = drawerOf(await renderPage('theme/templates/index.json', { settings: { free_shipping_threshold: 39 } }));
  assert.match(set, /data-threshold="3900"/);
  assert.match(set, /role="progressbar" aria-label="Fortschritt bis zum kostenlosen Versand" aria-valuemin="0" aria-valuemax="3900"/);
  assert.match(set, /data-cart-shipping-text aria-live="polite"/);
  assert.match(js, /Noch \$\{money\(rest\)\} bis zum kostenlosen Versand/);
  assert.match(js, /Der Versand ist kostenlos/);
});

test('cart drawer: upsell cards add with a form, show price with unit price, hide until chosen', () => {
  const lolli = drawer.slice(drawer.indexOf('data-handle="duschmousse-lollipop"') - 120);
  assert.match(lolli, /250 g, 15,90 € <span class="unit-price">\(63,60 € \/ kg\)<\/span>/);
  const forms = [...drawer.matchAll(/<form [^>]*action="\/cart\/add"[^>]*>/g)].map((m) => m[0]);
  assert.equal(forms.length, 9);
  for (const f of forms) assert.match(f, / id="Upsell-\d+"/);
  assert.equal((drawer.match(/class="cart-upsell__card cart-tint--\w+"[^>]*hidden>/g) || []).length, 9);
});

const line = (handle, qty, vi = 0, idx = 1) => {
  const p = products[handle];
  const v = p.variants[vi];
  return {
    key: `${v.id}:t`, id: v.id, url: `${p.url}?variant=${v.id}`, title: p.title, product_title: p.title,
    variant_title: v.title === 'Default Title' ? null : v.title, image: p.featured_image, quantity: qty,
    final_price: v.price, original_price: v.price, final_line_price: v.price * qty, original_line_price: v.price * qty,
    unit_price: v.unit_price, unit_price_measurement: v.unit_price_measurement,
    url_to_remove: `/cart/change?line=${idx}&quantity=0`, product: p, variant: v, product_has_only_default_variant: p.has_only_default_variant,
  };
};
const cartOf = (...items) => {
  const total = items.reduce((n, i) => n + i.final_line_price, 0);
  return { item_count: items.reduce((n, i) => n + i.quantity, 0), items, total_price: total, items_subtotal_price: total, original_total_price: total };
};
const cartPage = async (cart, extra = {}) => main(await renderPage('theme/templates/cart.json', { cart, template: { name: 'cart' }, ...extra }));

test('/cart: same upsell rules as the drawer', async () => {
  let m = await cartPage(cartOf(line('duschmousse-lollipop', 1)));
  assert.match(m, /id="CartUpsell-netzschwamm-rosa"/);
  assert.match(m, /id="CartUpsell-badeente-rosa"/);
  assert.doesNotMatch(m, /id="CartUpsell-netzschwamm-weiss"|id="CartUpsell-badeente-blau"/);
  // Round 5: the set sentence is the title of the one suggestion.
  assert.match(text(m), /Mit Netzschwamm und Badeente in Rosa wird daraus dein Feelgood-Set\./);
  m = await cartPage(cartOf(line('badeente-blau', 1)));
  assert.match(m, /id="CartUpsell-duschmousse-marshmallow"/);
  assert.equal((m.match(/id="CartUpsell-/g) || []).length, 1);
  m = await cartPage(cartOf(line('duschmousse-lollipop', 1), line('netzschwamm-rosa', 1, 0, 2), line('badeente-rosa', 1, 0, 3)));
  assert.doesNotMatch(m, /CartUpsell-/);
  assert.match(text(m), /Das ist dein Feelgood-Set in Rosa\./);
});

test('/cart: set note, set benefit only from the setting', async () => {
  let m = await cartPage(cartOf(line('duschmousse-lollipop', 1), line('netzschwamm-rosa', 1, 0, 2)));
  assert.match(text(m), /Für dein Feelgood-Set in Rosa fehlt noch die Badeente\./);
  m = await cartPage(cartOf(line('duschmousse-lollipop', 1), line('netzschwamm-rosa', 1, 0, 2), line('badeente-rosa', 1, 0, 3)), { settings: { set_discount_text: 'Im Set sparst du 2 €.' } });
  assert.match(text(m), /Das ist dein Feelgood-Set in Rosa\. Im Set sparst du 2 €\./);
});

test('/cart: two columns with summary, stepper, labelled quantity, 44px remove, mobile checkout bar', async () => {
  const m = await cartPage(cartOf(line('duschmousse-lollipop', 2), line('netzschwamm-rosa', 1, 0, 2)));
  assert.match(m, /class="cart-page__grid"/);
  assert.match(m, /class="cart-page__summary"/);
  assert.equal((m.match(/data-step="-1"/g) || []).length, 2);
  assert.equal((m.match(/data-step="1"/g) || []).length, 2);
  assert.match(m, /aria-label="Eins mehr: Duschmousse Lollipop"/);
  assert.match(m, /<label class="visually-hidden" for="Quantity-main-1">Menge für Duschmousse Lollipop<\/label>/);
  assert.match(text(m), /15,90 € je Stück \(63,60 € \/ kg\)/);
  assert.match(m, /data-remove="401:t"/);
  assert.equal((m.match(/name="checkout" form="CartForm"/g) || []).length, 2);
  // Round 2: the summary names shipping once, in the tax note that links the shipping policy.
  const summary = m.slice(m.indexOf('class="cart-page__summary"'));
  assert.equal((text(summary).match(/zzgl\. Versand/g) || []).length, 1);
  assert.doesNotMatch(text(summary), /wird im Checkout berechnet/);
  // Round 3: the discount hint is gone until codes exist; the setting has no default.
  assert.doesNotMatch(text(m), /Rabatt/);
  assert.match(read('sections/main-cart.liquid'), /"id": "checkout_hint"(?![^}]*"default")/);
  assert.match(m, /\/cart\/change\.js/);
  assert.match(css, /\.qty__btn \{[^}]*width: 44px; height: 44px/);
  assert.match(css, /\.cart-line__remove \{[^}]*min-height: 44px/);
  assert.match(css, /\.cart-upsell__name \{[^}]*min-height: 44px/);
  assert.match(css, /\.cart-page__summary \{[^}]*position: sticky/);
  assert.match(css, /\.cart-page__bar \{ position: sticky; bottom: 0/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.doesNotMatch(text(m), /[\u2013\u2014]/);
});

test('/cart: free-shipping progress only with a threshold', async () => {
  const cart = cartOf(line('duschmousse-lollipop', 1));
  assert.doesNotMatch(await cartPage(cart), /role="progressbar"/);
  let m = await cartPage(cart, { settings: { free_shipping_threshold: 39 } });
  assert.match(text(m), /Noch 23,10 € bis zum kostenlosen Versand/);
  assert.match(m, /role="progressbar"[^>]*aria-valuemax="3900" aria-valuenow="1590"/);
  m = await cartPage(cartOf(line('duschmousse-lollipop', 3)), { settings: { free_shipping_threshold: 39 } });
  assert.match(text(m), /Der Versand ist kostenlos/);
  assert.match(m, /aria-valuenow="3900"/);
});

test('/cart empty: three scent cards and a way back to all scents', async () => {
  const m = await cartPage(cartOf());
  assert.match(m, /href="\/collections\/duschmousse">Alle Düfte ansehen/);
  // Round 3: the same card as the stage (home-shop): packshot on the podium, sizes side by side.
  assert.equal((m.match(/<article class="home-card home-tone--\w+">/g) || []).length, 3);
  for (const h of ['duschmousse-lollipop', 'duschmousse-coconut', 'duschmousse-marshmallow']) assert.match(m, new RegExp(`src="/assets/photo-packshot-${h.replace(/^(duschmousse|netzschwamm|badeente)-/, (m, k) => (k === 'duschmousse' ? '' : k === 'netzschwamm' ? 'schwamm-' : 'ente-'))}-800\\.webp"`));
  assert.doesNotMatch(m, /jar-cut-/);
  assert.match(m, /class="home-seg"/);
  assert.equal((m.match(/class="tax-note"/g) || []).length, 3);
});

test('r3 fix /cart: focus comes back to the changed line after the reload', async () => {
  const src = read('sections/main-cart.liquid');
  assert.match(src, /sessionStorage\.setItem\(FOCUS_KEY/);
  assert.match(src, /sessionStorage\.getItem\(FOCUS_KEY/);
  assert.match(src, /remember\(key, el\);/);
  // The restore script also renders on the empty cart, so removing the last line lands on the heading.
  const empty = await cartPage(cartOf());
  const full = await cartPage(cartOf(line('duschmousse-lollipop', 1)));
  for (const page of [empty, full]) assert.match(page, /soapsister:cart-focus/);
});

test('r3 fix tax note: body-small sentence case in drawer, summary and mobile bar', () => {
  assert.doesNotMatch(css, /\.(tax-note|page-tax) \{[^}]*text-transform: uppercase/);
  assert.doesNotMatch(css, /\.cart-foot__fine \.tax-note \{[^}]*step-micro/);
  // Round 4: one rule for summary and bar (see the r4 tax note test).
  assert.match(css, /\.cart-page \.page-tax \{[^}]*font-size: var\(--step-small\);[^}]*text-transform: none;/);
});

test('r3 fix drawer line title (round 5: body bold, so no cap needed; the drawer caps the price instead)', () => {
  assert.doesNotMatch(css, /\.cart-drawer \.cart-line__name \{/);
  assert.match(css, /\.cart-drawer \.cart-line__price, \.cart-drawer \.cart-sum__row--total dd \{ font-size: min\(var\(--step-subline\), 22px\); \}/);
  assert.match(css, /\.cart-line \{[^}]*grid-template-columns: 72px minmax\(0, 1fr\) auto;/);
});

test('cart script: focus returns to the trigger, drawer opens after add, /cart reloads in place', () => {
  assert.match(js, /const trigger = form\.contains\(document\.activeElement\)/);
  assert.match(js, /open\(trigger\)/);
  assert.match(js, /if \(cartPage\) \{[\s\S]{0,400}window\.location\.reload\(\);\s*return null;/);
  assert.match(js, /background\(\)\.forEach\(\(el\) => el\.setAttribute\('inert', ''\)\)/);
});

// ---- round 2: strictly to the CI ----

test('r2 cart css: only CI colour tokens, no hex, rgba, color-mix or gradients', () => {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(body, /#[0-9a-f]{3,8}\b/i);
  assert.doesNotMatch(body, /rgba?\(|hsla?\(|color-mix|gradient/);
  const used = new Set([...body.matchAll(/var\(--([a-z-]+)/g)].map((m) => m[1]));
  const allowed = /^(coconut|coconut-dark|pink|plum|sky|navy|bill-grey|ink|white|line|f-light|f-dark|font-display|font-text|weight-(display|text|bold)|track-(display|subline|micro|body)|lh-(display|subline|body|micro)|step-(headline|headline-s|subline|body|small|micro)|gutter|header-h|footer-top|lockup|lockup-w|x|btn-line)$/;
  for (const v of used) assert.match(v, allowed, `--${v}`);
  assert.doesNotMatch(body, /letter-spacing:\s*-/);
});

test('r2 cart headlines: Ostrich per tokens in plum, flavour names in their dark colour', () => {
  // Round 5: only the /cart page title stays Ostrich; drawer title and summary title are micro lines (r5 tests).
  assert.match(css, /\.cart-page \.cart-page__title \{[^}]*letter-spacing: var\(--track-display\);[^}]*color: var\(--plum\)/);
  assert.match(css, /\.cart-tint--pink \{ --f-light: var\(--pink\); --f-dark: var\(--plum\); \}/);
  assert.match(css, /\.cart-tint--blue \{ --f-light: var\(--sky\); --f-dark: var\(--navy\); \}/);
  assert.match(css, /\.cart-line__name \{[^}]*color: var\(--f-dark/);
});

test('r2 drawer: photo-thumb images for upsell cards and empty tiles, line items via the colour map', () => {
  for (const h of ['netzschwamm-rosa', 'badeente-weiss', 'duschmousse-marshmallow']) {
    const card = drawer.slice(drawer.indexOf(`data-handle="${h}"`), drawer.indexOf('</li>', drawer.indexOf(`data-handle="${h}"`)));
    assert.match(card, new RegExp(`src="/assets/photo-thumb-${h.replace(/^(duschmousse|netzschwamm|badeente)-/, (m, k) => (k === 'duschmousse' ? '' : k === 'netzschwamm' ? 'schwamm-' : 'ente-'))}-400\\.webp" alt="" width="400" height="400"`), h);
  }
  for (const h of ['duschmousse-lollipop', 'duschmousse-coconut', 'duschmousse-marshmallow']) assert.match(drawer, new RegExp(`<img src="/assets/photo-thumb-${h.replace(/^(duschmousse|netzschwamm|badeente)-/, (m, k) => (k === 'duschmousse' ? '' : k === 'netzschwamm' ? 'schwamm-' : 'ente-'))}-400\\.webp" alt=""`));
  assert.match(js, /it\.t \|\| thumb\(item\.image\)/);
  assert.match(js, /<li class="cart-line cart-tint--/);
});

test('r2 /cart: thumbnails, flavour tint per line and the set parts Mousse + Netzschwamm + Badeente', async () => {
  const m = await cartPage(cartOf(line('duschmousse-marshmallow', 1), line('badeente-blau', 1, 0, 2)));
  assert.match(m, /<li class="cart-line cart-tint--blue" data-line="301:t">/);
  assert.match(m, /src="\/assets\/photo-thumb-marshmallow-400\.webp" srcset="[^"]*photo-thumb-marshmallow-800\.webp 800w"/);
  assert.match(m, /src="\/assets\/photo-thumb-ente-blau-400\.webp"/);
  assert.match(m, /id="CartUpsell-netzschwamm-blau"[\s\S]*?|photo-thumb-schwamm-blau-400\.webp/);
  // Round 5: the set chips are gone; the one suggestion carries the set sentence and only the missing part.
  assert.doesNotMatch(m, /cart-set/);
  assert.match(m, /<div class="cart-upsell cart-upsell--page cart-tint--blue"[^>]*>\s*<p class="cart-upsell__title"[^>]*>Für dein Feelgood-Set in Blau fehlt noch der Netzschwamm\.<\/p>/);
  assert.equal((m.match(/id="CartUpsell-/g) || []).length, 1);
  const done = await cartPage(cartOf(line('duschmousse-lollipop', 1), line('netzschwamm-rosa', 1, 0, 2), line('badeente-rosa', 1, 0, 3)));
  assert.match(done, /cart-upsell--done cart-tint--pink/);
});

test('r2 drawer set note: built from the same groups, escaped, with a hidden state per part', () => {
  // Round 3: setGroup also takes the variant ids just added, so the note follows the newest mousse.
  assert.match(js, /const setGroup = \(items, recent = \[\]\) =>/);
  // Round 5: the note is the title of the one suggestion, set as text (no markup); the part chips are gone.
  assert.match(js, /upsellTitle\.textContent = setFits \? msg\.text/);
  assert.doesNotMatch(js, /cart-set__part/);
});

test('r2 payment methods from facts.md only as a fallback text, Shopify icons win (round 5: on /cart, not in the drawer)', async () => {
  assert.doesNotMatch(text(drawer), /Zahlarten/);
  const m = await cartPage(cartOf(line('duschmousse-lollipop', 1)));
  assert.match(text(m), /Zahlarten: PayPal, Apple Pay, Kreditkarte, Klarna Rechnung, Geschenkkarte/);
  const withIcons = await cartPage(cartOf(line('duschmousse-lollipop', 1)), { shop: { name: 'Soapsister', enabled_payment_types: ['paypal', 'apple_pay'] } });
  assert.match(withIcons, /data-payment="paypal"/);
  assert.doesNotMatch(text(withIcons), /Klarna Rechnung/);
});

test('r2 header and footer: CI logo files, lock-up without a full stop, 44px link targets', () => {
  const header = home.slice(home.indexOf('<header'), home.indexOf('</header>'));
  assert.match(header, /<img class="wordmark__img" src="\/assets\/logo-wortmarke\.svg" alt="" width="469" height="104">/);
  const footer = home.slice(home.indexOf('<footer'), home.indexOf('</footer>'));
  assert.match(footer, /style="--lockup: url\('\/assets\/logo-wortmarke-claim\.svg'\)"/);
  assert.doesNotMatch(footer, /footer__claim|Together in care\./i);
  const svg = read('assets/logo-wortmarke-claim.svg');
  assert.match(svg, /viewBox="144\.091 502\.812 455\.527 126\.929"/);
  assert.match(css, /--x: calc\(var\(--lockup-w\) \* \.181\)/);
  assert.match(css, /\.footer__brand \{[^}]*padding: max\(0px, calc\(var\(--x\) - var\(--footer-top\)\)\) var\(--x\) var\(--x\) max\(0px, calc\(var\(--x\) - var\(--gutter\)\)\)/);
  assert.match(css, /\.site-footer \.footer__col a, \.site-footer \.footer__cookie \{[^}]*min-height: 44px/);
  assert.match(css, /\.site-footer \.footer__up \{[^}]*min-height: 44px/);
  assert.match(css, /\.site-header \.nav__link, \.site-header \.nav__cart, \.site-header \.menu__toggle \{[^}]*min-height: 44px/);
});

// ---- round 2 fix pass ----

test('r2 fix /cart mobile bar: sum with the tax note below it', async () => {
  const m = await cartPage(cartOf(line('duschmousse-lollipop', 1)));
  const bar = m.slice(m.indexOf('class="cart-page__bar"'), m.indexOf('</div>', m.indexOf('class="cart-page__bar-total"')) + 6);
  assert.match(bar, /<div class="cart-page__bar-total"><span>Zwischensumme<\/span> <strong>[^<]+<\/strong><p class="page-tax">/);
  assert.match(text(bar), /inkl\. MwSt\., zzgl\. Versand/);
  assert.match(css, /\.cart-page__bar-total \.page-tax \{/);
});

test('r2 fix theme.js dispatches cart:updated after add and change', () => {
  const add = js.slice(js.indexOf("fetch('/cart/add.js'"), js.indexOf("drawer.addEventListener('click'"));
  assert.match(add, /document\.dispatchEvent\(new CustomEvent\('cart:updated'/);
  const change = js.slice(js.indexOf("fetch('/cart/change.js'"));
  assert.match(change.slice(0, 600), /document\.dispatchEvent\(new CustomEvent\('cart:updated'/);
  assert.match(read('sections/main-cart.liquid'), /dispatchEvent\(new CustomEvent\('cart:updated'\)\); window\.location\.reload\(\)/);
});

test('r2 fix empty cart message: one subline role in drawer and on /cart', async () => {
  assert.match(css, /\.cart-empty__text \{[^}]*font-family: var\(--font-text\);[^}]*font-size: var\(--step-subline\);[^}]*letter-spacing: var\(--track-subline\);[^}]*text-transform: uppercase;/);
  assert.match(drawer, /<p class="cart-empty__text">/);
  const empty = await cartPage(cartOf());
  assert.match(empty, /<p class="cart-empty__text">/);
  assert.doesNotMatch(empty, /class="page__lead"/);
});

test('r2 fix footer: AGB link only when the shop has terms of service', async () => {
  const foot = (h) => h.slice(h.indexOf('<footer'), h.indexOf('</footer>'));
  assert.doesNotMatch(foot(home), /terms-of-service|>AGB</);
  for (const l of ['Impressum', 'Datenschutz', 'Widerrufsbelehrung', 'Versand und Zahlung']) assert.match(text(foot(home)), new RegExp(l));
  const withTerms = await renderPage('theme/templates/index.json', { shop: { name: 'Soapsister', terms_of_service: { title: 'AGB', url: '/policies/terms-of-service' } } });
  assert.match(foot(withTerms), /href="\/policies\/terms-of-service"[^>]*>AGB</);
});

test('r2 fix tap targets: wordmark, menu toggle, footer links and empty-cart card titles reach 44px', () => {
  assert.match(css, /\.site-header \.wordmark \{[^}]*min-height: 44px/);
  assert.match(css, /\.site-header \.menu__toggle \{[^}]*min-width: 44px/);
  assert.match(css, /\.site-footer \.footer__col a, \.site-footer \.footer__cookie \{[^}]*min-width: 44px/);
  // Round 3: the empty /cart uses the stage card, whose title link is 44px in home.css.
  assert.match(read('assets/home.css'), /\.home-card__title a \{[^}]*min-height: 44px/);
});

test('r2 fix upsell cards in drawer and on /cart carry the tax note under the price', async () => {
  const card = drawer.slice(drawer.indexOf('data-handle="netzschwamm-rosa"'), drawer.indexOf('</li>', drawer.indexOf('data-handle="netzschwamm-rosa"')));
  assert.match(card, /class="cart-upsell__price">[\s\S]*?<\/p><p class="tax-note">/);
  const m = await cartPage(cartOf(line('duschmousse-lollipop', 1)));
  const up = m.slice(m.indexOf('cart-upsell__list'), m.indexOf('</ul>', m.indexOf('cart-upsell__list')));
  assert.equal((up.match(/class="cart-upsell__price"/g) || []).length, (up.match(/class="tax-note"/g) || []).length);
  assert.ok((up.match(/class="tax-note"/g) || []).length > 0);
});

// ---- round 3: one button, CI type roles, protection zone, tap targets ----

test('r3 buttons: no button overrides in cart.css, upsell "Hinzufügen" is the outline modifier with the flavour line', async () => {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const rule of body.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    if (!/\.button\b/.test(rule[1])) continue;
    assert.doesNotMatch(rule[2], /font-size|letter-spacing|text-transform|font-family|background|color:/, rule[1].trim());
  }
  assert.doesNotMatch(body, /\.button\.cart-add/);
  assert.match(css, /\.cart-upsell__card \{ --btn-line: var\(--f-dark, var\(--plum\)\); \}/);
  assert.match(drawer, /class="button button--small button--outline cart-add"/);
  const m = await cartPage(cartOf(line('duschmousse-lollipop', 1)));
  assert.match(m, /class="button button--small button--outline cart-add"/);
});

test('r3 type: titles and names on --step-headline-s, prices and totals in the subline role, no px font sizes for text', () => {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(body, /--step-statement/);
  // Round 5: only the /cart page title stays on --step-headline-s; names and the suggestion title are body bold (r5 tests).
  for (const sel of ['.cart-page .cart-page__title']) {
    const r = body.match(new RegExp("(?:^|\\n) *" + sel.replace(/[.*+?^$()|[\]\\]/g, '\\$&') + ' \\{([^}]*)\\}'));
    assert.ok(r, sel);
    assert.match(r[1], /font-size: var\(--step-headline-s\)/, sel);
  }
  for (const sel of ['.cart-line__price', '.cart-sum__row--total dd', '.cart-page__bar-total strong']) {
    const r = body.match(new RegExp("(?:^|\\n) *" + sel.replace(/[.*+?^$()|[\]\\]/g, '\\$&') + ' \\{([^}]*)\\}'));
    assert.ok(r, sel);
    assert.match(r[1], /font-size: var\(--step-subline\);[^}]*letter-spacing: var\(--track-subline\)/, sel);
  }
  // only the stepper glyphs and the decorative plus signs keep a fixed size
  const px = [...body.matchAll(/([^{}]+)\{[^}]*font-size: \d+px/g)].map((m) => m[1].trim());
  assert.deepEqual(px, ['.qty__btn']);
  assert.doesNotMatch(body, /\.wordmark__img/);
});

test('r3 footer lock-up: lock-up plus X on both sides fills a phone width', () => {
  assert.match(css, /\.site-footer \{ --footer-top: clamp\(48px, 6vw, 80px\); padding-top: var\(--footer-top\); \}/);
  assert.match(css, /\.footer__brand \{ --lockup-w: min\(calc\(100vw \/ 1\.362\), 400px\); padding-right: max\(0px, calc\(var\(--x\) - var\(--gutter\)\)\); \}/);
});

test('r3 tap targets: line names and inline Versand and Widerruf links get a 44px hit area without moving the layout', () => {
  assert.match(css, /a\.cart-line__name \{ display: block; padding-block: 10px; margin-block: -10px; \}/);
  assert.match(css, /\.cart-line__name a \{ display: inline-block; padding-block: 10px; margin-block: -10px; \}/);
  // Round 4: the inline-link hit area is global in base.css (r4 inline links test).
  assert.match(read('assets/base.css'), /:is\(\.tax-note, \.page-tax, \.cart-foot__note\) a, [^{]*\{ display: inline-block; padding: 14px 4px; margin: -14px -4px; \}/);
  assert.match(css, /\.cart-empty \.text-link, \.cart-page__more \.text-link \{[^}]*min-height: 44px/);
});

test('r3 live region sits outside the inert off-canvas drawer and theme.js finds it there', () => {
  assert.doesNotMatch(drawer, /data-cart-status/);
  assert.match(home, /<\/aside>[\s\S]{0,300}<p class="visually-hidden cart-status" role="status" data-cart-status><\/p>/);
  assert.match(js, /const status = document\.querySelector\('\[data-cart-status\]'\);/);
});

// ---- round 4: final polish ----

const ruleOf = (src, sel) => {
  const body = src.replace(/\/\*[\s\S]*?\*\//g, '');
  const r = body.match(new RegExp('(?:^|\\n|\\}) *' + sel.replace(/[.*+?^$()|[\]\\]/g, '\\$&') + ' *\\{([^}]*)\\}'));
  return r ? r[1] : null;
};

test('r4 header nav and footer headings: small caps lines run in the micro tracking, never the subline tracking', () => {
  for (const sel of ['.site-header .nav__link, .site-header .nav__cart, .site-header .menu__toggle', '.site-header .menu__link', '.site-footer .footer__heading']) {
    const r = ruleOf(css, sel);
    assert.ok(r, sel);
    assert.match(r, /letter-spacing: var\(--track-micro\)/, sel);
  }
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of body.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    if (/\.site-(header|footer)|\.nav__|\.menu__|\.footer__/.test(m[1])) assert.doesNotMatch(m[2], /--track-subline/, m[1].trim());
  }
});

test('r4 inline links: the 44px hit area lives once in base.css, not scoped again in cart.css', () => {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(body, /padding: 14px 4px; margin: -14px -4px/);
  assert.match(read('assets/base.css'), /:is\(\.tax-note, \.page-tax, \.cart-foot__note\) a, :where\(p, dd\) a:not\(\.button\) \{ display: inline-block; padding: 14px 4px; margin: -14px -4px; \}/);
});

test('r4 units: the variant size in drawer and /cart lines sits in .t-unit so the micro role keeps "250 g" lower case', async () => {
  assert.match(read('assets/base.css'), /\.t-unit \{ text-transform: none; \}/);
  // drawer: run lineHtml from theme.js
  const deps = {
    info: () => ({ c: 'blue', k: 'mousse', h: 'duschmousse-marshmallow', t: '/t.webp' }),
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    keep: (s) => String(s).replace(/(\d) (g|kg|ml)\b/g, '$1 $2'),
    colourName, money: (c) => `${(c / 100).toFixed(2).replace('.', ',')} €`, unitPrice: () => '', thumb: (s) => s,
  };
  const lineHtml = new Function(...Object.keys(deps), `return ${fnSource('lineHtml')}`)(...Object.values(deps));
  const mousse = lineHtml({ key: '301:x', url: '/products/duschmousse-marshmallow', product_title: 'Duschmousse Marshmallow', variant_title: '250 g', quantity: 1, price: 1590, final_line_price: 1590 });
  assert.match(mousse, /class="cart-line__meta"><span class="t-unit">250 g<\/span><\/p>/);
  const accessory = new Function(...Object.keys(deps), `return ${fnSource('lineHtml')}`)(...Object.values({ ...deps, info: () => ({ c: 'blue', k: 'duck', h: 'badeente-blau', t: '' }) }));
  assert.match(accessory({ key: '503:x', url: '/products/badeente-blau', product_title: 'Badeente Blau', variant_title: null, quantity: 1, price: 590, final_line_price: 590 }), /class="cart-line__meta">Blau<\/p>/);
  // /cart
  const m = await cartPage(cartOf(line('duschmousse-marshmallow', 1), line('badeente-blau', 1, 0, 2)));
  assert.match(m, /class="cart-line__meta"><span class="t-unit">250 g<\/span><\/p>/);
  assert.match(m, /class="cart-line__meta">Blau<\/p>/);
});

test('r4 tax note: one body-small sentence-case rule for drawer foot, /cart summary and mobile bar', async () => {
  // drawer foot renders the shop-wide tax-note snippet
  const foot = drawer.slice(drawer.indexOf('data-cart-foot'));
  assert.match(foot, /<div class="cart-foot__fine"><p class="tax-note">inkl\. MwSt\., zzgl\. <a/);
  // /cart: summary and bar both use page-tax, styled by one rule with the body-small tokens
  const r = ruleOf(css, '.cart-page .page-tax');
  assert.ok(r, '.cart-page .page-tax');
  for (const d of ['font-size: var(--step-small)', 'line-height: var(--lh-body)', 'letter-spacing: var(--track-body)', 'font-weight: var(--weight-text)', 'text-transform: none']) assert.ok(r.includes(d), d);
  // no second size, height or tracking for the bar copy
  const bar = ruleOf(css, '.cart-page__bar-total .page-tax');
  if (bar) assert.doesNotMatch(bar, /font-size|line-height|letter-spacing|text-transform/);
  const m = await cartPage(cartOf(line('duschmousse-lollipop', 1)));
  assert.equal((text(m.slice(m.indexOf('class="cart-page__bar"'))).match(/inkl\. MwSt\., zzgl\. Versand/g) || []).length, 2, 'bar and summary');
});

test('r4 discount hint: "Rabattcode gibst du im nächsten Schritt ein." is a setting with an empty default, so nothing renders', async () => {
  const m = await cartPage(cartOf(line('duschmousse-lollipop', 1)));
  for (const page of [drawer, m]) {
    assert.doesNotMatch(text(page), /Rabattcode|im nächsten Schritt/);
    assert.doesNotMatch(page, /class="cart-foot__hint/);
  }
  for (const f of ['sections/cart-drawer.liquid', 'sections/main-cart.liquid']) {
    const src = read(f);
    assert.match(src, /\{%- if section\.settings\.checkout_hint != blank -%\}<p class="cart-foot__hint/);
    assert.doesNotMatch(src, /Rabattcode gibst du/);
  }
});

test('r4 /cart upsell: after "Hinzufügen" the reload puts focus on the new line, like a quantity change', () => {
  const add = js.slice(js.indexOf('if (cartPage) {'), js.indexOf('window.location.reload()', js.indexOf('if (cartPage) {')));
  assert.match(add, /sessionStorage\.setItem\('soapsister:cart-focus', JSON\.stringify\(\{ key: /);
  // the restore script on /cart finds the row by key and focuses its quantity field
  const src = read('sections/main-cart.liquid');
  assert.match(src, /var FOCUS_KEY = 'soapsister:cart-focus';/);
  assert.match(src, /row\.querySelector\('\[data-cart-qty\]'\)/);
});

// ---- round 5: calmer drawer and /cart (client feedback 03.11.2026: "viel zu überladen, das muss cleaner") ----

test('r5 drawer: small title, no confirmation banner, no set chips, no payment list or link rows', () => {
  assert.match(drawer, /<h2 class="drawer__title t-micro t-bold" id="cart-drawer-title"/);
  const title = ruleOf(css, '.cart-drawer .drawer__title');
  assert.ok(title, '.cart-drawer .drawer__title');
  assert.doesNotMatch(title, /font-display|step-headline/);
  for (const gone of [/data-cart-added/, /class="cart-added/, /data-cart-set/, /class="cart-set/, /class="cart-pay/, /cart-foot__links/, /data-cart-assure/, /Widerrufsbelehrung/, /Zahlarten/]) assert.doesNotMatch(drawer, gone);
  assert.doesNotMatch(js, /Ist drin/);
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /\.cart-added|\.cart-set|\.cart-assure|\.cart-foot__links/);
});

test('r5 drawer foot: subtotal, tax note, delivery line, one checkout button, in that order', () => {
  const foot = drawer.slice(drawer.indexOf('data-cart-foot'));
  const at = (re) => { const m = foot.match(re); assert.ok(m, String(re)); return m.index; };
  const order = [at(/Zwischensumme/), at(/class="tax-note"/), at(/Lieferzeit innerhalb Deutschlands 1 bis 3 Werktage mit DHL/), at(/name="checkout"/)];
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.equal((foot.match(/<button/g) || []).length, 1);
  assert.equal((foot.match(/<a /g) || []).length, 1, 'only the Versand link in the tax note');
});

test('r5 drawer lines: name in body bold, one quiet "Hinzugefügt" on the line just added', () => {
  const name = ruleOf(css, '.cart-line__name');
  for (const d of ['font-family: var(--font-text)', 'font-weight: var(--weight-bold)', 'font-size: var(--step-body)', 'letter-spacing: var(--track-body)', 'text-transform: none']) assert.ok(name.includes(d), d);
  assert.doesNotMatch(name, /font-display/);
  const deps = {
    info: () => ({ c: 'pink', k: 'mousse', h: 'duschmousse-lollipop', t: '/t.webp' }),
    esc: (s) => String(s), keep: (s) => String(s), colourName,
    money: (c) => `${(c / 100).toFixed(2).replace('.', ',')} €`, unitPrice: () => '', thumb: (s) => s,
  };
  const lineHtml = new Function(...Object.keys(deps), `return ${fnSource('lineHtml')}`)(...Object.values(deps));
  const it = { key: '101:x', url: '/products/duschmousse-lollipop', product_title: 'Duschmousse Lollipop', variant_title: '250 g', quantity: 1, price: 1590, final_line_price: 1590 };
  assert.doesNotMatch(lineHtml(it), /Hinzugefügt/);
  assert.match(lineHtml(it, true), /<li class="cart-line cart-tint--pink is-new"[\s\S]*<p class="cart-line__new t-micro">Hinzugefügt<\/p>/);
  assert.match(js, /lineHtml\(i, marked\.includes\(String\(i\.variant_id\)\)\)/);
});

test('r5 drawer suggestion: one block, set message as its title, compact rows with a thumb and one add button each', () => {
  const box = drawer.slice(drawer.indexOf('data-upsell hidden'), drawer.indexOf('</ul>', drawer.indexOf('data-upsell-list')));
  assert.match(box, /<p class="cart-upsell__title" data-upsell-title data-default="Passt dazu">Passt dazu<\/p>/);
  assert.doesNotMatch(drawer, /data-upsell-sub/);
  for (const li of box.match(/<li class="cart-upsell__card[\s\S]*?<\/li>/g)) {
    assert.equal((li.match(/<button/g) || []).length, 1);
    assert.match(li, /class="button button--small button--outline cart-add"/);
    assert.match(li, /class="cart-upsell__price">[\s\S]*?<\/p><p class="tax-note">/);
  }
  assert.match(ruleOf(css, '.cart-upsell__card'), /grid-template-columns: 56px minmax\(0, 1fr\) auto/);
  assert.match(js, /upsellTitle\.textContent = /);
});

test('r5 /cart: same calm structure, merged suggestion, no set chips, payment and Widerruf stay on /cart', async () => {
  const m = await cartPage(cartOf(line('duschmousse-lollipop', 1)));
  assert.doesNotMatch(m, /class="cart-set|cart-set__parts/);
  assert.match(m, /<p class="cart-upsell__title"[^>]*>Mit Netzschwamm und Badeente in Rosa wird daraus dein Feelgood-Set\.<\/p>/);
  assert.match(m, /<h2 class="cart-line__name">/);
  assert.match(m, /class="cart-page__summary"/);
  assert.match(text(m), /Zahlarten: PayPal/);
  assert.match(m, /Widerrufsbelehrung/);
  // accessory only: the mousse is suggested under the plain heading
  const duck = await cartPage(cartOf(line('badeente-blau', 1)));
  assert.match(duck, /<p class="cart-upsell__title"[^>]*>Passt dazu<\/p>/);
  // set complete: one quiet line, nothing to add
  const done = await cartPage(cartOf(line('duschmousse-lollipop', 1), line('netzschwamm-rosa', 1, 0, 2), line('badeente-rosa', 1, 0, 3)));
  assert.match(done, /<div class="cart-upsell cart-upsell--page cart-upsell--done cart-tint--pink"/);
  assert.match(text(done), /Das ist dein Feelgood-Set in Rosa\./);
  assert.doesNotMatch(done, /CartUpsell-/);
  // page title on the small headline step, the summary title in the micro role
  assert.match(ruleOf(css, '.cart-page .cart-page__title'), /font-size: var\(--step-headline-s\)/);
  assert.doesNotMatch(ruleOf(css, '.cart-page__summary-title'), /font-display/);
});

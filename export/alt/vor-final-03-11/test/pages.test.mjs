import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Liquid } from 'liquidjs';
import { renderPage, catalogue } from '../shopify.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const theme = (...p) => path.join(root, 'theme', ...p);
const text = (s) => s.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const main = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));

// every visible form control needs a <label for>, ids must be unique
function assertLabelled(html, where) {
  const m = main(html);
  const controls = m.match(/<(input|select|textarea)\b[^>]*>/g) || [];
  for (const c of controls) {
    if (/type="(hidden|submit)"/.test(c)) continue;
    const id = (c.match(/\sid="([^"]+)"/) || [])[1];
    assert.ok(id, `${where}: control without id: ${c}`);
    assert.match(m, new RegExp(`<label [^>]*for="${id}"`), `${where}: no label for ${id}`);
  }
  const ids = (m.match(/\sid="[^"]+"/g) || []);
  assert.equal(new Set(ids).size, ids.length, `${where}: duplicate ids`);
}

function assertClean(html, where) {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${where}: exactly one h1`);
  assert.doesNotMatch(html, /NaN|undefined|translation missing|Liquid error/, where);
  const t = text(main(html));
  assert.doesNotMatch(t, /[–—]/, `${where}: no en or em dash`);
  assert.doesNotMatch(t, /Globalist/i, where);
}

const { products, collections } = catalogue();
const product = (handle, more = {}) => ({
  ...products[handle],
  description: '<p>Luftige Duschmousse im Tiegel.</p>',
  images: products[handle].featured_image ? [products[handle].featured_image, { src: '/assets/swirl.png', width: 800, height: 600, alt: '' }] : [],
  ...more,
});

// ---------- templates ----------

test('every template JSON references sections that exist', async () => {
  const files = [
    ...(await readdir(theme('templates'))).filter((f) => f.endsWith('.json')).map((f) => theme('templates', f)),
    ...(await readdir(theme('templates', 'customers'))).filter((f) => f.endsWith('.json')).map((f) => theme('templates', 'customers', f)),
  ];
  const needed = ['product', 'collection', 'list-collections', 'cart', 'page', 'search', '404', 'password'];
  for (const n of needed) assert.ok(files.includes(theme('templates', `${n}.json`)), `templates/${n}.json missing`);
  for (const n of ['login', 'register', 'account', 'order', 'addresses', 'activate_account', 'reset_password']) {
    assert.ok(files.includes(theme('templates', 'customers', `${n}.json`)), `customers/${n}.json missing`);
  }
  for (const f of files) {
    const tpl = JSON.parse(await readFile(f, 'utf8'));
    for (const id of tpl.order) {
      assert.ok(tpl.sections[id], `${f}: order id ${id} without section`);
      await access(theme('sections', `${tpl.sections[id].type}.liquid`));
    }
    if (tpl.layout) await access(theme('layout', `${tpl.layout}.liquid`));
  }
  await access(theme('templates', 'gift_card.liquid'));
});

// ---------- product ----------

const productHtml = await renderPage('theme/templates/product.json', {
  product: product('lollipop', { metafields: { soapsister: { scent: { value: 'Orange und Granatapfel' }, inci: { value: 'Aqua, Sodium Cocoyl Isethionate' } } } }),
  template: { name: 'product' },
});

test('product page: title, scent, gallery with dimensions', () => {
  assertClean(productHtml, 'product');
  // PDP agent: the h1 now splits kind and name into spans for the stage look; the text stays 'Duschmousse Lollipop'.
  assert.match(text(productHtml.match(/<h1[\s\S]*?<\/h1>/)[0]), /^Duschmousse Lollipop$/);
  assert.match(text(productHtml), /Orange und Granatapfel/);
  assert.match(main(productHtml), /<img [^>]*srcset="[^"]*600w[^"]*"[^>]*width="\d+" height="\d+"/);
  assert.match(main(productHtml), /\/assets\/swirl\.png/);
});

test('product page shows price with unit price and a tax note linking shipping', () => {
  const t = text(main(productHtml));
  assert.match(t, /15,90 € \(63,60 € \/ kg\)/);
  assert.match(main(productHtml), /inkl\. MwSt\., zzgl\. <a href="\/policies\/shipping-policy">Versand<\/a>/);
});

test('product page uses the shop shipping policy url when present', async () => {
  const html = await renderPage('theme/templates/product.json', { product: product('lollipop'), shop: { name: 'Soapsister', shipping_policy: { url: '/policies/versand' } } });
  assert.match(main(html), /<a href="\/policies\/versand">Versand<\/a>/);
});

test('product form: radios, quantity, add button, payment button, ingredients, safety, JSON-LD', () => {
  const m = main(productHtml);
  assert.match(m, /<form [^>]*action="\/cart\/add"/);
  assert.match(m, /<input [^>]*type="radio" name="id"[^>]*value="101"[^>]*checked/);
  // PDP agent r5: the quantity stepper left the decluttered buy box (client feedback 03.11.2026), the cart keeps the quantity.
  assert.doesNotMatch(m, /<input [^>]*name="quantity"[^>]*type="number"|<input [^>]*type="number"[^>]*name="quantity"/);
  assert.match(m, /<button [^>]*type="submit"[^>]*>\s*In den Warenkorb/);
  // PDP agent: express checkout is now off by default (CRO audit P1: the preview box looked broken); it stays behind the setting.
  assert.doesNotMatch(m, /data-shopify="payment-button"/);
  assert.match(text(m), /Aqua, Sodium Cocoyl Isethionate/);
  assert.match(text(m), /Nicht zum Verzehr geeignet\. Außerhalb der Reichweite von Kindern aufbewahren\./);
  // PDP agent r3 (finding 4): the Product JSON-LD is written in the section (pretty-printed) and names the gallery's first photo, the packshot.
  assert.match(m, /<script type="application\/ld\+json">[^<]*"@type":\s*"Product"/);
  const ld = JSON.parse(m.match(/<script type="application\/ld\+json">([^<]*"@type":\s*"Product"[^<]*)<\/script>/)[1]);
  assert.deepEqual(ld.image, ['https:/assets/photo-packshot-lollipop-1600.webp']);
  assert.deepEqual(ld.offers.map((o) => [o.price, o.priceCurrency]), [[15.9, 'EUR'], [6.9, 'EUR']]);
  assert.match(text(m), /Luftige Duschmousse im Tiegel/);
  assertLabelled(productHtml, 'product');
});

test('product page handles sold-out variants', async () => {
  const html = await renderPage('theme/templates/product.json', { product: product('edge-soldout') });
  const m = main(html);
  assert.match(m, /<input [^>]*value="901"[^>]*disabled/);
  assert.match(m, /<input [^>]*value="902"[^>]*checked/);
  assert.match(text(m), /ausverkauft/);
  const all = product('edge-soldout');
  all.variants = all.variants.map((v) => ({ ...v, available: false }));
  all.available = false;
  all.selected_or_first_available_variant = all.variants[0];
  const none = main(await renderPage('theme/templates/product.json', { product: all }));
  assert.match(none, /<button [^>]*type="submit"[^>]*disabled[^>]*>\s*Ausverkauft/);
  assert.doesNotMatch(none, /data-shopify="payment-button"/);
});

test('product settings: tax note editable, safety note can be switched off', async () => {
  const html = await renderPage('preview/test/fixtures/page-product-settings.json', { product: product('lollipop') });
  assert.match(main(html), /Kein Ausweis der Umsatzsteuer, zzgl\. <a href="[^"]+">Versand<\/a>/);
  assert.doesNotMatch(text(main(html)), /Nicht zum Verzehr/);
});

test('product without image and with only the default variant', async () => {
  const html = await renderPage('theme/templates/product.json', { product: product('edge-noimage') });
  assertClean(html, 'product noimage');
  assert.match(main(html), /<input type="hidden" name="id" value="911"/);
  assert.doesNotMatch(main(html), /type="radio"/);
});

// ---------- cart ----------

const line = (p, v, qty) => ({
  key: `${v.id}:abc`, id: v.id, url: `${p.url}?variant=${v.id}`, title: `${p.title} - ${v.title}`, product_title: p.title,
  variant_title: v.title === 'Default Title' ? null : v.title, image: p.featured_image, quantity: qty,
  final_price: v.price, original_price: v.price, final_line_price: v.price * qty, original_line_price: v.price * qty,
  unit_price: v.unit_price, unit_price_measurement: v.unit_price_measurement,
  url_to_remove: `/cart/change?line=1&quantity=0`, product: p, variant: v, product_has_only_default_variant: p.has_only_default_variant,
});
const cart = {
  item_count: 3,
  items: [line(products.lollipop, products.lollipop.variants[0], 2), line(products['schwamm-rosa'], products['schwamm-rosa'].variants[0], 1)],
  total_price: 1590 * 2 + 490, items_subtotal_price: 1590 * 2 + 490, original_total_price: 1590 * 2 + 490,
};

test('cart page posts updates[] and offers checkout', async () => {
  const html = await renderPage('theme/templates/cart.json', { cart, template: { name: 'cart' } });
  assertClean(html, 'cart');
  const m = main(html);
  assert.match(m, /<form [^>]*method="post"[^>]*action="\/cart"/);
  assert.equal((m.match(/name="updates\[\]"/g) || []).length, 2);
  assert.match(m, /href="\/cart\/change\?line=1&amp;quantity=0"|href="\/cart\/change\?line=1&quantity=0"/);
  assert.match(m, /<button [^>]*type="submit"[^>]*name="checkout"/);
  assert.match(text(m), /36,70 €/);
  assert.match(text(m), /63,60 € \/ kg/);
  assert.match(m, /zzgl\. <a href="\/policies\/shipping-policy">Versand<\/a>/);
  assertLabelled(html, 'cart');
});

test('empty cart links back to the shop', async () => {
  const html = await renderPage('theme/templates/cart.json', { cart: { item_count: 0, items: [], total_price: 0 } });
  assertClean(html, 'cart empty');
  assert.match(main(html), /href="\/collections\/all"/);
  assert.doesNotMatch(main(html), /name="checkout"/);
});

// ---------- collection ----------

test('collection renders title, description and product cards', async () => {
  const html = await renderPage('theme/templates/collection.json', { collection: { ...collections.duschmousse, description: '<p>Drei Düfte.</p>' } });
  assertClean(html, 'collection');
  const m = main(html);
  assert.match(m, /<h1[^>]*>Duschmousse<\/h1>/);
  assert.match(text(m), /Drei Düfte/);
  assert.equal((m.match(/<article class="card/g) || []).length, 3);
});

test('collection paginates by 12', async () => {
  const many = Array.from({ length: 14 }, (_, i) => ({ ...products['schwamm-rosa'], handle: `s${i}`, title: `Schwamm ${i}`, variants: [{ ...products['schwamm-rosa'].variants[0], id: 7000 + i }] }));
  const html = await renderPage('theme/templates/collection.json', { collection: { title: 'Alles', url: '/collections/all', products: many, products_count: 14, all_products_count: 14 } });
  const m = main(html);
  assert.equal((m.match(/<article class="card/g) || []).length, 12);
  assert.match(m, /href="\?page=2"/);
  const p2 = main(await renderPage('theme/templates/collection.json', { current_page: 2, collection: { title: 'Alles', url: '/collections/all', products: many, products_count: 14 } }));
  assert.equal((p2.match(/<article class="card/g) || []).length, 2);
});

test('empty collection shows a message and a link', async () => {
  const html = await renderPage('theme/templates/collection.json', { collection: { title: 'Leer', url: '/collections/leer', products: [], products_count: 0 } });
  assertClean(html, 'collection empty');
  assert.match(main(html), /href="\/collections\/all"/);
});

test('list-collections links every collection', async () => {
  const html = await renderPage('theme/templates/list-collections.json', { collections: [collections.duschmousse, collections.zubehoer] });
  assertClean(html, 'list-collections');
  assert.match(main(html), /href="\/collections\/duschmousse"/);
  assert.match(main(html), /href="\/collections\/zubehoer"/);
});

// ---------- page, search, 404 ----------

test('page shows title and content', async () => {
  const html = await renderPage('theme/templates/page.json', { page: { title: 'Impressum', content: '<p>Angaben gemäß Gesetz.</p>' } });
  assertClean(html, 'page');
  assert.match(main(html), /<h1[^>]*>Impressum<\/h1>/);
  assert.match(main(html), /<p>Angaben gemäß Gesetz\.<\/p>/);
});

test('search has a labelled form and lists results', async () => {
  const html = await renderPage('theme/templates/search.json', {
    search: { performed: true, terms: 'kokos', results_count: 2, results: [{ ...products.coconut, object_type: 'product' }, { object_type: 'page', title: 'Über uns', url: '/pages/ueber-uns' }] },
  });
  assertClean(html, 'search');
  const m = main(html);
  assert.match(m, /<form [^>]*action="\/search"[^>]*method="get"|<form [^>]*method="get"[^>]*action="\/search"/);
  assert.match(m, /name="q"[^>]*value="kokos"|value="kokos"[^>]*name="q"/);
  assert.match(m, /href="\/products\/coconut"/);
  assert.match(m, /href="\/pages\/ueber-uns"/);
  assertLabelled(html, 'search');
});

test('search without results says so', async () => {
  const html = await renderPage('theme/templates/search.json', { search: { performed: true, terms: 'xyz', results_count: 0, results: [] } });
  assertClean(html, 'search empty');
  assert.match(text(main(html)), /xyz/);
  const blank = await renderPage('theme/templates/search.json', { search: { performed: false, results: [] } });
  assertClean(blank, 'search blank');
});

test('404 explains and links to the shop', async () => {
  const html = await renderPage('theme/templates/404.json');
  assertClean(html, '404');
  assert.match(main(html), /href="\/collections\/all"/);
});

// ---------- password, gift card ----------

test('password page has newsletter and storefront password forms', async () => {
  const html = await renderPage('theme/templates/password.json', { shop: { name: 'Soapsister', password_message: 'Wir öffnen bald.' } });
  assertClean(html, 'password');
  const m = main(html);
  assert.match(m, /name="contact\[tags\]" value="password-page"/);
  assert.match(m, /<input [^>]*type="email"[^>]*name="contact\[email\]"/);
  assert.match(m, /<input [^>]*type="password"[^>]*name="password"/);
  assert.match(m, /action="\/password"/);
  assert.match(text(m), /Wir öffnen bald\./);
  assertLabelled(html, 'password');
  const tpl = JSON.parse(await readFile(theme('templates', 'password.json'), 'utf8'));
  assert.equal(tpl.layout, 'password');
});

test('password layout loads header content and the page', async () => {
  const src = await readFile(theme('layout', 'password.liquid'), 'utf8');
  const liquid = new Liquid();
  liquid.registerFilter('asset_url', (f) => `/assets/${f}`);
  const html = await liquid.parseAndRender(src, { content_for_header: '<!--HEADER-->', content_for_layout: '<p>INHALT</p>', shop: { name: 'Soapsister' }, page_title: 'Soapsister' });
  assert.match(html, /<html lang="de"/);
  assert.match(html, /<!--HEADER-->/);
  assert.match(html, /<main id="main"[^>]*>\s*<p>INHALT<\/p>/);
  assert.match(html, /Soapsister/);
  assert.match(html, /\/assets\/pages\.css/);
});

test('gift card shows code and balance', async () => {
  const src = await readFile(theme('templates', 'gift_card.liquid'), 'utf8');
  const liquid = new Liquid();
  liquid.registerFilter('asset_url', (f) => `/assets/${f}`);
  liquid.registerFilter('money', (v) => `${(v / 100).toFixed(2).replace('.', ',')} €`);
  liquid.registerFilter('format_code', (c) => c);
  const html = await liquid.parseAndRender(src, {
    content_for_header: '', shop: { name: 'Soapsister', url: 'https://soapsister.de' },
    gift_card: { code: 'ABCD-EFGH-1234', balance: 2500, initial_value: 5000, enabled: true, expired: false, currency: 'EUR' },
  });
  assert.match(html, /ABCD-EFGH-1234/);
  assert.match(html, /25,00 €/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.doesNotMatch(text(html), /[–—]/);
});

// ---------- customers ----------

const customer = {
  first_name: 'Anna', last_name: 'Muster', name: 'Anna Muster', email: 'anna@example.com', addresses_count: 1,
  default_address: { id: 1, first_name: 'Anna', last_name: 'Muster', address1: 'Straße 1', city: 'München', zip: '80331', country: 'Deutschland', url: '/account/addresses/1' },
  addresses: [{ id: 1, first_name: 'Anna', last_name: 'Muster', address1: 'Straße 1', city: 'München', zip: '80331', country: 'Deutschland', url: '/account/addresses/1' }],
  new_address: { id: null },
  orders: [{ name: '#1001', customer_url: '/account/orders/abc', created_at: '2026-10-01T10:00:00Z', financial_status_label: 'Bezahlt', fulfillment_status_label: 'Versendet', total_price: 3670 }],
  orders_count: 1,
};
const order = {
  name: '#1001', created_at: '2026-10-01T10:00:00Z', financial_status_label: 'Bezahlt', fulfillment_status_label: 'Versendet',
  line_items: [{ title: 'Duschmousse Lollipop - 250 g', product: products.lollipop, variant_title: '250 g', quantity: 2, final_price: 1590, final_line_price: 3180, url: '/products/lollipop', sku: '' }],
  line_items_subtotal_price: 3180, subtotal_price: 3180, total_price: 3670, shipping_price: 490, tax_price: 586,
  shipping_address: customer.default_address, billing_address: customer.default_address,
};

const customerPages = [
  ['login', {}],
  ['register', {}],
  ['account', { customer }],
  ['order', { customer, order }],
  ['addresses', { customer }],
  ['activate_account', {}],
  ['reset_password', {}],
];

for (const [name, extra] of customerPages) {
  test(`customers/${name} renders a labelled form or overview`, async () => {
    const html = await renderPage(`theme/templates/customers/${name}.json`, extra);
    assertClean(html, name);
    assertLabelled(html, name);
  });
}

test('login form errors are announced and tied to the fields', async () => {
  const errors = Object.assign(['form'], { messages: { form: 'Falsche E-Mail-Adresse oder falsches Passwort.' }, translated_fields: {} });
  const html = await renderPage('theme/templates/customers/login.json', { form: { errors } });
  const m = main(html);
  const id = (m.match(/<div [^>]*id="([^"]+)"[^>]*role="alert"|<div [^>]*role="alert"[^>]*id="([^"]+)"/) || []).slice(1).find(Boolean);
  assert.ok(id, 'error container with id and role=alert');
  assert.match(text(m), /Falsche E-Mail-Adresse oder falsches Passwort/);
  assert.match(m, new RegExp(`<input [^>]*type="email"[^>]*aria-describedby="${id}"`));
  assert.match(m, /action="\/account\/login"/);
  assert.match(m, /name="customer\[password\]"/);
});

test('account page lists orders and logout', async () => {
  const html = await renderPage('theme/templates/customers/account.json', { customer });
  const m = main(html);
  assert.match(m, /href="\/account\/orders\/abc"/);
  assert.match(m, /href="\/account\/logout"/);
  assert.match(text(m), /36,70 €/);
});

test('order page shows line items and totals', async () => {
  const html = await renderPage('theme/templates/customers/order.json', { customer, order });
  const t = text(main(html));
  assert.match(t, /#1001/);
  assert.match(t, /Duschmousse Lollipop/);
  assert.match(t, /36,70 €/);
});

test('addresses page posts edits and new addresses', async () => {
  const html = await renderPage('theme/templates/customers/addresses.json', { customer });
  const m = main(html);
  assert.match(m, /action="\/account\/addresses\/1"/);
  assert.match(m, /action="\/account\/addresses"/);
  assert.match(m, /name="_method" value="delete"/);
});

// ---------- round 2 ----------

const pink = product('lollipop', {
  id: 11, metafields: { soapsister: { scent: { value: 'Orange und Granatapfel' }, colour: { value: 'pink' } } },
});
const pinkHtml = await renderPage('theme/templates/product.json', { product: pink, template: { name: 'product' } });

test('r2 product: media on the flavour colour field, contained, title in flavour ink', async () => {
  const m = main(pinkHtml);
  // PDP agent: the product page moved to its own pdp-* classes in pdp.css (sticky gallery instead of sticky info).
  assert.match(m, /<section class="pdp pdp--pink"/);
  assert.match(m, /<figure class="pdp-gallery__slide pdp-stage pdp-stage--pink"[^>]*data-media-id=/);
  const css = await readFile(theme('assets', 'pdp.css'), 'utf8');
  assert.match(css, /\.pdp-stage__img\s*\{[^}]*object-fit:\s*contain/);
  assert.match(css, /\.pdp--pink,[^{]*\{[^}]*--p-ink:\s*var\(--plum\);\s*--p-bg:\s*var\(--pink\)/);
  assert.match(css, /\.pdp--blue,[^{]*\{[^}]*--p-ink:\s*var\(--navy\);\s*--p-bg:\s*var\(--sky\)/);
  // PDP agent r2: headlines on neutral ground use --p-head (plum, navy on Marshmallow), the gallery is an open grid on desktop instead of a sticky slider.
  assert.match(css, /\.pdp__title\s*\{[^}]*color:\s*var\(--p-head\)/);
  assert.match(css, /\.pdp-gallery--multi \.pdp-gallery__track \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
});

test('r2 product: size labels carry price and unit price, price is live', () => {
  const m = main(pinkHtml);
  assert.match(text(m), /250 g 15,90 € \(63,60 € \/ kg\)/);
  assert.match(text(m), /75 g 6,90 €/);
  assert.match(m, /id="ProductPrice-main"[^>]*aria-live="polite"[^>]*aria-atomic="true"|aria-live="polite" aria-atomic="true"[^>]*id="ProductPrice-main"/);
});

test('r2 product: so-gehts line, safety only for scented products, GPSR block from metafields', async () => {
  const t = text(main(pinkHtml));
  // PDP agent r2: the short how-to line left the buy box, the steps live once in the pdp-howto section.
  // PDP agent r2 fix pass: "Portion" instead of "Fingerspitze", the approved step-1 clip lifts the mousse with a spoon.
  // PDP agent r5: one film with the verbs as a caption track, the sentence stands once in the Anwendung accordion.
  assert.match(t, /Nimm eine Portion Mousse, schäum sie mit dem nassen Netzschwamm auf und spül sie ab\./);
  assert.match(t, /So fühlt es sich an Für den extra Fluff mit dem Schwamm aufschäumen Nehmen Aufschäumen Abspülen/);
  assert.match(t, /Nicht zum Verzehr geeignet/);
  assert.doesNotMatch(t, /Hersteller und verantwortliche Person/);
  const sponge = { ...products['schwamm-rosa'], description: '', images: [] };
  const sh = main(await renderPage('theme/templates/product.json', { product: sponge }));
  // PDP agent: usp-bar left the template, so the buy box ends where the next section starts.
  const st = text(sh.slice(0, sh.indexOf('id="shopify-section-film"')));
  assert.doesNotMatch(st, /Nicht zum Verzehr/);
  assert.doesNotMatch(st, /Fingerspitze/);
  const gpsr = product('lollipop', { metafields: { soapsister: { scent: { value: 'x' }, colour: { value: 'pink' }, hersteller: { value: 'Soapsister, Musterstraße 1, 90000 Nürnberg' }, warnhinweis: { value: 'Kontakt mit den Augen vermeiden.' } } } });
  const gt = text(main(await renderPage('theme/templates/product.json', { product: gpsr })));
  assert.match(gt, /Hersteller und verantwortliche Person: Soapsister, Musterstraße 1, 90000 Nürnberg/);
  assert.match(gt, /Kontakt mit den Augen vermeiden\./);
});

test('r2 product: feelgood set with matching sponge and duck, unique form ids', () => {
  const m = main(pinkHtml);
  const t = text(m);
  // PDP agent: the two single add buttons became one set form (CRO audit P1) posting items[n] in one request.
  assert.match(t, /Als Feelgood-Set in Rosa/);
  assert.match(t, /Mit dem Netzschwamm wird die Mousse zu Schaum\./);
  assert.match(t, /Netzschwamm Rosa 4,90 €/);
  assert.match(t, /Badeente Rosa 5,90 €/);
  assert.match(t, /Zusammen 26,70 €/);
  const set = m.slice(m.indexOf('<div class="pdp-bundle'));
  assert.doesNotMatch(text(set.slice(0, set.indexOf('</form>'))), /Netzschwamm Blau|Badeente Weiß/);
  // PDP agent r5: the set moved into its own section (pdp-set) after the film.
  assert.match(m, /<form [^>]*id="PdpBundle-set"/);
  assert.match(m, /name="items\[0\]\[id\]" value="101"/);
  assert.match(m, /name="items\[1\]\[id\]" value="401"/);
  assert.match(m, /name="items\[2\]\[id\]" value="501"/);
  assert.match(m, />Set in den Warenkorb</);
  assertLabelled(pinkHtml, 'r2 product');
});

test('r2 product: flavour chips link the other mousses in their colours', () => {
  const m = main(pinkHtml);
  // PDP agent: chips became three scent tiles (benchmark), the current one marked with aria-current.
  assert.match(text(m), /Sorte: Lollipop/);
  assert.match(m, /<a class="pdp-scents__tile pdp-scents__tile--grey" href="\/products\/coconut">/);
  assert.match(m, /<a class="pdp-scents__tile pdp-scents__tile--blue" href="\/products\/marshmallow">/);
  assert.match(m, /<a class="pdp-scents__tile pdp-scents__tile--pink" href="\/products\/lollipop" aria-current="page">/);
});

test('r2 product: sticky buy bar submits the main form, script observes and scrolls media', () => {
  const m = main(pinkHtml);
  assert.match(m, /<form [^>]*id="ProductForm-main"/);
  // PDP agent: the sticky button names the size (CRO audit P2); the observer moved into assets/pdp.js.
  assert.match(m, /<button [^>]*form="ProductForm-main"[^>]*>[\s\S]*?<span class="t-unit">250 g<\/span> in den Warenkorb<\/span>,&nbsp;<span data-sticky-price>15,90 €<\/span>/);
  assert.match(readFileSync(theme('assets', 'pdp.js'), 'utf8'), /IntersectionObserver/);
  assert.match(m, /data-media="/);
  assert.match(m, /data-media-id/);
});

test('r2 product template: usp-bar, how-to and faq without the 96 % claim', async () => {
  const tpl = JSON.parse(await readFile(theme('templates', 'product.json'), 'utf8'));
  assert.deepEqual(tpl.order.slice(0, 1), ['main']);
  const types = tpl.order.map((id) => tpl.sections[id].type);
  // PDP agent: usp-bar removed, it showed mousse claims on accessory pages (CRO audit P1); facts sit in the buy box now.
  // PDP agent r2: how-to and faq became pdp-howto (flavour pair) and the shared home-faq component.
  // PDP agent r5: one clear order, gallery and buy box, film, set, FAQ; claim band, ingredients section and the flavour row left.
  for (const t of ['pdp-film', 'pdp-set', 'home-faq']) assert.ok(types.includes(t), t);
  assert.ok(!types.includes('usp-bar'));
  const t = text(main(pinkHtml));
  // PDP agent r3: client decision 4 (02.11.2026) keeps "96 % natürliche Inhaltsstoffe" off the shop until evidence exists (EU 655/2013);
  // the label wording from CI p. 9 stands instead.
  assert.equal((t.match(/96 %|natürliche Inhaltsstoffe/g) || []).length, 0);
  assert.match(t, /Mit Aloe Vera und Mandelöl/);
  assert.doesNotMatch(t, /Aloe-Vera-Saft und/);
  assert.match(t, /Lieferzeit innerhalb Deutschlands 1 bis 3 Werktage/);
  assert.match(t, /Abspülen/);
  assert.match(main(pinkHtml), /id="so-gehts"/);
  // PDP agent r5: the shipping costs sit once in the Versand und Rückgabe accordion, the FAQ keeps the withdrawal sentence.
  assert.match(t, /Versandkosten und Zahlarten: Versand und Zahlung/);
  assert.match(t, /Du hast 14 Tage Widerrufsrecht ab Erhalt\./);
  // PDP agent r2: the "essen" FAQ left the PDP, the same fact stands in Produktsicherheit.
  assert.match(t, /Nicht zum Verzehr geeignet/);
  assertClean(pinkHtml, 'r2 product');
});

test('r2 tax note falls back to the theme settings when the section text is blank', async () => {
  for (const s of ['main-product', 'main-cart']) {
    const src = await readFile(theme('sections', `${s}.liquid`), 'utf8');
    const schema = JSON.parse(src.match(/\{% schema %\}([\s\S]*?)\{% endschema %\}/)[1]);
    const tax = schema.settings.find((x) => x.id === 'tax_note');
    assert.ok(!tax.default, `${s}: tax_note default must be blank`);
  }
  const html = await renderPage('theme/templates/product.json', { product: pink, settings: { tax_note: 'Kein Ausweis der USt., zzgl.', tax_note_link: 'Versandkosten' } });
  assert.match(main(html), /Kein Ausweis der USt\., zzgl\. <a href="\/policies\/shipping-policy">Versandkosten<\/a>/);
});

test('r2 cart: auto update, delivery, payment icons, withdrawal, accessories', async () => {
  const html = await renderPage('theme/templates/cart.json', { cart, shop: { name: 'Soapsister', enabled_payment_types: ['visa', 'paypal'] } });
  const m = main(html);
  const t = text(m);
  assert.match(m, /class="button button--quiet cart__update"/);
  assert.match(m, /updates\[\]/);
  assert.match(m, /<script>[\s\S]*change[\s\S]*<\/script>/);
  assert.match(t, /Lieferzeit innerhalb Deutschlands 1 bis 3 Werktage mit DHL/);
  assert.match(m, /data-payment="visa"/);
  assert.match(m, /data-payment="paypal"/);
  assert.match(t, /Du hast 14 Tage Widerrufsrecht\. Details in der Widerrufsbelehrung ?\./);
  assert.match(m, /href="\/policies\/refund-policy"/);
  // Round 5: set note and "Passt dazu" are one suggestion; the set sentence is its title (cart.test.mjs r5).
  assert.match(t, /Für dein Feelgood-Set in Rosa fehlt noch die Badeente\./);
  assert.match(t, /Badeente Rosa/);
  assert.doesNotMatch(m, /id="CartUpsell-schwamm-rosa"/);
  assert.match(m, /<form [^>]*id="CartUpsell-ente-rosa"/);
  assert.match(t, /Zur Kasse/);
  assertLabelled(html, 'r2 cart');
  assertClean(html, 'r2 cart');
  const plain = main(await renderPage('theme/templates/cart.json', { cart }));
  assert.doesNotMatch(plain, /data-payment=/);
});

test('r2 empty cart shows the three mousse cards', async () => {
  const html = await renderPage('theme/templates/cart.json', { cart: { item_count: 0, items: [], total_price: 0 } });
  const m = main(html);
  assert.match(text(m), /Noch nichts drin\. Such dir eine Sorte aus\./);
  assert.equal((m.match(/<article class="home-card home-tone--\w+">/g) || []).length, 3);
  assertLabelled(html, 'r2 cart empty');
  assertClean(html, 'r2 cart empty');
});

const articles = Array.from({ length: 11 }, (_, i) => ({
  title: `Artikel ${i + 1}`, url: `/blogs/journal/artikel-${i + 1}`, published_at: '2026-10-0' + ((i % 9) + 1) + 'T10:00:00Z',
  excerpt: `<p>Kurz gesagt ${i + 1}.</p>`, content: `<p>Langer Text ${i + 1}.</p>`,
  image: i === 0 ? { src: '/assets/girl.jpg', width: 1200, height: 800, alt: 'Frau "lacht"' } : null,
}));

test('r2 blog lists 9 articles per page with image, title, date, excerpt', async () => {
  const html = await renderPage('theme/templates/blog.json', { blog: { title: 'Journal', url: '/blogs/journal', articles, articles_count: 11 } });
  assertClean(html, 'blog');
  const m = main(html);
  assert.match(m, /<h1[^>]*>Journal<\/h1>/);
  assert.equal((m.match(/<article class="page-post/g) || []).length, 9);
  assert.match(m, /href="\/blogs\/journal\/artikel-1"/);
  assert.match(m, /<time [^>]*datetime="2026-10-01"/);
  assert.match(text(m), /01\.10\.2026/);
  assert.match(text(m), /Kurz gesagt 1\./);
  assert.match(m, /alt="Frau (&quot;|&#34;)lacht(&quot;|&#34;)"/);
  assert.match(m, /srcset="[^"]*600w/);
  assert.match(m, /href="\?page=2"/);
});

test('r2 article shows title, date, image, content and structured data', async () => {
  const article = { ...articles[0], author: 'Soapsister' };
  const html = await renderPage('theme/templates/article.json', { article, blog: { title: 'Journal', url: '/blogs/journal' } });
  assertClean(html, 'article');
  const m = main(html);
  assert.match(m, /<h1[^>]*>Artikel 1<\/h1>/);
  assert.match(m, /<time datetime="2026-10-01"/);
  assert.match(m, /<p>Langer Text 1\.<\/p>/);
  assert.match(m, /srcset="[^"]*1200w/);
  assert.match(m, /<script type="application\/ld\+json">[^<]*"@type":"(Article|BlogPosting)"/);
  assert.match(m, /href="\/blogs\/journal"/);
});

test('r2 withdrawal page: labelled contact form with subject and success text', async () => {
  const html = await renderPage('theme/templates/page.widerruf.json', { page: { title: 'Widerruf', content: '' } });
  assertClean(html, 'widerruf');
  assertLabelled(html, 'widerruf');
  const m = main(html);
  assert.match(m, /<input type="hidden" name="contact\[subject\]" value="Widerruf">/);
  for (const n of ['contact\\[name\\]', 'contact\\[email\\]', 'contact\\[Bestellnummer\\]', 'contact\\[body\\]']) assert.match(m, new RegExp(`name="${n}"`));
  assert.match(text(m), /Nachricht \(optional\)/);
  assert.match(m, /<button [^>]*type="submit"[^>]*>Widerruf bestätigen<\/button>/);
  const src = await readFile(theme('sections', 'main-withdrawal.liquid'), 'utf8');
  assert.match(src, /Anwalt|anwaltlich/i);
  const ok = await renderPage('theme/templates/page.widerruf.json', { page: { title: 'Widerruf' }, form: { posted_successfully: true } });
  assert.match(text(main(ok)), /Wir haben deinen Widerruf erhalten\. Die Eingangsbestätigung schicken wir dir per E-Mail\./);
  assert.doesNotMatch(main(ok), /Widerruf bestätigen<\/button>/);
});

test('r2 password page: consent text with privacy link, success text, legal links in layout', async () => {
  const html = await renderPage('theme/templates/password.json', { shop: { name: 'Soapsister' } });
  const m = main(html);
  assert.match(text(m), /Wir schreiben dir, sobald der Shop öffnet, und danach mit dem Soapsister-Newsletter, wenn du das möchtest\. Bitte bestätige deine Anmeldung über den Link in unserer E-Mail\. Du kannst dich jederzeit abmelden\. Mehr dazu in der Datenschutzerklärung ?\./);
  assert.match(m, /<a [^>]*href="\/policies\/privacy-policy"[^>]*>Datenschutzerklärung<\/a>/);
  const ok = await renderPage('theme/templates/password.json', { shop: { name: 'Soapsister' }, form: { posted_successfully: true } });
  assert.match(text(main(ok)), /Fast geschafft\. Bitte bestätige deine Anmeldung über den Link in der E-Mail\./);
  const src = await readFile(theme('layout', 'password.liquid'), 'utf8');
  const liquid = new Liquid();
  liquid.registerFilter('asset_url', (f) => `/assets/${f}`);
  const layout = await liquid.parseAndRender(src, { content_for_header: '', content_for_layout: '', shop: { name: 'Soapsister' } });
  assert.match(layout, /href="\/policies\/legal-notice"/);
  assert.match(layout, /href="\/policies\/privacy-policy"/);
});

test('r2 register: privacy note, optional names, password hint; login guest label', async () => {
  const html = await renderPage('theme/templates/customers/register.json');
  const m = main(html);
  const t = text(m);
  assert.match(t, /Wir speichern deine Daten, damit du Bestellungen und Adressen verwalten kannst\. Mehr dazu in der Datenschutzerklärung ?\./);
  assert.match(m, /href="\/policies\/privacy-policy"/);
  assert.match(t, /Vorname \(optional\)/);
  assert.match(t, /Nachname \(optional\)/);
  assert.match(m, /<p [^>]*id="RegisterPasswordHint"[^>]*>Mindestens 5 Zeichen/);
  assert.match(m, /<input [^>]*id="RegisterPassword"[^>]*aria-describedby="RegisterPasswordHint"/);
  const src = await readFile(theme('sections', 'main-login.liquid'), 'utf8');
  assert.match(src, /Als Gast weiter/);
  assert.doesNotMatch(src, /Als Gast bestellen/);
});

test('r2 register errors mark only the failing field with its own message', async () => {
  const errors = Object.assign(['email'], { messages: { email: 'ist bereits vergeben.' }, translated_fields: { email: 'E-Mail' } });
  const html = await renderPage('theme/templates/customers/register.json', { form: { errors } });
  const m = main(html);
  assert.match(m, /<input [^>]*id="RegisterEmail"[^>]*aria-invalid="true"[^>]*aria-describedby="RegisterEmailError"/);
  assert.match(m, /<p [^>]*id="RegisterEmailError"[^>]*>Fehler: [^<]*ist bereits vergeben\./);
  assert.doesNotMatch(m, /<input [^>]*id="RegisterPassword"[^>]*aria-invalid/);
  assert.doesNotMatch(m, /<input [^>]*id="RegisterFirstName"[^>]*aria-invalid/);
  assert.match(m, /<script>[\s\S]*RegisterErrors[\s\S]*focus/);
  assertLabelled(html, 'register errors');
});

test('r2 addresses script is deferred, pages.css guards grids and inputs', async () => {
  const src = await readFile(theme('sections', 'main-addresses.liquid'), 'utf8');
  assert.match(src, /<script src="\{\{ 'shopify_common\.js' \| shopify_asset_url \}\}" defer><\/script>/);
  assert.doesNotMatch(src, /script_tag/);
  const css = await readFile(theme('assets', 'pages.css'), 'utf8');
  assert.doesNotMatch(css, /repeat\(12, 1fr\)/);
  assert.match(css, /\.cart__item\s*\{[^}]*minmax\(0, ?1fr\)/);
  assert.match(css, /\.page-input\s*\{[^}]*border:\s*2px solid var\(--muted\)/);
  assert.match(css, /\.page__title\s*\{[^}]*hyphens:\s*auto/);
  for (const f of (await readdir(theme('sections'))).filter((x) => x.startsWith('main-'))) {
    const s = await readFile(theme('sections', f), 'utf8');
    for (const alt of s.match(/alt="\{\{[^"]*\}\}"/g) || []) assert.match(alt, /\| escape/, `${f}: ${alt}`);
  }
});

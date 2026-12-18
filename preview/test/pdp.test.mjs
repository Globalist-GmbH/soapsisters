import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { renderPage, catalogue } from '../shopify.mjs';

const theme = new URL('../../theme/', import.meta.url);
const read = (p) => readFileSync(new URL(p, theme), 'utf8');
const text = (s) => s.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const main = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
// PDP agent r5: the product section (gallery + buy box) ends where the film section starts.
const buyBox = (html) => { const m = main(html); return m.slice(0, m.indexOf('id="shopify-section-film"')); };
const info = (html) => { const m = buyBox(html); return m.slice(m.indexOf('class="pdp__info"'), m.indexOf('class="pdp-sticky"')); };
const between = (html, from, to) => { const m = main(html); const i = m.indexOf(from); return m.slice(i, to ? m.indexOf(to, i) : undefined); };
const film = (html) => between(html, 'id="shopify-section-film"', 'id="shopify-section-set"');
const setSec = (html) => between(html, 'id="shopify-section-set"', 'id="shopify-section-faq"');
const css = () => read('assets/pdp.css').replace(/\/\*[\s\S]*?\*\//g, '');
const { products } = catalogue();
const page = (handle, extra = {}) => renderPage('theme/templates/product.json', { product: products[handle], template: { name: 'product' }, ...extra });

const lollipop = await page('duschmousse-lollipop');
const marshmallow = await page('duschmousse-marshmallow');
const coconut = await page('duschmousse-coconut');
const sponge = await page('netzschwamm-rosa');
const duck = await page('badeente-blau');

function assertLabelled(html, where) {
  const m = main(html);
  for (const c of m.match(/<(input|select|textarea)\b[^>]*>/g) || []) {
    if (/type="(hidden|submit)"/.test(c)) continue;
    const id = (c.match(/\sid="([^"]+)"/) || [])[1];
    assert.ok(id, `${where}: control without id: ${c}`);
    assert.match(m, new RegExp(`<label [^>]*for="${id}"`), `${where}: no label for ${id}`);
  }
  const ids = m.match(/\sid="[^"]+"/g) || [];
  assert.equal(new Set(ids).size, ids.length, `${where}: duplicate ids`);
}

test('pdp: every product page renders clean, labelled, with unique ids and one h1', async () => {
  for (const h of Object.keys(products)) {
    const html = await page(h);
    assert.doesNotMatch(html, /NaN|undefined|translation missing|Liquid error/, h);
    assert.equal((main(html).match(/<h1[\s>]/g) || []).length, 1, h);
    assertLabelled(html, h);
    const forms = main(html).match(/<form [^>]*>/g) || [];
    for (const f of forms) if (/action="\/cart\/add"/.test(f)) assert.match(f, /\sid="[^"]+"/, `${h}: add form without id`);
  }
});

// ---------- r5: one clear page order (client feedback 03.11.2026: "roter Faden", PDP "viel zu überladen") ----------

test('pdp r5: page order is gallery + buy box, film, set, FAQ and nothing else', () => {
  const tpl = JSON.parse(read('templates/product.json'));
  assert.deepEqual(tpl.order, ['main', 'film', 'set', 'faq']);
  assert.deepEqual(tpl.order.map((id) => tpl.sections[id].type), ['main-product', 'pdp-film', 'pdp-set', 'home-faq']);
  // removed: the claim band (decorative), the ingredients section (now an accordion), the step cards and the other-flavours row (the scent switch does that).
  for (const f of ['pdp-story', 'pdp-ingredients', 'pdp-howto', 'pdp-flavours']) assert.ok(!existsSync(new URL(`sections/${f}.liquid`, theme)), f);
  const m = main(lollipop);
  const at = (s) => m.indexOf(s);
  assert.ok(at('class="pdp__gallery"') < at('class="pdp__info"'));
  assert.ok(at('class="pdp__info"') < at('class="pdp-film'));
  assert.ok(at('class="pdp-film') < at('class="pdp-set'));
  assert.ok(at('class="pdp-set') < at('class="home-faq"'));
  assert.doesNotMatch(m, /pdp-story|pdp-flavours|pdp-ingredients|pdp-howto|pdp__jump/);
});

test('pdp r5: buy box holds name, one scent line, price with unit and tax, sizes, one add button, three trust lines', () => {
  const b = info(lollipop);
  assert.match(text(b.slice(b.indexOf("<h1"), b.indexOf("</h1>") + 5)), /^Duschmousse Lollipop$/);
  assert.equal((b.match(/class="pdp__scent t-subline"/g) || []).length, 1);
  assert.match(text(b), /Duftet nach Orange und Granatapfel/);
  // the lead sentence and the fact row are gone from the mousse buy box
  assert.doesNotMatch(b, /pdp__lead|pdp__facts|Mousse in Rosa|250 g<\/span> oder/);
  assert.match(text(b), /15,90 € \(63,60 € \/ kg\) inkl\. MwSt\., zzgl\. Versand/);
  // one add button, no quantity stepper
  assert.equal((b.match(/<button [^>]*type="submit"/g) || []).length, 1);
  assert.doesNotMatch(b, /data-qty|name="quantity"/);
  const trust = [...b.matchAll(/<li class="pdp__trust-item">([\s\S]*?)<\/li>/g)].map((x) => text(x[1]));
  assert.deepEqual(trust, ['Lieferzeit innerhalb Deutschlands 1 bis 3 Werktage mit DHL', 'Mit Aloe Vera und Mandelöl', 'Abgefüllt in Franken']);
  assert.match(b, /<ul class="pdp__trust t-micro" role="list">/);
});

test('pdp r5: never more than three trust lines, even with free shipping and a third fact', async () => {
  const html = await renderPage('preview/test/fixtures/pdp-r5-trust.json', { product: products['duschmousse-lollipop'], settings: { free_shipping_threshold: 39 } });
  assert.equal((info(html).match(/class="pdp__trust-item"/g) || []).length, 3);
  // the free shipping line sits in the Versand accordion
  assert.match(text(info(html)), /Versand und Rückgabe Gratisversand ab 39,00 €/);
});

test('pdp r5: accessories get one lead line and the size or weight as a trust line, no mousse facts', () => {
  for (const html of [sponge, duck]) {
    const t = text(info(html));
    assert.doesNotMatch(t, /Aloe|Franken|Fingerspitze|Nicht zum Verzehr|Duftet nach/);
    assert.doesNotMatch(info(html), /pdp-scents|<summary>Inhaltsstoffe/);
  }
  assert.match(text(info(sponge)), /Mit dem nassen Netzschwamm wird die Duschmousse zu Schaum\./);
  assert.match(text(info(duck)), /Die Badeente in der Farbe deiner Lieblingssorte\./);
  assert.match(info(sponge), /<li class="pdp__trust-item">Gewicht <span class="t-unit">60 g<\/span><\/li>/);
  assert.match(info(duck), /<li class="pdp__trust-item">Größe <span class="t-unit">6 x 6 x 4,5 cm<\/span><\/li>/);
});

test('pdp r5: size tiles show size, price and unit price, without value tags', () => {
  const m = info(lollipop);
  assert.match(text(m), /Größe 250 g 15,90 € \(63,60 € \/ kg\) 75 g 6,90 € \(92,00 € \/ kg\)/);
  assert.doesNotMatch(m, /pdp-sizes__tag|Günstiger pro|Zum Ausprobieren/);
  assert.match(m, /data-cents="1590"/);
  assert.match(m, /data-title="250 g"/);
});

test('pdp: price block has unit price and tax note, strike price only with a real compare price', async () => {
  const m = buyBox(lollipop);
  assert.match(m, /<s class="pdp__compare" data-compare hidden><\/s>/);
  const p = structuredClone(products['duschmousse-lollipop']);
  p.variants[0].compare_at_price = 1990;
  p.selected_or_first_available_variant = p.variants[0];
  const html = main(await renderPage('theme/templates/product.json', { product: p }));
  assert.match(html, /<s class="pdp__compare" data-compare><span class="visually-hidden">Vorher <\/span><span data-compare-amount>19,90 €<\/span><\/s>/);
});

test('pdp r5: the scent switch is three quiet chips with name and colour dot, current one marked', () => {
  const m = info(lollipop);
  assert.equal((m.match(/class="pdp-scents__tile /g) || []).length, 3);
  assert.match(m, /<a class="pdp-scents__tile pdp-scents__tile--pink" href="\/products\/duschmousse-lollipop" aria-current="page"><span class="pdp-scents__dot" aria-hidden="true"><\/span><span class="pdp-scents__name">Lollipop<\/span><\/a>/);
  assert.doesNotMatch(m, /pdp-scents__img|pdp-scents__note/);
});

test('pdp r5: everything else sits in calm accordions: Beschreibung, Anwendung, Inhaltsstoffe, Produktsicherheit, Versand und Rückgabe', async () => {
  const p = structuredClone(products['duschmousse-lollipop']);
  p.description = '<p>Weich.</p>';
  const html = await renderPage('theme/templates/product.json', { product: p });
  const sums = [...info(html).matchAll(/<summary>([^<]+)<\/summary>/g)].map((x) => x[1]);
  assert.deepEqual(sums, ['Beschreibung', 'Anwendung', 'Inhaltsstoffe', 'Produktsicherheit', 'Versand und Rückgabe']);
  const t = text(info(html));
  assert.match(t, /Anwendung Nimm eine Portion Mousse, schäum sie mit dem nassen Netzschwamm auf und spül sie ab\./);
  // full INCI per flavour from the datasheet until the metafield exists
  assert.match(t, /Inhaltsstoffe Aqua, Glycerin, Sorbitol, Sodium Cocoyl Isethionate, Disodium Lauryl Sulfosuccinate, Maris Sal[^]*CI 16255/);
  assert.match(text(info(marshmallow)), /Pinene, Coumarin, CI 42090/);
  assert.match(text(info(coconut)), /Alpha Isomethyl Ionone, Citrus Aurantium Peel Oil/);
  assert.doesNotMatch(info(lollipop), /Lauryl -Sulfosuccinate/);
  assert.match(t, /Produktsicherheit Nicht zum Verzehr geeignet\. Außerhalb der Reichweite von Kindern aufbewahren\./);
  assert.match(t, /Versand und Rückgabe Versandkosten und Zahlarten: Versand und Zahlung Widerruf: Widerrufsbelehrung/);
  assert.match(info(html), /<a href="\/policies\/shipping-policy">Versand und Zahlung<\/a>/);
  assert.match(info(html), /<a href="\/policies\/refund-policy">Widerrufsbelehrung<\/a>/);
  // the metafield wins and stands once
  p.metafields.soapsister.inci = { value: 'Aqua, Glycerin' };
  const own = main(await renderPage('theme/templates/product.json', { product: p }));
  assert.equal((own.match(/Aqua, Glycerin/g) || []).length, 1);
  // accessories: no Anwendung, no INCI, no safety without scent
  const s = [...info(sponge).matchAll(/<summary>([^<]+)<\/summary>/g)].map((x) => x[1]);
  assert.deepEqual(s.filter((x) => x !== 'Beschreibung'), ['Versand und Rückgabe']);
});

test('pdp r5: no fact is said twice on the page', () => {
  const t = text(main(lollipop));
  const once = (re, label) => assert.equal((t.match(re) || []).length, 1, label);
  once(/1 bis 3 Werktage/g, 'delivery time');
  once(/14 Tage Widerrufsrecht/g, 'withdrawal');
  once(/Mit Aloe Vera und Mandelöl/g, 'label claim');
  once(/Abgefüllt in Franken/g, 'filled in Franconia');
  once(/Nicht zum Verzehr/g, 'safety');
  assert.ok((t.match(/Together in care/gi) || []).length <= 1, 'the claim at most once (the claim band left the PDP)');
  assert.doesNotMatch(t, /96 %|natürliche Inhaltsstoffe|10 %/);
  assert.doesNotMatch(t, /Bestseller|Kundinnen lieben|Sterne|dermatologisch|getestet|zufriedene/i);
});

test('pdp: delivery line from the setting, free shipping only with a threshold, payment icons only from the shop', async () => {
  const t = text(buyBox(lollipop));
  assert.match(t, /Lieferzeit innerhalb Deutschlands 1 bis 3 Werktage mit DHL/);
  assert.doesNotMatch(t, /Gratisversand/);
  assert.doesNotMatch(buyBox(lollipop), /pdp__payments/);
  const html = buyBox(await page('duschmousse-lollipop', { settings: { free_shipping_threshold: 39 }, shop: { name: 'Soapsister', enabled_payment_types: ['paypal', 'visa'] } }));
  assert.match(text(html), /Gratisversand ab 39,00 €/);
  assert.match(html, /<ul class="pdp__payments" role="list" aria-label="Zahlarten"><li><svg class="pdp__payment-icon" data-payment="paypal"/);
});

test('pdp: proof slots stay empty until real data exists', async () => {
  assert.doesNotMatch(buyBox(lollipop), /pdp__rating|pdp__certificates|pdp__app/);
  const p = structuredClone(products['duschmousse-lollipop']);
  p.metafields.reviews = { rating: { value: { rating: 4.6, scale_max: 5 } }, rating_count: { value: 12 } };
  const html = buyBox(await renderPage('theme/templates/product.json', { product: p }));
  assert.match(text(html), /4\.6 von 5 \(12 Bewertungen\)/);
});

test('pdp r3 fix: GPSR launch checkpoint for the manufacturer stays', () => {
  const sec = read('sections/main-product.liquid');
  assert.match(sec, /GPSR Art\. 19\): soapsister\.hersteller füllen, sobald die Rechtsform geklärt ist/);
  assert.match(sec, /hersteller == blank and request\.design_mode/);
  assert.doesNotMatch(text(main(lollipop)), /Nur im Editor sichtbar/);
});

// ---------- gallery: the photo set without the set photo (it moved into the set section) ----------

test('pdp r5: gallery shows packshot, texture and hand; the set photo lives in the set section', () => {
  const m = buyBox(lollipop);
  assert.match(m, /<div class="pdp-gallery__track" id="ProductGallery-main" role="region" aria-label="Produktbilder" tabindex="0"/);
  const srcs = [...m.matchAll(/<img class="pdp-stage__photo[^"]*" src="\/assets\/([^"]+)"/g)].map((x) => x[1]);
  assert.deepEqual(srcs, ['photo-packshot-lollipop-1600.webp', 'photo-texture-lollipop-1600.webp', 'photo-hand-lollipop-1600.webp']);
  assert.match(m, /src="\/assets\/photo-packshot-lollipop-1600\.webp" srcset="\/assets\/photo-packshot-lollipop-800\.webp 800w, \/assets\/photo-packshot-lollipop-1600\.webp 1600w"[^>]*width="1600" height="2000" alt="Duschmousse Lollipop im 250-g-Tiegel auf einem rosa Schaumpodest"\s*fetchpriority="high"/);
  assert.match(m, /<span data-gallery-index>1<\/span> \/ 3/);
  assert.equal((m.match(/data-gallery-to="/g) || []).length, 3);
  assert.doesNotMatch(m, /photo-set-|pdp-set-stage|jar-cut-lollipop/);
  for (const f of srcs) assert.ok(readdirSync(new URL('assets/', theme)).includes(f), f);
});

test('pdp r5: accessory gallery is square: podium photo and bath tub', () => {
  const m = buyBox(duck);
  const srcs = [...m.matchAll(/<img class="pdp-stage__photo[^"]*" src="\/assets\/([^"]+)"/g)].map((x) => x[1]);
  assert.deepEqual(srcs, ['photo-thumb-ente-blau-800.webp', 'photo-tub-1800.webp']);
  assert.match(m, /class="pdp-gallery pdp-gallery--square pdp-gallery--multi"/);
  assert.match(m, /alt="Badeente blau auf einem flachen Podest"/);
});

test('pdp: without theme photos the gallery falls back to the product image and the set stage', async () => {
  const m = buyBox(await renderPage('preview/test/fixtures/pdp-no-photos.json', { product: products['duschmousse-lollipop'], template: { name: 'product' } }));
  assert.match(m, /<img class="pdp-stage__img" src="\/assets\/jar-cut-lollipop\.webp"[^>]*width="1200" height="963"[^>]*fetchpriority="high"/);
  assert.match(m, /<div class="pdp-set-stage" role="img" aria-label="Feelgood-Set in Rosa: Duschmousse Lollipop, Netzschwamm Rosa und Badeente Rosa">/);
  assert.match(m, /<span data-gallery-index>1<\/span> \/ 2/);
  assert.doesNotMatch(m, /photo-/);
});

test('pdp: gallery uses product.images when there is no media list', async () => {
  const p = { ...products['duschmousse-coconut'], images: [products['duschmousse-coconut'].featured_image, { id: 77, src: '/assets/swirl.png', width: 800, height: 600, alt: 'Textur' }] };
  const m = buyBox(await renderPage('theme/templates/product.json', { product: p }));
  assert.match(m, /data-media-id="77"/);
  assert.match(m, /alt="Textur"/);
  assert.match(m, /<span data-gallery-index>1<\/span> \/ 5/);
  assert.match(m, /data-media-id="77" data-slide="4"/);
});

test('pdp r6 fix: Shopify product videos never reach the gallery, the count only knows the pictures', async () => {
  // client decision 1: no video in the shop, also not from media uploaded in the Shopify admin
  assert.doesNotMatch(read('snippets/pdp-gallery.liquid'), /video_tag|external_video_tag|pdp-stage__video|pdp-stage--video/);
  assert.doesNotMatch(css(), /pdp-stage__video|\.pdp-stage video|\.pdp-stage iframe/);
  const img = (id, alt) => ({ id, media_type: 'image', alt, preview_image: { ...products['duschmousse-lollipop'].featured_image, id, alt } });
  const media = [img(81, 'Erstes Bild'), { id: 82, media_type: 'video', alt: 'Clip', preview_image: products['duschmousse-lollipop'].featured_image },
    { id: 83, media_type: 'external_video', alt: 'Youtube', preview_image: products['duschmousse-lollipop'].featured_image }, img(84, 'Zweites Bild')];
  const m = buyBox(await renderPage('preview/test/fixtures/pdp-no-photos.json', { product: { ...products['duschmousse-lollipop'], media }, template: { name: 'product' } }));
  assert.doesNotMatch(m, /data-media-id="8[23]"|<video|<iframe|Youtube|Clip/);
  assert.match(m, /data-media-id="81" data-slide="0" aria-label="Bild 1 von 3"/);
  assert.match(m, /data-media-id="84" data-slide="1" aria-label="Bild 2 von 3"/);
  assert.match(m, /data-gallery-to="1" aria-label="Bild 2 zeigen"/);
  assert.match(m, /<span data-gallery-index>1<\/span> \/ 3/);
  // only videos in the admin: the gallery falls back to the product image, not to an empty stage
  const v = buyBox(await renderPage('preview/test/fixtures/pdp-no-photos.json', { product: { ...products['duschmousse-lollipop'], media: [media[1]] }, template: { name: 'product' } }));
  assert.match(v, /<img class="pdp-stage__img" src="\/assets\/jar-cut-lollipop\.webp"/);
  assert.doesNotMatch(v, /data-media-id="82"/);
});

// ---------- film: a still sequence, no video (client decision 1, 03.11.2026) ----------
// PDP agent r6: the r5 tests that pinned the <video> player, the three clips and the "new film" setting were replaced by these.

const frames = (html) => [...film(html).matchAll(/<img class="pdp-film__still[^"]*" src="\/assets\/([^"]+)"/g)].map((x) => x[1]);

test('pdp r6: no video anywhere on the product page or in the pdp files', () => {
  const files = ['sections/main-product.liquid', 'templates/product.json', 'assets/pdp.css', 'assets/pdp.js',
    ...readdirSync(new URL('sections/', theme)).filter((f) => f.startsWith('pdp-')).map((f) => `sections/${f}`)];
  for (const f of files) assert.doesNotMatch(read(f), /<video|\.mp4|video_tag|data-clips|"type": "video"/i, f);
  for (const h of [lollipop, marshmallow, coconut, sponge, duck]) assert.doesNotMatch(main(h), /<video|\.mp4/);
  const schema = JSON.parse(read('sections/pdp-film.liquid').match(/\{% schema %\}([\s\S]*?)\{% endschema %\}/)[1]);
  const ids = [...schema.settings, ...schema.blocks.flatMap((b) => b.settings)].map((s) => s.id).filter(Boolean);
  for (const id of ids) assert.doesNotMatch(id, /film|clip|video|poster/, id);
});

test('pdp r6: "So fühlt es sich an" on pink pages is the three how-to stills with the three verbs as caption', () => {
  const f = film(lollipop);
  assert.match(f, /<section class="pdp-film pdp-film--pink" id="so-gehts" aria-labelledby="PdpFilm-film">/);
  assert.match(f, /<h2 class="section-head__title pdp-film__title" id="PdpFilm-film">So fühlt es sich an<\/h2>/);
  assert.match(f, /<p class="pdp-film__tip t-subline">Für den extra Fluff mit dem Schwamm aufschäumen<\/p>/);
  assert.deepEqual(frames(lollipop), ['photo-howto-1-1200.webp', 'photo-howto-2-1200.webp', 'photo-howto-3-1200.webp']);
  assert.deepEqual(frames(sponge), frames(lollipop), 'pink accessories get the pink sequence');
  // the first still is visible without JS, the others wait
  assert.match(f, /<img class="pdp-film__still is-current" src="\/assets\/photo-howto-1-1200\.webp" alt="[^"]+" width="1200" height="1500" loading="lazy" data-film-frame="0" data-film-step="0">/);
  assert.match(f, /<img class="pdp-film__still" src="\/assets\/photo-howto-3-1200\.webp" alt="[^"]+" width="1200" height="1500" loading="lazy" data-film-frame="2" data-film-step="2">/);
  assert.match(f, /<figure class="pdp-film__frame" data-film-root data-film-hold="\d{4}">/);
  // one pause control, hidden until the script runs the sequence
  assert.equal((f.match(/data-film-pause/g) || []).length, 1);
  assert.match(f, /<button class="pdp-film__pause button button--small button--outline" type="button" aria-pressed="false" aria-label="Bildfolge anhalten" data-film-pause hidden>/);
  // the verbs are one quiet caption track, every verb stays readable
  const cues = [...f.matchAll(/<li class="pdp-film__cue"[^>]*data-cue="(\d)"><span class="pdp-film__verb">([^<]+)<\/span><\/li>/g)].map((x) => [x[1], x[2]]);
  assert.deepEqual(cues, [['0', 'Nehmen'], ['1', 'Aufschäumen'], ['2', 'Abspülen']]);
  assert.match(f, /<ol class="pdp-film__track t-micro" role="list">/);
  assert.doesNotMatch(f, /data-at=|pdp-howto|<h3/);
});

test('pdp r6: blue and white pages never show pink; they run their own texture and hand photo, the last verb keeps the hand', () => {
  for (const [html, s] of [[marshmallow, 'marshmallow'], [coconut, 'coconut'], [duck, 'marshmallow']]) {
    const f = film(html);
    assert.doesNotMatch(f, /howto|lollipop|rosa/i);
    assert.deepEqual(frames(html), [`photo-texture-${s}-1600.webp`, `photo-hand-${s}-1600.webp`]);
    // Abspülen has no own photo in blue or white yet, so it stays on the hand photo
    assert.match(f, /data-film-step="1 2"/);
    assert.match(f, /Nehmen[\s\S]*Aufschäumen[\s\S]*Abspülen/);
  }
  assert.match(film(marshmallow), /pdp-film--blue/);
  assert.match(film(coconut), /pdp-film--grey/);
});

test('pdp r6: the sequence crossfades with a slow drift, only on screen, never with reduced motion, one pause with aria-pressed', () => {
  const js = read('assets/pdp.js');
  assert.match(js, /\[data-film-root\]/);
  assert.match(js, /prefers-reduced-motion: reduce/);
  assert.match(js, /still\.matches/);
  assert.match(js, /IntersectionObserver/);
  assert.match(js, /visibilitychange/);
  assert.match(js, /dataset\.filmHold/);
  assert.match(js, /setAttribute\('aria-pressed', String\(/);
  assert.doesNotMatch(js, /setAttribute\('aria-label'/);
  assert.doesNotMatch(js, /video|\.play\(\)|data-howto|data-qty/);
  const c = css();
  const rule = c.match(/\.pdp-film__pause \{([^}]*)\}/)[1];
  assert.match(rule, /width: 44px; height: 44px/);
  assert.doesNotMatch(rule, /border-radius|background|font|letter-spacing|text-transform/, 'the pause control is the one base button');
  assert.match(c, /\.pdp-film__still \{[^}]*opacity: 0;[^}]*transition: opacity/);
  assert.match(c, /\.pdp-film__still\.is-current \{[^}]*opacity: 1;/);
  assert.match(c, /@keyframes pdp-film-drift/);
  assert.match(c, /\.is-running \.pdp-film__still\.is-current[^{]*\{[^}]*animation: pdp-film-drift/);
  assert.match(c, /\.is-paused \.pdp-film__still \{[^}]*animation-play-state: paused/);
  assert.match(c, /\.pdp-film__cue\.is-current/);
  assert.match(c, /prefers-reduced-motion: reduce\)[^@]*\.pdp-film__cue \{ transition: none; \}/);
  assert.match(c, /prefers-reduced-motion: reduce\)[^@]*\.pdp-film__still \{[^}]*animation: none; transition: none;/);
});

// ---------- straight to checkout (client decision 4, 03.11.2026) ----------

test('pdp r6: under the add button a second button goes straight to checkout with the chosen size, no JS needed', () => {
  const b = info(lollipop);
  assert.match(b, /<button class="button pdp__add" type="submit" data-add>In den Warenkorb<\/button>\s*<a class="button button--outline pdp__checkout" href="\/cart\/101:1" data-checkout>Direkt zur Kasse<\/a>/);
  assert.match(info(sponge), /<a class="button button--outline pdp__checkout" href="\/cart\/401:1" data-checkout>Direkt zur Kasse<\/a>/);
  // the variant in the URL wins, like the add form
  const p = structuredClone(products['duschmousse-lollipop']);
  p.selected_or_first_available_variant = p.variants[1];
  return renderPage('theme/templates/product.json', { product: p }).then((html) => {
    assert.match(info(html), /href="\/cart\/102:1" data-checkout>/);
  });
});

test('pdp r6: the checkout button follows the size and leaves with an unavailable size', () => {
  const js = read('assets/pdp.js');
  assert.match(js, /\[data-checkout\]/);
  assert.match(js, /`\/cart\/\$\{input\.value\}:1`/);
  assert.match(js, /checkout\.hidden = !ok/);
  // outline in the page ink, the one base button style
  const c = css();
  assert.match(c, /\.pdp \{ --btn-line: var\(--p-ink\); \}/);
  assert.match(c, /\.pdp__checkout \{ width: 100%; \}/);
});

test('pdp r6 fix: with something already in the cart, Direkt zur Kasse adds the size and opens the full checkout', () => {
  // the permalink /cart/<id>:1 replaces the cart at checkout, so it is only the way for an empty cart and without JS
  const js = read('assets/pdp.js');
  const block = js.slice(js.indexOf('// Direkt zur Kasse:'), js.indexOf('// Sticky bar:'));
  assert.ok(block.length > 0, 'own checkout handler');
  assert.match(block, /addEventListener\('click'/);
  assert.match(block, /preventDefault\(\)/);
  assert.match(block, /fetch\('\/cart\.js'/);
  assert.match(block, /item_count/);
  assert.match(block, /fetch\('\/cart\/add\.js'/);
  assert.match(block, /window\.location\.assign\('\/checkout'\)/);
  // an empty cart, or a failed lookup, keeps the permalink of the link itself
  assert.match(block, /window\.location\.assign\(link\.href\)/);
  // a size that is already in the cart is not doubled
  assert.match(block, /variant_id/);
});

test('pdp r6: the sticky bar carries the checkout button where there is room, phones keep one button', () => {
  const m = main(lollipop);
  assert.match(m, /<a class="button button--small button--outline pdp-sticky__checkout" href="\/cart\/101:1" data-checkout>Direkt zur Kasse<\/a>/);
  assert.match(css(), /@media \(max-width: 600px\) \{[^@]*\.pdp-sticky__checkout \{ display: none; \}/);
});

test('pdp r6: the express buttons (Shop Pay, PayPal, Apple Pay) sit behind a setting that is off by default', async () => {
  const schema = JSON.parse(read('sections/main-product.liquid').match(/\{% schema %\}([\s\S]*?)\{% endschema %\}/)[1]);
  const s = schema.settings.find((x) => x.id === 'show_payment_button');
  assert.equal(s.default, false);
  assert.match(s.label + s.info, /Shop Pay/);
  assert.match(s.label + s.info, /PayPal/);
  assert.match(s.label + s.info, /Apple Pay/);
  assert.match(s.info, /Vorschau/);
  assert.doesNotMatch(info(lollipop), /pdp__express/);
  assert.match(read('sections/main-product.liquid'), /pdp__checkout[^>]*>Direkt zur Kasse<\/a>[\s\S]*\{\{ form \| payment_button \}\}/);
});

test('pdp r6: sizes read like the homepage cards: "250 g | 15,90 € (63,60 € / kg)" as one row each', () => {
  const m = info(lollipop);
  assert.match(m, /<label class="pdp-sizes__tile" for="Variant-main-101"><span class="pdp-sizes__name">250 g<\/span><span class="pdp-sizes__price">15,90 €<\/span> <span class="unit-price">\(63,60 € \/ kg\)<\/span><\/label>/);
  assert.match(m, /<label class="pdp-sizes__tile" for="Variant-main-102"><span class="pdp-sizes__name">75 g<\/span><span class="pdp-sizes__price">6,90 €<\/span> <span class="unit-price">\(92,00 € \/ kg\)<\/span><\/label>/);
  const c = css();
  // the bar is drawn, screen readers skip it
  assert.match(c, /\.pdp-sizes__name::after \{[^}]*content: '\|' \/ '';/);
  assert.match(c, /\.pdp-sizes__grid \{[^}]*grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(c, /\.pdp-sizes__tile \{[^}]*min-height: 56px/);
});

// ---------- set: once, with the colour world photo ----------

test('pdp r5: one set offer on the page, in its own section with the photo of the flavour world', () => {
  const m = main(lollipop);
  assert.equal((m.match(/data-pdp-bundle/g) || []).length, 1);
  assert.equal((text(m).match(/Feelgood-Set in Rosa/g) || []).length, 1);
  const s = setSec(lollipop);
  assert.match(s, /<section class="pdp-set pdp-set--pink pdp-set--photo" aria-labelledby="PdpBundle-set-title">/);
  assert.match(s, /<img class="pdp-set__photo" src="\/assets\/photo-set-lollipop-1600\.webp" srcset="\/assets\/photo-set-lollipop-800\.webp 800w, \/assets\/photo-set-lollipop-1600\.webp 1600w"[^>]*alt="Feelgood-Set Lollipop: Tiegel, rosa Badeente und rosa Netzschwamm auf drei rosa Podesten" width="1600" height="2000" loading="lazy">/);
  // the photo shows all three, so the thumbnail lineup is gone
  assert.doesNotMatch(s, /pdp-bundle__lineup/);
  assert.match(setSec(duck), /photo-set-marshmallow-1600\.webp/);
  assert.match(setSec(coconut), /photo-set-coconut-1600\.webp/);
});

test('pdp: set block posts gapless items[n], base follows the current variant, total is the real sum', () => {
  const set = setSec(lollipop);
  assert.match(set, /<form [^>]*action="\/cart\/add"[^>]*id="PdpBundle-set"|<form [^>]*id="PdpBundle-set"[^>]*action="\/cart\/add"/);
  const names = [...set.matchAll(/name="(items\[\d+\]\[(?:id|quantity)\])"/g)].map((x) => x[1]);
  assert.deepEqual(names, ['items[0][id]', 'items[0][quantity]', 'items[1][id]', 'items[1][quantity]', 'items[2][id]', 'items[2][quantity]']);
  assert.match(set, /data-bundle-base data-price="1590"/);
  assert.match(text(set), /Zusammen 26,70 € inkl\. MwSt\., zzgl\. Versand/);
  assert.match(text(set), /Duschmousse Lollipop 250 g Ist immer dabei 15,90 € \(63,60 € \/ kg\)/);
  assert.match(set, /data-pdp-bundle data-base-variants="101,102" data-label="Set in den Warenkorb" data-label-without="Schwamm und Ente dazu"/);
  const js = read('assets/pdp.js');
  assert.match(js, /\/cart\.js/);
  assert.match(js, /baseInCart \? bundle\.dataset\.labelWithout : bundle\.dataset\.label/);
  assert.match(js, /let n = useBase \? 1 : 0;/);
  assert.match(js, /document\.querySelector\('\[data-pdp-bundle\]'\)/, 'the set lives in its own section, so it is found on the page');
});

test('pdp: accessory page offers the mousse and the other accessory in the same colour', () => {
  const m = setSec(sponge);
  assert.match(text(m), /Passt dazu/);
  assert.match(m, /name="items\[0\]\[id\]" value="401"/);
  assert.match(m, /name="items\[1\]\[id\]" value="101"/);
  assert.match(m, /name="items\[2\]\[id\]" value="501"/);
  assert.match(text(m), /Zusammen 26,70 €/);
  assert.match(m, /data-label-without="Mousse und Ente dazu"/);
  assert.match(setSec(duck), /value="503"[\s\S]*value="301"[\s\S]*value="403"/);
});

test('pdp: set total is written like on home: micro label Zusammen, uppercase subline', () => {
  assert.match(setSec(lollipop), /<p class="pdp-bundle__total t-subline t-bold" aria-live="polite" aria-atomic="true"><span>Zusammen<\/span> <strong data-bundle-total>26,70 €<\/strong><\/p>/);
});

// ---------- FAQ ----------

test('pdp r5: FAQ asks only what the accordions do not answer, schema lists exactly the visible questions', () => {
  const m = main(lollipop);
  const faq = JSON.parse(m.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"FAQPage"[\s\S]*?)<\/script>/)[1]);
  const visible = [...m.matchAll(/<h3 class="home-acc__q">([^<]+)<\/h3>/g)].map((x) => x[1]);
  assert.deepEqual(faq.mainEntity.map((q) => q.name), visible);
  assert.deepEqual(visible, ['Welche Größe soll ich nehmen?', 'Wonach duften die Sorten?', 'Kann ich etwas zurückschicken?']);
  // scents exactly as on the datasheet (facts.md)
  assert.match(text(m), /Lollipop duftet nach Orange und Granatapfel, Coconut nach Kokos und Marshmallow nach Buttermilch\./);
  assert.match(m, /<section class="home-faq" id="fragen"/);
});

// ---------- sticky bar ----------

test('pdp r5: sticky bar is slim: small button with size and price, unit price and tax note stay (PAngV)', () => {
  assert.match(main(lollipop), /<span data-sticky-label><span class="t-unit">250 g<\/span> in den Warenkorb<\/span>,&nbsp;<span data-sticky-price>15,90 €<\/span>/);
  assert.match(main(sponge), /<span data-sticky-label>In den Warenkorb<\/span>,&nbsp;<span data-sticky-price>4,90 €<\/span>/);
  assert.match(main(lollipop), /<span class="pdp-sticky__unit"><span data-sticky-unit>\(63,60 € \/ kg\)<\/span> <span class="pdp-sticky__tax">inkl\. MwSt\., zzgl\. Versand<\/span><\/span>/);
  assert.match(main(lollipop), /<button class="button button--small pdp-sticky__button" type="submit" form="ProductForm-main"/);
  const c = css();
  assert.match(c, /\.pdp-sticky \{[^}]*padding: 8px var\(--gutter\)/);
  assert.match(c, /prefers-reduced-motion: reduce\)\s*\{[^}]*\.pdp-sticky, \.pdp-sticky\.is-visible \{ transition: none; \}/);
  assert.match(c, /\.pdp-sticky \[data-sticky-price\] \{[^}]*white-space: nowrap/);
  assert.match(read('assets/pdp.js'), /shopify-section-footer/);
});

// ---------- CI rules ----------

test('pdp: no em or en dash in any pdp file or on the page', () => {
  const files = ['sections/main-product.liquid', 'templates/product.json', 'assets/pdp.css', 'assets/pdp.js',
    ...readdirSync(new URL('sections/', theme)).filter((f) => f.startsWith('pdp-')).map((f) => `sections/${f}`),
    ...readdirSync(new URL('snippets/', theme)).filter((f) => f.startsWith('pdp-')).map((f) => `snippets/${f}`)];
  for (const f of files) assert.doesNotMatch(read(f), /[–—]/, f);
  for (const h of [lollipop, sponge]) assert.doesNotMatch(main(h), /[–—]/);
});

test('pdp: css uses only CI colour tokens, no gradients, no own type families, open headline tracking', () => {
  const c = css();
  assert.doesNotMatch(c, /#[0-9a-f]{3,8}\b/i, 'no hex colours');
  assert.doesNotMatch(c, /rgba?\(|hsla?\(/, 'no rgb colours');
  assert.doesNotMatch(c, /gradient\(/, 'no gradients');
  assert.doesNotMatch(c, /letter-spacing:\s*-/, 'no negative tracking');
  assert.doesNotMatch(c, /font-size: \d+px/, 'type sizes only from tokens');
  for (const m of c.matchAll(/font-family:\s*([^;]+);/g)) assert.match(m[1], /^var\(--font-(display|text)\)$/, m[1]);
  for (const m of c.matchAll(/font-weight:\s*([^;]+);/g)) assert.match(m[1], /^var\(--weight-(display|text|bold)\)$/, m[1]);
  assert.match(c, /\.pdp__name \{[^}]*letter-spacing: var\(--track-display\)/);
  assert.match(c, /\.pdp__name \{[^}]*hyphens: manual;/);
  assert.match(c, /\.pdp__title \{[^}]*container-type: inline-size/);
  assert.match(c, /\.pdp__name \{ font-size: min\(var\(--step-headline\), \d+cqi\); \}/);
  assert.match(c, /\.pdp-bundle__title \{[^}]*letter-spacing: var\(--track-display\)/);
});

test('pdp: flavour pairs: coconut ink, marshmallow navy, lollipop plum; the shared FAQ takes the page colour', () => {
  const c = css();
  assert.match(c, /\.pdp--grey,[^{]*\{[^}]*--p-head: var\(--ink\)/);
  assert.match(c, /\.pdp--blue,[^{]*\{[^}]*--p-head: var\(--navy\)/);
  assert.match(c, /\.pdp--pink,[^{]*\{[^}]*--p-head: var\(--plum\)/);
  assert.match(c, /\.pdp, \.pdp-bundle \{ --btn-bg: var\(--p-ink\); \}/);
  assert.match(c, /body:has\(\.pdp--blue\) \{ --faq-head: var\(--navy\); \}/);
  assert.match(c, /body:has\(\.pdp--grey\) \{ --faq-head: var\(--ink\); \}/);
  assert.doesNotMatch(c, /\.home-head__title|\.home-faq__title|\.home-acc/);
  for (const sel of ['pdp__add', 'pdp-bundle__add', 'pdp-sticky__button', 'pdp-film__pause']) {
    for (const m of c.matchAll(new RegExp(`\\.${sel}[^{,]*\\{([^}]*)\\}`, 'g'))) {
      assert.doesNotMatch(m[1], /font-size|letter-spacing|text-transform|font-family|background|min-height/, `${sel}: ${m[1]}`);
    }
  }
  assert.match(buyBox(lollipop), /<button class="button pdp__add" type="submit" data-add>/);
});

test('pdp: sizes on the buy button and in trust lines keep lower-case units', () => {
  const js = read('assets/pdp.js');
  assert.match(js, /unit\.className = 't-unit'/);
  assert.match(js, /label\.append\(unit, ' in den Warenkorb'\)/);
  assert.match(css(), /\.pdp-sticky__unit \{[^}]*font-size: var\(--step-small\)/);
});

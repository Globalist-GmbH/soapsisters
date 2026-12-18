import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { renderPage } from '../shopify.mjs';

const html = await renderPage('theme/templates/index.buehne.json');
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const section = (cls) => {
  const i = html.indexOf(`<section class="${cls}`);
  return i < 0 ? '' : html.slice(i, html.indexOf('</section>', i));
};
const sectionsDir = new URL('../../theme/sections/', import.meta.url);
const assetsDir = new URL('../../theme/assets/', import.meta.url);
const homeFiles = readdirSync(sectionsDir).filter((f) => f.startsWith('home-'));
const tpl = JSON.parse(readFileSync(new URL('../../theme/templates/index.buehne.json', import.meta.url), 'utf8'));
const css = readFileSync(new URL('home.css', assetsDir), 'utf8');
const js = readFileSync(new URL('home.js', assetsDir), 'utf8');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));


// Round 5, client feedback 03.11.2026: "Die ganze Seite muss einen besseren roten Faden haben."
// One story: hero, Sorten, So fühlt es sich an (film), Feelgood-Set, Galerie, Marke, Fragen, Newsletter.
// Removed on purpose (tests that pinned them are replaced here): facts strip (duplicate fact row),
// together band (repeats the hero claim), the three step cards (now one film), ingredients (INCI stays on every PDP),
// the empty reviews slot in the template (the section file and its fixture test stay).
test('home r5: the red thread order is hero, sorten, film, set, gallery, brand, faq, newsletter', () => {
  const types = tpl.order.map((id) => tpl.sections[id].type);
  assert.deepEqual(types, ['hero-stage', 'home-shop', 'home-film', 'home-set', 'home-gallery', 'home-brand', 'home-faq', 'signup']);
  const at = (needle) => html.indexOf(needle);
  const ids = ['sorten', 'so-gehts', 'zubehoer', 'galerie', 'ueber-uns', 'fragen', 'newsletter'];
  for (const id of ids) assert.ok(at(`id="${id}"`) > -1, id);
  for (let k = 1; k < ids.length; k += 1) assert.ok(at(`id="${ids[k - 1]}"`) < at(`id="${ids[k]}"`), `${ids[k - 1]} before ${ids[k]}`);
  for (const gone of ['home-facts', 'home-together', 'home-howto', 'home-ingredients', 'home-reviews']) assert.doesNotMatch(main, new RegExp(`class="${gone}`), gone);
});

test('home r5: step 2 is the section #sorten, old nav anchors still land (#shop, #so-gehts, #zubehoer, #ueber-uns)', () => {
  assert.match(html, /<section class="shop home-shop[^"]*" id="sorten"/);
  assert.match(section('shop home-shop'), /<span class="home-anchor" id="shop" aria-hidden="true"><\/span>/, 'header link /#shop keeps working');
  assert.match(html, /<section class="home-film[^"]*" id="so-gehts"/);
  assert.match(html, /<section class="home-set[^"]*" id="zubehoer"/);
  assert.match(html, /<section class="home-gallery[^"]*" id="galerie"/);
  assert.match(html, /<section class="home-brand[^"]*" id="ueber-uns"/);
  assert.match(css.replace(/\/\*[\s\S]*?\*\//g, ''), /\.home-anchor \{[^}]*display: block;[^}]*scroll-margin-top/);
});

const homeSections = () => ['shop home-shop', 'home-film', 'home-set', 'home-gallery', 'home-brand', 'home-faq'].map((c) => [c, section(c)]);

test('home r5: one heading pattern, headline plus at most one subline, no eyebrows, one h2 per section', () => {
  assert.doesNotMatch(main, /home-head__eyebrow/);
  for (const [c, s] of homeSections()) {
    assert.ok(s, c);
    assert.equal((s.match(/<h2 /g) || []).length, 1, c);
    assert.match(s, /<h2 class="home-head__title[^"]*t-headline"/, c);
    const head = s.slice(s.indexOf('<div class="home-head'), s.indexOf('</div>', s.indexOf('<div class="home-head')));
    assert.ok(head, c);
    assert.ok((head.match(/class="home-head__text t-subline"/g) || []).length <= 1, c);
    assert.doesNotMatch(head, /t-body"/, `${c}: the lead under a headline is the subline role`);
  }
});

test('home r5: one section rhythm on a calm coconut ground, same padding and gutter everywhere', () => {
  for (const [c, s] of homeSections()) {
    if (c !== 'home-faq') assert.match(s.slice(0, s.indexOf('>')), /home-section/, `${c} uses the one section frame`);
    assert.doesNotMatch(s.slice(0, s.indexOf('>')), /home-section--white/, `${c} sits on coconut`);
  }
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.home-section \{[^}]*padding: var\(--section-pad\) var\(--gutter\) 0;[^}]*background: var\(--bg\)/, "top padding only: one --section-pad between any two sections");
  assert.match(rules, /\.home-head \{[^}]*margin-bottom: var\(--home-head-gap\)/);
  assert.doesNotMatch(rules, /\.home-section--white/);
  assert.match(rules, /\.home-faq \{[^}]*padding: var\(--section-pad\) var\(--gutter\);[^}]*background: var\(--bg\)/, 'the shared faq keeps the same frame (its class is pinned by the PDP tests)');
});

test('home r5: max one primary button per section (cards: one each, set: one per colour)', () => {
  const primary = (s) => (s.match(/<(a|button) class="button(?: [a-z-]+__[a-z-]+)?"/g) || []).length;
  assert.equal(primary(section('home-film')), 0, 'the pause control is not a primary button');
  assert.equal(primary(section('home-gallery')), 0);
  assert.equal(primary(section('home-brand')), 0);
  assert.equal(primary(section('home-faq')), 0);
  for (const p of section('home-set').split('data-home-panel').slice(1)) assert.equal(primary(p), 1);
  const cards = section('shop home-shop').split('<article').slice(1);
  for (const c of cards) assert.equal(primary(c), 1);
  assert.doesNotMatch(section('home-film'), /class="button(?! button--small button--outline home-film__pause)/);
});

test('home r5: each section ends with a quiet line into the next', () => {
  const last = (s) => { const m = [...s.matchAll(/<p class="home-next t-body"><a class="text-link" href="#([a-z-]+)">([^<]+)<\/a><\/p>/g)]; return m.length ? m[m.length - 1] : null; };
  const want = [['shop home-shop', 'so-gehts'], ['home-film', 'zubehoer'], ['home-set', 'galerie'], ['home-gallery', 'ueber-uns'], ['home-brand', 'fragen']];
  for (const [c, target] of want) {
    const s = section(c);
    const m = last(s);
    assert.ok(m, c);
    assert.equal(m[1], target, c);
    assert.ok(s.trimEnd().endsWith(m[0]) || s.slice(s.lastIndexOf(m[0]) + m[0].length).replace(/<\/div>|\s/g, '') === '', `${c}: the lead-in is the last line`);
  }
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.home-next \.text-link \{[^}]*min-height: 44px/);
});

test('home r5: the claim and the key facts are said once, never repeated below the hero', () => {
  const below = text(main.slice(main.indexOf('<section class="shop home-shop')));
  assert.doesNotMatch(below, /Together in care/i, 'the hero carries the claim');
  assert.equal((below.match(/For skin, soul and sisterhood/g) || []).length, 1, 'once, in the brand block');
  assert.doesNotMatch(below, /96 %|natürliche Inhaltsstoffe|Franken|Aloe Vera/);
  assert.ok((below.match(/Feelgood-Set/g) || []).length <= 3);
});

// Round 6, client decision 03.11.2026: no video anywhere in the shop, only images plus motion.
// "So fühlt es sich an" is a still sequence: Nehmen, Aufschäumen, Abspülen as photos with a soft crossfade and a slow drift,
// the three verbs as a quiet caption synced to the image, one pause control. Replaces the round 5 video player tests.
test('home r6: so fühlt es sich an is a still sequence of three photos, the verbs as caption, one pause control, no video', () => {
  const s = section('home-film');
  const t = text(s);
  assert.match(s, /<h2 class="home-head__title t-headline"[^>]*>So fühlt es sich an<\/h2>/);
  assert.doesNotMatch(s, /<video|<source|\.mp4|data-film-src/i, 'no video');
  const stills = [...s.matchAll(/<img class="home-film__still"[^>]*>/g)].map((m) => m[0]);
  assert.equal(stills.length, 3);
  for (const [i, n] of [1, 2, 3].entries()) {
    assert.match(stills[i], new RegExp(`src="/assets/photo-howto-${n}-1200\\.webp"`));
    assert.match(stills[i], /width="1200" height="1500"/);
    assert.match(stills[i], /alt=""/);
    assert.match(stills[i], /data-film-still/);
  }
  assert.match(stills[0], /data-active/, 'without JS the first still shows');
  assert.ok(!/data-active/.test(stills[1]) && !/data-active/.test(stills[2]));
  assert.match(s, /<div class="home-film__media" aria-hidden="true">/, 'the verbs and the sentence carry the meaning');
  const steps = [...s.matchAll(/<li class="home-film__step" data-film-step[^>]*>([\s\S]*?)<\/li>/g)];
  assert.deepEqual(steps.map((m) => text(m[1])), ['Nehmen', 'Aufschäumen', 'Abspülen']);
  assert.match(s, /<ol class="home-film__track t-micro t-bold"/);
  assert.doesNotMatch(s, /home-howto__step|<article/, 'not three cards');
  assert.equal((s.match(/data-home-pause/g) || []).length, 1, 'one pause control');
  assert.match(s, /<button class="button button--small button--outline home-film__pause" type="button" aria-pressed="false" data-home-pause hidden><span class="home-film__pause-icon" aria-hidden="true"><\/span><span class="visually-hidden">Bildfolge anhalten<\/span><\/button>/);
  assert.equal((s.match(/class="home-head__text t-subline"/g) || []).length, 1, 'one sentence');
  assert.match(t, /Netzschwamm/);
  assert.match(s, /href="#zubehoer"/);
});

test('home r6: no video, video setting or mp4 reference in the home sections, templates or home assets', () => {
  const files = [...homeFiles.map((f) => new URL(f, sectionsDir)), new URL('home.js', assetsDir), new URL('home.css', assetsDir),
    new URL('../../theme/templates/index.buehne.json', import.meta.url), new URL('../../theme/templates/index.json', import.meta.url)];
  for (const f of files) {
    let src = readFileSync(f, 'utf8');
    if (f.pathname.endsWith('index.buehne.json')) { const j = JSON.parse(src); delete j.sections.hero2; src = JSON.stringify(j); }
    assert.doesNotMatch(src, /<video|\.mp4|"id": "(video|film|film_poster)"|"video"\s*:|data-home-film-video/i, f.pathname);
  }
  const film = tpl.sections.film;
  assert.deepEqual(film.block_order.map((k) => film.blocks[k].settings.image), ['photo-howto-1-1200.webp', 'photo-howto-2-1200.webp', 'photo-howto-3-1200.webp']);
});

test('home r6: stills crossfade with a slow drift, captions follow, pause control and reduced motion show the first still', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.home-film__still \{[^}]*position: absolute;[^}]*opacity: 0;[^}]*transition: opacity/);
  assert.match(rules, /\.home-film__still\[data-active\] \{[^}]*opacity: 1/);
  assert.match(rules, /@keyframes home-film-drift/);
  assert.match(rules, /\.home-film__player\[data-paused\] \.home-film__still \{[^}]*animation-play-state: paused/);
  const reduced = rules.slice(rules.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced, /\.home-film__still \{[^}]*animation: none/);
  assert.match(rules, /\.home-film__pause \{[^}]*width: 44px/);

  const make = (reduced) => {
    const el = () => { const flags = new Set(); return { flags, toggleAttribute: (k, on) => { if (on) flags.add(k); else flags.delete(k); } }; };
    const stills = [el(), el(), el()];
    const steps = [el(), el(), el()];
    const btnAttrs = {};
    let click = null;
    const btn = { hidden: true, setAttribute: (k, v) => { btnAttrs[k] = v; }, querySelector: () => ({ textContent: 'Bildfolge anhalten' }), addEventListener: (t, fn) => { if (t === 'click') click = fn; } };
    const rootFlags = new Set();
    const root = { dataset: {}, toggleAttribute: (k, on) => { if (on) rootFlags.add(k); else rootFlags.delete(k); }, querySelector: (q) => (q === '[data-home-pause]' ? btn : null), querySelectorAll: (q) => (q === '[data-film-still]' ? stills : q === '[data-film-step]' ? steps : []) };
    let io = null;
    class IO { constructor(fn) { io = fn; } observe() {} }
    const timers = [];
    const win = { fetch: false, matchMedia: () => ({ matches: reduced }), IntersectionObserver: IO, setInterval: (fn) => { timers.push(fn); return timers.length; }, clearInterval: (id) => { timers[id - 1] = null; } };
    const doc = { querySelectorAll: (q) => (q === '[data-home-film]' ? [root] : []), getElementById: () => null, addEventListener: () => {} };
    new Function('document', 'window', 'navigator', 'fetch', 'Intl', 'IntersectionObserver', 'setInterval', 'clearInterval', js)(doc, win, {}, () => Promise.resolve(), Intl, IO, win.setInterval, win.clearInterval);
    const tick = () => timers.filter(Boolean).forEach((fn) => fn());
    return { stills, steps, btn, btnAttrs, rootFlags, timers, tick, show: (on) => io && io([{ target: root, isIntersecting: on }]), click: () => click && click() };
  };
  const m = make(false);
  assert.equal(m.btn.hidden, false, 'the pause control shows with JS');
  m.show(true);
  assert.ok(m.stills[0].flags.has('data-active') && m.steps[0].flags.has('data-active'));
  m.tick();
  assert.ok(m.stills[1].flags.has('data-active') && !m.stills[0].flags.has('data-active'), 'crossfade to Aufschäumen');
  assert.ok(m.steps[1].flags.has('data-active') && !m.steps[0].flags.has('data-active'), 'the caption follows the image');
  m.tick(); m.tick();
  assert.ok(m.stills[0].flags.has('data-active'), 'after Abspülen it starts again');
  m.click();
  assert.equal(m.btnAttrs['aria-pressed'], 'true');
  assert.ok(m.rootFlags.has('data-paused'));
  m.tick();
  assert.ok(m.stills[0].flags.has('data-active'), 'stays on the image while paused');
  m.show(false); m.show(true); m.tick();
  assert.ok(m.stills[0].flags.has('data-active'), 'stays paused after the visitor paused it');
  m.click();
  assert.equal(m.btnAttrs['aria-pressed'], 'false');
  m.tick();
  assert.ok(m.stills[1].flags.has('data-active'));
  const still = make(true);
  still.show(true);
  still.tick();
  assert.equal(still.timers.length, 0, 'reduced motion: no cycling');
  assert.equal(still.btn.hidden, true, 'reduced motion: nothing to pause');
});

// Round 5: "Zu jeder Farbe ein passendes Hintergrund-Setting, am besten ein Bild."
test('home r5: feelgood set shows photo-set-<sorte> per colour tab and a slim buy box with parts, total, unit price, tax note, one button', () => {
  const s = section('home-set');
  assert.match(s, /<h2 class="home-head__title t-headline"[^>]*>Das Feelgood-Set<\/h2>/);
  assert.match(s, /data-home-tablist[^>]*hidden/);
  assert.equal((s.match(/data-home-tab="/g) || []).length, 3);
  const panels = s.split('data-home-panel').slice(1);
  assert.equal(panels.length, 3);
  for (const [i, h] of ['lollipop', 'coconut', 'marshmallow'].entries()) {
    assert.match(panels[i], new RegExp(`<img class="home-set__photo" src="/assets/photo-set-${h}-800\\.webp" srcset="/assets/photo-set-${h}-800\\.webp 800w, /assets/photo-set-${h}-1600\\.webp 1600w"[^>]*alt="Feelgood-Set [A-Z][a-z]+: Tiegel, [^"]+Podesten"[^>]*width="1600" height="2000" loading="lazy"`));
  }
  assert.doesNotMatch(s, /cut-|home-set__sum|home-set__plus|<figure/, 'no cutouts on white any more');
  const pink = panels[0];
  assert.equal((pink.match(/<li>/g) || []).length, 3);
  assert.match(text(pink), /Duschmousse Lollipop 250 g 15,90 €/);
  assert.match(text(pink), /Zusammen 26,70 €/);
  assert.match(text(pink), /darin Duschmousse Lollipop 250 g: \(63,60 € \/ kg\)/);
  assert.match(pink, /class="tax-note"/);
  assert.match(pink, /Set in den Warenkorb/);
  assert.match(pink, /name="items\[0\]\[id\]" value="101"/);
  assert.match(pink, /name="items\[1\]\[id\]" value="401"/);
  assert.match(pink, /name="items\[2\]\[id\]" value="501"/);
  assert.match(panels[2], /name="items\[1\]\[id\]" value="403"/);
  assert.doesNotMatch(s, /home-set__note/, 'no set advantage without a merchant setting');
  assert.doesNotMatch(s, /statt|<s>|<del>/, 'no invented strike price');
  for (const n of ['Lollipop', 'Coconut', 'Marshmallow']) assert.match(s, new RegExp(`id="HomeSet-set-${n.toLowerCase()}"`));
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.home-set__buy \{[^}]*background: var\(--white\)/, 'slim white box, the photo carries the colour');
});

// Round 5: "Hier ein Bildraster wie eine angeordnete Galerie."
test('home r5: gallery is an arranged grid of 6 to 8 brand-world photos, varied sizes on a strict grid, real alt texts, lazy', () => {
  const s = section('home-gallery');
  const items = [...s.matchAll(/<li class="home-gallery__item home-gallery__item--(wide|tall)"[^>]*>([\s\S]*?)<\/li>/g)];
  assert.ok(items.length >= 6 && items.length <= 8, `${items.length} photos`);
  assert.ok(items.some((m) => m[1] === 'wide') && items.some((m) => m[1] === 'tall'), 'two sizes');
  const used = new Set();
  for (const [, , inner] of items) {
    const img = inner.match(/<img [^>]*>/)[0];
    const alt = img.match(/alt="([^"]*)"/)[1];
    assert.ok(alt.length > 20, `real alt: ${alt}`);
    assert.match(img, /loading="lazy"/);
    assert.match(img, /width="\d+" height="\d+"/);
    assert.match(img, /sizes="/);
    const file = img.match(/src="\/assets\/([^"]+)"/)[1];
    assert.doesNotMatch(file, /ci-together|ci-portrait|ci-sofa|photo-set-|photo-packshot-|howto-step/, `${file}: no people, nothing shown elsewhere on the page`);
    used.add(file);
  }
  assert.equal(used.size, items.length, 'each photo once');
  assert.match(s, /<ul class="home-gallery__grid"/);
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.home-gallery__grid \{[^}]*grid-template-columns: repeat\(12, minmax\(0, 1fr\)\)/);
  assert.match(rules, /\.home-gallery__item--wide \{[^}]*grid-column: span 6/);
  assert.match(rules, /\.home-gallery__item--tall \{[^}]*grid-column: span 3;[^}]*aspect-ratio: 4 \/ 5/);
});

// Round 2 fix pass: no people images next to the founder line (they would read as Veronika).
// Round 5: the short brand block: billboard (CI p. 6), name, claim as subline, founder line, contact. The swirl tile is gone.
test('home r5: brand is a short Soapsister block, billboard next to the founder line, claim as subline, no people, no proof number', () => {
  const s = section('home-brand');
  assert.match(s, /ci-billboard-1400\.webp/);
  assert.doesNotMatch(s, /ci-portrait|ci-together|ci-sofa|photo-hand|photo-group|swirl/);
  assert.match(s, /<h2 class="home-head__title t-headline" id="home-brand-title-brand">Soapsister<\/h2>/);
  assert.match(s, /<p class="home-head__text t-subline" lang="en">For skin, soul and sisterhood\.<\/p>/);
  assert.match(text(s), /gegründet von Veronika Löwen/);
  assert.match(s, /mailto:hello@soapsister\.de/);
  assert.doesNotMatch(s, /home-brand__number/);
  assert.doesNotMatch(text(s), /200|Ladies Wiesn/);
  assert.ok(text(s).length < 400, 'short');
});

test('home r5: removed sections are gone from the theme, the faq no longer points to a removed block', () => {
  for (const f of ['home-facts.liquid', 'home-together.liquid', 'home-howto.liquid', 'home-ingredients.liquid']) assert.ok(!existsSync(new URL(f, sectionsDir)), f);
  assert.doesNotMatch(text(section('home-faq')), /oben unter/);
  assert.match(text(section('home-faq')), /Was ist drin\? [^?]*Produktseite/);
});


test('home: scent cards are buyable, colour coded, with packshot, segment sizes, unit price and tax note', () => {
  const s = section('shop home-shop');
  assert.match(text(s), /Unsere Düfte/);
  assert.doesNotMatch(s, /Bestseller/i);
  const cards = s.split('<article').slice(1);
  assert.equal(cards.length, 3);
  for (const [i, [tone, handle]] of [['pink', 'lollipop'], ['grey', 'coconut'], ['blue', 'marshmallow']].entries()) {
    assert.match(cards[i], new RegExp(`home-tone--${tone}`));
    assert.match(cards[i], new RegExp(`/assets/photo-packshot-${handle}-800\\.webp`));
  }
  assert.match(text(cards[0]), /Duftet nach Orange und Granatapfel/);
  for (const c of cards) {
    assert.match(c, /<form method="post" action="\/cart\/add"[^>]*id="HomeShop-shop-\d+"/);
    assert.equal((c.match(/type="radio" name="id"/g) || []).length, 2);
    assert.equal((c.match(/<input [^>]*checked/g) || []).length, 1);
    assert.match(c, /home-seg__size">250 g[\s\S]*?15,90 €[\s\S]*?63,60 € \/ kg/);
    assert.match(c, /home-seg__size">75 g[\s\S]*?6,90 €[\s\S]*?92,00 € \/ kg/);
    assert.match(c, /class="tax-note"/);
    assert.match(c, /In den Warenkorb/);
    assert.match(c, /href="\/products\/(lollipop|coconut|marshmallow)"/);
    assert.match(c, /class="home-card__title t-headline"/);
  }
  const ids = [...s.matchAll(/<form [^>]*id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
});

// Round 6, client decision 03.11.2026: right under every "In den Warenkorb" a way straight to checkout.
test('home r6: every card has "Direkt zur Kasse" under the cart button, outline in the card ink, cart permalink of the checked size', () => {
  const s = section('shop home-shop');
  const cards = s.split('<article').slice(1);
  assert.equal(cards.length, 3);
  for (const c of cards) {
    const checked = c.match(/<input [^>]*value="(\d+)" checked/)[1];
    const add = c.indexOf('In den Warenkorb');
    const m = c.match(/<a class="button button--outline home-card__checkout" href="\/cart\/(\d+):1" data-home-checkout data-checkout-base="\/cart">Direkt zur Kasse<span class="visually-hidden">: [^<]+<\/span><\/a>/);
    assert.ok(m, 'checkout link');
    assert.equal(m[1], checked, 'works without JS for the default size');
    assert.ok(add > -1 && c.indexOf(m[0]) > add, 'under the cart button');
    assert.ok(c.indexOf(m[0]) < c.indexOf('</form>'), 'inside the form, so a size change can reach it');
  }
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const t of ['pink', 'blue', 'grey']) assert.match(rules, new RegExp(`\\.home-tone--${t} \\{[^}]*--btn-line: var\\(--t-solid\\)`), `${t}: outline in the card ink`);
});

test('home r6: every set colour has "Direkt zur Kasse" under "Set in den Warenkorb", permalink of its three parts, no JS needed', () => {
  const panels = section('home-set').split('data-home-panel').slice(1);
  assert.equal(panels.length, 3);
  for (const p of panels) {
    const ids = [0, 1, 2].map((k) => p.match(new RegExp(`name="items\\[${k}\\]\\[id\\]" value="(\\d+)"`))[1]);
    const m = p.match(/<a class="button button--outline home-set__checkout" href="\/cart\/([\d:,]+)" data-home-set-checkout>Direkt zur Kasse<span class="visually-hidden">: Set [A-Z][a-z]+<\/span><\/a>/);
    assert.ok(m, 'set checkout link');
    assert.equal(m[1], ids.map((id) => `${id}:1`).join(','), 'mousse, sponge and duck of this colour');
    assert.ok(p.indexOf(m[0]) > p.indexOf('Set in den Warenkorb'), 'under the set button');
  }
  assert.match(panels[2], /href="\/cart\/[\d]+:1,403:1,[\d]+:1" data-home-set-checkout/, 'each colour links its own parts');
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.home-set__checkout \{[^}]*margin-top/, 'sits under the set button');
});

test('home r6: the size choice reads "250 g | 15,90 € (63,60 € / kg)", one row per size, the bar drawn by CSS', () => {
  const cards = section('shop home-shop').split('<article').slice(1);
  for (const c of cards) {
    assert.match(c, /<span class="home-seg__size">250 g<\/span><span class="home-seg__price">15,90 €<\/span> <span class="unit-price">\(63,60 € \/ kg\)<\/span>/);
    assert.match(c, /<span class="home-seg__size">75 g<\/span><span class="home-seg__price">6,90 €<\/span> <span class="unit-price">\(92,00 € \/ kg\)<\/span>/);
    assert.ok(c.indexOf('250 g') < c.indexOf('75 g'));
  }
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.home-seg \{[^}]*grid-template-columns: minmax\(0, 1fr\);/, 'rows, not tiles');
  assert.match(rules, /\.home-seg__size::after \{[^}]*content: '\|' \/ '';/, 'screen readers skip the bar');
  assert.match(rules, /\.home-seg__option \{[^}]*min-height: 48px/);
});

test('home r6: choosing a size moves the checkout link to that variant', () => {
  const radios = [{ value: '111', checked: true }, { value: '222', checked: false }];
  const link = { dataset: { checkoutBase: '/cart' }, href: '/cart/111:1', setAttribute(k, v) { this[k] = v; }, addEventListener() {} };
  let change = null;
  const form = { querySelector: (q) => (q === 'input[name="id"]:checked' ? radios.find((r) => r.checked) : q === 'input[name="id"]' ? radios[0] : null), addEventListener: (t, fn) => { if (t === 'change') change = fn; } };
  link.closest = () => form;
  const doc = { querySelectorAll: (q) => (q === '[data-home-checkout]' ? [link] : []), getElementById: () => null, addEventListener: () => {} };
  new Function('document', 'window', 'navigator', 'fetch', 'Intl', js)(doc, { fetch: false, matchMedia: () => ({ matches: true }) }, {}, () => Promise.resolve(), Intl);
  radios[0].checked = false; radios[1].checked = true;
  change();
  assert.equal(link.href, '/cart/222:1');
});

test('home: claim spelling and no full stop after Together in care in own files', () => {
  for (const f of homeFiles) {
    const src = readFileSync(new URL(f, sectionsDir), 'utf8');
    assert.doesNotMatch(src, /together in care\./i, f);
  }
  assert.doesNotMatch(JSON.stringify(tpl), /together in care\./i);
});

test('home: reviews slot renders nothing without real data, but does with merchant data', async () => {
  assert.doesNotMatch(html, /home-reviews/);
  const file = new URL('./fixtures/home-reviews-on.tmp.json', import.meta.url);
  writeFileSync(file, JSON.stringify({ sections: { r: { type: 'home-reviews', settings: { enabled: true }, blocks: { a: { type: 'review', settings: { quote: 'Beispielzitat', author: 'A.' } } }, block_order: ['a'] } }, order: ['r'] }));
  try {
    const on = await renderPage('preview/test/fixtures/home-reviews-on.tmp.json');
    assert.match(on, /<section class="home-reviews"/);
  } finally { unlinkSync(file); }
});

test('home: faq is the shared accordion (same as PDP) with plum headline, matching FAQPage JSON-LD and no sizes or usage repeats', () => {
  const s = section('home-faq');
  assert.match(s, /<h2 class="home-head__title home-faq__title t-headline"/);
  assert.match(s, /<summary class="t-body"><h3 class="home-acc__q">/);
  const rows = (s.match(/<details class="home-acc"/g) || []).length;
  assert.equal(rows, 6);
  const ld = JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld['@type'], 'FAQPage');
  assert.equal(ld.mainEntity.length, rows);
  assert.doesNotMatch(text(s), /Welche Größen|Wie benutze ich/);
});

test('home: newsletter makes no discount promise', () => {
  const s = section('signup');
  assert.match(text(s), /Neue Düfte zuerst/);
  assert.doesNotMatch(text(s), /%|Rabatt|Code/);
});

test('home: css uses only CI tokens, no hex values, no gradients, no rgba tints, no own font stacks', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(rules, /#[0-9a-f]{3,8}\b/i, 'no raw hex colours');
  assert.doesNotMatch(rules, /gradient\(/, 'no UI gradients');
  assert.doesNotMatch(rules, /rgba?\(/, 'no tints');
  assert.doesNotMatch(rules, /font-family:(?!\s*var\(--font-)/, 'font families only via tokens');
  assert.doesNotMatch(rules, /letter-spacing:\s*-/, 'no negative tracking');
  assert.match(rules, /\.home-tone--pink \{[^}]*--t-bg: var\(--pink\)[^}]*--t-ink: var\(--plum\)/);
  assert.match(rules, /\.home-tone--blue \{[^}]*--t-bg: var\(--sky\)[^}]*--t-ink: var\(--navy\)/);
  assert.match(rules, /\.home-tone--grey \{[^}]*--t-bg: var\(--coconut-dark\)[^}]*--t-dot: var\(--coconut-dark\)/, 'Coconut card is Cool Gray 5C like the cart');
  for (const t of ['pink', 'blue', 'grey']) assert.match(rules, new RegExp(`\\.home-tone--${t} \\{[^}]*--btn-bg: var\\(--t-solid\\)`));
  assert.doesNotMatch(rules, /\.button[^{]*\{[^}]*(background|color|font-size|letter-spacing|text-transform|font-family)\s*:/, 'buttons get colour only through --btn-*');
  assert.doesNotMatch(rules, /font-size: clamp\(/, 'font sizes only via role tokens');
});

test('home: flavour name links and the set link are 44px targets', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.home-card__title a \{[^}]*min-height: 44px/);
  assert.match(rules, /\.home-next \.text-link \{[^}]*min-height: 44px/);
});

test('home: own files hold no em dash, no proof words and no Bestseller', () => {
  const files = [...homeFiles.map((f) => new URL(f, sectionsDir)), new URL('home.css', assetsDir), new URL('home.js', assetsDir), new URL('../../theme/templates/index.buehne.json', import.meta.url)];
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    assert.doesNotMatch(src, /[—–]/, `${f.pathname} has an em or en dash`);
    assert.doesNotMatch(src, /Bestseller|Sterne|dermatolog|Kundinnen lieben/i, f.pathname);
  }
  assert.doesNotMatch(text(main), /[—–]/);
});

test('home: every asset the homepage references exists', () => {
  for (const m of main.matchAll(/\/assets\/([\w.-]+\.(?:webp|jpg|png|svg|mp4))/g)) assert.ok(existsSync(new URL(m[1], assetsDir)), m[1]);
});

test('home: the old homepage still renders its own sections', async () => {
  const old = await renderPage('theme/templates/index.json');
  assert.match(old, /<section class="hero-product/);
  assert.doesNotMatch(old, /home-shop/);
});

// Round 2 fix pass, finding 9: the home set reuses the PDP rule and drops the jar when it already sits in the cart.
test('home: set form carries base and extra parts with names, home.js reads /cart.js and relabels from the parts in the cart', () => {
  const s = section('home-set');
  assert.match(s, /<form [^>]*id="HomeSet-set-lollipop" data-home-set="101"/);
  assert.match(s, /name="items\[0\]\[id\]" value="101" data-home-set-part="base" data-home-set-name="Duschmousse" data-price="1590"/);
  assert.match(s, /name="items\[1\]\[id\]" value="401" data-home-set-part="extra" data-home-set-name="Schwamm" data-price="490"/);
  assert.match(s, /data-home-set-part="base" data-home-set-name="Duschmousse"/);
  assert.match(s, /data-home-set-part="extra" data-home-set-name="Schwamm"/);
  assert.match(s, /data-home-set-part="extra" data-home-set-name="Ente"/);
  assert.match(s, /data-label="Set in den Warenkorb" data-label-complete="Schon komplett im Warenkorb"/);
  assert.match(s, /data-home-set-total/);
  assert.match(s, /data-home-set-unit/);
  assert.match(js, /fetch\('\/cart\.js'/);
  assert.match(js, /cart:updated/);
  assert.match(js, /items\[\$\{n\}\]\[id\]/, 'renumbers items without gaps');
});

// Round 3 fix pass, finding 4: every part in the cart drops out, not just the jar; a complete set is disabled.
test('home: set JS adds only the parts missing from the cart and disables a complete set (simulated DOM)', () => {
  const mk = (attrs = {}) => {
    const el = { dataset: {}, attrs: {}, hidden: false, textContent: '', ...attrs };
    el.removeAttribute = (k) => { if (k === 'name') el.name = ''; };
    return el;
  };
  const base = mk({ value: '101', name: 'items[0][id]', dataset: { homeSetPart: 'base', homeSetName: 'Duschmousse', price: '1590' } });
  const baseQ = mk({ name: 'items[0][quantity]' });
  const sp = mk({ value: '401', name: 'items[1][id]', dataset: { homeSetPart: 'extra', homeSetName: 'Schwamm', price: '490' } });
  const spQ = mk({ name: 'items[1][quantity]' });
  const dk = mk({ value: '501', name: 'items[2][id]', dataset: { homeSetPart: 'extra', homeSetName: 'Ente', price: '590' } });
  const dkQ = mk({ name: 'items[2][quantity]' });
  base.nextElementSibling = baseQ; sp.nextElementSibling = spQ; dk.nextElementSibling = dkQ;
  const total = mk(); const unit = mk();
  const button = mk({ disabled: false });
  const label = mk({ parentElement: button, dataset: { label: 'Set in den Warenkorb', labelComplete: 'Schon komplett im Warenkorb' } });
  const panel = { querySelector: (q) => ({ '[data-home-set-total]': total, '[data-home-set-unit]': unit })[q] };
  const flags = new Set();
  let submit = null;
  const form = {
    dataset: { homeSet: '101' }, closest: () => panel, querySelectorAll: () => [base, sp, dk], querySelector: () => label,
    toggleAttribute: (k, on) => { if (on) flags.add(k); else flags.delete(k); }, hasAttribute: (k) => flags.has(k),
    addEventListener: (t, fn) => { if (t === 'submit') submit = fn; },
  };
  let listener = null;
  const responses = [{ items: [{ variant_id: 101 }] }];
  const g = {
    document: { querySelectorAll: (q) => (q === 'form[data-home-set]' ? [form] : []), getElementById: () => null, addEventListener: (t, fn) => { if (t === 'cart:updated') listener = fn; } },
    window: { fetch: true, matchMedia: () => ({ matches: true }) },
    navigator: {},
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve(responses.shift() || { items: [] }) }),
    Intl,
  };
  new Function('document', 'window', 'navigator', 'fetch', 'Intl', js)(g.document, g.window, g.navigator, g.fetch, g.Intl);
  return new Promise((r) => setTimeout(r, 10)).then(() => {
    // jar in the cart: sponge and duck only
    assert.equal(base.name, '');
    assert.equal(baseQ.name, '');
    assert.equal(sp.name, 'items[0][id]');
    assert.equal(spQ.name, 'items[0][quantity]');
    assert.equal(dk.name, 'items[1][id]');
    assert.equal(label.textContent, 'Schwamm und Ente dazu');
    assert.match(total.textContent, /10,80/);
    assert.equal(unit.hidden, true);
    assert.equal(button.disabled, false);
    // empty cart: the whole set
    listener({ detail: { cart: { items: [] } } });
    assert.equal(base.name, 'items[0][id]');
    assert.equal(sp.name, 'items[1][id]');
    assert.equal(dk.name, 'items[2][id]');
    assert.equal(label.textContent, 'Set in den Warenkorb');
    assert.match(total.textContent, /26,70/);
    assert.equal(unit.hidden, false);
    // sponge and duck in the cart (after the PDP bundle): only the jar
    listener({ detail: { cart: { items: [{ variant_id: 401 }, { variant_id: 501 }] } } });
    assert.equal(base.name, 'items[0][id]');
    assert.equal(sp.name, '');
    assert.equal(dk.name, '');
    assert.equal(label.textContent, 'Duschmousse dazu');
    assert.match(total.textContent, /15,90/);
    assert.equal(unit.hidden, false);
    // all three in the cart: nothing to add, button disabled, submit blocked
    listener({ detail: { cart: { items: [{ variant_id: 101 }, { variant_id: 401 }, { variant_id: 501 }] } } });
    assert.equal(label.textContent, 'Schon komplett im Warenkorb');
    assert.equal(button.disabled, true);
    let blocked = false;
    submit({ preventDefault: () => { blocked = true; }, stopImmediatePropagation: () => {} });
    assert.equal(blocked, true);
    // one part removed again: the button comes back for the missing part
    listener({ detail: { cart: { items: [{ variant_id: 101 }, { variant_id: 401 }] } } });
    assert.equal(label.textContent, 'Ente dazu');
    assert.equal(button.disabled, false);
  });
});

test('home: shared faq accordion spans the full width under 900px, questions are body bold', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const tablet = rules.slice(rules.indexOf('@media (max-width: 900px)'));
  assert.match(tablet.slice(0, tablet.indexOf('\n}')), /\.home-faq__head, \.home-faq__list \{ grid-column: 1 \/ -1; \}/);
  assert.match(rules, /\.home-acc__q \{[^}]*font-size: var\(--step-body\);[^}]*font-weight: var\(--weight-bold\)/);
  const pdp = readFileSync(new URL('../../theme/templates/product.json', import.meta.url), 'utf8');
  assert.match(pdp, /"type": "home-faq"/, 'PDP uses the same component');
});

// Round 2 fix pass, global findings 6, 11, 12, 13 (base.css lines named by the review).
test('home: base.css buttons are uppercase and tracked once, faq title plum, no statement size on faq question or signup text', () => {
  const base = readFileSync(new URL('base.css', assetsDir), 'utf8');
  assert.match(base, /\.button \{[^}]*letter-spacing: var\(--track-micro\);[^}]*text-transform: uppercase/);
  assert.match(base, /\.faq__title \{[^}]*color: var\(--plum\)/);
  assert.match(base, /\.faq__q \{[^}]*font-size: var\(--step-body\)/);
  assert.match(base, /\.signup__text \{[^}]*font-size: var\(--step-body\)/);
});

// Round 3 fix pass, findings 1, 2, 5, 7, 8.
test('home r3: no mid-word breaks at 320, label claims only after client sign-off, faq head variable, tabs and signup follow the CI roles', async () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const phone = rules.slice(rules.indexOf('@media (max-width: 600px)'));
  const block = phone.slice(0, phone.indexOf('\n}'));
  assert.match(block, /\.home-card__title \{ font-size: max\(24px, min\(var\(--step-headline-s\), 7\.4vw\)\); overflow-wrap: normal;/);
  assert.doesNotMatch(block, /overflow-wrap: anywhere/, 'no word splits in card titles or set captions');
  assert.match(rules, /\.home-film__step \{[^}]*overflow-wrap: normal/, 'Aufschäumen never splits in the caption track');
  const buehne = await renderPage('theme/templates/index.buehne.json');
  assert.doesNotMatch(text(buehne), /jedem Tiegel/, 'final INCI on the labels is gap 4');
  assert.doesNotMatch(text(await renderPage('theme/templates/index.json')), /jedem Tiegel/, 'old homepage too');
  assert.match(rules, /\.home-head__title \{[^}]*color: var\(--faq-head, var\(--plum\)\)/);
  assert.match(rules, /\.home-acc summary::after \{[^}]*color: var\(--faq-head, var\(--plum\)\)/);
  assert.match(rules, /\.home-set__tab \{[^}]*font-size: var\(--step-button\);[^}]*letter-spacing: var\(--track-micro\); text-transform: uppercase;/);
  const base = readFileSync(new URL('base.css', assetsDir), 'utf8');
  assert.match(base, /\.signup__title \{[^}]*font-size: var\(--step-headline\);/);
  assert.doesNotMatch(base.match(/\.signup__title \{[^}]*\}/)[0], /--step-hero/);
});

// Round 4 polish: no unconfirmed label claim in the ingredients defaults, units stay small in uppercase roles,
// card titles never drop below 24px (plum on pink is large text only), step numbers on tokens.
test('home r4: ingredients note has no default and no empty paragraph', async () => {
  const src = readFileSync(new URL('ingredients.liquid', sectionsDir), 'utf8');
  assert.doesNotMatch(src, /jedem Tiegel/, 'final INCI is still unconfirmed (gap 4)');
  assert.match(src, /\{%-? if section\.settings\.note != blank -?%\}/);
  const old = await renderPage('theme/templates/index.json');
  assert.doesNotMatch(old, /<p class="ingredients__note">\s*<\/p>/);
});

test('home r4: units inside micro and subline text on both homepages sit in .t-unit', async () => {
  for (const page of [html, await renderPage('theme/templates/index.json')]) {
    const m = page.slice(page.indexOf('<main'), page.indexOf('</main>'));
    const re = /<(\w+)[^>]*class="[^"]*\bt-(micro|subline)\b[^"]*"[^>]*>([\s\S]*?)<\/\1>/g;
    let hit;
    while ((hit = re.exec(m))) {
      const rest = hit[3].replace(/<span class="t-unit">[^<]*(<\/span>)?/g, '').replace(/<[^>]+>/g, ' ');
      assert.doesNotMatch(rest, /\d\s?(g|kg|ml|cm|mm)\b/, `unit in capitals: ${text(hit[3])}`);
    }
  }
});

test('home r4: phone card titles keep 24px minimum, every text size is a role token (the accordion plus glyph is measured at 30px)', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const phone = rules.slice(rules.indexOf('@media (max-width: 600px)'));
  const block = phone.slice(0, phone.indexOf('\n}'));
  assert.match(block, /\.home-card__title \{ font-size: max\(24px, min\(var\(--step-headline-s\), 7\.4vw\)\); overflow-wrap: normal;/);
  for (const m of rules.replace(/\.home-acc summary::after \{[^}]*\}/, '').matchAll(/font-size: ([^;}]+)/g)) assert.match(m[1].trim(), /^(var\(--step-[a-z-]+\)|max\(24px, min\(var\(--step-headline-s\), 7\.4vw\)\))$/, 'own size ' + m[1]);
});

test('home r4: swatch sits on the first text line, accordion plus is optically centred, set photo fills its frame', () => {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(rules, /\.home-card__scent \{[^}]*align-items: flex-start/);
  assert.match(rules, /\.home-card__scent \.home-swatch, \.home-acc__name \.home-swatch \{[^}]*margin-top: calc\(\(var\(--lh-body\) \* 1em - \.8em\) \/ 2\)/);
  assert.match(rules, /\.home-acc__name \{[^}]*align-items: flex-start/);
  assert.match(rules, /\.home-acc summary::after \{[^}]*translate: 0 \.16em/);
  assert.match(rules, /\.home-set__photo \{[^}]*object-fit: cover/);
});

test('home r6 final: Direkt zur Kasse on the cards keeps what is already in the cart', () => {
  const block = js.slice(js.indexOf("'[data-home-checkout]'"));
  assert.match(block, /fetch\('\/cart\.js'/);
  assert.match(block, /\/cart\/add\.js/);
  assert.match(block, /location\.assign\('\/checkout'\)/);
});

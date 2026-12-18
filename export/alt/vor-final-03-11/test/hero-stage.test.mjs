import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { renderPage } from '../shopify.mjs';

const html = await renderPage('theme/templates/index.buehne.json');
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const heroOf = (page) => { const i = page.indexOf('<section class="hero-stage'); return i < 0 ? '' : page.slice(i, page.indexOf('</section>', i)); };
const hero = heroOf(html);
const css = await readFile(new URL('../../theme/assets/hero.css', import.meta.url), 'utf8');
const js = await readFile(new URL('../../theme/assets/hero.js', import.meta.url), 'utf8');
const base = await readFile(new URL('../../theme/assets/base.css', import.meta.url), 'utf8');
const layout = await readFile(new URL('../../theme/layout/theme.liquid', import.meta.url), 'utf8');
const liquid = await readFile(new URL('../../theme/sections/hero-stage.liquid', import.meta.url), 'utf8');
const template = JSON.parse(await readFile(new URL('../../theme/templates/index.buehne.json', import.meta.url), 'utf8'));
const schema = JSON.parse(liquid.match(/\{% schema %\}([\s\S]*?)\{% endschema %\}/)[1]);
const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
const block = (src, query) => {
  const start = src.indexOf(`@media (${query})`);
  if (start < 0) return '';
  let depth = 0;
  for (let i = src.indexOf('{', start); i < src.length; i++) {
    if (src[i] === '{') depth++;
    if (src[i] === '}' && --depth === 0) return src.slice(start, i + 1);
  }
  return '';
};
const rule = (src, sel) => { const m = src.match(new RegExp(sel.replace(/[.[\]()*+?^$|\\]/g, '\\$&') + ' \\{([^}]*)\\}')); return m ? m[1] : ''; };

// Round 2: the retouched v2 stage (yellow duck, yellow sponge disc and yellow ball replaced by CI products,
// see docs/superpowers/sprint/ci-images.md). Round 6: it is the one product still of the hero.
test('stage hero shows the retouched v2 stage with a phone crop and a described image', () => {
  assert.ok(hero, 'hero-stage section missing');
  assert.match(hero, /<source media="\(max-width: 760px\)" srcset="[^"]*hero-stage-tall-v2-700\.webp 700w, [^"]*hero-stage-tall-v2-1200\.webp 1200w/);
  assert.match(hero, /<img [^>]*hero-stage-wide-v2-2400\.webp[^>]*fetchpriority="high"/);
  assert.match(hero, /<img [^>]*srcset="[^"]*hero-stage-wide-v2-1400\.webp 1400w/);
  assert.doesNotMatch(hero, /hero-stage-(wide|tall)-(700|1200|1400|2400)\.webp/, 'no original stage with the yellow duck');
  assert.match(hero, /<img [^>]*alt="[^"]*Lollipop[^"]*Coconut[^"]*Marshmallow[^"]*Badeente/);
  assert.doesNotMatch(hero, /alt="[^"]*gelb/i);
});

// Round 6, client decision 2 (Manuel, 03.11.2026): no scent-name boxes, no small logo lock-up above the H1.
// Deliberately removed and their round 5 tests dropped: the bubble-mark SVG with the claim "Together in care"
// (lock-up), the three coloured scent labels (and their CI pair rules), the collection setting that fed them and
// the separate facts list (the label facts are now the one subline). Kept: product still, H1, one subline, one CTA.
test('round 6: the hero is the still, one H1, one short subline and one CTA into #sorten', () => {
  assert.equal((hero.match(/<h1\b/g) || []).length, 1);
  assert.match(text(hero.match(/<h1[\s\S]*?<\/h1>/)[0]), /^Duschmousse statt Duschgel$/);
  const sub = hero.match(/<p class="hero-stage__subline t-subline t-bold">([\s\S]*?)<\/p>/);
  assert.ok(sub, 'one subline, bold so plum on the pink sky is a large-text pair');
  assert.equal((hero.match(/class="[^"]*\bt-subline\b/g) || []).length, 1, 'exactly one subline');
  assert.ok(text(sub[1]).length <= 60, 'short');
  const buttons = hero.match(/<a [^>]*class="button[^"]*"[^>]*>[\s\S]*?<\/a>/g) || [];
  assert.equal(buttons.length, 1, 'one CTA');
  assert.match(buttons[0], /<a class="button" href="#sorten" data-hero-cta>Sorten entdecken<\/a>/);
  assert.match(html, /<section[^>]*id="sorten"/, 'CTA target: the Sorten section');
  const intro = hero.slice(hero.indexOf('<div class="hero-stage__intro">'));
  const order = ['hero-stage__title', 'hero-stage__subline', 'hero-stage__actions'].map((c) => intro.indexOf(`class="${c}`));
  for (let k = 1; k < order.length; k++) assert.ok(order[k - 1] > -1 && order[k - 1] < order[k], 'order ' + k);
  assert.doesNotMatch(text(hero), /€|ab \d/, 'no price in the hero, the Sorten cards carry it');
});

test('round 6: no lock-up and no scent boxes left in markup, css or schema', () => {
  assert.doesNotMatch(hero, /<svg|hero-stage__(mark|lockup|claim|scent)|Together in care/i);
  assert.doesNotMatch(liquid, /hero-stage__(mark|lockup|claim|scent)|<svg/);
  assert.doesNotMatch(rules, /hero-stage__(mark|lockup|claim|scent)/);
  const ids = schema.settings.map((s) => s.id);
  for (const id of ['claim', 'collection', 'facts']) assert.ok(!ids.includes(id), 'setting left: ' + id);
  const own = Object.values(template.sections).find((s) => s.type === 'hero-stage');
  assert.ok(own, 'hero in the template');
  assert.doesNotMatch(JSON.stringify(own), /collection|claim|video|poster/);
});

// Round 6, client decision 1: no video anywhere in the shop. The film setting, the poster settings, the pause
// control of the film and the fixture preview/test/fixtures/hero-video.json are gone, with their round 5 tests.
test('round 6: no video in the hero, no film settings, no mp4 reference', () => {
  assert.doesNotMatch(hero, /<video|data-hero-film|data-hero-video/);
  assert.doesNotMatch(liquid + css + js, /<video|\.mp4|video_url|poster|hero-stage__video|is-film|\.play\(\)/);
  const ids = schema.settings.map((s) => s.id);
  for (const id of ['video_url', 'poster', 'poster_asset', 'pause_label', 'play_label']) assert.ok(!ids.includes(id), 'setting left: ' + id);
});

test('round 6: one orchestrated load sequence for headline, subline and CTA, only with js and motion allowed', () => {
  const motion = block(rules, 'prefers-reduced-motion: no-preference');
  assert.ok(motion, 'motion block');
  const outside = rules.replace(motion, '');
  assert.doesNotMatch(outside, /animation(-name)?:\s*(?!none)/, 'no animation outside the motion block');
  for (const sel of ['title', 'subline', 'actions']) assert.match(motion, new RegExp(`\\.js \\.hero-stage__${sel}[^{]*\\{[^}]*animation: hero-`), sel);
  for (const m of motion.matchAll(/animation: hero-[a-z-]+ ([\d.]+)s [^;]*?([\d.]+)s/g)) assert.ok(Number(m[1]) + Number(m[2]) <= 2.6, m[0]);
  assert.doesNotMatch(motion.replace(/\.hero-stage__bubbles span \{[^}]*\}/, ''), /infinite/, 'only the bubbles loop');
  for (const k of ['hero-fade', 'hero-rise', 'hero-settle']) assert.match(rules, new RegExp(`@keyframes ${k} \\{`), k);
});

// Round 6, client decision 2: "die Blasen müssen rumfliegen wie vorher". Several white ring bubbles drift up and
// sideways across the whole stage, varied in size, speed and delay, with a slight wobble. On by default.
test('round 6: soap bubbles fly across the hero by default, behind the text and never in the way', () => {
  assert.equal(schema.settings.find((x) => x.id === 'bubbles').default, true);
  const layer = hero.match(/<div class="hero-stage__bubbles" aria-hidden="true">([\s\S]*?)<\/div>/);
  assert.ok(layer, 'bubble layer rendered and hidden from screen readers');
  const n = (layer[1].match(/<span><\/span>/g) || []).length;
  assert.ok(n >= 10, 'several bubbles, got ' + n);
  assert.ok(hero.indexOf('hero-stage__bubbles') < hero.indexOf('hero-stage__intro'), 'layer before the text');
  const motion = block(rules, 'prefers-reduced-motion: no-preference');
  const layerRule = rule(motion, '.js .hero-stage__bubbles');
  assert.match(layerRule, /pointer-events: none/);
  assert.match(layerRule, /inset: 0/, 'the whole stage');
  assert.match(layerRule, /z-index: 2/);
  assert.match(rule(rules, '.hero-stage__intro'), /z-index: 3/, 'text above the bubbles');
  assert.match(rule(rules, '.hero-stage__bubbles'), /display: none/, 'nothing without motion or js');
  const span = rule(motion, '.hero-stage__bubbles span');
  assert.match(span, /border: [^;]*var\(--white\)/, 'white ring');
  assert.match(span, /border-radius: 50%/);
  assert.match(span, /animation: hero-bubble-rise var\(--t[^;]*infinite, hero-bubble-wobble [^;]*infinite/);
  const each = [...motion.matchAll(/\.hero-stage__bubbles span:nth-child\((\d+)\) \{([^}]*)\}/g)];
  assert.equal(each.length, n, 'every bubble gets its own path');
  const vals = (k) => new Set(each.map((m) => (m[2].match(new RegExp(`--${k}: ([^;]+)`)) || [])[1]));
  for (const k of ['s', 't', 'd', 'x1', 'x2', 'w', 'l']) assert.ok(vals(k).size >= Math.min(6, n), 'varied --' + k);
  const lefts = each.map((m) => parseFloat(m[2].match(/--l: ([\d.]+)%/)[1]));
  assert.ok(Math.min(...lefts) <= 15 && Math.max(...lefts) >= 85, 'across the whole width');
  const rise = rules.match(/@keyframes hero-bubble-rise \{([\s\S]*?)\n\}/);
  assert.ok(rise, 'rise keyframes');
  assert.match(rise[1], /translate3d\(var\(--x/, 'sideways drift');
  assert.match(rise[1], /-1[01]\dcqh/, 'up through the whole stage');
  assert.match(rules, /@keyframes hero-bubble-wobble \{[^}]*scale:/, 'slight wobble');
  assert.match(rules, /\.hero-stage\.is-still \.hero-stage__bubbles span \{ animation-play-state: paused; \}/);
});

// WCAG 2.2.2: anything that moves longer than 5 s next to other content needs a stop. One square 44px toggle.
test('round 6: one pause control for the bubbles, 44px, aria-pressed, only once js runs', () => {
  const b = hero.match(/<button type="button" class="hero-stage__pause"[^>]*>/);
  assert.ok(b, 'pause control');
  assert.match(b[0], /aria-pressed="false"/);
  assert.match(b[0], /aria-label="Seifenblasen anhalten"/);
  assert.match(b[0], /data-bubbles-pause/);
  assert.match(b[0], /\bhidden\b/, 'shown by hero.js, so no dead button without js');
  assert.match(rules, /\.hero-stage__pause \{[^}]*width: 44px; height: 44px/);
  assert.match(rules, /\.hero-stage__pause:focus-visible \{[^}]*outline: 3px solid var\(--plum\)/);
  assert.match(block(rules, 'prefers-reduced-motion: reduce'), /\.hero-stage__pause \{ display: none; \}/);
});

test('round 6: hero.js toggles the bubbles, rests them off screen and under reduced motion', () => {
  assert.equal((layout.match(/hero\.js/g) || []).length, 1, 'one script tag');
  assert.match(layout, /<script src="\{\{ 'hero\.js' \| asset_url \}\}" defer><\/script>/);
  assert.match(js, /data-bubbles-pause/);
  assert.match(js, /aria-pressed/);
  assert.match(js, /is-still/);
  assert.match(js, /IntersectionObserver/);
  assert.match(js, /prefers-reduced-motion: reduce/);
  assert.match(js, /\.hidden = false/);
});

test('hero carries the label facts once as its subline, the facts strip does not repeat them', () => {
  const sub = text(hero.match(/<p class="hero-stage__subline[^"]*">([\s\S]*?)<\/p>/)[1]);
  assert.equal(sub, 'Mit Aloe Vera und Mandelöl. Abgefüllt in Franken.');
  const page = text(html);
  assert.equal(page.split('Mit Aloe Vera und Mandelöl').length - 1, 1, 'said once on the page');
  assert.equal((page.match(/Abgefüllt in Franken/g) || []).length, 1);
  const s = html.indexOf('<section class="home-facts');
  if (s > -1) assert.doesNotMatch(html.slice(s, html.indexOf('</section>', s)), /Aloe|Mandel|Franken/);
  assert.doesNotMatch(rules, /\.hero-stage__subline \{[^}]*display: none/);
});

test('proof line and certificates render nothing while empty', () => {
  assert.doesNotMatch(hero, /hero-stage__proof/);
  assert.doesNotMatch(hero, /hero-stage__certificates/);
});

test('hero css uses only CI colour tokens, no literal colours, tints or gradients', () => {
  assert.doesNotMatch(rules, /#[0-9a-f]{3,8}\b/i, 'no hex literals');
  assert.doesNotMatch(rules, /\brgba?\(|\bhsla?\(|color-mix\(/i, 'no rgb, hsl or mixed tints');
  assert.doesNotMatch(rules, /gradient\(/, 'no gradients in the UI');
  const ci = new Set(['coconut', 'coconut-dark', 'pink', 'plum', 'sky', 'navy', 'bill-grey', 'ink', 'white', 'line']);
  const used = [...rules.matchAll(/(?:color|background|border(?:-color)?|outline|fill|stroke)[^;{}]*?var\(--([a-z-]+)\)/g)].map((m) => m[1]);
  assert.ok(used.length > 5);
  for (const t of used) assert.ok(ci.has(t), 'non-CI colour token --' + t);
  assert.match(rules, /\.hero-stage \{[^}]*background: var\(--white\)/);
  assert.match(rule(rules, '.hero-stage__title'), /color: var\(--plum\)/);
  assert.match(rule(rules, '.hero-stage__subline'), /color: var\(--plum\)/);
});

test('hero css sets no own font family, tracking, weight or size outside the role tokens', () => {
  assert.doesNotMatch(rules, /font-family/);
  assert.doesNotMatch(rules, /letter-spacing/);
  assert.doesNotMatch(rules, /font-weight: \d/);
  for (const m of rules.matchAll(/font-size: ([^;}]+)/g)) assert.match(m[1].trim(), /^var\(--step-[a-z-]+\)$/, 'own size ' + m[1]);
  assert.doesNotMatch(rules, /\.hero-stage__title \{[^}]*font-size/);
  assert.doesNotMatch(rules, /\.button[^{]*\{[^}]*(font-|letter-spacing|text-transform|background|color:)/, 'the base.css button');
  assert.doesNotMatch(rules, /999px/);
  assert.match(base, /\.t-headline \{[^}]*letter-spacing: var\(--track-display\)/);
  assert.doesNotMatch(base, /\.hero-stage[_ {]/);
});

test('copy rules: no dashes, no discount, no 96 % claim, no invented claims', () => {
  assert.doesNotMatch(css + hero + js + liquid, /[–—]/, 'no em or en dash');
  assert.doesNotMatch(text(hero), /\d\s?%/);
  assert.doesNotMatch(liquid, /96|natürliche Inhaltsstoffe|Rabatt|10 ?%/);
  assert.doesNotMatch(text(hero), /pflegt|dermatolog|Bestseller|Sterne|Kunden|Fingerspitze|endgültig|final/i);
});

test('the old homepage keeps its own hero', async () => {
  const home = await renderPage('theme/templates/index.json');
  assert.match(home, /<section class="hero-product/);
  assert.doesNotMatch(home, /<section class="hero-stage/);
});

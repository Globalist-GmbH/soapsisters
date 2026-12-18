import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderPage } from '../shopify.mjs';

// Hero "Szene" (03.11.2026): the rendered cloud scene with all products, headline, one sentence, one button, one link.
const html = await renderPage('theme/templates/index.json');
const hero = html.slice(html.indexOf('<section class="hero-scene"'), html.indexOf('</section>', html.indexOf('<section class="hero-scene"')));
const src = readFileSync(new URL('../../theme/sections/hero-scene.liquid', import.meta.url), 'utf8');

test('hero scene: first section of the homepage, one h1 with the headline', () => {
  assert.ok(html.indexOf('hero-scene') < html.indexOf('home-shop'));
  assert.equal((html.match(/<h1/g) || []).length, 1);
  assert.match(hero, /<h1 class="hero-scene__title" id="HeroSceneTitle-hero2">Duschmousse statt Duschgel\.<\/h1>/);
  assert.match(hero, /<p class="hero-scene__text">Luftig aufgeschlagen, mit Aloe Vera und Mandelöl\./);
});

test('hero scene: tall picture for portrait screens, wide one otherwise, loaded first, described', () => {
  assert.match(hero, /<source media="\(max-aspect-ratio: 1\/1\)" srcset="\/assets\/launch-scene-tall-800\.webp 800w, \/assets\/launch-scene-tall-1200\.webp 1200w"/);
  assert.match(hero, /<img class="hero-scene__img" src="\/assets\/launch-scene-2400\.webp"[^>]*alt="Die drei Soapsister-Duschmousse-Tiegel[^"]+"[^>]*fetchpriority="high"/);
});

test('hero scene: the button goes to the scents, the link to the film, both reachable', () => {
  assert.match(hero, /<a class="hero-scene__btn" href="#sorten">Sorten entdecken<\/a>/);
  assert.match(hero, /<a class="hero-scene__link" href="#so-gehts">So fühlt es sich an<\/a>/);
  assert.match(src, /\.hero-scene__btn \{[^}]*min-height: 52px/);
  assert.match(src, /\.hero-scene__link \{[^}]*min-height: 44px/);
});

test('hero scene: self-contained styles with fallbacks, motion only when allowed, no video, no bubbles', () => {
  assert.match(src, /var\(--font-display, 'Soap Display'/);
  assert.match(src, /@media \(prefers-reduced-motion: no-preference\)/);
  assert.doesNotMatch(hero, /<video|data-hero-stage|hero-bubble/);
});

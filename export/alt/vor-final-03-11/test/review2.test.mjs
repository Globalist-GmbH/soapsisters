import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { renderPage } from '../shopify.mjs';

const dir = new URL('../../theme/sections/', import.meta.url);
const schemaOf = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8').match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/)[1]);
const edge = await renderPage('preview/test/fixtures/card-edge.json');
const html = await renderPage('theme/templates/index.json');

test('a sold-out first size is never the checked one and says so', () => {
  const card = edge.slice(edge.indexOf('<article'), edge.indexOf('</article>'));
  const checked = card.match(/<input [^>]*checked[^>]*>/g) || [];
  assert.equal(checked.length, 1);
  assert.doesNotMatch(checked[0], /disabled/);
  assert.match(checked[0], /value="902"/);
  assert.match(card, /card__size-name">250 g<\/span>[\s\S]*?<span class="card__soldout">ausverkauft<\/span><\/label>/);
});

test('colour metafield is read via .value and normalised', () => {
  assert.match(edge, /<article class="card card--pink"/);
});

test('product without image renders no empty media box', () => {
  const second = edge.slice(edge.lastIndexOf('<article'));
  assert.doesNotMatch(second, /card__media/);
});

test('card images carry the real image dimensions', () => {
  assert.match(html, /<img [^>]*src="\/assets\/sponge-pink-cut\.webp"[^>]*width="632" height="762"/);
});

test('no url setting uses a default Shopify would reject', () => {
  const bad = [];
  const check = (settings, values, where) => {
    for (const s of settings || []) {
      const v = values ? values[s.id] : s.default;
      if (s.type === 'url' && v != null && !/^\/collections(\/all)?$/.test(v)) bad.push(`${where}:${s.id}=${v}`);
    }
  };
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.liquid'))) {
    const sch = schemaOf(f);
    check(sch.settings, null, f);
    for (const b of sch.blocks || []) check(b.settings, null, `${f}/${b.type}`);
    const presetBlocks = [...((sch.default || {}).blocks || []), ...((sch.presets || []).flatMap((p) => p.blocks || []))];
    for (const pb of presetBlocks) {
      const bs = (sch.blocks || []).find((b) => b.type === pb.type);
      if (bs) check(bs.settings, pb.settings || {}, `${f}/preset`);
    }
  }
  assert.deepEqual(bad, []);
});

test('announcement link target exists on the page', () => {
  assert.match(html, /<section class="signup"[^>]*id="newsletter"/);
});

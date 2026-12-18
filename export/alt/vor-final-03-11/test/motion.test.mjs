import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../theme/assets/base.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../../theme/assets/theme.js', import.meta.url), 'utf8');

function mediaBlock(query) {
  const start = css.indexOf(`@media (${query})`);
  if (start < 0) return '';
  let depth = 0;
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++;
    if (css[i] === '}' && --depth === 0) return css.slice(start, i + 1);
  }
  return '';
}

test('content is only hidden for motion when js runs and motion is allowed', () => {
  const block = mediaBlock('prefers-reduced-motion: no-preference');
  assert.match(block, /\.js \.reveal\s*\{[^}]*opacity:\s*0/);
  const outside = css.replace(block, '');
  assert.doesNotMatch(outside, /\.reveal\s*\{[^}]*opacity:\s*0/);
});

test('theme.js reveals elements once with an IntersectionObserver', () => {
  assert.match(js, /IntersectionObserver/);
  assert.match(js, /is-in/);
  assert.match(js, /unobserve/);
});

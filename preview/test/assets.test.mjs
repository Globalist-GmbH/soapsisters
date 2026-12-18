import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';

const files = [
  'bubbles.jpg', 'girl.jpg', 'swirl.png', 'billboard.jpg', 'sofa.jpg',
  'duck-pink.png', 'duck-blue.png', 'duck-white.png',
  'sponge-pink.png', 'sponge-blue.png', 'sponge-white.png',
  'jar-lollipop.jpg', 'jar-coconut.jpg', 'jar-marshmallow.jpg',
];

test('all dealt images exist and stay under 500 KB', () => {
  for (const f of files) {
    const st = statSync(new URL(`../../theme/assets/${f}`, import.meta.url));
    assert.ok(st.size > 5_000, `${f} is suspiciously small`);
    assert.ok(st.size < 500_000, `${f} is ${st.size} bytes`);
  }
});

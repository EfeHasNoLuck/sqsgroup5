// #35 – Alt bilgi metni yerel ve sunucu moduna göre doğru gösterilir.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFooter } from '../public/src/views/layout.js';

test('alt bilgi yerel modda tarayıcı depolamasını belirtir', () => {
  const text = String(renderFooter(false));
  assert.match(text, /Veriler yalnızca bu tarayıcıda saklanır\./);
  assert.doesNotMatch(text, /ortak sunucu veritabanında/);
});

test('alt bilgi sunucu modunda D1 paylaşımını belirtir', () => {
  const text = String(renderFooter(true));
  assert.match(text, /Veriler ortak sunucu veritabanında \(D1\) saklanır/);
  assert.doesNotMatch(text, /yalnızca bu tarayıcıda/);
});

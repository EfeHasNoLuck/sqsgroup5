// Güvenlik: html şablonu kullanıcı verisini otomatik escape eder (XSS önlemi).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { html, raw, esc } from '../public/src/core/dom.js';

test('kullanıcı verisi escape edilir', () => {
  const title = '<img src=x onerror="alert(1)">';
  assert.equal(String(html`<h1>${title}</h1>`), '<h1>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</h1>');
});

test('raw yalnızca bilinçli olarak işaretlenen içerikte çalışır', () => {
  assert.equal(String(html`<p>${raw('<b>güvenli</b>')}</p>`), '<p><b>güvenli</b></p>');
});

test('iç içe şablonlar ve diziler çift escape edilmez', () => {
  const items = ['a&b', '<c>'];
  assert.equal(String(html`<ul>${items.map((i) => html`<li>${i}</li>`)}</ul>`), '<ul><li>a&amp;b</li><li>&lt;c&gt;</li></ul>');
});

test('null, undefined ve false boş basılır', () => {
  assert.equal(String(html`${null}${undefined}${false}x`), 'x');
  assert.equal(esc(`'"`), '&#39;&quot;');
});

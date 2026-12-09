// UC2 (İlan) ve UC3 (Arama/filtre) sunucu testleri: /api/listings
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnv, loginAs, callApi } from './helpers/d1.js';
import { onRequestGet as getListings, onRequestPost as postListings } from '../functions/api/listings.js';
import { all, getById } from '../functions/_lib/db.js';

const PHOTO = { type: 'image/jpeg', size: 128, dataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==' };

const validInput = (overrides = {}) => ({
  title: 'Temiz Ders Kitabı',
  description: 'Bir dönem kullanıldı, sayfaları temiz ve notsuz.',
  category: 'kitap',
  condition: 'iyi',
  price: 250,
  photo: PHOTO,
  ...overrides,
});

test('UC3 GET /api/listings: Türkçe karakter duyarsız arama, filtre ve sıralama', async () => {
  const env = createEnv();

  const searchRes = await callApi(getListings, env, undefined, { method: 'GET', path: '/api/listings?q=canta' });
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.body.results.length, 1);
  assert.equal(searchRes.body.results[0].id, 'l9');

  const filtered = await callApi(getListings, env, undefined, {
    method: 'GET',
    path: '/api/listings?category=elektronik&min=400&max=1500&sort=fiyat-artan',
  });
  assert.equal(filtered.status, 200);
  assert.deepEqual(filtered.body.results.map((l) => l.id), ['l2', 'l7']);

  const badRange = await callApi(getListings, env, undefined, {
    method: 'GET',
    path: '/api/listings?min=1000&max=200',
  });
  assert.equal(badRange.status, 400);
  assert.equal(badRange.body.ok, false);
});

test('UC2 create: girişsiz 401, geçersiz girdi 400, geçerli ilan D1\'e yazılır', async () => {
  const env = createEnv();

  const unauth = await callApi(postListings, env, { action: 'create', ...validInput() });
  assert.equal(unauth.status, 401);

  const cookie = await loginAs(env, 'u1');
  const bad = await callApi(postListings, env, { action: 'create', title: 'Ab', price: -5 }, { cookie });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.errors.title && bad.body.errors.price && bad.body.errors.photo);

  const badUrl = await callApi(postListings, env, {
    action: 'create',
    ...validInput({ photo: { type: 'image/jpeg', size: 100, dataUrl: 'javascript:alert(1)' } }),
  }, { cookie });
  assert.equal(badUrl.status, 400);
  assert.ok(badUrl.body.errors.photo);

  const okRes = await callApi(postListings, env, { action: 'create', ...validInput() }, { cookie });
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.listing.sellerId, 'u1');

  const saved = await getById(env.DB, 'listings', okRes.body.listing.id);
  assert.equal(saved.title, 'Temiz Ders Kitabı');
  assert.equal(saved.status, 'active');
});

test('UC2 update: başkasının ilanında 403, fiyat düşünce favori bildirimi gider', async () => {
  const env = createEnv();

  // l3 (Steteskop, 1200) sahibi u4; u1 favorilemiş durumda.
  const u1Cookie = await loginAs(env, 'u1');
  const forbidden = await callApi(postListings, env, { action: 'update', id: 'l3', ...validInput({ photo: undefined }) }, { cookie: u1Cookie });
  assert.equal(forbidden.status, 403);

  const u4Cookie = await loginAs(env, 'u4');
  const updated = await callApi(postListings, env, {
    action: 'update',
    id: 'l3',
    title: 'Steteskop',
    description: 'Çift başlıklı, klinik stajda bir dönem kullanıldı. Kulaklıkları yeni.',
    category: 'saglik',
    condition: 'iyi',
    price: 950,
  }, { cookie: u4Cookie });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.listing.price, 950);

  const notes = await all(env.DB, 'SELECT * FROM notifications WHERE userId = ? AND link = ?', 'u1', '#/ilan/l3');
  assert.equal(notes.length, 1);
  assert.ok(notes[0].text.includes('düştü'));
});

test('UC2 update: yeni fotoğraf yüklenirse görsel değişir, geçersiz fotoğraf 400 döner', async () => {
  const env = createEnv();
  const u4Cookie = await loginAs(env, 'u4');

  const withPhoto = await callApi(postListings, env, {
    action: 'update',
    id: 'l3',
    title: 'Steteskop',
    description: 'Çift başlıklı, klinik stajda bir dönem kullanıldı. Kulaklıkları yeni.',
    category: 'saglik',
    condition: 'iyi',
    price: 1200,
    photo: { type: 'image/png', size: 256, dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==' },
  }, { cookie: u4Cookie });
  assert.equal(withPhoto.status, 200);
  assert.deepEqual(withPhoto.body.listing.images, ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==']);

  const badPhoto = await callApi(postListings, env, {
    action: 'update',
    id: 'l3',
    title: 'Steteskop',
    description: 'Çift başlıklı, klinik stajda bir dönem kullanıldı. Kulaklıkları yeni.',
    category: 'saglik',
    condition: 'iyi',
    price: 1200,
    photo: { type: 'image/png', size: 256, dataUrl: 'javascript:alert(1)' },
  }, { cookie: u4Cookie });
  assert.equal(badPhoto.status, 400);
  assert.ok(badPhoto.body.errors.photo);
});

test('UC2 remove: başkasında 403, silince açık teklifler kapanır ve favoriler temizlenir', async () => {
  const env = createEnv();

  // l4 (Kablosuz Kulaklık) sahibi u2; o1 (u1) pending, u3 favorilemiş durumda.
  const u1Cookie = await loginAs(env, 'u1');
  const forbidden = await callApi(postListings, env, { action: 'remove', id: 'l4' }, { cookie: u1Cookie });
  assert.equal(forbidden.status, 403);

  const u2Cookie = await loginAs(env, 'u2');
  const removed = await callApi(postListings, env, { action: 'remove', id: 'l4' }, { cookie: u2Cookie });
  assert.equal(removed.status, 200);

  const l4 = await getById(env.DB, 'listings', 'l4');
  assert.equal(l4.status, 'deleted');

  const o1 = await getById(env.DB, 'offers', 'o1');
  assert.equal(o1.status, 'rejected');

  const favs = await all(env.DB, 'SELECT * FROM favorites WHERE listingId = ?', 'l4');
  assert.equal(favs.length, 0);

  const notes = await all(env.DB, 'SELECT * FROM notifications WHERE userId = ? AND text LIKE ?', 'u1', '%kaldırıldı%');
  assert.equal(notes.length, 1);
});

// Altyapı (#1): şema + seed, _lib/db.js, _lib/auth.js, /api/state ve /api/auth demo girişi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnv, loginAs, callApi } from './helpers/d1.js';
import { onRequestGet as getState } from '../functions/api/state.js';
import { onRequestPost as authApi } from '../functions/api/auth.js';
import { requireUser, requireRole, currentUser, sessionToken } from '../functions/_lib/auth.js';
import { fromRow, toRow, notify, all, getById, insert, update, actions, ok, HttpError } from '../functions/_lib/db.js';

const req = (cookie) => new Request('http://localhost/', { headers: cookie ? { Cookie: cookie } : {} });

test('şema seed verisini birebir taşır (rapor hedefi ve JSON sütunları)', async () => {
  const env = createEnv();
  const report = await getById(env.DB, 'reports', 'r1');
  assert.deepEqual(report.target, { type: 'listing', id: 'l10', ownerId: 'u5' });
  const listing = await getById(env.DB, 'listings', 'l1');
  assert.deepEqual(listing.images, ['/assets/img/anatomi-atlasi.webp']);
  const offer = await getById(env.DB, 'offers', 'o3');
  assert.equal(offer.history.length, 2);
  const meetupCols = await all(env.DB, 'SELECT * FROM meetups');
  assert.deepEqual(meetupCols, []);
});

test('toRow/fromRow birbirinin tersidir', () => {
  const r = { id: 'r9', reporterId: 'u1', target: { type: 'user', id: 'u5', ownerId: 'u5' }, reason: 'spam', note: '', status: 'open', createdAt: 1 };
  assert.deepEqual(fromRow('reports', toRow('reports', r)), r);
  const n = toRow('notifications', { read: true });
  assert.equal(n.read, 1);
  assert.equal(fromRow('notifications', { read: 0 }).read, false);
  assert.equal(fromRow('users', null), null);
});

test('insert/update yardımcıları ve notify', async () => {
  const env = createEnv();
  await insert(env.DB, 'favorites', { userId: 'u2', listingId: 'l1' });
  await update(env.DB, 'listings', 'l1', { price: 600 });
  assert.equal((await getById(env.DB, 'listings', 'l1')).price, 600);
  await notify(env.DB, 'u2', 'deneme', '#/x', 123);
  const rows = await all(env.DB, 'SELECT * FROM notifications WHERE userId = ? AND text = ?', 'u2', 'deneme');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].link, '#/x');
});

test('GET /api/state: girişsiz kullanıcı gizli alan ve başkasının verisini görmez', async () => {
  const env = createEnv();
  const res = await callApi(getState, env, undefined, { method: 'GET' });
  assert.equal(res.status, 200);
  const { state } = res.body;
  assert.equal(state.session.userId, null);
  assert.equal(state.listings.length, 10);
  assert.ok(state.users.every((u) => !('passwordHash' in u) && !('salt' in u)));
  assert.deepEqual(state.offers, []);
  assert.deepEqual(state.notifications, []);
  assert.deepEqual(state.reports, []);
});

test('GET /api/state: kullanıcı yalnızca kendi teklif ve bildirimlerini, moderatör tüm raporları görür', async () => {
  const env = createEnv();
  const u1 = (await callApi(getState, env, undefined, { method: 'GET', cookie: await loginAs(env, 'u1') })).body.state;
  assert.equal(u1.session.userId, 'u1');
  assert.ok(u1.offers.length > 0 && u1.offers.every((o) => o.buyerId === 'u1' || o.sellerId === 'u1'));
  assert.ok(u1.notifications.every((n) => n.userId === 'u1'));
  assert.deepEqual(u1.reports, []);
  const mod = (await callApi(getState, env, undefined, { method: 'GET', cookie: await loginAs(env, 'mod') })).body.state;
  assert.equal(mod.reports.length, 1);
});

test('POST /api/auth demo-login: oturum cookie\'si verir, çıkış onu siler', async () => {
  const env = createEnv();
  const login = await callApi(authApi, env, { action: 'demo-login', userId: 'u2' });
  assert.equal(login.status, 200);
  assert.equal(login.body.user.id, 'u2');
  assert.equal(login.body.user.passwordHash, undefined);
  const setCookie = login.headers.get('Set-Cookie');
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Lax/);
  const cookie = setCookie.split(';')[0];
  assert.equal((await requireUser(req(cookie), env)).id, 'u2');

  const out = await callApi(authApi, env, { action: 'logout' }, { cookie });
  assert.equal(out.status, 200);
  assert.match(out.headers.get('Set-Cookie'), /Max-Age=0/);
  assert.equal(await currentUser(req(cookie), env), null);
});

test('POST /api/auth: geçersiz girdiler reddedilir', async () => {
  const env = createEnv();
  assert.equal((await callApi(authApi, env, { action: 'demo-login', userId: 'u5' })).status, 400);
  assert.equal((await callApi(authApi, env, { action: 'yok' })).status, 400);
  const bad = await callApi(authApi, env, 'bozuk-json');
  assert.equal(bad.status, 400);
  assert.equal(bad.body.ok, false);
  env.DB.sqlite.exec("UPDATE users SET status = 'banned' WHERE id = 'u1'");
  assert.equal((await callApi(authApi, env, { action: 'demo-login', userId: 'u1' })).status, 403);
});

test('requireUser / requireRole yetki ihlallerinde 401 ve 403 fırlatır', async () => {
  const env = createEnv();
  await assert.rejects(requireUser(req(), env), (e) => e instanceof HttpError && e.status === 401);
  await assert.rejects(requireUser(req('kp_session=sahte'), env), (e) => e.status === 401);
  const u1 = await loginAs(env, 'u1');
  await assert.rejects(requireRole(req(u1), env, 'moderator'), (e) => e.status === 403);
  assert.equal((await requireRole(req(await loginAs(env, 'mod')), env, 'moderator')).id, 'mod');
  env.DB.sqlite.exec("UPDATE users SET status = 'banned' WHERE id = 'u1'");
  await assert.rejects(requireUser(req(u1), env), (e) => e.status === 401);
});

test('süresi dolmuş oturum geçersizdir; cookie ayrıştırma', async () => {
  const env = createEnv();
  const cookie = await loginAs(env, 'u1');
  env.DB.sqlite.exec('UPDATE sessions SET expiresAt = 1');
  assert.equal(await currentUser(req(cookie), env), null);
  assert.equal(sessionToken(req('a=1; kp_session=abc; b=2')), 'abc');
  assert.equal(sessionToken(req('a=1')), null);
});

test('actions(): beklenmeyen hata 500 ve genel mesaj döner', async () => {
  const env = createEnv();
  const original = console.error;
  console.error = () => {};
  try {
    const h = actions({ patla: async () => { throw new Error('iç detay'); }, tamam: async () => ok({ x: 1 }) });
    const res = await callApi(h, env, { action: 'patla' });
    assert.equal(res.status, 500);
    assert.doesNotMatch(res.body.error, /iç detay/);
    assert.equal((await callApi(h, env, { action: 'tamam' })).body.x, 1);
  } finally {
    console.error = original;
  }
});

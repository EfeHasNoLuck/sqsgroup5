// UC7 moderasyon kararı, UC8 favoriler ve bildirimler uç noktaları (sunucu).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnv, loginAs, callApi } from './helpers/d1.js';
import { onRequestPost as moderation } from '../functions/api/moderation.js';
import { onRequestPost as favorites } from '../functions/api/favorites.js';
import { onRequestPost as notifications } from '../functions/api/notifications.js';
import { all, first, getById, insert } from '../functions/_lib/db.js';

const decide = (env, cookie, reportId, decision) => callApi(moderation, env, { action: 'decide', reportId, decision }, { cookie });

// r1: u4, u5'in l10 ilanını raporladı. l10'a u1 teklif verdi, u2 favoriledi.
async function arrange(env) {
  await insert(env.DB, 'offers', {
    id: 'o10', listingId: 'l10', sellerId: 'u5', buyerId: 'u1', amount: 900, status: 'pending',
    createdAt: 1, updatedAt: 1, expiresAt: Date.now() + 1e9, history: [],
  });
  await insert(env.DB, 'favorites', { userId: 'u2', listingId: 'l10' });
}

test('moderasyon: giriş yoksa 401, moderatör olmayan hesap 403 alır ve hiçbir şey değişmez', async () => {
  const env = createEnv();
  assert.equal((await decide(env, undefined, 'r1', 'dismiss')).status, 401);
  const res = await decide(env, await loginAs(env, 'u1'), 'r1', 'remove_listing');
  assert.equal(res.status, 403);
  assert.equal((await getById(env.DB, 'reports', 'r1')).status, 'open');
  assert.equal((await getById(env.DB, 'listings', 'l10')).status, 'active');
});

test('moderasyon: geçersiz girdiler reddedilir', async () => {
  const env = createEnv();
  const mod = await loginAs(env, 'mod');
  assert.equal((await decide(env, mod, 'yok', 'dismiss')).status, 404);
  assert.equal((await decide(env, mod, undefined, 'dismiss')).status, 404);
  assert.equal((await decide(env, mod, 'r1', 'sil')).status, 400);
  assert.equal((await decide(env, mod, 'r1', undefined)).status, 400);
  await insert(env.DB, 'reports', { id: 'r2', reporterId: 'u1', target: { type: 'user', id: 'u5', ownerId: 'u5' }, reason: 'spam', note: '', status: 'open', createdAt: 1 });
  const res = await decide(env, mod, 'r2', 'remove_listing');
  assert.equal(res.status, 400);
  assert.match(res.body.error, /Profil raporunda/);
  assert.equal((await decide(env, mod, 'r1', 'dismiss')).status, 200);
  const again = await decide(env, mod, 'r1', 'ban_user');
  assert.equal(again.status, 400);
  assert.match(again.body.error, /zaten işlenmiş/);
  assert.equal((await getById(env.DB, 'users', 'u5')).status, 'active');
});

test('ilanı kaldır: ilan kalkar, açık teklifler kapanır, favoriler düşer, taraflara bildirim gider', async () => {
  const env = createEnv();
  await arrange(env);
  const res = await decide(env, await loginAs(env, 'mod'), 'r1', 'remove_listing');
  assert.equal(res.status, 200);
  assert.equal((await getById(env.DB, 'listings', 'l10')).status, 'removed');
  const offer = await getById(env.DB, 'offers', 'o10');
  assert.equal(offer.status, 'rejected');
  assert.equal(offer.history.at(-1).action, 'auto-reject');
  assert.deepEqual(await all(env.DB, "SELECT * FROM favorites WHERE listingId = 'l10'"), []);
  assert.equal((await all(env.DB, 'SELECT * FROM favorites')).length, 2); // başka favoriler durur
  const report = await getById(env.DB, 'reports', 'r1');
  assert.deepEqual([report.status, report.decision, report.decidedBy], ['closed', 'remove_listing', 'mod']);
  assert.match((await first(env.DB, "SELECT text FROM notifications WHERE userId = 'u5'")).text, /kaldırıldı/);
  assert.match((await first(env.DB, "SELECT text FROM notifications WHERE userId = 'u1' AND text LIKE '%teklifin kapandı%'")).text, /Tablet/);
  assert.ok(await first(env.DB, "SELECT 1 FROM notifications WHERE userId = 'u4' AND text LIKE 'Raporun incelendi%'"));
});

test('kullanıcıyı uyar: yalnızca bildirim gider, hesap ve ilanlar değişmez', async () => {
  const env = createEnv();
  assert.equal((await decide(env, await loginAs(env, 'mod'), 'r1', 'warn_user')).status, 200);
  assert.match((await first(env.DB, "SELECT text FROM notifications WHERE userId = 'u5'")).text, /Moderasyon uyarısı/);
  assert.equal((await getById(env.DB, 'users', 'u5')).status, 'active');
  assert.equal((await getById(env.DB, 'listings', 'l10')).status, 'active');
});

test('kullanıcıyı banla: oturumlar silinir, ilanlar kalkar, teklif ve favoriler temizlenir', async () => {
  const env = createEnv();
  await arrange(env);
  const sellerCookie = await loginAs(env, 'u5');
  assert.equal((await decide(env, await loginAs(env, 'mod'), 'r1', 'ban_user')).status, 200);
  assert.equal((await getById(env.DB, 'users', 'u5')).status, 'banned');
  assert.deepEqual(await all(env.DB, "SELECT * FROM sessions WHERE userId = 'u5'"), []);
  assert.equal((await callApi(favorites, env, { action: 'add', listingId: 'l1' }, { cookie: sellerCookie })).status, 401);
  assert.equal((await getById(env.DB, 'listings', 'l10')).status, 'removed');
  assert.equal((await getById(env.DB, 'offers', 'o10')).status, 'rejected');
  assert.deepEqual(await all(env.DB, "SELECT * FROM favorites WHERE listingId = 'l10'"), []);
});

test('aynı hedefe ait diğer açık raporlar da kapanır; reddetmede kimsenin ilanı değişmez', async () => {
  const env = createEnv();
  await insert(env.DB, 'reports', { id: 'r2', reporterId: 'u2', target: { type: 'listing', id: 'l10', ownerId: 'u5' }, reason: 'spam', note: '', status: 'open', createdAt: 2 });
  assert.equal((await decide(env, await loginAs(env, 'mod'), 'r1', 'dismiss')).status, 200);
  assert.equal((await getById(env.DB, 'reports', 'r2')).status, 'closed');
  assert.equal((await getById(env.DB, 'reports', 'r2')).decision, 'dismiss');
  assert.equal((await getById(env.DB, 'listings', 'l10')).status, 'active');
});

test('favoriler: giriş şart, ekle / tekrar ekleme / çıkar', async () => {
  const env = createEnv();
  assert.equal((await callApi(favorites, env, { action: 'add', listingId: 'l1' })).status, 401);
  const cookie = await loginAs(env, 'u1');
  const add = await callApi(favorites, env, { action: 'add', listingId: 'l1' }, { cookie });
  assert.equal(add.status, 200);
  assert.equal(add.body.favorite, true);
  const dup = await callApi(favorites, env, { action: 'add', listingId: 'l1' }, { cookie });
  assert.equal(dup.status, 400);
  assert.match(dup.body.error, /zaten/);
  assert.equal((await all(env.DB, "SELECT * FROM favorites WHERE listingId = 'l1'")).length, 1);
  const rem = await callApi(favorites, env, { action: 'remove', listingId: 'l1' }, { cookie });
  assert.equal(rem.body.favorite, false);
  assert.equal((await all(env.DB, "SELECT * FROM favorites WHERE listingId = 'l1'")).length, 0);
  assert.equal((await callApi(favorites, env, { action: 'remove', listingId: 'l1' }, { cookie })).status, 200);
});

test('favoriler: geçersiz ilan, kaldırılmış ilan ve başkasının favorisine dokunulamaz', async () => {
  const env = createEnv();
  const cookie = await loginAs(env, 'u1');
  assert.equal((await callApi(favorites, env, { action: 'add' }, { cookie })).status, 400);
  assert.equal((await callApi(favorites, env, { action: 'add', listingId: 'yok' }, { cookie })).status, 400);
  env.DB.sqlite.exec("UPDATE listings SET status = 'removed' WHERE id = 'l1'");
  assert.equal((await callApi(favorites, env, { action: 'add', listingId: 'l1' }, { cookie })).status, 400);
  await callApi(favorites, env, { action: 'remove', listingId: 'l4' }, { cookie }); // l4'ü u3 favoriledi
  assert.equal((await all(env.DB, "SELECT * FROM favorites WHERE userId = 'u3'")).length, 1);
});

test('bildirimler: yalnızca kendi bildirimleri okundu olur, giriş şart', async () => {
  const env = createEnv();
  assert.equal((await callApi(notifications, env, { action: 'read' })).status, 401);
  await insert(env.DB, 'notifications', { id: 'nx1', userId: 'u1', text: 'a', link: '#/', read: false, at: 1 });
  await insert(env.DB, 'notifications', { id: 'nx2', userId: 'u2', text: 'b', link: '#/', read: false, at: 1 });
  assert.equal((await callApi(notifications, env, { action: 'read' }, { cookie: await loginAs(env, 'u1') })).status, 200);
  assert.equal((await getById(env.DB, 'notifications', 'nx1')).read, true);
  assert.equal((await getById(env.DB, 'notifications', 'nx2')).read, false);
  assert.equal((await callApi(notifications, env, { action: 'yok' }, { cookie: await loginAs(env, 'u1') })).status, 400);
});

test('profil raporunda uyarı ve ban doğrudan raporlanan kullanıcıya uygulanır', async () => {
  const env = createEnv();
  const mod = await loginAs(env, 'mod');
  await insert(env.DB, 'reports', { id: 'r2', reporterId: 'u1', target: { type: 'user', id: 'u3', ownerId: 'u3' }, reason: 'spam', note: '', status: 'open', createdAt: 1 });
  await insert(env.DB, 'reports', { id: 'r3', reporterId: 'u1', target: { type: 'user', id: 'u4', ownerId: 'u4' }, reason: 'spam', note: '', status: 'open', createdAt: 2 });
  assert.equal((await decide(env, mod, 'r2', 'warn_user')).status, 200);
  assert.ok(await first(env.DB, "SELECT 1 FROM notifications WHERE userId = 'u3' AND text LIKE 'Moderasyon uyarısı%'"));
  assert.equal((await decide(env, mod, 'r3', 'ban_user')).status, 200);
  assert.equal((await getById(env.DB, 'users', 'u4')).status, 'banned');
  assert.deepEqual(await all(env.DB, "SELECT * FROM listings WHERE sellerId = 'u4' AND status = 'active'"), []);
});

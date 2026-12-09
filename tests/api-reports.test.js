// UC6 (#3): POST /api/reports — rapor oluşturma, kurallar ve moderatör bildirimi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnv, loginAs, callApi } from './helpers/d1.js';
import { onRequestPost as reportsApi } from '../functions/api/reports.js';
import { all, getById } from '../functions/_lib/db.js';

const create = (env, cookie, target, reason = 'spam', note = '') =>
  callApi(reportsApi, env, { action: 'create', target, reason, note }, { cookie });

test('girişsiz kullanıcı rapor oluşturamaz ve listeleyemez (401)', async () => {
  const env = createEnv();
  assert.equal((await create(env, undefined, { type: 'listing', id: 'l1' })).status, 401);
  assert.equal((await callApi(reportsApi, env, { action: 'mine' })).status, 401);
});

test('normal akış: rapor kaydolur, moderatöre bildirim gider, "mine" listeler', async () => {
  const env = createEnv();
  const cookie = await loginAs(env, 'u1');
  const res = await create(env, cookie, { type: 'listing', id: 'l1' }, 'uygunsuz', '  fotoğraf başka ilandan  ');
  assert.equal(res.status, 200);
  const saved = await getById(env.DB, 'reports', res.body.report.id);
  assert.equal(saved.reporterId, 'u1');
  assert.deepEqual(saved.target, { type: 'listing', id: 'l1', ownerId: 'u3' });
  assert.equal(saved.reason, 'uygunsuz');
  assert.equal(saved.note, 'fotoğraf başka ilandan');
  assert.equal(saved.status, 'open');
  const notes = await all(env.DB, "SELECT * FROM notifications WHERE userId = 'mod' AND text = ?", 'Moderasyon kuyruğuna yeni bir rapor düştü.');
  assert.equal(notes.length, 1);
  assert.equal(notes[0].link, '#/moderasyon');

  const user = await create(env, cookie, { type: 'user', id: 'u5' }, 'dolandiricilik');
  assert.equal(user.status, 200);
  assert.deepEqual(user.body.report.target, { type: 'user', id: 'u5', ownerId: 'u5' });

  const mine = await callApi(reportsApi, env, { action: 'mine' }, { cookie });
  assert.equal(mine.body.reports.length, 2);
  assert.ok(mine.body.reports.every((r) => r.reporterId === 'u1'));
});

test('geçersiz girdiler reddedilir: neden, hedef, uzun not', async () => {
  const env = createEnv();
  const cookie = await loginAs(env, 'u1');
  const noReason = await create(env, cookie, { type: 'listing', id: 'l1' }, '');
  assert.equal(noReason.status, 400);
  assert.equal(noReason.body.error, 'Bir rapor nedeni seç.');
  assert.equal((await create(env, cookie, { type: 'listing', id: 'yok' })).status, 404);
  assert.equal((await create(env, cookie, { type: 'user', id: 'yok' })).status, 404);
  assert.equal((await create(env, cookie, { type: 'baska', id: 'l1' })).status, 400);
  assert.equal((await create(env, cookie, undefined)).status, 400);
  assert.equal((await create(env, cookie, { type: 'listing', id: 'l1' }, 'spam', 'x'.repeat(501))).status, 400);
  assert.equal((await all(env.DB, "SELECT * FROM reports WHERE reporterId = 'u1'")).length, 0);
});

test('kendi ilanı ve profili raporlanamaz; istemcinin gönderdiği ownerId yok sayılır', async () => {
  const env = createEnv();
  const cookie = await loginAs(env, 'u1');
  // l6 Ayşe'nin (u1) ilanı; sahte ownerId ile kural atlatılamaz.
  const own = await create(env, cookie, { type: 'listing', id: 'l6', ownerId: 'u2' });
  assert.equal(own.status, 400);
  assert.equal(own.body.error, 'Kendi ilanını ya da profilini raporlayamazsın.');
  assert.equal((await create(env, cookie, { type: 'user', id: 'u1' })).status, 400);
  // Başkasının ilanında sahte ownerId kaydedilmez, gerçek satıcı yazılır.
  const spoof = await create(env, cookie, { type: 'listing', id: 'l1', ownerId: 'u1' });
  assert.equal(spoof.status, 200);
  assert.equal((await getById(env.DB, 'reports', spoof.body.report.id)).target.ownerId, 'u3');
});

test('aynı hedef ikinci kez raporlanamaz', async () => {
  const env = createEnv();
  const cookie = await loginAs(env, 'u1');
  assert.equal((await create(env, cookie, { type: 'listing', id: 'l2' })).status, 200);
  const again = await create(env, cookie, { type: 'listing', id: 'l2' }, 'uygunsuz');
  assert.equal(again.status, 400);
  assert.equal(again.body.error, 'Bunu zaten raporladın, moderatörler inceliyor.');
});

test('günde en fazla 5 rapor; 6. reddedilir', async () => {
  const env = createEnv();
  const cookie = await loginAs(env, 'u1');
  for (const id of ['l1', 'l2', 'l3', 'l4', 'l5']) {
    assert.equal((await create(env, cookie, { type: 'listing', id })).status, 200);
  }
  const sixth = await create(env, cookie, { type: 'listing', id: 'l7' });
  assert.equal(sixth.status, 400);
  assert.equal(sixth.body.error, 'Günlük rapor limitine ulaştın. Yarın tekrar deneyebilirsin.');
  assert.equal((await all(env.DB, "SELECT * FROM reports WHERE reporterId = 'u1'")).length, 5);
});

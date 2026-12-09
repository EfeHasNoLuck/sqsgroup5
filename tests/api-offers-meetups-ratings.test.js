// UC4 teklifler, kampüste buluşma ve UC5 satıldı + puanlama uç noktaları (sunucu).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnv, loginAs, callApi } from './helpers/d1.js';
import { onRequestPost as offersApi } from '../functions/api/offers.js';
import { onRequestPost as meetupsApi } from '../functions/api/meetups.js';
import { onRequestPost as ratingsApi } from '../functions/api/ratings.js';
import { onRequestGet as stateApi } from '../functions/api/state.js';
import { all, first, getById, insert } from '../functions/_lib/db.js';
import { generateSlots } from '../public/src/domain/meetups.js';

const offerPost = (env, cookie, body) => callApi(offersApi, env, body, { cookie });
const meetupPost = (env, cookie, body) => callApi(meetupsApi, env, body, { cookie });
const ratingPost = (env, cookie, body) => callApi(ratingsApi, env, body, { cookie });

test('UC4 teklifler: yetki ihlalleri (401/403) ve geçersiz girdiler (400/404)', async () => {
  const env = createEnv();
  assert.equal((await offerPost(env, undefined, { action: 'create', listingId: 'l1', amount: 500 })).status, 401);

  const u1 = await loginAs(env, 'u1');
  const u3 = await loginAs(env, 'u3'); // l1 (650 TL) sahibi
  const u4 = await loginAs(env, 'u4');

  // Kendi ilanına teklif → 403
  assert.equal((await offerPost(env, u3, { action: 'create', listingId: 'l1', amount: 500 })).status, 403);
  // Geçersiz tutarlar ve olmayan ilan → 400
  assert.equal((await offerPost(env, u1, { action: 'create', listingId: 'l1', amount: 300 })).status, 400); // min 325
  assert.equal((await offerPost(env, u1, { action: 'create', listingId: 'l1', amount: 700 })).status, 400); // > 650
  assert.equal((await offerPost(env, u1, { action: 'create', listingId: 'l1', amount: '500' })).status, 400);
  assert.equal((await offerPost(env, u1, { action: 'create', listingId: 'yok', amount: 500 })).status, 400);

  // o1: u1 alıcı, u2 satıcı, pending. Alıcı ve yabancı kabul edemez (403); olmayan teklif 404.
  assert.equal((await offerPost(env, u1, { action: 'accept', offerId: 'o1' })).status, 403);
  assert.equal((await offerPost(env, u4, { action: 'accept', offerId: 'o1' })).status, 403);
  assert.equal((await offerPost(env, u1, { action: 'accept', offerId: 'yok' })).status, 404);
  assert.equal((await offerPost(env, u1, { action: 'bilinmeyen', offerId: 'o1' })).status, 400);
});

test('UC4 teklifler: oluşturma, çift teklif reddi, karşı teklif, geri çekme ve kabulde diğer tekliflerin kapanması', async () => {
  const env = createEnv();
  const u1 = await loginAs(env, 'u1');
  const u2 = await loginAs(env, 'u2');
  const u3 = await loginAs(env, 'u3'); // l1 (650 TL) sahibi
  const u4 = await loginAs(env, 'u4');

  // u1 l1'e teklif verir, ikinci açık teklifi reddedilir
  const c1 = await offerPost(env, u1, { action: 'create', listingId: 'l1', amount: 500 });
  assert.equal(c1.status, 200);
  const oId1 = c1.body.offer.id;
  assert.equal((await offerPost(env, u1, { action: 'create', listingId: 'l1', amount: 550 })).status, 400);

  // u2 de l1'e teklif verir (kabulde otomatik kapanacak)
  const c2 = await offerPost(env, u2, { action: 'create', listingId: 'l1', amount: 520 });
  assert.equal(c2.status, 200);
  const oId2 = c2.body.offer.id;

  // u4 teklif verip geri çeker
  const c4 = await offerPost(env, u4, { action: 'create', listingId: 'l1', amount: 510 });
  assert.equal((await offerPost(env, u4, { action: 'withdraw', offerId: c4.body.offer.id })).status, 200);
  assert.equal((await getById(env.DB, 'offers', c4.body.offer.id)).status, 'withdrawn');

  // Satıcı u3, u1'in teklifine aynı tutarla karşı teklif veremez, 600 ile verir
  assert.equal((await offerPost(env, u3, { action: 'counter', offerId: oId1, amount: 500 })).status, 400);
  const cnt = await offerPost(env, u3, { action: 'counter', offerId: oId1, amount: 600 });
  assert.equal(cnt.status, 200);
  assert.equal(cnt.body.offer.status, 'countered');

  // Alıcı u1 karşı teklifi kabul eder → oId2 otomatik reddedilir ve u2'ye bildirim gider
  const acc = await offerPost(env, u1, { action: 'accept', offerId: oId1 });
  assert.equal(acc.status, 200);
  assert.equal(acc.body.offer.status, 'accepted');
  const closed = await getById(env.DB, 'offers', oId2);
  assert.equal(closed.status, 'rejected');
  assert.equal(closed.history.at(-1).action, 'auto-reject');
  assert.ok(await first(env.DB, "SELECT 1 FROM notifications WHERE userId = 'u2' AND text LIKE '%teklifin kapandı%'"));

  // Satıcı o1'i reddedebilir (normal reject akışı)
  const rejOffer = await offerPost(env, u2, { action: 'reject', offerId: 'o1' });
  assert.equal(rejOffer.status, 200);
  assert.equal(rejOffer.body.offer.status, 'rejected');

  // Pasif ilana yanıt reddedilir (withdraw hariç)
  const c5 = await offerPost(env, u1, { action: 'create', listingId: 'l4', amount: 1400 });
  env.DB.sqlite.exec("UPDATE listings SET status = 'removed' WHERE id = 'l4'");
  assert.equal((await offerPost(env, u2, { action: 'reject', offerId: c5.body.offer.id })).status, 400);
  assert.equal((await offerPost(env, u1, { action: 'withdraw', offerId: c5.body.offer.id })).status, 200);
});

test('UC4 48 saat süre dolumu: GET /api/state okumada ve yanıtta sunucuda hesaplanır', async () => {
  const env = createEnv();
  const u1 = await loginAs(env, 'u1');
  const u2 = await loginAs(env, 'u2');

  // o1'in süresini geçmişe çek → /api/state okumada expired olur ve alıcıya bildirim düşer
  env.DB.sqlite.exec("UPDATE offers SET expiresAt = 1 WHERE id = 'o1'");
  const st = await callApi(stateApi, env, undefined, { method: 'GET', cookie: u1 });
  assert.equal(st.status, 200);
  const o1 = st.body.state.offers.find((o) => o.id === 'o1');
  assert.equal(o1.status, 'expired');
  assert.ok(st.body.state.notifications.some((n) => n.text.includes('48 saat')));

  // Süresi dolmuş teklif varken aynı alıcı yeni teklif verebilir
  const fresh = await offerPost(env, u1, { action: 'create', listingId: 'l4', amount: 1400 });
  assert.equal(fresh.status, 200);

  // Yeni teklifin süresini geçmişe çekip satıcı kabul etmeye çalışırsa 400 + D1'de expired kaydedilir
  env.DB.sqlite.exec(`UPDATE offers SET expiresAt = 1 WHERE id = '${fresh.body.offer.id}'`);
  const late = await offerPost(env, u2, { action: 'accept', offerId: fresh.body.offer.id });
  assert.equal(late.status, 400);
  assert.match(late.body.error, /süresi doldu/);
  assert.equal((await getById(env.DB, 'offers', fresh.body.offer.id)).status, 'expired');
});

test('buluşma: müsaitlik, planlama, ana giriş ve çakışma reddi, iptal', async () => {
  const env = createEnv();
  assert.equal((await meetupPost(env, undefined, { action: 'availability', availability: [] })).status, 401);

  const u1 = await loginAs(env, 'u1');
  const u2 = await loginAs(env, 'u2');
  const u3 = await loginAs(env, 'u3');

  // Geçersiz müsaitlik verileri reddedilir
  assert.equal((await meetupPost(env, u2, { action: 'availability', availability: 'yanlis' })).status, 400);
  assert.equal((await meetupPost(env, u2, { action: 'availability', availability: [null] })).status, 400);
  assert.equal((await meetupPost(env, u2, { action: 'availability', availability: [{ day: 9, start: '10:00', end: '11:00' }] })).status, 400);
  assert.equal((await meetupPost(env, u2, { action: 'availability', availability: [{ day: 1, start: 10, end: '11:00' }] })).status, 400);
  assert.equal((await meetupPost(env, u2, { action: 'availability', availability: [{ day: 1, start: '25:00', end: '26:00' }] })).status, 400);
  assert.equal((await meetupPost(env, u2, { action: 'availability', availability: [{ day: 1, start: '14:00', end: '13:00' }] })).status, 400);

  // Satıcı u2 tüm günler 10:00-18:00 müsaitlik kaydeder
  const allDays = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, start: '10:00', end: '18:00' }));
  const availRes = await meetupPost(env, u2, { action: 'availability', availability: allDays });
  assert.equal(availRes.status, 200);
  assert.equal((await getById(env.DB, 'users', 'u2')).availability.length, 7);

  const slots = generateSlots(allDays, Date.now());
  const slot0 = slots[0].start;
  const slot1 = slots[1].start;

  // o2: l2 için u1 alıcı, u2 satıcı, accepted. Yabancı planlayamaz (403); olmayan teklif 404; geçersiz saat 400.
  assert.equal((await meetupPost(env, u3, { action: 'schedule', offerId: 'o2', pointId: 'kafe', slotStart: slot0 })).status, 403);
  assert.equal((await meetupPost(env, u1, { action: 'schedule', offerId: 'yok', pointId: 'kafe', slotStart: slot0 })).status, 404);
  assert.equal((await meetupPost(env, u1, { action: 'schedule', offerId: 'o2', pointId: 'kafe', slotStart: 'x' })).status, 400);

  // Ana giriş (ana-giris), müsaitlik dışı saat ve kabul edilmemiş teklif (o1) sunucuda reddedilir
  assert.equal((await meetupPost(env, u1, { action: 'schedule', offerId: 'o2', pointId: 'ana-giris', slotStart: slot0 })).status, 400);
  assert.equal((await meetupPost(env, u1, { action: 'schedule', offerId: 'o2', pointId: 'kafe', slotStart: slot0 + 15 * 60000 })).status, 400);
  assert.equal((await meetupPost(env, u1, { action: 'schedule', offerId: 'o1', pointId: 'kafe', slotStart: slot0 })).status, 400);

  // Geçerli planlama
  const m1 = await meetupPost(env, u1, { action: 'schedule', offerId: 'o2', pointId: 'kafe', slotStart: slot0 });
  assert.equal(m1.status, 200);

  // Aynı teklife ikinci buluşma reddedilir
  assert.equal((await meetupPost(env, u1, { action: 'schedule', offerId: 'o2', pointId: 'a-calisma', slotStart: slot1 })).status, 400);

  // Başka alıcının (u3) aynı satıcıyla (u2) aynı slotta buluşması çakışma nedeniyle sunucuda reddedilir
  await insert(env.DB, 'offers', {
    id: 'o99', listingId: 'l7', sellerId: 'u2', buyerId: 'u3', amount: 1200, status: 'accepted',
    createdAt: 1, updatedAt: 1, expiresAt: Date.now() + 1e9, history: [],
  });
  const clash = await meetupPost(env, u3, { action: 'schedule', offerId: 'o99', pointId: 'a-bahce', slotStart: slot0 });
  assert.equal(clash.status, 400);
  assert.match(clash.body.error, /başka bir buluşması/);

  // Farklı slotta satıcı da planlayıp iptal edebilir
  const m2 = await meetupPost(env, u2, { action: 'schedule', offerId: 'o99', pointId: 'a-bahce', slotStart: slot1 });
  assert.equal(m2.status, 200);
  assert.equal((await meetupPost(env, u2, { action: 'cancel', meetupId: m2.body.meetup.id })).status, 200);

  // İptal: yabancı 403, olmayan 404, taraf iptal eder → cancelled
  assert.equal((await meetupPost(env, u3, { action: 'cancel', meetupId: m1.body.meetup.id })).status, 403);
  assert.equal((await meetupPost(env, u1, { action: 'cancel', meetupId: 'yok' })).status, 404);
  assert.equal((await meetupPost(env, u1, { action: 'cancel', meetupId: m1.body.meetup.id })).status, 200);
  assert.equal((await getById(env.DB, 'meetups', m1.body.meetup.id)).status, 'cancelled');
});

test('UC5 satıldı + karşılıklı puanlama: uçtan uca iki kullanıcı akışı ve kısıtlar', async () => {
  const env = createEnv();
  const u1 = await loginAs(env, 'u1'); // alıcı
  const u2 = await loginAs(env, 'u2'); // satıcı (l2 sahibi, o2 accepted)
  const u3 = await loginAs(env, 'u3'); // yabancı

  // Yetki ve geçersiz girdi kontrolleri
  assert.equal((await ratingPost(env, undefined, { action: 'mark-sold', listingId: 'l2' })).status, 401);
  assert.equal((await ratingPost(env, u2, { action: 'mark-sold', listingId: 'yok' })).status, 404);
  assert.equal((await ratingPost(env, u1, { action: 'mark-sold', listingId: 'l2' })).status, 403); // alıcı işaretleyemez
  assert.equal((await ratingPost(env, u2, { action: 'mark-sold', listingId: 'l7' })).status, 400); // kabul edilmiş teklif yok

  // l2'ye favori, planlanmış buluşma ve açık yedek teklif ekle
  await insert(env.DB, 'favorites', { userId: 'u3', listingId: 'l2' });
  await insert(env.DB, 'offers', {
    id: 'o2-other', listingId: 'l2', sellerId: 'u2', buyerId: 'u4', amount: 350, status: 'pending',
    createdAt: 1, updatedAt: 1, expiresAt: Date.now() + 1e9, history: [],
  });
  const allDays = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, start: '10:00', end: '18:00' }));
  await meetupPost(env, u2, { action: 'availability', availability: allDays });
  const slot = generateSlots(allDays, Date.now())[0].start;
  const m = await meetupPost(env, u1, { action: 'schedule', offerId: 'o2', pointId: 'b-calisma', slotStart: slot });
  assert.equal(m.status, 200);

  // Satılmadan önce puanlama reddedilir
  assert.equal((await ratingPost(env, u1, { action: 'rate', offerId: 'o2', score: 5 })).status, 400);

  // Satıcı satıldı işaretler → ilan sold, buluşma completed, açık teklif rejected, favori silinir
  const sold = await ratingPost(env, u2, { action: 'mark-sold', listingId: 'l2' });
  assert.equal(sold.status, 200);
  assert.equal(sold.body.offer.id, 'o2');
  const l2 = await getById(env.DB, 'listings', 'l2');
  assert.equal(l2.status, 'sold');
  assert.equal(l2.buyerId, 'u1');
  assert.equal((await getById(env.DB, 'meetups', m.body.meetup.id)).status, 'completed');
  assert.equal((await getById(env.DB, 'offers', 'o2-other')).status, 'rejected');
  assert.deepEqual(await all(env.DB, "SELECT * FROM favorites WHERE listingId = 'l2'"), []);
  // İkinci kez satıldı işaretlenemez
  assert.equal((await ratingPost(env, u2, { action: 'mark-sold', listingId: 'l2' })).status, 400);

  // Puanlama yetki ve sınır kontrolleri
  assert.equal((await ratingPost(env, u3, { action: 'rate', offerId: 'o2', score: 5 })).status, 403);
  assert.equal((await ratingPost(env, u1, { action: 'rate', offerId: 'o2', score: 0 })).status, 400);
  assert.equal((await ratingPost(env, u1, { action: 'rate', offerId: 'o2', score: 6 })).status, 400);
  assert.equal((await ratingPost(env, u1, { action: 'rate', offerId: 'o2', score: '5' })).status, 400);
  assert.equal((await ratingPost(env, u1, { action: 'rate', offerId: 'yok', score: 5 })).status, 400);

  // Karşılıklı puanlama (her taraf 1 kez)
  const r1 = await ratingPost(env, u1, { action: 'rate', offerId: 'o2', score: 5 });
  assert.equal(r1.status, 200);
  assert.equal(r1.body.rating.rateeId, 'u2');
  assert.equal((await ratingPost(env, u1, { action: 'rate', offerId: 'o2', score: 4 })).status, 400); // ikinci kez yasak

  const r2 = await ratingPost(env, u2, { action: 'rate', offerId: 'o2', score: 4 });
  assert.equal(r2.status, 200);
  assert.equal(r2.body.rating.rateeId, 'u1');
  assert.ok(await first(env.DB, "SELECT 1 FROM notifications WHERE userId = 'u2' AND text LIKE '%5 yıldız%'"));
  assert.ok(await first(env.DB, "SELECT 1 FROM notifications WHERE userId = 'u1' AND text LIKE '%4 yıldız%'"));
});

// UC5 puanlama, UC6 raporlama, UC7 moderasyon, UC8 favoriler
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  canMarkSold, validateRating, averageRating, validateReport, resolveReport,
  addFavorite, removeFavorite, priceDropRecipients, pruneFavorites,
} from '../public/src/domain/trust.js';

const listing = { id: 'l1', sellerId: 's', status: 'active', price: 500 };
const accepted = { id: 'o1', listingId: 'l1', buyerId: 'b', sellerId: 's', status: 'accepted' };

test('satıldı işaretlemek için sahiplik ve kabul edilmiş teklif gerekir', () => {
  assert.equal(canMarkSold(listing, [accepted], 's'), null);
  assert.match(canMarkSold(listing, [accepted], 'b'), /sahibi/);
  assert.match(canMarkSold(listing, [{ ...accepted, status: 'pending' }], 's'), /kabul edilmiş/);
  assert.match(canMarkSold({ ...listing, status: 'sold' }, [accepted], 's'), /aktif değil/);
});

test('puan 1–5 arası, yalnızca taraflar ve bir kez', () => {
  const sold = { ...listing, status: 'sold' };
  const base = { offer: accepted, listing: sold };
  assert.equal(validateRating({ ...base, score: 5, raterId: 'b' }), null);
  assert.match(validateRating({ ...base, score: 0, raterId: 'b' }), /1 ile 5/);
  assert.match(validateRating({ ...base, score: 4.5, raterId: 'b' }), /1 ile 5/);
  assert.match(validateRating({ ...base, score: 5, raterId: 'x' }), /tarafı değilsin/);
  assert.match(validateRating({ ...base, score: 5, raterId: 'b', existingRatings: [{ offerId: 'o1', raterId: 'b' }] }), /zaten/);
  assert.match(validateRating({ offer: accepted, listing, score: 5, raterId: 'b' }), /tamamlanmış/);
});

test('ortalama puan tek ondalıkla', () => {
  assert.deepEqual(averageRating([]), { average: null, count: 0 });
  assert.deepEqual(averageRating([{ score: 5 }, { score: 4 }, { score: 4 }]), { average: 4.3, count: 3 });
});

const target = { type: 'listing', id: 'l1', ownerId: 's' };
const DAY = 24 * 60 * 60 * 1000;

test('rapor kuralları: neden, kendi ilanı, tekrar, günlük limit', () => {
  assert.equal(validateReport({ reporterId: 'b', target, reason: 'spam', now: 0 }), null);
  assert.match(validateReport({ reporterId: 'b', target, reason: 'yok', now: 0 }), /neden/);
  assert.match(validateReport({ reporterId: 's', target, reason: 'spam', now: 0 }), /Kendi/);
  assert.match(validateReport({ reporterId: 'b', target: { type: 'user', id: 'b' }, reason: 'spam', now: 0 }), /Kendi/);
  const existing = [{ reporterId: 'b', target, createdAt: 0 }];
  assert.match(validateReport({ reporterId: 'b', target, reason: 'spam', existingReports: existing, now: 1 }), /zaten/);
  const five = Array.from({ length: 5 }, (_, i) => ({ reporterId: 'b', target: { type: 'listing', id: `x${i}` }, createdAt: 0 }));
  assert.match(validateReport({ reporterId: 'b', target, reason: 'spam', existingReports: five, now: 1 }), /Günlük/);
  assert.equal(validateReport({ reporterId: 'b', target, reason: 'spam', existingReports: five, now: DAY + 1 }), null);
});

test('moderasyon: yalnızca moderatör, açık rapor ve geçerli karar', () => {
  const report = { id: 'r1', status: 'open', target };
  const mod = { id: 'm', role: 'moderator' };
  const r = resolveReport(report, { decision: 'remove_listing', moderator: mod, now: 5 });
  assert.equal(r.ok, true);
  assert.equal(r.report.status, 'closed');
  assert.equal(r.report.decidedBy, 'm');
  assert.match(resolveReport(report, { decision: 'dismiss', moderator: { id: 'u', role: 'user' }, now: 5 }).error, /moderatörlere/);
  assert.match(resolveReport(r.report, { decision: 'dismiss', moderator: mod, now: 6 }).error, /zaten işlenmiş/);
  assert.match(resolveReport({ ...report, target: { type: 'user', id: 'u' } }, { decision: 'remove_listing', moderator: mod, now: 5 }).error, /Profil/);
});

test('favori: tekrar eklenmez, fiyat düşünce bildirim alıcıları', () => {
  let favs = addFavorite([], 'b', 'l1').favorites;
  assert.equal(addFavorite(favs, 'b', 'l1').ok, false);
  favs = addFavorite(favs, 'c', 'l1').favorites;
  assert.deepEqual(priceDropRecipients(favs, listing, 500, 450), ['b', 'c']);
  assert.deepEqual(priceDropRecipients(favs, listing, 500, 550), [], 'fiyat artınca bildirim yok');
  assert.deepEqual(priceDropRecipients(favs, listing, 500, 500), []);
  assert.deepEqual(removeFavorite(favs, 'b', 'l1'), [{ userId: 'c', listingId: 'l1' }]);
});

test('satılan ve silinen ilanlar favorilerden düşer', () => {
  const favs = [{ userId: 'b', listingId: 'l1' }, { userId: 'b', listingId: 'l2' }];
  const listings = [{ id: 'l1', status: 'active' }, { id: 'l2', status: 'sold' }];
  assert.deepEqual(pruneFavorites(favs, listings), [{ userId: 'b', listingId: 'l1' }]);
});

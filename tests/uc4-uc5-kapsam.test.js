// UC4, buluşma ve UC5 beyaz kutu dal kapsamı ek testleri (#7).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  awaitingParty, validateNewOffer, createOffer, transitionOffer, OFFER_STATUS,
} from '../public/src/domain/offers.js';
import {
  generateSlots, validateMeetupRequest, canCancelMeetup, mergeAvailability,
} from '../public/src/domain/meetups.js';
import { canMarkSold, validateRating } from '../public/src/domain/trust.js';

const listing = { id: 'l1', sellerId: 's', price: 1000, status: 'active' };
const at = (d, h, m = 0) => new Date(2026, 10, d, h, m).getTime();

test('UC4: kapalı teklifte awaitingParty null döner, null ilan ve sıfır tutar reddedilir', () => {
  const o = createOffer({ id: 'o1', listing, buyerId: 'b', amount: 800, now: 0 });
  const accepted = transitionOffer(o, 'accept', 's', { listingPrice: 1000, now: 10 }).offer;
  assert.equal(awaitingParty(accepted), null);
  assert.match(validateNewOffer({ listing: null, buyerId: 'b', amount: 800 }), /aktif değil/);
  assert.match(validateNewOffer({ listing, buyerId: 'b', amount: 0 }), /Geçerli/);
  const expired = { ...o, status: OFFER_STATUS.EXPIRED };
  assert.match(transitionOffer(expired, 'accept', 's', { listingPrice: 1000, now: 10 }).error, /yapılamaz/);
});

test('buluşma: geçmiş/null slot, satıcı çakışması, satıcı iptali ve dakikasız saat', () => {
  const monday8 = at(23, 8, 0);
  const avail = [{ day: 1, start: '12', end: '13' }];
  const slots = generateSlots(avail, monday8, { days: 1 });
  assert.equal(slots.length, 2);

  const offer = { id: 'o1', listingId: 'l1', buyerId: 'b', sellerId: 's', status: 'accepted' };
  assert.match(validateMeetupRequest({ offer: null, pointId: 'kafe', slot: slots[0], availableSlots: slots, now: monday8 }), /kabul edilmiş/);
  assert.match(validateMeetupRequest({ offer, pointId: 'kafe', slot: null, availableSlots: slots, now: monday8 }), /Gelecekte/);
  const pastSlot = { start: monday8 - 1000, end: monday8 + 1000 };
  assert.match(validateMeetupRequest({ offer, pointId: 'kafe', slot: pastSlot, availableSlots: slots, now: monday8 }), /Gelecekte/);

  // Satıcı tarafında çakışma
  const sellerClash = [{ id: 'm2', offerId: 'o9', buyerId: 'other', sellerId: 's', status: 'planned', start: slots[0].start, end: slots[0].end }];
  assert.match(validateMeetupRequest({ offer, pointId: 'kafe', slot: slots[0], availableSlots: slots, existingMeetups: sellerClash, now: monday8 }), /başka bir buluşması/);

  // Satıcı da planlı buluşmayı iptal edebilir
  assert.equal(canCancelMeetup({ buyerId: 'b', sellerId: 's', status: 'planned' }, 's'), true);

  // Örtüşen ve aynı gün birden fazla blok birleştirme
  const merged = mergeAvailability([
    { day: 1, start: '12:00', end: '14:00' },
    { day: 1, start: '13:00', end: '13:30' },
  ]);
  assert.deepEqual(merged, [{ day: 1, start: 720, end: 840 }]);
});

test('UC5: null ilan satıldı yapılamaz, satıcı puanı ve 6 puan reddi', () => {
  assert.match(canMarkSold(null, [], 's'), /sahibi/);
  const sold = { ...listing, status: 'sold' };
  const offer = { id: 'o1', listingId: 'l1', buyerId: 'b', sellerId: 's', status: 'accepted' };
  assert.equal(validateRating({ score: 5, raterId: 's', offer, listing: sold }), null);
  assert.match(validateRating({ score: 6, raterId: 'b', offer, listing: sold }), /1 ile 5/);
  assert.match(validateRating({ score: 5, raterId: 'b', offer: null, listing: sold }), /tamamlanmış/);
});

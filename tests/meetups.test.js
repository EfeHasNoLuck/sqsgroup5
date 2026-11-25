// Kampüste buluşma planlama
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateSlots, validateMeetupRequest, overlaps, mergeAvailability, canCancelMeetup } from '../public/src/domain/meetups.js';

// 2026-11-23 Pazartesi 08:00 (yerel saat)
const MONDAY_8 = new Date(2026, 10, 23, 8, 0).getTime();
const at = (d, h, m = 0) => new Date(2026, 10, d, h, m).getTime();
const availability = [{ day: 1, start: '12:00', end: '13:00' }, { day: 3, start: '15:00', end: '16:00' }];

test('müsaitlikten 30 dakikalık slotlar üretilir', () => {
  const slots = generateSlots(availability, MONDAY_8, { days: 7 });
  assert.deepEqual(slots.map((s) => s.start), [at(23, 12), at(23, 12, 30), at(25, 15), at(25, 15, 30)]);
  assert.equal(slots[0].end - slots[0].start, 30 * 60 * 1000);
});

test('geçmiş ve 1 saatten yakın slotlar gösterilmez', () => {
  const slots = generateSlots(availability, at(23, 11, 45), { days: 1 });
  assert.deepEqual(slots, [], '12:00 ve 12:30 bir saatten yakın');
  assert.equal(generateSlots(availability, at(23, 11, 0), { days: 1 }).length, 2);
  assert.deepEqual(generateSlots(availability, at(23, 11, 15), { days: 1 }).map((s) => s.start), [at(23, 12, 30)]);
});

test('çakışma kontrolü', () => {
  assert.equal(overlaps({ start: 0, end: 10 }, { start: 5, end: 15 }), true);
  assert.equal(overlaps({ start: 0, end: 10 }, { start: 10, end: 20 }), false);
});

const offer = { id: 'o1', listingId: 'l1', buyerId: 'b', sellerId: 's', status: 'accepted' };

test('geçerli buluşma isteği', () => {
  const availableSlots = generateSlots(availability, MONDAY_8);
  const slot = availableSlots[0];
  assert.equal(validateMeetupRequest({ offer, pointId: 'a-calisma', slot, availableSlots, now: MONDAY_8 }), null);
});

test('kabul edilmemiş teklif, geçersiz nokta ve müsaitlik dışı saat reddedilir', () => {
  const availableSlots = generateSlots(availability, MONDAY_8);
  const slot = availableSlots[0];
  assert.match(validateMeetupRequest({ offer: { ...offer, status: 'pending' }, pointId: 'a-calisma', slot, availableSlots, now: MONDAY_8 }), /kabul edilmiş/);
  assert.match(validateMeetupRequest({ offer, pointId: 'otopark', slot, availableSlots, now: MONDAY_8 }), /buluşma noktası/);
  const offHours = { start: at(23, 20), end: at(23, 20, 30) };
  assert.match(validateMeetupRequest({ offer, pointId: 'a-calisma', slot: offHours, availableSlots, now: MONDAY_8 }), /müsaitliği dışında/);
});

test('aynı teklif için ikinci buluşma ve kişisel çakışma reddedilir', () => {
  const availableSlots = generateSlots(availability, MONDAY_8);
  const slot = availableSlots[0];
  const existing = [{ id: 'm1', offerId: 'o1', buyerId: 'b', sellerId: 's', status: 'planned', start: at(25, 15), end: at(25, 15, 30) }];
  assert.match(validateMeetupRequest({ offer, pointId: 'kafe', slot, availableSlots, existingMeetups: existing, now: MONDAY_8 }), /zaten planlanmış/);
  const clash = [{ id: 'm2', offerId: 'o9', buyerId: 'b', sellerId: 'x', status: 'planned', start: slot.start, end: slot.end }];
  assert.match(validateMeetupRequest({ offer, pointId: 'kafe', slot, availableSlots, existingMeetups: clash, now: MONDAY_8 }), /başka bir buluşması/);
  const cancelled = clash.map((m) => ({ ...m, status: 'cancelled' }));
  assert.equal(validateMeetupRequest({ offer, pointId: 'kafe', slot, availableSlots, existingMeetups: cancelled, now: MONDAY_8 }), null);
});

test('yalnızca taraflar planlanmış buluşmayı iptal edebilir', () => {
  const m = { buyerId: 'b', sellerId: 's', status: 'planned' };
  assert.equal(canCancelMeetup(m, 'b'), true);
  assert.equal(canCancelMeetup(m, 'x'), false);
  assert.equal(canCancelMeetup({ ...m, status: 'completed' }, 'b'), false);
});

test('saatlik bloklar bitişik aralıklara birleştirilir, Pazartesi önce', () => {
  const merged = mergeAvailability([
    { day: 0, start: '10:00', end: '11:00' },
    { day: 1, start: '13:00', end: '14:00' },
    { day: 1, start: '12:00', end: '13:00' },
    { day: 1, start: '16:00', end: '17:00' },
  ]);
  assert.deepEqual(merged, [
    { day: 1, start: 720, end: 840 },
    { day: 1, start: 960, end: 1020 },
    { day: 0, start: 600, end: 660 },
  ]);
});

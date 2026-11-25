// UC4 – Teklif durum makinesi
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateNewOffer, createOffer, transitionOffer, expireIfNeeded, minOfferAmount, awaitingParty, OFFER_STATUS,
} from '../public/src/domain/offers.js';
import { LIMITS } from '../public/src/domain/config.js';

const listing = { id: 'l1', sellerId: 'seller', price: 1000, status: 'active' };
const fresh = (amount = 800) => createOffer({ id: 'o1', listing, buyerId: 'buyer', amount, now: 0 });
const ctx = (extra = {}) => ({ listingPrice: listing.price, now: 10, ...extra });

test('alt sınır ilan fiyatının yarısı', () => {
  assert.equal(minOfferAmount(1000), 500);
  assert.equal(minOfferAmount(455), 228);
});

test('yeni teklif kuralları', () => {
  assert.equal(validateNewOffer({ listing, buyerId: 'buyer', amount: 800 }), null);
  assert.match(validateNewOffer({ listing, buyerId: 'seller', amount: 800 }), /Kendi ilanına/);
  assert.match(validateNewOffer({ listing, buyerId: 'buyer', amount: 499 }), /en az/);
  assert.match(validateNewOffer({ listing, buyerId: 'buyer', amount: 1001 }), /geçemez/);
  assert.match(validateNewOffer({ listing, buyerId: 'buyer', amount: 600.5 }), /Geçerli/);
  assert.match(validateNewOffer({ listing: { ...listing, status: 'sold' }, buyerId: 'buyer', amount: 800 }), /aktif değil/);
  assert.match(validateNewOffer({ listing, buyerId: 'buyer', amount: 800, existingOffers: [fresh()] }), /zaten açık/);
});

test('bekleyen teklifi yalnızca satıcı kabul eder', () => {
  const o = fresh();
  assert.equal(awaitingParty(o), 'seller');
  assert.match(transitionOffer(o, 'accept', 'buyer', ctx()).error, /yetkin yok/);
  assert.match(transitionOffer(o, 'accept', 'stranger', ctx()).error, /yetkin yok/);
  const r = transitionOffer(o, 'accept', 'seller', ctx());
  assert.equal(r.ok, true);
  assert.equal(r.offer.status, OFFER_STATUS.ACCEPTED);
  assert.equal(r.offer.history.at(-1).action, 'accept');
});

test('karşı teklif sırayı diğer tarafa geçirir ve süreyi yeniler', () => {
  const c = transitionOffer(fresh(), 'counter', 'seller', ctx({ amount: 900, now: 100 }));
  assert.equal(c.offer.status, OFFER_STATUS.COUNTERED);
  assert.equal(c.offer.amount, 900);
  assert.equal(c.offer.expiresAt, 100 + LIMITS.offerTtlMs);
  assert.equal(awaitingParty(c.offer), 'buyer');

  const back = transitionOffer(c.offer, 'counter', 'buyer', ctx({ amount: 850, now: 200 }));
  assert.equal(back.offer.status, OFFER_STATUS.PENDING);
  assert.equal(awaitingParty(back.offer), 'seller');

  const accepted = transitionOffer(c.offer, 'accept', 'buyer', ctx());
  assert.equal(accepted.offer.status, OFFER_STATUS.ACCEPTED);
});

test('karşı teklif tutarı doğrulanır', () => {
  assert.match(transitionOffer(fresh(), 'counter', 'seller', ctx({ amount: 100 })).error, /en az/);
  assert.match(transitionOffer(fresh(), 'counter', 'seller', ctx({ amount: 800 })).error, /farklı/);
});

test('red ve geri çekme', () => {
  assert.equal(transitionOffer(fresh(), 'reject', 'seller', ctx()).offer.status, OFFER_STATUS.REJECTED);
  assert.equal(transitionOffer(fresh(), 'withdraw', 'buyer', ctx()).offer.status, OFFER_STATUS.WITHDRAWN);
  assert.match(transitionOffer(fresh(), 'withdraw', 'seller', ctx()).error, /yetkin yok/);
});

test('kapanmış teklif üzerinde işlem yapılamaz', () => {
  const accepted = transitionOffer(fresh(), 'accept', 'seller', ctx()).offer;
  for (const action of ['accept', 'reject', 'counter', 'withdraw']) {
    assert.match(transitionOffer(accepted, action, 'seller', ctx({ amount: 700 })).error, /yapılamaz/);
  }
});

test('48 saat yanıtsız teklif süresi doldu olur', () => {
  const o = fresh();
  assert.equal(expireIfNeeded(o, LIMITS.offerTtlMs - 1).status, OFFER_STATUS.PENDING);
  assert.equal(expireIfNeeded(o, LIMITS.offerTtlMs).status, OFFER_STATUS.EXPIRED);
  const late = transitionOffer(o, 'accept', 'seller', ctx({ now: LIMITS.offerTtlMs + 1 }));
  assert.equal(late.ok, false);
  assert.match(late.error, /süresi doldu/);
});

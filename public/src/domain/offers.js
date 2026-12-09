// UC4 – Teklif verme ve yanıtlama. Teklifin açık bir durum makinesi var:
//
//   pending ──accept(satıcı)──▶ accepted
//      │  ──reject(satıcı)──▶ rejected
//      │  ──counter(satıcı)─▶ countered ──accept(alıcı)──▶ accepted
//      │                          │  ──reject(alıcı)──▶ rejected
//      │                          └─ counter(alıcı) ──▶ pending
//      └─ withdraw(alıcı) ─▶ withdrawn        48 saat yanıtsız ─▶ expired

import { LIMITS } from './config.js';
import { LISTING_STATUS } from './listings.js';

export const OFFER_STATUS = {
  PENDING: 'pending',
  COUNTERED: 'countered',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
  WITHDRAWN: 'withdrawn',
};

export const OFFER_STATUS_LABEL = {
  pending: 'Bekliyor',
  countered: 'Karşı teklif',
  accepted: 'Kabul edildi',
  rejected: 'Reddedildi',
  expired: 'Süresi doldu',
  withdrawn: 'Geri çekildi',
};

// durum → eylem → eylemi yapabilecek taraf
const TRANSITIONS = {
  pending: { accept: 'seller', reject: 'seller', counter: 'seller', withdraw: 'buyer' },
  countered: { accept: 'buyer', reject: 'buyer', counter: 'buyer', withdraw: 'buyer' },
};

const NEXT_STATUS = {
  accept: OFFER_STATUS.ACCEPTED,
  reject: OFFER_STATUS.REJECTED,
  withdraw: OFFER_STATUS.WITHDRAWN,
};

export function isOpen(offer) {
  return offer.status === OFFER_STATUS.PENDING || offer.status === OFFER_STATUS.COUNTERED;
}

// Sıradaki hamle kimde?
export function awaitingParty(offer) {
  if (offer.status === OFFER_STATUS.PENDING) return offer.sellerId;
  if (offer.status === OFFER_STATUS.COUNTERED) return offer.buyerId;
  return null;
}

export function minOfferAmount(price) {
  return Math.ceil(price * LIMITS.minOfferRatio);
}

function validateAmount(amount, listingPrice) {
  if (!Number.isInteger(amount) || amount <= 0) return 'Geçerli bir tutar gir.';
  const min = minOfferAmount(listingPrice);
  if (amount < min) return `Teklif en az ₺${min.toLocaleString('tr-TR')} olmalı.`;
  if (amount > listingPrice) return 'Teklif ilan fiyatını geçemez.';
  return null;
}

export function validateNewOffer({ listing, buyerId, amount, existingOffers = [] }) {
  if (!listing || listing.status !== LISTING_STATUS.ACTIVE) return 'Bu ilan artık aktif değil.';
  if (listing.sellerId === buyerId) return 'Kendi ilanına teklif veremezsin.';
  const amountError = validateAmount(amount, listing.price);
  if (amountError) return amountError;
  const hasOpen = existingOffers.some((o) => o.listingId === listing.id && o.buyerId === buyerId && isOpen(o));
  if (hasOpen) return 'Bu ilan için zaten açık bir teklifin var.';
  return null;
}

export function createOffer({ id, listing, buyerId, amount, now }) {
  return {
    id,
    listingId: listing.id,
    sellerId: listing.sellerId,
    buyerId,
    amount,
    status: OFFER_STATUS.PENDING,
    createdAt: now,
    updatedAt: now,
    expiresAt: now + LIMITS.offerTtlMs,
    history: [{ action: 'create', by: buyerId, amount, at: now }],
  };
}

export function expireIfNeeded(offer, now) {
  if (isOpen(offer) && now >= offer.expiresAt) {
    return { ...offer, status: OFFER_STATUS.EXPIRED, updatedAt: now, history: [...offer.history, { action: 'expire', at: now }] };
  }
  return offer;
}

function applyCounter(current, actorId, { amount, listingPrice, now }) {
  const amountError = validateAmount(amount, listingPrice);
  if (amountError) return { ok: false, error: amountError };
  if (amount === current.amount) return { ok: false, error: 'Karşı teklif mevcut tutardan farklı olmalı.' };
  const status = current.status === OFFER_STATUS.PENDING ? OFFER_STATUS.COUNTERED : OFFER_STATUS.PENDING;
  return {
    ok: true,
    offer: {
      ...current,
      amount,
      status,
      updatedAt: now,
      expiresAt: now + LIMITS.offerTtlMs,
      history: [...current.history, { action: 'counter', by: actorId, amount, at: now }],
    },
  };
}

// Sonuç: { ok: true, offer } ya da { ok: false, error }
export function transitionOffer(offer, action, actorId, { amount, listingPrice, now }) {
  const current = expireIfNeeded(offer, now);
  if (current.status === OFFER_STATUS.EXPIRED && offer.status !== OFFER_STATUS.EXPIRED) {
    return { ok: false, error: 'Teklifin süresi doldu.', offer: current };
  }

  const requiredRole = TRANSITIONS[current.status]?.[action];
  if (!requiredRole) return { ok: false, error: 'Bu teklif için bu işlem yapılamaz.' };

  const role = actorId === current.sellerId ? 'seller' : actorId === current.buyerId ? 'buyer' : null;
  if (role !== requiredRole) return { ok: false, error: 'Bu işlemi yapmaya yetkin yok.' };

  if (action === 'counter') return applyCounter(current, actorId, { amount, listingPrice, now });

  return {
    ok: true,
    offer: {
      ...current,
      status: NEXT_STATUS[action],
      updatedAt: now,
      history: [...current.history, { action, by: actorId, amount: current.amount, at: now }],
    },
  };
}

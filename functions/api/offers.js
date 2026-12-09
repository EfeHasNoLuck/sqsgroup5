// UC4 – Teklifler: POST /api/offers { action, ... }
//   create    { listingId, amount }       → yeni teklif (min %50, kendi ilanına yasak)
//   accept    { offerId }                 → kabul (diğer açık teklifler kapanır)
//   reject    { offerId }                 → ret
//   counter   { offerId, amount }         → karşı teklif (48 saat yenilenir)
//   withdraw  { offerId }                 → alıcı geri çeker
// Kurallar public/src/domain/offers.js'ten gelir; 48 saat süre dolumu sunucuda hesaplanır.

import {
  ok, all, getById, insertStatement, updateStatement, notifyStatement,
  newId, fromRow, actions, HttpError,
} from '../_lib/db.js';
import { requireUser } from '../_lib/auth.js';
import { formatPrice } from '../../public/src/core/dom.js';
import { LISTING_STATUS } from '../../public/src/domain/listings.js';
import {
  validateNewOffer, createOffer, transitionOffer, expireIfNeeded, isOpen, OFFER_STATUS,
} from '../../public/src/domain/offers.js';

const ACTION_TEXT = {
  accept: (who, l, o) => `${who}, "${l.title}" için ${formatPrice(o.amount)} teklifini kabul etti. Şimdi kampüste buluşma planlayın.`,
  reject: (who, l) => `${who}, "${l.title}" için teklifini reddetti.`,
  counter: (who, l, o) => `${who}, "${l.title}" için ${formatPrice(o.amount)} karşı teklif verdi.`,
  withdraw: (who, l) => `${who}, "${l.title}" için teklifini geri çekti.`,
};

function titleOf(listings, listingId) {
  return listings.find((l) => l.id === listingId)?.title ?? 'İlan';
}

// Okumada ve yeni teklif öncesinde süresi dolan açık teklifleri sunucuda düşürür.
export async function sweepExpiredOffers(db, offers, listings, now = Date.now()) {
  const stmts = [];
  const out = [];
  for (const o of offers) {
    const next = expireIfNeeded(o, now);
    if (next !== o) {
      stmts.push(updateStatement(db, 'offers', o.id, { status: next.status, updatedAt: now, history: next.history }));
      stmts.push(notifyStatement(db, o.buyerId, `"${titleOf(listings, o.listingId)}" için teklifin 48 saat yanıtsız kaldığı için süresi doldu.`, '#/hesabim?sekme=teklifler', now));
    }
    out.push(next);
  }
  if (stmts.length) await db.batch(stmts);
  return { offers: out, expired: stmts.length > 0 };
}

export async function closeOtherOffers(db, listing, reason, now, exceptOfferId = null) {
  const rows = await all(db, 'SELECT * FROM offers WHERE listingId = ?', listing.id);
  const stmts = [];
  for (const o of rows.map((r) => fromRow('offers', r))) {
    if (o.id === exceptOfferId || !isOpen(o)) continue;
    stmts.push(updateStatement(db, 'offers', o.id, {
      status: OFFER_STATUS.REJECTED, updatedAt: now, history: [...o.history, { action: 'auto-reject', at: now }],
    }));
    stmts.push(notifyStatement(db, o.buyerId, `${reason}: "${listing.title}" için teklifin kapandı.`, '#/hesabim?sekme=teklifler', now));
  }
  return stmts;
}

async function persistExpired(db, offer, listing, expiredOffer, now) {
  await db.batch([
    updateStatement(db, 'offers', offer.id, { status: expiredOffer.status, updatedAt: now, history: expiredOffer.history }),
    notifyStatement(db, offer.buyerId, `"${listing.title}" için teklifin 48 saat yanıtsız kaldığı için süresi doldu.`, '#/hesabim?sekme=teklifler', now),
  ]);
}

async function loadOfferAndListing(db, offerId, op) {
  const offer = await getById(db, 'offers', String(offerId ?? ''));
  if (!offer) throw new HttpError(404, 'Teklif bulunamadı.');
  const listing = await getById(db, 'listings', offer.listingId);
  if (!listing || (op !== 'withdraw' && listing.status !== LISTING_STATUS.ACTIVE)) {
    throw new HttpError(400, 'İlan artık aktif değil.');
  }
  return { offer, listing };
}

async function handleTransition(op, { request, env }, body) {
  const me = await requireUser(request, env);
  const { offer, listing } = await loadOfferAndListing(env.DB, body.offerId, op);
  const now = Date.now();
  const amount = typeof body.amount === 'number' ? body.amount : undefined;
  const result = transitionOffer(offer, op, me.id, { amount, listingPrice: listing.price, now });
  if (!result.ok) {
    if (result.offer) await persistExpired(env.DB, offer, listing, result.offer, now);
    throw new HttpError(result.error.includes('yetkin yok') ? 403 : 400, result.error);
  }

  const other = me.id === offer.buyerId ? offer.sellerId : offer.buyerId;
  const stmts = [
    updateStatement(env.DB, 'offers', offer.id, {
      amount: result.offer.amount, status: result.offer.status, updatedAt: now, expiresAt: result.offer.expiresAt, history: result.offer.history,
    }),
    notifyStatement(env.DB, other, ACTION_TEXT[op](me.name, listing, result.offer), '#/hesabim?sekme=teklifler', now),
  ];
  if (op === 'accept') {
    stmts.push(...await closeOtherOffers(env.DB, listing, 'Satıcı başka bir teklifi kabul etti', now, offer.id));
  }
  await env.DB.batch(stmts);
  return ok({ offer: result.offer });
}

export const onRequestPost = actions({
  create: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const listing = await getById(env.DB, 'listings', String(body.listingId ?? ''));
    const now = Date.now();
    let existingOffers = [];
    if (listing) {
      const raw = (await all(env.DB, 'SELECT * FROM offers WHERE listingId = ?', listing.id)).map((r) => fromRow('offers', r));
      existingOffers = (await sweepExpiredOffers(env.DB, raw, [listing], now)).offers;
    }
    const amount = typeof body.amount === 'number' ? body.amount : Number.NaN;
    const error = validateNewOffer({ listing, buyerId: me.id, amount, existingOffers });
    if (error) throw new HttpError(listing?.sellerId === me.id ? 403 : 400, error);

    const offer = createOffer({ id: newId('o'), listing, buyerId: me.id, amount, now });
    await env.DB.batch([
      insertStatement(env.DB, 'offers', offer),
      notifyStatement(env.DB, listing.sellerId, `${me.name}, "${listing.title}" için ${formatPrice(amount)} teklif verdi.`, '#/hesabim?sekme=teklifler', now),
    ]);
    return ok({ offer });
  },
  accept: (ctx, body) => handleTransition('accept', ctx, body),
  reject: (ctx, body) => handleTransition('reject', ctx, body),
  counter: (ctx, body) => handleTransition('counter', ctx, body),
  withdraw: (ctx, body) => handleTransition('withdraw', ctx, body),
});

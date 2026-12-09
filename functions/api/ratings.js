// UC5 – Satıldı işaretleme ve puanlama: POST /api/ratings { action, ... }
//   mark-sold  { listingId }      → satıcı kabul edilmiş teklifle satıldı işaretler
//   rate       { offerId, score } → tamamlanan alışverişte 1–5 puan (taraf başına bir kez)
// Kurallar public/src/domain/trust.js'ten gelir.

import {
  ok, all, getById, insertStatement, updateStatement, notifyStatement,
  fromRow, actions, HttpError,
} from '../_lib/db.js';
import { requireUser } from '../_lib/auth.js';
import { LISTING_STATUS } from '../../public/src/domain/listings.js';
import { OFFER_STATUS } from '../../public/src/domain/offers.js';
import { MEETUP_STATUS } from '../../public/src/domain/meetups.js';
import { canMarkSold, validateRating } from '../../public/src/domain/trust.js';
import { closeOtherOffers } from './offers.js';

export const onRequestPost = actions({
  'mark-sold': async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const listing = await getById(env.DB, 'listings', String(body.listingId ?? ''));
    if (!listing) throw new HttpError(404, 'İlan bulunamadı.');

    const offers = (await all(env.DB, 'SELECT * FROM offers WHERE listingId = ?', listing.id)).map((r) => fromRow('offers', r));
    const error = canMarkSold(listing, offers, me.id);
    if (error) throw new HttpError(listing.sellerId !== me.id ? 403 : 400, error);

    const accepted = offers.find((o) => o.status === OFFER_STATUS.ACCEPTED);
    const now = Date.now();
    const stmts = [
      updateStatement(env.DB, 'listings', listing.id, {
        status: LISTING_STATUS.SOLD, soldAt: now, buyerId: accepted.buyerId, updatedAt: now,
      }),
      env.DB.prepare('UPDATE meetups SET status = ? WHERE listingId = ? AND status = ?')
        .bind(MEETUP_STATUS.COMPLETED, listing.id, MEETUP_STATUS.PLANNED),
      ...await closeOtherOffers(env.DB, listing, 'Ürün satıldı', now, accepted.id),
      env.DB.prepare('DELETE FROM favorites WHERE listingId = ?').bind(listing.id),
      notifyStatement(env.DB, accepted.buyerId, `"${listing.title}" alışverişi tamamlandı. ${me.name} kullanıcısını puanlamayı unutma.`, '#/hesabim?sekme=teklifler', now),
    ];
    await env.DB.batch(stmts);
    return ok({ offer: accepted });
  },

  rate: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const offer = await getById(env.DB, 'offers', String(body.offerId ?? ''));
    const listing = offer ? await getById(env.DB, 'listings', offer.listingId) : null;
    const existingRatings = offer ? await all(env.DB, 'SELECT * FROM ratings WHERE offerId = ?', offer.id) : [];
    const score = typeof body.score === 'number' ? body.score : Number.NaN;

    const error = validateRating({ score, raterId: me.id, offer, listing, existingRatings });
    if (error) throw new HttpError(error.includes('tarafı değilsin') ? 403 : 400, error);

    const rateeId = me.id === offer.buyerId ? offer.sellerId : offer.buyerId;
    const rating = { offerId: offer.id, raterId: me.id, rateeId, score, at: Date.now() };
    await env.DB.batch([
      insertStatement(env.DB, 'ratings', rating),
      notifyStatement(env.DB, rateeId, `${me.name} sana ${score} yıldız verdi.`, '#/hesabim', rating.at),
    ]);
    return ok({ rating });
  },
});

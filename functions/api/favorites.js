// UC8 – Favoriler: POST /api/favorites
//   { action: 'add', listingId }    → favoriye ekler (tekrar eklenmez)
//   { action: 'remove', listingId } → favoriden çıkarır
// Liste ve sayaç /api/state içindeki `favorites` üzerinden okunur.
// Fiyat düşüşü bildirimi ilan güncellemesinde tetiklenir (listings uç noktası).

import { ok, all, first, insert, run, actions, HttpError } from '../_lib/db.js';
import { requireUser } from '../_lib/auth.js';
import { addFavorite, removeFavorite } from '../../public/src/domain/trust.js';
import { LISTING_STATUS } from '../../public/src/domain/listings.js';

const listingIdOf = (body) => {
  if (typeof body.listingId !== 'string' || !body.listingId) throw new HttpError(400, 'İlan seçilmedi.');
  return body.listingId;
};

export const onRequestPost = actions({
  add: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const listingId = listingIdOf(body);
    const listing = await first(env.DB, 'SELECT status FROM listings WHERE id = ?', listingId);
    if (!listing || listing.status !== LISTING_STATUS.ACTIVE) throw new HttpError(400, 'Bu ilan artık aktif değil.');
    const mine = await all(env.DB, 'SELECT * FROM favorites WHERE userId = ?', me.id);
    const result = addFavorite(mine, me.id, listingId);
    if (!result.ok) throw new HttpError(400, result.error);
    await insert(env.DB, 'favorites', { userId: me.id, listingId });
    return ok({ favorite: true });
  },

  remove: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const listingId = listingIdOf(body);
    const mine = await all(env.DB, 'SELECT * FROM favorites WHERE userId = ?', me.id);
    const kept = removeFavorite(mine, me.id, listingId);
    if (kept.length !== mine.length) await run(env.DB, 'DELETE FROM favorites WHERE userId = ? AND listingId = ?', me.id, listingId);
    return ok({ favorite: false });
  },
});

// UC2 – İlan oluşturma/düzenleme/silme, UC3 – Arama ve filtreleme:
//   GET  /api/listings?q=&category=&condition=&min=&max=&sort=  → aktif ilanları filtreler
//   POST /api/listings { action: 'create', ... }                → yeni ilan
//   POST /api/listings { action: 'update', id, ... }            → ilan güncelle (+ fiyat düşüşü bildirimi)
//   POST /api/listings { action: 'remove', id }                 → ilanı sil (+ açık teklifleri kapat, favoriden düş)
// Kurallar public/src/domain/listings.js ve trust.js'deki saf fonksiyonlardan gelir.

import {
  ok, all, fromRow, getById, insert, updateStatement, notifyStatement, newId, handler, actions, HttpError,
} from '../_lib/db.js';
import { requireUser } from '../_lib/auth.js';
import { formatPrice } from '../../public/src/core/dom.js';
import { validateListing, canModifyListing, filterListings, LISTING_STATUS } from '../../public/src/domain/listings.js';
import { isOpen, OFFER_STATUS } from '../../public/src/domain/offers.js';
import { priceDropRecipients } from '../../public/src/domain/trust.js';

function assertPhotoDataUrl(photo, requirePhoto) {
  if (!requirePhoto && !photo) return;
  if (typeof photo?.dataUrl !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/i.test(photo.dataUrl)) {
    throw new HttpError(400, 'Formdaki hataları düzelt.', { errors: { photo: 'Geçerli bir fotoğraf yükle.' } });
  }
}

export const onRequestGet = handler(async ({ request, env }) => {
  const url = new URL(request.url);
  const sp = url.searchParams;
  const filters = {
    q: sp.get('q') ?? '',
    category: sp.get('category') ?? '',
    condition: sp.get('condition') ?? '',
    min: sp.get('min') ?? '',
    max: sp.get('max') ?? '',
    sort: sp.get('sort') ?? 'yeni',
  };
  const listings = (await all(env.DB, 'SELECT * FROM listings')).map((r) => fromRow('listings', r));
  const { results, error } = filterListings(listings, filters);
  if (error) throw new HttpError(400, error);
  return ok({ results });
});

export const onRequestPost = actions({
  create: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const check = validateListing(body, { requirePhoto: true });
    if (!check.valid) throw new HttpError(400, 'Formdaki hataları düzelt.', { errors: check.errors });
    assertPhotoDataUrl(body.photo, true);

    const now = Date.now();
    const listing = {
      id: newId('l'),
      sellerId: me.id,
      ...check.value,
      images: [body.photo.dataUrl],
      status: LISTING_STATUS.ACTIVE,
      createdAt: now,
      updatedAt: now,
    };
    await insert(env.DB, 'listings', listing);
    return ok({ listing });
  },

  update: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const listing = await getById(env.DB, 'listings', String(body.id ?? ''));
    if (!canModifyListing(listing, me)) throw new HttpError(403, 'Bu ilanı düzenleme yetkin yok.');

    const check = validateListing(body, { requirePhoto: false });
    if (!check.valid) throw new HttpError(400, 'Formdaki hataları düzelt.', { errors: check.errors });
    assertPhotoDataUrl(body.photo, false);

    const now = Date.now();
    const oldPrice = listing.price;
    const fields = { ...check.value, updatedAt: now };
    if (body.photo) fields.images = [body.photo.dataUrl];

    const statements = [updateStatement(env.DB, 'listings', listing.id, fields)];
    if (check.value.price < oldPrice) {
      const favs = await all(env.DB, 'SELECT userId, listingId FROM favorites WHERE listingId = ?', listing.id);
      for (const userId of priceDropRecipients(favs, listing, oldPrice, check.value.price)) {
        statements.push(notifyStatement(
          env.DB,
          userId,
          `Favorindeki "${check.value.title}" ilanının fiyatı ${formatPrice(oldPrice)} → ${formatPrice(check.value.price)} düştü.`,
          `#/ilan/${listing.id}`,
          now,
        ));
      }
    }
    await env.DB.batch(statements);
    return ok({ listing: await getById(env.DB, 'listings', listing.id) });
  },

  remove: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const listing = await getById(env.DB, 'listings', String(body.id ?? ''));
    if (!canModifyListing(listing, me)) throw new HttpError(403, 'Bu ilanı silme yetkin yok.');

    const now = Date.now();
    const statements = [
      updateStatement(env.DB, 'listings', listing.id, { status: LISTING_STATUS.DELETED, updatedAt: now }),
    ];

    const offers = (await all(env.DB, 'SELECT * FROM offers WHERE listingId = ?', listing.id))
      .map((r) => fromRow('offers', r))
      .filter(isOpen);

    for (const o of offers) {
      statements.push(updateStatement(env.DB, 'offers', o.id, {
        status: OFFER_STATUS.REJECTED,
        updatedAt: now,
        history: [...o.history, { action: 'auto-reject', at: now }],
      }));
      statements.push(notifyStatement(
        env.DB,
        o.buyerId,
        `İlan satıcı tarafından kaldırıldı: "${listing.title}" için teklifin kapandı.`,
        '#/hesabim?sekme=teklifler',
        now,
      ));
    }

    statements.push(env.DB.prepare('DELETE FROM favorites WHERE listingId = ?').bind(listing.id));
    await env.DB.batch(statements);
    return ok();
  },
});

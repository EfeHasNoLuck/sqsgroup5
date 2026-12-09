// GET /api/state → arayüzün bellekte tuttuğu durum (seed.js ile aynı şekil),
// giriş yapan kullanıcıya göre süzülmüş: şifre özetleri hiç gönderilmez, teklif/buluşma/
// bildirimler yalnızca ilgili kişiye, raporlar raporlayana (moderatöre hepsi) gider.

import { ok, all, fromRow, publicUser, handler } from '../_lib/db.js';
import { currentUser } from '../_lib/auth.js';

export async function buildState(db, me) {
  const id = me?.id ?? '';
  const isMod = me?.role === 'moderator';
  const rows = (table, list) => list.map((r) => fromRow(table, r));

  const [users, listings, offers, meetups, ratings, reports, favorites, notifications] = await Promise.all([
    all(db, 'SELECT * FROM users'),
    all(db, 'SELECT * FROM listings'),
    all(db, 'SELECT * FROM offers WHERE buyerId = ? OR sellerId = ?', id, id),
    all(db, 'SELECT * FROM meetups WHERE buyerId = ? OR sellerId = ?', id, id),
    all(db, 'SELECT * FROM ratings'),
    isMod ? all(db, 'SELECT * FROM reports') : all(db, 'SELECT * FROM reports WHERE reporterId = ?', id),
    all(db, 'SELECT * FROM favorites'),
    all(db, 'SELECT * FROM notifications WHERE userId = ? ORDER BY at DESC', id),
  ]);

  return {
    version: 1,
    seq: 0,
    session: { userId: me?.id ?? null },
    users: rows('users', users).map(publicUser),
    pending: {},
    listings: rows('listings', listings),
    offers: rows('offers', offers),
    meetups: rows('meetups', meetups),
    ratings,
    reports: rows('reports', reports),
    favorites,
    notifications: rows('notifications', notifications),
  };
}

export const onRequestGet = handler(async ({ request, env }) => {
  const me = await currentUser(request, env);
  return ok({ state: await buildState(env.DB, me) });
});

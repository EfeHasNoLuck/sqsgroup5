// UC7 – Moderasyon kararı: POST /api/moderation { action: 'decide', reportId, decision }
// Rapor listesi /api/state içinde moderatöre gelir; rapor oluşturma /api/reports'tadır (UC6).
// Karar kuralları domain'deki resolveReport'tan gelir; moderatör rolü sunucuda zorunludur.
// Tüm değişiklikler tek batch'tedir (ya hepsi, ya hiçbiri).

import {
  ok, all, getById, updateStatement, notifyStatement, actions, HttpError, fromRow,
} from '../_lib/db.js';
import { requireRole } from '../_lib/auth.js';
import { resolveReport, pruneFavorites } from '../../public/src/domain/trust.js';
import { LISTING_STATUS } from '../../public/src/domain/listings.js';
import { OFFER_STATUS, isOpen } from '../../public/src/domain/offers.js';

// İlanın açık tekliflerini reddeder ve alıcılara haber verir (services.closeOpenOffers ile aynı).
async function closeOpenOffers(db, listing, reason, now) {
  const stmts = [];
  const rows = await all(db, 'SELECT * FROM offers WHERE listingId = ?', listing.id);
  for (const offer of rows.map((r) => fromRow('offers', r)).filter(isOpen)) {
    stmts.push(updateStatement(db, 'offers', offer.id, {
      status: OFFER_STATUS.REJECTED, updatedAt: now, history: [...offer.history, { action: 'auto-reject', at: now }],
    }));
    stmts.push(notifyStatement(db, offer.buyerId, `${reason}: "${listing.title}" için teklifin kapandı.`, '#/hesabim?sekme=teklifler', now));
  }
  return stmts;
}

export const onRequestPost = actions({
  decide: async ({ request, env }, body) => {
    const me = await requireRole(request, env, 'moderator');
    const db = env.DB;
    const report = await getById(db, 'reports', String(body.reportId ?? ''));
    if (!report) throw new HttpError(404, 'Rapor bulunamadı.');
    const now = Date.now();
    const { decision } = body;
    const result = resolveReport(report, { decision, moderator: me, now });
    if (!result.ok) throw new HttpError(400, result.error);

    const t = report.target;
    const ownerId = t.type === 'listing' ? t.ownerId : t.id;
    const stmts = [updateStatement(db, 'reports', report.id, {
      status: 'closed', decision, decidedBy: me.id, decidedAt: now,
    })];
    const listings = (await all(db, 'SELECT * FROM listings')).map((r) => fromRow('listings', r));

    if (decision === 'remove_listing') {
      const listing = listings.find((l) => l.id === t.id);
      if (listing) {
        listing.status = LISTING_STATUS.REMOVED;
        stmts.push(updateStatement(db, 'listings', listing.id, { status: LISTING_STATUS.REMOVED }));
        stmts.push(...await closeOpenOffers(db, listing, 'İlan moderasyon kararıyla kaldırıldı', now));
        stmts.push(notifyStatement(db, ownerId, `"${listing.title}" ilanın topluluk kurallarına aykırı bulunduğu için kaldırıldı.`, '#/hesabim', now));
      }
    }
    if (decision === 'warn_user') {
      stmts.push(notifyStatement(db, ownerId, 'Moderasyon uyarısı: lütfen topluluk kurallarına uy. Tekrarında hesabın askıya alınabilir.', '#/hesabim', now));
    }
    if (decision === 'ban_user') {
      stmts.push(updateStatement(db, 'users', ownerId, { status: 'banned' }));
      stmts.push(db.prepare('DELETE FROM sessions WHERE userId = ?').bind(ownerId));
      for (const l of listings.filter((x) => x.sellerId === ownerId && x.status === LISTING_STATUS.ACTIVE)) {
        l.status = LISTING_STATUS.REMOVED;
        stmts.push(updateStatement(db, 'listings', l.id, { status: LISTING_STATUS.REMOVED }));
        stmts.push(...await closeOpenOffers(db, l, 'Satıcının hesabı askıya alındı', now));
      }
    }

    // Kaldırılan ilanlar favorilerden düşer.
    const favorites = await all(db, 'SELECT * FROM favorites');
    const kept = pruneFavorites(favorites, listings);
    for (const f of favorites.filter((x) => !kept.includes(x))) {
      stmts.push(db.prepare('DELETE FROM favorites WHERE userId = ? AND listingId = ?').bind(f.userId, f.listingId));
    }
    // Aynı hedefe ait diğer açık raporlar da aynı kararla kapanır.
    stmts.push(db.prepare(
      "UPDATE reports SET status = 'closed', decision = ?, decidedBy = ?, decidedAt = ? WHERE status = 'open' AND targetType = ? AND targetId = ?",
    ).bind(decision, me.id, now, t.type, t.id));
    stmts.push(notifyStatement(db, report.reporterId, 'Raporun incelendi, teşekkürler. Karar uygulandı.', '#/hesabim?sekme=bildirimler', now));

    await db.batch(stmts);
    return ok({ report: result.report });
  },
});

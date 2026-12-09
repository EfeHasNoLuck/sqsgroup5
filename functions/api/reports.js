// UC6 – Raporlama: POST /api/reports
//   { action: 'create', target: { type: 'listing' | 'user', id }, reason, note } → rapor oluşturur
//   { action: 'mine' }                                                      → kendi raporlarım
// Kurallar domain'deki validateReport'tan gelir. Hedefin sahibi sunucuda bulunur;
// istemcinin gönderdiği ownerId'ye güvenilmez. Moderasyon kararları (UC7) ayrı uç noktadadır.

import { ok, all, first, insert, notify, newId, fromRow, actions, HttpError } from '../_lib/db.js';
import { requireUser } from '../_lib/auth.js';
import { validateReport } from '../../public/src/domain/trust.js';

async function findTarget(db, target) {
  const type = target?.type;
  const id = String(target?.id ?? '');
  if (type === 'listing') {
    const listing = await first(db, 'SELECT id, sellerId FROM listings WHERE id = ?', id);
    if (!listing) throw new HttpError(404, 'İlan bulunamadı.');
    return { type, id, ownerId: listing.sellerId };
  }
  if (type === 'user') {
    const user = await first(db, 'SELECT id FROM users WHERE id = ?', id);
    if (!user) throw new HttpError(404, 'Kullanıcı bulunamadı.');
    return { type, id, ownerId: id };
  }
  throw new HttpError(400, 'Geçersiz rapor hedefi.');
}

const myReports = async (db, userId) =>
  (await all(db, 'SELECT * FROM reports WHERE reporterId = ? ORDER BY createdAt DESC', userId)).map((r) => fromRow('reports', r));

export const onRequestPost = actions({
  create: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const target = await findTarget(env.DB, body.target);
    const now = Date.now();
    const note = body.note ?? '';
    const error = validateReport({
      reporterId: me.id, target, reason: body.reason, note, existingReports: await myReports(env.DB, me.id), now,
    });
    if (error) throw new HttpError(400, error);

    const report = {
      id: newId('r'), reporterId: me.id, target, reason: body.reason, note: String(note).trim(), status: 'open', createdAt: now,
    };
    await insert(env.DB, 'reports', report);
    const mods = await all(env.DB, "SELECT id FROM users WHERE role = 'moderator'");
    for (const m of mods) await notify(env.DB, m.id, 'Moderasyon kuyruğuna yeni bir rapor düştü.', '#/moderasyon');
    return ok({ report });
  },

  mine: async ({ request, env }) => {
    const me = await requireUser(request, env);
    return ok({ reports: await myReports(env.DB, me.id) });
  },
});

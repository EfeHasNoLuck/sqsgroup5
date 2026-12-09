// Bildirimler: POST /api/notifications { action: 'read' } → kullanıcının bildirimlerini okundu yapar.
// Liste /api/state içinde yalnızca kendi bildirimleri olarak gelir.

import { ok, run, actions } from '../_lib/db.js';
import { requireUser } from '../_lib/auth.js';

export const onRequestPost = actions({
  read: async ({ request, env }) => {
    const me = await requireUser(request, env);
    await run(env.DB, 'UPDATE notifications SET read = 1 WHERE userId = ? AND read = 0', me.id);
    return ok();
  },
});

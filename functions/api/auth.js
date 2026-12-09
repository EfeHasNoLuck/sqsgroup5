// UC1 sunucu tarafı: POST /api/auth { action, ... }
// Altyapı PR'ı (#1) yalnızca demo girişi ve çıkışı içerir (örnek uç nokta).
// Kayıt, doğrulama kodu, şifreli giriş ve kilitleme #2 ile buraya eklenecek.

import { actions, ok, first, fromRow, publicUser, HttpError } from '../_lib/db.js';
import { createSession, destroySession } from '../_lib/auth.js';

// Arayüzdeki "demo hesabıyla gir" düğmeleriyle aynı hesaplar (services.demoAccounts).
export const DEMO_USER_IDS = ['u1', 'u2', 'mod'];

export const onRequestPost = actions({
  'demo-login': async ({ env }, { userId }) => {
    if (!DEMO_USER_IDS.includes(userId)) throw new HttpError(400, 'Demo hesabı kullanılamıyor.');
    const user = fromRow('users', await first(env.DB, 'SELECT * FROM users WHERE id = ?', userId));
    if (!user || user.status !== 'active') throw new HttpError(403, 'Demo hesabı kullanılamıyor.');
    const { cookie } = await createSession(env.DB, user.id);
    return ok({ user: publicUser(user) }, { 'Set-Cookie': cookie });
  },

  logout: async ({ env, request }) => {
    const cookie = await destroySession(env.DB, request);
    return ok({}, { 'Set-Cookie': cookie });
  },
});

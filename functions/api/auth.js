// UC1 sunucu tarafı: POST /api/auth { action, ... }
//   register     { name, email, password } → doğrulama kodu üretir (demo: kod cevapta döner, e-posta yok)
//   resend-code  { email }                 → yeni kod (süre ve deneme sayısı sıfırlanır)
//   verify       { email, code }           → hesabı açar, oturum cookie'si verir
//   login        { email, password }       → 5 hatalı denemede 15 dk kilit (sayaç D1'de)
//   demo-login   { userId }                → tek tıkla demo hesabı
//   logout                                  → oturumu siler
// Kurallar public/src/domain/auth.js içindeki saf fonksiyonlardan gelir (kopyalanmaz).

import {
  actions, ok, first, run, fromRow, publicUser, newId, insertStatement, notifyStatement, HttpError,
} from '../_lib/db.js';
import { createSession, destroySession } from '../_lib/auth.js';
import {
  normalizeEmail, validateRegistration, createVerificationCode, checkVerificationCode,
  isLocked, recordFailedLogin, recordSuccessfulLogin, hashPassword, randomSalt,
  LOGIN_FAILED, ACCOUNT_BANNED, NO_PENDING, EMAIL_TAKEN, VERIFY_MESSAGES, lockedMessage,
} from '../../public/src/domain/auth.js';

// Arayüzdeki "demo hesabıyla gir" düğmeleriyle aynı hesaplar (services.demoAccounts).
export const DEMO_USER_IDS = ['u1', 'u2', 'mod'];

const findUser = async (db, email) => fromRow('users', await first(db, 'SELECT * FROM users WHERE email = ?', email));
const findPending = (db, email) => first(db, 'SELECT * FROM pending_registrations WHERE email = ?', email);

async function newCode(db, email) {
  const { code, expiresAt } = createVerificationCode(Date.now());
  await run(db, 'UPDATE pending_registrations SET code = ?, expiresAt = ?, attempts = 0 WHERE email = ?', code, expiresAt, email);
  return code;
}

async function startSession(db, user) {
  const { cookie } = await createSession(db, user.id);
  return ok({ user: publicUser(user) }, { 'Set-Cookie': cookie });
}

export const onRequestPost = actions({
  register: async ({ env }, { name, email, password }) => {
    const check = validateRegistration({ name, email, password });
    if (!check.valid) throw new HttpError(400, 'Formdaki hataları düzelt.', { errors: check.errors });
    const e = normalizeEmail(email);
    if (await findUser(env.DB, e)) throw new HttpError(400, EMAIL_TAKEN, { errors: { email: EMAIL_TAKEN } });

    const salt = randomSalt();
    const passwordHash = await hashPassword(password, salt);
    const { code, expiresAt } = createVerificationCode(Date.now());
    await run(env.DB,
      'INSERT OR REPLACE INTO pending_registrations (email, name, salt, passwordHash, code, expiresAt, attempts) VALUES (?, ?, ?, ?, ?, ?, 0)',
      e, String(name).trim(), salt, passwordHash, code, expiresAt);
    // Demo: e-posta sunucusu yok, kod ekranda gösterilir.
    return ok({ email: e, demoCode: code });
  },

  'resend-code': async ({ env }, { email }) => {
    const e = normalizeEmail(email);
    if (!(await findPending(env.DB, e))) throw new HttpError(400, NO_PENDING);
    return ok({ demoCode: await newCode(env.DB, e) });
  },

  verify: async ({ env }, { email, code }) => {
    const e = normalizeEmail(email);
    const pending = await findPending(env.DB, e);
    if (!pending) throw new HttpError(400, NO_PENDING);
    const result = checkVerificationCode(pending, code, Date.now());
    if (!result.ok) {
      await run(env.DB, 'UPDATE pending_registrations SET attempts = ? WHERE email = ?', result.record.attempts, e);
      throw new HttpError(400, VERIFY_MESSAGES[result.reason]);
    }
    if (await findUser(env.DB, e)) throw new HttpError(400, EMAIL_TAKEN);

    const user = {
      id: newId('u'), name: pending.name, email: e, department: '', salt: pending.salt,
      passwordHash: pending.passwordHash, availability: [], role: 'user', status: 'active',
      failedLogins: 0, lockedUntil: null,
    };
    await env.DB.batch([
      insertStatement(env.DB, 'users', user),
      env.DB.prepare('DELETE FROM pending_registrations WHERE email = ?').bind(e),
      notifyStatement(env.DB, user.id, 'Hoş geldin! Teklif alabilmek için Hesabım › Müsaitlik bölümünden müsait saatlerini ekle.', '#/hesabim?sekme=musaitlik'),
    ]);
    return startSession(env.DB, user);
  },

  login: async ({ env }, { email, password }) => {
    const now = Date.now();
    const user = await findUser(env.DB, normalizeEmail(email));
    if (!user) {
      await hashPassword(String(password ?? ''), 'yok'); // hesap yokken de aynı sürede cevap ver
      throw new HttpError(401, LOGIN_FAILED);
    }
    if (isLocked(user, now)) throw new HttpError(429, lockedMessage(user, now));

    if (await hashPassword(String(password ?? ''), user.salt) !== user.passwordHash) {
      const updated = recordFailedLogin(user, now);
      await run(env.DB, 'UPDATE users SET failedLogins = ?, lockedUntil = ? WHERE id = ?', updated.failedLogins, updated.lockedUntil, user.id);
      if (isLocked(updated, now)) throw new HttpError(429, lockedMessage(updated, now));
      throw new HttpError(401, LOGIN_FAILED); // B1: kalan deneme sayısı söylenmez
    }
    if (user.status === 'banned') throw new HttpError(403, ACCOUNT_BANNED);

    const fresh = recordSuccessfulLogin(user);
    await run(env.DB, 'UPDATE users SET failedLogins = 0, lockedUntil = NULL WHERE id = ?', user.id);
    return startSession(env.DB, fresh);
  },

  'demo-login': async ({ env }, { userId }) => {
    if (!DEMO_USER_IDS.includes(userId)) throw new HttpError(400, 'Demo hesabı kullanılamıyor.');
    const user = fromRow('users', await first(env.DB, 'SELECT * FROM users WHERE id = ?', userId));
    if (!user || user.status !== 'active') throw new HttpError(403, 'Demo hesabı kullanılamıyor.');
    return startSession(env.DB, user);
  },

  logout: async ({ env, request }) => {
    const cookie = await destroySession(env.DB, request);
    return ok({}, { 'Set-Cookie': cookie });
  },
});

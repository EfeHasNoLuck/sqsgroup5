// Oturum ve yetki yardımcıları. Oturum, D1 `sessions` tablosunda tutulan rastgele bir token'dır;
// tarayıcıya HttpOnly cookie olarak gider (JavaScript okuyamaz).
//
//   const me = await requireUser(request, env);              // yoksa 401
//   const mod = await requireRole(request, env, 'moderator'); // yoksa 401 / 403
//   const me = await currentUser(request, env);              // giriş isteğe bağlıysa (null olabilir)

import { first, run, fromRow, HttpError } from './db.js';

export const SESSION_COOKIE = 'kp_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function sessionToken(request) {
  const cookie = request.headers.get('Cookie') ?? '';
  for (const part of cookie.split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name === SESSION_COOKIE) return value.join('=') || null;
  }
  return null;
}

export async function currentUser(request, env, now = Date.now()) {
  const token = sessionToken(request);
  if (!token) return null;
  const row = await first(
    env.DB,
    'SELECT u.* FROM sessions s JOIN users u ON u.id = s.userId WHERE s.token = ? AND s.expiresAt > ?',
    token, now,
  );
  const user = fromRow('users', row);
  return user && user.status === 'active' ? user : null;
}

export async function requireUser(request, env) {
  const user = await currentUser(request, env);
  if (!user) throw new HttpError(401, 'Önce giriş yap.');
  return user;
}

export async function requireRole(request, env, role) {
  const user = await requireUser(request, env);
  if (user.role !== role) throw new HttpError(403, 'Bu işlem için yetkin yok.');
  return user;
}

function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function sessionCookie(token, maxAgeMs = SESSION_TTL_MS) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.floor(maxAgeMs / 1000)}`;
}

// Yeni oturum açar; dönen `cookie` değerini cevaba Set-Cookie olarak ekle.
export async function createSession(db, userId, now = Date.now()) {
  const token = randomToken();
  await run(db, 'INSERT INTO sessions (token, userId, createdAt, expiresAt) VALUES (?, ?, ?, ?)',
    token, userId, now, now + SESSION_TTL_MS);
  return { token, cookie: sessionCookie(token) };
}

// Oturumu siler; dönen cookie tarayıcıdaki cookie'yi de temizler.
export async function destroySession(db, request) {
  const token = sessionToken(request);
  if (token) await run(db, 'DELETE FROM sessions WHERE token = ?', token);
  return sessionCookie('', 0);
}

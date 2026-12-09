// UC1 – Üniversite e-postasıyla kayıt ve giriş.
// Saf fonksiyonlar: tarayıcıya ya da depolamaya bağımlı değil, birim testiyle doğrulanır.

import { UNIVERSITY, LIMITS } from './config.js';

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export function emailDomain(email) {
  const e = normalizeEmail(email);
  const at = e.lastIndexOf('@');
  return at > 0 ? e.slice(at + 1) : '';
}

// "fakeistun.edu.tr" ya da "istun.edu.tr.evil.com" gibi taklitleri reddeder.
export function isUniversityEmail(email, domains = UNIVERSITY.domains) {
  const e = normalizeEmail(email);
  if (!EMAIL_SHAPE.test(e)) return false;
  const domain = emailDomain(e);
  return domains.some((allowed) => domain === allowed || domain.endsWith('.' + allowed));
}

export function validatePassword(password) {
  const pw = String(password ?? '');
  if (pw.length < LIMITS.passwordMin) return `Şifre en az ${LIMITS.passwordMin} karakter olmalı.`;
  if (!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(pw) || !/\d/.test(pw)) return 'Şifre en az bir harf ve bir rakam içermeli.';
  return null;
}

export function validateRegistration({ name, email, password }) {
  const errors = {};
  const cleanName = String(name ?? '').trim();
  if (cleanName.length < 2) errors.name = 'Adını ve soyadını gir.';
  if (!isUniversityEmail(email)) errors.email = `Sadece ${UNIVERSITY.name} e-posta adresiyle (@${UNIVERSITY.domains[0]}) kayıt olabilirsin.`;
  const pwError = validatePassword(password);
  if (pwError) errors.password = pwError;
  return { valid: Object.keys(errors).length === 0, errors };
}

export function createVerificationCode(now, randomInt = secureRandomInt) {
  const code = String(randomInt(0, 999999)).padStart(6, '0');
  return { code, expiresAt: now + LIMITS.verifyCodeTtlMs, attempts: 0 };
}

// Sonuç: { ok: true } ya da { ok: false, reason: 'expired' | 'wrong' | 'too-many', record }
export function checkVerificationCode(record, code, now) {
  if (!record) return { ok: false, reason: 'expired', record };
  if (now > record.expiresAt) return { ok: false, reason: 'expired', record };
  if (record.attempts >= LIMITS.verifyMaxAttempts) return { ok: false, reason: 'too-many', record };
  if (String(code ?? '').trim() !== record.code) {
    const next = { ...record, attempts: record.attempts + 1 };
    const reason = next.attempts >= LIMITS.verifyMaxAttempts ? 'too-many' : 'wrong';
    return { ok: false, reason, record: next };
  }
  return { ok: true, record };
}

export function isLocked(account, now) {
  return Boolean(account?.lockedUntil && account.lockedUntil > now);
}

export function recordFailedLogin(account, now) {
  const failedLogins = (account.failedLogins ?? 0) + 1;
  const locked = failedLogins >= LIMITS.maxFailedLogins;
  return {
    ...account,
    failedLogins: locked ? 0 : failedLogins,
    lockedUntil: locked ? now + LIMITS.lockDurationMs : account.lockedUntil ?? null,
  };
}

export function recordSuccessfulLogin(account) {
  return { ...account, failedLogins: 0, lockedUntil: null };
}

// Django'nun varsayılanına benzer şekilde PBKDF2-SHA256 ile şifre özeti.
// Düz metin şifre hiçbir zaman saklanmaz.
export async function hashPassword(password, salt, iterations = 100000) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations },
    key,
    256,
  );
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function randomSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function secureRandomInt(min, max) {
  const range = max - min + 1;
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return min + (buf[0] % range);
}

/* ---------- mesajlar ve yönlendirme (sunucu ve yerel mod aynı metni kullanır) ---------- */

// B1: hesap yoksa da şifre yanlışsa da aynı mesaj (hesabın varlığı sızmaz).
export const LOGIN_FAILED = 'E-posta ya da şifre hatalı.';
export const ACCOUNT_BANNED = 'Bu hesap moderasyon kararıyla askıya alındı.';
export const NO_PENDING = 'Kayıt bulunamadı, baştan başla.';
export const EMAIL_TAKEN = 'Bu e-posta ile zaten bir hesap var.';

export const VERIFY_MESSAGES = {
  expired: 'Kodun süresi doldu. Yeni kod iste.',
  wrong: 'Kod hatalı, tekrar dene.',
  'too-many': 'Çok fazla hatalı deneme. Yeni kod iste.',
};

export function lockedMessage(account, now) {
  const minutes = Math.ceil((account.lockedUntil - now) / 60000);
  return `Çok fazla hatalı deneme. Hesap ${minutes} dakika sonra tekrar açılacak.`;
}

// Girişten sonra yalnızca uygulama içi yola dönülür ("/ilan/l3"); "//site.com", "http:..." reddedilir.
export function safeNextPath(next, fallback = '/hesabim') {
  const path = String(next ?? '');
  return /^\/(?!\/)[a-z0-9\-/]*$/i.test(path) ? path : fallback;
}

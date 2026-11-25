// UC1 – Kayıt ve giriş kuralları
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isUniversityEmail, validatePassword, validateRegistration, createVerificationCode,
  checkVerificationCode, isLocked, recordFailedLogin, recordSuccessfulLogin, hashPassword,
} from '../public/src/domain/auth.js';
import { LIMITS } from '../public/src/domain/config.js';

test('İSTÜN e-postası ve alt alan adları kabul edilir', () => {
  assert.equal(isUniversityEmail('ayse.yilmaz@istun.edu.tr'), true);
  assert.equal(isUniversityEmail('  AYSE@ISTUN.EDU.TR '), true);
  assert.equal(isUniversityEmail('ogr123@ogr.istun.edu.tr'), true);
});

test('taklit ve dış alan adları reddedilir', () => {
  for (const email of ['a@gmail.com', 'a@fakeistun.edu.tr', 'a@istun.edu.tr.evil.com', 'istun.edu.tr', 'a b@istun.edu.tr', '']) {
    assert.equal(isUniversityEmail(email), false, email);
  }
});

test('şifre kuralı: en az 8 karakter, harf ve rakam', () => {
  assert.ok(validatePassword('kisa1'));
  assert.ok(validatePassword('sadeceharf'));
  assert.ok(validatePassword('12345678'));
  assert.equal(validatePassword('guvenli123'), null);
});

test('kayıt doğrulaması tüm hataları birlikte döndürür', () => {
  const r = validateRegistration({ name: '', email: 'x@gmail.com', password: '1' });
  assert.equal(r.valid, false);
  assert.deepEqual(Object.keys(r.errors).sort(), ['email', 'name', 'password']);
});

test('doğrulama kodu 6 haneli ve 10 dakika geçerli', () => {
  const rec = createVerificationCode(1000, () => 42);
  assert.equal(rec.code, '000042');
  assert.equal(rec.expiresAt, 1000 + LIMITS.verifyCodeTtlMs);
  assert.equal(checkVerificationCode(rec, '000042', 2000).ok, true);
  assert.equal(checkVerificationCode(rec, '000042', rec.expiresAt + 1).reason, 'expired');
});

test('yanlış kod deneme sayısını artırır, limitte kilitlenir', () => {
  let rec = createVerificationCode(0, () => 111111);
  for (let i = 1; i < LIMITS.verifyMaxAttempts; i++) {
    const r = checkVerificationCode(rec, '000000', 1);
    assert.equal(r.reason, 'wrong');
    rec = r.record;
  }
  const last = checkVerificationCode(rec, '000000', 1);
  assert.equal(last.reason, 'too-many');
  assert.equal(checkVerificationCode(last.record, '111111', 1).reason, 'too-many');
});

test('5 hatalı girişte hesap 15 dakika kilitlenir, başarılı giriş sayacı sıfırlar', () => {
  let acc = { failedLogins: 0, lockedUntil: null };
  for (let i = 0; i < LIMITS.maxFailedLogins - 1; i++) acc = recordFailedLogin(acc, 0);
  assert.equal(isLocked(acc, 0), false);
  acc = recordFailedLogin(acc, 0);
  assert.equal(isLocked(acc, 0), true);
  assert.equal(isLocked(acc, LIMITS.lockDurationMs + 1), false);
  assert.deepEqual(recordSuccessfulLogin({ failedLogins: 3, lockedUntil: 5 }), { failedLogins: 0, lockedUntil: null });
});

test('şifre özeti deterministik ve tuza bağlı', async () => {
  const a = await hashPassword('demo1234', 'tuz-1', 1000);
  const b = await hashPassword('demo1234', 'tuz-1', 1000);
  const c = await hashPassword('demo1234', 'tuz-2', 1000);
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(a.length, 64);
});

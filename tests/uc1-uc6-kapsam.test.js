// Issue #4: UC1 (auth.js) ve UC6 (trust.js / validateReport) için eksik dalları kapatan beyaz kutu testleri.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeEmail, emailDomain, isUniversityEmail, validatePassword, validateRegistration,
  createVerificationCode, checkVerificationCode, isLocked, recordFailedLogin, randomSalt,
} from '../public/src/domain/auth.js';
import { validateReport, resolveReport } from '../public/src/domain/trust.js';
import { LIMITS } from '../public/src/domain/config.js';

test('UC1: boş/null e-posta güvenle normalleşir, @ yoksa alan adı boş', () => {
  assert.equal(normalizeEmail(null), '');
  assert.equal(normalizeEmail(undefined), '');
  assert.equal(emailDomain('istun.edu.tr'), '');
  assert.equal(emailDomain('@istun.edu.tr'), '');
  assert.equal(emailDomain('a@istun.edu.tr'), 'istun.edu.tr');
  assert.equal(isUniversityEmail('a@ornek.edu', ['ornek.edu']), true);
});

test('UC1: şifre null ise uzunluk hatası, geçerli kayıt hatasız döner', () => {
  assert.match(validatePassword(null), /en az/);
  assert.match(validatePassword('çğıöşüab'), /rakam/);
  assert.equal(validatePassword('Çalış2026'), null);
  const r = validateRegistration({ name: '  Ayşe Yılmaz ', email: 'ayse@istun.edu.tr', password: 'guvenli123' });
  assert.deepEqual(r, { valid: true, errors: {} });
  assert.equal(validateRegistration({ email: 'ayse@istun.edu.tr', password: 'guvenli123' }).errors.name !== undefined, true);
});

test('UC1: doğrulama kodu varsayılan güvenli rastgele üreteçle 6 hane', () => {
  for (let i = 0; i < 20; i++) {
    const { code, attempts } = createVerificationCode(0);
    assert.match(code, /^\d{6}$/);
    assert.equal(attempts, 0);
  }
});

test('UC1: kayıt yoksa kod süresi dolmuş sayılır, boşluklu kod kabul edilir, null kod yanlış', () => {
  assert.equal(checkVerificationCode(null, '123456', 0).reason, 'expired');
  const rec = createVerificationCode(0, () => 123456);
  assert.equal(checkVerificationCode(rec, ' 123456 ', 1).ok, true);
  assert.equal(checkVerificationCode(rec, null, 1).reason, 'wrong');
});

test('UC1: hesap yoksa kilitli değil; sayaç alanı olmayan hesap da sayılır', () => {
  assert.equal(isLocked(null, 0), false);
  assert.equal(isLocked({ lockedUntil: null }, 0), false);
  const acc = recordFailedLogin({}, 0);
  assert.equal(acc.failedLogins, 1);
  assert.equal(acc.lockedUntil, null);
  const keep = recordFailedLogin({ failedLogins: 0, lockedUntil: 99 }, 0);
  assert.equal(keep.lockedUntil, 99);
});

test('UC1: tuz 32 karakterlik onaltılık dizi ve her seferinde farklı', () => {
  const a = randomSalt();
  assert.match(a, /^[0-9a-f]{32}$/);
  assert.notEqual(a, randomSalt());
});

test('UC6: not sınırı, profil raporu ve başka kullanıcının raporları', () => {
  const listing = { type: 'listing', id: 'l1', ownerId: 's' };
  const long = 'x'.repeat(LIMITS.reportNoteMax + 1);
  assert.match(validateReport({ reporterId: 'b', target: listing, reason: 'spam', note: long, now: 0 }), /Not en fazla/);
  assert.equal(validateReport({ reporterId: 'b', target: listing, reason: 'uygunsuz', note: 'x'.repeat(LIMITS.reportNoteMax), now: 0 }), null);
  // Profil raporu: başkasının profili geçerli.
  assert.equal(validateReport({ reporterId: 'b', target: { type: 'user', id: 's' }, reason: 'dolandiricilik', now: 0 }), null);
  // Aynı id'li ama farklı türdeki hedef tekrar sayılmaz; başka kullanıcının raporu limite sayılmaz.
  const others = [
    { reporterId: 'b', target: { type: 'user', id: 'l1' }, createdAt: 0 },
    ...Array.from({ length: 5 }, (_, i) => ({ reporterId: 'c', target: { type: 'listing', id: `y${i}` }, createdAt: 0 })),
  ];
  assert.equal(validateReport({ reporterId: 'b', target: listing, reason: 'spam', existingReports: others, now: 1 }), null);
});

test('trust.js modül kapsamı: geçersiz moderasyon kararı reddedilir', () => {
  const report = { id: 'r1', status: 'open', target: { type: 'listing', id: 'l1', ownerId: 's' } };
  assert.equal(resolveReport(report, { decision: 'yok', moderator: { id: 'm', role: 'moderator' }, now: 0 }).error, 'Geçersiz karar.');
});

// UC1 sunucu (#2): kayıt, doğrulama kodu, giriş, kilitleme, oturum. POST /api/auth
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnv, callApi } from './helpers/d1.js';
import { onRequestPost as authApi } from '../functions/api/auth.js';
import { requireUser, currentUser } from '../functions/_lib/auth.js';
import { first } from '../functions/_lib/db.js';
import { safeNextPath, LOGIN_FAILED } from '../public/src/domain/auth.js';

const req = (cookie) => new Request('http://localhost/', { headers: cookie ? { Cookie: cookie } : {} });
const cookieOf = (res) => res.headers.get('Set-Cookie')?.split(';')[0];
const auth = (env, body, options) => callApi(authApi, env, body, options);
const login = (env, email, password) => auth(env, { action: 'login', email, password });
const NEW = { name: 'Zeynep Kaya', email: 'Zeynep.Kaya@ogr.istun.edu.tr', password: 'gizli1234' };

test('normal akış: kayıt → kod → doğrulama → çıkış → giriş', async () => {
  const env = createEnv();
  const reg = await auth(env, { action: 'register', ...NEW });
  assert.equal(reg.status, 200);
  assert.equal(reg.body.email, 'zeynep.kaya@ogr.istun.edu.tr');
  assert.match(reg.body.demoCode, /^\d{6}$/);
  const pending = await first(env.DB, 'SELECT * FROM pending_registrations WHERE email = ?', reg.body.email);
  assert.notEqual(pending.passwordHash, NEW.password);
  assert.equal(pending.salt.length, 32);

  const resent = await auth(env, { action: 'resend-code', email: NEW.email });
  assert.equal(resent.status, 200);
  const verify = await auth(env, { action: 'verify', email: NEW.email, code: resent.body.demoCode });
  assert.equal(verify.status, 200);
  assert.equal(verify.body.user.email, reg.body.email);
  assert.equal(verify.body.user.passwordHash, undefined);
  assert.match(verify.headers.get('Set-Cookie'), /HttpOnly; Secure; SameSite=Lax/);
  const cookie = cookieOf(verify);
  assert.equal((await requireUser(req(cookie), env)).email, reg.body.email);
  assert.equal(await first(env.DB, 'SELECT * FROM pending_registrations'), null);

  await auth(env, { action: 'logout' }, { cookie });
  assert.equal(await currentUser(req(cookie), env), null);

  const again = await login(env, NEW.email, NEW.password);
  assert.equal(again.status, 200);
  assert.equal(again.body.user.id, verify.body.user.id);
  // İki ayrı tarayıcı: ikinci giriş ilk oturumu bozmaz.
  const second = await login(env, NEW.email, NEW.password);
  assert.equal((await requireUser(req(cookieOf(again)), env)).id, verify.body.user.id);
  assert.equal((await requireUser(req(cookieOf(second)), env)).id, verify.body.user.id);
});

test('geçersiz girdi: taklit alan adı, zayıf şifre, kayıtlı e-posta, kayıt yokken kod', async () => {
  const env = createEnv();
  const fake = await auth(env, { action: 'register', ...NEW, email: 'zeynep@fakeistun.edu.tr' });
  assert.equal(fake.status, 400);
  assert.ok(fake.body.errors.email);
  const evil = await auth(env, { action: 'register', ...NEW, email: 'zeynep@istun.edu.tr.evil.com', password: 'kisa' });
  assert.ok(evil.body.errors.email && evil.body.errors.password);
  const taken = await auth(env, { action: 'register', ...NEW, email: 'ayse.yilmaz@istun.edu.tr' });
  assert.equal(taken.status, 400);
  assert.ok(taken.body.errors.email);
  assert.equal((await auth(env, { action: 'resend-code', email: NEW.email })).status, 400);
  assert.equal((await auth(env, { action: 'verify', email: NEW.email, code: '123456' })).status, 400);
  assert.equal(await first(env.DB, 'SELECT * FROM pending_registrations'), null);
});

test('doğrulama kodu: 5 hatalı denemeden sonra doğru kod da reddedilir, süresi dolan kod geçmez', async () => {
  const env = createEnv();
  const { demoCode } = (await auth(env, { action: 'register', ...NEW })).body;
  const wrong = demoCode === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i += 1) assert.equal((await auth(env, { action: 'verify', email: NEW.email, code: wrong })).status, 400);
  const blocked = await auth(env, { action: 'verify', email: NEW.email, code: demoCode });
  assert.match(blocked.body.error, /Yeni kod iste/);

  const fresh = (await auth(env, { action: 'resend-code', email: NEW.email })).body.demoCode;
  env.DB.sqlite.exec('UPDATE pending_registrations SET expiresAt = 1');
  const expired = await auth(env, { action: 'verify', email: NEW.email, code: fresh });
  assert.match(expired.body.error, /süresi doldu/);
  assert.equal(await first(env.DB, 'SELECT * FROM users WHERE email = ?', 'zeynep.kaya@ogr.istun.edu.tr'), null);
});

test('B1: olmayan hesap ile yanlış şifre aynı cevabı alır', async () => {
  const env = createEnv();
  const unknown = await login(env, 'kimse.yok@istun.edu.tr', 'yanlis123');
  const wrong = await login(env, 'ayse.yilmaz@istun.edu.tr', 'yanlis123');
  assert.equal(unknown.status, 401);
  assert.equal(wrong.status, unknown.status);
  assert.deepEqual(wrong.body, unknown.body);
  assert.equal(wrong.body.error, LOGIN_FAILED);
  assert.equal(wrong.headers.get('Set-Cookie'), null);
});

test('kilit: 5 hatalı giriş 15 dk kilitler, sayaç D1\'de olduğu için istekler arası sürer', async () => {
  const env = createEnv();
  const email = 'ayse.yilmaz@istun.edu.tr';
  for (let i = 0; i < 4; i += 1) assert.equal((await login(env, email, 'yanlis123')).status, 401);
  const locked = await login(env, email, 'yanlis123');
  assert.equal(locked.status, 429);
  assert.match(locked.body.error, /15 dakika/);

  // Yeni istek, doğru şifre: kilit sürüyor.
  const stillLocked = await login(env, email, 'demo1234');
  assert.equal(stillLocked.status, 429);
  assert.equal(stillLocked.headers.get('Set-Cookie'), null);
  const row = await first(env.DB, 'SELECT failedLogins, lockedUntil FROM users WHERE email = ?', email);
  assert.ok(row.lockedUntil > Date.now() + 14 * 60000);

  // Süre dolunca doğru şifre girer ve sayaç sıfırlanır.
  env.DB.sqlite.exec(`UPDATE users SET lockedUntil = 1 WHERE email = '${email}'`);
  assert.equal((await login(env, email, 'demo1234')).status, 200);
  const after = await first(env.DB, 'SELECT failedLogins, lockedUntil FROM users WHERE email = ?', email);
  assert.deepEqual({ ...after }, { failedLogins: 0, lockedUntil: null });
});

test('yetki ihlali: askıya alınan hesap doğru şifreyle de giremez, oturum açılmaz', async () => {
  const env = createEnv();
  env.DB.sqlite.exec("UPDATE users SET status = 'banned' WHERE id = 'u1'");
  const banned = await login(env, 'ayse.yilmaz@istun.edu.tr', 'demo1234');
  assert.equal(banned.status, 403);
  assert.match(banned.body.error, /askıya/);
  assert.equal(banned.headers.get('Set-Cookie'), null);
  // Yanlış şifrede askı bilgisi verilmez (hesap varlığı sızmaz).
  assert.equal((await login(env, 'ayse.yilmaz@istun.edu.tr', 'yanlis123')).body.error, LOGIN_FAILED);
  // Oturumsuz istek: requireUser 401.
  await assert.rejects(requireUser(req(), env), (e) => e.status === 401);
});

test('next yönlendirmesi yalnızca uygulama içi yola gider', () => {
  assert.equal(safeNextPath('/ilan/l3'), '/ilan/l3');
  assert.equal(safeNextPath('/hesabim'), '/hesabim');
  assert.equal(safeNextPath(null), '/hesabim');
  assert.equal(safeNextPath('//evil.com'), '/hesabim');
  assert.equal(safeNextPath('https://evil.com'), '/hesabim');
  assert.equal(safeNextPath('/x?y=<script>'), '/hesabim');
});

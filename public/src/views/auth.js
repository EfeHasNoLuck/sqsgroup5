// UC1 – Kayıt (İSTÜN e-postası + doğrulama kodu) ve giriş (5 hatalı denemede kilit).
//
// Ekran durumu (hata mesajı, yazılan e-posta, doğrulama adımı) modülde tutulur:
// depolama değişince sayfa yeniden çizilse de mesajlar kaybolmaz.

import { html, icons } from '../core/dom.js';
import { UNIVERSITY } from '../domain/config.js';
import { safeNextPath } from '../domain/auth.js';
import * as svc from '../services.js';
import { navigate, refresh } from '../core/router.js';
import { fieldError, alertBox, avatar, toast } from './ui.js';

// Doğrulama adımındaki e-posta URL'e yazılmaz (kişisel veri), burada tutulur.
let pending = null; // { email, demoCode }
let ui = {};        // { loginError, loginEmail, regErrors, regValues, verifyError }

const ROLE_LABEL = { u1: 'Alıcı olarak dene', u2: 'Satıcı olarak dene', mod: 'Moderatör olarak dene' };

function loginForm() {
  return html`
    <form class="stack" data-login novalidate>
      ${ui.loginError ? alertBox('error', ui.loginError) : ''}
      <div class="field"><label for="l-email">İSTÜN e-postası</label>
        <input class="input" id="l-email" name="email" type="email" autocomplete="username" value="${ui.loginEmail ?? ''}" placeholder="ad.soyad@${UNIVERSITY.domains[0]}" required></div>
      <div class="field"><label for="l-pass">Şifre</label>
        <input class="input" id="l-pass" name="password" type="password" autocomplete="current-password" required></div>
      <button class="btn btn--primary btn--block mt-8" type="submit">Giriş yap</button>
    </form>`;
}

function registerForm() {
  const errors = ui.regErrors ?? {};
  const values = ui.regValues ?? {};
  return html`
    <form class="stack" data-register novalidate>
      <div class="field ${errors.name ? 'has-error' : ''}"><label for="r-name">Ad soyad</label>
        <input class="input" id="r-name" name="name" autocomplete="name" value="${values.name ?? ''}" required>${fieldError(errors, 'name')}</div>
      <div class="field ${errors.email ? 'has-error' : ''}"><label for="r-email">İSTÜN e-postası</label>
        <input class="input" id="r-email" name="email" type="email" autocomplete="email" value="${values.email ?? ''}" placeholder="ad.soyad@${UNIVERSITY.domains[0]}" required>
        ${errors.email ? fieldError(errors, 'email') : html`<span class="field__hint">Yalnızca @${UNIVERSITY.domains[0]} uzantılı adresler kabul edilir.</span>`}</div>
      <div class="field ${errors.password ? 'has-error' : ''}"><label for="r-pass">Şifre</label>
        <input class="input" id="r-pass" name="password" type="password" autocomplete="new-password" required>
        ${errors.password ? fieldError(errors, 'password') : html`<span class="field__hint">En az 8 karakter, en az bir harf ve bir rakam.</span>`}</div>
      <button class="btn btn--primary btn--block mt-8" type="submit">Doğrulama kodu gönder</button>
    </form>`;
}

function verifyForm() {
  return html`
    <form class="stack" data-verify novalidate>
      <p class="muted center m0">Doğrulama kodu <b>${pending.email}</b> adresine gönderildi. Kod 10 dakika geçerli.</p>
      ${alertBox('info', html`Demo modu: e-posta sunucusu bağlı değil. Kodun: <b>${pending.demoCode}</b>`, icons.mail(18))}
      ${ui.verifyError ? alertBox('error', ui.verifyError) : ''}
      <div class="field"><label for="v-code" class="sr-only">Doğrulama kodu</label>
        <input class="input code-input" id="v-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" required></div>
      <button class="btn btn--primary btn--block" type="submit">Hesabı doğrula</button>
      <div class="row row--between small"><button type="button" class="link-btn" data-resend>Kodu tekrar gönder</button><button type="button" class="link-btn link-btn--muted" data-restart>E-postayı değiştir</button></div>
    </form>`;
}

export function authView({ query, user }) {
  const mode = pending ? 'verify' : query.get('mod') === 'kayit' ? 'register' : 'login';
  const next = query.get('next');
  const safeNext = safeNextPath(next); // açık yönlendirmeyi engelle
  const nextQs = next ? `next=${encodeURIComponent(safeNext)}` : '';

  const titles = { login: 'Giriş yap', register: 'Hesap oluştur', verify: 'E-postanı doğrula' };
  return {
    title: `${titles[mode]} – Kampüs Pazarı`,
    html: html`
      <div class="auth">
        <div class="auth__card">
          <div class="form-card">
            <span class="brand__mark auth__logo">K</span>
            <h1 class="title-lg center">${titles[mode]}</h1>
            ${user && mode === 'login' ? html`<p class="muted center small mt-8">Şu an <b>${user.name}</b> olarak giriş yaptın.</p>` : ''}
            ${mode !== 'verify' ? html`
              <div class="center mt-24 mb-16">
                <div class="segmented" role="tablist">
                  <a href="#/giris${nextQs ? `?${nextQs}` : ''}" class="${mode === 'login' ? 'is-active' : ''}" role="tab" aria-selected="${mode === 'login'}" data-mode>Giriş yap</a>
                  <a href="#/giris?mod=kayit${nextQs ? `&${nextQs}` : ''}" class="${mode === 'register' ? 'is-active' : ''}" role="tab" aria-selected="${mode === 'register'}" data-mode>Kayıt ol</a>
                </div>
              </div>` : html`<div class="mt-24"></div>`}
            <div data-form>${mode === 'login' ? loginForm() : mode === 'register' ? registerForm() : verifyForm()}</div>

            ${mode === 'login' ? html`
              <div class="demo-box">
                <span class="label small"><b>Demo hesapları</b> <span class="muted">· tek tıkla giriş, şifre: demo1234</span></span>
                <div class="demo-accounts">
                  ${svc.demoAccounts().map((u) => html`
                    <button class="demo-account" data-demo="${u.id}" aria-label="${u.name} olarak giriş yap">${avatar(u, u.role === 'moderator' ? '' : 'avatar--red')}
                      <div><b>${u.name}</b><span>${ROLE_LABEL[u.id]} · ${u.email}</span></div></button>`)}
                </div>
              </div>` : ''}
          </div>
        </div>
      </div>`,
    mount(root) {
      const done = (u) => {
        ui = {};
        toast(`Hoş geldin, ${u.name.split(' ')[0]}!`);
        navigate(safeNext);
      };

      root.querySelectorAll('[data-mode]').forEach((a) => a.addEventListener('click', () => { ui = {}; }));
      root.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', async () => {
        const result = await svc.demoLogin(b.dataset.demo);
        if (result.ok) done(result.user);
      }));

      root.querySelector('[data-form]').addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = e.target;
        f.querySelector('[type="submit"]').disabled = true;

        if (f.matches('[data-login]')) {
          const result = await svc.login(f.email.value, f.password.value);
          if (result.ok) return done(result.user);
          ui = { loginError: result.error, loginEmail: f.email.value };
        } else if (f.matches('[data-register]')) {
          const values = { name: f.name.value, email: f.email.value };
          const result = await svc.startRegistration({ ...values, password: f.password.value });
          if (result.ok) {
            pending = { email: result.email, demoCode: result.demoCode };
            ui = {};
          } else ui = { regErrors: result.errors, regValues: values };
        } else if (f.matches('[data-verify]')) {
          const result = await svc.confirmRegistration(pending.email, f.code.value);
          if (result.ok) { pending = null; return done(result.user); }
          ui = { verifyError: result.error };
        }
        refresh();
        document.querySelector('[data-form] .has-error input, #l-pass, #v-code')?.focus();
      });

      root.querySelector('[data-form]').addEventListener('click', async (e) => {
        if (e.target.closest('[data-resend]')) {
          const result = await svc.resendCode(pending.email);
          if (result.ok) { pending.demoCode = result.demoCode; ui = {}; refresh(); toast('Yeni kod gönderildi.'); }
          else { ui = { verifyError: result.error }; refresh(); }
        }
        if (e.target.closest('[data-restart]')) { pending = null; ui = {}; navigate('/giris?mod=kayit'); }
      });
    },
  };
}

// Üst menü ve alt bilgi.

import { html, icons, timeAgo } from '../core/dom.js';
import * as svc from '../services.js';
import { avatar } from './ui.js';

export function renderNav(user, path) {
  const active = (p) => (path.startsWith(p) ? 'is-active' : '');
  const unread = user ? svc.unreadCount(user.id) : 0;
  const notes = user ? svc.notificationsFor(user.id).slice(0, 5) : [];
  return html`
    <div class="container container--wide globalnav__inner">
      <a class="brand" href="#/" aria-label="Kampüs Pazarı ana sayfa"><span class="brand__mark">K</span>Kampüs Pazarı</a>
      <nav class="nav-links" id="nav-links" aria-label="Ana menü">
        <a href="#/kesfet" class="${active('/kesfet')}">Keşfet</a>
        <a href="#/nasil-calisir" class="${active('/nasil-calisir')}">Nasıl çalışır</a>
        <a href="#/guvenlik" class="${active('/guvenlik')}">Güvenlik</a>
        ${user ? html`<a href="#/hesabim" class="${active('/hesabim')}">Hesabım</a>` : ''}
        ${user?.role === 'moderator' ? html`<a href="#/moderasyon" class="${active('/moderasyon')}">Moderasyon</a>` : ''}
      </nav>
      <div class="nav-actions">
        <a class="icon-btn" href="#/kesfet" aria-label="İlan ara">${icons.search(18)}</a>
        ${user ? html`
          <div class="has-dropdown">
            <button class="icon-btn" data-dropdown="notes" aria-label="Bildirimler" aria-expanded="false">
              ${icons.bell(19)}${unread ? html`<span class="badge">${unread}</span>` : ''}
            </button>
            <div class="dropdown" data-menu="notes" hidden>
              <div class="dropdown__head"><strong>Bildirimler</strong><a class="link small" href="#/hesabim?sekme=bildirimler">Tümü</a></div>
              ${notes.length ? notes.map((n) => html`
                <a class="dropdown__item" href="${n.link}">
                  <span class="dot ${n.read ? 'is-read' : ''}" aria-hidden="true"></span>
                  <span><span>${n.text}</span><br><span class="tiny muted">${timeAgo(n.at)}</span></span>
                </a>`) : html`<p class="muted small center">Bildirim yok.</p>`}
            </div>
          </div>
          <div class="has-dropdown">
            <button class="icon-btn" data-dropdown="user" aria-label="Hesap menüsü" aria-expanded="false">${avatar(user, user.role === 'moderator' ? '' : 'avatar--red')}</button>
            <div class="dropdown" data-menu="user" hidden>
              <div class="dropdown__head"><span><strong>${user.name}</strong><br><span class="tiny muted">${user.email}</span></span></div>
              <a class="dropdown__item" href="#/hesabim">${icons.user(18)} Hesabım</a>
              <a class="dropdown__item" href="#/hesabim?sekme=teklifler">${icons.tag(18)} Teklifler</a>
              <a class="dropdown__item" href="#/hesabim?sekme=bulusmalar">${icons.calendar(18)} Buluşmalar</a>
              <a class="dropdown__item" href="#/hesabim?sekme=favoriler">${icons.heart(18)} Favoriler</a>
              ${user.role === 'moderator' ? html`<a class="dropdown__item" href="#/moderasyon">${icons.shield(18)} Moderasyon</a>` : ''}
              <div class="dropdown__sep"></div>
              <a class="dropdown__item" href="#/giris">${icons.user(18)} Hesap değiştir</a>
              <button class="dropdown__item" data-logout>${icons.logout(18)} Çıkış yap</button>
            </div>
          </div>`
        : html`<a class="btn btn--sm btn--ghost" href="#/giris">Giriş yap</a>`}
        <a class="btn btn--sm btn--primary nav-sell" href="#/ilan-ver">${icons.plus(16)} İlan ver</a>
        <button class="icon-btn menu-toggle" data-menu-toggle aria-label="Menüyü aç" aria-expanded="false" aria-controls="nav-links">${icons.menu(20)}</button>
      </div>
    </div>`;
}

export function renderFooter(isServer = false) {
  const storageNote = isServer
    ? 'Veriler ortak sunucu veritabanında (D1) saklanır ve kullanıcılar arasında paylaşılır.'
    : 'Veriler yalnızca bu tarayıcıda saklanır.';
  return html`
    <div class="container container--wide">
      <div class="footer__top">
        Kampüs Pazarı, İSTÜN öğrencilerinin kullanmadığı eşyaları birbirine satabilmesi için tasarlandı.
        Platformda ödeme ve kargo yoktur: alıcı ve satıcı, satıcının müsait olduğu saatte kampüs içindeki güvenli bir noktada buluşur ve alışverişi yüz yüze tamamlar.
        <br>Bu sürüm bir demodur. ${storageNote} Demo hesaplarının şifresi: demo1234.
      </div>
      <div class="footer__bottom">
        <span>Yazılım Kalite Standartları · Grup 5 · 2026</span>
        <span class="row"><a href="#/kesfet">Keşfet</a><a href="#/guvenlik">Güvenlik</a><button class="link-btn link-btn--muted tiny" data-reset>Demo verilerini sıfırla</button></span>
      </div>
    </div>`;
}

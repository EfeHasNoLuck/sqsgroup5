// Hesabım: ilanlarım, teklifler, buluşmalar, favoriler, müsaitlik, bildirimler.

import { html, icons, formatPrice, timeAgo, timeLeft, formatTime } from '../core/dom.js';
import { WEEKDAYS_SHORT, AVAILABILITY_HOURS } from '../domain/config.js';
import { OFFER_STATUS } from '../domain/offers.js';
import { MEETUP_STATUS_LABEL } from '../domain/meetups.js';
import * as svc from '../services.js';
import { thumb, offerPill, listingPill, stars, avatar, emptyState, listingGrid, showResult, confirmDialog } from './ui.js';
import {
  offerAction, openMeetupModal, cancelMeetupFlow, markSoldFlow, openRateModal, pointName, availabilitySummary,
} from './flows.js';

const TABS = [
  { id: 'ilanlar', label: 'İlanlarım' },
  { id: 'teklifler', label: 'Teklifler' },
  { id: 'bulusmalar', label: 'Buluşmalar' },
  { id: 'favoriler', label: 'Favoriler' },
  { id: 'musaitlik', label: 'Müsaitlik' },
  { id: 'bildirimler', label: 'Bildirimler' },
];

const monthShort = new Intl.DateTimeFormat('tr-TR', { month: 'short' });
const weekdayLong = new Intl.DateTimeFormat('tr-TR', { weekday: 'long' });

function historyLine(offer) {
  const parts = offer.history
    .filter((h) => h.action === 'create' || h.action === 'counter')
    .map((h) => `${h.by === offer.buyerId ? 'Alıcı' : 'Satıcı'} ${formatPrice(h.amount)}`);
  return parts.join(' → ');
}

/* ---------- ilanlarım ---------- */

function listingsTab(user) {
  const mine = svc.listingsBySeller(user.id);
  if (!mine.length) {
    return emptyState(icons.box(46), 'Henüz ilanın yok', 'Kullanmadığın bir şeyi birkaç dakikada ilana koyabilirsin.', html`<a class="btn btn--primary" href="#/ilan-ver">İlan ver</a>`);
  }
  const { incoming } = svc.myOffers(user.id);
  return html`
    <div class="card-box">
      <div class="card-box__head"><h2 class="title-sm">İlanlarım</h2><a class="btn btn--primary btn--sm" href="#/ilan-ver">${icons.plus(16)} Yeni ilan</a></div>
      <div class="list">
        ${mine.map((l) => {
          const offers = incoming.filter((o) => o.listingId === l.id);
          const open = offers.filter((o) => o.status === 'pending' || o.status === 'countered').length;
          const accepted = offers.some((o) => o.status === 'accepted');
          return html`
            <div class="list-item">
              ${thumb(l)}
              <div class="list-item__main">
                <a class="list-item__title" href="#/ilan/${l.id}">${l.title}</a>
                <div class="small muted">${formatPrice(l.price)} · ${open} açık teklif · ${svc.favoriteCount(l.id)} favori · ${timeAgo(l.createdAt)}</div>
              </div>
              ${listingPill(l.status)}
              <div class="list-item__actions">
                ${l.status === 'active' ? html`
                  <a class="btn btn--secondary btn--sm" href="#/ilan/${l.id}/duzenle">Düzenle</a>
                  ${accepted ? html`<button class="btn btn--dark btn--sm" data-sold="${l.id}">Satıldı</button>` : ''}` : ''}
              </div>
            </div>`;
        })}
      </div>
    </div>`;
}

/* ---------- teklifler ---------- */

function offerActions(offer, user) {
  const listing = svc.getListing(offer.listingId);
  const isSeller = offer.sellerId === user.id;
  const btn = (action, label, cls = 'btn--secondary') => html`<button class="btn ${cls} btn--sm" data-offer="${offer.id}" data-action="${action}">${label}</button>`;

  if (offer.status === OFFER_STATUS.PENDING) {
    return isSeller
      ? html`${btn('accept', 'Kabul et', 'btn--primary')}${btn('counter', 'Karşı teklif')}${btn('reject', 'Reddet', 'btn--danger')}`
      : html`<span class="small muted">Satıcı yanıtı bekleniyor</span>${btn('withdraw', 'Geri çek')}`;
  }
  if (offer.status === OFFER_STATUS.COUNTERED) {
    return isSeller
      ? html`<span class="small muted">Alıcının yanıtı bekleniyor</span>`
      : html`${btn('accept', 'Kabul et', 'btn--primary')}${btn('counter', 'Karşı teklif')}${btn('reject', 'Reddet', 'btn--danger')}`;
  }
  if (offer.status === OFFER_STATUS.ACCEPTED) {
    if (listing.status === 'sold') {
      return svc.hasRated(offer.id, user.id)
        ? html`<span class="small muted">${icons.check(14)} Puan verildi</span>`
        : html`<button class="btn btn--primary btn--sm" data-rate="${offer.id}">${icons.star(15)} Puan ver</button>`;
    }
    const meetup = svc.meetupForOffer(offer.id);
    return html`
      ${meetup
        ? html`<span class="small">${icons.pin(14)} ${pointName(meetup.pointId)} · ${weekdayLong.format(meetup.start)} ${formatTime(meetup.start)}</span>`
        : html`<button class="btn btn--primary btn--sm" data-meetup="${offer.id}">${icons.calendar(15)} Buluşma planla</button>`}
      ${isSeller ? html`<button class="btn btn--dark btn--sm" data-sold="${listing.id}">Satıldı</button>` : ''}`;
  }
  return '';
}

function offerRow(offer, user) {
  const listing = svc.getListing(offer.listingId);
  const isSeller = offer.sellerId === user.id;
  const other = svc.getUser(isSeller ? offer.buyerId : offer.sellerId);
  const open = offer.status === 'pending' || offer.status === 'countered';
  return html`
    <div class="list-item">
      ${thumb(listing)}
      <div class="list-item__main">
        <a class="list-item__title" href="#/ilan/${listing.id}">${listing.title}</a>
        <div class="small muted">${isSeller ? 'Alıcı' : 'Satıcı'}: ${other.name} · İlan ${formatPrice(listing.price)}</div>
        <div class="history">${historyLine(offer)}${open ? ` · ${timeLeft(offer.expiresAt)}` : ''}</div>
      </div>
      <div class="center"><div class="title-sm">${formatPrice(offer.amount)}</div>${offerPill(offer.status)}</div>
      <div class="list-item__actions">${offerActions(offer, user)}</div>
    </div>`;
}

function offersTab(user) {
  const { incoming, outgoing } = svc.myOffers(user.id);
  const box = (title, list, emptyText) => html`
    <div class="card-box">
      <div class="card-box__head"><h2 class="title-sm">${title}</h2><span class="muted small">${list.length}</span></div>
      ${list.length ? html`<div class="list">${list.map((o) => offerRow(o, user))}</div>` : html`<p class="muted small">${emptyText}</p>`}
    </div>`;
  return html`
    ${box('Gelen teklifler', incoming, 'İlanlarına henüz teklif gelmedi.')}
    ${box('Verdiğim teklifler', outgoing, 'Henüz teklif vermedin. Keşfet sayfasından başlayabilirsin.')}`;
}

/* ---------- buluşmalar ---------- */

function meetupsTab(user) {
  const meetups = svc.myMeetups(user.id);
  const tips = html`
    <div class="panel mt-24">
      <h3 class="title-sm">${icons.shield(18)} Güvenli buluşma için</h3>
      <ul class="small muted">
        <li>Sadece önerilen kampüs noktalarında ve gündüz saatlerinde buluş.</li>
        <li>Ödemeyi ürünü görüp kontrol ettikten sonra yüz yüze yap; kapora gönderme.</li>
        <li>Gelemeyeceksen buluşmayı uygulamadan iptal et, karşı tarafa bildirim gider.</li>
      </ul>
    </div>`;
  if (!meetups.length) {
    return html`${emptyState(icons.calendar(46), 'Planlanmış buluşma yok', 'Kabul edilen bir teklifin olduğunda, satıcının müsait saatlerinden birini seçerek kampüste buluşma planlayabilirsin.',
      html`<a class="btn btn--secondary" href="#/hesabim?sekme=teklifler">Tekliflere git</a>`)}${tips}`;
  }
  return html`
    <div class="card-box">
      <div class="card-box__head"><h2 class="title-sm">Buluşmalar</h2></div>
      ${meetups.map((m) => {
        const listing = svc.getListing(m.listingId);
        const isSeller = m.sellerId === user.id;
        const other = svc.getUser(isSeller ? m.buyerId : m.sellerId);
        const d = new Date(m.start);
        return html`
          <div class="meetup-card">
            <div class="datebox"><b>${d.getDate()}</b><span>${monthShort.format(d)}</span></div>
            <div class="list-item__main">
              <a class="list-item__title" href="#/ilan/${listing.id}">${listing.title}</a>
              <div class="small">${icons.pin(14)} ${pointName(m.pointId)} · ${weekdayLong.format(d)} ${formatTime(m.start)}–${formatTime(m.end)}</div>
              <div class="small muted">${other.name} ile · ${isSeller ? 'sen satıyorsun' : 'sen alıyorsun'} · <span class="pill pill--${m.status}">${MEETUP_STATUS_LABEL[m.status]}</span></div>
            </div>
            <div class="list-item__actions">
              ${m.status === 'planned' ? html`
                ${isSeller ? html`<button class="btn btn--dark btn--sm" data-sold="${listing.id}">Satıldı</button>` : ''}
                <button class="btn btn--secondary btn--sm" data-cancel="${m.id}">İptal et</button>` : ''}
            </div>
          </div>`;
      })}
    </div>${tips}`;
}

/* ---------- müsaitlik ---------- */

const DAYS = [1, 2, 3, 4, 5, 6]; // Pzt–Cmt
const key = (day, hour) => `${day}-${hour}`;
const pad = (h) => `${String(h).padStart(2, '0')}:00`;

function availabilityTab(user) {
  const on = new Set(user.availability.map((w) => key(w.day, Number(w.start.slice(0, 2)))));
  const summary = availabilitySummary(user.availability);
  return html`
    <div class="card-box">
      <div class="card-box__head">
        <div><h2 class="title-sm">Haftalık müsaitlik</h2><p class="small muted m0">Alıcılar buluşma saatini yalnızca seçtiğin bloklardan seçebilir.</p></div>
        <button class="btn btn--primary btn--sm" data-save-availability>Kaydet</button>
      </div>
      <div class="avail-wrap">
        <div class="avail-grid" data-availability>
          <span></span>${AVAILABILITY_HOURS.map((h) => html`<span class="h">${pad(h)}</span>`)}
          ${DAYS.map((d) => html`
            <span class="d">${WEEKDAYS_SHORT[d]}</span>
            ${AVAILABILITY_HOURS.map((h) => html`<button type="button" class="avail-cell ${on.has(key(d, h)) ? 'is-on' : ''}" data-cell="${key(d, h)}" aria-pressed="${on.has(key(d, h))}" aria-label="${WEEKDAYS_SHORT[d]} ${pad(h)}–${pad(h + 1)}"></button>`)}`)}
        </div>
      </div>
      <p class="small muted">${summary.length ? `Şu an: ${summary.join(' · ')}` : 'Henüz müsait saat seçmedin.'}</p>
    </div>`;
}

/* ---------- bildirimler ---------- */

function notificationsTab(user) {
  const notes = svc.notificationsFor(user.id);
  if (!notes.length) return emptyState(icons.bell(46), 'Bildirim yok', 'Teklif, buluşma ve fiyat düşüşü bildirimlerin burada görünür.');
  return html`
    <div class="card-box">
      <div class="list">
        ${notes.map((n) => html`
          <a class="list-item" href="${n.link}">
            <span class="thumb">${icons.bell(22)}</span>
            <div class="list-item__main"><span>${n.text}</span><span class="small muted">${timeAgo(n.at)}</span></div>
            ${n.read ? '' : html`<span class="pill pill--open">Yeni</span>`}
          </a>`)}
      </div>
    </div>`;
}

export function accountView({ query, user }) {
  const tab = TABS.some((t) => t.id === query.get('sekme')) ? query.get('sekme') : 'ilanlar';
  const { incoming, outgoing } = svc.myOffers(user.id);
  const counts = {
    teklifler: [...incoming, ...outgoing].filter((o) => svc.getOffer(o.id) && ((o.status === 'pending' && o.sellerId === user.id) || (o.status === 'countered' && o.buyerId === user.id))).length,
    bulusmalar: svc.myMeetups(user.id).filter((m) => m.status === 'planned').length,
    bildirimler: svc.unreadCount(user.id),
  };
  const body = {
    ilanlar: listingsTab, teklifler: offersTab, bulusmalar: meetupsTab,
    favoriler: (u) => {
      const favs = svc.favoritesOf(u.id);
      return favs.length ? listingGrid(favs, u, 'grid grid--4 mt-16')
        : emptyState(icons.heart(46), 'Favori yok', 'Beğendiğin ilanları kalple kaydet; fiyatı düşerse haber verelim.', html`<a class="btn btn--secondary" href="#/kesfet">Keşfet</a>`);
    },
    musaitlik: availabilityTab, bildirimler: notificationsTab,
  }[tab](user);

  if (tab === 'bildirimler') setTimeout(() => svc.markNotificationsRead(), 1200);

  return {
    title: 'Hesabım – Kampüs Pazarı',
    html: html`
      <div class="container">
        <header class="account-head">
          ${avatar(user, 'avatar--lg avatar--red')}
          <div class="spacer">
            <h1 class="title-lg">${user.name}</h1>
            <div class="row small muted">${user.email}<span class="pill pill--verified">${icons.check(13)} Doğrulandı</span>${user.role === 'moderator' ? html`<span class="pill pill--countered">Moderatör</span>` : ''}</div>
            <div class="mt-8">${stars(user.id)}</div>
          </div>
        </header>
        <div class="account-tabs">
          <nav class="segmented" aria-label="Hesap bölümleri">
            ${TABS.map((t) => html`<a href="#/hesabim?sekme=${t.id}" class="${tab === t.id ? 'is-active' : ''}">${t.label}${counts[t.id] ? html` <span class="count">${counts[t.id]}</span>` : ''}</a>`)}
          </nav>
        </div>
        <div data-tab>${body}</div>
        <div class="section--tight"></div>
      </div>`,
    mount(root) {
      root.addEventListener('click', async (e) => {
        const t = e.target.closest('button');
        if (!t) return;
        if (t.dataset.offer) offerAction(svc.getOffer(t.dataset.offer), t.dataset.action);
        else if (t.dataset.meetup) openMeetupModal(svc.getOffer(t.dataset.meetup));
        else if (t.dataset.rate) openRateModal(svc.getOffer(t.dataset.rate));
        else if (t.dataset.sold) markSoldFlow(svc.getListing(t.dataset.sold));
        else if (t.dataset.cancel) cancelMeetupFlow(svc.myMeetups(user.id).find((m) => m.id === t.dataset.cancel));
        else if (t.dataset.cell) {
          const pressed = !t.classList.contains('is-on');
          t.classList.toggle('is-on', pressed);
          t.setAttribute('aria-pressed', pressed);
        } else if (t.hasAttribute('data-save-availability')) {
          const availability = [...root.querySelectorAll('[data-cell].is-on')].map((c) => {
            const [day, hour] = c.dataset.cell.split('-').map(Number);
            return { day, start: pad(hour), end: pad(hour + 1) };
          });
          showResult(await svc.setAvailability(availability), 'Müsaitliğin kaydedildi.');
        }
      });
    },
  };
}

export { confirmDialog };

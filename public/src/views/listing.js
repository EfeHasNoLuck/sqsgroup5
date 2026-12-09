// İlan detayı: teklif verme (UC4), favori (UC8), raporlama (UC6) ve satıcı bilgisi.

import { html, icons, formatPrice, timeAgo, timeLeft, formatDay, formatTime } from '../core/dom.js';
import { CATEGORIES, CONDITIONS, labelOf } from '../domain/config.js';
import { minOfferAmount, OFFER_STATUS } from '../domain/offers.js';
import * as svc from '../services.js';
import { listingImage, stars, avatar, listingPill, emptyState, alertBox, showResult, confirmDialog } from './ui.js';
import {
  availabilitySummary, offerAction, openMeetupModal, cancelMeetupFlow, markSoldFlow, openReportModal, pointName, openRateModal,
} from './flows.js';

function buyerPanel(listing, user) {
  if (!user) {
    return html`
      <div class="panel">
        <p class="title-sm">Teklif vermek için giriş yap</p>
        <p class="muted small mt-8">Kampüs Pazarı yalnızca İSTÜN e-postasıyla doğrulanmış öğrencilere açık.</p>
        <a class="btn btn--primary mt-16" href="#/giris?next=/ilan/${listing.id}">Giriş yap</a>
      </div>`;
  }

  const offer = svc.latestOfferFor(listing.id, user.id);
  const fav = svc.isFavorite(listing.id, user.id);
  const favBtn = html`<button class="btn btn--secondary" data-fav="${listing.id}" aria-pressed="${fav}">${icons.heart(18)} ${fav ? 'Favorilerde' : 'Favorilere ekle'}</button>`;

  if (offer?.status === OFFER_STATUS.PENDING) {
    return html`
      <div class="panel offer-box">
        <div class="row row--between"><span class="title-sm">Teklifin: ${formatPrice(offer.amount)}</span><span class="pill pill--pending">Satıcıda</span></div>
        <p class="muted small m0">Satıcının yanıtı bekleniyor · ${timeLeft(offer.expiresAt)}</p>
        <div class="actions-row"><button class="btn btn--secondary btn--sm" data-offer="withdraw">Teklifi geri çek</button>${favBtn}</div>
      </div>`;
  }
  if (offer?.status === OFFER_STATUS.COUNTERED) {
    return html`
      <div class="panel offer-box">
        <div class="row row--between"><span class="title-sm">Satıcının karşı teklifi: ${formatPrice(offer.amount)}</span><span class="pill pill--countered">Karşı teklif</span></div>
        <p class="muted small m0">Yanıt vermek için ${timeLeft(offer.expiresAt)}.</p>
        <div class="actions-row">
          <button class="btn btn--primary btn--sm" data-offer="accept">Kabul et</button>
          <button class="btn btn--secondary btn--sm" data-offer="counter">Karşı teklif ver</button>
          <button class="btn btn--danger btn--sm" data-offer="reject">Reddet</button>
        </div>
      </div>`;
  }
  if (offer?.status === OFFER_STATUS.ACCEPTED) {
    const meetup = svc.meetupForOffer(offer.id);
    if (listing.status === 'sold') {
      return html`
        <div class="panel offer-box">
          <span class="title-sm">Bu ürünü sen aldın.</span>
          ${svc.hasRated(offer.id, user.id) ? html`<p class="muted small m0">Satıcıyı puanladın, teşekkürler.</p>`
            : html`<div class="actions-row"><button class="btn btn--primary btn--sm" data-rate>Satıcıyı puanla</button></div>`}
        </div>`;
    }
    return html`
      <div class="panel offer-box">
        <div class="row row--between"><span class="title-sm">Teklifin kabul edildi: ${formatPrice(offer.amount)}</span><span class="pill pill--accepted">Kabul edildi</span></div>
        ${meetup ? html`
          <p class="m0">${icons.pin(16)} <b>${pointName(meetup.pointId)}</b> · ${formatDay(meetup.start)}, ${formatTime(meetup.start)}</p>
          <p class="muted small m0">Ödemeyi buluşmada, ürünü gördükten sonra yap.</p>
          <div class="actions-row"><button class="btn btn--secondary btn--sm" data-cancel-meetup="${meetup.id}">Buluşmayı iptal et</button></div>`
        : html`
          <p class="muted small m0">Şimdi satıcının müsait olduğu bir saatte kampüste buluşma planla.</p>
          <div class="actions-row"><button class="btn btn--primary" data-meetup>${icons.calendar(18)} Buluşma planla</button></div>`}
      </div>`;
  }

  const min = minOfferAmount(listing.price);
  const previous = offer && [OFFER_STATUS.REJECTED, OFFER_STATUS.EXPIRED, OFFER_STATUS.WITHDRAWN].includes(offer.status);
  return html`
    <form class="panel offer-box" data-offer-form novalidate>
      ${previous ? alertBox('info', `Önceki teklifin (${formatPrice(offer.amount)}) kapandı. Yeni bir teklif verebilirsin.`, icons.tag(18)) : ''}
      <div class="field">
        <label for="offer-amount">Teklifin</label>
        <div class="row">
          <div class="input-prefix"><span>₺</span><input class="input" id="offer-amount" name="amount" type="number" inputmode="numeric" min="${min}" max="${listing.price}" step="1" value="${listing.price}" required></div>
          <button class="btn btn--primary" type="submit">Teklif ver</button>
        </div>
        <span class="field__hint">En az ${formatPrice(min)} · Teklifler 48 saat geçerlidir.</span>
        <span class="field__error" data-error></span>
      </div>
      <div class="actions-row">${favBtn}</div>
    </form>`;
}

function ownerPanel(listing) {
  const { incoming } = svc.myOffers(listing.sellerId);
  const offers = incoming.filter((o) => o.listingId === listing.id);
  const open = offers.filter((o) => o.status === 'pending' || o.status === 'countered').length;
  const accepted = offers.some((o) => o.status === 'accepted');
  if (listing.status !== 'active') {
    return html`<div class="panel"><p class="title-sm m0">Bu ilan ${listing.status === 'sold' ? 'satıldı' : 'yayında değil'}.</p></div>`;
  }
  return html`
    <div class="panel offer-box">
      <span class="title-sm">Bu senin ilanın</span>
      <p class="muted small m0">${open} açık teklif · ${svc.favoriteCount(listing.id)} kişi favoriledi</p>
      <div class="actions-row">
        <a class="btn btn--dark btn--sm" href="#/hesabim?sekme=teklifler">Teklifleri gör</a>
        <a class="btn btn--secondary btn--sm" href="#/ilan/${listing.id}/duzenle">${icons.edit(16)} Düzenle</a>
        ${accepted ? html`<button class="btn btn--secondary btn--sm" data-sold>${icons.check(16)} Satıldı</button>` : ''}
        <button class="btn btn--danger btn--sm" data-delete>${icons.trash(16)} Sil</button>
      </div>
    </div>`;
}

export function listingView({ params, user }) {
  const listing = svc.getListing(params.id);
  const visible = listing && (listing.status === 'active' || listing.status === 'sold' || listing.sellerId === user?.id || user?.role === 'moderator');
  if (!visible) {
    return {
      title: 'İlan bulunamadı',
      html: html`<div class="container">${emptyState(icons.search(48), 'İlan bulunamadı', 'Bu ilan kaldırılmış ya da hiç var olmamış olabilir.', html`<a class="btn btn--primary" href="#/kesfet">Keşfet'e dön</a>`)}</div>`,
    };
  }

  const seller = svc.getUser(listing.sellerId);
  const isOwner = user?.id === listing.sellerId;
  const avail = availabilitySummary(seller.availability);

  return {
    title: `${listing.title} – Kampüs Pazarı`,
    html: html`
      <div class="container container--wide">
        <nav class="breadcrumb" aria-label="Konum">
          <a href="#/kesfet">Keşfet</a>${icons.chevron(14)}
          <a href="#/kesfet?kategori=${listing.category}">${labelOf(CATEGORIES, listing.category)}</a>
        </nav>
        <div class="detail">
          <div class="detail__media">${listingImage(listing)}</div>
          <div class="detail__info">
            <div>
              <p class="eyebrow">${labelOf(CATEGORIES, listing.category)}</p>
              <h1 class="title-lg">${listing.title}</h1>
              <div class="row mt-16">
                <span class="detail__price">${formatPrice(listing.price)}</span>
                ${listing.status !== 'active' ? listingPill(listing.status) : ''}
              </div>
            </div>

            ${listing.status === 'sold' && !isOwner && svc.latestOfferFor(listing.id, user?.id)?.status !== 'accepted'
              ? alertBox('info', 'Bu ürün satıldı.', icons.check(18))
              : listing.status !== 'active' && !isOwner && listing.status !== 'sold'
                ? alertBox('warn', 'Bu ilan yayından kaldırıldı.')
                : isOwner ? ownerPanel(listing) : buyerPanel(listing, user)}

            <dl class="facts">
              <div><dt>Durum</dt><dd>${labelOf(CONDITIONS, listing.condition)}</dd></div>
              <div><dt>Kategori</dt><dd>${labelOf(CATEGORIES, listing.category)}</dd></div>
              <div><dt>Yayınlandı</dt><dd>${timeAgo(listing.createdAt)}</dd></div>
            </dl>

            <p class="detail__desc">${listing.description}</p>

            <div class="panel panel--white">
              <div class="seller">
                ${avatar(seller, 'avatar--lg avatar--red')}
                <div class="spacer">
                  <div class="seller__name">${seller.name}</div>
                  <div class="small muted">${seller.department || 'İSTÜN öğrencisi'}</div>
                  ${stars(seller.id)}
                </div>
                <span class="pill pill--verified">${icons.check(13)} İSTÜN doğrulandı</span>
              </div>
              <div class="mt-16">
                <span class="label small"><b>Genelde müsait olduğu saatler</b></span>
                ${avail.length ? html`<div class="avail">${avail.map((a) => html`<span>${a}</span>`)}</div>`
                  : html`<p class="small muted m0">Satıcı henüz müsait saat eklemedi.</p>`}
              </div>
            </div>

            <div class="alert alert--info">${icons.shield(18)}<span>Ödemeyi yalnızca kampüsteki buluşmada, ürünü gördükten sonra yap. Kapora ya da havale isteyenleri bildir.</span></div>

            ${!isOwner && user ? html`
              <div class="row">
                <button class="link-btn link-btn--muted small" data-report-listing>${icons.flag(15)} İlanı bildir</button>
                <button class="link-btn link-btn--muted small" data-report-user>${icons.user(15)} Satıcıyı bildir</button>
              </div>` : ''}
          </div>
        </div>
      </div>`,
    mount(root) {
      const offer = user ? svc.latestOfferFor(listing.id, user.id) : null;

      root.querySelector('[data-offer-form]')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const amount = Number(e.currentTarget.amount.value);
        const result = await svc.makeOffer(listing.id, amount);
        if (!result.ok) root.querySelector('[data-error]').textContent = result.error;
        else showResult(result, 'Teklifin satıcıya iletildi.');
      });
      root.querySelectorAll('[data-offer]').forEach((b) => b.addEventListener('click', () => offerAction(offer, b.dataset.offer)));
      root.querySelector('[data-meetup]')?.addEventListener('click', () => openMeetupModal(offer));
      root.querySelector('[data-rate]')?.addEventListener('click', () => openRateModal(offer));
      root.querySelector('[data-cancel-meetup]')?.addEventListener('click', () => cancelMeetupFlow(svc.meetupForOffer(offer.id)));
      root.querySelector('[data-sold]')?.addEventListener('click', () => markSoldFlow(listing));
      root.querySelector('[data-delete]')?.addEventListener('click', async () => {
        const yes = await confirmDialog({ title: 'İlanı sil', text: 'İlan yayından kalkacak ve açık teklifler kapanacak. Bu işlem geri alınamaz.', confirmLabel: 'Sil', danger: true });
        if (yes && showResult(await svc.deleteListing(listing.id), 'İlan silindi.')) location.hash = '#/hesabim';
      });
      root.querySelector('[data-report-listing]')?.addEventListener('click', () =>
        openReportModal({ type: 'listing', id: listing.id, ownerId: listing.sellerId }, `"${listing.title}"`));
      root.querySelector('[data-report-user]')?.addEventListener('click', () =>
        openReportModal({ type: 'user', id: seller.id, ownerId: seller.id }, seller.name));
    },
  };
}

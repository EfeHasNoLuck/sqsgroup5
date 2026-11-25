// Ortak arayüz bileşenleri: kartlar, durum etiketleri, modal, toast, onay penceresi.

import { html, raw, icons, formatPrice, timeAgo, initials } from '../core/dom.js';
import { CATEGORIES, CONDITIONS, labelOf } from '../domain/config.js';
import { OFFER_STATUS_LABEL } from '../domain/offers.js';
import * as svc from '../services.js';

const LISTING_STATUS_LABEL = { active: 'Aktif', sold: 'Satıldı', deleted: 'Silindi', removed: 'Kaldırıldı' };

export function listingImage(listing, cls = '') {
  const src = listing.images?.[0];
  if (src) return html`<img class="${cls}" src="${src}" alt="${listing.title}" loading="lazy" decoding="async">`;
  return html`<span class="card__placeholder">${icons.image(40)}</span>`;
}

export function listingCard(listing, user) {
  const fav = user ? svc.isFavorite(listing.id, user.id) : false;
  const own = user && listing.sellerId === user.id;
  return html`
    <article class="card">
      <div class="card__media">
        ${listingImage(listing)}
        ${listing.status !== 'active' ? html`<span class="card__status">${LISTING_STATUS_LABEL[listing.status]}</span>` : ''}
      </div>
      ${own || listing.status !== 'active' ? '' : html`
        <button class="fav-btn ${fav ? 'is-on' : ''}" data-fav="${listing.id}" aria-pressed="${fav}" aria-label="${fav ? 'Favorilerden çıkar' : 'Favorilere ekle'}">${icons.heart(19)}</button>`}
      <div class="card__body">
        <span class="card__cat">${labelOf(CATEGORIES, listing.category)}</span>
        <h3 class="card__title">${listing.title}</h3>
        <div class="card__meta">${labelOf(CONDITIONS, listing.condition)} · ${timeAgo(listing.createdAt)}</div>
        <div class="card__price">${formatPrice(listing.price)}</div>
      </div>
      <a class="card__link" href="#/ilan/${listing.id}" aria-label="${listing.title}"></a>
    </article>`;
}

export function listingGrid(listings, user, cls = 'grid') {
  return html`<div class="${cls}">${listings.map((l) => listingCard(l, user))}</div>`;
}

export function offerPill(status) {
  return html`<span class="pill pill--${status}">${OFFER_STATUS_LABEL[status]}</span>`;
}

export function listingPill(status) {
  return html`<span class="pill pill--${status}">${LISTING_STATUS_LABEL[status]}</span>`;
}

export function stars(userId) {
  const { average, count } = svc.ratingOf(userId);
  if (!count) return html`<span class="stars muted">Henüz puan yok</span>`;
  return html`<span class="stars">${icons.star(15)}<b>${average.toLocaleString('tr-TR')}</b><span class="muted">(${count} değerlendirme)</span></span>`;
}

export function avatar(user, cls = '') {
  return html`<span class="avatar ${cls}" aria-hidden="true">${initials(user?.name ?? '?')}</span>`;
}

export function thumb(listing) {
  return html`<div class="thumb">${listing ? listingImage(listing) : icons.image(24)}</div>`;
}

export function emptyState(icon, title, text, action = '') {
  return html`<div class="empty">${icon}<h3>${title}</h3><p>${text}</p>${action}</div>`;
}

export function fieldError(errors, key) {
  return errors?.[key] ? html`<span class="field__error" role="alert">${errors[key]}</span>` : '';
}

export function alertBox(type, text, icon = icons.shield(18)) {
  return html`<div class="alert alert--${type}" role="${type === 'error' ? 'alert' : 'status'}">${icon}<span>${text}</span></div>`;
}

/* ---------- toast ---------- */

let toastRoot;
export function toast(message, type = 'success') {
  if (!toastRoot) {
    toastRoot = document.createElement('div');
    toastRoot.className = 'toasts';
    toastRoot.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastRoot);
  }
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.innerHTML = String(html`${type === 'error' ? icons.close(18) : icons.check(18)}<span>${message}</span>`);
  toastRoot.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 300);
  }, type === 'error' ? 4200 : 2800);
}

export function showResult(result, successMessage) {
  if (result.ok) {
    if (successMessage) toast(successMessage);
  } else if (result.error) {
    toast(result.error, 'error');
  }
  return result.ok;
}

/* ---------- modal ---------- */

let activeModal = null;

export function closeModal() {
  if (!activeModal) return;
  activeModal.el.remove();
  document.removeEventListener('keydown', activeModal.onKey);
  activeModal.returnFocus?.focus?.();
  activeModal = null;
}

// body/footer: html`` değerleri. onMount(modalEl, close) olay bağlamak için.
export function openModal({ title, body, footer = '', wide = false, onMount }) {
  closeModal();
  const el = document.createElement('div');
  el.className = 'modal-backdrop';
  el.innerHTML = String(html`
    <div class="modal ${wide ? 'modal--wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal__head">
        <h2 class="title-sm" id="modal-title">${title}</h2>
        <button class="icon-btn" data-close aria-label="Kapat">${icons.close(18)}</button>
      </div>
      <div class="modal__body">${body}</div>
      ${footer ? html`<div class="modal__foot">${footer}</div>` : ''}
    </div>`);
  const onKey = (e) => { if (e.key === 'Escape') closeModal(); };
  activeModal = { el, onKey, returnFocus: document.activeElement };
  document.body.appendChild(el);
  document.addEventListener('keydown', onKey);
  el.addEventListener('mousedown', (e) => { if (e.target === el) closeModal(); });
  el.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  const modal = el.querySelector('.modal');
  onMount?.(modal, closeModal);
  (modal.querySelector('input, textarea, select') ?? modal.querySelector('.modal__foot .btn--primary, .modal__foot .btn--dark'))?.focus();
  return modal;
}

export function confirmDialog({ title, text, confirmLabel = 'Onayla', danger = false }) {
  return new Promise((resolve) => {
    let answered = false;
    openModal({
      title,
      body: html`<p class="muted m0">${text}</p>`,
      footer: html`
        <button class="btn btn--secondary" data-close>Vazgeç</button>
        <button class="btn ${danger ? 'btn--primary' : 'btn--dark'}" data-confirm>${confirmLabel}</button>`,
      onMount(modal, close) {
        modal.querySelector('[data-confirm]').addEventListener('click', () => {
          answered = true;
          close();
          resolve(true);
        });
        const observer = new MutationObserver(() => {
          if (!modal.isConnected) {
            observer.disconnect();
            if (!answered) resolve(false);
          }
        });
        observer.observe(document.body, { childList: true });
      },
    });
  });
}

export { raw };

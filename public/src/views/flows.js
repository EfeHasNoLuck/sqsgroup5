// Birden çok sayfada kullanılan akışlar: teklif yanıtlama, buluşma planlama,
// puanlama ve raporlama pencereleri.

import { html, icons, formatPrice, formatShortDay, formatTime, formatDay } from '../core/dom.js';
import { MEETING_POINTS, WEEKDAYS_SHORT } from '../domain/config.js';
import { minOfferAmount } from '../domain/offers.js';
import { REPORT_REASONS } from '../domain/trust.js';
import { mergeAvailability } from '../domain/meetups.js';
import * as svc from '../services.js';
import { openModal, confirmDialog, showResult, alertBox } from './ui.js';

const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export function availabilitySummary(availability) {
  return mergeAvailability(availability).map((w) => `${WEEKDAYS_SHORT[w.day]} ${hhmm(w.start)}–${hhmm(w.end)}`);
}

export function pointName(id) {
  return MEETING_POINTS.find((p) => p.id === id)?.name ?? id;
}

/* ---------- teklif ---------- */

export async function offerAction(offer, action) {
  const listing = svc.getListing(offer.listingId);
  if (action === 'counter') return openCounterModal(offer, listing);
  const texts = {
    accept: { title: 'Teklifi kabul et', text: `${formatPrice(offer.amount)} tutarındaki teklifi kabul ediyorsun. Bu ilana gelen diğer açık teklifler kapanacak ve kampüste buluşma planlayabileceksiniz.`, label: 'Kabul et' },
    reject: { title: 'Teklifi reddet', text: 'Teklif reddedilecek ve karşı tarafa bildirim gidecek.', label: 'Reddet', danger: true },
    withdraw: { title: 'Teklifi geri çek', text: 'Teklifin geri çekilecek. İstersen daha sonra yeni bir teklif verebilirsin.', label: 'Geri çek', danger: true },
  };
  const t = texts[action];
  const yes = await confirmDialog({ title: t.title, text: t.text, confirmLabel: t.label, danger: t.danger });
  if (!yes) return;
  const result = await svc.respondToOffer(offer.id, action);
  const messages = { accept: 'Teklif kabul edildi. Şimdi buluşma planlayın.', reject: 'Teklif reddedildi.', withdraw: 'Teklif geri çekildi.' };
  if (showResult(result, messages[action]) && action === 'accept') {
    const updated = svc.getOffer(offer.id);
    openMeetupModal(updated);
  }
}

function openCounterModal(offer, listing) {
  const min = minOfferAmount(listing.price);
  openModal({
    title: 'Karşı teklif ver',
    body: html`
      <p class="muted m0">"${listing.title}" · ilan fiyatı ${formatPrice(listing.price)} · şu anki teklif ${formatPrice(offer.amount)}</p>
      <div class="field">
        <label for="counter-amount">Karşı teklifin</label>
        <div class="input-prefix"><span>₺</span><input class="input" id="counter-amount" type="number" inputmode="numeric" min="${min}" max="${listing.price}" step="1" required></div>
        <span class="field__hint">${formatPrice(min)} ile ${formatPrice(listing.price)} arasında olmalı.</span>
        <span class="field__error" data-error></span>
      </div>`,
    footer: html`<button class="btn btn--secondary" data-close>Vazgeç</button><button class="btn btn--primary" data-submit>Gönder</button>`,
    onMount(modal, close) {
      const input = modal.querySelector('#counter-amount');
      const submit = async () => {
        const result = await svc.respondToOffer(offer.id, 'counter', Number(input.value));
        if (result.ok) { close(); showResult(result, 'Karşı teklif gönderildi.'); }
        else modal.querySelector('[data-error]').textContent = result.error;
      };
      modal.querySelector('[data-submit]').addEventListener('click', submit);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    },
  });
}

/* ---------- kampüste buluşma ---------- */

export function openMeetupModal(offer) {
  const listing = svc.getListing(offer.listingId);
  const seller = svc.getUser(offer.sellerId);
  const slots = svc.slotsForOffer(offer.id);
  const days = [...new Map(slots.map((s) => {
    const d = new Date(s.start); d.setHours(0, 0, 0, 0);
    return [d.getTime(), d.getTime()];
  })).keys()];

  const state = { pointId: null, day: days[0] ?? null, slot: null };

  const body = () => html`
    <p class="muted m0">"${listing.title}" · ${formatPrice(offer.amount)} · ${seller.name}</p>
    ${slots.length === 0
      ? alertBox('warn', 'Satıcının önümüzdeki 7 gün içinde müsait saati yok. Satıcı Hesabım › Müsaitlik bölümünden saat ekleyince tekrar dene.', icons.clock(18))
      : html`
        <div class="field">
          <span class="label">1. Kampüste buluşma noktası</span>
          <div class="option-cards">
            ${MEETING_POINTS.map((p) => html`
              <button type="button" class="option-card ${state.pointId === p.id ? 'is-active' : ''}" data-point="${p.id}">
                <strong>${p.name}</strong><span>${p.hint}</span>
              </button>`)}
          </div>
        </div>
        <div class="field">
          <span class="label">2. Gün</span>
          <div class="chips">
            ${days.map((d) => html`<button type="button" class="chip chip--red ${state.day === d ? 'is-active' : ''}" data-day="${d}">${formatShortDay(d)}</button>`)}
          </div>
        </div>
        <div class="field">
          <span class="label">3. Saat <span class="muted">(satıcının müsait olduğu 30 dakikalık aralıklar)</span></span>
          <div class="chips">
            ${slots.filter((s) => { const d = new Date(s.start); d.setHours(0, 0, 0, 0); return d.getTime() === state.day; })
              .map((s) => html`<button type="button" class="chip chip--red ${state.slot === s.start ? 'is-active' : ''}" data-slot="${s.start}">${formatTime(s.start)}</button>`)}
          </div>
        </div>
        <span class="field__error" data-error></span>`}`;

  openModal({
    title: 'Kampüste buluşma planla',
    wide: true,
    body: body(),
    footer: html`<button class="btn btn--secondary" data-close>Sonra</button>
      <button class="btn btn--primary" data-submit ${slots.length ? '' : 'disabled'}>${icons.calendar(18)} Buluşmayı planla</button>`,
    onMount(modal, close) {
      const bodyEl = modal.querySelector('.modal__body');
      const rerender = () => { bodyEl.innerHTML = String(body()); };
      bodyEl.addEventListener('click', (e) => {
        const point = e.target.closest('[data-point]');
        const day = e.target.closest('[data-day]');
        const slot = e.target.closest('[data-slot]');
        if (point) state.pointId = point.dataset.point;
        if (day) { state.day = Number(day.dataset.day); state.slot = null; }
        if (slot) state.slot = Number(slot.dataset.slot);
        if (point || day || slot) rerender();
      });
      modal.querySelector('[data-submit]').addEventListener('click', async () => {
        const error = !state.pointId ? 'Bir buluşma noktası seç.' : !state.slot ? 'Bir saat seç.' : null;
        if (error) { modal.querySelector('[data-error]').textContent = error; return; }
        const result = await svc.scheduleMeetup(offer.id, state.pointId, state.slot);
        if (result.ok) {
          close();
          showResult(result, `Buluşma planlandı: ${pointName(state.pointId)}, ${formatDay(state.slot)} ${formatTime(state.slot)}`);
        } else modal.querySelector('[data-error]').textContent = result.error;
      });
    },
  });
}

export async function cancelMeetupFlow(meetup) {
  const yes = await confirmDialog({ title: 'Buluşmayı iptal et', text: 'Karşı tarafa bildirim gidecek. Teklif kabul edilmiş olarak kalır, yeni bir saat seçebilirsiniz.', confirmLabel: 'İptal et', danger: true });
  if (yes) showResult(await svc.cancelMeetup(meetup.id), 'Buluşma iptal edildi.');
}

/* ---------- satıldı ve puan ---------- */

export async function markSoldFlow(listing) {
  const yes = await confirmDialog({
    title: 'Satıldı olarak işaretle',
    text: `"${listing.title}" aramadan kaldırılacak, açık teklifler kapanacak ve iki taraf da birbirini puanlayabilecek.`,
    confirmLabel: 'Satıldı',
  });
  if (!yes) return;
  const result = await svc.markSold(listing.id);
  if (showResult(result, 'Tebrikler, ürün satıldı!')) openRateModal(result.offer);
}

export function openRateModal(offer) {
  const me = svc.currentUser();
  const otherId = me.id === offer.buyerId ? offer.sellerId : offer.buyerId;
  const other = svc.getUser(otherId);
  const listing = svc.getListing(offer.listingId);
  let score = 0;
  const starsHtml = () => html`${[1, 2, 3, 4, 5].map((n) => html`<button type="button" class="${n <= score ? 'is-on' : ''}" data-score="${n}" aria-label="${n} yıldız">${icons.star(34)}</button>`)}`;
  openModal({
    title: `${other.name} kullanıcısını puanla`,
    body: html`
      <p class="muted m0">"${listing.title}" alışverişi nasıl geçti?</p>
      <div class="star-input" data-stars>${starsHtml()}</div>
      <span class="field__error" data-error></span>`,
    footer: html`<button class="btn btn--secondary" data-close>Sonra</button><button class="btn btn--primary" data-submit>Puanı gönder</button>`,
    onMount(modal, close) {
      const box = modal.querySelector('[data-stars]');
      box.addEventListener('click', (e) => {
        const b = e.target.closest('[data-score]');
        if (!b) return;
        score = Number(b.dataset.score);
        box.innerHTML = String(starsHtml());
      });
      modal.querySelector('[data-submit]').addEventListener('click', async () => {
        const result = await svc.rate(offer.id, score);
        if (result.ok) { close(); showResult(result, 'Teşekkürler, puanın kaydedildi.'); }
        else modal.querySelector('[data-error]').textContent = result.error;
      });
    },
  });
}

/* ---------- raporlama ---------- */

export function openReportModal(target, label) {
  let reason = null;
  const reasons = () => html`${REPORT_REASONS.map((r) => html`
    <button type="button" class="option-card ${reason === r.id ? 'is-active' : ''}" data-reason="${r.id}"><strong>${r.label}</strong></button>`)}`;
  openModal({
    title: target.type === 'listing' ? 'İlanı bildir' : 'Profili bildir',
    body: html`
      <p class="muted m0">${label} · Raporlar moderatörlere gider, kimliğin karşı tarafla paylaşılmaz.</p>
      <div class="field"><span class="label">Neden</span><div class="option-cards" data-reasons>${reasons()}</div></div>
      <div class="field">
        <label for="report-note">Not <span class="muted">(isteğe bağlı)</span></label>
        <textarea class="textarea" id="report-note" maxlength="500" placeholder="Moderatörlerin bilmesi gereken bir şey var mı?"></textarea>
      </div>
      <span class="field__error" data-error></span>`,
    footer: html`<button class="btn btn--secondary" data-close>Vazgeç</button><button class="btn btn--primary" data-submit>${icons.flag(17)} Gönder</button>`,
    onMount(modal, close) {
      const box = modal.querySelector('[data-reasons]');
      box.addEventListener('click', (e) => {
        const b = e.target.closest('[data-reason]');
        if (!b) return;
        reason = b.dataset.reason;
        box.innerHTML = String(reasons());
      });
      modal.querySelector('[data-submit]').addEventListener('click', async () => {
        const result = await svc.report(target, reason, modal.querySelector('#report-note').value);
        if (result.ok) { close(); showResult(result, 'Raporun moderatörlere iletildi.'); }
        else modal.querySelector('[data-error]').textContent = result.error;
      });
    },
  });
}

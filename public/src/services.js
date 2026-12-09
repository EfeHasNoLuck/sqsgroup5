// Uygulama servisleri: domain kurallarını depolama katmanıyla birleştirir.
// Arayüz yalnızca bu modülü çağırır. Her işlem { ok: true, ... } ya da
// { ok: false, error } döndürür; hata yönetimi her yerde aynıdır.

import * as store from './core/store.js';
import * as api from './core/api.js';
import { LIMITS } from './domain/config.js';
import {
  normalizeEmail, validateRegistration, createVerificationCode, checkVerificationCode,
  isLocked, recordFailedLogin, recordSuccessfulLogin, hashPassword, randomSalt,
  LOGIN_FAILED, ACCOUNT_BANNED, NO_PENDING, EMAIL_TAKEN, VERIFY_MESSAGES, lockedMessage,
} from './domain/auth.js';
import { validateListing, canModifyListing, filterListings, LISTING_STATUS } from './domain/listings.js';
import {
  validateNewOffer, createOffer, transitionOffer, expireIfNeeded, isOpen, OFFER_STATUS,
} from './domain/offers.js';
import {
  generateSlots, validateMeetupRequest, createMeetup, canCancelMeetup, overlaps, MEETUP_STATUS,
} from './domain/meetups.js';
import {
  canMarkSold, validateRating, averageRating, validateReport, resolveReport,
  addFavorite, removeFavorite, priceDropRecipients, pruneFavorites,
} from './domain/trust.js';
import { formatPrice } from './core/dom.js';

const now = () => Date.now();
const ok = (data = {}) => ({ ok: true, ...data });
const fail = (error) => ({ ok: false, error });
const S = () => store.getState();

function notify(s, userId, text, link = '#/hesabim') {
  s.notifications.unshift({ id: store.nextId('n'), userId, text, link, read: false, at: now() });
}

function replaceById(list, item) {
  const i = list.findIndex((x) => x.id === item.id);
  if (i >= 0) list[i] = item;
}

/* ---------- okuma ---------- */

export const getUser = (id) => S().users.find((u) => u.id === id) ?? null;
export const getListing = (id) => S().listings.find((l) => l.id === id) ?? null;
export const getOffer = (id) => S().offers.find((o) => o.id === id) ?? null;

export function currentUser() {
  const user = getUser(S().session.userId);
  return user && user.status === 'active' ? user : null;
}

export function demoAccounts() {
  return ['u1', 'u2', 'mod'].map(getUser);
}

export function ratingOf(userId) {
  return averageRating(S().ratings.filter((r) => r.rateeId === userId));
}

export function searchListings(filters) {
  return filterListings(S().listings, filters);
}

// Vitrin: yalnızca fotoğraflı ilanlar.
export function latestListings(limit = 8) {
  return filterListings(S().listings, { sort: 'yeni' }).results.filter((l) => l.images.length).slice(0, limit);
}

export function listingsBySeller(userId) {
  return S().listings.filter((l) => l.sellerId === userId && l.status !== LISTING_STATUS.DELETED)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function myOffers(userId) {
  const all = S().offers.slice().sort((a, b) => b.updatedAt - a.updatedAt);
  return {
    incoming: all.filter((o) => o.sellerId === userId),
    outgoing: all.filter((o) => o.buyerId === userId),
  };
}

export function myMeetups(userId) {
  return S().meetups.filter((m) => m.buyerId === userId || m.sellerId === userId).sort((a, b) => a.start - b.start);
}

export function meetupForOffer(offerId) {
  return S().meetups.find((m) => m.offerId === offerId && m.status !== MEETUP_STATUS.CANCELLED) ?? null;
}

export function openOfferFor(listingId, buyerId) {
  return S().offers.find((o) => o.listingId === listingId && o.buyerId === buyerId && isOpen(o)) ?? null;
}

export function latestOfferFor(listingId, buyerId) {
  return S().offers.filter((o) => o.listingId === listingId && o.buyerId === buyerId)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0] ?? null;
}

export function notificationsFor(userId) {
  return S().notifications.filter((n) => n.userId === userId);
}

export function unreadCount(userId) {
  return S().notifications.filter((n) => n.userId === userId && !n.read).length;
}

export function favoritesOf(userId) {
  const ids = new Set(S().favorites.filter((f) => f.userId === userId).map((f) => f.listingId));
  return S().listings.filter((l) => ids.has(l.id) && l.status === LISTING_STATUS.ACTIVE);
}

export function isFavorite(listingId, userId) {
  return S().favorites.some((f) => f.userId === userId && f.listingId === listingId);
}

export function favoriteCount(listingId) {
  return S().favorites.filter((f) => f.listingId === listingId).length;
}

export function hasRated(offerId, userId) {
  return S().ratings.some((r) => r.offerId === offerId && r.raterId === userId);
}

export function openReports() {
  return S().reports.filter((r) => r.status === 'open').sort((a, b) => b.createdAt - a.createdAt);
}

export function closedReports() {
  return S().reports.filter((r) => r.status !== 'open').sort((a, b) => b.decidedAt - a.decidedAt);
}

/* ---------- UC1: kayıt ve giriş ---------- */

export async function startRegistration({ name, email, password }) {
  if (store.isServer()) return store.remote(api.call('auth', 'register', { name, email, password }));
  const check = validateRegistration({ name, email, password });
  if (!check.valid) return { ok: false, errors: check.errors };
  const e = normalizeEmail(email);
  if (S().users.some((u) => u.email === e)) return { ok: false, errors: { email: EMAIL_TAKEN } };

  const salt = randomSalt();
  const passwordHash = await hashPassword(password, salt);
  const verification = createVerificationCode(now());
  store.update((s) => {
    s.pending[e] = { name: String(name).trim(), email: e, salt, passwordHash, verification };
  });
  // Demo: e-posta sunucusu yok, kodu ekranda gösteriyoruz.
  return ok({ email: e, demoCode: verification.code });
}

export async function resendCode(email) {
  if (store.isServer()) return store.remote(api.call('auth', 'resend-code', { email }));
  const e = normalizeEmail(email);
  const pending = S().pending[e];
  if (!pending) return fail(NO_PENDING);
  const verification = createVerificationCode(now());
  store.update((s) => { s.pending[e].verification = verification; });
  return ok({ demoCode: verification.code });
}

export async function confirmRegistration(email, code) {
  if (store.isServer()) return store.remote(api.call('auth', 'verify', { email, code }));
  const e = normalizeEmail(email);
  const pending = S().pending[e];
  if (!pending) return fail(NO_PENDING);
  const result = checkVerificationCode(pending.verification, code, now());
  if (!result.ok) {
    store.update((s) => { if (s.pending[e]) s.pending[e].verification = result.record; });
    return fail(VERIFY_MESSAGES[result.reason]);
  }
  const user = {
    id: store.nextId('u'), name: pending.name, email: e, department: '', salt: pending.salt,
    passwordHash: pending.passwordHash, availability: [], role: 'user', status: 'active',
    failedLogins: 0, lockedUntil: null,
  };
  store.update((s) => {
    s.users.push(user);
    delete s.pending[e];
    s.session.userId = user.id;
    notify(s, user.id, 'Hoş geldin! Teklif alabilmek için Hesabım › Müsaitlik bölümünden müsait saatlerini ekle.', '#/hesabim?sekme=musaitlik');
  });
  return ok({ user });
}

// Sunucudaki login ile aynı sıra ve aynı mesajlar (functions/api/auth.js).
export async function login(email, password) {
  if (store.isServer()) return store.remote(api.call('auth', 'login', { email, password }));
  const e = normalizeEmail(email);
  const user = S().users.find((u) => u.email === e);
  // B1: hesap yoksa da şifre yanlışsa da aynı mesaj; kalan deneme sayısı söylenmez.
  if (!user) return fail(LOGIN_FAILED);
  if (isLocked(user, now())) return fail(lockedMessage(user, now()));
  const hash = await hashPassword(String(password ?? ''), user.salt);
  if (hash !== user.passwordHash) {
    const updated = recordFailedLogin(user, now());
    store.update((s) => replaceById(s.users, updated));
    return fail(isLocked(updated, now()) ? lockedMessage(updated, now()) : LOGIN_FAILED);
  }
  if (user.status === 'banned') return fail(ACCOUNT_BANNED);
  store.update((s) => {
    replaceById(s.users, recordSuccessfulLogin(user));
    s.session.userId = user.id;
  });
  return ok({ user });
}

export async function demoLogin(userId) {
  if (store.isServer()) return store.remote(api.call('auth', 'demo-login', { userId }));
  const user = getUser(userId);
  if (!user || user.status !== 'active') return fail('Demo hesabı kullanılamıyor.');
  store.update((s) => { s.session.userId = userId; });
  return ok({ user });
}

export async function logout() {
  if (store.isServer()) return store.remote(api.call('auth', 'logout'));
  store.update((s) => { s.session.userId = null; });
  return ok();
}

export async function setAvailability(availability) {
  if (store.isServer()) return store.remote(api.call('meetups', 'availability', { availability }));
  const me = currentUser();
  if (!me) return fail('Önce giriş yap.');
  store.update((s) => { getUserIn(s, me.id).availability = availability; });
  return ok();
}

const getUserIn = (s, id) => s.users.find((u) => u.id === id);
const getListingIn = (s, id) => s.listings.find((l) => l.id === id);

/* ---------- UC2: ilan ---------- */

export async function createListing(input) {
  const me = currentUser();
  if (!me) return fail('İlan vermek için giriş yap.');
  const check = validateListing(input, { requirePhoto: true });
  if (!check.valid) return { ok: false, errors: check.errors };
  if (store.isServer()) return store.remote(api.call('listings', 'create', input));
  const listing = {
    id: store.nextId('l'), sellerId: me.id, ...check.value, images: [input.photo.dataUrl],
    status: LISTING_STATUS.ACTIVE, createdAt: now(), updatedAt: now(),
  };
  const saved = store.update((s) => { s.listings.push(listing); });
  if (!saved) {
    store.update((s) => { s.listings = s.listings.filter((l) => l.id !== listing.id); });
    return fail('Tarayıcı depolaması doldu. Daha küçük bir fotoğraf dene.');
  }
  return ok({ listing });
}

export async function updateListing(id, input) {
  const me = currentUser();
  const listing = getListing(id);
  if (!canModifyListing(listing, me)) return fail('Bu ilanı düzenleme yetkin yok.');
  const check = validateListing(input, { requirePhoto: false });
  if (!check.valid) return { ok: false, errors: check.errors };
  if (store.isServer()) return store.remote(api.call('listings', 'update', { id, ...input }));
  const oldPrice = listing.price;
  store.update((s) => {
    const l = getListingIn(s, id);
    Object.assign(l, check.value, { updatedAt: now() });
    if (input.photo) l.images = [input.photo.dataUrl];
    for (const userId of priceDropRecipients(s.favorites, l, oldPrice, l.price)) {
      notify(s, userId, `Favorindeki "${l.title}" ilanının fiyatı ${formatPrice(oldPrice)} → ${formatPrice(l.price)} düştü.`, `#/ilan/${l.id}`);
    }
  });
  return ok();
}

export async function deleteListing(id) {
  const me = currentUser();
  const listing = getListing(id);
  if (!canModifyListing(listing, me)) return fail('Bu ilanı silme yetkin yok.');
  if (store.isServer()) return store.remote(api.call('listings', 'remove', { id }));
  store.update((s) => {
    getListingIn(s, id).status = LISTING_STATUS.DELETED;
    closeOpenOffers(s, id, 'İlan satıcı tarafından kaldırıldı');
    s.favorites = pruneFavorites(s.favorites, s.listings);
  });
  return ok();
}

function closeOpenOffers(s, listingId, reason, exceptOfferId = null) {
  for (const o of s.offers) {
    if (o.listingId === listingId && o.id !== exceptOfferId && isOpen(o)) {
      o.status = OFFER_STATUS.REJECTED;
      o.updatedAt = now();
      o.history.push({ action: 'auto-reject', at: now() });
      const l = getListingIn(s, listingId);
      notify(s, o.buyerId, `${reason}: "${l.title}" için teklifin kapandı.`, '#/hesabim?sekme=teklifler');
    }
  }
}

/* ---------- UC4: teklifler ---------- */

export function sweepExpiredOffers() {
  if (store.isServer()) return; // sunucu modunda süre dolumu sunucuda (UC4)
  const t = now();
  const expiring = S().offers.filter((o) => isOpen(o) && t >= o.expiresAt);
  if (!expiring.length) return;
  store.update((s) => {
    s.offers = s.offers.map((o) => {
      const next = expireIfNeeded(o, t);
      if (next !== o) {
        const l = getListingIn(s, o.listingId);
        notify(s, o.buyerId, `"${l.title}" için teklifin 48 saat yanıtsız kaldığı için süresi doldu.`, '#/hesabim?sekme=teklifler');
      }
      return next;
    });
  });
}

export async function makeOffer(listingId, amount) {
  if (store.isServer()) return store.remote(api.call('offers', 'create', { listingId, amount }));
  const me = currentUser();
  if (!me) return fail('Teklif vermek için giriş yap.');
  const listing = getListing(listingId);
  const error = validateNewOffer({ listing, buyerId: me.id, amount, existingOffers: S().offers });
  if (error) return fail(error);
  const offer = createOffer({ id: store.nextId('o'), listing, buyerId: me.id, amount, now: now() });
  store.update((s) => {
    s.offers.push(offer);
    notify(s, listing.sellerId, `${me.name}, "${listing.title}" için ${formatPrice(amount)} teklif verdi.`, '#/hesabim?sekme=teklifler');
  });
  return ok({ offer });
}

const ACTION_TEXT = {
  accept: (who, l, o) => `${who}, "${l.title}" için ${formatPrice(o.amount)} teklifini kabul etti. Şimdi kampüste buluşma planlayın.`,
  reject: (who, l) => `${who}, "${l.title}" için teklifini reddetti.`,
  counter: (who, l, o) => `${who}, "${l.title}" için ${formatPrice(o.amount)} karşı teklif verdi.`,
  withdraw: (who, l) => `${who}, "${l.title}" için teklifini geri çekti.`,
};

export async function respondToOffer(offerId, action, amount) {
  if (store.isServer()) return store.remote(api.call('offers', action, { offerId, amount }));
  const me = currentUser();
  if (!me) return fail('Önce giriş yap.');
  const offer = getOffer(offerId);
  if (!offer) return fail('Teklif bulunamadı.');
  const listing = getListing(offer.listingId);
  if (action !== 'withdraw' && listing.status !== LISTING_STATUS.ACTIVE) return fail('İlan artık aktif değil.');
  const result = transitionOffer(offer, action, me.id, { amount, listingPrice: listing.price, now: now() });
  if (!result.ok) {
    if (result.offer) store.update((s) => replaceById(s.offers, result.offer));
    return fail(result.error);
  }
  store.update((s) => {
    replaceById(s.offers, result.offer);
    const other = me.id === offer.buyerId ? offer.sellerId : offer.buyerId;
    notify(s, other, ACTION_TEXT[action](me.name, listing, result.offer), '#/hesabim?sekme=teklifler');
    if (action === 'accept') closeOpenOffers(s, listing.id, 'Satıcı başka bir teklifi kabul etti', offer.id);
  });
  return ok({ offer: result.offer });
}

/* ---------- kampüste buluşma ---------- */

export function slotsForOffer(offerId) {
  const offer = getOffer(offerId);
  if (!offer) return [];
  const seller = getUser(offer.sellerId);
  const busy = S().meetups.filter((m) => m.status === MEETUP_STATUS.PLANNED &&
    [m.buyerId, m.sellerId].some((id) => id === offer.buyerId || id === offer.sellerId));
  return generateSlots(seller.availability, now()).filter((slot) => !busy.some((m) => overlaps(m, slot)));
}

export async function scheduleMeetup(offerId, pointId, slotStart) {
  if (store.isServer()) return store.remote(api.call('meetups', 'schedule', { offerId, pointId, slotStart }));
  const me = currentUser();
  const offer = getOffer(offerId);
  if (!me || !offer || (me.id !== offer.buyerId && me.id !== offer.sellerId)) return fail('Bu buluşmayı planlama yetkin yok.');
  const availableSlots = slotsForOffer(offerId);
  const slot = availableSlots.find((s) => s.start === slotStart) ?? { start: slotStart, end: slotStart + LIMITS.meetupSlotMinutes * 60000 };
  const error = validateMeetupRequest({ offer, pointId, slot, availableSlots, existingMeetups: S().meetups, now: now() });
  if (error) return fail(error);
  const meetup = createMeetup({ id: store.nextId('m'), offer, pointId, slot, now: now() });
  const listing = getListing(offer.listingId);
  store.update((s) => {
    s.meetups.push(meetup);
    const other = me.id === offer.buyerId ? offer.sellerId : offer.buyerId;
    notify(s, other, `${me.name}, "${listing.title}" için kampüste buluşma planladı.`, '#/hesabim?sekme=bulusmalar');
  });
  return ok({ meetup });
}

export async function cancelMeetup(meetupId) {
  if (store.isServer()) return store.remote(api.call('meetups', 'cancel', { meetupId }));
  const me = currentUser();
  const meetup = S().meetups.find((m) => m.id === meetupId);
  if (!meetup || !canCancelMeetup(meetup, me?.id)) return fail('Bu buluşmayı iptal edemezsin.');
  const listing = getListing(meetup.listingId);
  store.update((s) => {
    const m = s.meetups.find((x) => x.id === meetupId);
    m.status = MEETUP_STATUS.CANCELLED;
    const other = me.id === m.buyerId ? m.sellerId : m.buyerId;
    notify(s, other, `${me.name}, "${listing.title}" buluşmasını iptal etti. Yeni bir saat seçebilirsiniz.`, '#/hesabim?sekme=bulusmalar');
  });
  return ok();
}

/* ---------- UC5: satıldı + puan ---------- */

export async function markSold(listingId) {
  if (store.isServer()) return store.remote(api.call('ratings', 'mark-sold', { listingId }));
  const me = currentUser();
  const listing = getListing(listingId);
  const error = canMarkSold(listing, S().offers, me?.id);
  if (error) return fail(error);
  const accepted = S().offers.find((o) => o.listingId === listingId && o.status === OFFER_STATUS.ACCEPTED);
  store.update((s) => {
    const l = getListingIn(s, listingId);
    l.status = LISTING_STATUS.SOLD;
    l.soldAt = now();
    l.buyerId = accepted.buyerId;
    s.meetups.filter((m) => m.listingId === listingId && m.status === MEETUP_STATUS.PLANNED)
      .forEach((m) => { m.status = MEETUP_STATUS.COMPLETED; });
    closeOpenOffers(s, listingId, 'Ürün satıldı');
    s.favorites = pruneFavorites(s.favorites, s.listings);
    notify(s, accepted.buyerId, `"${l.title}" alışverişi tamamlandı. ${me.name} kullanıcısını puanlamayı unutma.`, '#/hesabim?sekme=teklifler');
  });
  return ok({ offer: accepted });
}

export async function rate(offerId, score) {
  if (store.isServer()) return store.remote(api.call('ratings', 'rate', { offerId, score }));
  const me = currentUser();
  const offer = getOffer(offerId);
  const listing = offer ? getListing(offer.listingId) : null;
  const error = validateRating({ score, raterId: me?.id, offer, listing, existingRatings: S().ratings });
  if (error) return fail(error);
  const rateeId = me.id === offer.buyerId ? offer.sellerId : offer.buyerId;
  store.update((s) => {
    s.ratings.push({ offerId, raterId: me.id, rateeId, score, at: now() });
    notify(s, rateeId, `${me.name} sana ${score} yıldız verdi.`, '#/hesabim');
  });
  return ok();
}

/* ---------- UC6 / UC7: raporlama ve moderasyon ---------- */

export function report(target, reason, note) {
  const me = currentUser();
  if (!me) return fail('Raporlamak için giriş yap.');
  if (store.isServer()) return store.remote(api.call('reports', 'create', { target: { type: target.type, id: target.id }, reason, note }));
  const error = validateReport({ reporterId: me.id, target, reason, note, existingReports: S().reports, now: now() });
  if (error) return fail(error);
  store.update((s) => {
    s.reports.push({ id: store.nextId('r'), reporterId: me.id, target, reason, note: String(note ?? '').trim(), status: 'open', createdAt: now() });
    s.users.filter((u) => u.role === 'moderator').forEach((m) => notify(s, m.id, 'Moderasyon kuyruğuna yeni bir rapor düştü.', '#/moderasyon'));
  });
  return ok();
}

export function decideReport(reportId, decision) {
  if (store.isServer()) return store.remote(api.call('moderation', 'decide', { reportId, decision }));
  const me = currentUser();
  const target = S().reports.find((r) => r.id === reportId);
  if (!target) return fail('Rapor bulunamadı.');
  const result = resolveReport(target, { decision, moderator: me, now: now() });
  if (!result.ok) return result;
  store.update((s) => {
    replaceById(s.reports, result.report);
    const t = result.report.target;
    const ownerId = t.type === 'listing' ? t.ownerId : t.id;
    const listing = t.type === 'listing' ? getListingIn(s, t.id) : null;
    if (decision === 'remove_listing' && listing) {
      listing.status = LISTING_STATUS.REMOVED;
      closeOpenOffers(s, listing.id, 'İlan moderasyon kararıyla kaldırıldı');
      notify(s, ownerId, `"${listing.title}" ilanın topluluk kurallarına aykırı bulunduğu için kaldırıldı.`);
    }
    if (decision === 'warn_user') notify(s, ownerId, 'Moderasyon uyarısı: lütfen topluluk kurallarına uy. Tekrarında hesabın askıya alınabilir.');
    if (decision === 'ban_user') {
      getUserIn(s, ownerId).status = 'banned';
      s.listings.filter((l) => l.sellerId === ownerId && l.status === LISTING_STATUS.ACTIVE).forEach((l) => {
        l.status = LISTING_STATUS.REMOVED;
        closeOpenOffers(s, l.id, 'Satıcının hesabı askıya alındı');
      });
    }
    s.favorites = pruneFavorites(s.favorites, s.listings);
    // Aynı hedefe ait diğer açık raporlar da aynı kararla kapanır.
    s.reports.forEach((r) => {
      if (r.status === 'open' && r.target.type === t.type && r.target.id === t.id) {
        Object.assign(r, { status: 'closed', decision, decidedBy: me.id, decidedAt: now() });
      }
    });
    notify(s, result.report.reporterId, 'Raporun incelendi, teşekkürler. Karar uygulandı.', '#/hesabim?sekme=bildirimler');
  });
  return ok();
}

/* ---------- UC8: favoriler ---------- */

export function toggleFavorite(listingId) {
  const me = currentUser();
  if (!me) return fail('Favorilere eklemek için giriş yap.');
  if (store.isServer()) return store.remote(api.call('favorites', isFavorite(listingId, me.id) ? 'remove' : 'add', { listingId }));
  if (isFavorite(listingId, me.id)) {
    store.update((s) => { s.favorites = removeFavorite(s.favorites, me.id, listingId); });
    return ok({ favorite: false });
  }
  const listing = getListing(listingId);
  if (!listing || listing.status !== LISTING_STATUS.ACTIVE) return fail('Bu ilan artık aktif değil.');
  const result = addFavorite(S().favorites, me.id, listingId);
  if (!result.ok) return result;
  store.update((s) => { s.favorites = result.favorites; });
  return ok({ favorite: true });
}

/* ---------- bildirimler ---------- */

export function markNotificationsRead() {
  const me = currentUser();
  if (!me || !unreadCount(me.id)) return;
  if (store.isServer()) return store.remote(api.call('notifications', 'read'));
  store.update((s) => s.notifications.forEach((n) => { if (n.userId === me.id) n.read = true; }));
}

export function resetDemo() {
  if (store.isServer()) return fail('Sunucu modunda demo verileri buradan sıfırlanamaz (npm run db:seed).');
  store.resetState();
  return ok();
}

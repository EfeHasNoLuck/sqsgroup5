// UC5 – Satıldı işaretleme ve puanlama, UC6 – Raporlama, UC7 – Moderasyon,
// UC8 – Favoriler ve fiyat düşüşü bildirimi.

import { LIMITS } from './config.js';
import { LISTING_STATUS } from './listings.js';
import { OFFER_STATUS } from './offers.js';

/* ---------- UC5: satıldı + puanlama ---------- */

export function canMarkSold(listing, offers, userId) {
  if (!listing || listing.sellerId !== userId) return 'Bu ilanı yalnızca sahibi satıldı olarak işaretleyebilir.';
  if (listing.status !== LISTING_STATUS.ACTIVE) return 'İlan zaten aktif değil.';
  const accepted = offers.some((o) => o.listingId === listing.id && o.status === OFFER_STATUS.ACCEPTED);
  if (!accepted) return 'Satıldı işaretlemek için kabul edilmiş bir teklif olmalı.';
  return null;
}

const isValidScore = (score) => Number.isInteger(score) && score >= 1 && score <= 5;
const isCompletedSale = (offer, listing) => offer?.status === OFFER_STATUS.ACCEPTED && listing?.status === LISTING_STATUS.SOLD;

export function validateRating({ score, raterId, offer, listing, existingRatings = [] }) {
  if (!isValidScore(score)) return 'Puan 1 ile 5 arasında olmalı.';
  if (!isCompletedSale(offer, listing)) return 'Sadece tamamlanmış bir alışveriş puanlanabilir.';
  if (raterId !== offer.buyerId && raterId !== offer.sellerId) return 'Bu alışverişin tarafı değilsin.';
  if (existingRatings.some((r) => r.offerId === offer.id && r.raterId === raterId)) {
    return 'Bu alışverişi zaten puanladın.';
  }
  return null;
}

export function averageRating(ratings) {
  if (!ratings.length) return { average: null, count: 0 };
  const sum = ratings.reduce((acc, r) => acc + r.score, 0);
  return { average: Math.round((sum / ratings.length) * 10) / 10, count: ratings.length };
}

/* ---------- UC6: raporlama ---------- */

export const REPORT_REASONS = [
  { id: 'spam', label: 'Spam' },
  { id: 'uygunsuz', label: 'Uygunsuz içerik' },
  { id: 'dolandiricilik', label: 'Dolandırıcılık şüphesi' },
];

const DAY_MS = 24 * 60 * 60 * 1000;

// target: { type: 'listing' | 'user', id, ownerId }
export function validateReport({ reporterId, target, reason, note = '', existingReports = [], now }) {
  if (!REPORT_REASONS.some((r) => r.id === reason)) return 'Bir rapor nedeni seç.';
  if (String(note).length > LIMITS.reportNoteMax) return `Not en fazla ${LIMITS.reportNoteMax} karakter olabilir.`;
  const ownTarget = target.type === 'listing' ? target.ownerId === reporterId : target.id === reporterId;
  if (ownTarget) return 'Kendi ilanını ya da profilini raporlayamazsın.';
  const duplicate = existingReports.some(
    (r) => r.reporterId === reporterId && r.target.type === target.type && r.target.id === target.id,
  );
  if (duplicate) return 'Bunu zaten raporladın, moderatörler inceliyor.';
  const today = existingReports.filter((r) => r.reporterId === reporterId && now - r.createdAt < DAY_MS).length;
  if (today >= LIMITS.dailyReportLimit) return 'Günlük rapor limitine ulaştın. Yarın tekrar deneyebilirsin.';
  return null;
}

/* ---------- UC7: moderasyon ---------- */

export const MOD_DECISIONS = [
  { id: 'remove_listing', label: 'İlanı kaldır' },
  { id: 'warn_user', label: 'Kullanıcıyı uyar' },
  { id: 'ban_user', label: 'Kullanıcıyı banla' },
  { id: 'dismiss', label: 'Raporu reddet' },
];

export function resolveReport(report, { decision, moderator, now }) {
  if (moderator?.role !== 'moderator') return { ok: false, error: 'Bu işlem yalnızca moderatörlere açık.' };
  if (report.status !== 'open') return { ok: false, error: 'Bu rapor zaten işlenmiş.' };
  if (!MOD_DECISIONS.some((d) => d.id === decision)) return { ok: false, error: 'Geçersiz karar.' };
  if (decision === 'remove_listing' && report.target.type !== 'listing') {
    return { ok: false, error: 'Profil raporunda ilan kaldırılamaz.' };
  }
  return {
    ok: true,
    report: { ...report, status: 'closed', decision, decidedBy: moderator.id, decidedAt: now },
  };
}

/* ---------- UC8: favoriler ---------- */

export function addFavorite(favorites, userId, listingId) {
  if (favorites.some((f) => f.userId === userId && f.listingId === listingId)) {
    return { ok: false, error: 'Bu ilan zaten favorilerinde.', favorites };
  }
  return { ok: true, favorites: [...favorites, { userId, listingId }] };
}

export function removeFavorite(favorites, userId, listingId) {
  return favorites.filter((f) => !(f.userId === userId && f.listingId === listingId));
}

// Fiyat yalnızca düştüğünde, ilanı favorileyen (satıcı hariç) herkese bildirim gider.
export function priceDropRecipients(favorites, listing, oldPrice, newPrice) {
  if (!(newPrice < oldPrice)) return [];
  return favorites.filter((f) => f.listingId === listing.id && f.userId !== listing.sellerId).map((f) => f.userId);
}

// Satılan/silinen/kaldırılan ilanlar favorilerden düşer.
export function pruneFavorites(favorites, listings) {
  const active = new Set(listings.filter((l) => l.status === LISTING_STATUS.ACTIVE).map((l) => l.id));
  return favorites.filter((f) => active.has(f.listingId));
}

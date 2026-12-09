// UC2 – İlan oluşturma/düzenleme/silme, UC3 – Arama ve filtreleme.

import { CATEGORIES, CONDITIONS, LIMITS } from './config.js';

export const LISTING_STATUS = {
  ACTIVE: 'active',
  SOLD: 'sold',
  DELETED: 'deleted',
  REMOVED: 'removed', // moderatör kaldırdı
};

export function validatePhoto(photo) {
  if (!photo) return 'Fotoğraf ekle.';
  if (!LIMITS.photoTypes.includes(photo.type)) return 'Sadece JPG, PNG veya WEBP yükleyebilirsin.';
  if (photo.size > LIMITS.photoMaxBytes) return 'Fotoğraf en fazla 5 MB olabilir.';
  return null;
}

export function parsePrice(value) {
  if (value === '' || value === null || value === undefined) return NaN;
  const n = Number(String(value).replace(/\s/g, ''));
  return Number.isFinite(n) ? n : NaN;
}

const outOfRange = (text, min, max) => text.length < min || text.length > max;

function priceError(price) {
  if (Number.isInteger(price) && price >= LIMITS.priceMin && price <= LIMITS.priceMax) return null;
  return `Fiyat ${LIMITS.priceMin}–${LIMITS.priceMax.toLocaleString('tr-TR')} ₺ arasında tam sayı olmalı.`;
}

function collectListingErrors({ title, description, price, category, condition }) {
  const errors = {};
  if (outOfRange(title, LIMITS.titleMin, LIMITS.titleMax)) {
    errors.title = `Başlık ${LIMITS.titleMin}–${LIMITS.titleMax} karakter olmalı.`;
  }
  if (outOfRange(description, LIMITS.descriptionMin, LIMITS.descriptionMax)) {
    errors.description = `Açıklama ${LIMITS.descriptionMin}–${LIMITS.descriptionMax} karakter olmalı.`;
  }
  if (!CATEGORIES.some((c) => c.id === category)) errors.category = 'Bir kategori seç.';
  if (!CONDITIONS.some((c) => c.id === condition)) errors.condition = 'Ürünün durumunu seç.';
  const pErr = priceError(price);
  if (pErr) errors.price = pErr;
  return errors;
}

// requirePhoto: yeni ilanda zorunlu, düzenlemede mevcut fotoğraf korunabilir.
export function validateListing(input, { requirePhoto = true } = {}) {
  const value = {
    title: String(input.title ?? '').trim(),
    description: String(input.description ?? '').trim(),
    price: parsePrice(input.price),
    category: input.category,
    condition: input.condition,
  };
  const errors = collectListingErrors(value);
  if (requirePhoto || input.photo) {
    const photoError = validatePhoto(input.photo);
    if (photoError) errors.photo = photoError;
  }
  return { valid: Object.keys(errors).length === 0, errors, value };
}

// Yetkilendirme kuralı: ilanı yalnızca sahibi düzenler/siler.
export function canModifyListing(listing, user) {
  return Boolean(user && listing && listing.sellerId === user.id && listing.status === LISTING_STATUS.ACTIVE);
}

// Türkçe karakterlere duyarsız arama: "canta" → "Çanta" eşleşir.
export function fold(text) {
  return String(text ?? '')
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/\p{M}/gu, '') // aksan işaretlerini (ç, ş, ğ, ü, ö) sil
    .replace(/ı/g, 'i');
}

const optionalPrice = (value) => (value === undefined || value === '' ? null : parsePrice(value));
const isInvalidBound = (n) => n !== null && (Number.isNaN(n) || n < 0);

function priceRangeError(min, max) {
  if (isInvalidBound(min) || isInvalidBound(max)) return 'Fiyat aralığı geçerli bir sayı olmalı.';
  if (min !== null && max !== null && min > max) return 'Minimum fiyat, maksimum fiyattan büyük olamaz.';
  return null;
}

function matchesTerms(listing, terms) {
  if (!terms.length) return true;
  const haystack = fold(`${listing.title} ${listing.description}`);
  return terms.every((t) => haystack.includes(t));
}

function matchesFilters(listing, filters, min, max, terms) {
  if (listing.status !== LISTING_STATUS.ACTIVE) return false;
  if (filters.category && listing.category !== filters.category) return false;
  if (filters.condition && listing.condition !== filters.condition) return false;
  if (min !== null && listing.price < min) return false;
  if (max !== null && listing.price > max) return false;
  return matchesTerms(listing, terms);
}

const SORTERS = {
  'fiyat-artan': (a, b) => a.price - b.price,
  'fiyat-azalan': (a, b) => b.price - a.price,
  yeni: (a, b) => b.createdAt - a.createdAt,
};

export function filterListings(listings, filters = {}) {
  const min = optionalPrice(filters.min);
  const max = optionalPrice(filters.max);
  const error = priceRangeError(min, max);
  if (error) return { results: [], error };

  const terms = fold(filters.q).split(/\s+/).filter(Boolean);
  const sorter = SORTERS[filters.sort] ?? SORTERS.yeni;
  const results = listings.filter((l) => matchesFilters(l, filters, min, max, terms)).sort(sorter);
  return { results, error: null };
}

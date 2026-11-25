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

// requirePhoto: yeni ilanda zorunlu, düzenlemede mevcut fotoğraf korunabilir.
export function validateListing(input, { requirePhoto = true } = {}) {
  const errors = {};
  const title = String(input.title ?? '').trim();
  const description = String(input.description ?? '').trim();
  const price = parsePrice(input.price);

  if (title.length < LIMITS.titleMin || title.length > LIMITS.titleMax) {
    errors.title = `Başlık ${LIMITS.titleMin}–${LIMITS.titleMax} karakter olmalı.`;
  }
  if (description.length < LIMITS.descriptionMin || description.length > LIMITS.descriptionMax) {
    errors.description = `Açıklama ${LIMITS.descriptionMin}–${LIMITS.descriptionMax} karakter olmalı.`;
  }
  if (!CATEGORIES.some((c) => c.id === input.category)) errors.category = 'Bir kategori seç.';
  if (!CONDITIONS.some((c) => c.id === input.condition)) errors.condition = 'Ürünün durumunu seç.';
  if (!Number.isInteger(price) || price < LIMITS.priceMin || price > LIMITS.priceMax) {
    errors.price = `Fiyat ${LIMITS.priceMin}–${LIMITS.priceMax.toLocaleString('tr-TR')} ₺ arasında tam sayı olmalı.`;
  }
  if (requirePhoto || input.photo) {
    const photoError = validatePhoto(input.photo);
    if (photoError) errors.photo = photoError;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { title, description, price, category: input.category, condition: input.condition },
  };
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

export function filterListings(listings, filters = {}) {
  const min = filters.min === undefined || filters.min === '' ? null : parsePrice(filters.min);
  const max = filters.max === undefined || filters.max === '' ? null : parsePrice(filters.max);

  if ((min !== null && (Number.isNaN(min) || min < 0)) || (max !== null && (Number.isNaN(max) || max < 0))) {
    return { results: [], error: 'Fiyat aralığı geçerli bir sayı olmalı.' };
  }
  if (min !== null && max !== null && min > max) {
    return { results: [], error: 'Minimum fiyat, maksimum fiyattan büyük olamaz.' };
  }

  const terms = fold(filters.q).split(/\s+/).filter(Boolean);
  let results = listings.filter((l) => {
    if (l.status !== LISTING_STATUS.ACTIVE) return false;
    if (filters.category && l.category !== filters.category) return false;
    if (filters.condition && l.condition !== filters.condition) return false;
    if (min !== null && l.price < min) return false;
    if (max !== null && l.price > max) return false;
    if (terms.length) {
      const haystack = fold(`${l.title} ${l.description}`);
      return terms.every((t) => haystack.includes(t));
    }
    return true;
  });

  const sorters = {
    'fiyat-artan': (a, b) => a.price - b.price,
    'fiyat-azalan': (a, b) => b.price - a.price,
    yeni: (a, b) => b.createdAt - a.createdAt,
  };
  results = [...results].sort(sorters[filters.sort] ?? sorters.yeni);
  return { results, error: null };
}

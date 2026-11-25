// Tek yerden yönetilen iş kuralları ve sabitler.
// Kurallar burada toplandığı için testler ve arayüz aynı değerleri kullanır.

export const UNIVERSITY = {
  name: 'İSTÜN',
  // Alt alan adları da kabul edilir (ör. ogr.istun.edu.tr).
  domains: ['istun.edu.tr'],
};

export const CATEGORIES = [
  { id: 'kitap', label: 'Kitap & Not' },
  { id: 'elektronik', label: 'Elektronik' },
  { id: 'saglik', label: 'Sağlık & Lab' },
  { id: 'yurt', label: 'Ev & Yurt' },
  { id: 'giyim', label: 'Giyim & Çanta' },
  { id: 'diger', label: 'Diğer' },
];

export const CONDITIONS = [
  { id: 'yeni-gibi', label: 'Yeni gibi' },
  { id: 'iyi', label: 'İyi' },
  { id: 'orta', label: 'Orta' },
];

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

export const LIMITS = {
  titleMin: 3,
  titleMax: 80,
  descriptionMin: 10,
  descriptionMax: 1000,
  priceMin: 1,
  priceMax: 100000,
  photoMaxBytes: 5 * 1024 * 1024,
  photoTypes: ['image/jpeg', 'image/png', 'image/webp'],
  passwordMin: 8,
  verifyCodeTtlMs: 10 * MINUTE,
  verifyMaxAttempts: 5,
  maxFailedLogins: 5,
  lockDurationMs: 15 * MINUTE,
  minOfferRatio: 0.5,
  offerTtlMs: 48 * HOUR,
  dailyReportLimit: 5,
  reportNoteMax: 500,
  meetupSlotMinutes: 30,
  meetupLeadMs: 1 * HOUR,
  meetupHorizonDays: 7,
};

// İSTÜN Sütlüce Kampüsü içindeki buluşma noktaları. Hepsi kalabalık ortak alanlar;
// kampüs dışında (ve ana girişte) buluşma planlanamaz.
export const MEETING_POINTS = [
  { id: 'a-calisma', name: 'A Blok Çalışma Odası', hint: 'A Blok içinde, ortak çalışma alanı' },
  { id: 'b-calisma', name: 'B Blok Çalışma Odası', hint: 'B Blok içinde, ortak çalışma alanı' },
  { id: 'c-calisma', name: 'C Blok Çalışma Odası', hint: 'C Blok içinde, ortak çalışma alanı' },
  { id: 'kafe', name: 'Kafe', hint: 'A ve B Blok arası, tenteli oturma alanı' },
  { id: 'a-bahce', name: 'A Bahçesi', hint: 'A Blok önü, çimenlik ve banklar' },
];

export const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const WEEKDAYS_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

// Müsaitlik editöründe gösterilen saat blokları (1 saatlik).
export const AVAILABILITY_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];

export function labelOf(list, id) {
  const item = list.find((x) => x.id === id);
  return item ? item.label ?? item.name : id;
}

// Kampüste buluşma planlama. Ödeme yok: platform sadece alıcı ile satıcıyı
// satıcının müsait olduğu bir saatte, kampüsteki güvenli bir noktada buluşturur.

import { LIMITS, MEETING_POINTS } from './config.js';
import { OFFER_STATUS } from './offers.js';

export const MEETUP_STATUS = {
  PLANNED: 'planned',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const MEETUP_STATUS_LABEL = {
  planned: 'Planlandı',
  completed: 'Tamamlandı',
  cancelled: 'İptal edildi',
};

const DAY_MS = 24 * 60 * 60 * 1000;

function parseHHMM(text) {
  const [h, m] = String(text).split(':').map(Number);
  return h * 60 + (m || 0);
}

// availability: [{ day: 0-6 (0 = Pazar), start: '12:00', end: '14:00' }]
// Sonuç: önümüzdeki `days` gün içindeki, en az `leadMs` sonrasına denk gelen slotlar.
export function generateSlots(availability, now, {
  days = LIMITS.meetupHorizonDays,
  slotMinutes = LIMITS.meetupSlotMinutes,
  leadMs = LIMITS.meetupLeadMs,
} = {}) {
  const slots = [];
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  for (let d = 0; d < days; d++) {
    const dayStart = new Date(start.getTime() + d * DAY_MS);
    dayStart.setHours(0, 0, 0, 0); // yaz saati geçişlerine karşı
    const weekday = dayStart.getDay();
    for (const window of availability.filter((w) => w.day === weekday)) {
      for (let min = parseHHMM(window.start); min + slotMinutes <= parseHHMM(window.end); min += slotMinutes) {
        const slotStart = new Date(dayStart);
        slotStart.setHours(0, min, 0, 0);
        const s = slotStart.getTime();
        if (s >= now + leadMs) slots.push({ start: s, end: s + slotMinutes * 60 * 1000 });
      }
    }
  }
  return slots.sort((a, b) => a.start - b.start);
}

export function overlaps(a, b) {
  return a.start < b.end && b.start < a.end;
}

export function validateMeetupRequest({ offer, pointId, slot, availableSlots, existingMeetups = [], now }) {
  if (!offer || offer.status !== OFFER_STATUS.ACCEPTED) return 'Buluşma yalnızca kabul edilmiş bir teklif için planlanabilir.';
  if (!MEETING_POINTS.some((p) => p.id === pointId)) return 'Kampüs içinden geçerli bir buluşma noktası seç.';
  if (!slot || slot.start <= now) return 'Gelecekte bir saat seç.';
  if (!availableSlots.some((s) => s.start === slot.start && s.end === slot.end)) {
    return 'Seçtiğin saat satıcının müsaitliği dışında.';
  }
  const active = existingMeetups.filter((m) => m.status === MEETUP_STATUS.PLANNED);
  if (active.some((m) => m.offerId === offer.id)) return 'Bu teklif için zaten planlanmış bir buluşma var.';
  const people = [offer.buyerId, offer.sellerId];
  const clash = active.some((m) => overlaps(m, slot) && (people.includes(m.buyerId) || people.includes(m.sellerId)));
  if (clash) return 'Bu saatte taraflardan birinin başka bir buluşması var.';
  return null;
}

export function createMeetup({ id, offer, pointId, slot, now }) {
  return {
    id,
    offerId: offer.id,
    listingId: offer.listingId,
    buyerId: offer.buyerId,
    sellerId: offer.sellerId,
    pointId,
    start: slot.start,
    end: slot.end,
    status: MEETUP_STATUS.PLANNED,
    createdAt: now,
  };
}

export function canCancelMeetup(meetup, userId) {
  return meetup.status === MEETUP_STATUS.PLANNED && (meetup.buyerId === userId || meetup.sellerId === userId);
}

// Müsaitlik listesini "Pzt 12:00–14:00" gibi bitişik aralıklara toplar.
export function mergeAvailability(availability) {
  const byDay = new Map();
  for (const w of availability) {
    const list = byDay.get(w.day) ?? [];
    list.push([parseHHMM(w.start), parseHHMM(w.end)]);
    byDay.set(w.day, list);
  }
  const merged = [];
  for (const [day, ranges] of byDay) {
    ranges.sort((a, b) => a[0] - b[0]);
    let [s, e] = ranges[0];
    for (const [rs, re] of ranges.slice(1)) {
      if (rs <= e) e = Math.max(e, re);
      else { merged.push({ day, start: s, end: e }); [s, e] = [rs, re]; }
    }
    merged.push({ day, start: s, end: e });
  }
  const order = (d) => (d === 0 ? 7 : d); // Pazartesi ilk
  return merged.sort((a, b) => order(a.day) - order(b.day) || a.start - b.start);
}

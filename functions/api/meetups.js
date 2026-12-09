// Kampüste buluşma: POST /api/meetups { action, ... }
//   availability  { availability }              → satıcı haftalık müsaitliğini kaydeder
//   schedule      { offerId, pointId, slotStart } → kabul edilmiş teklif için buluşma planlar
//   cancel        { meetupId }                  → planlanmış buluşmayı iptal eder
// Kurallar public/src/domain/meetups.js'ten gelir; çakışma ve ana giriş sunucuda reddedilir.

import {
  ok, all, getById, update, insertStatement, updateStatement, notifyStatement,
  newId, actions, HttpError,
} from '../_lib/db.js';
import { requireUser } from '../_lib/auth.js';
import { LIMITS } from '../../public/src/domain/config.js';
import {
  generateSlots, validateMeetupRequest, createMeetup, canCancelMeetup, MEETUP_STATUS,
} from '../../public/src/domain/meetups.js';

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;

function isValidWindow(w) {
  return w && Number.isInteger(w.day) && w.day >= 0 && w.day <= 6
    && typeof w.start === 'string' && typeof w.end === 'string'
    && HHMM.test(w.start) && HHMM.test(w.end) && w.start < w.end;
}

function parseAvailability(list) {
  if (!Array.isArray(list) || list.length > 168 || !list.every(isValidWindow)) {
    throw new HttpError(400, 'Geçersiz müsaitlik verisi.');
  }
  return list.map(({ day, start, end }) => ({ day, start, end }));
}

function resolveSlot(seller, slotStart, now) {
  const availableSlots = generateSlots(seller?.availability ?? [], now);
  const slot = availableSlots.find((s) => s.start === slotStart)
    ?? { start: slotStart, end: slotStart + LIMITS.meetupSlotMinutes * 60000 };
  return { availableSlots, slot };
}

export const onRequestPost = actions({
  availability: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const cleaned = parseAvailability(body.availability);
    await update(env.DB, 'users', me.id, { availability: cleaned });
    return ok({ availability: cleaned });
  },

  schedule: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const offer = await getById(env.DB, 'offers', String(body.offerId ?? ''));
    if (!offer) throw new HttpError(404, 'Teklif bulunamadı.');
    if (me.id !== offer.buyerId && me.id !== offer.sellerId) {
      throw new HttpError(403, 'Bu buluşmayı planlama yetkin yok.');
    }
    const slotStart = typeof body.slotStart === 'number' ? body.slotStart : Number.NaN;
    if (!Number.isFinite(slotStart)) throw new HttpError(400, 'Geçerli bir saat seç.');

    const seller = await getById(env.DB, 'users', offer.sellerId);
    const existingMeetups = await all(env.DB, 'SELECT * FROM meetups WHERE status = ?', MEETUP_STATUS.PLANNED);
    const now = Date.now();
    const { availableSlots, slot } = resolveSlot(seller, slotStart, now);

    const error = validateMeetupRequest({ offer, pointId: body.pointId, slot, availableSlots, existingMeetups, now });
    if (error) throw new HttpError(400, error);

    const meetup = createMeetup({ id: newId('m'), offer, pointId: body.pointId, slot, now });
    const listing = await getById(env.DB, 'listings', offer.listingId);
    const other = me.id === offer.buyerId ? offer.sellerId : offer.buyerId;
    await env.DB.batch([
      insertStatement(env.DB, 'meetups', meetup),
      notifyStatement(env.DB, other, `${me.name}, "${listing.title}" için kampüste buluşma planladı.`, '#/hesabim?sekme=bulusmalar', now),
    ]);
    return ok({ meetup });
  },

  cancel: async ({ request, env }, body) => {
    const me = await requireUser(request, env);
    const meetup = await getById(env.DB, 'meetups', String(body.meetupId ?? ''));
    if (!meetup) throw new HttpError(404, 'Buluşma bulunamadı.');
    if (!canCancelMeetup(meetup, me.id)) throw new HttpError(403, 'Bu buluşmayı iptal edemezsin.');

    const listing = await getById(env.DB, 'listings', meetup.listingId);
    const other = me.id === meetup.buyerId ? meetup.sellerId : meetup.buyerId;
    await env.DB.batch([
      updateStatement(env.DB, 'meetups', meetup.id, { status: MEETUP_STATUS.CANCELLED }),
      notifyStatement(env.DB, other, `${me.name}, "${listing.title}" buluşmasını iptal etti. Yeni bir saat seçebilirsiniz.`, '#/hesabim?sekme=bulusmalar'),
    ]);
    return ok();
  },
});

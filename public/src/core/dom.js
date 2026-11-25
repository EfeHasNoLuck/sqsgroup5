// Görünüm yardımcıları. `html` şablonu, içine konan her değeri otomatik olarak
// HTML-escape eder (XSS'e karşı varsayılan güvenli). Sadece `raw()` ile işaretlenen
// güvenilir işaretleme (ör. kendi ikonlarımız) olduğu gibi basılır.

class Raw {
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

export const raw = (value) => new Raw(String(value));

export function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderValue(value) {
  if (value === null || value === undefined || value === false) return '';
  if (value instanceof Raw) return value.value;
  if (Array.isArray(value)) return value.map(renderValue).join('');
  return esc(value);
}

export function html(strings, ...values) {
  let out = '';
  strings.forEach((chunk, i) => {
    out += chunk;
    if (i < values.length) out += renderValue(values[i]);
  });
  return new Raw(out);
}

/* ---------- biçimlendirme ---------- */

const priceFormat = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });
const dayFormat = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDayFormat = new Intl.DateTimeFormat('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' });
const timeFormat = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' });

export const formatPrice = (n) => priceFormat.format(n);
export const formatDay = (ms) => dayFormat.format(new Date(ms));
export const formatShortDay = (ms) => shortDayFormat.format(new Date(ms));
export const formatTime = (ms) => timeFormat.format(new Date(ms));

export function timeAgo(ms, now = Date.now()) {
  const diff = Math.max(0, now - ms);
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'az önce';
  if (min < 60) return `${min} dk önce`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} saat önce`;
  const d = Math.floor(h / 24);
  return `${d} gün önce`;
}

export function timeLeft(ms, now = Date.now()) {
  const diff = ms - now;
  if (diff <= 0) return 'süresi doldu';
  const h = Math.floor(diff / 3600000);
  if (h >= 1) return `${h} saat kaldı`;
  return `${Math.max(1, Math.floor(diff / 60000))} dk kaldı`;
}

export function initials(name) {
  return String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toLocaleUpperCase('tr'))
    .join('');
}

/* ---------- ikonlar (inline SVG) ---------- */

const svg = (path, size = 20) =>
  raw(`<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`);

export const icons = {
  search: (s) => svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', s),
  heart: (s) => svg('<path d="M12 20s-7-4.4-9.2-8.6C1.4 8.6 3 5 6.5 5c2 0 3.3 1.1 4 2.3.2.3.8.3 1 0C12.2 6.1 13.5 5 15.5 5 19 5 20.6 8.6 19.2 11.4 17 15.6 12 20 12 20z"/>', s),
  bell: (s) => svg('<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>', s),
  user: (s) => svg('<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/>', s),
  plus: (s) => svg('<path d="M12 5v14M5 12h14"/>', s),
  check: (s) => svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', s),
  close: (s) => svg('<path d="M6 6l12 12M18 6 6 18"/>', s),
  pin: (s) => svg('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', s),
  clock: (s) => svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', s),
  shield: (s) => svg('<path d="M12 3 5 6v5.5c0 4.4 3 7.7 7 9.5 4-1.8 7-5.1 7-9.5V6z"/><path d="m9 12 2 2 4-4"/>', s),
  star: (s) => svg('<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z"/>', s),
  flag: (s) => svg('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', s),
  chevron: (s) => svg('<path d="m9 6 6 6-6 6"/>', s),
  back: (s) => svg('<path d="m15 6-6 6 6 6"/>', s),
  tag: (s) => svg('<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.3"/>', s),
  mail: (s) => svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>', s),
  calendar: (s) => svg('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', s),
  chat: (s) => svg('<path d="M4 5h16v11H9l-5 4z"/>', s),
  menu: (s) => svg('<path d="M4 8h16M4 16h16"/>', s),
  logout: (s) => svg('<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>', s),
  camera: (s) => svg('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', s),
  trash: (s) => svg('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>', s),
  edit: (s) => svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>', s),
  box: (s) => svg('<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>', s),
  handshake: (s) => svg('<path d="m3 12 4-4 4 1 3-2 7 5-3 3"/><path d="m7 8 5 5a1.5 1.5 0 0 0 2-2l-2.5-2.5M10 15l1.5 1.5a1.5 1.5 0 0 0 2-2M8 17l1 1a1.5 1.5 0 0 0 2-2"/>', s),
  image: (s) => svg('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>', s),
};

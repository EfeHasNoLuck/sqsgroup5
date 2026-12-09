// Depolama katmanı (repository). Arayüz bu modülü doğrudan değil, services.js üzerinden kullanır.
//
// İki mod vardır:
//   * server: açılışta /api/state (Cloudflare Pages Functions + D1) okunur ve bellekte tutulur.
//     Yazma işlemleri sunucuya gider; başarılı olunca durum sunucudan yeniden okunur (remote()).
//   * local:  sunucu yoksa (statik yayın, `npm run dev`) eski demo gibi veriler localStorage'dadır.
// Okumalar her iki modda da senkron kalır (getState), bu yüzden görünümler değişmez.

import { createSeed } from './seed.js';
import * as api from './api.js';

const STORAGE_KEY = 'kampus-pazari:v1';
const listeners = new Set();
let mode = 'local';
let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.version === 1) return parsed;
    }
  } catch {
    // Bozuk veri ya da erişilemeyen depolama: demo verisiyle devam et.
  }
  return createSeed();
}

function persist() {
  if (mode === 'server') return true; // kalıcı kayıt sunucuda
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false; // ör. kota doldu (büyük fotoğraflar)
  }
}

const emit = () => listeners.forEach((fn) => fn());

// Açılışta bir kez çağrılır: sunucu cevap verirse server moduna geçer.
export async function init() {
  const remoteState = await api.loadState();
  if (remoteState) {
    mode = 'server';
    state = remoteState;
  }
  return mode;
}

export const isServer = () => mode === 'server';

// Sunucudaki güncel durumu yeniden oku ve ekranı yenile.
export async function refresh() {
  if (mode !== 'server') return;
  const remoteState = await api.loadState();
  if (remoteState) {
    state = remoteState;
    emit();
  }
}

// services.js içinde: return store.remote(api.call('alan', 'islem', veri));
// İstek başarılıysa durumu yeniler, sonucu olduğu gibi döndürür.
export async function remote(pending) {
  const result = await pending;
  if (result.ok) await refresh();
  return result;
}

export function getState() {
  return state;
}

// Yerel moddaki tüm yazma işlemleri buradan geçer: değiştir → kaydet → dinleyicilere haber ver.
export function update(mutator) {
  mutator(state);
  const saved = persist();
  emit();
  return saved;
}

export function nextId(prefix) {
  state.seq += 1;
  return `${prefix}${state.seq}`;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetState() {
  state = createSeed();
  persist();
  emit();
}

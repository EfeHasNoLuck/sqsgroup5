// Depolama katmanı (repository). Demo sürümünde veriler tarayıcının localStorage'ında
// tutulur. Arayüz bu modülü doğrudan değil, services.js üzerinden kullanır; böylece
// Phase 4'te bu dosya Django REST API çağrılarıyla değiştirilebilir.

import { createSeed } from './seed.js';

const STORAGE_KEY = 'kampus-pazari:v1';
const listeners = new Set();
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
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false; // ör. kota doldu (büyük fotoğraflar)
  }
}

export function getState() {
  return state;
}

// Tüm yazma işlemleri buradan geçer: değiştir → kaydet → dinleyicilere haber ver.
export function update(mutator) {
  mutator(state);
  const saved = persist();
  listeners.forEach((fn) => fn());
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
  listeners.forEach((fn) => fn());
}

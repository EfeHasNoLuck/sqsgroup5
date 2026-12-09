// Sunucu istemcisi. Her çağrı services.js ile aynı şekilde döner:
// { ok: true, ...veri } ya da { ok: false, error, errors? }. Ağ hatası da bu şekle çevrilir,
// böylece arayüzdeki showResult(...) değişmeden çalışır.

async function request(method, path, body) {
  try {
    const res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!data || typeof data.ok !== 'boolean') return { ok: false, error: 'Sunucudan geçersiz yanıt geldi.', status: res.status };
    return { ...data, status: res.status };
  } catch {
    return { ok: false, error: 'Sunucuya ulaşılamadı. Bağlantını kontrol et.' };
  }
}

export const get = (path) => request('GET', path);

// POST /api/<alan> { action, ...veri }  →  functions/api/<alan>.js içindeki actions({...})
export const call = (area, action, data = {}) => request('POST', `/api/${area}`, { ...data, action });

// Tüm uygulama durumu (giriş yapan kullanıcıya göre süzülmüş). Sunucu yoksa null.
export async function loadState() {
  const res = await get('/api/state');
  return res.ok ? res.state : null;
}

// Sunucu yardımcıları: JSON cevap, hata cevabı, D1 sorgu kısayolları, satır dönüşümleri,
// bildirim ve "action" yönlendirmesi. Tüm endpoint'ler bunu kullanır.
//
// Cevap şekli istemcideki services.js ile aynıdır:
//   başarı → { ok: true, ...veri }      hata → { ok: false, error, errors? } + HTTP durum kodu

/* ---------- cevaplar ---------- */

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

export const ok = (data = {}, headers = {}) => json({ ok: true, ...data }, 200, headers);
export const fail = (error, status = 400, extra = {}) => json({ ok: false, error, ...extra }, status);

// Endpoint içinde `throw new HttpError(403, '...')` → handler bunu hata cevabına çevirir.
export class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

// Beklenmeyen hataları 500'e, HttpError'u kendi koduna çevirir.
export function handler(fn) {
  return async (context) => {
    try {
      return await fn(context);
    } catch (err) {
      if (err instanceof HttpError) return fail(err.message, err.status, err.extra);
      console.error(err);
      return fail('Sunucu hatası. Biraz sonra tekrar dene.', 500);
    }
  };
}

// Tek dosyada birden çok işlem: POST /api/<alan> { action: 'x', ... } → actions.x(context, body)
// Kullanım: export const onRequestPost = actions({ create: async ({ env, request }, body) => ok() });
export function actions(map) {
  return handler(async (context) => {
    const body = await readJson(context.request);
    const fn = Object.hasOwn(map, body.action) ? map[body.action] : null;
    if (!fn) throw new HttpError(400, 'Bilinmeyen işlem.');
    return fn(context, body);
  });
}

export async function readJson(request) {
  try {
    const body = await request.json();
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch {
    // boş ya da bozuk gövde
  }
  throw new HttpError(400, 'Geçersiz istek gövdesi.');
}

/* ---------- sorgu kısayolları ---------- */

export async function all(db, sql, ...params) {
  const { results } = await db.prepare(sql).bind(...params).all();
  return results ?? [];
}

export const first = (db, sql, ...params) => db.prepare(sql).bind(...params).first();
export const run = (db, sql, ...params) => db.prepare(sql).bind(...params).run();

export const newId = (prefix) => `${prefix}${crypto.randomUUID().replaceAll('-', '').slice(0, 10)}`;

/* ---------- satır ↔ nesne ---------- */

const JSON_COLUMNS = { users: ['availability'], listings: ['images'], offers: ['history'] };

// D1 satırını seed.js şekline çevirir.
export function fromRow(table, row) {
  if (!row) return null;
  const obj = { ...row };
  for (const col of JSON_COLUMNS[table] ?? []) obj[col] = JSON.parse(obj[col] ?? '[]');
  if (table === 'notifications') obj.read = Boolean(obj.read);
  if (table === 'reports') {
    obj.target = { type: obj.targetType, id: obj.targetId, ownerId: obj.targetOwnerId };
    delete obj.targetType; delete obj.targetId; delete obj.targetOwnerId;
  }
  return obj;
}

// seed.js şeklindeki nesneyi sütunlara çevirir.
export function toRow(table, obj) {
  const row = { ...obj };
  for (const col of JSON_COLUMNS[table] ?? []) if (col in row) row[col] = JSON.stringify(row[col]);
  if (table === 'notifications' && 'read' in row) row.read = row.read ? 1 : 0;
  if (table === 'reports' && row.target) {
    row.targetType = row.target.type;
    row.targetId = row.target.id;
    row.targetOwnerId = row.target.ownerId ?? row.target.id;
    delete row.target;
  }
  return row;
}

const quote = (col) => `"${col}"`;

// insert(db, 'listings', listing) → INSERT; dönüşümleri kendisi yapar.
export function insertStatement(db, table, obj) {
  const row = toRow(table, obj);
  const cols = Object.keys(row);
  const sql = `INSERT INTO ${table} (${cols.map(quote).join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
  return db.prepare(sql).bind(...cols.map((c) => row[c] ?? null));
}
export const insert = (db, table, obj) => insertStatement(db, table, obj).run();

// update(db, 'listings', id, { price: 300 }) → yalnızca verilen alanlar güncellenir.
export function updateStatement(db, table, id, fields) {
  const row = toRow(table, fields);
  const cols = Object.keys(row);
  const sql = `UPDATE ${table} SET ${cols.map((c) => `${quote(c)} = ?`).join(', ')} WHERE id = ?`;
  return db.prepare(sql).bind(...cols.map((c) => row[c] ?? null), id);
}
export const update = (db, table, id, fields) => updateStatement(db, table, id, fields).run();

export const getById = async (db, table, id) => fromRow(table, await first(db, `SELECT * FROM ${table} WHERE id = ?`, id));

// Kullanıcıyı istemciye gönderirken gizli alanları çıkar.
export function publicUser(user) {
  if (!user) return null;
  const { salt, passwordHash, failedLogins, lockedUntil, ...rest } = user;
  return rest;
}

/* ---------- bildirim ---------- */

export function notifyStatement(db, userId, text, link = '#/hesabim', now = Date.now()) {
  return insertStatement(db, 'notifications', { id: newId('n'), userId, text, link, read: false, at: now });
}

export const notify = (db, userId, text, link, now) => notifyStatement(db, userId, text, link, now).run();

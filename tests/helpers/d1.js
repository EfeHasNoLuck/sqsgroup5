// Sunucu testleri için D1 benzeri veritabanı: node:sqlite (bellekte) + gerçek şema + seed verisi.
// Cloudflare D1'in kullandığımız API'sini taklit eder: prepare().bind().all()/first()/run(), batch().
//
//   const env = createEnv();                         // { DB } şema + demo verisiyle hazır
//   const res = await callApi(onRequestPost, env, { action: 'x' }, { cookie });
//   const cookie = await loginAs(env, 'u1');         // demo oturumu cookie'si

import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { seedSql } from '../../scripts/seed-sql.js';
import { createSeed } from '../../public/src/core/seed.js';
import { createSession, SESSION_COOKIE } from '../../functions/_lib/auth.js';

const SCHEMA = readFileSync(new URL('../../migrations/0001_init.sql', import.meta.url), 'utf8');

class Statement {
  constructor(sqlite, sql, params = []) {
    this.sqlite = sqlite;
    this.sql = sql;
    this.params = params;
  }
  bind(...params) {
    return new Statement(this.sqlite, this.sql, params);
  }
  async all() {
    return { results: this.sqlite.prepare(this.sql).all(...this.params).map((r) => ({ ...r })), success: true };
  }
  async first(column) {
    const row = this.sqlite.prepare(this.sql).get(...this.params);
    if (!row) return null;
    return column ? row[column] : { ...row };
  }
  async run() {
    const info = this.sqlite.prepare(this.sql).run(...this.params);
    return { success: true, meta: { changes: Number(info.changes), last_row_id: Number(info.lastInsertRowid) } };
  }
}

export function createDb({ seed = createSeed() } = {}) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(SCHEMA);
  if (seed) sqlite.exec(seedSql(seed));
  return {
    sqlite,
    prepare: (sql) => new Statement(sqlite, sql),
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const out = [];
        for (const s of statements) out.push(await s.run());
        sqlite.exec('COMMIT');
        return out;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
    async exec(sql) {
      sqlite.exec(sql);
    },
  };
}

export const createEnv = (options) => ({ DB: createDb(options) });

export async function loginAs(env, userId) {
  const { token } = await createSession(env.DB, userId);
  return `${SESSION_COOKIE}=${token}`;
}

// Pages Functions handler'ını gerçek bir Request ile çağırır, JSON gövdesini döndürür.
export async function callApi(handler, env, body, { cookie, method = body ? 'POST' : 'GET', path = '/api/test' } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  const request = new Request(`http://localhost${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const res = await handler({ request, env, params: {}, data: {} });
  return { status: res.status, headers: res.headers, body: await res.json() };
}

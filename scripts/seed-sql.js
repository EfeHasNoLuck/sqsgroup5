// seed.js demo verisini D1'e yüklenecek INSERT komutlarına çevirir.
// Hem `npm run db:seed` (scripts/seed-d1.mjs) hem de sunucu testleri bunu kullanır,
// böylece D1'deki demo verisi tarayıcıdaki demoyla aynı olur.

import { createSeed } from '../public/src/core/seed.js';
import { toRow } from '../functions/_lib/db.js';

const TABLES = ['users', 'listings', 'offers', 'meetups', 'ratings', 'reports', 'favorites', 'notifications'];

function literal(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? '1' : '0';
  return `'${String(value).replaceAll("'", "''")}'`;
}

export function seedSql(seed = createSeed()) {
  const lines = [...TABLES, 'sessions', 'pending_registrations'].map((t) => `DELETE FROM ${t};`);
  for (const table of TABLES) {
    for (const item of seed[table]) {
      const row = toRow(table, item);
      const cols = Object.keys(row);
      lines.push(`INSERT INTO ${table} (${cols.map((c) => `"${c}"`).join(', ')}) VALUES (${cols.map((c) => literal(row[c])).join(', ')});`);
    }
  }
  return lines.join('\n') + '\n';
}

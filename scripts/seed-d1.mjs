// D1 veritabanını demo verisiyle doldurur (önce tabloları boşaltır).
//   npm run db:seed            → yerel D1 (wrangler pages dev'in kullandığı)
//   npm run db:seed -- --remote → Cloudflare'deki D1 (dikkat: canlı veriyi siler)

import { writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { seedSql } from './seed-sql.js';

const remote = process.argv.includes('--remote');
mkdirSync('.wrangler', { recursive: true });
const file = '.wrangler/seed.sql';
writeFileSync(file, seedSql());
execSync(`npx wrangler d1 execute DB ${remote ? '--remote' : '--local'} --file ${file} --yes`, { stdio: 'inherit' });
console.log(`Demo verisi ${remote ? 'Cloudflare D1' : 'yerel D1'} veritabanına yüklendi.`);

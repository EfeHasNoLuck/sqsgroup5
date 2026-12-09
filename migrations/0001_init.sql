-- Kampüs Pazarı D1 şeması (tüm tablolar).
-- Sütun adları public/src/core/seed.js alanlarıyla birebir aynıdır; böylece `SELECT *`
-- satırları arayüzün beklediği nesnelere çok yakın gelir. Dönüşümler functions/_lib/db.js
-- içindeki `fromRow` / `toRow` ile yapılır:
--   * JSON sütunlar: users.availability, listings.images, offers.history (metin olarak saklanır)
--   * reports.target  → targetType, targetId, targetOwnerId sütunlarına açılır
--   * notifications.read → 0/1
-- Zamanlar epoch milisaniye (INTEGER). Yabancı anahtar zorlaması yok (demo, sade).

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL DEFAULT '',
  salt TEXT NOT NULL,
  passwordHash TEXT NOT NULL,
  availability TEXT NOT NULL DEFAULT '[]',
  role TEXT NOT NULL DEFAULT 'user',          -- user | moderator
  status TEXT NOT NULL DEFAULT 'active',      -- active | banned
  failedLogins INTEGER NOT NULL DEFAULT 0,
  lockedUntil INTEGER
);

-- UC1: doğrulama kodu bekleyen kayıtlar (seed: pending = {})
CREATE TABLE pending_registrations (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  salt TEXT NOT NULL,
  passwordHash TEXT NOT NULL,
  code TEXT NOT NULL,
  expiresAt INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0
);

-- UC1: oturumlar (HttpOnly cookie içindeki rastgele token)
CREATE TABLE sessions (
  token TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  createdAt INTEGER NOT NULL,
  expiresAt INTEGER NOT NULL
);
CREATE INDEX idx_sessions_user ON sessions(userId);

-- UC2 / UC3
CREATE TABLE listings (
  id TEXT PRIMARY KEY,
  sellerId TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  condition TEXT NOT NULL,
  price INTEGER NOT NULL,
  description TEXT NOT NULL,
  images TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'active',      -- active | sold | deleted | removed
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,
  soldAt INTEGER,
  buyerId TEXT
);
CREATE INDEX idx_listings_seller ON listings(sellerId);

-- UC4
CREATE TABLE offers (
  id TEXT PRIMARY KEY,
  listingId TEXT NOT NULL,
  sellerId TEXT NOT NULL,
  buyerId TEXT NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL,                       -- pending | countered | accepted | rejected | withdrawn | expired
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,
  expiresAt INTEGER NOT NULL,
  history TEXT NOT NULL DEFAULT '[]'
);
CREATE INDEX idx_offers_listing ON offers(listingId);

-- Kampüste buluşma (müsaitlik users.availability içinde)
CREATE TABLE meetups (
  id TEXT PRIMARY KEY,
  offerId TEXT NOT NULL,
  listingId TEXT NOT NULL,
  buyerId TEXT NOT NULL,
  sellerId TEXT NOT NULL,
  pointId TEXT NOT NULL,
  start INTEGER NOT NULL,
  "end" INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned',     -- planned | completed | cancelled
  createdAt INTEGER NOT NULL
);

-- UC5
CREATE TABLE ratings (
  offerId TEXT NOT NULL,
  raterId TEXT NOT NULL,
  rateeId TEXT NOT NULL,
  score INTEGER NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (offerId, raterId)
);

-- UC6 (oluşturma: Efe) ve UC7 (karar: Hüseyin) aynı tabloyu kullanır.
-- seed.js'teki target: { type, id, ownerId } burada üç sütundur.
CREATE TABLE reports (
  id TEXT PRIMARY KEY,
  reporterId TEXT NOT NULL,
  targetType TEXT NOT NULL,                   -- listing | user
  targetId TEXT NOT NULL,
  targetOwnerId TEXT NOT NULL,                -- ilan sahibi; kullanıcı raporunda targetId ile aynı
  reason TEXT NOT NULL,                       -- spam | uygunsuz | dolandiricilik
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',        -- open | closed
  createdAt INTEGER NOT NULL,
  decision TEXT,                              -- remove_listing | warn_user | ban_user | dismiss
  decidedBy TEXT,
  decidedAt INTEGER
);
CREATE INDEX idx_reports_reporter ON reports(reporterId, createdAt);
CREATE INDEX idx_reports_status ON reports(status);

-- UC8
CREATE TABLE favorites (
  userId TEXT NOT NULL,
  listingId TEXT NOT NULL,
  PRIMARY KEY (userId, listingId)
);

CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  text TEXT NOT NULL,
  link TEXT NOT NULL DEFAULT '#/hesabim',
  read INTEGER NOT NULL DEFAULT 0,
  at INTEGER NOT NULL
);
CREATE INDEX idx_notifications_user ON notifications(userId, at);

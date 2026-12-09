# Sunucu: nasıl bağlanır (Cloudflare Pages Functions + D1)

**Yerelde çalıştırma** (ilk sefer: `npm install`, `npm run db:migrate`, `npm run db:seed`):
`npm run dev:api` → http://localhost:8788 (sunucu modu). `npm run dev` hâlâ sunucusuz yerel demoyu açar.

1. Uç nokta dosyası: `functions/api/<alan>.js`, tek bir `POST /api/<alan>` ve `{ action, ...veri }` gövdesi:
   `export const onRequestPost = actions({ olustur: async ({ request, env }, body) => { ... return ok({ ... }); } })`
2. Yetki: `const me = await requireUser(request, env)` (401), moderatör için `requireRole(request, env, 'moderator')` (403). Hata için `throw new HttpError(400, 'mesaj')`.
3. Kurallar kopyalanmaz: `import { validateReport } from '../../public/src/domain/trust.js'` ile aynı saf fonksiyonu sunucuda çağır.
4. D1: `first / all / run(env.DB, sql, ...params)`, `insert(env.DB, 'tablo', nesne)`, `update(env.DB, 'tablo', id, alanlar)`, `getById`. JSON sütunları ve `reports.target` dönüşümünü `toRow/fromRow` kendisi yapar. Bildirim: `notify(env.DB, userId, metin, link)`.
5. İstemci (`services.js` içinde yalnızca kendi UC fonksiyonun), yerel kodun üstüne bir satır:
   `if (store.isServer()) return store.remote(api.call('<alan>', '<action>', { ... }));`
   `store.remote` başarıda `/api/state`'i yeniden okur, ekran kendiliğinden yenilenir. Okuma fonksiyonları değişmez.
6. Bu satırdan sonra fonksiyon `async` olur: onu çağıran görünümde `await svc.x(...)` yaz (olay dinleyicisini `async` yap).
7. Görünmesi gereken yeni veri varsa `functions/api/state.js` içindeki `buildState`'e ekle (kişiye özel veriyi süz).
8. Test: `tests/helpers/d1.js` → `createEnv()` (bellekte şema + demo verisi), `loginAs(env, 'u1')`, `callApi(onRequestPost, env, { action }, { cookie })`. En az yetki ihlali + geçersiz girdi + normal akış. Örnek: `tests/api-infra.test.js`. Node ≥ 22.13 gerekir (`node:sqlite`).
9. Şema eksikse `migrations/0002_<ne>.sql` ile küçük bir PR aç; `0001` değiştirilmez.
10. Canlı sitede (`sqsgroup5.pages.dev`) D1 bağlı ama tablolar boş, bu yüzden site yerel demo modunda kalır. Uzak D1'e şema + veri (`wrangler d1 migrations apply DB --remote`, `npm run db:seed -- --remote`) tüm UC'ler bağlanınca #19'da yüklenir.

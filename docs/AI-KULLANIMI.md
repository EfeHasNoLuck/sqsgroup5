# AI kullanım kaydı (DIR beyanı için)

Ders kuralı gereği her AI kullanımı tarih, araç, amaç ve çıktı ile kaydedilir. DIR formundaki beyanlar bu kayıttan yazılır.
Ekip üyeleri kendi kullanımlarını bu tabloya ekler.

| Tarih | Araç | Amaç | Çıktı | İnsan katkısı ve kontrol |
| --- | --- | --- | --- | --- |
| 2026-11-25 | Claude (Claude Code) | Phase 3 demosunun mimarisi, kodu, birim testleri ve dokümantasyonu | `public/`, `tests/`, `docs/ARCHITECTURE.md`, README | Kapsam, use case'ler ve kurallar Phase 1–2 dokümanımızdan alındı. Akışlar tarayıcıda elle denendi, testler çalıştırıldı. Code review ile iyileştirmeler yapıldı. |
| 2026-11-25 | Claude (Claude Code) | Kampüs krokisi (ilk taslakta OpenStreetMap referansı) ve sürükle-bırak kroki düzenleyicisi | `data/campus-map.js`, `views/campus-map.js`, `views/map-editor.js` | Son yerleşimi ekip üyesi tarif etti; ince ayar düzenleyicide ekip tarafından yapılıyor. |
| 2026-11-25 | OpenAI GPT (Codex CLI, görsel üretimi) | Demo ilanları için ürün fotoğrafları ve ana sayfa görseli | `public/assets/img/*.webp` | Stil ve içerik tarifi ekip tarafından verildi. Görseller kontrol edildi ve web için küçültüldü. |
| 2026-12-09 | Claude (Claude Code) | Kalite ölçüm aracı (kapsam + McCabe raporu) ve en karmaşık fonksiyonların yorumu | `scripts/quality.mjs`, `docs/test/OLCUM.md`, README bölümü | Eşikler ve kapsam issue #20'den alındı. Komut elle koşuldu, çıktı ve yorum Hüseyin tarafından kontrol edilecek. |
| 2026-12-09 | Claude (Claude Code, Opus) | #1 sunucu altyapısı: D1 şeması, `_lib/db.js`, `_lib/auth.js`, `/api/state`, demo girişi, istemci bağlantısı, test yardımcısı, CI | `migrations/`, `functions/`, `core/api.js`, `core/store.js`, `scripts/seed-*.js`, `tests/api-infra.test.js`, `docs/SUNUCU.md` | Bağlantı yolu (açılışta durumu çek, yazınca yenile; sunucu yoksa yerel demo) ekip içinde seçildi. Testler çalıştırıldı; `wrangler pages dev` ile tarayıcıda giriş/yenileme/çıkış ve sunucusuz mod elle denendi. |
| 2026-12-09 | Claude (Claude Code, Opus) | #3 UC6 sunucu: rapor oluşturma ve kendi raporlarım, kurallar domain'deki `validateReport` ile, hedef sahibi sunucuda bulunuyor, moderatör bildirimi; istemci bağlantısı ve testler | `functions/api/reports.js`, `services.js` (`report`), `views/flows.js`, `tests/api-reports.test.js` | Kurallar ve tablo şekli ekipte belirlendi. Testler çalıştırıldı; `wrangler pages dev` ile Ayşe olarak ilan raporlama, ikinci raporun reddi ve moderatörün kuyruğu tarayıcıda elle denendi. |
| 2026-12-09 | Claude (Claude Code, Opus) | #2 UC1 sunucu: kayıt, doğrulama kodu, şifreli giriş, D1'de kilit, askıya alınan hesap, güvenli `next`; B1 (hesap varlığı sızıntısı) düzeltmesi | `functions/api/auth.js`, `domain/auth.js` (ortak mesajlar, `safeNextPath`), `services.js` UC1 fonksiyonları, `views/auth.js`, `tests/api-auth.test.js` | Kapsam ve B1 bulgusu ekipten (PR #22). `npm test` çalıştırıldı; `wrangler pages dev` ile kayıt → kod → doğrulama → çıkış → giriş ve 5 hatalı girişte kilit (localStorage temizlense de sürüyor) tarayıcıda denendi; yerel mod da denendi. |
| 2026-12-09 | Claude Code (Claude Opus) | Issue #4: UC1 ve UC6 için kara kutu senaryolarını tarayıcıda koşmak, eksik dallar için birim testi yazmak, lizard ile McCabe analizi | `docs/test/efe.md`, `tests/uc1-uc6-kapsam.test.js` | Senaryolar ve sonuçlar PR incelemesinde Efe ve Bera tarafından kontrol edilecek. Kapsam ve lizard çıktısı `npm run test:coverage` ve `lizard` ile yeniden üretilebilir. Kullanıcı testi bölümü Efe tarafından takım dışı bir kişiyle yapılıp doldurulacak. Bulunan hata (B1) Efe onayladıktan sonra #24 olarak açıldı. |
| 2026-12-09 | Claude (Claude Code, Opus) | #5 Efe'nin DIR beyanı ve rapor bölümü taslağı | `docs/dir/efe.md`, `docs/rapor/efe.md` | Taslak PR'lar, test belgesi ve bu tablodan derlendi; Efe okuyup kendi gözlemlerine göre düzeltti. |

DIR formunda "D" (Design), "I" (Implementation) ve "R" (Review) aşamaları için örnek:

* **Design:** Katmanlı mimari ve teklif durum makinesi önerisi AI ile tartışıldı; nihai karar ekipte.
* **Implementation:** Kod AI desteğiyle yazıldı, her modül ilgili use case sahibinin incelemesinden geçecek.
* **Review:** AI tarafından üretilen kod, PR incelemesi ve birim testleriyle doğrulandı.

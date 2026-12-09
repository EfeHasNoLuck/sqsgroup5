# AI kullanım kaydı (DIR beyanı için)

Ders kuralı gereği her AI kullanımı tarih, araç, amaç ve çıktı ile kaydedilir. DIR formundaki beyanlar bu kayıttan yazılır.
Ekip üyeleri kendi kullanımlarını bu tabloya ekler.

| Tarih | Araç | Amaç | Çıktı | İnsan katkısı ve kontrol |
| --- | --- | --- | --- | --- |
| 2026-11-25 | Claude (Claude Code) | Phase 3 demosunun mimarisi, kodu, birim testleri ve dokümantasyonu | `public/`, `tests/`, `docs/ARCHITECTURE.md`, README | Kapsam, use case'ler ve kurallar Phase 1–2 dokümanımızdan alındı. Akışlar tarayıcıda elle denendi, testler çalıştırıldı. Code review ile iyileştirmeler yapıldı. |
| 2026-11-25 | Claude (Claude Code) | Kampüs krokisi (ilk taslakta OpenStreetMap referansı) ve sürükle-bırak kroki düzenleyicisi | `data/campus-map.js`, `views/campus-map.js`, `views/map-editor.js` | Son yerleşimi ekip üyesi tarif etti; ince ayar düzenleyicide ekip tarafından yapılıyor. |
| 2026-11-25 | OpenAI GPT (Codex CLI, görsel üretimi) | Demo ilanları için ürün fotoğrafları ve ana sayfa görseli | `public/assets/img/*.webp` | Stil ve içerik tarifi ekip tarafından verildi. Görseller kontrol edildi ve web için küçültüldü. |
| 2026-12-09 | Claude (Claude Code, Opus) | #1 sunucu altyapısı: D1 şeması, `_lib/db.js`, `_lib/auth.js`, `/api/state`, demo girişi, istemci bağlantısı, test yardımcısı, CI | `migrations/`, `functions/`, `core/api.js`, `core/store.js`, `scripts/seed-*.js`, `tests/api-infra.test.js`, `docs/SUNUCU.md` | Bağlantı yolu (açılışta durumu çek, yazınca yenile; sunucu yoksa yerel demo) ekip içinde seçildi. Testler çalıştırıldı; `wrangler pages dev` ile tarayıcıda giriş/yenileme/çıkış ve sunucusuz mod elle denendi. |
| 2026-12-09 | Claude (Claude Code, Sonnet) | #17 UC7/UC8 sunucu: moderasyon kararı, favoriler, bildirimler uç noktaları ve `services.js` bağlaması | `functions/api/moderation.js`, `favorites.js`, `notifications.js`, `tests/api-moderation.test.js` | Kurallar `domain/trust.js`'ten import edildi, kopyalanmadı. Testler çalıştırıldı (`npm test`); tarayıcıda iki oturumla akış elle denenecek (PR açıklaması). |
| 2026-12-09 | Claude (Claude Code, Sonnet) | #18 UC7/UC8 test raporu: kara kutu senaryoları, dal kapsamı, McCabe (lizard) | `docs/test/huseyin.md` | Senaryolar `dev:api` sunucu modunda tarayıcıda (masaüstü ve 375 px) ve sunucuya doğrudan istekle koşuldu; sonuçlar bu koşulardan yazıldı, koşulamayanlar "Koşulamadı" bırakıldı. Kullanıcı testi bölümü insan tarafından yapılacak. |

DIR formunda "D" (Design), "I" (Implementation) ve "R" (Review) aşamaları için örnek:

* **Design:** Katmanlı mimari ve teklif durum makinesi önerisi AI ile tartışıldı; nihai karar ekipte.
* **Implementation:** Kod AI desteğiyle yazıldı, her modül ilgili use case sahibinin incelemesinden geçecek.
* **Review:** AI tarafından üretilen kod, PR incelemesi ve birim testleriyle doğrulandı.

# DIR Beyanı – Ahmed Hamza Kerman

**Proje:** Kampüs Pazarı (SWE401 Grup 5) · **Rol:** Project Lead / Scrum Master  
**GitHub:** `@Hamza-Kerman` · **Issue:** #10  
**Kapsam:** UC4 (Teklifler), Kampüste Buluşma, UC5 (Satıldı + Puanlama), Phase 2 Belgeleri, Final Rapor ve Hüseyin'in PR İncelemeleri.

> Ders kuralı gereği tüm AI destekli çalışmalar tarih, kullanılan araç/model, amaç ve insan kontrolü ile aşağıda D (Design), I (Implementation) ve R (Review) aşamalarına ayrılmış olarak beyan edilmiştir. Genel tablo: `docs/AI-KULLANIMI.md`.

## Görev Bazlı DIR Tablosu

| Tarih | Görev / Issue | Aşama (D/I/R) | Kullanılan Araç / Model | Ne Yapıldı? | İnsan Katkısı ve Doğrulama |
| --- | --- | :---: | --- | --- | --- |
| 2026-12-09 | `#6` UC4, UC5 ve buluşma sunucu (PR `#33`) | **D, I, R** | Google Antigravity (Gemini) | `functions/api/offers.js`, `meetups.js`, `ratings.js`, `state.js` 48 saat süre dolumu, `services.js` ve `views/` bağlantısı, `tests/api-offers-meetups-ratings.test.js` yazıldı. | Domain kurallarının (`offers.js`, `meetups.js`, `trust.js`) kopyalanmadan çağrılması doğrulandı; `npm test` (94/94), `test:coverage` (%92.8–100) ve `lizard` (CCN ≤ 9) çıktıları incelendi; Efe (`@EfeHasNoLuck`) akran incelemesiyle onaylayıp `main`'e birleştirdi. |
| 2026-12-10 | `#7` UC4, UC5 ve buluşma test raporu | **D, I, R** | Google Antigravity (Gemini) + yerel `dev:api` tarayıcı | 22 kara kutu senaryosu (masaüstü + 375 px) canlı D1 sunucusunda koşuldu; 375 px taşma hatası `#34` olarak açıldı; `tests/uc4-uc5-kapsam.test.js` ile %100/%100 kapsam sağlandı; `transitionOffer` (11→8) ve `validateRating` (11→7) sadeleştirildi. | `npm test` (97/97), `test:coverage` ve `lizard` çıktıları ham komutla doğrulandı. Takım dışı 1 anonim gönüllüyle gerçek kullanıcı testi (Windows/Opera, 1–2 dk) Hamza tarafından bizzat yapılıp `docs/test/hamza.md` Bölüm 4'e eklendi. |
| 2026-12-10 | `#8` Phase 2 belgeleri | **D, I** | Google Antigravity (Gemini) | `docs/phase2/GEREKSINIMLER.md`, `KALITE-KAPILARI-VE-TEST-PLANI.md` ve `RISK-ANALIZI.md` hazırlandı. | Sınır değerleri `domain/config.js`, mimari kararlar `docs/ARCHITECTURE.md` ve kalite eşikleri `scripts/quality.mjs` ile birebir karşılaştırıldı; OWASP/NIST/KVKK kaynakları doğrulandı. |
| 2026-12-10 | `#9` Final rapor iskeleti | **D, I** | Google Antigravity (Gemini) | `docs/rapor/RAPOR.md` ders şablonuna uygun iskelet oluşturuldu ve ekip katkı tablosu/Phase 1–5 özeti dolduruldu. | Repodaki gerçek issue/PR/rapor sayılarıyla karşılaştırıldı; ekip üyelerinin kalan çıktıları birleşince son derleme ve PDF/DOCX dışa aktarımı Hamza tarafından kontrol edilecek. |
| 2026-12-09 – 2026-12-10 | Akran incelemeleri (PR `#27`, `#28`, `#29`, `#31`, `#32`) | **R** | İnsan + GitHub CI / tarayıcı kontrolü | Hüseyin'in kalite ölçüm aracı, UC7/UC8 sunucu, UC7/UC8 test raporu, canlı D1 deploy dokümanı ve DIR PR'ları CI yeşil olduktan sonra sırayla merge commit ile birleştirildi. | Çakışma görülen `#29` ve `#32`'de Hüseyin'in çakışmayı çözmesi beklendi; tüm CI kontrollerinin yeşil olduğu doğrulandıktan sonra merge commit ile birleştirildi. |
| 2026-12-10 | `#10` DIR beyanı ve rapor bölümü | **D, I** | Google Antigravity (Gemini) | `docs/dir/hamza.md` ve `docs/rapor/hamza.md` taslakları oluşturuldu. | Tüm metrikler, commit/PR numaraları ve eksik kalan kullanıcı testi notu Hamza tarafından kontrol edilerek onaylandı. |

## Özet Beyan

Bu projede yapay zekâ araçları (`Google Antigravity / Gemini`) kodlama, test üretimi, McCabe analizi ve dokümantasyon taslaklarında hızlandırıcı olarak kullanılmıştır. Tüm mimari sınırlar, iş kuralları, kabul ölçütleri, hata bildirimleri (`#34`), akran incelemeleri ve nihai teslim kararları insan sorumluluğunda doğrulanmıştır.

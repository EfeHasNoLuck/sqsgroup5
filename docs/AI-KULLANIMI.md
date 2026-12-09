# AI kullanım kaydı (DIR beyanı için)

Ders kuralı gereği her AI kullanımı tarih, araç, amaç ve çıktı ile kaydedilir. DIR formundaki beyanlar bu kayıttan yazılır.
Ekip üyeleri kendi kullanımlarını bu tabloya ekler.

| Tarih | Araç | Amaç | Çıktı | İnsan katkısı ve kontrol |
| --- | --- | --- | --- | --- |
| 2026-11-25 | Claude (Claude Code) | Phase 3 demosunun mimarisi, kodu, birim testleri ve dokümantasyonu | `public/`, `tests/`, `docs/ARCHITECTURE.md`, README | Kapsam, use case'ler ve kurallar Phase 1–2 dokümanımızdan alındı. Akışlar tarayıcıda elle denendi, testler çalıştırıldı. Code review ile iyileştirmeler yapıldı. |
| 2026-11-25 | Claude (Claude Code) | Kampüs krokisi (ilk taslakta OpenStreetMap referansı) ve sürükle-bırak kroki düzenleyicisi | `data/campus-map.js`, `views/campus-map.js`, `views/map-editor.js` | Son yerleşimi ekip üyesi tarif etti; ince ayar düzenleyicide ekip tarafından yapılıyor. |
| 2026-11-25 | OpenAI GPT (Codex CLI, görsel üretimi) | Demo ilanları için ürün fotoğrafları ve ana sayfa görseli | `public/assets/img/*.webp` | Stil ve içerik tarifi ekip tarafından verildi. Görseller kontrol edildi ve web için küçültüldü. |
| 2026-12-09 | Claude Code (Claude Opus) | Issue #4: UC1 ve UC6 için kara kutu senaryolarını tarayıcıda koşmak, eksik dallar için birim testi yazmak, lizard ile McCabe analizi | `docs/test/efe.md`, `tests/uc1-uc6-kapsam.test.js` | Senaryolar ve sonuçlar PR incelemesinde Efe ve Bera tarafından kontrol edilecek. Kapsam ve lizard çıktısı `npm run test:coverage` ve `lizard` ile yeniden üretilebilir. Kullanıcı testi bölümü Efe tarafından takım dışı bir kişiyle yapılıp doldurulacak. Bulunan hata (B1) issue olarak açılmadan önce Efe'nin onayına sunuldu. |

DIR formunda "D" (Design), "I" (Implementation) ve "R" (Review) aşamaları için örnek:

* **Design:** Katmanlı mimari ve teklif durum makinesi önerisi AI ile tartışıldı; nihai karar ekipte.
* **Implementation:** Kod AI desteğiyle yazıldı, her modül ilgili use case sahibinin incelemesinden geçecek.
* **Review:** AI tarafından üretilen kod, PR incelemesi ve birim testleriyle doğrulandı.

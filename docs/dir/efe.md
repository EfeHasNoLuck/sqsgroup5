# DIR beyanı: Efe

Bu projede kullandığım AI araçları ve her görevdeki rolleri. Kayıtların özeti `docs/AI-KULLANIMI.md` tablosunda.
Araç ve model her görevin altında yazılı. 2026-12-09 görevlerinde Claude Code (Anthropic) ile Claude Opus kullanıldı ve her görev ayrı bir Claude Code oturumunda yürütüldü; 2026-11-25 görevlerinde model kaydı tutulmadı. PR'lar ekipteki inceleme halkasına göre Bera tarafından incelendi ve merge edildi.

## 1. Phase 3 demosu ve kampüs krokisi (2026-11-25)

Araç: Claude Code (model kaydı yok); demo görselleri için OpenAI Codex CLI.

* **Design:** Phase 1–2 dokümanındaki use case'leri (UC1–UC8) ve kuralları verdim. Katmanlı yapıyı (`domain/` saf kurallar, `services.js`, `views/`) ve teklif durum makinesini AI önerdi. Demonun Django yerine statik vanilla JS olması kararı ekipte verildi ve `docs/ARCHITECTURE.md`'ye yazıldı.
* **Implementation:** Kodun, birim testlerinin ve dokümantasyonun ilk hali AI tarafından yazıldı. Kroki yerleşimini ben tarif ettim, ince ayarı düzenleyicide ekip yaptı. Demo görselleri OpenAI Codex CLI ile üretildi.
* **Review:** Akışları tarayıcıda elle denedim, `npm test` çalıştırıldı, Cloudflare Pages'e yayınlandı.

## 2. #1 Sunucu altyapısı (2026-12-09, PR #23)

* **Design:** Issue #1'deki kapsamı verdim. İstemci bağlantı yolunu AI önerdi: açılışta `/api/state` ile durumu çek, yazınca sunucuya gönder ve yenile; sunucu yoksa eski localStorage demosu çalışsın (canlı site bozulmasın). Her alan için tek dosya ve `{ action }` gövdesi, test için `node:sqlite` üzerinde D1 taklidi de AI önerisi. İşleri paralel oturumlara bölme ve sırayı (#1 → #2/#3/#4 → #5) birlikte belirledik.
* **Implementation:** Şema, `_lib/db.js`, `_lib/auth.js`, `/api/state`, demo girişi, `core/api.js`, `store.js` değişikliği, seed betikleri, CI ve `docs/SUNUCU.md` AI tarafından yazıldı. Cloudflare'de D1 veritabanı (`sqsgroup5-db`) benim hesabımda oluşturuldu.
* **Review:** 54/54 test geçti, CI yeşil. `wrangler pages dev` ile tarayıcıda demo girişi, yenilemede oturumun sürmesi ve çıkış; ayrıca sunucusuz mod denendi. PR'ı Bera inceledi.

## 3. #4 UC1 ve UC6 testleri (2026-12-09, PR #22)

* **Design:** Test türleri ve eşikler issue #4'ten geldi (UC başına en az 6 senaryo, dal kapsamı ≥ %90, lizard). Senaryo seçimini AI yaptı.
* **Implementation:** 22 kara kutu senaryosu tarayıcıda (375 px dahil) AI tarafından koşuldu. Eksik dallar için 8 birim testi yazıldı. Lizard çıktısı ve yorumu da AI'dan.
* **Review:** Senaryo tablosunu ve bulunan hatayı (B1) kontrol ettim, hatanın issue olarak açılmasını onayladım (#24). Kapsam `npm run test:coverage` ile yeniden üretilebilir. Kullanıcı testini takım dışı bir katılımcıyla canlı sitede ben yaptım (iPhone 15; kayıt, ilan açma ve ilan bildirme sorunsuz). Gözlemi ben aktardım, AI yalnızca `docs/test/efe.md` bölüm 4'e düzenledi.

## 4. #2 UC1 sunucu (2026-12-09, PR #26)

* **Design:** Gereksinimler issue #2'den (PBKDF2, 10 dk/5 deneme kod, 15 dk kilit, güvenli `next`). B1'in bu işte düzeltilmesine karar verdik.
* **Implementation:** Kayıt, kod, doğrulama, şifreli giriş, D1'de kilit, askıya alınan hesap kontrolü ve B1 düzeltmesi (olmayan hesap ve yanlış şifre için aynı mesaj, aynı durum kodu, aynı süre) AI tarafından yazıldı. Kurallar `domain/auth.js`'ten import edildi, kopyalanmadı.
* **Review:** 7 yeni sunucu testi (normal akış, geçersiz girdi, yetki ihlali, B1, istekler arasında süren kilit). Tarayıcıda kayıt → kod → doğrulama → çıkış → giriş ve 5 hatalı girişte kilit denendi. 375 px kontrolü yapılmadı (arayüz düzeni değişmedi). PR'ı Bera inceledi, #24 kapatıldı.

## 5. #3 UC6 sunucu (2026-12-09, PR #25)

* **Design:** Kurallar `domain/trust.js` → `validateReport` (neden zorunlu, kendi ilanı yok, tekrar yok, günde 5). Hedefin sahibini istemciden almak yerine sunucunun bulması AI önerisi (sahte `ownerId` ile kuralı aşmayı önler).
* **Implementation:** `functions/api/reports.js`, `services.js` içindeki `report` bağlantısı ve moderatör bildirimi AI tarafından yazıldı.
* **Review:** Sunucu testleri (401, geçersiz neden, kendi ilanı, tekrar, 6. rapor, sahte `ownerId`, normal akış) geçti. Tarayıcıda Ayşe olarak raporlama, ikinci raporun reddi ve moderatör kuyruğu denendi. PR'ı Bera inceledi.

## 6. #5 Bu beyan ve rapor bölümü (2026-12-09)

* **Design / Implementation:** Taslak, PR'lar, test belgesi ve AI kayıt tablosundan AI tarafından derlendi.
* **Review:** Metni okudum ve onayladım. Bera'nın PR incelemesinde bulduğu tutarsızlıklar (McCabe ifadesinin kapsamı, bu bölümdeki kip, araç/model başlığı, güncel olmayan test sayısı) düzeltildi.

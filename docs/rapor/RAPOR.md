# Kampüs Pazarı – SWE401 Final Proje Raporu

**Ders:** SWE401 Yazılım Kalite Standartları (SQS) · **Üniversite:** İstanbul Sağlık ve Teknoloji Üniversitesi (İSTÜN)  
**Grup:** Grup 5 · **Depo:** https://github.com/EfeHasNoLuck/sqsgroup5 · **Canlı Demo:** https://sqsgroup5.pages.dev  
**Sayfa Sınırı:** En fazla **20 sayfa** (kaynakça dahil; ekler hariç/uygun ölçüde).

> **Durum Notu (İskelet – Issue #9):** Bu belge final rapor iskeletidir. Bölüm 1–3 ve mevcut test/metrik bulguları doldurulmuştur; `[EKLENECEK]` işaretli alanlar ekip üyelerinin kalan test raporları (`bera.md`, `arayuz.md`), kullanıcı testleri, son `npm run quality` çıktısı ve DIR dosyaları (`docs/dir/*.md`) birleşince tamamlanıp tek PDF/DOCX olarak dışa aktarılacaktır.

---

## 1. Ekip Üyeleri ve Katkılar (Team Members and Contributions)

| Üye | GitHub | Rol | Sorumlu UC'ler | Tamamlanan / Aktif Issue ve PR'lar |
| --- | --- | --- | --- | --- |
| **Ahmed Hamza Kerman** | `@Hamza-Kerman` | Project Lead / Scrum Master | UC4 Teklif, Kampüste Buluşma, UC5 Satıldı + Puan | `#6` (PR `#33` merge), `#7` (test/kapsam/McCabe + `#34`), `#8` (Phase 2), `#9` (final rapor), `#10` (DIR); Hüseyin'in PR `#27`, `#28`, `#29`, `#31`, `#32` inceleme ve merge |
| **Efe Saygılı** | `@EfeHasNoLuck` | Backend Lead · Güvenlik | UC1 Kayıt/Giriş, UC6 Raporlama | `#1` (PR `#23`), `#2` (PR `#26`), `#3` (PR `#25`), `#4` (PR `#22` + `#24`), `#5` (DIR); Hamza'nın PR `#33` inceleme ve merge |
| **Bera Çevik** | `@beracvk` | Frontend & UX Lead | UC2 İlan, UC3 Arama/Filtre, UI/Mobil | `#11`, `#12`, `#13`, `#14`, `#15`, `#16`, `#34` *(PR'lar birleştikçe güncellenecek)* |
| **Hüseyin Can Çaltı** | `@huseyincancalti` | QA Lead | UC7 Moderasyon, UC8 Favoriler, Kalite Aracı, Deploy | `#20` (PR `#27`), `#17` (PR `#28`), `#18` (PR `#29`), `#19` (PR `#31`), `#21` (PR `#32`) |

*Üye bazlı ~1 sayfalık katkı özetleri `docs/rapor/<ad>.md` dosyalarından derlenir:*
- `docs/rapor/hamza.md` *(Issue `#10`)*
- `docs/rapor/efe.md` *(Issue `#5` – `[EKLENECEK]`)*
- `docs/rapor/bera.md` *(Issue `#16` – `[EKLENECEK]`)*
- `docs/rapor/huseyin.md` *(PR `#32` ile eklendi – birleştirme aşamasında özetlenecek)*

---

## 2. Phase 1 – Proje Kapsamı ve Temel Mimari Kararlar

- **Problem ve Amaç:** İSTÜN öğrencilerinin ders kitabı, laboratuvar önlüğü, elektronik ve yurt eşyalarını yalnızca üniversite içi doğrulanmış öğrenciler arasında, **ödeme ve kargo aracılığı olmadan**, kampüsteki güvenli ortak alanlarda yüz yüze takas/satış yapabilmesini sağlamak.
- **Kapsam Sınırları:** Ödeme altyapısı, kargo takibi ve gerçek e-posta gönderimi kapsam dışıdır (doğrulama kodu demoda ekranda gösterilir).
- **Katmanlı Mimari (`docs/ARCHITECTURE.md`):**
  - `public/src/domain/` – DOM ve depolamadan tamamen bağımsız saf iş kuralları (birim testi + McCabe ölçüm katmanı).
  - `public/src/services.js` – Arayüzün tek giriş noktası; tek tip `{ ok, error }` sözleşmesi.
  - `public/src/core/store.js` & `api.js` – Repository deseni: sunucu varsa Cloudflare Pages Functions + D1 (`server` modu), yoksa `localStorage` (`local` demo modu).
  - `functions/api/*` + `migrations/0001_init.sql` – Sunucu uç noktaları; aynı saf `domain/*` fonksiyonlarını doğrudan import ederek kural tekrarını önler.
- **Teknoloji Seçimi:** Bağımlılıksız Vanilla JS (ES modülleri), Node.js `node:test` + `node:sqlite`, Cloudflare Pages Functions + D1.

---

## 3. Phase 2 – Gereksinimler, Kalite Kapıları, Test Planı ve Risk Analizi

*Ayrıntılı kaynaklar: `docs/phase2/GEREKSINIMLER.md`, `docs/phase2/KALITE-KAPILARI-VE-TEST-PLANI.md`, `docs/phase2/RISK-ANALIZI.md` (Issue `#8`).*

- **Gereksinimler (UC1–UC8 + Kampüste Buluşma):** 8 ana kullanım senaryosu ve Phase 1'e göre eklenen kampüs buluşma akışı, çift yönlü teklif durum makinesi (48 saat kuralı), merkezi sınır değerleri (`domain/config.js`) ve sunucu tarafı yetki doğrulaması tanımlandı.
- **Ölçülebilir Kalite Kapıları:** `npm test` %100 geçer, `domain/` ve `functions/` satır ve dal kapsamı **≥ %90**, fonksiyon başına McCabe **CCN ≤ 10**, 0 açık kritik hata, her PR'da zorunlu akran incelemesi ve yeşil CI.
- **Güvenlik ve KVKK Risk Analizi:** Ödeme/IBAN/TCKN/GPS toplanmaz (veri minimizasyonu); PBKDF2-SHA256, HttpOnly/SameSite çerez, otomatik XSS escape, `'unsafe-inline'` olmayan CSP, EXIF temizleme, sunucu tarafı rol/sahiplik kontrolleri ve 5 kalabalık Sütlüce kampüs noktası kısıtı uygulanır.

---

## 4. Phase 3 – Uygulama ve Güvenlik Tasarımı (Implementation)

- **Sunucu ve Veritabanı (`migrations/0001_init.sql`):** 10 tablo (`users`, `pending_registrations`, `sessions`, `listings`, `offers`, `meetups`, `ratings`, `reports`, `favorites`, `notifications`), `functions/_lib/db.js` ve `functions/_lib/auth.js` ortak altyapısı.
- **Use Case Modülleri:**
  - UC1 & UC6 (`auth.js`, `reports.js`) – Efe
  - UC2 & UC3 (`listings.js`) – Bera
  - UC4, Buluşma & UC5 (`offers.js`, `meetups.js`, `ratings.js`, `state.js`) – Hamza
  - UC7 & UC8 (`moderation.js`, `favorites.js`, `notifications.js`) – Hüseyin
- **Phase 2'ye Göre Uygulama İyileştirmeleri:** Haftalık müsaitlik tablosundan 30 dk slot üretimi ve sunucuda çakışma/ana giriş engeli; `GET /api/state` okumasında 48 saatlik teklif süre dolumu; atomic `D1 batch` işlemleri.

---

## 5. Phase 4 – Doğrulama, Testler, Kapsam, McCabe ve Yayınlama

*Kaynaklar: `docs/test/efe.md`, `docs/test/huseyin.md`, `docs/test/hamza.md`, `docs/test/bera.md` (`[EKLENECEK]`), `docs/test/arayuz.md` (`[EKLENECEK]`), `docs/test/OLCUM.md`, `docs/test/deploy.md`.*

### 5.1 Otomatik Test ve Kapsam Özeti
- `[SON BİRLEŞTİRME]` Tüm PR'lar `main`'e birleştikten sonra son `npm run quality` çıktısı (`docs/test/OLCUM.md`) buraya tablo olarak eklenecektir.
- Mevcut ara durum (UC1, UC2/UC3, UC4/UC5, UC6, UC7/UC8): `domain/auth.js`, `offers.js`, `meetups.js`, `trust.js` %100 satır ve %100 dal kapsamına ulaştı; `functions/api/*` modülleri %92–100 dal kapsamında.

### 5.2 Kara Kutu ve Kullanıcı Testleri
- **Efe (`docs/test/efe.md`):** UC1 (11/12 geçti, B1 `#24` yakalandı ve `#2`'de düzeltildi), UC6 (10/10 geçti). Kullanıcı testi: `[EKLENECEK]`.
- **Hüseyin (`docs/test/huseyin.md`):** UC7 (17/18 geçti, 1 koşulamadı), UC8 (14/14 geçti). Kullanıcı testi: `[EKLENECEK]`.
- **Hamza (`docs/test/hamza.md`):** UC4 + Buluşma + UC5 (21/22 geçti, 375 px mobil taşma hatası B2 `#34` yakalandı). Kullanıcı testi: `[EKLENECEK]`.
- **Bera (`docs/test/bera.md` & `arayuz.md`):** `[EKLENECEK]`.

### 5.3 McCabe Çevrimsel Karmaşıklık Analizi (`lizard`)
- `transitionOffer` (`offers.js`: 11 → 8) ve `validateRating` (`trust.js`: 11 → 7) sadeleştirilerek eşik (≤ 10) altına indirildi.
- `moderation.js` → `decide` (CCN 11) ve `listings.js` (`validateListing` 17, `filterListings` 16) yorumları son `docs/test/OLCUM.md` çıktısıyla kesinleştirilecek.

### 5.4 Canlı Yayın ve Duman Testi (`docs/test/deploy.md`)
- Canlı adres: https://sqsgroup5.pages.dev (Cloudflare Pages + D1). Uzak D1 şema/seed yüklemesi sonrası canlı duman testi sonuçları `[EKLENECEK]`.

---

## 6. Phase 5 – Kalite Sorunları, Hata Takibi ve Çıkarılan Dersler

### 6.1 Yakalanan Hatalar
| No | Issue | Bulunduğu Test | Özet | Durum |
| --- | --- | --- | --- | --- |
| B1 | `#24` | `docs/test/efe.md` (T1-09) | Hatalı giriş mesajı kalan deneme sayısını göstererek hesabın kayıtlı olup olmadığını sızdırıyordu | `#2` (PR `#26`) içinde sabit genel mesajla düzeltildi |
| B2 | `#34` | `docs/test/hamza.md` (T4-08) | 375 px mobil görünümde `#/ilan/l1` `.offer-box` yatay taşıyor (`right=415px`) | Açık (`beracvk` atandı) |

### 6.2 Çıkarılan Dersler
1. **Kara kutu testinin değeri:** Birim testleri %100 geçse bile B1 (hesap numaralandırma) ve B2 (375 px mobil taşma) yalnızca canlı tarayıcı kara kutu testlerinde yakalandı.
2. **Ortak `domain/` katmanı:** Aynı saf kuralların hem istemci hem Cloudflare Functions sunucusunda kullanılması kural sapmasını önledi ve test/McCabe ölçümünü kolaylaştırdı.
3. **Paralel PR yönetimi:** Tüm PR'ların `docs/AI-KULLANIMI.md` tablosuna satır eklemesi küçük birleştirme çakışmaları doğurdu; kısa dallar ve hızlı inceleme halkasıyla çözüldü.

---

## 7. DIR (Design, Implementation, Review) Beyanı

Ders kuralları gereği tüm AI kullanımları `docs/AI-KULLANIMI.md` tablosuna tarih, araç, amaç, çıktı ve insan doğrulamasıyla kaydedilmiştir. Üye bazlı DIR beyanları son birleştirmede aşağıdaki dosyalardan alınacaktır:
- `docs/dir/hamza.md` *(Issue `#10`)*
- `docs/dir/efe.md` *(Issue `#5` – `[EKLENECEK]`)*
- `docs/dir/bera.md` *(Issue `#16` – `[EKLENECEK]`)*
- `docs/dir/huseyin.md` *(PR `#32` ile hazır)*

---

## 8. Kaynakça (References)

1. OWASP Foundation, *OWASP Top 10:2021*, https://owasp.org/Top10/
2. OWASP Foundation, *ASVS v4.0*, https://owasp.org/www-project-application-security-verification-standard/
3. NIST, *SP 800-63B Digital Identity Guidelines*, https://pages.nist.gov/800-63-3/sp800-63b.html
4. 6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK), https://www.mevzuat.gov.tr/
5. OpenStreetMap Contributors (kampüs krokisi ilk taslak referansı), https://www.openstreetmap.org/copyright
6. Cloudflare Pages Functions & D1 Dokümantasyonu, https://developers.cloudflare.com/pages/
7. Node.js Test Runner (`node:test`) & `node:sqlite`, https://nodejs.org/api/test.html
8. Lizard Cyclomatic Complexity Analyzer, https://github.com/terryyin/lizard
9. **Kullanılan AI Araçları (DIR):** Anthropic Claude (Claude Code – Opus / Sonnet), OpenAI GPT (Codex CLI – görsel üretimi), Google Antigravity (Gemini).

---

## 9. Ekler (Appendices)

- **GitHub Deposu:** https://github.com/EfeHasNoLuck/sqsgroup5
- **Canlı Demo:** https://sqsgroup5.pages.dev
- **Öğretim Üyesi Erişimi:** `[DOĞRULANACAK: ders hocasının repo erişimi / public durumu]`
- **Çalıştırma ve Test Komutları:**
  ```bash
  npm run dev                          # yerel statik demo (http://localhost:5173)
  npm install && npm run db:migrate && npm run db:seed
  npm run dev:api                      # sunucu modu + yerel D1 (http://localhost:8788)
  npm test                             # birim + API testleri
  npm run test:coverage                # satır/dal kapsamı
  pip install lizard && npm run quality # kapsam + McCabe -> docs/test/OLCUM.md
  ```
- **Demo Hesapları (şifre `demo1234`):** `ayse.yilmaz@istun.edu.tr` (Alıcı), `deniz.aydin@istun.edu.tr` (Satıcı), `moderator@istun.edu.tr` (Moderatör).
- **Son Teslim Kontrol Listesi (`#9`):**
  - [ ] Tüm üye DIR ve rapor parçaları birleştirildi (`efe`, `bera`, `huseyin`, `hamza`)
  - [ ] Son `npm run quality` ve canlı `deploy.md` sonuçları işlendi
  - [ ] Toplam sayfa sayısı ≤ 20 sayfa doğrulandı ve tek PDF/DOCX olarak dışa aktarıldı

# Kampüs Pazarı – SWE401 Yazılım Kalite Standartları Final Raporu

**Üniversite:** İstanbul Sağlık ve Teknoloji Üniversitesi (İSTÜN) · **Ders:** SWE401 Yazılım Kalite Standartları (SQS)  
**Grup:** Grup 5 · **Tarih:** 10 Aralık 2026  
**GitHub Deposu:** https://github.com/EfeHasNoLuck/sqsgroup5 · **Canlı Demo:** https://sqsgroup5.pages.dev

---

## 1. Ekip Üyeleri ve Katkılar (Team Members and Contributions)

### 1.1 Görev ve Katkı Özeti Tablosu

| Üye | GitHub | Rol | Sorumlu UC'ler | Issue / PR Katkıları |
| --- | --- | --- | --- | --- |
| **Ahmed Hamza Kerman** | `@Hamza-Kerman` | Project Lead / Scrum Master | UC4 Teklif, Buluşma, UC5 Satıldı + Puan | `#6` (PR `#33`), `#7` (PR `#39`, `#34` bug), `#8` (PR `#40`), `#9` (PR `#41` + final derleme), `#10` (PR `#36`), `#35` (PR `#49`); Hüseyin'in PR `#27–#29`, `#31–#32`, `#38`, `#43`, `#45` ve Bera'nın `#46–#48` merge'leri |
| **Efe Saygılı** | `@EfeHasNoLuck` | Backend Lead · Güvenlik | UC1 Kayıt/Giriş, UC6 Raporlama | `#1` Altyapı (PR `#23`), `#2` UC1 (PR `#26`, `#24` düzeltmesi), `#3` UC6 (PR `#25`), `#4` Testler (PR `#22`), `#5` DIR, PR `#44`; Cloudflare D1 kurulumu; Hamza'nın PR `#33`, `#36`, `#39–#41`, `#49` inceleme ve merge'leri |
| **Bera Çevik** | `@beracvk` | Frontend & UX Lead | UC2 İlan, UC3 Arama/Filtre, UI/Mobil | `#11`–`#12` UC2/UC3 sunucu doğrulama, `#13` Testler + McCabe sadeleştirme (PR `#37`, `#35` bug), `#14` Playwright + erişilebilirlik (PR `#46`), `#34`+`#42` mobil taşma düzeltmesi (PR `#47`), `#16` DIR (PR `#48`) |
| **Hüseyin Can Çaltı** | `@huseyincancalti` | QA Lead | UC7 Moderasyon, UC8 Favoriler, Kalite Aracı, Deploy | `#20` `npm run quality` (PR `#27`), `#17` UC7/UC8 sunucu (PR `#28`), `#18` Testler (PR `#29`), `#19` Deploy + canlı duman testi `smoke-live.mjs` (PR `#31`, `#38`), `#21` DIR (PR `#32`), UX simülasyonu (PR `#43`, `#42` bug), kişi başı AI kaydı (PR `#45`) |

*Akran inceleme halkası:* Hamza → Efe → Bera → Hüseyin → Hamza. Her PR yazar dışı bir üye tarafından kontrol edilmiş, tüm PR'lar yeşil CI sonrasında **merge commit** ile `main`'e birleştirilmiştir.

### 1.2 Üye Bazlı Katkı Özetleri (`docs/rapor/*.md`)

- **Ahmed Hamza Kerman (`docs/rapor/hamza.md`):** UC4 teklif durum makinesi (`offers.js`), 48 saatlik sunucu tarafı süre dolumu (`state.js`), haftalık müsaitlik ve çakışma/ana-giriş kontrollü kampüs buluşması (`meetups.js`) ile UC5 satıldı + karşılıklı puanlama (`ratings.js`) uç noktalarını ve istemci bağlantısını geliştirdi. 22 canlı kara kutu senaryosu koştu (375 px taşma hatası `#34`'ü yakaladı), `offers.js`/`meetups.js`/`trust.js` modüllerinde %100 dal kapsamına ulaştı, `transitionOffer` (11→8) ve `validateRating` (11→7) fonksiyonlarını sadeleştirdi. Phase 2 belgelerini (`#8`), final rapor iskeletini/birleştirmesini (`#9`) ve `#35` alt bilgi düzeltmesini tamamladı.
- **Efe Saygılı (`docs/rapor/efe.md`):** Cloudflare Pages Functions + D1 ortak sunucu altyapısını (`migrations/0001_init.sql`, `_lib/db.js`, `_lib/auth.js`, `/api/state`, `core/api.js`, `store.js`, CI, `docs/SUNUCU.md`), UC1 kimlik doğrulamayı (`auth.js`: PBKDF2-SHA256, 6 haneli kod, D1'de 5 hatalı giriş kilidi, güvenli `next`) ve UC6 raporlamayı (`reports.js`: sunucuda hedef sahibi bulma, günlük 5 limit) yazdı. 22 kara kutu senaryosu koştu, hesap varlığı sızıntısını (B1, `#24`) yakalayıp düzeltti, `auth.js` ve `trust.js` dal kapsamını %100'e çıkardı; takım dışı 1 katılımcıyla canlı sitede kullanıcı testi yaptı.
- **Bera Çevik (`docs/rapor/bera.md`):** UC2 ilan CRUD/görsel yükleme ve UC3 Türkçe-duyarsız arama/filtreleme sunucu uç noktalarını (`listings.js`) 6 kabul ölçütüyle doğruladı; 16 kara kutu senaryosu koştu (`#35` alt bilgi hatasını yakaladı), `domain/listings.js` McCabe karmaşıklığını (`validateListing` 17→8, `filterListings` 16→4, `matchesFilters` 11→10) düşürdü ve `api/listings.js` dal kapsamını %91,43'e çıkardı. 375/768/1280 px ve WCAG erişilebilirlik geçişini (`docs/test/arayuz.md`), 5 Playwright duman testini (`npm run test:ui`) ve `#34`/`#42` mobil grid taşma düzeltmesini (`minmax(0, 1fr)`) gerçekleştirdi.
- **Hüseyin Can Çaltı (`docs/rapor/huseyin.md`):** QA Lead olarak görev dağılımı ve PR akışını koordine etti. UC7 moderasyon ve UC8 favori/bildirim uç noktalarını (`moderation.js`, `favorites.js`, `notifications.js`) %100 dal kapsamıyla geliştirdi; 32 kara kutu senaryosu koştu. Otomatik kalite ölçüm aracını (`scripts/quality.mjs`), canlı D1 deploy dokümanını ve 20/20 geçen canlı API duman testini (`scripts/smoke-live.mjs`), etiketli AI persona UX simülasyonunu (`docs/test/ux-simulasyon.md`, `#42` bug) ve çakışmayı önleyen kişi başı AI kayıt yapısını (`docs/ai-kullanimi/`) oluşturdu.

---

## 2. Phase 1 – Proje Kapsamı, Amaç ve Mimari Kararlar

**Kampüs Pazarı**, İSTÜN öğrencilerinin ders kitabı, laboratuvar ekipmanı, elektronik ve yurt eşyalarını yalnızca üniversite e-postasıyla doğrulanmış öğrenciler arasında, **ödeme ve kargo aracılığı olmadan** elden teslimle alıp satabilmesi için tasarlanmıştır. Platform ödeme veya kargo tutmaz; yalnızca alıcı ile satıcıyı satıcının müsait olduğu bir saatte Sütlüce Kampüsü'ndeki 5 güvenli ortak noktadan birinde buluşturur.

### 2.1 Katmanlı Mimari (`docs/ARCHITECTURE.md`)

```text
public/src/views/ (arayüz) ──▶ services.js ──▶ domain/ (saf iş kuralları)
                                   │
                                   └──▶ core/store.js ──▶ /api/* (Pages Functions + D1)
                                                      └── localStorage (sunucusuz demo)
```

| Mimari Karar | Değerlendirilen Seçenekler | Seçilen Karar ve Gerekçe |
| --- | --- | --- |
| **Arayüz teknolojisi** | React/Vue + derleme · Vanilla JS (ES modülleri) | **Vanilla JS.** Sıfır üretim bağımlılığı ve derleme adımı; tedarik zinciri riski yok, her üye kodu doğrudan okuyabiliyor. |
| **Sunucu ve dağıtım** | Ayrı Django sunucusu · Cloudflare Pages Functions + D1 | **Cloudflare Pages Functions + D1.** Her `main` merge'ünde otomatik yayın, sıfır maliyet; sunucu yokken `localStorage` yerel demo moduna güvenli düşüş. |
| **Tek doğruluk kaynağı** | İstemci ve sunucuda ayrı doğrulama · Paylaşılan `domain/` | **Paylaşılan `public/src/domain/*`.** Sunucu uç noktaları aynı saf kuralları doğrudan import eder; kural sapması önlenir. |
| **Teklif yönetimi** | Dağınık `if/else` · Açık durum makinesi | **Durum makinesi** (`domain/offers.js`). Durumlar, roller ve 48 saat süresi tek tabloda; testler doğrudan tablodan türetildi. |
| **Test altyapısı** | Jest/Vitest · Yerleşik `node:test` + `node:sqlite` | **`node:test` + `node:sqlite`.** Ek bağımlılık yok; gerçek `0001_init.sql` şemasıyla bellekte D1 benzetimi saniyeler içinde çalışır. |

---

## 3. Phase 2 – Gereksinimler, Kalite Kapıları, Test Planı ve Risk Analizi

*Ayrıntılı kaynaklar: `docs/phase2/GEREKSINIMLER.md`, `KALITE-KAPILARI-VE-TEST-PLANI.md`, `RISK-ANALIZI.md`.*

### 3.1 Gereksinimler Özeti (UC1–UC8 + Kampüste Buluşma)

| UC | Kapsam ve Sahibi | Temel Kurallar ve Phase 1→4 İyileştirmeleri |
| --- | --- | --- |
| **UC1** | Kayıt ve Giriş *(Efe)* | Yalnızca `@istun.edu.tr` (taklit alan adları ret), 6 haneli kod (10 dk / 5 deneme), PBKDF2-SHA256 + tuz, D1'de 5 hatalı girişte 15 dk kilit, hesap varlığı sızdırmayan tek hata mesajı *(B1)*, uygulama içi `next`. |
| **UC2** | İlan CRUD ve Görsel *(Bera)* | Başlık 3–80, açıklama 10–1000, fiyat ₺1–₺100.000, ≤ 5 MB JPG/PNG/WEBP (istemcide JPEG'e yeniden çizilerek EXIF temizlenir), yalnızca sahip düzenler/siler (`403`), fiyat düşüşünde favorileyenlere bildirim. |
| **UC3** | Arama ve Filtreleme *(Bera)* | Yalnızca aktif ilanlar; Türkçe karakter duyarsız arama (`çanta`=`canta`), kategori/durum/fiyat aralığı (`min > max` ret) ve sıralama. |
| **UC4** | Teklif & Karşı Teklif *(Hamza)* | İki yönlü durum makinesi (`pending ↔ countered → accepted/rejected/withdrawn/expired`), min %50 tutar, kendi ilanına yasak (`403`), kabulde diğer açık teklifler kapanır, 48 saat süre dolumu sunucuda hesaplanır. |
| **UC4-B** | Kampüste Buluşma *(Hamza · P1→P3/4)* | Satıcı haftalık müsaitlik girer; alıcı kabul edilen teklifte 30 dk slot + 5 güvenli Sütlüce kampüs noktasından birini seçer; ana giriş ve çakışan slotlar sunucuda (`400`) reddedilir. |
| **UC5** | Satıldı + Puanlama *(Hamza)* | Yalnızca satıcı + kabul edilmiş teklifle satıldı; planlı buluşmalar tamamlanır, favoriler düşer; iki taraf birbirine 1–5 arası 1 kez puan verir (`PRIMARY KEY (offerId, raterId)`). |
| **UC6** | Raporlama *(Efe)* | İlan/profil raporu (`spam`/`uygunsuz`/`dolandiricilik`), not ≤ 500 karakter, kendi hedefi ve tekrar ret, günde en fazla 5 rapor; hedef sahibi sunucuda bulunur. |
| **UC7** | Moderasyon *(Hüseyin)* | Yalnızca `moderator` (`403`); `remove_listing`, `warn_user`, `ban_user`, `dismiss` tek atomic `D1 batch` ile uygulanır (ilan kaldırma, oturum silme, teklif/favori/rapor temizliği). |
| **UC8** | Favoriler & Bildirimler *(Hüseyin)* | Aktif ilanı favorileme, fiyat düşüşü ve işlem bildirimleri; pasif/satılan ilanlar favorilerden otomatik düşer; yalnızca kendi bildirimleri okundu işaretlenir. |

### 3.2 Ölçülebilir Kalite Kapıları ve Test Planı

- **Otomatik testler:** `npm test` %100 geçer (`0` hata), her PR'da GitHub Actions CI zorunlu.
- **Kod kapsamı:** `public/src/domain/*` ve `functions/*` modül başına satır ve dal kapsamı **≥ %90**.
- **Karmaşıklık:** Fonksiyon başına McCabe **CCN ≤ 10** (`lizard`, aşanlar sadeleştirilir veya belgelenir).
- **Süreç ve güvenlik:** Her PR'da yazar dışı 1 üye incelemesi + kontrol listesi, 0 açık kritik hata, 375 px mobil uyum, inline script/style olmayan CSP ve her AI kullanımının kaydı (`docs/AI-KULLANIMI.md` / `docs/ai-kullanimi/<ad>.md`).

### 3.3 Güvenlik ve KVKK Risk Analizi

Ödeme/kargo olmadığı için **TCKN, kart, IBAN, adres, telefon ve GPS verisi hiç toplanmaz** (KVKK 6698 veri minimizasyonu). Temel azaltımlar (`docs/ARCHITECTURE.md` Bölüm 3):

- **Kimlik ve oturum:** PBKDF2-SHA256 (100.000 tur + tuz), `HttpOnly; Secure; SameSite=Lax` çerez, `publicUser()` ile gizli alanların gizlenmesi, banlanan hesabın oturumlarının anında silinmesi.
- **XSS, CSP ve erişim kontrolü:** Tüm HTML `core/dom.js` `html` şablonuyla otomatik escape edilir (`tests/dom.test.js`); `public/_headers` içinde `'unsafe-inline'` yok ve `frame-ancestors 'none'`; her API uç noktasında sunucu tarafı `requireUser`/`requireRole` ve sahiplik kontrolü (`401`/`403`).
- **Fiziksel güvenlik ve dosya:** Yalnızca 5 kalabalık Sütlüce kampüs noktası (ana giriş sunucuda reddedilir), kapora uyarısı + raporlama, görsellerde yeniden çizimle EXIF temizliği.

---

## 4. Phase 3 – Uygulama ve Sunucu Mimarisi

- **Veritabanı Şeması (`migrations/0001_init.sql`):** 10 tablo (`users`, `pending_registrations`, `sessions`, `listings`, `offers`, `meetups`, `ratings`, `reports`, `favorites`, `notifications`). JSON sütunları (`availability`, `images`, `history`) ve `reports.target` dönüşümü `functions/_lib/db.js` içindeki `toRow`/`fromRow` ile yönetilir.
- **API Sözleşmesi (`docs/SUNUCU.md`):** Her alan `functions/api/<alan>.js` dosyasında `POST /api/<alan> { action, ... }` kalıbını kullanır (`auth.js`, `listings.js`, `offers.js`, `meetups.js`, `ratings.js`, `reports.js`, `moderation.js`, `favorites.js`, `notifications.js`); `GET /api/state` oturum sahibine göre süzülmüş durumu ve 48 saat süresi dolan tekliflerin güncel halini döner; `GET /api/listings` sunucuda filtreleme yapar.
- **İstemci Entegrasyonu:** `public/src/services.js` içindeki her yazma fonksiyonu `store.isServer()` true iken `store.remote(api.call(...))` ile sunucuya gider ve başarıda `/api/state`'i yeniler; sunucu yoksa yerel `localStorage` demosu çalışmaya devam eder. Alt bilgi metni de `renderFooter(store.isServer())` ile moda göre doğru bilgi verir (`#35`).

---

## 5. Phase 4 – Doğrulama, Testler, Kapsam, McCabe ve Canlı Yayın

### 5.1 Otomatik Birim / API Testleri ve Dal Kapsamı (Final `main` — 10 Aralık 2026)

Komut: `npm run test:coverage` (`node --test --experimental-test-coverage`, Node v26.15.0). Sonuç: **100/100 test geçti (0 hata, 534 ms)**. **Kapsam aşımı: 0** — tüm `domain/` ve `functions/` modülleri ≥ %90 hedefinin üzerindedir:

| Modül | Satır % | Dal % | Fonksiyon % | Modül | Satır % | Dal % | Fonksiyon % |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| `domain/auth.js` | 100.00 | **100.00** | 100.00 | `api/auth.js` | 100.00 | **92.31** | 100.00 |
| `domain/config.js` | 95.71 | **100.00** | – | `api/favorites.js` | 100.00 | **100.00** | 100.00 |
| `domain/listings.js` | 100.00 | **96.15** | 100.00 | `api/listings.js` | 100.00 | **91.43** | 100.00 |
| `domain/meetups.js` | 100.00 | **100.00** | 100.00 | `api/meetups.js` | 100.00 | **93.75** | 100.00 |
| `domain/offers.js` | 100.00 | **100.00** | 100.00 | `api/moderation.js` | 100.00 | **100.00** | 100.00 |
| `domain/trust.js` | 100.00 | **100.00** | 100.00 | `api/notifications.js` | 100.00 | **100.00** | 100.00 |
| `_lib/auth.js` | 100.00 | **96.43** | 100.00 | `api/offers.js` | 100.00 | **94.74** | 100.00 |
| `_lib/db.js` | 100.00 | **92.31** | 100.00 | `api/ratings.js` | 100.00 | **92.86** | 100.00 |
| `api/reports.js` | 100.00 | **95.83** | 100.00 | `api/state.js` | 100.00 | **100.00** | 100.00 |

### 5.2 McCabe Çevrimsel Karmaşıklık (`lizard 1.26.1`)

`public/src/domain` ve `functions` altındaki toplam **195 fonksiyon** analiz edildi (**194/195 fonksiyon CCN ≤ 10**):

| Fonksiyon | Dosya | İlk CCN | Son CCN | Yapılan İşlem / Yorum |
| --- | --- | ---: | ---: | --- |
| `validateListing` | `domain/listings.js` | 17 | **8** | `collectListingErrors` (6) ve `priceError` (4) yardımcılarına bölündü (Bera, PR `#37`). |
| `filterListings` | `domain/listings.js` | 16 | **4** | `priceRangeError` (6), `matchesFilters` (10) ve `matchesTerms` (2) ayrıştırıldı (Bera). |
| `matchesFilters` *(eski anon.)* | `domain/listings.js` | 11 | **10** | Adlandırıldı ve sınır (10) içine çekildi (Bera). |
| `transitionOffer` | `domain/offers.js` | 11 | **8** | Karşı teklif bloğu `applyCounter` (4) fonksiyonuna ayrıldı (Hamza, PR `#39`). |
| `validateRating` | `domain/trust.js` | 11 | **7** | `isValidScore` (3) ve `isCompletedSale` (2) ayrıştırıldı (Hamza, PR `#39`). |
| `decide` | `functions/api/moderation.js` | 11 | **11 ⚠** | Eşiği 1 aşan tek fonksiyon: 4 moderasyon kararının yan etkilerini tek atomic `D1 batch`'te toplar, iç içe dallanma yok, %100 dal kapsamlı; sade kalması için bilinçli bırakıldı (Hüseyin). |

### 5.3 Kara Kutu, Arayüz (Playwright), UX Simülasyonu ve Canlı Duman Testleri

| Test Katmanı | Belge | Kapsam ve Sonuç |
| --- | --- | --- |
| **Kara kutu – UC1 & UC6** *(Efe)* | `docs/test/efe.md` | 22 senaryo (12 UC1, 10 UC6; 375 px dahil): **21/22 geçti**, 1 güvenlik hatası (B1 `#24`) bulundu ve `#2`'de düzeltildi. |
| **Kara kutu – UC2 & UC3** *(Bera)* | `docs/test/bera.md` | 16 senaryo (9 UC2, 7 UC3; `dev:api` + 375 px): **16/16 geçti**; kapsam dışı alt bilgi hatası (`#35`) raporlandı ve PR `#49`'da düzeltildi. |
| **Kara kutu – UC4, Buluşma, UC5** *(Hamza)* | `docs/test/hamza.md` | 22 senaryo (`dev:api` + 375 px): **21/22 geçti**; 375 px `.offer-box` taşması (B2 `#34`) bulundu ve PR `#47`'de düzeltildi. |
| **Kara kutu – UC7 & UC8** *(Hüseyin)* | `docs/test/huseyin.md` | 32 senaryo (18 UC7, 14 UC8; `dev:api` + 375 px): **31/32 geçti** (K7-08 o aşamada şifreli giriş dalda olmadığı için koşulamadı), hata bulunmadı. |
| **Arayüz, Mobil & Erişilebilirlik** *(Bera)* | `docs/test/arayuz.md` | Tüm rotalar 375 / 768 / 1280 px + Tab/odak/WCAG kontrast/alt-metin/form etiketi kontrolü; 4 küçük CSS/erişilebilirlik hatası düzeltildi; **Playwright `npm run test:ui` 5/5 geçti** (`1.9s`). |
| **Canlı Duman Testi** *(Hüseyin)* | `docs/test/deploy.md` | `https://sqsgroup5.pages.dev` (gerçek uzak D1) üzerinde `scripts/smoke-live.mjs`: **20/20 API kontrolü geçti** (`ok: true`, ortak D1, 403/401, Türkçe arama, teklif, rapor, moderasyon, favori/fiyat düşüşü). *(D9 375 px canlı elle kontrol ve kilit testi canlı demo hesaplarını kilitlememek için birim/yerel testlerle doğrulandı.)* |
| **Kullanıcı Testi & UX Simülasyonu** | `docs/test/efe.md`, `docs/test/hamza.md`, `ux-simulasyon.md` | **Gerçek kullanıcı testi (Efe, UC1/UC6):** Takım dışı 1 katılımcı canlı sitede (iPhone 15) kayıt, giriş ve ilan bildirme görevlerini, ayrıca fotoğraflı ilan açmayı kısa sürede ve yardımsız tamamladı; takıldığı yer ya da öneri olmadı. **Gerçek kullanıcı testi (Hamza, UC4/Buluşma/UC5):** Takım dışı 1 anonim gönüllü (Windows, Opera, `dev:api`) 3 görevi **1–2 dk** içinde yardım almadan tamamladı; "Teklifler" sekmesini ilk birkaç saniye fark edememesi ve satıcının alıcıyı puanlamasını garip bulması iyileştirme notu olarak kaydedildi (puanlama penceresine karşılıklı güven açıklaması eklenebilir). **UX simülasyonu (Hüseyin, UC7/UC8):** Takım dışı test yapılamadığı için etiketli 3 AI persona bilişsel yürütmesi yapılmış, 6 yanlış iddia elenmiş, 5 küçük UX önerisi ve canlı ölçümde `#42` hatası yakalanmıştır *(gerçek kullanıcı testi yerine geçmediği belgede açıkça etiketlidir)*. |

---

## 6. Phase 5 – Kalite Sorunları, Hata Takibi ve Çıkarılan Dersler

### 6.1 Tespit Edilen ve Çözülen Hatalar

| Issue | Kaynak | Özet | Kök Neden ve Çözüm | Durum |
| --- | --- | --- | --- | --- |
| **#24** (B1) | `efe.md` (T1-09) | Kayıtlı hesapta "Kalan deneme: 4" yazıp kayıtsızda yazmaması (hesap numaralandırma) | `services.js` / `api/auth.js` tek sabit mesaj + 401 + sabit süreli özetleme (PR `#26`) | **Kapalı** |
| **#34** & **#42** | `hamza.md` (T4-08), `ux-simulasyon.md` | 375 px mobilde ilan detay sayfasında `.offer-box`/`.seller` yatay taşması | `.detail` grid'de düz `1fr` yerine `minmax(0, 1fr)` + `.seller { flex-wrap: wrap }` (PR `#47`) | **Kapalı** |
| **#35** | `bera.md` | Sunucu modunda alt bilginin "Veriler yalnızca bu tarayıcıda saklanır" demesi | `renderFooter(store.isServer())` `store.init()` sonrasına alındı ve moda göre ayrıldı (PR `#49`) | **Kapalı** |
| **PR `#46` (4 CSS)** | `arayuz.md` | 768 px moderatör menüsü taşması, düşük adım kontrastı (3.62:1), görünmeyen arama odağı (1.5:1) | Breakpoint 860 px, `--muted` (5.07:1), `:focus-visible` restorasyonu (PR `#46`) | **Kapalı** |

### 6.2 Çıkarılan Dersler ve Sınırlılıklar

1. **Kapsam tek başına yeterli değil:** %100 dal kapsamına rağmen güvenlik açığı (`#24`), mobil taşma (`#34`, `#42`) ve alt bilgi metin hatası (`#35`) yalnızca canlı tarayıcı kara kutu testleriyle yakalandı.
2. **Süreç iyileştirmesi:** Paralel PR'larda ortak `docs/AI-KULLANIMI.md` dosyasının sürekli çakışma üretmesi üzerine kişi başına dosya yapısına (`docs/ai-kullanimi/<ad>.md`, PR `#45`) geçilerek çakışma kökten çözüldü.
3. **Kök neden odaklı düzeltme:** İki farklı üyenin raporladığı `#34` ve `#42` hataları tek bir CSS Grid mimari düzeltmesiyle (`minmax(0, 1fr)`) kalıcı çözüldü.
4. **Bilinen sınırlılıklar:** Gerçek e-posta gönderimi yok (demo kodu ekranda); UC1/UC6 ve UC4/Buluşma/UC5 için birer gerçek kullanıcı testi tamamlanmış olup diğer UC'lerdeki ve daha geniş kullanıcı testleri ve opsiyonel `#15` kampüs fotoğraf galerisi kapsam/takvim gereği ileri çalışma olarak bırakıldı.

---

## 7. DIR (Design, Implementation, Review) Beyanı

Ders kuralları gereği projedeki her AI kullanımı tarih, araç/model, amaç, çıktı ve insan doğrulamasıyla kayıt altına alınmıştır (`docs/AI-KULLANIMI.md`, `docs/ai-kullanimi/huseyin.md`, `docs/ai-kullanimi/hamza.md` ve üye bazlı `docs/dir/hamza.md`, `efe.md`, `bera.md`, `huseyin.md`).

| Üye | Kullanılan AI Araç ve Modelleri | Design (D) | Implementation (I) | Review (R) |
| --- | --- | --- | --- | --- |
| **Hamza** (`docs/dir/hamza.md`) | Google Antigravity (Gemini) | UC4/UC5/buluşma uç noktaları, Phase 2 belgeleri ve final rapor yapısı belirlendi | `offers.js`, `meetups.js`, `ratings.js`, `state.js`, `#7` test/McCabe, `#8`–`#10`, `#35` üretildi | `npm test` (94–100), `test:coverage`, `lizard`, canlı `dev:api` 22 senaryo doğrulandı; Hüseyin & Bera PR'ları incelenip merge edildi |
| **Efe** (`docs/dir/efe.md`) | Claude Code (Claude Opus), OpenAI Codex CLI (demo görselleri) | Phase 1–2 kuralları verildi; D1 + `store.remote` ve `node:sqlite` kalıbı seçildi | Altyapı (`#1`), UC1 (`#2`), UC6 (`#3`), `#4` testleri ve `#5` DIR yazıldı | Testler (`npm test`), canlı `wrangler pages dev` denemeleri, B1 (`#24`) onayı ve Hamza'nın PR incelemeleri yapıldı |
| **Bera** (`docs/dir/bera.md`) | Claude Code (Claude Sonnet 5) | UC2/UC3 kabul ölçütleri, Playwright smoke ve 375/768 px kontrol listesi planlandı | `bera.md`, `arayuz.md`, `smoke.spec.js`, McCabe bölmesi, `#34`/`#42` CSS ve `#16` DIR üretildi | `npm test`, `npm run test:ui` (5/5), `lizard` ve 375/768 px `scrollWidth` ölçümleri doğrulandı |
| **Hüseyin** (`docs/dir/huseyin.md`) | Claude Code (Sonnet 5.5), agy CLI (Gemini 4 Neon, Carbon, Hydrogen) | `quality.mjs` eşikleri, UC7/UC8 kuralları, deploy duman testi ve kişi başı AI kayıt yapısı belirlendi | `moderation/favorites/notifications.js`, `quality.mjs`, `smoke-live.mjs`, `ux-simulasyon.md` üretildi | `npm test`, 32 kara kutu senaryosu, canlı 20/20 duman testi ve persona bulgularının kod/ekran doğrulaması yapıldı |

**Genel Beyan:** Yapay zekâ araçları kodlama, test üretimi, statik analiz ve dokümantasyon taslaklarında yardımcı olarak kullanılmıştır; tüm mimari kararlar, kabul ölçütleri, gerçek komut/tarayıcı doğrulamaları ve çapraz PR onayları ekip üyelerinin sorumluluğunda gerçekleştirilmiştir.

---

## 8. Kaynakça (References)

1. OWASP Foundation, *OWASP Top 10:2021 – Web Application Security Risks*, https://owasp.org/Top10/
2. OWASP Foundation, *Application Security Verification Standard (ASVS) v4.0*, https://owasp.org/www-project-application-security-verification-standard/
3. NIST, *SP 800-63B – Digital Identity Guidelines*, https://pages.nist.gov/800-63-3/sp800-63b.html
4. Türkiye Cumhuriyeti, *6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK)*, https://www.mevzuat.gov.tr/
5. W3C, *Web Content Accessibility Guidelines (WCAG) 2.1*, https://www.w3.org/TR/WCAG21/
6. OpenStreetMap Contributors (kampüs krokisi ilk taslak referansı), https://www.openstreetmap.org/copyright
7. Cloudflare Pages Functions & D1 Documentation, https://developers.cloudflare.com/pages/
8. Node.js Test Runner (`node:test`) & `node:sqlite`, https://nodejs.org/api/test.html
9. Playwright Test Framework, https://playwright.dev/
10. Lizard Cyclomatic Complexity Analyzer (v1.26.1), https://github.com/terryyin/lizard
11. **Kullanılan AI Araçları (DIR):** Anthropic Claude Code (Opus, Sonnet 5 / 5.5), OpenAI GPT / Codex CLI (demo ürün görselleri), Google Antigravity / agy CLI (Gemini 4 Neon, Carbon, Hydrogen).

---

## 9. Ekler (Appendices)

- **GitHub Deposu:** https://github.com/EfeHasNoLuck/sqsgroup5 *(Depo herkese açıktır (public).)*
- **Canlı Demo (Cloudflare Pages + D1):** https://sqsgroup5.pages.dev
- **Demo Hesapları (şifre `demo1234`):** `ayse.yilmaz@istun.edu.tr` (Alıcı), `deniz.aydin@istun.edu.tr` (Satıcı), `moderator@istun.edu.tr` (Moderatör).
- **Kurulum, Çalıştırma ve Test Komutları (Gereksinim: Node.js ≥ 22.13, Python + `lizard`):**
  ```bash
  npm run dev                                   # Yerel statik demo (http://localhost:5173)
  npm install && npm run db:migrate && npm run db:seed
  npm run dev:api                               # Yerel sunucu + D1 (http://localhost:8788)
  npm test                                      # 100 birim + API testi
  npm run test:coverage                         # Satır ve dal kapsamı raporu
  npm run test:ui                               # 5 Playwright arayüz duman testi
  pip install lizard && npm run quality         # Kapsam + McCabe -> docs/test/OLCUM.md
  node scripts/smoke-live.mjs                   # Canlı site API duman testi (20 kontrol)
  ```
- **Rapor Ek Belgeleri (Depoda):** `docs/ARCHITECTURE.md`, `docs/SUNUCU.md`, `docs/phase2/*`, `docs/test/*`, `docs/dir/*`, `docs/rapor/*`, `docs/AI-KULLANIMI.md`, `docs/ai-kullanimi/*`.

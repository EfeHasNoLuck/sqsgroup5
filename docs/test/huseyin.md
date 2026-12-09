# Test raporu: UC7 Moderasyon ve UC8 Favoriler (Hüseyin)

Kapsanan modül: `public/src/domain/trust.js` içindeki UC7 (`resolveReport`, `MOD_DECISIONS`) ve UC8 (`addFavorite`, `removeFavorite`, `priceDropRecipients`, `pruneFavorites`) fonksiyonları; sunucu tarafı `functions/api/moderation.js`, `favorites.js`, `notifications.js`.
Test tarihi: 2026-12-09. Ortam: `npm run dev:api` (Cloudflare Pages Functions + yerel D1, sunucu modu), tarayıcı paneli (masaüstü ve 375 px), demo hesaplar (`moderator@istun.edu.tr`, `ayse.yilmaz@istun.edu.tr`, `deniz.aydin@istun.edu.tr`).

**Yöntem sütunu:** *UI* = arayüzde tıklanarak koşuldu; *API* = çalışan sunucuya doğrudan istek (arayüzün göndermeyeceği geçersiz girdi / yetki ihlali); *Test* = otomatik test (`tests/api-moderation.test.js`, `tests/trust.test.js`).
Bu turda moderasyon kararını verdiği için ve demo girişi dışında giriş uç noktası henüz dalda olmadığı için bazı senaryolar yalnızca Test ile koşulabildi; koşulamayanlar "Koşulamadı" yazıldı.

Başlangıç verisi: seed + ek rapor/teklif (`r2` Mert Koç profil/spam, `r3` Kablosuz Kulaklık/uygunsuz, `r4` Steteskop/spam, `r5` Kaan Er profil/dolandırıcılık, `r6` açık kalan geçersiz-girdi raporu; `o9` Steteskop için Deniz'in açık teklifi).

## 1. Kara kutu: UC7 Moderasyon

| ID | Tür | Adımlar | Beklenen | Yöntem | Sonuç | Hata issue |
| --- | --- | --- | --- | --- | --- | --- |
| K7-01 | Normal | Moderatör demo girişi → `#/moderasyon` | "Rapor kuyruğu" açılır, 5 açık rapor, profil raporunda "İlanı kaldır" düğmesi yok | UI | Geçti | – |
| K7-02 | Normal | `r1` (Tablet ilanı) → "İlanı kaldır" → onayla | Toast "Karar uygulandı."; ilan `removed`; rapor kapanır, "Karar: İlanı kaldır"; ilan sahibine ve raporlayana bildirim | UI + DB | Geçti | – |
| K7-03 | Normal | `r4` (Steteskop) → "İlanı kaldır"; Ayşe'nin favorisinde ve Deniz'in açık teklifi var | Teklif `rejected`, geçmişe `auto-reject`; Deniz'e "teklifin kapandı" bildirimi; ilan Ayşe'nin favorilerinden düşer | UI + DB | Geçti | – |
| K7-04 | Normal | `r2` (Mert Koç) → "Kullanıcıyı uyar" | Mert'e uyarı bildirimi; hesap `active` kalır; rapor kapanır | UI + DB | Geçti | – |
| K7-05 | Normal | `r3` → "Raporu reddet" | Rapor kapanır (`dismiss`), ilan `active` kalır | UI | Geçti | – |
| K7-06 | Normal | `r5` (Kaan Er) → "Kullanıcıyı banla" | Kullanıcı `banned`, rapor kapanır | UI | Geçti | – |
| K7-07 | Normal | Banlanan kullanıcının oturumu ve ilanları | Oturumları silinir, aktif ilanları `removed`, açık teklifleri kapanır, sonraki istekler 401 | Test | Geçti | – |
| K7-08 | Normal | Banlanan hesapla e-posta/şifre girişi | "Bu hesap moderasyon kararıyla askıya alındı." | – | Koşulamadı (şifreli giriş #2 bu dalda yok) | – |
| K7-09 | Normal | Aynı hedefe iki açık rapor, birini karara bağla | İkincisi de aynı kararla kapanır | Test | Geçti | – |
| K7-10 | Normal | Karar penceresinde "Vazgeç" | Pencere kapanır, rapor `open`, ilan `active` | UI | Geçti | – |
| K7-11 | Yetki | Ayşe (kullanıcı) ile `#/moderasyon` aç | Kuyruk görünmez, ana sayfaya yönlenir | UI | Geçti | – |
| K7-12 | Yetki | Ayşe ile `POST /api/moderation {decide, r1}` | 403 "Bu işlem için yetkin yok.", rapor değişmez | API + Test | Geçti | – |
| K7-13 | Yetki | Girişsiz `POST /api/moderation` | 401 "Önce giriş yap." | API + Test | Geçti | – |
| K7-14 | Hatalı girdi | Açık raporda `decision: "sil"` | 400 "Geçersiz karar.", rapor açık kalır | API | Geçti | – |
| K7-15 | Hatalı girdi | Profil raporunda `remove_listing` | 400 "Profil raporunda ilan kaldırılamaz." | API + Test | Geçti | – |
| K7-16 | Hatalı girdi | Kapanmış rapora ikinci karar | 400 "Bu rapor zaten işlenmiş." | API + Test | Geçti | – |
| K7-17 | Hatalı girdi | Olmayan `reportId` | 404 "Rapor bulunamadı." | API + Test | Geçti | – |
| K7-18 | Mobil | 375 px: kuyruk, karar düğmeleri | Yatay taşma yok (`scrollWidth` 375), tüm düğmeler ekranda | UI | Geçti | – |

## 2. Kara kutu: UC8 Favoriler (ve bildirimler)

| ID | Tür | Adımlar | Beklenen | Yöntem | Sonuç | Hata issue |
| --- | --- | --- | --- | --- | --- | --- |
| K8-01 | Normal | Ayşe: ilan sayfasında kalbe bas | Toast "Favorilere eklendi.", kalp `aria-pressed=true`, sunucuda kayıt | UI | Geçti | – |
| K8-02 | Normal | Ayşe: favorilerim sekmesi | Favorilenen ilan listelenir | UI | Geçti | – |
| K8-03 | Normal | Ayşe: kalbe tekrar bas | Toast "Favorilerden çıkarıldı.", kayıt silinir; sekme "Favori yok" | UI | Geçti | – |
| K8-04 | Normal | Deniz: bir ilanda "N kişi favoriledi" sayacı | Sayaç sunucudaki favori sayısıyla aynı (1) | UI | Geçti | – |
| K8-05 | Normal | Moderatör ilanı kaldırınca favorideki ilan (K7-03) | Favori listesinden düşer | UI + DB | Geçti | – |
| K8-06 | Normal | Bildirimler: Ayşe 4 okunmamışla bildirimler sekmesini açar | ~1,2 sn sonra hepsi okundu (4 → 0), yalnızca kendi bildirimleri | UI + Test | Geçti | – |
| K8-07 | Yetki | Girişsiz kalbe bas (Keşfet kartı) | `#/giris?next=...` sayfasına yönlenir | UI | Geçti | – |
| K8-08 | Yetki | Girişsiz `POST /api/favorites` ve `/api/notifications` | 401 | Test | Geçti | – |
| K8-09 | Yetki | Ayşe başkasının (Mert) favorisini silmeye çalışır | Yalnızca kendi kaydı etkilenir, Mert'in favorisi durur | Test | Geçti | – |
| K8-10 | Hatalı girdi | Zaten favorideki ilanı tekrar ekle | 400 "Bu ilan zaten favorilerinde.", tek kayıt | API + Test | Geçti | – |
| K8-11 | Hatalı girdi | Kaldırılmış (`removed`) ilanı favorile | 400 "Bu ilan artık aktif değil." | API + Test | Geçti | – |
| K8-12 | Hatalı girdi | `listingId` yok / olmayan ilan | 400 "İlan seçilmedi." / "Bu ilan artık aktif değil." | API + Test | Geçti | – |
| K8-13 | Hatalı girdi | Favoride olmayan ilanı çıkar | 200, hata yok, kayıt değişmez | Test | Geçti | – |
| K8-14 | Mobil | 375 px: Keşfet, kalp, Favorilerim | Yatay taşma yok, kalp çalışır (`aria-pressed=true`) | UI | Geçti | – |

Fiyat düşüşü bildirimi (UC8'in parçası, `priceDropRecipients`) birim testle kapsanır; sunucudaki tetikleyicisi Bera'nın listings issue'sunda olduğu için burada arayüzden koşulmadı.

## 3. Beyaz kutu: dal kapsamı

`npm run test:coverage` (Node test runner, 2026-12-09, 63 test, 0 hata). Dosya bazında:

| Dosya | Satır % | Dal % |
| --- | --- | --- |
| `public/src/domain/trust.js` | 100,00 | 98,59 |
| `functions/api/moderation.js` | 100,00 | 100,00 |
| `functions/api/favorites.js` | 100,00 | 100,00 |
| `functions/api/notifications.js` | 100,00 | 100,00 |

`trust.js` içinde kapsanmayan tek dal (71 dalın 70'i kapsanıyor; lcov `BRDA`, satır 49), UC6 `validateReport` içindeki "not çok uzun" koludur (UC6 Efe'nin). UC7/UC8 fonksiyonlarının tüm dalları kapsanmıştır: **UC7/UC8 dal kapsamı %100** (hedef ≥ %90). Sunucu dosyalarının hepsi dal bazında %100.

Yeni test dosyası: `tests/api-moderation.test.js` (10 test). Mevcut `tests/trust.test.js` UC7/UC8 kurallarını kapsıyordu; ek test gerekmedi.

## 4. McCabe (döngüsel karmaşıklık)

Komut: `pip install lizard`, `lizard public/src/domain/trust.js` (UC7/UC8 satırları aşağıda; tam çıktı için komutu çalıştır) ve `lizard functions/api/moderation.js functions/api/favorites.js functions/api/notifications.js`.

| Fonksiyon | CCN | NLOC |
| --- | --- | --- |
| `resolveReport` (UC7) | 6 | 12 |
| `addFavorite` (UC8) | 2 | 6 |
| `removeFavorite` (UC8) | 1 | 3 |
| `priceDropRecipients` (UC8) | 2 | 4 |
| `pruneFavorites` (UC8) | 1 | 4 |
| `moderation.js` → `decide` | 11 | 48 |
| `moderation.js` → `closeOpenOffers` | 2 | 11 |
| `favorites.js` → `add` | 4 | 11 |
| `favorites.js` → `remove` | 2 | 8 |
| `favorites.js` → `listingIdOf` | 3 | 4 |
| `notifications.js` → `read` | 1 | 5 |

`trust.js` toplamı: 80 NLOC, ortalama CCN 2,7, 23 fonksiyon; lizard eşik uyarısı (CCN > 15) yok.

**CCN > 10 olanlar:**

- `decide` (`functions/api/moderation.js`), CCN 11. Neden: tek istekte dört kararın (ilanı kaldır, uyar, banla, reddet) yan etkilerini bir batch'e toplar; her kararın bir `if`'i, ban'daki ilan döngüsü ve favori temizleme döngüsü ayrı dallardır. Dallar birbirinden bağımsız ve düz (iç içe değil), her biri testte kapsanıyor. Bölmek (ör. karar başına bir yardımcı) kuralı dağıtmaktan başka bir şey yapmaz ve demo için gereksizdir; bilerek sade bırakıldı. Sınır 10'un 1 üstünde.
- `validateRating` (`trust.js`, UC5, bu raporun kapsamı dışı), CCN 11: sıralı doğrulama koşulları (`||`/`&&` birleşimleri). Sahibi UC5.

## 5. Kullanıcı testi

**Gerçek kullanıcı testi yapılmadı** (takım dışı katılımcı zamanında ayarlanamadı). Yerine, açıkça etiketlenmiş bir **AI persona simülasyonu** yapıldı: [ux-simulasyon.md](ux-simulasyon.md). Üç persona (üç farklı model) canlı ekranlarda UC7/UC8 görevlerini bilişsel yürüme ile değerlendirdi; öne çıkan bulgular kod ve canlı ölçümle doğrulandı. Sonuç:

1. Persona iddialarının önemli bir kısmı yanlış çıktı (ör. "şikayetçiye sonuç bildirimi yok": aslında var); doğrulanmayanlar rapora alınmadı.
2. Doğrulanan 5 UX bulgusu: moderasyon kararı geri alınamıyor (U1), fiyat düşüşü bilgisi yalnız boş favori listesinde görünüyor (U2), uyar/banla rehberi yok (U3), moderatör kartında satıcı geçmişi yok (U4), mobilde 36 px düğmeler (U5).
3. Simülasyondan bağımsız canlı ölçümde gerçek hata: 375 px'te ilan detayı yatay taşıyor ([#42](https://github.com/EfeHasNoLuck/sqsgroup5/issues/42)).
4. Sınırlılık: simülasyon gerçek davranışı kanıtlamaz, yalnızca hipotez üretir.
5. Gerçek kullanıcı testi yapılırsa buraya eklenecek.

## 6. Bulunan hatalar

Koşulan senaryolarda işlev hatası bulunmadı; `bug` issue'su açılmadı. Gözlemler (hata değil):
- İlan detay sayfasında girişsiz kullanıcıya kalp hiç gösterilmiyor (Keşfet kartlarında gösterilip girişe yönlendiriyor); tasarım tercihi olarak bırakıldı.
- K7-08 (banlı hesapla giriş mesajı) şifreli giriş (#2) merge olunca koşulmalı.

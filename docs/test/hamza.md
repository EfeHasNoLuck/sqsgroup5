# Test raporu: UC4 (Teklifler), Kampüste Buluşma ve UC5 (Satıldı + Puanlama)

**Sorumlu:** Ahmed Hamza Kerman · **Issue:** #7 · **Tarih:** 2026-12-10  
**Kapsanan kod:** `public/src/domain/offers.js` (UC4), `public/src/domain/meetups.js` (buluşma), `public/src/domain/trust.js` içindeki UC5 fonksiyonları (`canMarkSold`, `validateRating`, `averageRating`); sunucu tarafı `functions/api/offers.js`, `functions/api/meetups.js`, `functions/api/ratings.js`, `functions/api/state.js`.

## 1. Kara kutu testleri

**Ortam:** `npm run dev:api` (Cloudflare Pages Functions + yerel D1 sunucu modu, `http://127.0.0.1:8788`), demo hesapları (`ayse.yilmaz@istun.edu.tr` = `u1`, `deniz.aydin@istun.edu.tr` = `u2`). Masaüstü (`1280×800`) ve mobil (`375×812`) genişliklerde koşuldu.  
**Yöntem:** *UI* = tarayıcı arayüzünde tıklanarak koşuldu; *API* = çalışan `dev:api` sunucusuna doğrudan HTTP isteği (arayüzün düğmeyi gizlediği veya geçersiz payload'ı engellediği yetki/girdi kontrolleri).

### UC4: Teklifler

| ID | Tür | Adımlar | Beklenen | Yöntem | Sonuç | Hata issue |
| --- | --- | --- | --- | --- | --- | --- |
| T4-01 | Normal | Ayşe (`u1`) giriş → `#/ilan/l1` (₺650) → `500` gir → "Teklif ver" | `200`, toast "Teklifin satıcıya iletildi.", kartta "Teklifin: ₺500" / "Satıcıda" | UI | Geçti | – |
| T4-02 | Hatalı girdi | Ayşe → `#/ilan/l7` (₺1.400, min ₺700) → `600` gir → "Teklif ver" | `400`, "Teklif en az ₺700 olmalı." | UI | Geçti | – |
| T4-03 | Hatalı girdi | Ayşe → `#/ilan/l7` → `1500` gir → "Teklif ver" | `400`, "Teklif ilan fiyatını geçemez." | UI | Geçti | – |
| T4-04 | Yetki | Ayşe → kendi ilanı `#/ilan/l6` → arayüz kontrolü + `POST /api/offers` (`create`, `l6`) | Arayüzde "Bu senin ilanın" (teklif formu yok); API `403` "Kendi ilanına teklif veremezsin." | UI + API | Geçti | – |
| T4-05 | Yetki | Girişsiz `#/ilan/l1` → arayüz kontrolü + `POST /api/offers` (`create`, `l1`) | Arayüzde "Teklif vermek için giriş yap"; API `401` "Önce giriş yap." | UI + API | Geçti | – |
| T4-06 | Normal | Ayşe → `#/ilan/l1` bekleyen teklifte "Teklifi geri çek" → onayla | `200`, toast "Teklif geri çekildi.", teklif formu yeniden açılır | UI | Geçti | – |
| T4-07 | Normal | Deniz (`u2`) → `o1` (₺1.500) "Karşı teklif": önce `1500` (aynı tutar), sonra `1650`; ardından Ayşe `u1` → "Kabul et" | `1500` için `400` "Karşı teklif mevcut tutardan farklı olmalı."; `1650` için `200` "Karşı teklif"; Ayşe kabul edince `200` "Teklif kabul edildi." ve buluşma penceresi açılır | UI | Geçti | – |
| T4-08 | Mobil (375 px) | `375×812` genişlikte `#/ilan/l1` teklif kutusu | Form ve "Teklif ver" düğmesi 375 px içine sığmalı, yatay taşma olmamalı | UI | **Kaldı**: `.offer-box` `w=393px` (`right=415px`), "Teklif ver" düğmesi `x=287..393` taşıyor, sayfada yatay kaydırma oluşuyor | #34 |

### Kampüste Buluşma

| ID | Tür | Adımlar | Beklenen | Yöntem | Sonuç | Hata issue |
| --- | --- | --- | --- | --- | --- | --- |
| TM-01 | Normal | Deniz (`u2`) → `#/hesabim?sekme=musaitlik` → `Pzt 09:00–10:00` seç → "Kaydet" → sayfayı yenile | `200`, toast "Müsaitliğin kaydedildi.", yenilemeden sonra seçim korunur | UI | Geçti | – |
| TM-02 | Normal | Ayşe (`u1`) → kabul edilmiş `o2` → "Buluşma planla" → "Kafe", ilk uygun gün/saat (`15:00`) → "Buluşmayı planla" | `200`, toast "Buluşma planlandı...", `#/hesabim?sekme=bulusmalar` sekmesinde "Planlandı" | UI | Geçti | – |
| TM-03 | Hatalı girdi | Buluşma penceresinde nokta seçmeden "Buluşmayı planla" | "Bir buluşma noktası seç." hatası | UI | Geçti | – |
| TM-04 | Hatalı girdi | `POST /api/meetups` (`schedule`, `offerId: 'o1'`, `pointId: 'ana-giris'`) | `400`, "Kampüs içinden geçerli bir buluşma noktası seç." | API | Geçti | – |
| TM-05 | Hatalı girdi | `o2` ile `15:00` planlıyken `o1` için aynı slota `POST /api/meetups` (`schedule`) | Arayüzde `15:00` listelenmez; doğrudan API isteği `400` "Bu saatte taraflardan birinin başka bir buluşması var." | UI + API | Geçti | – |
| TM-06 | Normal | Ayşe → `#/hesabim?sekme=bulusmalar` → `o2` buluşmasında "İptal et" → onayla | `200`, toast "Buluşma iptal edildi.", durum "İptal edildi" | UI | Geçti | – |
| TM-07 | Mobil (375 px) | `375×812` genişlikte Buluşmalar, Müsaitlik (`.avail-wrap`) ve `o1` buluşma planlama penceresi | Sayfa düzeyinde yatay taşma yok (`.card-box` `316px`, `.modal` `317px`, `.avail-grid` yalnızca kendi kutusu içinde kayıyor) | UI | Geçti | – |

### UC5: Satıldı + Puanlama

| ID | Tür | Adımlar | Beklenen | Yöntem | Sonuç | Hata issue |
| --- | --- | --- | --- | --- | --- | --- |
| T5-01 | Yetki | Ayşe (alıcı) → `#/ilan/l2` kontrolü + `POST /api/ratings` (`mark-sold`, `l2`) | Arayüzde "Satıldı" düğmesi yok; API `403` "Bu ilanı yalnızca sahibi satıldı olarak işaretleyebilir." | UI + API | Geçti | – |
| T5-02 | Hatalı girdi | `l2` henüz satılmadan `POST /api/ratings` (`rate`, `o2`, `score: 5`) | `400`, "Sadece tamamlanmış bir alışveriş puanlanabilir." | API | Geçti | – |
| T5-03 | Hatalı girdi | Deniz → kabul edilmiş teklifi olmayan `l7` kontrolü + `POST /api/ratings` (`mark-sold`, `l7`) | Arayüzde "Satıldı" düğmesi yok; API `400` "Satıldı işaretlemek için kabul edilmiş bir teklif olmalı." | UI + API | Geçti | – |
| T5-04 | Normal | Deniz → `#/hesabim?sekme=ilanlar` → `l2` "Satıldı" → onayla → açılan pencerede 5 yıldız gönder | `mark-sold` `200`, `rate` `200`, ilan "Satıldı" olur, Ayşe'nin ortalaması güncellenir (`4,8`) | UI | Geçti | – |
| T5-05 | Normal + Hatalı girdi | Ayşe → `#/hesabim?sekme=teklifler` → `o2` "Puan ver" → 4 yıldız gönder; ardından `POST /api/ratings` (`rate`, `o2`, `score: 5`) | İlk puan `200`, düğme "Puan verildi" olur; ikinci deneme `400` "Bu alışverişi zaten puanladın." | UI + API | Geçti | – |
| T5-06 | Hatalı girdi | Puanlama penceresinde yıldız seçmeden (`score: 0`) "Puanı gönder" | `400`, "Puan 1 ile 5 arasında olmalı." | UI | Geçti | – |
| T5-07 | Mobil (375 px) | `375×812` genişlikte `#/hesabim?sekme=teklifler` | Yatay taşma yok (`.card-box` `316px`, tüm düğmeler ekranda) | UI | Geçti | – |

**Özet:** 22 senaryodan **21'i geçti**, **1'i kaldı** (`T4-08`, mobil 375 px taşması → `#34`).

## 2. Beyaz kutu testleri (dal kapsamı)

Komut: `npm run test:coverage` (`node --test --experimental-test-coverage`, **97/97 test geçti, 0 hata**). Eksik dalları kapatmak için `tests/uc4-uc5-kapsam.test.js` (3 yeni test) eklendi.

| Modül | Önce: satır % | Önce: dal % | Sonra: satır % | Sonra: dal % | Fonksiyon % |
| --- | ---: | ---: | ---: | ---: | ---: |
| `public/src/domain/offers.js` | 99.28 | 98.25 | **100.00** | **100.00** | **100.00** |
| `public/src/domain/meetups.js` | 100.00 | 97.83 | **100.00** | **100.00** | **100.00** |
| `public/src/domain/trust.js` | 100.00 | 100.00 | **100.00** | **100.00** | **100.00** |
| `functions/api/offers.js` | 100.00 | 94.55 | **100.00** | **94.74** | **100.00** |
| `functions/api/meetups.js` | 100.00 | 93.75 | **100.00** | **93.75** | **100.00** |
| `functions/api/ratings.js` | 100.00 | 92.86 | **100.00** | **92.86** | **100.00** |
| `functions/api/state.js` | 100.00 | 100.00 | **100.00** | **100.00** | **100.00** |

Kapatılan ek dallar:
- `offers.js`: kapalı teklifte `awaitingParty` → `null` dönüşü (satır 51), `listing: null`, `amount: 0`, zaten `expired` teklifte geçiş denemesi.
- `meetups.js`: dakikasız saat girdisi (`parseHHMM`), `offer: null`, `slot: null`, geçmiş slot (`slot.start <= now`), satıcı tarafı çakışması, satıcının buluşma iptali, örtüşen müsaitlik bloklarının birleştirilmesi.
- `trust.js` (UC5): `canMarkSold` `listing: null`, satıcının alıcıyı puanlaması, `score: 6` ve `offer: null` reddi.

## 3. McCabe çevrimsel karmaşıklık (lizard)

Komut: `python -m lizard -l javascript public/src/domain/offers.js public/src/domain/meetups.js public/src/domain/trust.js` (`lizard 1.26.1`).

İlk ölçümde eşik üstünde (CCN > 10) iki fonksiyon görüldü:
- `transitionOffer` (`public/src/domain/offers.js`): **CCN 11** → karşı teklif bloğu `applyCounter` yardımcı fonksiyonuna ayrılarak **CCN 8**'e düşürüldü (`applyCounter`: CCN 4).
- `validateRating` (`public/src/domain/trust.js`, UC5): **CCN 11** → puan aralığı (`isValidScore`, CCN 3) ve tamamlanmış satış kontrolü (`isCompletedSale`, CCN 2) ayrıştırılarak **CCN 7**'ye düşürüldü.

Sadeleştirme sonrası tam `lizard` çıktısı (tüm fonksiyonlar **CCN ≤ 10**, 0 eşik aşımı):

```text
================================================
  NLOC    CCN   token  PARAM  length  location
------------------------------------------------
       3      2     22      1       3 isOpen@43-45@public/src/domain/offers.js
       5      3     38      1       5 awaitingParty@48-52@public/src/domain/offers.js
       3      1     17      1       3 minOfferAmount@54-56@public/src/domain/offers.js
       7      5     59      2       7 validateAmount@58-64@public/src/domain/offers.js
       1      3     19      1       1 (anonymous)@71-71@public/src/domain/offers.js
       9      7     85      1       9 validateNewOffer@66-74@public/src/domain/offers.js
      14      1     79      1      14 createOffer@76-89@public/src/domain/offers.js
       6      3     60      2       6 expireIfNeeded@91-96@public/src/domain/offers.js
      17      4    135      3      17 applyCounter@98-114@public/src/domain/offers.js
      20      8    206      4      24 transitionOffer@117-140@public/src/domain/offers.js
       4      2     38      1       4 parseHHMM@21-24@public/src/domain/meetups.js
       1      1      6      1       1 (anonymous)@41-41@public/src/domain/meetups.js
       1      1      8      2       1 (anonymous)@50-50@public/src/domain/meetups.js
      23      9    233      3      24 generateSlots@28-51@public/src/domain/meetups.js
       3      2     24      2       3 overlaps@53-55@public/src/domain/meetups.js
       1      1      6      1       1 (anonymous)@59-59@public/src/domain/meetups.js
       1      2     16      1       1 (anonymous)@61-61@public/src/domain/meetups.js
       1      1      8      1       1 (anonymous)@64-64@public/src/domain/meetups.js
       1      1      8      1       1 (anonymous)@65-65@public/src/domain/meetups.js
       1      3     27      1       1 (anonymous)@67-67@public/src/domain/meetups.js
      14     10    148      1      14 validateMeetupRequest@57-70@public/src/domain/meetups.js
      14      1     69      1      14 createMeetup@72-85@public/src/domain/meetups.js
       3      3     30      2       3 canCancelMeetup@87-89@public/src/domain/meetups.js
       1      1     10      2       1 (anonymous)@101-101@public/src/domain/meetups.js
       1      2     14      1       1 order@109-109@public/src/domain/meetups.js
       1      2     22      2       1 (anonymous)@110-110@public/src/domain/meetups.js
      20      6    213      1      20 mergeAvailability@92-111@public/src/domain/meetups.js
       1      2     16      1       1 (anonymous)@13-13@public/src/domain/trust.js
       7      5     60      3       7 canMarkSold@10-16@public/src/domain/trust.js
       1      3     19      1       1 isValidScore@18-18@public/src/domain/trust.js
       1      2     22      2       1 isCompletedSale@19-19@public/src/domain/trust.js
       1      2     14      1       1 (anonymous)@25-25@public/src/domain/trust.js
       9      7     79      1       9 validateRating@21-29@public/src/domain/trust.js
       1      1      6      2       1 (anonymous)@33-33@public/src/domain/trust.js
       5      2     68      1       5 averageRating@31-35@public/src/domain/trust.js
... (UC6/UC7/UC8 fonksiyonları CCN ≤ 9)
==============================================================
NLOC    Avg.NLOC  AvgCCN  Avg.token  function_cnt    file
--------------------------------------------------------------
    111       8.5     3.7       72.0        10     public/src/domain/offers.js
     94       5.4     2.8       51.8        17     public/src/domain/meetups.js
     80       3.2     2.5       33.5        25     public/src/domain/trust.js
```

`validateMeetupRequest` (`meetups.js`, CCN 10) sınırda ama eşiği aşmadığı ve iç içe olmayan düz erken-dönüş kontrollerinden oluştuğu için olduğu gibi bırakıldı. Sunucu dosyaları (`functions/api/offers.js`, `meetups.js`, `ratings.js`, `state.js`) da tüm fonksiyonlarda **CCN ≤ 9**'dur.

## 4. Kullanıcı testi

Takım dışından 1 gönüllü katılımcı ile `http://localhost:8788` (sunucu + D1 modu) üzerinde UC4 (teklif verme), kampüste buluşma planlama ve UC5 (satıldı + puanlama) görevleri müdahalesiz olarak gerçekleştirildi:

1. **Katılımcı:** Takım dışı 1 gönüllü katılımcı (anonim).
2. **Verilen görev ve ortam:** Windows bilgisayar, Opera tarayıcı (`http://localhost:8788`); görevler: demo alıcı hesabıyla teklif verme → kabul edilmiş teklif için kampüste buluşma planlama → satıcı hesabıyla ürünü satıldı işaretleme ve puanlama.
3. **Takıldığı yer / duraksama:** Kabul edilmiş teklife geçerken "Teklifler" sekmesini ilk birkaç saniye fark edemedi; kısa bir arayışın ardından bulup akışa devam etti.
4. **Tamamlama süresi ve sonucu:** Yaklaşık **1–2 dakika** içinde 3 görevin tamamını yardım almadan başarıyla tamamladı.
5. **Çıkan iyileştirme önerisi:** Satıcının da alıcıyı puanlamasını ilk bakışta garip/beklenmedik buldu — puanlama penceresine karşılıklı güven puanının amacını açıklayan kısa bir not (ör. "buluşmaya zamanında gelme ve iletişim güvenilirliği için") eklenebilir ve "Teklifler" sekmesi daha belirgin vurgulanabilir.

## 5. Bulunan hatalar

| No | UC | Adımlar | Beklenen | Gerçek | Önem | Issue |
| --- | --- | --- | --- | --- | --- | --- |
| B2 | UC4 | `375×812` mobil görünümde `#/ilan/l1` ilan sayfasını aç ve teklif kutusuna bak | Teklif formu ve "Teklif ver" düğmesi 375 px içine sığmalı, yatay kaydırma olmamalı | `.offer-box` genişliği `393 px` (`right=415 px`), "Teklif ver" düğmesi `x=287..393` konumuna taşıyor ve sayfada yatay kaydırma çubuğu çıkıyor | Orta (mobil UX) | #34 |

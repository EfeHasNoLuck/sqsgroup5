# Test raporu: UC2 (İlan) ve UC3 (Arama/filtre)

**Sorumlu:** Bera · **Issue:** #13 · **Tarih:** 2026-12-10
**Kapsanan kod:** `public/src/domain/listings.js` (UC2 + UC3 iş kuralları); sunucu tarafı `functions/api/listings.js` ile çapraz kontrol edildi.

## 1. Kara kutu testleri

**Ortam:** Sunucu modu (`npm run dev:api`, Cloudflare Pages Functions + D1, yerel SQLite), `http://localhost:8788`, Node 22.14.0. Tarayıcı: Claude Code içindeki Chromium paneli. Masaüstü genişliğinde ve 375 px (mobil) genişlikte denendi. Demo hesapları: `deniz.aydin@istun.edu.tr` (satıcı), `ayse.yilmaz@istun.edu.tr` (alıcı, l3'ü favorilemiş durumda), `elif.sahin@istun.edu.tr` (l3'ün sahibi) — hepsinin şifresi `demo1234` (`public/src/core/seed.js`). D1 her test turundan önce `npm run db:migrate && npm run db:seed` ile başlangıç durumuna getirildi.

### UC2: İlan oluşturma, düzenleme, silme, görsel

| ID | UC | Adımlar | Beklenen | Sonuç | Hata issue |
| --- | --- | --- | --- | --- | --- |
| T2-01 | UC2 | Deniz ile giriş → "İlan ver" → geçerli başlık/kategori/fiyat/durum/açıklama + JPEG fotoğraf → Yayınla | İlan oluşur, detay sayfasına yönlendirilir, "Bu senin ilanın" ile Düzenle/Sil görünür | Geçti | – |
| T2-02 | UC2 (görünürlük) | Çıkış yap → Ayşe ile giriş → T2-01'de oluşturulan ilanın `#/ilan/<id>` sayfasını aç | İlan başka kullanıcının oturumunda da görünür (`/api/state` listings içinde), Düzenle/Sil düğmeleri görünmez, "Teklif ver"/"Favorilere ekle" görünür | Geçti | – |
| T2-03 | UC2 (hatalı girdi) | İlan ver formuna başlık "Ab", fiyat "-5", açıklama "Çok kısa.", fotoğrafsız → Yayınla | Form göndermez; "Fotoğraf ekle.", "Başlık 3–80 karakter olmalı.", "Fiyat 1–100.000 ₺ arasında tam sayı olmalı.", "Açıklama 10–1000 karakter olmalı." hataları birlikte görünür | Geçti | – |
| T2-04 | UC2 (hatalı girdi) | Fotoğraf alanına `application/pdf` türünde bir dosya seç | Seçer seçmez "Sadece JPG, PNG veya WEBP yükleyebilirsin." hatası çıkar, dosya kabul edilmez | Geçti | – |
| T2-05 | UC2 (hatalı girdi) | Fotoğraf alanına 6 MB boyutunda bir JPEG seç | "Fotoğraf en fazla 5 MB olabilir." hatası çıkar | Geçti | – |
| T2-06 | UC2 (yetki) | Ayşe ile adres çubuğuna doğrudan `#/ilan/<Deniz'in ilanı>/duzenle` yaz | Form açılmaz; "Bu ilanı düzenleyemezsin / Yalnızca kendi aktif ilanlarını düzenleyebilirsin." gösterilir | Geçti | – |
| T2-07 | UC2 (yetki, sunucu) | Ayşe oturumuyla `POST /api/listings` `update` ve `remove` isteklerini Deniz'in ilanı için doğrudan gönder (UI'yi atlayarak) | İkisi de `403 Bu ilanı düzenleme/silme yetkin yok.` döner | Geçti | – |
| T2-08 | UC2 (normal akış) | Elif (l3 "Steteskop" sahibi) ile giriş → ilanı düzenle → fiyatı ₺1.200'den ₺950'ye düşür → Kaydet; sonra Ayşe (favorileyen) ile `/api/state` bildirimlerine bak | Form "Fiyatı düşürürsen ilanı favorileyenlere bildirim gider." uyarısını önceden gösterir; kayıttan sonra Ayşe'ye "Favorindeki "Steteskop" ilanının fiyatı ₺1.200 → ₺950 düştü." bildirimi gelir | Geçti | – |
| T2-09 | UC2 (mobil) | 375 px genişlikte "İlan ver" formunu aç | Form ekrana sığar, yatay kaydırma olmaz (`scrollWidth === clientWidth`) | Geçti | – |

### UC3: Arama ve filtreleme

| ID | UC | Adımlar | Beklenen | Sonuç | Hata issue |
| --- | --- | --- | --- | --- | --- |
| T3-01 | UC3 | Keşfet sayfasında ara: `çanta` | "Sırt Çantası" (Giyim & Çanta) bulunur | Geçti | – |
| T3-02 | UC3 (Türkçe duyarsız) | Aynı aramayı noktasız yaz: `canta` | Aynı sonuç ("Sırt Çantası") bulunur | Geçti | – |
| T3-03 | UC3 | Fiyat aralığı min=400, max=1500 | Aralıktaki 7 aktif ilan listelenir (l1, l2, l3, l7, l8, l9 ve yeni oluşturulan ilan) | Geçti | – |
| T3-04 | UC3 (hatalı girdi) | Fiyat aralığı min=1000, max=200 | "Minimum fiyat, maksimum fiyattan büyük olamaz." hatası gösterilir, sonuç listelenmez | Geçti | – |
| T3-05 | UC3 | Kategori "Elektronik" seç + sıralama "Fiyat: düşükten yükseğe" | Yalnızca Elektronik ilanlar, fiyata göre artan sırada (₺450, ₺1.400, ₺1.800, ₺3.000) listelenir | Geçti | – |
| T3-06 | UC3 (iş kuralı) | T2-01'deki ilanı sahibi sil, sonra aynı ilanı başlığıyla ara | Silinen ilan arama sonuçlarında çıkmaz (yalnızca aktif ilanlar döner) | Geçti | – |
| T3-07 | UC3 (mobil) | 375 px genişlikte Keşfet sayfasını aç | Arama kutusu, filtre çipleri ve sonuç listesi ekrana sığar, yatay kaydırma olmaz | Geçti | – |

**Özet:** UC2'de 9 senaryodan 9'u geçti. UC3'te 7 senaryonun 7'si geçti. Test sırasında bulunan tek hata (#35) `domain/listings.js` kapsamı dışında (paylaşılan alt bilgi metni), bu PR'da düzeltilmedi.

## 2. Beyaz kutu testleri (dal kapsamı)

Komut: `npm run test:coverage` (`node --test --experimental-test-coverage`, Node 22.14.0).

| Modül | Satır % | Dal % | Fonksiyon % |
| --- | --- | --- | --- |
| `public/src/domain/listings.js` | 100.00 | **96.15** | 100.00 |
| `functions/api/listings.js` | 100.00 | **91.43** | 100.00 |

İkisi de hedefin (%90) üzerinde. `functions/api/listings.js` başlangıçta %87.50 dal kapsamındaydı; `tests/api-listings.test.js`'e ilan güncellerken yeni fotoğraf yükleme yolunu (geçerli ve geçersiz `dataUrl`) kapsayan bir test eklendi ve %91.43'e çıktı (bkz. commit `9a03e36`).

`npm test`: **90 test, 90 geçti, 0 kaldı.**

## 3. McCabe çevrimsel karmaşıklık (lizard)

Komut: `pip install lizard` (bu makinede Homebrew Python "externally managed" hatası verdiği için `pipx install lizard` ile kuruldu; ikisi de aynı `lizard` CLI'ını kurar), ardından `lizard public/src/domain/listings.js` (lizard 1.26.1).

`domain/listings.js` bu issue açıldığında zaten kısmen bölünmüştü (`619a993` commit'i); bu raporda o bölünmeden **önceki** (refactor öncesi, `e0e283d`'teki) ve **şu anki** (sonraki) hal karşılaştırılıyor.

### Önce (CCN > 10 olan fonksiyonlar, `e0e283d`)

| Fonksiyon | CCN | NLOC | Yorum |
| --- | --- | --- | --- |
| `validateListing` | 17 | 26 | Başlık/açıklama uzunluğu, kategori, durum, fiyat ve (gerekiyorsa) fotoğraf doğrulamalarının hepsi tek fonksiyonda. |
| `filterListings` | 16 | 19 | Fiyat aralığı doğrulama + arama/kategori/durum/fiyat filtresi + sıralama tek fonksiyonda. |
| `(anonim filtre, satır 81)` | 11 | 12 | `filterListings` içindeki `.filter()` callback'i: aktiflik, kategori, durum, fiyat aralığı ve arama terimi kontrollerinin hepsi tek koşul zincirinde. |

### Sonra (aynı modül, şu an)

| Fonksiyon | CCN | NLOC | Yorum |
| --- | --- | --- | --- |
| `validateListing` | 8 | 15 | Alan normalleştirme + `collectListingErrors` çağrısı + fotoğraf kontrolüne indirgendi. |
| `collectListingErrors` | 6 | 14 | Başlık/açıklama/kategori/durum/fiyat hatalarını toplayan yeni yardımcı. |
| `priceError` | 4 | 4 | Fiyat kuralı tek yerde. |
| `filterListings` | 4 | 10 | Yalnızca aralık doğrulama + filtre + sıralamayı çağırma. |
| `matchesFilters` | 10 | 8 | Eski anonim filtre callback'inin adlandırılmış hali; CCN 11 → 10. |
| `priceRangeError` | 6 | 5 | Fiyat aralığı doğrulaması tek yerde. |
| `matchesTerms` | 2 | 5 | Arama terimi eşleşmesi ayrıştırıldı. |
| *(diğer tüm fonksiyonlar)* | ≤ 5 | – | – |

**Davranış değişmedi:** Bölünmeden önce ve sonra `tests/listings.test.js`, `tests/uc1-uc6-kapsam.test.js` ve `tests/api-listings.test.js` aynı 90 test ile yeşil (bkz. bölüm 2). Fonksiyonlar saf ve yan etkisiz olduğundan bölme yalnızca iç yapıyı değiştirdi, girdi/çıktı sözleşmesini değiştirmedi.

**Sonuç:** Modülde artık CCN > 10 olan fonksiyon yok (en yükseği `matchesFilters` = 10, sınırda ama aşmıyor). Üç fonksiyon (`validateListing` 17→8, `filterListings` 16→4, anonim filtre 11→10) küçük, tek-sorumluluklu yardımcı fonksiyonlara bölündü; her biri artık tek bir iş kuralına karşılık geliyor ve ayrı ayrı okunabiliyor.

## 4. Kullanıcı testi

> **DOLDURULACAK:** Takımdan olmayan 1 kişiye UC2 (ilan ver) ve UC3'ü (arama/filtre) yaptır, gözlemini aşağıya 5 satırda yaz.

1. Katılımcı (takım dışı, bölüm/sınıf): _…_
2. Verilen görev ve ortam (cihaz, tarayıcı): _…_
3. Takıldığı yer ya da sorduğu soru: _…_
4. Görevi tamamlama süresi ve sonucu: _…_
5. Çıkan iyileştirme önerisi: _…_

## 5. Bulunan hatalar

| No | UC | Adımlar | Beklenen | Gerçek | Önem | Issue |
| --- | --- | --- | --- | --- | --- | --- |
| B1 | UC2 (dolaylı) | Sunucu modunda (`npm run dev:api`) bir ilan oluştur, başka oturumda görünürlüğünü doğrula (T2-02), sonra herhangi bir sayfanın alt bilgisine bak | Alt bilgi, verinin paylaşıldığını (ya da en azından moda göre doğru) yansıtmalı | Her modda sabit "Veriler yalnızca bu tarayıcıda saklanır." yazıyor; sunucu modunda bu yanlış ve kafa karıştırıcı (`public/src/views/layout.js:64`, `store.isServer()` kullanılmıyor) | Düşük (metin/kopya) | #35 |

Not: Hata `domain/listings.js` kapsamı dışında (paylaşılan `views/layout.js`), bu yüzden bu PR'da düzeltilmedi; ayrı küçük bir PR ile ele alınmalı.

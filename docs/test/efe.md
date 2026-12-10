# Test raporu: UC1 (Kayıt ve giriş) ve UC6 (Raporlama)

**Sorumlu:** Efe Saygılı · **Issue:** #4 · **Tarih:** 2026-12-09
**Kapsanan kod:** `public/src/domain/auth.js` (UC1) ve `public/src/domain/trust.js` içindeki `validateReport` (UC6)

## 1. Kara kutu testleri

**Ortam:** `main` dalındaki (cebbb18) statik site, `npm run dev` ile yerelde sunuldu (`http://localhost:5173`). Tarayıcı: Claude Code içindeki Chromium paneli.
Masaüstü genişliğinde ve 375 px (mobil) genişlikte denendi. Demo hesapların hepsinin şifresi `demo1234` (`public/src/core/seed.js`).
Her test turundan önce `localStorage` temizlendi, böylece demo verisi baştan yüklendi.

### UC1: Kayıt ve giriş

| ID | UC | Adımlar | Beklenen | Sonuç | Hata issue |
| --- | --- | --- | --- | --- | --- |
| T1-01 | UC1 | Kayıt ol sekmesi → ad "Zeynep Test", e-posta `zeynep.test@istun.edu.tr`, şifre `guvenli123` → "Doğrulama kodu gönder" | Doğrulama ekranı açılır, 6 haneli demo kodu gösterilir, kod 10 dakika geçerli yazar | Geçti | – |
| T1-02 | UC1 | T1-01'in devamı: önce `000000` gir → "Hesabı doğrula", sonra ekrandaki doğru kodu gir | Yanlış kodda "Kod hatalı, tekrar dene."; doğru kodda hesap açılır, oturum açılır, Hesabım sayfasına gidilir | Geçti | – |
| T1-03 | UC1 | Kayıt: e-posta `test@gmail.com`, geçerli ad ve şifre | "Sadece İSTÜN e-posta adresiyle (@istun.edu.tr) kayıt olabilirsin." hatası, kod gönderilmez | Geçti | – |
| T1-04 | UC1 | Kayıt: e-posta `test@fakeistun.edu.tr` ve `test@istun.edu.tr.evil.com` (taklit alan adları) | İkisi de reddedilir, aynı hata mesajı | Geçti | – |
| T1-05 | UC1 | Kayıt: ad "T", e-posta `yeni@istun.edu.tr`, şifre `abcdefgh` (rakamsız) | Ad hatası ("Adını ve soyadını gir.") ve şifre hatası ("en az bir harf ve bir rakam") birlikte görünür | Geçti | – |
| T1-06 | UC1 | Kayıt: zaten kayıtlı `ayse.yilmaz@istun.edu.tr` ile | "Bu e-posta ile zaten bir hesap var." | Geçti | – |
| T1-07 | UC1 | Giriş: `AYSE.YILMAZ@istun.edu.tr ` (büyük harf ve sonda boşluk) + `demo1234` | E-posta normalleştirilir, giriş başarılı, Hesabım açılır, üst menüde "AY" görünür | Geçti | – |
| T1-08 | UC1 | Giriş: `mert.koc@istun.edu.tr` + yanlış şifre, 5 kez üst üste; ardından doğru şifre `demo1234` | 1–4. denemede "Kalan deneme: 4…1"; 5. denemede "hesap 15 dakika kilitlendi"; kilitliyken doğru şifre de reddedilir | Geçti | – |
| T1-09 | UC1 | Giriş: kayıtlı olmayan `yok.boyle@istun.edu.tr` + `yanlis123`; sonra kayıtlı `mert.koc@istun.edu.tr` + `yanlis123` | Hesabın var olup olmadığı belli olmamalı, iki durumda aynı mesaj (kodda da bu yorum var: "Hesabın varlığını sızdırmamak için aynı mesaj") | **Kaldı**: olmayan hesapta "E-posta ya da şifre hatalı.", kayıtlı hesapta "E-posta ya da şifre hatalı. Kalan deneme: 4". Fark, hesabın var olduğunu ele veriyor | #24 |
| T1-10 | UC1 (yetki) | Çıkış yap → adres çubuğuna `#/ilan-ver` ve `#/hesabim` yaz | Giriş sayfasına yönlendirilir (`#/giris?next=…`) | Geçti | – |
| T1-11 | UC1 (yetki) | Normal kullanıcı (yeni kayıt Zeynep) ile `#/moderasyon` aç | Moderasyon sayfası açılmaz, ana sayfaya dönülür | Geçti | – |
| T1-12 | UC1 (mobil) | 375 px genişlikte giriş sayfası, yanlış şifreyle giriş | Form ve hata kutusu ekrana sığar, yatay kaydırma olmaz | Geçti | – |

### UC6: Raporlama

| ID | UC | Adımlar | Beklenen | Sonuç | Hata issue |
| --- | --- | --- | --- | --- | --- |
| T6-01 | UC6 | Ayşe ile giriş → "İnsan Anatomisi Atlası" (l1, satıcı Mert) → "İlanı bildir" → neden "Spam", not yaz → Gönder | "Raporun moderatörlere iletildi." bildirimi, pencere kapanır | Geçti | – |
| T6-02 | UC6 | Ayşe, l1 → "Satıcıyı bildir" → "Dolandırıcılık şüphesi", not "Kapora istedi" → Gönder | Profil raporu kabul edilir | Geçti | – |
| T6-03 | UC6 (hatalı girdi) | "İlanı bildir" → neden seçmeden Gönder | "Bir rapor nedeni seç." hatası, pencere açık kalır | Geçti | – |
| T6-04 | UC6 (hatalı girdi) | T6-01'den sonra aynı ilanı başka nedenle ("Uygunsuz içerik") tekrar bildir | "Bunu zaten raporladın, moderatörler inceliyor." | Geçti | – |
| T6-05 | UC6 (hatalı girdi) | Not alanına 501 karakter yazmayı dene | Arayüz 500 karakterden fazlasına izin vermez (`maxlength=500`); alan tarayıcı konsolundan zorla 501 karaktere doldurulunca "Not en fazla 500 karakter olabilir." | Geçti | – |
| T6-06 | UC6 (kötüye kullanım) | Ayşe aynı gün 5 farklı rapor gönderir (l1, Mert'in profili, l2, l3, l4), sonra 6. raporu dener (l5) | İlk 5 kabul edilir, 6.'da "Günlük rapor limitine ulaştın. Yarın tekrar deneyebilirsin." | Geçti | – |
| T6-07 | UC6 (yetki) | Çıkış yapmışken l1 ilan sayfasını aç | "İlanı bildir" ve "Satıcıyı bildir" düğmeleri görünmez (servis de "Raporlamak için giriş yap." der) | Geçti | – |
| T6-08 | UC6 (yetki) | Ayşe, kendi ilanı "Laboratuvar Önlüğü" (l6) sayfasını açar | Kendi ilanında bildir düğmeleri görünmez (kural: kendi ilanını/profilini raporlayamazsın) | Geçti | – |
| T6-09 | UC6 → UC7 | Moderatör hesabıyla giriş → `#/moderasyon` | Ayşe'nin raporları "Açık raporlar" kuyruğunda, neden ve bildiren kişiyle görünür | Geçti | – |
| T6-10 | UC6 (mobil) | 375 px genişlikte Deniz ile l1 → "İlanı bildir" → nedensiz Gönder | Pencere ekrana sığar, hata mesajı görünür, yatay kaydırma yok | Geçti | – |

**Özet:** UC1'de 12 senaryodan 11'i geçti, 1'i kaldı (B1). UC6'da 10 senaryonun hepsi geçti.

## 2. Beyaz kutu testleri (dal kapsamı)

Komut: `npm run test:coverage` (`node --test --experimental-test-coverage`). Eksik dalları kapatmak için `tests/uc1-uc6-kapsam.test.js` eklendi (8 yeni test).

| Modül | Önce: satır % | Önce: dal % | Önce: fonksiyon % | Sonra: satır % | Sonra: dal % | Sonra: fonksiyon % |
| --- | --- | --- | --- | --- | --- | --- |
| `domain/auth.js` | 90.29 | 83.33 | 86.67 | **100.00** | **100.00** | **100.00** |
| `domain/trust.js` | 100.00 | 96.97 | 100.00 | **100.00** | **100.00** | **100.00** |

Yeni testlerin kapattığı dallar:

* `auth.js`: `null`/`undefined` e-posta ve şifre (`?? ''`), `@` olmayan ya da `@` ile başlayan adres (`emailDomain`), kayıt kaydı olmayan doğrulama (`!record`), boşluklu kod, hesap nesnesi olmadan `isLocked`, sayaç alanı olmayan hesap (`failedLogins ?? 0`), kilit oluşmadan önceki `lockedUntil` değerinin korunması, varsayılan güvenli rastgele üreteç (`secureRandomInt`) ve `randomSalt`.
* `trust.js` (`validateReport`): 500 karakter sınırı (501 red, 500 kabul), başkasının profilini raporlama, aynı id'li ama farklı türdeki hedefin tekrar sayılmaması, başka kullanıcının raporlarının günlük limite sayılmaması. Modülün kalan tek dalı UC7'deki geçersiz moderasyon kararıydı, o da bir testle kapatıldı.

`npm test`: 52 test, 52 geçti, 0 kaldı.

## 3. McCabe çevrimsel karmaşıklık (lizard)

Komut: `pip install lizard` sonra `lizard public/src/domain/auth.js public/src/domain/trust.js` (lizard 1.26.1). Aşağıdaki çıktı 2026-12-09 ölçümüdür (PR #22); sonraki değişiklik bölüm sonunda.

```
================================================
  NLOC    CCN   token  PARAM  length  location
------------------------------------------------
       3      2     21      1       3 normalizeEmail@8-10@public/src/domain/auth.js
       5      2     39      1       5 emailDomain@12-16@public/src/domain/auth.js
       1      2     13      1       1 (anonymous)@23-23@public/src/domain/auth.js
       6      3     51      2       6 isUniversityEmail@19-24@public/src/domain/auth.js
       6      5     58      1       6 validatePassword@26-31@public/src/domain/auth.js
       9      5    105      1       9 validateRegistration@33-41@public/src/domain/auth.js
       4      2     46      2       4 createVerificationCode@43-46@public/src/domain/auth.js
      11      7    143      3      11 checkVerificationCode@49-59@public/src/domain/auth.js
       3      2     21      2       3 isLocked@61-63@public/src/domain/auth.js
       9      5     60      2       9 recordFailedLogin@65-73@public/src/domain/auth.js
       3      1     19      1       3 recordSuccessfulLogin@75-77@public/src/domain/auth.js
       1      1     14      1       1 (anonymous)@89-89@public/src/domain/auth.js
      10      2    107      3      10 hashPassword@81-90@public/src/domain/auth.js
       1      1     14      1       1 (anonymous)@95-95@public/src/domain/auth.js
       5      1     39      0       5 randomSalt@92-96@public/src/domain/auth.js
       6      1     44      2       6 secureRandomInt@98-103@public/src/domain/auth.js
       1      2     16      1       1 (anonymous)@13-13@public/src/domain/trust.js
       7      5     60      3       7 canMarkSold@10-16@public/src/domain/trust.js
       1      2     14      1       1 (anonymous)@24-24@public/src/domain/trust.js
      11     11    102      1      11 validateRating@18-28@public/src/domain/trust.js
       1      1      6      2       1 (anonymous)@32-32@public/src/domain/trust.js
       5      2     68      1       5 averageRating@30-34@public/src/domain/trust.js
       1      1      6      1       1 (anonymous)@48-48@public/src/domain/trust.js
       1      3     26      1       1 (anonymous)@53-53@public/src/domain/trust.js
       1      2     14      1       1 (anonymous)@56-56@public/src/domain/trust.js
      13      9    138      1      13 validateReport@47-59@public/src/domain/trust.js
       1      1      6      1       1 (anonymous)@73-73@public/src/domain/trust.js
      12      6    133      2      12 resolveReport@70-81@public/src/domain/trust.js
       1      2     12      1       1 (anonymous)@86-86@public/src/domain/trust.js
       6      2     56      3       6 addFavorite@85-90@public/src/domain/trust.js
       1      2     15      1       1 (anonymous)@93-93@public/src/domain/trust.js
       3      1     20      3       3 removeFavorite@92-94@public/src/domain/trust.js
       1      2     16      1       1 (anonymous)@99-99@public/src/domain/trust.js
       1      1      4      1       1 (anonymous)@99-99@public/src/domain/trust.js
       4      2     43      4       4 priceDropRecipients@97-100@public/src/domain/trust.js
       1      1      8      1       1 (anonymous)@104-104@public/src/domain/trust.js
       1      1      4      1       1 (anonymous)@104-104@public/src/domain/trust.js
       1      1      9      1       1 (anonymous)@105-105@public/src/domain/trust.js
       4      1     43      2       4 pruneFavorites@103-106@public/src/domain/trust.js
2 file analyzed.
==============================================================
NLOC    Avg.NLOC  AvgCCN  Avg.token  function_cnt    file
--------------------------------------------------------------
     82       5.2     2.6       49.6        16     public/src/domain/auth.js
     80       3.4     2.7       35.6        23     public/src/domain/trust.js

===============================================================================================================
No thresholds exceeded (cyclomatic_complexity > 15 or length > 1000 or nloc > 1000000 or parameter_count > 100)
==========================================================================================
Total nloc   Avg.NLOC  AvgCCN  Avg.token   Fun Cnt  Warning cnt   Fun Rt   nloc Rt
------------------------------------------------------------------------------------------
       162       4.2     2.6       41.4       39            0      0.00    0.00
```

### CCN > 10 olan fonksiyonlar

| Fonksiyon | Dosya | CCN | UC | Yorum |
| --- | --- | --- | --- | --- |
| `validateRating` | `trust.js:18-28` | 11 | UC5 | Puanın tam sayı ve 1–5 arası olması, teklifin kabul edilmiş ve ilanın satılmış olması, puanlayanın alıcı ya da satıcı olması ve aynı alışverişin daha önce puanlanmamış olması kontrol ediliyor. Her `||`/`&&` ve `?.` lizard'da bir karar noktası sayıldığı için CCN 11 çıkıyor. Ama fonksiyon iç içe dallanma içermeyen, tek düzeyli bir "erken dön" zinciri; her satır bir iş kuralına karşılık geliyor ve okunması kolay. Koşulları yardımcı fonksiyonlara bölmek karmaşıklığı azaltmaz, yalnızca başka yere taşır. Sınır (10) yalnızca 1 aşıldığı ve fonksiyon UC5'e (başka ekip üyesinin alanına) ait olduğu için **değiştirilmedi**. Dalları `tests/trust.test.js` içinde tam kapsanıyor. |

UC1 ve UC6 fonksiyonlarının hepsi 10'un altında: en karmaşıkları `validateReport` (CCN 9) ve `checkVerificationCode` (CCN 7). İkisi de aynı "erken dön" kalıbında, sadeleştirme gerekmedi.

**Güncelleme (2026-12-10):** `validateRating`, Hamza'nın PR #39'unda (#7) sadeleştirildi: puan aralığı ve "tamamlanmış alışveriş" koşulları `isValidScore` ve `isCompletedSale` yardımcılarına taşındı, davranış ve mesajlar aynı kaldı. Yeni ölçüm (aynı komut, lizard 1.26.1): `validateRating` **CCN 7**, `isValidScore` 3, `isCompletedSale` 2. Böylece iki modülde **CCN > 10 olan fonksiyon kalmadı**; tablodaki satır yalnızca ilk ölçümün kaydı olarak duruyor.

## 4. Kullanıcı testi

Canlı sitede (https://sqsgroup5.pages.dev, sunucu modu) takımdan olmayan 1 katılımcıyla yapıldı.

1. **Katılımcı:** Takım dışı, A. (adı gizlendi).
2. **Görev ve ortam:** Siteye kayıt olup giriş yapmak (UC1) ve bir ilanı bildirmek (UC6); ayrıca kendi isteğiyle telefondan fotoğraf çekip ilan açtı (UC2). Cihaz: iPhone 15, mobil tarayıcı.
3. **Takıldığı yer:** Yok. Kayıt formu, doğrulama kodu, giriş ve bildirme penceresinde duraksamadı, soru sormadı.
4. **Süre ve sonuç:** Tüm görevleri (kayıt, giriş, ilan bildirme ve fotoğraflı ilan açma) kısa sürede, kolayca ve sorunsuz tamamladı. Akışı "akıcı" buldu.
5. **İyileştirme / not:** Katılımcı bir sorun ya da öneri belirtmedi; UC1 ve UC6 görevleri ilk denemede tamamlandı.

## 5. Bulunan hatalar

| No | UC | Adımlar | Beklenen | Gerçek | Önem | Issue |
| --- | --- | --- | --- | --- | --- | --- |
| B1 | UC1 | Giriş sayfasında (1) kayıtlı olmayan `yok.boyle@istun.edu.tr` ve (2) kayıtlı `mert.koc@istun.edu.tr` için yanlış şifre gir | İki durumda da aynı mesaj ("E-posta ya da şifre hatalı."), böylece bir adresin sistemde kayıtlı olup olmadığı anlaşılmamalı (`services.js` içindeki `login` yorumu da bunu amaçlıyor) | Kayıtlı hesapta mesajın sonuna "Kalan deneme: 4" ekleniyor, kayıtsız hesapta eklenmiyor. Saldırgan hangi İSTÜN adreslerinin kayıtlı olduğunu tespit edebilir (hesap numaralandırma). Kilit mesajı da yalnızca kayıtlı hesaplarda çıkıyor | Orta (güvenlik) | #24 |

Not: Hata `public/src/services.js` içindeki `login` fonksiyonunda, domain katmanında değil. Bu yüzden birim testleri yakalamadı, kara kutu testi yakaladı. Düzeltme için olası bir yol: kalan deneme sayısını mesajda göstermemek ya da kayıtsız adres için de aynı biçimde sahte bir sayaç göstermek. Bu PR yalnızca testleri içeriyor. Düzeltme #24 için ayrı bir PR ile yapılacak.

# Katkılarım: Efe

**Sorumluluk:** sunucu altyapısı (#1), UC1 Kayıt ve giriş (#2), UC6 Raporlama (#3), bu iki UC'nin testleri (#4).

## Yapılan işler

* **Altyapı (PR #23):** Demoyu Cloudflare Pages Functions + D1'e taşıyan ortak temel: tüm tabloların şeması (`migrations/0001_init.sql`), uç nokta yardımcıları (`functions/_lib/db.js`), oturum ve yetki (`functions/_lib/auth.js`: HttpOnly cookie, `requireUser` 401, `requireRole` 403), istemci bağlantısı (`core/api.js`, `core/store.js`), CI ve ekibin kullandığı bağlanma notu (`docs/SUNUCU.md`). Sunucu yoksa site eski yerel demo moduna düşer; böylece geçiş sırasında canlı site hiç bozulmadı.
* **UC1 (PR #26):** Yalnızca `@istun.edu.tr` ile kayıt (taklit alan adları reddedilir), PBKDF2-SHA256 + kullanıcıya özel tuz, 6 haneli kod (10 dk, 5 deneme), 5 hatalı girişte 15 dk kilit (sayaç D1'de), askıya alınan hesap kontrolü, yalnızca uygulama içi `next` yönlendirmesi.
* **UC6 (PR #25):** İlan ve kullanıcı raporu; neden zorunlu, kendi ilanı/profili raporlanamaz, aynı hedef tekrar raporlanamaz, günde en fazla 5 rapor. Hedefin sahibi sunucuda bulunur, istemciden gelen değere güvenilmez. Rapor moderatörlere bildirim olarak düşer.
* **Tek doğruluk kaynağı:** Sunucu, kuralları `public/src/domain/*` saf fonksiyonlarından import eder. Aynı kural iki yerde yazılmadığı için istemci ve sunucu davranışı ayrışmaz.

## Test sonuçları (PR #22)

| Ölçüm | Sonuç |
| --- | --- |
| Kara kutu (tarayıcı, 375 px dahil) | 22 senaryo: UC1 12, UC6 10. 21 geçti, 1 kaldı (B1) |
| Dal kapsamı `domain/auth.js` | %83,33 → **%100** |
| Dal kapsamı `domain/trust.js` | %96,97 → **%100** |
| Sunucu testleri | Altyapı 10, UC1 7, UC6 6; her uç noktada yetki ihlali + geçersiz girdi + normal akış |
| Tüm testler (`npm test`, main) | 10 Aralık 2026 itibarıyla 97/97 geçti, CI her PR'da yeşil |

**McCabe (lizard):** UC1 ve UC6 fonksiyonlarının hepsi CCN ≤ 10; en karmaşıkları `validateReport` (9) ve `checkVerificationCode` (7). İkisi de iç içe dallanması olmayan "erken dön" zinciri; her koşul bir iş kuralına karşılık geldiği için sadeleştirmek karmaşıklığı yalnızca başka yere taşırdı. Ölçtüğüm iki modülde (`domain/auth.js`, `domain/trust.js`) ilk ölçümde sınırı aşan tek fonksiyon UC5'teki `validateRating` (11) idi; Hamza onu PR #39'da koşulları iki yardımcıya taşıyarak sadeleştirdi ve CCN 7'ye indi, böylece iki modülde aşım kalmadı. Proje genelindeki diğer aşımlar (ör. `validateListing`, `filterListings`, `transitionOffer`) Hüseyin'in ölçüm bölümünde (`docs/test/OLCUM.md`) ele alınıyor.

## Karşılaşılan kalite sorunları

* **B1, hesap varlığı sızıntısı (#24):** Kara kutu testi T1-09, kayıtlı hesapta "Kalan deneme: 4" yazarken olmayan hesapta yazmadığını gösterdi. Kodda "aynı mesaj" yorumu olmasına rağmen birim testleri bunu yakalamamıştı, çünkü testler mesajları tek tek kontrol ediyor ama iki durumu karşılaştırmıyordu. Düzeltme: iki durumda aynı mesaj, aynı durum kodu (401) ve aynı cevap süresi. Artık iki cevabı birebir karşılaştıran bir test var.
* **İstemciye güvenme:** Rapor hedefinin sahibi istemciden alınsaydı, sahte `ownerId` ile "kendi ilanını raporlayamazsın" kuralı aşılabilirdi. Sunucu sahibi kendisi bulur; bunun testi var.
* **Paralel çalışmada çakışma:** Dört kişi aynı `services.js` dosyasına dokunduğu için "herkes yalnızca kendi UC fonksiyonuna dokunur" kuralı ve ortak bağlanma kalıbı (`store.remote(...)`) belirlendi; PR'lar çakışmasız birleşti.

## Öğrendiklerim

* Kara kutu testi, birim testlerinin kaçırdığı bir güvenlik hatasını buldu. Kapsam yüzdesi tek başına kalite göstergesi değil; %100 dal kapsamına rağmen hata vardı.
* Kuralları saf fonksiyonlarda toplamak hem test etmeyi hem de sunucuya taşımayı kolaylaştırdı.
* Ortak altyapıyı ilk PR'da çıkarıp kalıbı yazılı hale getirmek, ekibin aynı anda çalışabilmesini sağladı.

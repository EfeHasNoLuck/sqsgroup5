# Mimari ve Phase 3 kararları

Bu belge, Phase 3 demosunda gösterilen mimariyi, değerlendirilen seçenekleri ve alınan teknik kararları özetler.

## 1. Katmanlar

```
views/  (arayüz)  ──▶  services.js  ──▶  domain/  (saf iş kuralları)
                              │
                              └──▶  core/store.js  (depolama / repository)
```

| Katman | Sorumluluk | Neden |
| --- | --- | --- |
| `domain/` | Doğrulama, teklif durum makinesi, buluşma slotları, rapor ve puan kuralları | DOM'a ve depolamaya bağımlı değil; doğrudan birim testiyle doğrulanır, Phase 4 McCabe ölçümü bu modüller üzerinden yapılır. |
| `services.js` | Domain kurallarını depolamayla birleştirir, bildirim üretir | Arayüzün tek giriş noktası. Her işlem `{ ok, error }` döndürür, hata yönetimi her yerde aynıdır. |
| `core/store.js` | Veriyi okur/yazar (demoda `localStorage`) | Repository deseni: Phase 4'te bu dosya Django REST API çağrılarıyla değiştirilebilir, üst katmanlar değişmez. |
| `views/` | Sayfalar ve bileşenler | Sadece servisleri çağırır; iş kuralı içermez. |

## 2. Değerlendirilen seçenekler ve kararlar

| Konu | Seçenekler | Karar ve gerekçe |
| --- | --- | --- |
| Demo dağıtımı | Django + sunucu (Render/PythonAnywhere) · Statik site (Cloudflare Pages) | **Statik site.** Phase 1'deki Django kararı backend için geçerli. Phase 3 demosunda arayüzü ve iş kurallarını göstermek, her `git push`'ta otomatik yayın almak ve sunucu maliyeti olmaması için statik dağıtım seçildi. Repository katmanı sayesinde Django API sonradan bağlanabilir. |
| Arayüz teknolojisi | React/Vue + build · Vanilla JS (ES modülleri) | **Vanilla JS.** Derleme adımı ve bağımlılık yok, bu da tedarik zinciri riskini ve kurulum sorunlarını azaltır. Her ekip üyesi kodu doğrudan okuyabilir. |
| Yönlendirme | History API · Hash router | **Hash router.** Statik barındırmada sunucu tarafı yönlendirme gerektirmez. |
| Test | Jest/Vitest · `node:test` | **`node:test`.** Node ile birlikte gelir, ek paket gerekmez, kapsam raporu da üretir. |
| Teklif mantığı | Dağınık if/else · Açık durum makinesi | **Durum makinesi** (`domain/offers.js`). Durum ve geçişler tek tabloda; test senaryoları doğrudan bu tablodan çıkarıldı. |

## 3. Güvenlik (security-by-design)

* **Kimlik:** Yalnızca `@istun.edu.tr` (ve alt alan adları) kabul edilir; `fakeistun.edu.tr`, `istun.edu.tr.evil.com` gibi taklitler reddedilir. 6 haneli doğrulama kodu 10 dakika geçerli ve en fazla 5 deneme hakkı var.
* **Kaba kuvvet:** 5 hatalı girişte hesap 15 dakika kilitlenir. Hata mesajı hesabın var olup olmadığını sızdırmaz.
* **Şifre:** Düz metin saklanmaz; PBKDF2-SHA256 (100.000 tur, kullanıcıya özel tuz) ile özetlenir. Bu, Django'nun varsayılan hasher'ına denk.
* **XSS:** Tüm HTML, kullanıcı verisini otomatik escape eden `html` şablonu ile üretilir (`core/dom.js`, `tests/dom.test.js`).
* **CSP ve başlıklar:** `public/_headers` dosyasında yalnızca kendi alan adından script/stil (`'unsafe-inline'` yok), `frame-ancestors 'none'`, `nosniff`, kısıtlı `Permissions-Policy` var.
* **Yetkilendirme:** Başkasının ilanını düzenleme/silme, kendi ilanına teklif, satıcı olmadan "satıldı" işaretleme ve moderatör olmadan karar verme hem domain hem servis katmanında engellenir.
* **Dosya yükleme:** Yalnızca JPG/PNG/WEBP ve en fazla 5 MB. Görsel tarayıcıda yeniden çizilip JPEG'e dönüştürülür; bu, meta veriyi (EXIF/konum) de temizler.
* **Açık yönlendirme:** Girişten sonraki `next` parametresi yalnızca uygulama içi yolları kabul eder.
* **Fiziksel güvenlik:** Buluşmalar yalnızca Sütlüce Kampüsü'ndeki belirli noktalarda (A ve B Blok çalışma odaları, C Blok'taki kütüphane, Kafe ve A Bahçesi; ana giriş hariç) ve satıcının müsait olduğu saatlerde planlanabilir. Kapora/havale isteyen ilanlar için uyarı gösterilir ve raporlama akışı vardır.

## 4. Kalite kapıları

* Her değişiklik bir dalda yapılır ve pull request ile birleştirilir; her PR başka bir üye tarafından incelenir (`.github/pull_request_template.md` kontrol listesi).
* GitHub Actions her PR'da `npm test` çalıştırır; testler geçmeden birleştirme yapılmaz.
* Domain katmanında satır kapsamı hedefi %90+ (şu an ~%93).

## 5. Phase 2'ye göre iyileştirmeler

* **Buluşma akışı eklendi:** Phase 1–2'de kapsam "teklif kabul edilince yüz yüze alışveriş" diye geçiyordu. Şimdi satıcı haftalık müsaitliğini girer, alıcı kabul edilen tekliften sonra bu saatlerden birini ve kampüs içindeki bir noktayı seçer. Çakışan buluşmalar engellenir.
* **Teklif durum makinesi netleşti:** Karşı teklif iki yönlü çalışıyor (satıcı ↔ alıcı); her karşı teklif 48 saatlik süreyi yeniler; kabul edilince ilana gelen diğer açık teklifler otomatik kapanır.
* **Ölçülebilir kurallar:** En düşük teklif ilan fiyatının %50'si, günlük rapor limiti 5, fotoğraf en fazla 5 MB gibi kurallar `domain/config.js` dosyasında tek yerde toplandı; test ve arayüz aynı değerleri kullanıyor.

## 6. Karşılaşılan sorunlar

* **Stack ile dağıtım uyumu:** Django, Cloudflare Pages'te çalışmıyor. Demo için statik mimari seçildi, repository katmanıyla geçiş yolu açık tutuldu.
* **Türkçe arama:** "çanta" ile "canta" eşleşmiyordu. `toLocaleLowerCase('tr')` ve Unicode normalizasyonuyla karakterden bağımsız arama yapıldı, testle sabitlendi.
* **Zaman ve saat dilimi:** Slot üretimi yerel saate göre yapılıyor. Testler sabit tarihlerle yazıldı ve gün başlangıcı yaz saati geçişlerine karşı her gün yeniden hesaplanıyor.
* **Yeniden çizimde kaybolan hata mesajları:** Depolama değişince sayfa yeniden çiziliyor ve giriş ekranındaki hata kayboluyordu. Ekran durumu görünüm modülüne taşındı (code review bulgusu).

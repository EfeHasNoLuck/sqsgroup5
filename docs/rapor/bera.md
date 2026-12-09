# Bera: Katkılarım (Phase 3-4)

## Rolüm ve Sorumlu Olduğum Kullanım Senaryoları

Kampüs Pazarı projesinde Frontend & UX Lead rolünü üstlendim ve **UC2 (İlan oluşturma/düzenleme/silme, görsel)** ile **UC3 (Arama ve filtreleme)** kullanım senaryolarının sahibiyim. Phase 4'te sunucu tarafı kodun (Cloudflare Pages Functions + D1) kabul ölçütlerini doğruladım, kara kutu/beyaz kutu/McCabe test raporu hazırladım, arayüzün mobil (375 px) ve erişilebilirlik geçişini yaptım ve bu sırada bulduğum hataları düzelttim.

## Phase 3-4 Kapsamında Yapılanlar

UC2/UC3 sunucu kodu (`functions/api/listings.js`) daha önce yazılmıştı; önce **Issue 11/12** kapsamında altı kabul ölçütünü (ilan görünürlüğü, yetkisiz düzenleme/silme 403, görsel tür/boyut doğrulama, Türkçe duyarsız arama, fiyat aralığı, fiyat düşünce bildirim) `npm run dev:api` üzerinde komut çıktısıyla kanıtladım; ikisi de kapatıldı.

**Issue 13 / PR 37** kapsamında `docs/test/bera.md` test raporunu hazırladım: UC2 için 9, UC3 için 7 kara kutu senaryosu (normal akış, hatalı girdi, yetki ihlali, 375 px dahil) gerçek demo hesaplarıyla tarayıcıda koşuldu; `domain/listings.js` dal kapsamı ölçüldü ve eksik bir dal için `functions/api/listings.js`'e test eklendi; `lizard` ile önceden (bu daldaki bir önceki commit'te) CCN 17/16/11 olan üç fonksiyonun küçük yardımcılara bölünerek 10'un altına indiği, davranışın değişmediği doğrulandı.

**Issue 14 / PR 46** kapsamında tüm sayfalar için 375/768/masaüstü + klavye/odak/kontrast/alt-metin/form-etiketi elle kontrol listesini (`docs/test/arayuz.md`) ve Playwright ile 5 otomatik arayüz duman testini (`npm run test:ui`, yalnızca devDependency) hazırladım.

Bu çalışma sırasında bana atanmış iki açık hata issue'suna (**#34, #42** — ilan detayında 375 px'te taşma) rastladım; **PR 47** ile kök nedeni (tek sütunlu izgaranın içerikten etkilenmesi) düzelttim.

## Test, Kapsam ve McCabe Sonuçları

`npm test` tüm PR'larımda yeşil kaldı (son hâli 98/98). `domain/listings.js` dal kapsamı **%96,15**, `functions/api/listings.js` **%91,43** — ikisi de proje hedefinin (%90) üzerinde. `lizard` ile ölçülen McCabe karmaşıklığında `validateListing` **17→8**, `filterListings` **16→4**, filtre callback'i **11→10** oldu; modülde artık eşik (10) üstü fonksiyon yok. Arayüz tarafında 375 px'te ve 768 px'te yatay taşma kalmadı; bulunan dört küçük arayüz hatası (ilan detayı taşması, moderatör menüsü taşması, düşük kontrastlı adım numarası, görünmeyen arama kutusu odak çerçevesi) ve iki ayrı atanmış hata (#34, #42) tek satırlık, davranış değiştirmeyen CSS düzeltmeleriyle giderildi.

## Karşılaşılan Kalite Sorunları

En dikkat çekici bulgu, ilan detay sayfasındaki tek sütunlu CSS Grid'in (`@media max-width:860px`) düz `1fr` kullanmasıydı: bu, izgara genişliğinin kendi içeriğine (satıcı kartındaki `white-space:nowrap` rozet, teklif formundaki `min-width` alanı) bağlı kalmasına izin veriyor, farklı kullanıcı/ilan/teklif durumlarında farklı büyüklükte taşmalara yol açıyordu — aynı kök nedenin iki ayrı ekip üyesi tarafından iki ayrı issue olarak (#34, #42) farklı sayılarla raporlanmasının nedeni de buydu. `grid-template-columns: minmax(0, 1fr)` ile izgara genişliği içerikten bağımsız sabitlendi; bu, tek bir CSS bileşenini yamamak yerine kök nedeni (izgara tasarımı) düzeltti.

Ayrıca dal yönetiminde bir süreç hatası oldu: UC2/UC3 sunucu kodu ve bir refactor commit'i PR açılmadan doğrudan `main`'e push edilmişti. Bu noktadan sonra her işi ayrı dal + PR ile yaptım ve kendi PR'larımı merge etmedim (incelemeci Hüseyin).

## Öğrenilenler

Bir arayüz taşma hatasını düzeltirken "hangi öğeyi gizlersem taşma düzelir" ikili arama yöntemi, CSS'i satır satır okuyarak tahmin etmekten çok daha hızlı ve güvenilir kök neden buldu. CSS Grid'de tek bir `1fr` sütununun, içindeki herhangi bir alt öğenin (nerede olduğu önemli değil) içerik genişliğinden etkilenebileceğini ve bunun `minmax(0, 1fr)` ile önlenmesi gerektiğini gördüm — bu, ileride benzer bir bileşen eklendiğinde tekrar aynı hatanın çıkmasını da önleyen, bileşen bazlı değil mimari bazlı bir düzeltmeydi. Kontrast ve odak göstergesi gibi erişilebilirlik kontrollerinin "göz kararı" değil, gerçek renk kodlarından hesaplanan kontrast oranlarıyla doğrulanması gerektiğini; aksi halde görünüşte "ince bir tasarım tercihi" gibi duran bir CSS satırının (`outline: none`) gerçek bir WCAG ihlaline dönüşebildiğini deneyimledim.

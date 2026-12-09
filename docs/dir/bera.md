# DIR Beyanı: Bera (UC2 İlan, UC3 Arama/filtre)

- **Proje:** Kampüs Pazarı (ikinci el kampüs pazarı demosu; vanilla JS + Cloudflare Pages Functions + D1)
- **Yazan:** Bera (Frontend & UX Lead, UC2 İlan ve UC3 Arama/filtre sahibi)
- **Tarih:** 2026-12-09 – 2026-12-10
- **Araçlar:** Claude Code (Sonnet 5), model kimliği `claude-sonnet-5`
- **Genel süreç notu:** UC2/UC3 sunucu kodu (`e0e283d`) ve ardındaki bir doğrulama/refactor commit'i (`619a993`) yanlışlıkla `main`'e doğrudan push edildi, PR açılmadı — bu bir süreç hatasıydı (kural: her iş dalda, PR ile, kendi PR'ımı ben merge etmem). Bu PR'lar da dahil olmak üzere bu noktadan sonraki tüm işler dal + PR akışıyla yapıldı; incelemeci her PR'da huseyincancalti.

## G1: UC2/UC3 sunucu doğrulama (Issue #11, #12)

- **D (Design):** `functions/api/listings.js` zaten `main`'de mevcuttu (`e0e283d`); görev, issue'ların kabul ölçütlerini (ilan görünürlüğü, yetkisiz düzenleme/silme 403, görsel tür/boyut sunucuda doğrulama, Türkçe duyarsız arama, fiyat aralığı, fiyat düşünce favorileyene bildirim) tek tek, komut çıktısıyla doğrulamaktı.
- **I (Implementation):** Kod değişikliği yapılmadı; `npm run dev:api` (yerel D1) üzerinde her kabul ölçütü için gerçek istek/yanıt çiftleri üretildi (`node --test tests/*.test.js`: 79/79).
- **R (Review):** Altı kabul ölçütünün hepsi karşılandı; kanıt (komut çıktısı) issue #11 ve #12'ye yorum olarak eklendi, ikisi de kapatıldı.

## G2: UC2/UC3 test raporu — kara kutu, beyaz kutu, McCabe (Issue #13, PR #37)

- **D (Design):** `docs/test/efe.md` biçimi izlenerek `docs/test/bera.md` planlandı: UC2/UC3 için en az 6'şar senaryo (normal/hatalı girdi/yetki ihlali), `domain/listings.js` dal kapsamı >= %90, `lizard` ile McCabe önce/sonra tablosu. Daldaki (`bera/uc2-uc3-test`) önceki bir commit (`619a993`, bu sayfaya gelmeden önce yazılmış) `validateListing`/`filterListings`'i zaten küçük fonksiyonlara bölmüştü; bu bölmenin davranışı değiştirmediği bu PR'da doğrulandı.
- **I (Implementation):** Dal, PR #37'den önce `main`'den (Hüseyin'in UC7/UC8 ve kalite aracı PR'ları dahil) geri kalmıştı; önce `main` dala birleştirildi (rebase/force-push yapılmadı), yanlışlıkla silinmiş `package-lock.json` alanları düzeltildi. `tests/api-listings.test.js`'e ilan güncellemede yeni fotoğraf yükleme yolunu kapsayan bir test eklendi (`functions/api/listings.js` dal kapsamı %87,50 → %91,43). UC2 için 9, UC3 için 7 kara kutu senaryosu tarayıcıda (Claude Code içindeki Chromium paneli, `npm run dev:api`, Node 22.14.0) gerçek demo hesaplarıyla (375 px dahil) koşuldu.
- **R (Review):** `npm test` 90/90; `domain/listings.js` dal kapsamı %96,15, `functions/api/listings.js` %91,43 (ikisi de %90 eşiğinin üstünde). `lizard`: `validateListing` CCN 17→8, `filterListings` 16→4, filtre callback'i 11→10 (eşiğin altında). Test sırasında bulunan tek hata (alt bilgi metni sunucu modunda yanlış) `domain/listings.js` kapsamı dışında olduğu için ayrı bug issue'su (#35) olarak açıldı, bu PR'da düzeltilmedi. Hüseyin inceledi ve merge etti.

## G3: Arayüz testleri, 375/768/erişilebilirlik (Issue #14, PR #46)

- **D (Design):** Tüm sayfalar için 375/768/masaüstü + klavye/odak/kontrast/alt-metin/form-etiketi elle kontrol listesi (`docs/test/arayuz.md`) ve Playwright ile 5 otomatik duman testi (giriş, arama, ilan detayı, favori ekleme, teklif verme) planlandı; Playwright yalnızca devDependency, `npm run test:ui`.
- **I (Implementation):** Kontrol listesi gerçek tarayıcıda koşuldu (yerel demo, `npm run dev`). Bulunan 4 küçük hata (ilan detayında 375 px taşma — `.seller` sarmıyordu; 768 px'te moderatör menüsü taşıyordu — menü kırılma noktası 760→860; adım numaralarında düşük kontrast, `--muted-2`→`--muted`; arama kutusunun odak çerçevesi `outline:none` ile görünmez durumdaydı) tek satırlık CSS düzeltmeleriyle aynı PR'da giderildi (davranış değiştirmeyen, demo ilkesine uygun küçük düzeltmeler).
- **R (Review):** `npm test` 94/94, `npm run test:ui` 5/5. Düzeltmeler öncesi/sonrası `scrollWidth`/`clientWidth` ölçümleriyle doğrulandı (örn. moderatör menüsü 792/768 → 768/768). Hüseyin incelemesi bekleniyor (PR #46 açık).

## G4: İlan detayında 375 px taşması — ek bulunan hata (Issue #34, #42, PR #47)

- **D (Design):** Issue #16 üzerinde çalışırken, bana atanmış iki açık bug issue'su (#34 Hamza, #42 Hüseyin — ikisi de ilan detayında 375 px'te `.offer-box`/sayfa taşması) fark edildi; #14 kapsamında bulduğum `.seller` hatasıyla aynı bölgeye dair olup olmadığı araştırıldı.
- **I (Implementation):** Hata ayıklama, `.seller`'ı (ve ayrı ayrı `.detail__media`/`.detail__info`'yu) gizleyerek hangi öğenin tek sütunlu `.detail` grid'ini içerikle genişlettiğini izole etti. İki kök neden bulundu: (1) `.seller`'ın sarmaması (G3'te kısmen düzeltilmişti), (2) `.detail`'in mobilde düz `grid-template-columns: 1fr` kullanması — bu, izgara genişliğinin içerikten (teklif formundaki `min-width:160px` gibi) etkilenmesine izin veriyordu. Issue #42'nin önerdiği `minmax(0, 1fr)` düzeltmesi uygulandı, `.seller`'a `flex-wrap: wrap` eklendi.
- **R (Review):** Anonim ve giriş yapmış (taze/kabul edilmiş/bekleyen teklif durumlarında, 5 farklı ilan) durumlarda 375 px'te `scrollWidth === clientWidth` doğrulandı; 768/860/masaüstünde (iki sütunlu düzen dahil) regresyon yok. `npm test` 98/98. Hüseyin incelemesi bekleniyor (PR #47 açık).

## G5: DIR beyanı ve rapor bölümü (Issue #16, bu PR)

- **D (Design):** `docs/dir/huseyin.md` ve `docs/rapor/huseyin.md` biçimi örnek alındı; her görev için ayrı D/I/R maddesi, tarih ve araç/model bilgisi.
- **I (Implementation):** Bu belge, `docs/rapor/bera.md` ve `docs/AI-KULLANIMI.md`'ye geriye dönük satırlar (G1–G5, kullandığım tek araç Claude Code/Sonnet 5) eklendi.
- **R (Review):** Tüm sayılar (test/kapsam/CCN) ilgili PR'ların açıklamalarından ve `docs/test/bera.md`, `docs/test/arayuz.md`'den birebir alındı; uydurma veri yok.

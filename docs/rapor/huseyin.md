# Hüseyin: Katkılarım (Phase 3-4)

## Rolüm ve Sorumlu Olduğum Kullanım Senaryoları
Kampüs Pazarı projesinde (vanilla JS, Cloudflare Pages Functions ve D1 tabanlı ikinci el kampüs pazarı demosu) QA Lead rolünü üstlendim. Bunun yanında ürün kapsamındaki **UC7 (Moderasyon)** ve **UC8 (Favoriler)** kullanım senaryolarının sahibi olarak geliştirme, test ve kalite doğrulama süreçlerini yürüttüm. Phase 3-4 sürecinde görev dağılımını ve kapsamı onayladım, issue/PR akışını yönettim ve geliştirme sürecinde hiçbir PR'ın kendi yazarı tarafından merge edilmemesi kuralını uygulayarak tüm PR'larımın Hamza tarafından incelenip merge edilmesini sağladım.

## Phase 3-4 Kapsamında Yapılanlar
İlk olarak **Issue 17 / PR 28** kapsamında UC7 ve UC8 sunucu uç noktalarını (`functions/api/moderation.js`, `favorites.js` ve `notifications.js`) hayata geçirdim. Tasarımda Efe'nin `docs/SUNUCU.md` dokümanındaki altyapı kalıbını izledim, iş kurallarını kopyalamak yerine doğrudan `domain/trust.js`'ten import ettim ve moderatör rolünün sunucu tarafında zorunlu olmasını şart koştum. Bu kapsamda Claude Code (Sonnet 5.5) ile uç noktalar ve 10 sunucu testi üretildi; kapsamı, iş kurallarını ve PR akışını ise kendim belirledim.

İkinci olarak **Issue 18 / PR 29** kapsamında `docs/test/huseyin.md` test raporunu hazırladım. Üçüncü olarak **Issue 20 / PR 27** ile projenin otomatik kalite ölçümünü sağlayan `npm run quality` aracını ve `docs/test/OLCUM.md` raporunu ekledim. Son olarak **Issue 19 / PR 31** kapsamında canlı D1 yükleme adımlarını `README`'ye ekledim ve canlı ortam için `docs/test/deploy.md` duman testi listesini oluşturdum.

## Test, Kapsam ve McCabe Sonuçları
Sunucu tarafında `npm test` çalıştırıldığında tüm testler **89/89** geçti (PR #28 sırasında; 10 Aralık itibarıyla `main`'de 94/94) ve yeni eklenen sunucu dosyalarında **%100 dal kapsamı** elde edildi. Ayrıca yerel D1 üzerinde moderatör olmayan bir hesapla moderasyon karar isteği gönderildiğinde **403** yanıtı döndüğü doğrulandı ve CI süreci yeşil tamamlandı.

`docs/test/huseyin.md` raporunda UC7 için 18, UC8 için 14 olmak üzere 375 px mobil görünümünü de kapsayan toplam **32 kara kutu senaryosu** ele alındı; koşulan senaryolarda hata bulunmadı. Kod kapsamı incelemesinde `domain/trust.js` içindeki UC7/UC8 fonksiyonlarının dal kapsamı **%100** ölçüldü; dosya genelindeki dal kapsamı ise **%98,59** olup kapsanmayan tek dal UC6'da yer almaktadır. `lizard` ile yapılan McCabe (CCN) analizinde `trust.js` ortalama CCN değeri **2,7** çıkarken, `decide=11` ve `validateRating=11` fonksiyonları eşik üstü değerleri nedeniyle raporda ayrıca yorumlandı.

## Karşılaşılan Kalite Sorunları ve Eksik Kalan Doğrulamalar
Kalite ölçüm aracı (`npm run quality`) için **kapsam >= %90** ve **CCN <= 10** eşikleri tanımlandı. Aracın gerçek kod tabanında çalıştırılması sonucunda çeşitli eşik aşımları tespit edildi: `auth.js` dal kapsamı **%83,33**, `meetups.js` satır kapsamı **%88,29** düzeyinde kaldı; McCabe karmaşıklığında ise `validateListing` (**17**), `filterListings` (**16**), `transitionOffer` (**11**) ve `validateRating` (**11**) fonksiyonları 10 eşiğini aştı. Araç bu gerçek durumu gizlemeden yansıtmak amacıyla bilinçli olarak kırmızı sonuç vermektedir.

Süreç içinde karşılaşılan diğer sorunlar ise şunlardır:
- **K7-08 senaryosu** şifreli giriş özelliği o aşamada `main` dalında bulunmadığı için koşulamadı.
- Üst üste açılan PR'ların merge edilmesi sonrasında `docs/AI-KULLANIMI.md` dosyasında çakışma oluştu ve bu çakışma elle çözüldü.
- **UC7/UC8 için gerçek kullanıcı testi yapılmadı.** Takım dışı katılımcı zamanında ayarlanamadı; yerine, açıkça etiketlenmiş bir **AI persona simülasyonu** yapıldı (`docs/test/ux-simulasyon.md`: üç persona, üç Gemini 4 modeli). Simülasyonun öne sürdüğü bulguların önemli bir kısmı kod karşısında yanlış çıktı ve elendi; doğrulanan 5 UX bulgusu (U1–U5) açık bırakıldı. Simülasyon gerçek kullanıcı testinin yerini tutmaz, yalnızca hipotez üretir.
- **Canlı duman testi** 10 Aralık 2026'da koşuldu (`scripts/smoke-live.mjs`, 20/20 kontrol geçti). Simülasyondan bağımsız canlı 375 px ölçümü gerçek bir hata buldu (ilan detayı yatay taşıyor, issue #42); Bera düzeltti ve issue kapandı. Canlıda buluşma/puan adımları ve 5 hatalı deneme kilidi ayrıca koşulmadı (birim testlerde kanıtlı).

## Öğrenilenler
Bu süreçte iş kurallarını tek bir domain modülünden (`domain/trust.js`) paylaşmanın hem tutarlılığı hem de test edilebilirliği koruduğunu, yetkilendirme kontrollerinin ise yalnızca istemcide değil sunucu katmanında (403 doğrulamasıyla) zorunlu tutulmasının kritik olduğunu gördüm. Kalite ölçüm aracının mevcut eşik aşımlarını kırmızı olarak raporlaması, metrikleri süslemek yerine gerçek teknik borcu görünür kılmanın değerini gösterdi. Ayrıca paralel PR akışında ortak belgelerde (`docs/AI-KULLANIMI.md`) merge çakışmalarının kaçınılmaz olduğunu ve yapay zeka destekli üretimde bile kapsam, mimari kurallar ve çapraz inceleme sorumluluğunun insanda kalması gerektiğini deneyimledim.

> Taslak agy (Gemini 4 Neon) ile yazıldı; bütün sayılar `docs/test/huseyin.md`, `docs/test/OLCUM.md` ve PR #27–#29, #31'den doğrulandı. Duman testi sonucu ve AI persona simülasyonu işlendi (10 Aralık 2026 son durum).

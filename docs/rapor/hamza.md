# Kişisel Katkı Özeti – Ahmed Hamza Kerman

**Rol:** Project Lead / Scrum Master · **Sorumlu Alanlar:** UC4 (Teklifler), Kampüste Buluşma, UC5 (Satıldı + Puanlama), Phase 2 Belgeleri, Final Rapor ve PR İnceleme (`huseyincancalti` → `Hamza-Kerman`).

## 1. Geliştirme ve Mimari Katkılar (`#6`, PR `#33`)

- **UC4 Teklifler (`functions/api/offers.js`, `functions/api/state.js`):** Teklif oluşturma, kabul, ret, iki yönlü karşı teklif ve geri çekme uç noktalarını `public/src/domain/offers.js` durum makinesine bağladım. İlan fiyatının %50 alt sınırı, kendi ilanına teklif yasağı (`403`), kabulde diğer açık tekliflerin otomatik kapanması ve `GET /api/state` okumasında 48 saatlik süre dolumunun sunucu tarafında hesaplanması (`sweepExpiredOffers`) sağlandı.
- **Kampüste Buluşma (`functions/api/meetups.js`):** Satıcının haftalık müsaitlik kaydını doğrulayan `availability`, kabul edilmiş teklif için 30 dk slot ve güvenli kampüs noktası seçen `schedule` ve `cancel` uç noktalarını yazdım. Çakışan saat slotları ve ana giriş (`ana-giris`) gibi kampüs dışı noktalar sunucu tarafında (`400`) reddedilir.
- **UC5 Satıldı + Puanlama (`functions/api/ratings.js`):** Yalnızca satıcının kabul edilmiş teklifle ürünü satıldı işaretlemesi (`mark-sold`, planlı buluşmaların `completed` olması, açık tekliflerin kapanması ve favorilerden düşme) ile tarafların birbirine 1–5 arası bir kez puan vermesi (`rate`) eklendi.
- **İstemci Bağlantısı (`services.js`, `flows.js`, `listing.js`, `account.js`):** 7 servis fonksiyonu `store.isServer()` ile sunucu moduna bağlandı, sunucusuz yerel demo modu bozulmadan korundu.

## 2. Test, Kapsam ve McCabe Yorumu (`#7`)

- **Otomatik testler ve kapsam:** `tests/api-offers-meetups-ratings.test.js` ve `tests/uc4-uc5-kapsam.test.js` ile toplam test sayısı 97'ye çıktı (97/97 geçti). Kendi sorumluluğumdaki domain modüllerinin tamamı (`offers.js`, `meetups.js`, `trust.js`) **%100 satır, %100 dal ve %100 fonksiyon** kapsamına; sunucu uç noktaları ise **%100 satır, %92.8–100 dal** kapsamına ulaştı.
- **McCabe (`lizard`) sadeleştirmesi:** İlk ölçümde eşik üstü (CCN > 10) çıkan iki UC4/UC5 fonksiyonu (`transitionOffer` CCN 11 → **8**, `validateRating` CCN 11 → **7**) davranış korunarak yardımcı fonksiyonlara ayrıldı; tüm UC4/UC5/buluşma domain ve sunucu fonksiyonları **CCN ≤ 10** hedefine indirildi (`validateMeetupRequest` CCN 10 sınırında, düz erken-dönüş yapısında bırakıldı).
- **Kara kutu ve kullanıcı testi:** Yerel `dev:api` (Cloudflare Pages + D1) üzerinde 22 kara kutu senaryosu (masaüstü + 375 px mobil) koşuldu (21/22 geçti). 375 px mobilde `#/ilan/l1` teklif kutusunun (`.offer-box`, `right=415px`) yatay taştığı yakalandı ve **#34** (`bug`) olarak açıldı (PR `#47`'de düzeltildi). Takım dışından 1 anonim gönüllü ile Windows/Opera üzerinde yapılan gerçek kullanıcı testinde katılımcı 3 görevi 1–2 dakikada tamamladı; "Teklifler" sekmesini ilk birkaç saniye fark edememesi ve satıcının alıcıyı puanlamasını beklenmedik bulması iyileştirme gözlemi olarak `docs/test/hamza.md` Bölüm 4'e işlendi.

## 3. Belgeler, Koordinasyon ve Çıkarılan Dersler (`#8`, `#9`, `#10`)

- **Phase 2 belgeleri (`#8`):** UC1–UC8 gereksinim tablosu, `scripts/quality.mjs` ile hizalı ölçülebilir kalite kapıları, test planı ve OWASP/NIST/KVKK dayanaklı risk analizi `docs/phase2/` altında hazırlandı.
- **Final rapor iskeleti (`#9`) ve akran incelemeleri:** `docs/rapor/RAPOR.md` ders yapısına göre oluşturuldu; inceleme halkasında Hüseyin'in `#27`, `#28`, `#29`, `#31`, `#32` PR'ları CI yeşil olduktan sonra merge commit ile birleştirildi.
- **Çıkarılan ders:** Birim ve API testleri %100 geçse dahi mobil düzen taşması (`#34`) gibi gerçek kullanıcı sorunları yalnızca 375 px tarayıcı testinde ortaya çıktı. Ayrıca aynı saf domain fonksiyonlarının istemci ve sunucuda ortak kullanımı kural tutarlılığını ve McCabe disiplinini ciddi biçimde kolaylaştırdı.

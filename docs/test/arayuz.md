# Arayüz testleri: mobil (375 px), tablet (768 px) ve erişilebilirlik

**Sorumlu:** Bera · **Issue:** #14 · **Tarih:** 2026-12-10
**Ortam:** Yerel demo (`npm run dev`, `http://localhost:5173`, localStorage), Node 22.14.0, Claude Code içindeki Chromium paneli.

## 1. Elle kontrol listesi

Tüm rotalar üç genişlikte (375 px, 768 px, masaüstü 1280 px) ve anonim + her rol (alıcı `u1`, satıcı, moderatör) ile denendi: `/`, `/nasil-calisir`, `/guvenlik`, `/kesfet`, `/giris`, `/ilan/:id`, `/ilan-ver`, `/ilan/:id/duzenle`, `/hesabim` (tüm sekmeler), `/moderasyon`.

| Kontrol | 375 px | 768 px | Masaüstü | Not |
| --- | --- | --- | --- | --- |
| Yatay kaydırma/taşma yok (`scrollWidth === clientWidth`) | ✅ | ✅ | ✅ | İki hata bulundu ve düzeltildi: ilan detayında satıcı kartı (375 px) ve moderatör menüsü (768 px). Aşağıya bkz. |
| Klavye ile gezinme (Tab sırası, formlar, modallar) | ✅ | ✅ | ✅ | Giriş/kayıt, ilan ver, teklif, rapor, karşı teklif formları Tab sırasıyla dolduruldu; modallar (`openModal`, `public/src/views/ui.js:116-137`) açılışta ilk alana odaklanıyor, Escape ile kapanıyor, kapanınca odak tetikleyici düğmeye dönüyor. |
| Odak görünürlüğü (`:focus-visible`) | ✅ | ✅ | ✅ | Genel kural `public/assets/css/styles.css:53`; bir istisna (arama kutusu) bulundu ve düzeltildi, bkz. aşağı. |
| Kontrast (metin/arkaplan, odak göstergesi) | ✅ | ✅ | ✅ | İki düşük kontrast bulundu ve düzeltildi (adım numaraları, arama kutusu odak çerçevesi), bkz. aşağı. |
| Görsellerde alt metin | ✅ | ✅ | ✅ | Uygulamadaki 4 `<img>` etiketinin hepsinde anlamlı `alt` var (`grep -rn "<img" public/src/`): hero görseli, ilan kartı görseli (`alt="${listing.title}"`), seçilen fotoğraf önizlemesi. Dekoratif ikonlar `aria-hidden="true"`. |
| Formlarda etiketler | ✅ | ✅ | ✅ | Giriş/kayıt, ilan ver/düzenle, arama/filtre, teklif, karşı teklif, rapor formlarındaki her `<input>/<select>/<textarea>` bir `<label for>` ile eşleşiyor (doğrulama kodu alanı `sr-only` etiketle). Yıldız puanlama ve buluşma saat seçimi düğmeleri `aria-label` kullanıyor. |

### Bulunan ve düzeltilen hatalar

1. **İlan detayında yatay taşma (375 px).** `.seller` satırı (avatar + ad/bölüm/puan + "İSTÜN doğrulandı" rozeti) `flex-wrap` tanımlamıyordu; rozetin `white-space: nowrap` metni dar ekranda satırı zorlayıp tek sütuna inmiş `.detail` grid'ini (`public/assets/css/styles.css:342`) 375 px'te ~53 px taşırıyordu (açıklama metni ekranın sağından kesiliyordu). **Düzeltme:** `.seller { ...; flex-wrap: wrap; }` (`styles.css:354`). Kanıt: `document.documentElement.scrollWidth` düzeltme öncesi 428, sonrası 375 (`clientWidth` ile eşit).
2. **Moderatör menüsü 768 px'te taşıyor/kesiliyordu.** Üst menü `@media (max-width: 760px)`'te hamburger menüye dönüyordu; 768 px tam bu eşiğin hemen üzerinde kaldığından menü hâlâ yatay haldeydi ve moderatöre özel ekstra "Moderasyon" bağlantısıyla birlikte "İlan ver" düğmesi ekrana sığmıyor, sağdan kesiliyordu (ekran görüntüsünde "+ İlan V..." görünüyordu). Dosyadaki diğer tüm tablet kırılma noktaları (`.detail`, `.campus`, `.tiles`, `.editor`) zaten 860 px kullanıyor. **Düzeltme:** Menü ile ilgili kurallar (`.nav-links`, `.menu-toggle`, `.nav-sell`, `.globalnav__inner`) ayrı bir `@media (max-width: 860px)` bloğuna taşındı (`styles.css:477-489`); geri kalan 760 px bloğu (form, hero, vb.) dokunulmadan bırakıldı. Kanıt: düzeltme öncesi `scrollWidth` 792 / `clientWidth` 768; sonrası ikisi de 768. Hamburger menüsü açılıp kapandığı ve bağlantıların hepsi (Keşfet, Nasıl çalışır, Güvenlik, Hesabım, Moderasyon) göründüğü doğrulandı.
3. **Düşük kontrastlı adım numaraları ("01/02/03").** `.tile__num` (`styles.css:198`) `--muted-2` (#86868b) kullanıyordu; beyaz zemine karşı kontrast oranı ~3.62:1, WCAG AA'nın normal metin için istediği 4.5:1'in altında (15 px kalın yazı "büyük metin" eşiğini de karşılamıyor). **Düzeltme:** Renk `--muted` (#6e6e73) yapıldı, kontrast ~5.07:1'e çıktı. `--muted-2`'nin diğer iki kullanımı (`.card__placeholder`, `.thumb`) simge rengi olduğu ve simgeler için eşik 3:1 olduğu için değiştirilmedi.
4. **Arama kutusunun odak göstergesi neredeyse görünmezdi.** `.searchbar input { outline: none; }` ile varsayılan odak çerçevesi kapatılmış, yerine yalnızca `.searchbar:focus-within` ile kutunun kenarlığı `transparent`'tan `var(--line)`'a (#d2d2d7) dönüyordu — beyaz zemine karşı kontrastı ~1.5:1, odak göstergeleri için WCAG 1.4.11'in istediği 3:1'in çok altında. **Düzeltme:** `outline: none` satırı kaldırıldı (`styles.css:262`); arama kutusu artık her yerde kullanılan genel `:focus-visible` çerçevesini (3 px, kırmızımsı, `styles.css:53`) miras alıyor, diğer tüm odaklanabilir öğelerle tutarlı.

Dördü de `public/assets/css/styles.css` içinde, küçük ve davranış değiştirmeyen tek satırlık düzeltmeler; `npm test` (94/94) ve `npm run test:ui` (5/5) bu PR'da yeşil kalıyor.

## 2. Otomatik arayüz duman testleri

Playwright (`@playwright/test`, yalnızca devDependency — `package.json`'da çalışma zamanı bağımlılığı eklenmedi), `playwright.config.js` yerel demo sunucusunu (`npm run dev`, `localhost:5173`) otomatik başlatıyor. Komut: `npm run test:ui`.

`tests/ui/smoke.spec.js` — 5 senaryo (her biri localStorage'ı temizleyerek bağımsız başlıyor):

1. **Giriş:** tek tıkla demo hesabıyla (`u1`) giriş, `#/hesabim`'e yönlenme ve kullanıcı adının göründüğü doğrulanır.
2. **Arama:** "canta" (Türkçe duyarsız) araması "Sırt Çantası"nı buluyor mu.
3. **İlan detayı:** Keşfet listesinden bir ilana tıklanınca doğru başlık/fiyatla detay sayfası açılıyor mu.
4. **Favori ekleme:** Giriş yapmış kullanıcı başkasının ilanını favoriliyor, düğme metni ve `aria-pressed` güncelleniyor mu.
5. **Teklif verme:** Giriş yapmış alıcı bir ilana teklif veriyor, "Satıcıda" durumu görünüyor mu.

```
Running 5 tests using 1 worker
  ✓ giriş: tek tıkla demo hesabıyla giriş yapılır
  ✓ arama: "canta" araması Türkçe duyarsız şekilde "Sırt Çantası"nı bulur
  ✓ ilan detayı: keşfet listesinden bir ilana tıklanınca detay sayfası açılır
  ✓ favori ekleme: giriş yapmış kullanıcı başkasının ilanını favoriler
  ✓ teklif verme: giriş yapmış alıcı bir ilana teklif verir
  5 passed (1.9s)
```

## 3. Kabul ölçütü

Kontrol listesi dolduruldu (bölüm 1); `npm run test:ui` tek komutla yerelde geçiyor (bölüm 2); 375 px'te (ve artık 768 px'te) yatay kaydırma/taşma yok. Bulunan 4 küçük hata bu PR'da doğrudan düzeltildi (ayrı issue açılmadı, çünkü hepsi tek satırlık, davranış değiştirmeyen CSS düzeltmeleriydi).

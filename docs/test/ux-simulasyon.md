# UX simülasyonu: AI persona'larla bilişsel yürüme (UC7 Moderasyon, UC8 Favoriler)

> **Bu belge gerçek bir kullanıcı testi DEĞİLDİR.** Takım dışı katılımcıyla test yapılamadığı için, yerine AI persona simülasyonu yapıldı. Persona çıktıları gerçek davranış ya da gerçek kullanıcı sözü sayılmaz; yalnızca **hipotez** üretir. Hipotezler gerçek ekran ve kodla karşılaştırıldı; yalnızca doğrulananlar bulgu olarak yazıldı. Gerçek kullanıcı testi yapılırsa bu belgenin yerine/yanına eklenmelidir.

## Yöntem

- **Tarih:** 10 Aralık 2026. **Hedef:** canlı site (`sqsgroup5.pages.dev`), UC7 (rapor kuyruğu, karar) ve UC8 (favori, favori sayacı, fiyat düşüşü bildirimi).
- **Girdi:** Canlı sitede demo hesaplarıyla gezilip kaydedilen gerçek ekran metinleri (Ekler). Persona'lar yalnızca bu metni bildi, olmayan özellik uydurmamaları istendi.
- **Persona'lar ve modeller (agy CLI):**

| Persona | Model | Görevler |
| --- | --- | --- |
| P1 İlk sınıf öğrencisi, telefonda, aceleci | Gemini 4 Neon (medium) | Favori ekle/çıkar, fiyat düşüşü ve sayaç |
| P2 Öğrenci İşleri moderatörü, temkinli | Gemini 4 Carbon (medium) | Rapor incele, ilanı kaldır, profil raporuna karar |
| P3 Dolandırıcılık yaşamış, güven arayan öğrenci | Gemini 4 Hydrogen (medium) | Favori, fiyat bildirimi, "şikayetim ne oldu?" |

- **Çerçeve:** Bilişsel yürüme + Nielsen'in 10 sezgisel ilkesi, şiddet 0–4.
- **Doğrulama:** Her öne çıkan bulgu canlı ekran ve kaynak koduyla karşılaştırıldı (kaynak dosya:satır aşağıda).

## 1. Simülasyonun öne sürdüğü ama gerçekte OLMAYAN sorunlar (reddedildi)

| Persona iddiası | Gerçek durum | Kanıt |
| --- | --- | --- |
| P3: Şikayet eden kullanıcı raporunun sonucunu öğrenemiyor | Karar verilince raporlayana bildirim gidiyor | `functions/api/moderation.js:77` |
| P3: Şikayetçinin adı satıcıya gidiyor mu belirsiz | Form "kimliğin karşı tarafla paylaşılmaz" diyor | `public/src/views/flows.js:200` |
| P3: İlan detayında favori sayısı yok | "N kişi favoriledi" gösteriliyor | `public/src/views/listing.js:98` |
| P1/P3: Favori kartında çıkarma yok | Her kartta kalp var, etiketi "Favorilerden çıkar" | `public/src/views/ui.js:26` |
| P1/P3: Kalp düğmesinin durumu belirsiz | "Favorilere ekle" / "Favorilerde" etiketi ve `aria-pressed` var | `public/src/views/listing.js:24` |
| P1: Dar ekranda menü sığmıyor | "Menüyü aç" düğmesi var | canlı ölçüm, 375 px |

Bu tablo simülasyonun sınırını gösterir: modeller ekranı görmeden tahmin yürüttüğü için incelenen iddiaların önemli bir kısmı yanlış çıktı. Bu yüzden doğrulanmamış bulgu rapora alınmadı.

## 2. Doğrulanan bulgular

| # | İlke | Bulgu | Şiddet | Kaynak | Öneri | Durum |
| --- | --- | --- | :-: | --- | --- | --- |
| U1 | Kullanıcı kontrolü | Moderasyon kararı onay penceresinde gerekçe alanı yok ve karar geri alınamıyor (`confirmDialog` yalnızca metin) | 3 | P2, `views/ui.js:142` | Demo kapsamı dışı; "bilinen sınırlılık" olarak belgelenir. İleride: kararı geri al + gerekçe | Açık |
| U2 | Yardım | Fiyat düşüşü bildirimi bilgisi yalnızca favori listesi **boşken** görünüyor | 2 | P1, P3, `views/account.js:231` | Favoriler sekmesinin üstüne tek satır: "Fiyat düşünce Bildirimler'e haber veririz" | Açık |
| U3 | Hata önleme | Profil raporunda "uyar" ile "banla" arasında ölçüt/rehber ekranda yok | 2 | P2 | Kuyruk kartına tek satır yaptırım rehberi | Açık |
| U4 | Tanıma | Moderatör kartında ilan bağlantısı var ama satıcının önceki raporları yok | 2 | P2, `views/moderation.js:13` | Satıcının açık/kapalı rapor sayısını göster | Açık |
| U5 | Esneklik | Moderasyon düğmeleri mobilde 36 px yüksekliğinde (44 px önerisi altında) | 1 | Canlı ölçüm | Mobilde `btn--sm` yerine normal boy | Açık |

## 3. Simülasyondan bağımsız, canlı ölçümle bulunan gerçek hata

| # | Bulgu | Şiddet | Issue |
| --- | --- | :-: | --- |
| B1 | 375 px'te ilan detayı yatay taşıyor (scrollWidth 403, clientWidth 375); teklif formu ve medya 381 px | 3 | [#42](https://github.com/EfeHasNoLuck/sqsgroup5/issues/42) |

Diğer sayfalar (giriş, ana sayfa, keşfet, hesabım, moderasyon) 375 px'te taşmıyor.

## 4. Sınırlılıklar

- Persona'lar gerçek kullanıcı değildir; zamanlama, hata yapma, duygu ve bağlam gerçek testte farklı çıkar.
- Aynı model ailesi (Gemini 4) kullanıldı; ortak önyargılar olabilir.
- Persona'lar ekranı görmedi, kayıtlı metni okudu; görsel tasarım, renk ve yerleşim değerlendirilmedi.
- Bu belge **kullanıcı testinin yerini tutmaz**; zamanlama nedeniyle yapılan bir ön değerlendirmedir.

## Ekler

- Ekran metinleri ve persona çıktıları (değiştirilmeden): [ux-simulasyon-ham.md](ux-simulasyon-ham.md).

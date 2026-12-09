# Phase 2 – Güvenlik ve KVKK Risk Analizi

**Proje:** Kampüs Pazarı (İSTÜN SWE401 Grup 5) · **Sorumlu:** Ahmed Hamza Kerman · **Issue:** #8  
**Mimari Referans:** [docs/ARCHITECTURE.md](../ARCHITECTURE.md) (Bölüm 3 – Güvenlik / *security-by-design*)

## 1. Kişisel Veri Envanteri (KVKK – 6698 Sayılı Kanun)

**Veri minimizasyonu ilkesi:** Sistem ödemesiz ve kargosuz tasarlandığı için **TCKN, kredi kartı, IBAN, ev adresi, telefon numarası ve konum (GPS)** verileri hiç toplanmaz.

| Veri Kategorisi | Saklanan Alanlar | Tablo | Amaç | Görünürlük / Koruma |
| --- | --- | --- | --- | --- |
| Kimlik & İletişim | `name`, `email` (`@istun.edu.tr`), `department` | `users` | İSTÜN öğrenci doğrulaması ve alıcı/satıcı gösterimi | Yalnızca uygulama içi; e-posta harici taraflarla paylaşılmaz |
| Kimlik Doğrulama | `salt`, `passwordHash`, `failedLogins`, `lockedUntil`, `token` | `users`, `sessions`, `pending_registrations` | Oturum ve kaba kuvvet koruması | PBKDF2-SHA256 (100.000 tur + tuz); `publicUser()` ile istemciye hiç gönderilmez; oturum `HttpOnly; Secure; SameSite=Lax` çerezdedir |
| İşlem & Planlama | `availability`, `listings`, `offers`, `meetups`, `ratings`, `favorites` | İlgili tablolar | İlan, teklif, kampüs buluşması ve güven puanı | Teklifler, buluşmalar ve bildirimler `/api/state` içinde yalnızca ilgili `buyerId`/`sellerId`/`userId`'ye süzülür |
| Moderasyon | `reporterId`, `target*`, `reason`, `note`, `decision` | `reports` | Güvenlik ve kural ihlali incelemesi | Yalnızca raporlayan kendi kaydını, moderatör tüm kuyruğu görür; raporlanan kişi bildirenin kimliğini görmez |
| Ürün Görselleri | `images` (JPEG data URL) | `listings` | İlan fotoğrafı | İstemcide `<canvas>` ile yeniden çizilerek EXIF/GPS metaverisi temizlenir |

## 2. Risk Matrisi ve Azaltım Önlemleri

*Olasılık / Etki:* Düşük (D), Orta (O), Yüksek (Y).

| ID | Risk | Kategori | Olasılık | Etki | Uygulanan Azaltım (`ARCHITECTURE.md` Böl. 3) | Doğrulama |
| --- | --- | --- | :---: | :---: | --- | --- |
| **R1** | İSTÜN dışı veya taklit e-posta ile kayıt (`fakeistun.edu.tr`, `istun.edu.tr.evil.com`) | Kimlik / Erişim | O | Y | `isUniversityEmail` tam alan adı ve alt alan adı kontrolü + 6 haneli doğrulama kodu (10 dk / 5 deneme). | `tests/auth.test.js`, `tests/api-auth.test.js` |
| **R2** | Kaba kuvvet şifre denemesi ve hesap varlığı sızıntısı (*account enumeration*) | Kimlik / OWASP A07 | O | Y | D1'de 5 hatalı girişte 15 dk kilit; hem kayıtsız hem hatalı şifrede sabit süre özetleme ve tek genel mesaj *(B1, `#24`)*. | `tests/api-auth.test.js` |
| **R3** | Depolanan / yansıyan XSS (ilan başlığı, açıklama, kullanıcı adı, rapor notu) | Enjeksiyon / OWASP A03 | O | Y | Tüm HTML `core/dom.js` `html` şablonuyla otomatik escape edilir; `public/_headers` içinde `'unsafe-inline'` olmayan sıkı CSP. | `tests/dom.test.js`, PR kontrol listesi |
| **R4** | Yetkisiz işlem / IDOR (başkasının ilanını silme, kendi ilanına teklif, alıcının satıldı işaretlemesi, kullanıcıdan moderasyon kararı) | Erişim Kontrolü / OWASP A01 | Y | Y | Her `functions/api/*` uç noktasında `requireUser`/`requireRole` ve sahiplik/taraf doğrulaması (`401`/`403`); istemcinin gönderdiği `ownerId` yok sayılır. | `tests/api-*.test.js` (tüm 401/403 testleri) |
| **R5** | Zararlı dosya yükleme veya fotoğraftan konum/EXIF sızıntısı | Dosya / KVKK | O | O | Yalnızca JPG/PNG/WEBP ve ≤ 5 MB kabulü; tarayıcıda yeniden çizimle EXIF temizliği; sunucuda data URL biçim doğrulaması (`assertPhotoDataUrl`). | `tests/listings.test.js`, `tests/api-listings.test.js` |
| **R6** | Açık yönlendirme (*Open Redirect*, giriş sonrası `next` parametresi) | Yönlendirme / OWASP A01 | D | O | `safeNextPath` yalnızca `/` ile başlayan uygulama içi yolları kabul eder; harici URL'ler ve `//` reddedilir. | `tests/api-auth.test.js` |
| **R7** | Kampüs dışı buluşma veya kapora dolandırıcılığı | Fiziksel Güvenlik | O | Y | Buluşma yalnızca 5 kalabalık Sütlüce kampüs noktasında (ana giriş sunucuda `400` ile reddedilir) ve çakışmasız slotlarda; ilan sayfasında kapora uyarısı ve UC6/UC7 moderasyon akışı. | `tests/meetups.test.js`, `tests/api-offers-meetups-ratings.test.js` |
| **R8** | Yetkisiz kişisel veri sızıntısı (KVKK) | Gizlilik / KVKK | D | Y | `publicUser()` gizli alanları çıkarır; `/api/state` teklif/buluşma/bildirim/raporları oturum sahibine göre süzer; banlanan kullanıcının tüm oturumları anında silinir. | `tests/api-infra.test.js`, `tests/api-moderation.test.js` |
| **R9** | Tedarik zinciri (npm bağımlılık) güvenlik açığı | Tedarik Zinciri / OWASP A06 | D | O | Üretim istemcisi ve testler sıfır harici çalışma zamanı bağımlılığı (Vanilla JS + `node:test`); yalnızca geliştirme/dağıtım aracı olarak `wrangler` kullanılır. | `package.json`, `npm audit` (0 açık) |

## 3. Kaynaklar

1. OWASP Foundation, *OWASP Top 10:2021 – Web Application Security Risks*, https://owasp.org/Top10/
2. OWASP Foundation, *Application Security Verification Standard (ASVS) v4.0*, https://owasp.org/www-project-application-security-verification-standard/
3. NIST, *Special Publication 800-63B – Digital Identity Guidelines (Authentication and Lifecycle Management)*, https://pages.nist.gov/800-63-3/sp800-63b.html
4. Türkiye Cumhuriyeti, *6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK)*, https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6698&MevzuatTur=1&MevzuatTertip=5

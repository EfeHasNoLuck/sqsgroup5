# Phase 2 – Kalite Kapıları ve Test Planı

**Proje:** Kampüs Pazarı (İSTÜN SWE401 Grup 5) · **Sorumlu:** Ahmed Hamza Kerman · **Issue:** #8

## 1. Ölçülebilir Kalite Kapıları

Aşağıdaki eşikler ekip genelindeki test issue'ları (`#4`, `#7`, `#13`, `#18`) ve otomatik kalite ölçüm aracı (`scripts/quality.mjs` / `npm run quality`, `#20`) ile birebir uyumludur:

| Kalite Kapısı | Hedef Eşik | Ölçüm Yöntemi | Uygulama Noktası |
| --- | --- | --- | --- |
| **Birim ve API testleri** | %100 geçer (`fail = 0`) | `npm test` (`node:test`) | Her PR'da GitHub Actions CI zorunlu |
| **Satır ve dal kapsamı** | `domain/` ve `functions/` modül başına **≥ %90** | `npm run test:coverage` / `npm run quality` | Eşik altı modülde `npm run quality` çıkış kodu `1` |
| **McCabe çevrimsel karmaşıklık** | Fonksiyon başına **CCN ≤ 10** *(aşanlar belgelenir veya sadeleştirilir)* | `python -m lizard -l javascript` / `npm run quality` | `docs/test/OLCUM.md` ve üye test raporları |
| **Açık kritik hata** | **0** açık kritik/güvenlik hatası | GitHub Issues (`bug` etiketi) | Yayın öncesi kontrol |
| **Akran incelemesi (Code Review)** | Her PR'da yazar dışı 1 üye onayı + kontrol listesi | `.github/pull_request_template.md` | İnceleme halkası: Hamza → Efe → Bera → Hüseyin → Hamza |
| **Güvenlik ve CSP** | Inline `script`/`style` yok, XSS escape testi geçiyor, sunucuda 401/403 doğrulanmış | `tests/dom.test.js`, `tests/api-*.test.js`, `public/_headers` | PR kontrol listesi + CI |
| **Mobil uyum** | `375 px` genişlikte sayfa yatay taşması yok | Manuel kara kutu + Playwright UI smoke (`#14`) | Üye test raporları + `docs/test/arayuz.md` |
| **AI şeffaflığı (DIR)** | Her AI destekli PR'da `docs/AI-KULLANIMI.md` güncel | PR kontrol listesi + `docs/dir/<ad>.md` | Her PR ve final raporu |

## 2. Test Planı

### 2.1 Kapsam
- **Kapsam içi:** `public/src/domain/*` saf iş kuralları, `public/src/core/dom.js` XSS kaçışı, `functions/api/*` + `functions/_lib/*` Cloudflare Pages Functions ve D1 sorguları, tarayıcı arayüz akışları (masaüstü + 375 px mobil), canlı dağıtım duman testi (`sqsgroup5.pages.dev`).
- **Kapsam dışı:** Gerçek e-posta gönderimi (demoda doğrulama kodu ekranda gösterilir), ödeme/kargo entegrasyonu (tasarım gereği yok), yüksek eşzamanlı yük/stres testi.

### 2.2 Test Seviyeleri ve Sahiplik

| Seviye | Araç / Yöntem | Kapsam ve Minimum Ölçüt | Sorumlular |
| --- | --- | --- | --- |
| **Birim / Beyaz Kutu** | `node:test`, `--experimental-test-coverage` | `domain/*` ve `functions/*` tüm dallar; modül başına ≥ %90 satır ve dal kapsamı | Tüm üyeler (kendi UC'leri) |
| **Entegrasyon (Sunucu API)** | `tests/helpers/d1.js` (`node:sqlite` + gerçek `0001_init.sql` + seed) | Her uç nokta için yetki ihlali (401/403), geçersiz girdi (400/404) ve normal akış | Efe (`#1–#3`), Bera (`#11–#12`), Hamza (`#6`), Hüseyin (`#17`) |
| **Kara Kutu (Manuel UI + API)** | `npm run dev:api` (`localhost:8788`), masaüstü + 375 px | UC başına ≥ 6 senaryo (normal, hatalı girdi, yetki ihlali, mobil); bulunan hatalar `bug` issue olarak açılır | Efe (`docs/test/efe.md`), Bera (`bera.md`), Hamza (`hamza.md`), Hüseyin (`huseyin.md`) |
| **Arayüz & Erişilebilirlik** | Kontrol listesi + Playwright smoke (`#14`) | 375 px / 768 px / masaüstü, klavye erişimi, 3–5 temel akış | Bera (`docs/test/arayuz.md`) |
| **Kullanıcı Testi** | Ekip dışından üye başına ≥ 1 katılımcı | Gerçek kullanıcıyla UC senaryoları + 5 satır gözlem | Her üye kendi test raporunda |
| **Canlı Duman Testi** | `https://sqsgroup5.pages.dev` (`#19`) | Uzak D1 göçü + seed sonrası uçtan uca canlı kontrol | Hüseyin (`docs/test/deploy.md`) |
| **Statik Karmaşıklık** | `lizard` + `npm run quality` | `public/src/domain` ve `functions` tüm fonksiyonlar CCN ≤ 10 | Hüseyin (`#20`) + tüm üyeler |

### 2.3 Giriş ve Çıkış Ölçütleri
- **Giriş ölçütü:** İlgili UC'nin sunucu uç noktası ve istemci bağlantısı tamamlanmış, `npm run db:migrate && npm run db:seed` hatasız çalışmış olmalıdır.
- **Çıkış ölçütü:** `npm test` %100 geçer; her üyenin `docs/test/<ad>.md` raporu ve `docs/test/OLCUM.md` üretilmiş; açık kritik hata sayısı `0`; orta/düşük hatalar `bug` issue olarak kayıt altına alınmış ve tüm PR'lar akran incelemesiyle `main`'e birleştirilmiş olmalıdır.

### 2.4 Test Ortamları
1. **Otomatik test ortamı:** Node.js ≥ 22.13 (`node:test`, `node:sqlite`), GitHub Actions `ubuntu-latest` (Node 22).
2. **Yerel tam yığın ortamı:** `npm run dev:api` (`wrangler pages dev` + yerel D1, `http://127.0.0.1:8788`).
3. **Yerel statik demo:** `npm run dev` (`http://localhost:5173`, `localStorage` modu).
4. **Canlı ortam:** Cloudflare Pages + uzak D1 (`https://sqsgroup5.pages.dev`).

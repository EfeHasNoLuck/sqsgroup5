# Kampüs Pazarı

İSTÜN öğrencilerinin kullanmadığı eşyaları birbirine satabildiği, **ödemesiz ve kargosuz** bir kampüs pazarı.
Platform yalnızca alıcıyla satıcıyı buluşturur: teklif kabul edilince alıcı, satıcının müsait olduğu bir saati
ve kampüs içindeki güvenli bir buluşma noktasını seçer; alışveriş yüz yüze tamamlanır.

> SWE401 Yazılım Kalite Standartları · Grup 5 · Phase 3 demosu
> Canlı demo: https://sqsgroup5.pages.dev
>
> Hocamıza not: Site yayında, ancak bazı ağlarda bağlantı ara sıra açılmayabiliyor. Açılmazsa bize haber verebilir misiniz?

## Ekip

| Üye | Rol | Use case'ler |
| --- | --- | --- |
| Hamza | Project Lead / Scrum Master | UC4 Teklif, UC5 Satıldı + puan |
| Efe | Backend Lead · güvenlik | UC1 Kayıt/giriş, UC6 Raporlama |
| Bera | Frontend & UX Lead | UC2 İlan, UC3 Arama/filtre |
| Hüseyin | QA Lead | UC7 Moderasyon, UC8 Favoriler |

## Nasıl çalıştırılır

Gereksinim: Node.js 22.13 veya üstü.

```bash
npm run dev        # http://localhost:5173 (sunucusuz yerel demo, kurulum gerekmez)
```

Sunucu modu (Cloudflare Pages Functions + D1), ilk sefer `npm install && npm run db:migrate && npm run db:seed`:

```bash
npm run dev:api    # http://localhost:8788
```

Uç nokta yazma ve istemciye bağlama: [docs/SUNUCU.md](docs/SUNUCU.md).

Demo hesapları (şifre `demo1234`), giriş ekranında tek tıkla da açılır:

| Hesap | Rol |
| --- | --- |
| ayse.yilmaz@istun.edu.tr | Alıcı (kabul edilmiş bir teklifi var, buluşma planlayabilir) |
| deniz.aydin@istun.edu.tr | Satıcı (bekleyen bir teklifi var) |
| moderator@istun.edu.tr | Moderatör (kuyrukta açık bir rapor var) |

**Kroki düzenleyici (yalnızca yerelde):** `npm run dev` açıkken http://localhost:5173/#/kroki adresinde
binaları, pinleri ve girişi sürükleyip **Kaydet**'e basınca `public/src/data/campus-map.js` güncellenir.
Kaydetme uç noktası yalnızca `127.0.0.1` üzerinde ve aynı yerel kökenden gelen isteklere açıktır.

Veriler tarayıcının `localStorage`'ında tutulur. Sayfanın altındaki **Demo verilerini sıfırla** bağlantısı başlangıç durumuna döndürür.

## Nasıl test edilir

```bash
npm test               # birim testleri (node:test, bağımlılıksız)
npm run test:coverage  # satır/dal kapsamı raporu
```

Testler `tests/` altında ve iş kurallarını (domain katmanı) doğrular: e-posta alanı ve kilitleme (UC1), ilan doğrulama ve
yetki (UC2), Türkçe karakterden bağımsız arama ve fiyat aralığı (UC3), teklif durum makinesi ve 48 saat kuralı (UC4),
buluşma slotları ve çakışma, puanlama (UC5), rapor limitleri (UC6), moderasyon (UC7), favori ve fiyat düşüşü (UC8),
ayrıca HTML escape (XSS) davranışı. Her pull request'te GitHub Actions testleri otomatik çalıştırır.

## Kalite ölçümü

```bash
pip install lizard   # bir kez; Python gerekir
npm run quality      # testler + kapsam + McCabe -> docs/test/OLCUM.md
```

Modül başına satır/dal kapsamı (>= %90) ve fonksiyon başına McCabe CCN (<= 10) ölçülür; eşik aşılırsa komut sıfırdan farklı kodla çıkar.

## Yayınlama

`main` dalına gelen her değişiklik Cloudflare Pages tarafından otomatik olarak yayınlanır.
Derleme adımı yoktur; yayınlanan klasör `public/`. Güvenlik başlıkları `public/_headers` dosyasındadır.

### Canlıda ortak veritabanını açma (D1)

Canlı sitede `/api/state` uzak D1'den okunamazsa site yerel (localStorage) demo modunda kalır; bu bilinçli bir geri dönüştür. Uzak D1'e şema ve demo verisi yüklenince site sunucu moduna geçer. Hesabın sahibi (Cloudflare'de `sqsgroup5-db` veritabanını açan kişi) şunları çalıştırır:

```bash
npx wrangler login                              # ilk sefer, tarayıcıda Cloudflare girişi
npx wrangler d1 migrations apply DB --remote    # şema (migrations/)
npm run db:seed -- --remote                     # demo hesapları ve ilanlar (DİKKAT: canlı veriyi siler)
```

Sıfırlamak için `db:seed -- --remote` yeniden çalıştırılır (tüm canlı veriyi başa döndürür); "Demo verilerini sıfırla" bağlantısı sunucu modunda kapalıdır.
**Önkoşul:** UC1–UC8 sunucu uçları `main`'de olmadan bu adımı yapma. Eksik uç varsa o işlemler sunucu modunda kalıcı olmaz. Sonrasında [docs/test/deploy.md](docs/test/deploy.md) duman testini koş.

## Klasör yapısı

```
public/
  index.html
  _headers               Cloudflare Pages güvenlik başlıkları (CSP vb.)
  assets/                stil, görseller
  src/
    domain/              saf iş kuralları (test edilen katman)
    core/                router, depolama (repository), güvenli HTML şablonu, demo verisi
    services.js          domain + depolama; arayüzün tek giriş noktası
    views/               sayfalar ve ortak bileşenler
    main.js              rotalar, yetki kontrolü, çizim döngüsü
tests/                   birim testleri
scripts/dev-server.mjs   bağımlılıksız yerel sunucu
docs/                    mimari kararlar ve AI kullanım kaydı
```

## Görsel ve veri kaynakları

* **Kampüs krokisi:** Temsili; yerleşimi ekip tarif etti ve kroki düzenleyicisinde ayarlandı.
  İlk taslakta bina konumları için [OpenStreetMap](https://www.openstreetmap.org/copyright) referans alındı.
* **Ürün fotoğrafları** (`public/assets/img/*.webp`): OpenAI GPT ile üretildi (bkz. AI kullanım kaydı).

Mimari kararlar ve Phase 3 notları: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) ·
AI kullanım kaydı (DIR): [docs/AI-KULLANIMI.md](docs/AI-KULLANIMI.md)

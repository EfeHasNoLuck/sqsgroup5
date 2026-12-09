# Canlı duman testi (deploy sonrası)

Adres: https://sqsgroup5.pages.dev · Her `main` merge'ünden sonra ve D1 yüklemesinden sonra koşulur.
İki ayrı tarayıcı (ya da biri gizli pencere) kullan: ortak veritabanını ancak böyle kanıtlarız.
Demo hesapları (şifre `demo1234`): `ayse.yilmaz@istun.edu.tr` (alıcı), `deniz.aydin@istun.edu.tr` (satıcı), `moderator@istun.edu.tr` (moderatör).

## Önkoşul kontrolü

| # | Kontrol | Beklenen | Sonuç |
| --- | --- | --- | --- |
| 0.1 | `https://sqsgroup5.pages.dev/api/state` adresini aç | JSON döner, `ok: true` (D1 yüklü). `ok: false` ise site yerel modda, testler "yerel mod" olarak not edilir | Geçti (10 Ara 2026: `ok: true`, 10 ilan) |

## Senaryolar

| # | UC | Adımlar | Beklenen | Sonuç |
| --- | --- | --- | --- | --- |
| D1 | UC1 | Tarayıcı A'da Ayşe ile giriş yap, çıkış yap, yanlış şifreyle 5 kez dene | Giriş çalışır; 5. hatada kilit mesajı, mesajlar hesabın varlığını sızdırmaz | Kısmen: giriş/çıkış ve hata mesajı eşitliği Geçti; 5 hatalı deneme kilidi canlı demo hesaplarını kilitlememek için koşulmadı (birim testlerde kanıtlı) |
| D2 | UC2 | A'da Deniz ile giriş, yeni ilan aç | İlan listede görünür | Geçti |
| D3 | UC2 | B tarayıcısında Ayşe ile gir, listeyi yenile | A'da açılan ilan B'de de görünür (ortak veri kanıtı) | Geçti (iki ayrı oturum, API düzeyinde) |
| D4 | UC3 | B'de "canta" ara | "çanta" ilanları bulunur; fiyat aralığı çalışır | Geçti ("canta" → Çanta ilanı; fiyat aralığı 1000–2000 → 3 sonuç) |
| D5 | UC4 | B'de (Ayşe) ilana teklif ver, A'da (Deniz) kabul et | Teklif iki tarafta görünür, kabul sonrası buluşma planlanabilir | Kısmen: teklif ver, satıcıda görünür, kabul, kendi ilanına teklif reddi Geçti; buluşma planlama ve satıldı + puan canlıda koşulmadı |
| D6 | UC6 | B'de (Ayşe) bir ilanı raporla | Rapor oluşur, moderatör kuyruğuna düşer | Geçti |
| D7 | UC7 | Moderatör ile giriş, raporu "ilanı kaldır" ile karara bağla | İlan tüm kullanıcılardan kalkar, sahibine bildirim gider | Geçti (moderatör olmayan hesap 403; ilan kalktı; sahibine bildirim) |
| D8 | UC8 | Ayşe ile bir ilanı favorile, Deniz ile o ilanın fiyatını düşür | Ayşe'ye fiyat düşüşü bildirimi gelir | Geçti (favori + ilan düzenlemede fiyat düşüşü → Ayşe'ye bildirim) |
| D9 | — | 375 px genişlikte ana sayfa, ilan detayı, giriş | Yatay kaydırma/taşma yok | Koşulmadı (elle, tarayıcıda yapılacak) |

Sonuç sütunu: Geçti / Kaldı (hata issue no) / Koşulmadı. Koşmadığın senaryoya "Geçti" yazma.

## Deploy zinciri (bir kez uçtan uca)

1. Küçük bir değişiklik PR'ı → başka üyenin incelemesi → `main`'e merge commit.
2. Cloudflare Pages'te yeni dağıtımın başladığını ve bittiğini doğrula (panel ya da PR'daki "Cloudflare Pages" kontrolü).
3. Bu belgedeki duman testini koş, sonuçları işle.

## Koşum kaydı (10 Aralık 2026)

`node scripts/smoke-live.mjs` ile **20/20 kontrol geçti** (iki ayrı demo oturumu + moderatör, gerçek D1). Betik API düzeyinde koşar; arayüz görünümü (D9, 375 px) elle denenmedi.
Bilinen artık: moderatör ilanı kaldırdığı için ilk `[TEST]` ilanı sahibi tarafından silinemedi (`removed` durumunda, listede görünmez); geçici teklif, rapor ve bildirimler de kaldı. Hepsi bir sonraki `npm run db:seed -- --remote` ile temizlenir.

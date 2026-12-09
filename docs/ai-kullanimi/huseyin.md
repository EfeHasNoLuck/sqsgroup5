# AI kullanım kaydı: Hüseyin

Bu dosya `docs/AI-KULLANIMI.md` ile aynı tablo biçimindedir. Yeni kayıtlar ortak tabloya değil, **kendi dosyana** yazılır (`docs/ai-kullanimi/<ad>.md`); böylece pull request'ler birbiriyle çakışmaz. Rapor için tüm kayıtlar birlikte okunur.

| Tarih | Araç | Amaç | Çıktı | İnsan katkısı ve kontrol |
| --- | --- | --- | --- | --- |
| 2026-12-10 | Claude (Claude Code, Sonnet 5.5) | #19 canlı duman testi: API düzeyinde uçtan uca betik (`scripts/smoke-live.mjs`), koşum ve sonuçların `docs/test/deploy.md`'ye işlenmesi | `scripts/smoke-live.mjs`, `docs/test/deploy.md` | Senaryolar `docs/test/deploy.md` listesinden ve API kaynak kodundan çıkarıldı; betik canlı siteye karşı gerçekten koşuldu (20/20), çıktıdaki her satır elle okundu, koşulmayanlar (D9, buluşma/puan, kilit) 'Koşulmadı' bırakıldı. |
| 2026-12-10 | agy CLI: Gemini 4 Neon, Carbon, Hydrogen | UC7/UC8 için AI persona UX simülasyonu (kullanıcı testi yerine, etiketli) | `docs/test/ux-simulasyon.md`, `docs/test/ux-simulasyon-ham.md` | Ekran metinleri canlı siteden insan isteğiyle kaydedildi; her bulgu kod ve canlı ölçümle doğrulandı, yanlış çıkanlar elendi (belgede tablo). Simülasyon gerçek kullanıcı testi olarak sunulmadı. |

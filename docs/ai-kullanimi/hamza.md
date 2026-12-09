# AI kullanım kaydı: Hamza

Bu dosya `docs/AI-KULLANIMI.md` ile aynı tablo biçimindedir. Yeni kayıtlar ortak tabloya değil, **kendi dosyana** yazılır (`docs/ai-kullanimi/<ad>.md`); böylece pull request'ler birbiriyle çakışmaz. Rapor için tüm kayıtlar birlikte okunur.

| Tarih | Araç | Amaç | Çıktı | İnsan katkısı ve kontrol |
| --- | --- | --- | --- | --- |
| 2026-12-10 | Google Antigravity (Gemini) | #35 alt bilgi metni düzeltmesi: `renderFooter(isServer)` sunucu (D1) ve yerel moda göre ayrıldı, `main.js` içinde `store.init()` sonrası çizildi, birim testi eklendi | `public/src/views/layout.js`, `public/src/main.js`, `tests/footer.test.js` | Issue #35 açıklamasına göre en sade düzeltme seçildi; `npm test` ile doğrulandı, Hamza tarafından kontrol edilip PR açılacak. |

# AI kullanım kaydı: Hamza

Bu dosya `docs/AI-KULLANIMI.md` ile aynı tablo biçimindedir. Yeni kayıtlar ortak tabloya değil, **kendi dosyana** yazılır (`docs/ai-kullanimi/<ad>.md`); böylece pull request'ler birbiriyle çakışmaz. Rapor için tüm kayıtlar birlikte okunur.

| Tarih | Araç | Amaç | Çıktı | İnsan katkısı ve kontrol |
| --- | --- | --- | --- | --- |
| 2026-12-10 | Google Antigravity (Gemini) | #35 alt bilgi metni düzeltmesi: `renderFooter(isServer)` sunucu (D1) ve yerel moda göre ayrıldı, `main.js` içinde `store.init()` sonrası çizildi, birim testi eklendi | `public/src/views/layout.js`, `public/src/main.js`, `tests/footer.test.js` | Issue #35 açıklamasına göre en sade düzeltme seçildi; `npm test` ile doğrulandı, Hamza tarafından kontrol edilip PR açılacak. |
| 2026-12-10 | Google Antigravity (Gemini) | #9 final rapor birleştirme ve PDF/DOCX dışa aktarım: tüm ekip raporları, DIR beyanları, final `test:coverage` (100/100) ve `lizard` (194/195 CCN ≤ 10) çıktıları derlendi | `docs/rapor/RAPOR.md`, `docs/rapor/Kampus_Pazari_SWE401_Final_Raporu.pdf`, `docs/rapor/Kampus_Pazari_SWE401_Final_Raporu.docx` | Tüm sayılar ham `test:coverage`, `lizard` ve ekip dosyalarından doğrulandı; PDF sayfa sayısı `pypdf` ile **7 sayfa** (≤ 20 sayfa sınırı) olarak doğrulandı, Hamza tarafından kontrol edilip paylaşılacak. |
| 2026-12-10 | Google Antigravity (Gemini) | #7/#9 kullanıcı testi gözleminin işlenmesi ve final PDF/DOCX'in yeniden üretilmesi | `docs/test/hamza.md`, `docs/rapor/hamza.md`, `docs/dir/hamza.md`, `docs/rapor/RAPOR.md`, PDF & DOCX | Gözlem notları Hamza'nın takım dışı 1 gönüllüyle (Windows/Opera) gerçekleştirdiği gerçek kullanıcı testinden alındı; rapor ve PDF/DOCX yeniden üretilip `npm test` ile doğrulandı. |

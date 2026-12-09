# UX simülasyonu: ham girdi ve çıktılar

Değiştirilmemiş kayıttır (10 Aralık 2026). Yorum için [ux-simulasyon.md](ux-simulasyon.md).

## Ekran metinleri (persona girdisi)

```
EKRAN 1 (Giris sayfasi): Sekmeler: Giris yap / Kayit ol. Alanlar: ISTUN e-postasi, Sifre, [Giris yap]. Altta 'Demo hesaplari - tek tikla giris': Ayse Yilmaz (Alici olarak dene), Deniz Aydin (Satici olarak dene), Moderasyon Ekibi (Moderator olarak dene).
EKRAN 2 (Ust menu, giris sonrasi): Kampus Pazari | Kesfet | Nasil calisir | Guvenlik | Hesabim | (moderator ise) Moderasyon (rozet: 1) | zil simgesi 'Bildirimler' (acilir panel) | avatar menusu: Hesabim, Teklifler, Buluşmalar, Favoriler, (moderator) Moderasyon, Hesap degistir, Cikis yap | [Ilan ver].
EKRAN 3 (Ilan detayi, ornek Steteskop): 'Steteskop - 1.200 TL'. 'Teklifin [TL kutusu] [Teklif ver]  En az 600 TL . Teklifler 48 saat gecerlidir.' Bir 'Favorilerde' dugmesi (kalp). Durum: Iyi. Kategori. Yayinlandi 7 saat once. Aciklama. Satici karti: Elif Sahin, Biyomedikal Muhendisligi, 5 puan (3 degerlendirme), 'ISTUN dogrulandi', musaitlik saatleri. Uyari: 'Odemeyi yalnizca kampustaki bulusmada, urunu gordukten sonra yap. Kapora ya da havale isteyenleri bildir.' Altta: 'Ilani bildir', 'Saticiyi bildir'.
EKRAN 4 (Hesabim): Sekmeler: Ilanlarim, Teklifler, Bulusmalar, Favoriler, Musaitlik, Bildirimler (rozet 1). Favoriler sekmesi: favori ilanlarin kartlari (ornek: Steteskop, Saglik&Lab, 1.200 TL). Favori yoksa: 'Favori yok - Begendigin ilanlari kalple kaydet; fiyati duserse haber verelim.' Satici icin her ilan satirinda '2 acik teklif . N favori'.
EKRAN 5 (Bildirim paneli / Bildirimler sekmesi): 'Deniz Aydin, Bilimsel Hesap Makinesi icin 400 TL teklifini kabul etti. Simdi bulusma planla.  19 saat once  [Yeni]'. Fiyat dusunce metin: 'Favorindeki "<baslik>" ilaninin fiyati X TL -> Y TL dustu.'
EKRAN 6 (Moderasyon / Rapor kuyrugu, yalniz moderator): Baslik 'Rapor kuyrugu'. '1 acik rapor . 0 kapatilmis'. Kart: 'Tablet - kaporayla ayirtilir', 'Ilan . sahibi Kaan Er', rozet 'Dolandiricilik suphesi', not: 'Kampus disinda kapora istiyor, platform kurallarina aykiri.' 'Elif Sahin bildirdi . 4 saat once'. Dugmeler: [Ilani kaldir] [Kullaniciyi uyar] [Kullaniciyi banla] [Raporu reddet] (profil raporunda 'Ilani kaldir' yok). Karar verilince onay penceresi cikar; kapanan raporda 'Karar: ...' yazar. Kapatilan raporlar ayri kutuda listelenir.
EKRAN 7 (Ana sayfa): Hero 'Kampuste al. Kampuste sat.', 'Nasil calisir' 3 adim, 'Yeni ilanlar' kartlari, kampus krokisi 'Bulusma noktalari', 'Guvenlik' bolumu (sadece ISTUN e-postasi, 5 hatali giriste 15 dk kilit, karsilikli puanlama, raporla-moderasyon incelesin).
```

## P1 Neon: ilk sınıf öğrencisi

### 1) Görev Bazında Bilişsel Yürüme (G2, G3)

**G2: İlanı favoriye kaydet, listede doğrula, vazgeçip çıkar**

- **Adım 1 — Giriş yapıp ilana ulaşma (EKRAN 1 -> EKRAN 7 / EKRAN 2):**
  - **Ne bekledim:** Telefonda tek tıkla giriş yapıp "Yeni ilanlar" kartlarının üstünde direkt kalp simgesi görerek kaydetmeyi bekledim.
  - **Ne gördüm:** EKRAN 1'de "Ayşe Yılmaz (Alıcı olarak dene)" ile hızlıca girilebiliyor. EKRAN 7'de "Yeni ilanlar" kartları var ama kart üstünde kalp simgesi olduğu ekran dökümünde yok; ayrıca EKRAN 2'deki 8+ üst menü öğesinin 375 px mobil ekranda nasıl sığdığı da ekran dökümünde yok.
  - **Takılma riski:** orta

- **Adım 2 — İlan detayında favoriye ekleme (EKRAN 3):**
  - **Ne bekledim:** Kalp simgesini görünce yazıyı okumadan hemen basıp "Eklendi" gibi net bir geri bildirim (dolu kalp/toast) görmeyi bekledim.
  - **Ne gördüm:** Teklif alanının altında kalpli bir "Favorilerde" düğmesi var; ancak eklemeden önceki etiket, basınca renk/simge değişimi veya anlık bildirim olup olmadığı ekran dökümünde yok. Zaten ekli sanıp ya da okumadan basıp yanlışlıkla çıkarma riskim var.
  - **Takılma riski:** orta

- **Adım 3 — Kaydedilen ilanı Favoriler listesinde doğrulama (EKRAN 2 -> EKRAN 4):**
  - **Ne bekledim:** Üstte veya altta doğrudan bir kalp/Favoriler simgesine dokunup listemi görmeyi bekledim.
  - **Ne gördüm:** EKRAN 2'de doğrudan "Favoriler" düğmesi yok; avatar menüsü -> "Favoriler" veya "Hesabım" -> EKRAN 4'teki 6 sekmeden "Favoriler"e gitmek gerekiyor (6 sekmenin 375 px'te nasıl göründüğü ekran dökümünde yok). Sekmeye girince "Steteskop, Sağlık&Lab, 1.200 TL" kartı görünüyor.
  - **Takılma riski:** orta

- **Adım 4 — İlanı favorilerden çıkarma (EKRAN 4 -> EKRAN 3):**
  - **Ne bekledim:** EKRAN 4'teki Favoriler listesinde kartın üzerindeki kalbe veya "Çıkar" simgesine basıp tek dokunuşla silmeyi bekledim.
  - **Ne gördüm:** EKRAN 4'teki favori kartlarında doğrudan çıkarma/kalp düğmesi olduğu ekran dökümünde yok; ilana tekrar tıklayıp EKRAN 3'e dönmem ve oradaki kalbe tekrar basmam gerekiyor.
  - **Takılma riski:** yüksek

---

**G3: Fiyat düşüşünden nasıl haberdar olacağını ve favori sayacını bul**

- **Adım 1 — Fiyat düşüş bildirimini anlama (EKRAN 3 / EKRAN 4 / EKRAN 2 -> EKRAN 5):**
  - **Ne bekledim:** Kalbe basınca veya Favoriler listesinde "Fiyat düşünce bildirim gelir" uyarısı ve telefona push/e-posta gelip gelmeyeceği bilgisini bekledim.
  - **Ne gördüm:** EKRAN 3'te fiyat düşüş bildirimiyle ilgili hiçbir bilgi yok. Bu bilgi yalnızca EKRAN 4'te *hiç favori yokken* görünen boş durum metninde ("Beğendiğin ilanları kalple kaydet; fiyatı düşerse haber verelim.") yer alıyor; favori ekledikten sonra görünmüyor. EKRAN 2'deki zil simgesi ve EKRAN 4'teki "Bildirimler (rozet 1)" üzerinden EKRAN 5'te `'Favorindeki "<başlık>" ilanının fiyatı X TL -> Y TL düştü.'` metni düşüyor; ancak mobil push veya e-posta bildirimi olup olmadığı ekran dökümünde yok.
  - **Takılma riski:** yüksek

- **Adım 2 — Favori sayacını bulma (EKRAN 3 / EKRAN 4):**
  - **Ne bekledim:** İlan detayında (EKRAN 3) kalbin yanında kaç kişinin favorilediğini veya Favoriler sekmesinde toplam favori sayımı görmeyi bekledim.
  - **Ne gördüm:** EKRAN 3'te ve EKRAN 4'ün Favoriler sekmesinde favori sayacı ekran dökümünde yok. Sayaç (`2 açık teklif . N favori`) yalnızca EKRAN 4'te *satıcı* görünümünde kendi ilan satırlarında bulunuyor; alıcı hesabıyla bunu bulamıyorum.
  - **Takılma riski:** yüksek

---

### 2) Bulgular (En Fazla 6)

1. **[Sistem durumunun görünürlüğü]** EKRAN 3'teki kalpli "Favorilerde" düğmesinin ekli/ekli değil görsel ayrımı ve işlem sonrası geri bildirimi ekran dökümünde yok; metin okumadan basan kullanıcı kaydettiğini mi çıkardığını mı anlayamaz. **Şiddet: 3.** *Önerilen küçük düzeltme:* Boş/dolu kalp ikonu kullan, etiketi "Favoriye ekle" / "Favorilerde" olarak değiştir ve 2 saniyelik kısa toast bildirimi göster.
2. **[Esneklik ve kullanım verimliliği]** EKRAN 4'teki Favoriler listesinde kart üzerinde doğrudan "Favoriden çıkar" düğmesi ekran dökümünde yok; kullanıcı vazgeçince ilan detayına geri dönmek zorunda kalıyor. **Şiddet: 3.** *Önerilen küçük düzeltme:* Favori ilan kartlarının köşesine doğrudan kalp/çıkar ikonu ve "Geri al" seçeneği ekle.
3. **[Hatırlama yerine tanıma]** Fiyat düşüş bildiriminin çalıştığı yalnızca EKRAN 4'ün boş favori metninde yazıyor; EKRAN 3'te veya dolu Favoriler sekmesinde görünmüyor. **Şiddet: 3.** *Önerilen küçük düzeltme:* Favoriye ekleme toast'ında "Fiyat düşerse Bildirimler'den haber vereceğiz" yaz ve Favoriler sekmesi üstüne tek satır sabit bilgi ekle.
4. **[Estetik ve minimalist tasarım]** EKRAN 2'de 8+ üst menü öğesi ve EKRAN 4'te 6 sekme var; 375 px ekranda mobil düzen ekran dökümünde yok ve Favoriler avatar/Hesabım altında gizli kalıyor. **Şiddet: 3.** *Önerilen küçük düzeltme:* 375 px için üst barda hamburger menü + zil + doğrudan kalp (Favoriler) kısayolu göster; EKRAN 4 sekmelerini yatay kaydırılabilir yap.
5. **[Sistem ile gerçek dünya eşleşmesi]** Favori sayacı (`N favori`) yalnızca satıcının kendi ilan listesinde (EKRAN 4) var; alıcı EKRAN 3'te ilanın ne kadar ilgi gördüğünü göremiyor. **Şiddet: 2.** *Önerilen küçük düzeltme:* EKRAN 3'teki kalp düğmesinin yanına `N` favori sayacını ekle.
6. **[Yardım ve dokümantasyon]** EKRAN 5'te uygulama içi bildirim metni var ama telefona push veya e-posta gidip gitmediği ekran dökümünde yok; aceleci mobil kullanıcı uygulamaya girmeden fiyat düşüşünü kaçırabilir. **Şiddet: 2.** *Önerilen küçük düzeltme:* Bildirimler panelinin üstünde bildirim kanalını ("Yalnızca uygulama içi" / e-posta / push) tek satırla belirt.

---

### 3) Bu Personanın İlk 3 Kaygısı

1. "Kalbe bastım ama ilan gerçekten kaydoldu mu, yoksa yanlışlıkla sildim mi?"
2. "Küçücük telefon ekranında favorilerimi bulmak ve çıkarmak için menülerde boğuşmak istemiyorum."
3. "Fiyat düşünce uygulamaya girmeden haberim olacak mı, yoksa ucuz ilanı kaçıracak mıyım?"

## P2 Carbon: moderatör

### 1) Görev Bazında Bilişsel Yürüme *(Persona kapsamı: G1)*

**G1 (UC7): Gelen şikayeti incele, uygunsuz ilanı kaldır, bir kullanıcı şikayetine uygun kararı ver.**

* **Adım 1 – Moderatör olarak giriş yapma (Ekran 1)**
  * **Ne bekledim:** Kurumsal yetkili hesabımla güvenli bir şekilde giriş yapabileceğim net bir giriş ekranı.
  * **Ne gördüm:** İSTÜN e-postası, Şifre ve `[Giriş yap]` alanları ile altta `'Demo hesapları - tek tıkla giriş'` altında `'Moderasyon Ekibi (Moderatör olarak dene)'` seçeneği var.
  * **Takılma riski:** düşük *(gerçek oturum ile tek tıkla demo girişinin aynı ekranda olması temkinli kullanıcıda kısa bir tereddüt yaratabilir).*

* **Adım 2 – Rapor kuyruğuna ulaşma (Ekran 2)**
  * **Ne bekledim:** Bekleyen şikayet olduğunu gösteren belirgin bir moderasyon bağlantısı.
  * **Ne gördüm:** Üst menüde `'Moderasyon (rozet: 1)'` ve avatar menüsünde `'Moderasyon'` seçeneği var.
  * **Takılma riski:** yok.

* **Adım 3 – Gelen şikayeti inceleme (Ekran 6)**
  * **Ne bekledim:** Şikayet edilen ilanın tam içeriğini, fotoğraflarını, kanıt niteliğindeki yazışmaları ve satıcının önceki ihlal geçmişini görerek doğrulama yapmak.
  * **Ne gördüm:** `'Rapor kuyruğu'` altında `'1 açık rapor · 0 kapatılmış'` sayacı ve kartta `'Tablet - kaporayla ayırtılır'`, `'İlan · sahibi Kaan Er'`, `'Dolandırıcılık şüphesi'` rozeti, `'Kampüs dışında kapora istiyor, platform kurallarına aykırı.'` notu ve `'Elif Şahin bildirdi · 4 saat önce'` bilgisi var; ancak ilanın tam detayına bağlantı, ek kanıt ve satıcının sicili **ekran dökümünde yok**.
  * **Takılma riski:** orta *(yalnızca başlık ve şikayetçi notuna dayanarak karar vermek hata yapmaktan çekinen moderatörü zorlar).*

* **Adım 4 – Uygunsuz ilanı kaldırma, kayıt ve geri alınabilirlik kontrolü (Ekran 6)**
  * **Ne bekledim:** `[İlanı kaldır]` dediğimde gerekçe yazabileceğim bir onay adımı, kararın kim tarafından ne zaman verildiğinin kaydı ve hata yaparsam geri alma seçeneği.
  * **Ne gördüm:** `[İlanı kaldır]` seçildiğinde onay penceresi çıkıyor, kapanan raporda `'Karar: ...'` yazıyor ve kapatılan raporlar ayrı kutuda listeleniyor. Ancak onay penceresinde gerekçe/not alanı, işlemi yapan moderatör/zaman kaydı, aynı anda hem ilanı kaldırıp hem satıcıyı uyarma imkanı ve kararı geri alma (undo) özelliği **ekran dökümünde yok**.
  * **Takılma riski:** orta.

* **Adım 5 – Bir kullanıcı (profil) şikayetine uygun kararı verme (Ekran 3, Ekran 6)**
  * **Ne bekledim:** Kuyrukta bir kullanıcı/satıcı şikayetini inceleyip kurallara göre `[Kullanıcıyı uyar]`, `[Kullanıcıyı banla]` veya `[Raporu reddet]` kararını kademeli yaptırım ölçütleriyle vermek.
  * **Ne gördüm:** Kuyrukta açık bir kullanıcı/profil şikayeti örneği yok; yalnızca profil raporunda `'İlanı kaldır'` düğmesinin bulunmadığı belirtilmiş. Hangi durumda uyarı hangi durumda ban verileceği, banın süreli mi kalıcı mı olduğu ve yanlış banı kaldırma yolu **ekran dökümünde yok**.
  * **Takılma riski:** yüksek.

---

### 2) Bulgular (En Fazla 6 Bulgu)

1. **[Kullanıcı kontrolü ve özgürlüğü]** Kapatılan raporlarda verilen kararın (`İlanı kaldır`, `Kullanıcıyı banla` vb.) yanlışlık halinde geri alınması veya raporun yeniden açılması **ekran dökümünde yok**. | **Şiddet:** 3 | **Önerilen küçük düzeltme:** Kapatılan raporlar kutusundaki kartlara `"Kararı geri al / Yeniden aç"` düğmesi eklenmeli.
2. **[Hatırlama yerine tanıma]** Rapor kartında yalnızca ilan başlığı ve bildirenin notu görünüyor; ilanın kendi detay sayfasına geçiş bağlantısı ve şikayet edilen kullanıcının geçmiş uyarı/rapor sicili **ekran dökümünde yok**. | **Şiddet:** 3 | **Önerilen küçük düzeltme:** Rapor kartına `"İlan detayını gör"` bağlantısı ve kullanıcı adının yanına `"Geçmiş ihlal/uyarı: N"` etiketi eklenmeli.
3. **[Hata önleme]** `[İlanı kaldır]`, `[Kullanıcıyı uyar]` ve ağır yaptırım olan `[Kullanıcıyı banla]` aynı satırda yan yana sunuluyor; tek raporda hem ilan kaldırma hem uyarı verilip verilemeyeceği ile banın süresi/kapsamı **ekran dökümünde yok**. | **Şiddet:** 3 | **Önerilen küçük düzeltme:** `[Kullanıcıyı banla]` görsel olarak ayrılmalı; onay penceresinde yaptırım kapsamı (örn. *"İlanı kaldır + satıcıya uyarı gönder"* seçeneği ve ban süresi) açıkça seçtirilmeli.
4. **[Sistem durumunun görünürlüğü]** Kapanan raporda yalnızca `'Karar: ...'` ifadesi yer alıyor; karar gerekçesi, kararı veren moderatör ve karar zaman damgası **ekran dökümünde yok**. | **Şiddet:** 2 | **Önerilen küçük düzeltme:** Onay penceresine kısa bir `"Karar gerekçesi"` alanı eklenip kapanan raporda `Karar · Gerekçe · Moderatör · Tarih/Saat` bilgisi gösterilmeli.
5. **[Yardım ve dokümantasyon]** Moderatörün `Kullanıcıyı uyar` ile `Kullanıcıyı banla` arasında tutarlı seçim yapmasını sağlayacak yaptırım ölçütleri/rehberi **ekran dökümünde yok**. | **Şiddet:** 2 | **Önerilen küçük düzeltme:** Rapor kuyruğu başlığı yanına kısa bir `"Moderasyon kuralları"` açılır bilgi kutusu eklenmeli.
6. **[Hata önleme]** Giriş ekranında (Ekran 1) gerçek kullanıcı girişi ile `'Moderasyon Ekibi (Moderatör olarak dene)'` tek tık demo girişi aynı sayfada bulunuyor; demo/canlı ortam ayrımı üst menüde **ekran dökümünde yok**. | **Şiddet:** 1 | **Önerilen küçük düzeltme:** Demo oturumu açıldığında üst barda belirgin bir `"Demo Modu"` rozeti gösterilmeli.

---

### 3) Bu Personanın İlk 3 Kaygısı

İlanın tam içeriğini ve kullanıcının geçmiş sicilini görmeden eksik kanıtla haksız yaptırım uygulamak (1), yanlışlıkla verdiği ilan kaldırma veya banlama kararını geri alamamak (2) ve verdiği kararın gerekçesiyle birlikte resmi denetim kaydının tutulmamasıdır (3).

## P3 Hydrogen: güven arayan öğrenci

### 1) Görev Bazında Bilişsel Yürüme

**G2 (İlanı kaydet, listede doğrula, vazgeçip çıkar)**
* **Adım 1 – İlanı kaydetme (EKRAN 3):**
  * *Ne bekledim:* İlan detayında "Favoriye ekle" gibi net bir düğme ve tıklayınca satıcıya adımın gidip gitmediğine dair bir bilgi görmek.
  * *Ne gördüm:* Kalp simgeli "Favorilerde" düğmesi var; eklenmeden önceki etiket ve kimlik gizliliği bilgisi **ekran dökümünde yok**.
  * *Takılma riski:* Düşük.
* **Adım 2 – Kaydedilen listede doğrulama (EKRAN 2 → EKRAN 4):**
  * *Ne bekledim:* Üst menüden veya avatar menüsünden Favoriler'e gidip Steteskop ilanını kart olarak görmek.
  * *Ne gördüm:* Avatar menüsünde "Favoriler" bağlantısı ve Hesabım altında "Favoriler" sekmesi var; sekmede ilan kartı (Steteskop, Sağlık&Lab, 1.200 TL) görünüyor.
  * *Takılma riski:* Yok.
* **Adım 3 – Vazgeçip çıkarma (EKRAN 4 / EKRAN 3):**
  * *Ne bekledim:* Favoriler sekmesindeki kartın üzerinden tek tıkla ilanı listeden çıkarabilmek.
  * *Ne gördüm:* EKRAN 4'teki favori kartında çıkar/kalp düğmesi olup olmadığı **ekran dökümünde yok**; EKRAN 3'te düğme var ama tekrar tıklayınca çıkarıp çıkarmadığı **ekran dökümünde yok**.
  * *Takılma riski:* Orta.

**G3 (Fiyat düşüş bildirimi ve favori sayacını bulma)**
* **Adım 1 – Fiyat düşünce nasıl haberdar olacağını bulma (EKRAN 4, EKRAN 2, EKRAN 5):**
  * *Ne bekledim:* Favori eklerken veya Hesabım > Bildirimler'de fiyat düşüşü bildirimlerinin nasıl/nereye geleceğine dair ayar ya da açıklama görmek.
  * *Ne gördüm:* Yalnızca favori yokken EKRAN 4'te *"fiyatı düşerse haber verelim"* metni var; favori varken açıklama veya e-posta/uygulama içi ayar **ekran dökümünde yok**. Fiyat düşünce EKRAN 2 zil panelinde ve EKRAN 4 Bildirimler sekmesinde (EKRAN 5) *"Favorindeki '<başlık>' ilanının fiyatı X TL -> Y TL düştü."* bildirimi görünüyor.
  * *Takılma riski:* Orta.
* **Adım 2 – Favori sayacını bulma (EKRAN 3, EKRAN 4):**
  * *Ne bekledim:* Hem satıcı olarak kendi ilanımın kaç favori aldığını hem de alıcı olarak baktığım ilanın kaç kişi tarafından favorilendiğini görmek.
  * *Ne gördüm:* Satıcı olarak EKRAN 4'teki ilan satırında *"2 açık teklif · N favori"* sayacı var; ancak alıcı olarak bakılan ilan detayında (EKRAN 3) toplam favori sayacı **ekran dökümünde yok**.
  * *Takılma riski:* Düşük.

**G1 ("Şikayetim ne oldu?" açısından — moderatör ekranını göremeyen kullanıcı)**
* **Adım 1 – İlanı veya satıcıyı bildirme (EKRAN 3):**
  * *Ne bekledim:* Güvenlik uyarısının altında şikayet gerekçesini yazabileceğim, şikayetimin alındığına dair onay/takip numarası veren bir akış görmek.
  * *Ne gördüm:* Altta *"İlanı bildir"* ve *"Satıcıyı bildir"* seçenekleri var; ancak şikayet formu, kategori seçimi, gönderim onayı ve kimliğimin karşı tarafla paylaşılıp paylaşılmadığı **ekran dökümünde yok**.
  * *Takılma riski:* Orta.
* **Adım 2 – Şikayetin sonucunu takip etme (EKRAN 2, EKRAN 4, EKRAN 5):**
  * *Ne bekledim:* Hesabım altında "Raporlarım/Şikayetlerim" sekmesi veya Bildirimler'de *"Bildirdiğin ilan incelendi / kaldırıldı"* gibi bir sonuç bildirimi görmek.
  * *Ne gördüm:* Moderatör olmayan kullanıcı EKRAN 6'yı göremiyor; EKRAN 4 sekmelerinde rapor takibi yok, EKRAN 5'te de şikayet sonucuna dair bildirim **ekran dökümünde yok**.
  * *Takılma riski:* Yüksek.

---

### 2) Bulgular (En Fazla 6)

1. **[Sistem durumunun görünürlüğü]** Şikayet eden normal kullanıcı, EKRAN 6'yı göremediği için raporunun incelenip incelenmediğini veya sonucunu (Hesabım ya da Bildirimler'de) öğrenemiyor.
   * *Şiddet:* 3
   * *Önerilen küçük düzeltme:* Rapor kapatıldığında şikayetçiye Bildirimler panelinde kişisel veri içermeyen kısa bir sonuç bildirimi gönderilmesi.
2. **[Hata önleme / Güvenlik ve gizlilik]** İlan/satıcı bildirirken şikayetçinin adının satıcıyla paylaşılıp paylaşılmadığı belirtilmiyor (EKRAN 6'da moderatör *"Elif Şahin bildirdi"* şeklinde adı görüyor), bu da misilleme kaygısı yaratıyor.
   * *Şiddet:* 3
   * *Önerilen küçük düzeltme:* Şikayet formuna *"Kimliğiniz yalnızca moderasyon ekibine görünür, satıcıyla paylaşılmaz"* notu eklenmesi.
3. **[Kullanıcı kontrolü ve özgürlük]** EKRAN 4'teki Favoriler sekmesinde yer alan kartlar üzerinden doğrudan favoriden çıkarma işlemi ekran dökümünde görünmüyor.
   * *Şiddet:* 2
   * *Önerilen küçük düzeltme:* Favori kartlarının köşesine tek tıkla kaldırılabilen kalp/çıkar simgesi eklenmesi.
4. **[Sistem durumunun görünürlüğü]** EKRAN 3'teki kalp düğmesinin basılmadan önceki etiketi, tıklama sonrası geri bildirimi ve favorileyince satıcıya adın gidip gitmediği bilgisi eksik.
   * *Şiddet:* 2
   * *Önerilen küçük düzeltme:* Düğme durumlarının (*"Favoriye ekle"* / *"Favorilerde"*) netleştirilmesi ve satıcının yalnızca toplam sayıyı gördüğünün belirtilmesi.
5. **[Yardım ve dokümantasyon / Esneklik]** Fiyat düşüş bildiriminin nasıl geleceği yalnızca favori listesi boşken yazan metinde geçiyor; favori eklendikten sonra bilgi veya bildirim kanalı tercihi görünmüyor.
   * *Şiddet:* 2
   * *Önerilen küçük düzeltme:* Favoriler sekmesinin üstüne sabit bir *"Fiyat düşüşleri Bildirimler'e düşer"* notu ve bildirim ayarı eklenmesi.
6. **[Tutarlılık ve standartlar]** Favori sayacı satıcıya EKRAN 4'te (*"N favori"*) gösterilirken, alıcının baktığı ilan detayında (EKRAN 3) toplam favori sayısı yer almıyor.
   * *Şiddet:* 1
   * *Önerilen küçük düzeltme:* EKRAN 3'e de güven/ilgi sinyali olarak *"N kişi favoriledi"* bilgisinin eklenmesi.

---

### 3) Bu Personanın İlk 3 Kaygısı

1. Dolandırıcılık şüphesiyle bir ilanı veya satıcıyı bildirdiğimde adımın karşı tarafla paylaşılıp paylaşılmadığını ve şikayetimin gerçekten sonuçlanıp sonuçlanmadığını görememek beni tedirgin ediyor.
2. Bir ilanı favorilediğimde satıcının kimliğimi görüp görmediğini bilememek kişisel veri gizliliğim açısından güvenimi zedeliyor.
3. Şüpheli ilanlara karşı "kapora verme" uyarısı dışında, şikayetlerin ne kadar sürede incelendiğini ve fiyat düşüşü gibi kritik bildirimlerin site dışından da ulaşıp ulaşmadığını görememek kontrol hissini azaltıyor.

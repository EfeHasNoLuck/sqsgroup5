// Ana sayfa: hero, nasıl çalışır, yeni ilanlar, kampüs buluşma noktaları, güvenlik.

import { html, icons } from '../core/dom.js';
import { MEETING_POINTS } from '../domain/config.js';
import * as svc from '../services.js';
import { listingGrid } from './ui.js';
import { campusMapSvg } from './campus-map.js';
import campusMap from '../data/campus-map.js';

export function homeView({ user }) {
  const latest = svc.latestListings(8);
  const activeCount = svc.searchListings({}).results.length;

  return {
    title: 'Kampüs Pazarı – Kampüste al, kampüste sat',
    html: html`
      <section class="hero">
        <div class="container">
          <p class="eyebrow">İSTÜN öğrencilerine özel</p>
          <h1 class="headline">Kampüste al.<br>Kampüste sat.</h1>
          <p class="subhead">Kullanmadığın eşyaları ilana koy, teklifleri yönet,<br class="hide-sm"> satıcının müsait olduğu saatte kampüste buluş. Ödeme yok, kargo yok.</p>
          <div class="hero__ctas">
            <a class="btn btn--primary" href="#/kesfet">İlanlara göz at</a>
            <a class="btn btn--outline" href="#/ilan-ver">İlan ver</a>
          </div>
          <div class="hero__note"><span class="dot"></span>${activeCount} aktif ilan · sadece @istun.edu.tr hesapları</div>
        </div>
        <div class="hero__media container--wide">
          <img src="/assets/img/hero.webp" alt="Masa üzerinde kitap, hesap makinesi, kulaklık ve defter" fetchpriority="high">
        </div>
      </section>

      <section class="section section--alt" id="nasil-calisir">
        <div class="container">
          <div class="section__head">
            <p class="eyebrow">Nasıl çalışır</p>
            <h2 class="title-xl">Üç adımda el değiştirir.</h2>
          </div>
          <div class="tiles">
            <div class="tile">
              <div class="tile__icon">${icons.camera(26)}</div>
              <span class="tile__num">01</span>
              <h3 class="title-md">İlanını ver</h3>
              <p>Fotoğrafını ekle, fiyatını yaz, haftalık müsait saatlerini seç. Bir dakikadan kısa sürer.</p>
            </div>
            <div class="tile">
              <div class="tile__icon">${icons.tag(26)}</div>
              <span class="tile__num">02</span>
              <h3 class="title-md">Teklifleri yönet</h3>
              <p>Alıcılar teklif verir. Kabul et, reddet ya da karşı teklif ver. Yanıtsız teklifler 48 saatte kapanır.</p>
            </div>
            <div class="tile">
              <div class="tile__icon">${icons.handshake(26)}</div>
              <span class="tile__num">03</span>
              <h3 class="title-md">Kampüste buluş</h3>
              <p>Satıcının müsait saatlerinden birini ve kampüsteki güvenli bir noktayı seçin. Ödemeyi yüz yüze yapın.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container container--wide">
          <div class="row row--between mb-16">
            <h2 class="title-lg">Yeni ilanlar</h2>
            <a class="link" href="#/kesfet">Tümünü gör ${icons.chevron(16)}</a>
          </div>
          ${listingGrid(latest, user, 'grid grid--4 mt-24')}
        </div>
      </section>

      <section class="section section--dark">
        <div class="container">
          <div class="campus">
            <div>
              <p class="eyebrow">Buluşma noktaları</p>
              <h2 class="title-xl">Kargo yok.<br>Kampüs var.</h2>
              <p class="subhead">Buluşmalar Sütlüce Kampüsü'ndeki çalışma odalarında, kütüphanede, kafede ya da A Bahçesi'nde, satıcının müsait olduğu saatlerde yapılır. Kampüs dışında buluşma yok.</p>
              <ul class="legend">
                <li><span class="legend__pin"></span>Buluşma noktası</li>
                <li><span class="legend__gate"></span>Giriş (buluşma noktası değil)</li>
              </ul>
            </div>
            <figure class="campus__map">
              ${campusMapSvg(campusMap)}
              <figcaption>Temsili kroki, ölçekli değildir.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section class="section" id="guvenlik">
        <div class="container">
          <div class="section__head">
            <p class="eyebrow">Güvenlik</p>
            <h2 class="title-xl">Güven, tasarımın<br>bir parçası.</h2>
          </div>
          <div class="trust">
            <div class="trust__item">${icons.mail(32)}<h3>Sadece İSTÜN e-postası</h3>
              <p>Her hesap @istun.edu.tr adresine gönderilen kodla doğrulanır. 5 hatalı girişte hesap 15 dakika kilitlenir.</p></div>
            <div class="trust__item">${icons.star(32)}<h3>Karşılıklı puanlama</h3>
              <p>Her alışverişten sonra alıcı ve satıcı birbirini 1–5 yıldızla puanlar. Puanlar profilde görünür.</p></div>
            <div class="trust__item">${icons.flag(32)}<h3>Raporla, moderasyon incelesin</h3>
              <p>Şüpheli ilan ve profilleri bildir. Moderatörler kuyruğu inceler; ilanı kaldırabilir, kullanıcıyı uyarabilir ya da askıya alabilir.</p></div>
          </div>
        </div>
      </section>

      <section class="section section--alt cta-band">
        <div class="container">
          <h2 class="title-xl">Dolabındaki fazlalık,<br>başkasının ihtiyacı.</h2>
          <div class="hero__ctas">
            <a class="btn btn--primary" href="#/ilan-ver">İlan ver</a>
            <a class="btn btn--secondary" href="#/kesfet">Keşfet</a>
          </div>
        </div>
      </section>`,
  };
}

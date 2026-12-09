// Uygulama girişi: rotalar, yetki kontrolü, çizim döngüsü ve global olaylar.

import { route, resolve, navigate } from './core/router.js';
import * as store from './core/store.js';
import * as svc from './services.js';
import { renderNav, renderFooter } from './views/layout.js';
import { homeView } from './views/home.js';
import { exploreView } from './views/explore.js';
import { listingView } from './views/listing.js';
import { sellView } from './views/sell.js';
import { authView } from './views/auth.js';
import { accountView } from './views/account.js';
import { moderationView } from './views/moderation.js';
import { showResult, confirmDialog, closeModal } from './views/ui.js';

const AUTH = { auth: true };
const MOD = { auth: true, role: 'moderator' };

route('/', homeView);
route('/nasil-calisir', homeView, {}, 'nasil-calisir');
route('/guvenlik', homeView, {}, 'guvenlik');
route('/kesfet', exploreView);
route('/ilan-ver', sellView, AUTH);
route('/ilan/:id', listingView);
route('/ilan/:id/duzenle', sellView, AUTH);
route('/giris', authView);
route('/hesabim', accountView, AUTH);
route('/moderasyon', moderationView, MOD);

// Kroki düzenleyicisi yalnızca yerel geliştirme sunucusunda açılır (kaydetme /__dev uç noktası ister).
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const { mapEditorView } = await import('./views/map-editor.js');
  route('/kroki', mapEditorView);
}

const nav = document.querySelector('[data-nav]');
const app = document.querySelector('[data-app]');
const footer = document.querySelector('[data-footer]');

let lastPath = null;

function render() {
  const match = resolve();
  const user = svc.currentUser();
  if (!match) return navigate('/');

  const { handler, params, query, path, options = {}, anchor } = match;
  if (options.auth && !user) return navigate(`/giris?next=${path}`);
  if (options.role && user.role !== options.role) return navigate('/');

  const view = handler({ params, query, user, path });
  const page = document.createElement('div');
  page.className = 'page';
  page.innerHTML = String(view.html);
  app.replaceChildren(page);
  view.mount?.(page);

  nav.innerHTML = String(renderNav(user, path));
  document.title = view.title ?? 'Kampüs Pazarı';

  if (path !== lastPath) {
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
    lastPath = path;
  }
}

// Durum değiştiğinde aynı sayfayı yeniden çiz (mikro görevde, birleştirerek).
let scheduled = false;
store.subscribe(() => {
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(() => { scheduled = false; render(); });
});

window.addEventListener('hashchange', () => { closeModal(); render(); });

// Global olaylar: favori kalbi, menüler, çıkış, demo sıfırlama.
document.addEventListener('click', async (e) => {
  const fav = e.target.closest('[data-fav]');
  if (fav) {
    e.preventDefault();
    const result = await svc.toggleFavorite(fav.dataset.fav);
    if (!result.ok && !svc.currentUser()) return navigate(`/giris?next=/ilan/${fav.dataset.fav}`);
    showResult(result, result.favorite ? 'Favorilere eklendi.' : 'Favorilerden çıkarıldı.');
    return;
  }

  const toggle = e.target.closest('[data-dropdown]');
  document.querySelectorAll('[data-menu]').forEach((m) => {
    const mine = toggle && m.dataset.menu === toggle.dataset.dropdown;
    m.hidden = mine ? !m.hidden : true;
  });
  if (toggle) toggle.setAttribute('aria-expanded', String(!document.querySelector(`[data-menu="${toggle.dataset.dropdown}"]`).hidden));

  const menu = e.target.closest('[data-menu-toggle]');
  const links = document.getElementById('nav-links');
  if (menu) {
    const open = links.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
  } else if (links && !e.target.closest('#nav-links')) links.classList.remove('is-open');

  if (e.target.closest('[data-logout]')) {
    showResult(await svc.logout(), 'Çıkış yaptın.');
    navigate('/');
  }
  if (e.target.closest('[data-reset]')) {
    const yes = await confirmDialog({ title: 'Demo verilerini sıfırla', text: 'Bu tarayıcıdaki tüm ilanlar, teklifler ve hesaplar başlangıç durumuna döner.', confirmLabel: 'Sıfırla', danger: true });
    if (yes) { const result = svc.resetDemo(); if (result.ok) navigate('/'); showResult(result, 'Demo verileri sıfırlandı.'); }
  }
});

// Sunucu (/api/state) varsa veriler oradan gelir; yoksa localStorage demosu.
await store.init();
footer.innerHTML = String(renderFooter(store.isServer()));

// Yanıtsız teklifleri 48 saat sonra düşür (açılışta ve dakikada bir).
svc.sweepExpiredOffers();
setInterval(svc.sweepExpiredOffers, 60 * 1000);

render();

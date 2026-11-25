// UC3 – İlan arama ve filtreleme. Filtreler URL'de tutulur (paylaşılabilir arama),
// sonuçlar yazarken yeniden çizilir ama arama kutusu odağını kaybetmez.

import { html, icons } from '../core/dom.js';
import { CATEGORIES, CONDITIONS } from '../domain/config.js';
import * as svc from '../services.js';
import { listingGrid, emptyState, alertBox } from './ui.js';

const KEYS = ['q', 'kategori', 'min', 'max', 'durum', 'sirala'];

function readFilters(query) {
  return Object.fromEntries(KEYS.map((k) => [k, query.get(k) ?? '']));
}

function toDomainFilters(f) {
  return { q: f.q, category: f.kategori, min: f.min, max: f.max, condition: f.durum, sort: f.sirala || 'yeni' };
}

function results(f, user) {
  const { results: list, error } = svc.searchListings(toDomainFilters(f));
  if (error) return html`<div class="result-bar"><span></span></div>${alertBox('error', error)}`;
  return html`
    <div class="result-bar"><span class="muted">${list.length} ilan</span></div>
    ${list.length
      ? listingGrid(list, user, 'grid grid--4')
      : emptyState(icons.search(44), 'Sonuç bulunamadı', 'Farklı bir kelime dene ya da filtreleri temizle.',
        html`<button class="btn btn--secondary btn--sm" data-clear>Filtreleri temizle</button>`)}`;
}

export function exploreView({ query, user }) {
  const f = readFilters(query);
  return {
    title: 'Keşfet – Kampüs Pazarı',
    html: html`
      <div class="container container--wide">
        <header class="page-head">
          <h1 class="title-xl">Keşfet</h1>
          <p class="subhead">Kampüsteki tüm aktif ilanlar.</p>
        </header>
        <form class="filters-form" role="search" data-filters>
          <label class="searchbar">
            ${icons.search(20)}
            <span class="sr-only">İlan ara</span>
            <input type="search" name="q" value="${f.q}" placeholder="Kitap, kulaklık, steteskop…" autocomplete="off">
          </label>
          <div class="chips mt-16" data-cats>
            <button type="button" class="chip ${f.kategori ? '' : 'is-active'}" data-cat="">Tümü</button>
            ${CATEGORIES.map((c) => html`<button type="button" class="chip ${f.kategori === c.id ? 'is-active' : ''}" data-cat="${c.id}">${c.label}</button>`)}
          </div>
          <div class="filters">
            <div class="field field--price"><label for="f-min">En az (₺)</label><input class="input input--sm" id="f-min" name="min" type="number" min="0" inputmode="numeric" value="${f.min}" placeholder="0"></div>
            <div class="field field--price"><label for="f-max">En çok (₺)</label><input class="input input--sm" id="f-max" name="max" type="number" min="0" inputmode="numeric" value="${f.max}" placeholder="Sınırsız"></div>
            <div class="field"><label for="f-durum">Durum</label>
              <select class="select select--sm" id="f-durum" name="durum">
                <option value="">Hepsi</option>
                ${CONDITIONS.map((c) => html`<option value="${c.id}" ${f.durum === c.id ? 'selected' : ''}>${c.label}</option>`)}
              </select></div>
            <div class="field"><label for="f-sirala">Sırala</label>
              <select class="select select--sm" id="f-sirala" name="sirala">
                <option value="yeni" ${f.sirala === 'yeni' || !f.sirala ? 'selected' : ''}>En yeni</option>
                <option value="fiyat-artan" ${f.sirala === 'fiyat-artan' ? 'selected' : ''}>Fiyat: düşükten yükseğe</option>
                <option value="fiyat-azalan" ${f.sirala === 'fiyat-azalan' ? 'selected' : ''}>Fiyat: yüksekten düşüğe</option>
              </select></div>
          </div>
        </form>
        <div data-results class="mb-16">${results(f, user)}</div>
        <div class="section--tight"></div>
      </div>`,
    mount(root) {
      const form = root.querySelector('[data-filters]');
      const out = root.querySelector('[data-results]');
      const state = { ...f };
      let timer;

      const apply = () => {
        const params = new URLSearchParams();
        KEYS.forEach((k) => { if (state[k]) params.set(k, state[k]); });
        const qs = params.toString();
        history.replaceState(null, '', `#/kesfet${qs ? `?${qs}` : ''}`);
        out.innerHTML = String(results(state, svc.currentUser()));
      };

      form.addEventListener('submit', (e) => e.preventDefault());
      form.addEventListener('input', (e) => {
        if (!e.target.name) return;
        state[e.target.name] = e.target.value.trim();
        clearTimeout(timer);
        timer = setTimeout(apply, e.target.name === 'q' ? 180 : 250);
      });
      form.addEventListener('change', (e) => {
        if (e.target.tagName === 'SELECT') { state[e.target.name] = e.target.value; apply(); }
      });
      root.querySelector('[data-cats]').addEventListener('click', (e) => {
        const chip = e.target.closest('[data-cat]');
        if (!chip) return;
        state.kategori = chip.dataset.cat;
        root.querySelectorAll('[data-cat]').forEach((c) => c.classList.toggle('is-active', c === chip));
        apply();
      });
      out.addEventListener('click', (e) => {
        if (!e.target.closest('[data-clear]')) return;
        KEYS.forEach((k) => { state[k] = ''; });
        form.reset();
        form.querySelectorAll('input').forEach((i) => { i.value = ''; });
        root.querySelectorAll('[data-cat]').forEach((c) => c.classList.toggle('is-active', c.dataset.cat === ''));
        apply();
      });
    },
  };
}

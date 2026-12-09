// UC2 – İlan oluşturma ve düzenleme formu.

import { html, icons } from '../core/dom.js';
import { CATEGORIES, CONDITIONS, LIMITS } from '../domain/config.js';
import { validatePhoto } from '../domain/listings.js';
import * as svc from '../services.js';
import { fieldError, alertBox, showResult, emptyState } from './ui.js';

// Fotoğrafı tarayıcıda küçült (en fazla 1000 px, JPEG). Depolama ve yükleme boyutunu düşürür.
function downscale(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Görsel açılamadı.'));
      img.onload = () => {
        const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#f0f0f3';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function form(listing, errors = {}, values = {}) {
  const v = { title: '', description: '', category: '', condition: '', price: '', ...listing, ...values };
  return html`
    <div class="form-grid">
      <div class="field span-2 ${errors.photo ? 'has-error' : ''}">
        <span class="label">Fotoğraf</span>
        <label class="dropzone" data-dropzone>
          <input type="file" name="photo" accept="${LIMITS.photoTypes.join(',')}" aria-label="Fotoğraf seç">
          <div data-preview>
            ${v.preview || v.images?.[0]
              ? html`<img src="${v.preview || v.images[0]}" alt="Seçilen fotoğraf">`
              : html`<div>${icons.camera(36)}<b>Fotoğraf seç</b><p class="small muted m0">JPG, PNG ya da WEBP · en fazla 5 MB</p></div>`}
          </div>
        </label>
        ${fieldError(errors, 'photo')}
      </div>
      <div class="field span-2 ${errors.title ? 'has-error' : ''}">
        <label for="s-title">Başlık</label>
        <input class="input" id="s-title" name="title" maxlength="${LIMITS.titleMax}" value="${v.title}" placeholder="Ör. Bilimsel hesap makinesi" required>
        ${fieldError(errors, 'title')}
      </div>
      <div class="field ${errors.category ? 'has-error' : ''}">
        <label for="s-cat">Kategori</label>
        <select class="select" id="s-cat" name="category" required>
          <option value="">Seç</option>
          ${CATEGORIES.map((c) => html`<option value="${c.id}" ${v.category === c.id ? 'selected' : ''}>${c.label}</option>`)}
        </select>
        ${fieldError(errors, 'category')}
      </div>
      <div class="field ${errors.price ? 'has-error' : ''}">
        <label for="s-price">Fiyat</label>
        <div class="input-prefix"><span>₺</span><input class="input" id="s-price" name="price" type="number" inputmode="numeric" min="${LIMITS.priceMin}" max="${LIMITS.priceMax}" step="1" value="${v.price}" placeholder="0" required></div>
        ${fieldError(errors, 'price')}
      </div>
      <div class="field span-2 ${errors.condition ? 'has-error' : ''}">
        <span class="label">Ürünün durumu</span>
        <div class="chips" data-conditions>
          ${CONDITIONS.map((c) => html`<button type="button" class="chip ${v.condition === c.id ? 'is-active' : ''}" data-condition="${c.id}">${c.label}</button>`)}
        </div>
        <input type="hidden" name="condition" value="${v.condition}">
        ${fieldError(errors, 'condition')}
      </div>
      <div class="field span-2 ${errors.description ? 'has-error' : ''}">
        <label for="s-desc">Açıklama</label>
        <textarea class="textarea" id="s-desc" name="description" maxlength="${LIMITS.descriptionMax}" placeholder="Ürünün durumu, kullanım süresi, varsa eksikleri…" required>${v.description}</textarea>
        <span class="field__hint" data-count>${v.description.length} / ${LIMITS.descriptionMax}</span>
        ${fieldError(errors, 'description')}
      </div>
    </div>`;
}

export function sellView({ params, user }) {
  const editing = params.id ? svc.getListing(params.id) : null;
  if (params.id && (!editing || editing.sellerId !== user.id || editing.status !== 'active')) {
    return {
      title: 'Düzenlenemez',
      html: html`<div class="container">${emptyState(icons.shield(48), 'Bu ilanı düzenleyemezsin', 'Yalnızca kendi aktif ilanlarını düzenleyebilirsin.', html`<a class="btn btn--primary" href="#/hesabim">Hesabım</a>`)}</div>`,
    };
  }
  const noAvailability = !user.availability.length;

  return {
    title: editing ? 'İlanı düzenle – Kampüs Pazarı' : 'İlan ver – Kampüs Pazarı',
    html: html`
      <div class="container container--narrow">
        <header class="page-head">
          <h1 class="title-xl">${editing ? 'İlanı düzenle' : 'İlan ver'}</h1>
          <p class="subhead">${editing ? 'Fiyatı düşürürsen ilanı favorileyenlere bildirim gider.' : 'Birkaç alanı doldur, ilanın hemen yayına girsin.'}</p>
        </header>
        ${noAvailability ? html`<div class="mb-16">${alertBox('warn', html`Henüz müsait saat eklemedin; alıcılar buluşma planlayamaz. <a class="link" href="#/hesabim?sekme=musaitlik">Müsaitlik ekle</a>`, icons.clock(18))}</div>` : ''}
        <form class="form-card" data-sell-form novalidate>
          <div data-fields>${form(editing ?? {})}</div>
          <div class="row mt-24">
            <span class="spacer"></span>
            <a class="btn btn--secondary" href="${editing ? `#/ilan/${editing.id}` : '#/'}">Vazgeç</a>
            <button class="btn btn--primary" type="submit">${editing ? 'Kaydet' : 'Yayınla'}</button>
          </div>
        </form>
        <div class="section--tight"></div>
      </div>`,
    mount(root) {
      const formEl = root.querySelector('[data-sell-form]');
      const fields = root.querySelector('[data-fields]');
      let photo = null;
      let preview = null;

      const readValues = () => ({
        title: formEl.title.value,
        description: formEl.description.value,
        category: formEl.category.value,
        condition: formEl.condition.value,
        price: formEl.price.value,
        preview,
      });

      fields.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-condition]');
        if (!chip) return;
        formEl.condition.value = chip.dataset.condition;
        fields.querySelectorAll('[data-condition]').forEach((c) => c.classList.toggle('is-active', c === chip));
      });

      fields.addEventListener('input', (e) => {
        if (e.target.name === 'description') fields.querySelector('[data-count]').textContent = `${e.target.value.length} / ${LIMITS.descriptionMax}`;
      });

      fields.addEventListener('change', async (e) => {
        if (e.target.name !== 'photo') return;
        const file = e.target.files[0];
        if (!file) return;
        const error = validatePhoto({ type: file.type, size: file.size });
        if (error) {
          photo = null; preview = null;
          fields.innerHTML = String(form(editing ?? {}, { photo: error }, { ...readValues(), preview: null }));
          return;
        }
        try {
          const dataUrl = await downscale(file);
          photo = { type: file.type, size: file.size, dataUrl };
          preview = dataUrl;
          fields.querySelector('[data-preview]').innerHTML = String(html`<img src="${dataUrl}" alt="Seçilen fotoğraf">`);
        } catch (err) {
          fields.innerHTML = String(form(editing ?? {}, { photo: err.message }, readValues()));
        }
      });

      formEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = formEl.querySelector('[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;
        try {
          const values = readValues();
          const input = { ...values, photo };
          const result = editing ? await svc.updateListing(editing.id, input) : await svc.createListing(input);
          if (result.ok) {
            showResult(result, editing ? 'İlan güncellendi.' : 'İlanın yayında!');
            location.hash = `#/ilan/${editing ? editing.id : result.listing.id}`;
          } else if (result.errors) {
            fields.innerHTML = String(form(editing ?? {}, result.errors, values));
            fields.querySelector('.has-error input, .has-error select, .has-error textarea')?.focus();
          } else showResult(result);
        } finally {
          if (submitBtn?.isConnected) submitBtn.disabled = false;
        }
      });
    },
  };
}

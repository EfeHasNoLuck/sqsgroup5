// Yerel geliştirici aracı (#/kroki, yalnızca localhost): kroki öğelerini sürükleyip
// data/campus-map.js dosyasına kaydeder.
// Kaydetme, scripts/dev-server.mjs içindeki /__dev uç noktalarıyla yapılır.

import { html, icons } from '../core/dom.js';
import campusMap from '../data/campus-map.js';
import { campusMapSvg, roadPath } from './campus-map.js';
import { toast } from './ui.js';

let draft = null;
let dirty = false;

const round = (n) => Math.round(n * 2) / 2;

async function postJson(url, body) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Sunucu hatası (${res.status})`);
  return data;
}

export function mapEditorView() {
  draft ??= structuredClone(campusMap);

  return {
    title: 'Kroki düzenleyici – Kampüs Pazarı',
    html: html`
      <div class="container container--wide">
        <header class="page-head">
          <p class="eyebrow">Geliştirici aracı · yalnızca yerelde</p>
          <h1 class="title-xl">Kroki düzenleyici</h1>
          <p class="subhead">Binaları, pinleri ve girişi sürükle. Seçili öğeyi ok tuşlarıyla 1 birim, Shift ile 10 birim kaydırabilirsin. Kaydet'e basınca değişiklik doğrudan koda yazılır.</p>
        </header>

        <div class="editor">
          <div class="editor__canvas" data-canvas>${campusMapSvg(draft, { editable: true })}</div>
          <aside class="editor__side">
            <div class="panel">
              <div class="small muted">Seçili öğe</div>
              <div class="title-sm" data-selected>Hiçbiri</div>
              <div class="small muted mt-8" data-coords>Bir binaya, pine ya da girişe tıkla.</div>
            </div>
            <div class="stack mt-16">
              <button class="btn btn--primary btn--block" data-save>${icons.check(16)} Kaydet</button>
              <button class="btn btn--secondary btn--block" data-undo>Kaydedilmemiş değişiklikleri geri al</button>
              <button class="btn btn--secondary btn--sm btn--block" data-copy>Veriyi JSON olarak kopyala</button>
            </div>
            <p class="small muted mt-16" data-status>Değişiklik yok.</p>
          </aside>
        </div>

        <div class="section--tight"></div>
      </div>`,

    mount(root) {
      const canvas = root.querySelector('[data-canvas]');
      const status = root.querySelector('[data-status]');
      let svg;
      let selected = null;

      const itemFor = (kind, id) => (kind === 'shape' ? draft.shapes.find((s) => s.id === id)
        : kind === 'pin' ? draft.pins.find((p) => p.id === id) : draft.gate);
      const getPos = (kind, item) => (kind === 'shape' ? [item.dx, item.dy] : [item.x, item.y]);
      const setPos = (kind, item, x, y) => {
        if (kind === 'shape') { item.dx = round(x); item.dy = round(y); } else { item.x = round(x); item.y = round(y); }
      };
      const nameOf = (el) => el.querySelector('title')?.textContent ?? el.dataset.id;

      const markDirty = () => { dirty = true; status.textContent = 'Kaydedilmemiş değişiklikler var.'; };
      const showSelected = () => {
        root.querySelector('[data-selected]').textContent = selected ? nameOf(selected.el) : 'Hiçbiri';
        if (!selected) return;
        const [x, y] = getPos(selected.kind, selected.item);
        root.querySelector('[data-coords]').textContent = selected.kind === 'shape' ? `Kaydırma: x ${x}, y ${y}` : `Konum: x ${x}, y ${y}`;
      };
      const apply = (sel) => {
        const [x, y] = getPos(sel.kind, sel.item);
        sel.el.setAttribute('transform', `translate(${x} ${y})`);
        if (sel.kind === 'gate') svg.querySelector('[data-road]').setAttribute('d', roadPath(sel.item, draft.viewBox[1]));
      };
      const select = (el) => {
        svg.querySelectorAll('.is-selected').forEach((n) => n.classList.remove('is-selected'));
        selected = el ? { el, kind: el.dataset.drag, item: itemFor(el.dataset.drag, el.dataset.id) } : null;
        el?.classList.add('is-selected');
        showSelected();
      };
      const toSvgPoint = (e) => {
        const pt = svg.createSVGPoint();
        pt.x = e.clientX; pt.y = e.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
      };

      const drawCanvas = () => {
        canvas.innerHTML = String(campusMapSvg(draft, { editable: true }));
        svg = canvas.querySelector('svg');
        selected = null;
        showSelected();
      };
      drawCanvas();

      canvas.addEventListener('pointerdown', (e) => {
        const el = e.target.closest('[data-drag]');
        if (!el) { select(null); return; }
        e.preventDefault();
        select(el);
        el.focus({ preventScroll: true });
        const sel = selected;
        const start = toSvgPoint(e);
        const [ox, oy] = getPos(sel.kind, sel.item);
        // Bina taşınırken ona bağlı pinler de aynı miktarda taşınır.
        const attached = sel.kind === 'shape'
          ? draft.pins.filter((p) => p.attach === sel.item.id).map((p) => ({ p, x: p.x, y: p.y, el: svg.querySelector(`[data-drag="pin"][data-id="${p.id}"]`) }))
          : [];
        el.setPointerCapture(e.pointerId);
        const move = (ev) => {
          const p = toSvgPoint(ev);
          setPos(sel.kind, sel.item, ox + p.x - start.x, oy + p.y - start.y);
          apply(sel);
          const [nx, ny] = getPos(sel.kind, sel.item);
          for (const a of attached) {
            setPos('pin', a.p, a.x + nx - ox, a.y + ny - oy);
            apply({ el: a.el, kind: 'pin', item: a.p });
          }
          showSelected();
          markDirty();
        };
        const up = () => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerup', up);
          el.removeEventListener('pointercancel', up);
        };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
      });

      canvas.addEventListener('keydown', (e) => {
        const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!selected || !step) return;
        e.preventDefault();
        const k = e.shiftKey ? 10 : 1;
        const [x, y] = getPos(selected.kind, selected.item);
        setPos(selected.kind, selected.item, x + step[0] * k, y + step[1] * k);
        apply(selected);
        if (selected.kind === 'shape') {
          for (const p of draft.pins.filter((pin) => pin.attach === selected.item.id)) {
            setPos('pin', p, p.x + step[0] * k, p.y + step[1] * k);
            apply({ el: svg.querySelector(`[data-drag="pin"][data-id="${p.id}"]`), kind: 'pin', item: p });
          }
        }
        showSelected();
        markDirty();
      });

      root.querySelector('[data-undo]').addEventListener('click', () => {
        draft = structuredClone(campusMap);
        dirty = false;
        drawCanvas();
        status.textContent = 'Son kaydedilen hale dönüldü.';
      });

      root.querySelector('[data-copy]').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(JSON.stringify(draft, null, 2));
          toast('Kroki verisi panoya kopyalandı.');
        } catch {
          toast('Panoya kopyalanamadı.', 'error');
        }
      });

      root.querySelector('[data-save]').addEventListener('click', async () => {
        try {
          await postJson('/__dev/kroki', draft);
          dirty = false;
          toast('Kroki kaydedildi.');
          status.textContent = 'Kaydedildi. Ana sayfa yeni krokiyi kullanıyor.';
          setTimeout(() => location.reload(), 700); // modülü diskteki yeni haliyle yeniden yükle
        } catch (err) {
          toast(err.message, 'error');
          status.textContent = `Kaydedilemedi: ${err.message}`;
        }
      });

      window.onbeforeunload = () => (dirty ? true : undefined);
    },
  };
}

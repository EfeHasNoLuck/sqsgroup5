// Kampüs krokisini veriden (data/campus-map.js) SVG olarak çizer.
// Ana sayfa ve yerel kroki düzenleyicisi aynı çizimi kullanır; düzenleyicide
// her öğe data-drag ile işaretlenir ve sürüklenebilir.

import { html } from '../core/dom.js';
import { MEETING_POINTS } from '../domain/config.js';

const FONT = '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';

const tagText = (x, y, text) =>
  html`<text x="${x}" y="${y}" fill="#8e8e93" font-size="10.5" font-weight="700" letter-spacing="1.2" font-family="${FONT}">${text}</text>`;

export const roadPath = (gate, height) => `M${gate.x - 18} ${height - 10} L${gate.x} ${gate.y + 4}`;

export function campusMapSvg(map, { editable = false } = {}) {
  const [w, h] = map.viewBox;
  const drag = (kind, id, locked = false) => (editable && !locked ? html` data-drag="${kind}" data-id="${id}" tabindex="0"` : '');
  const pointName = (id) => MEETING_POINTS.find((p) => p.id === id)?.name ?? id;

  return html`
    <svg class="campus-svg ${editable ? 'is-editable' : ''}" viewBox="0 0 ${w} ${h}" role="img"
      aria-label="İSTÜN Sütlüce Kampüsü temsili krokisi: üstte C ve B Blok, B ile A arasında Kafe, sağ altta A Blok ve A Bahçesi, alt ortada giriş">
      <rect width="${w}" height="${h}" rx="18" fill="#0b0b0c"/>
      ${tagText(24, 26, 'İSTÜN · SÜTLÜCE KAMPÜSÜ')}

      ${map.shapes.map((s) => html`
        <g class="map-shape"${drag('shape', s.id, s.locked)} transform="translate(${s.dx} ${s.dy})">
          <title>${s.label}</title>
          <path d="${s.d}" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.2"/>
          ${s.tag ? tagText(s.tag.x, s.tag.y, s.tag.text) : ''}
        </g>`)}

      <path data-road d="${roadPath(map.gate, h)}" stroke="#636366" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
      <g class="map-gate"${drag('gate', 'giris')} transform="translate(${map.gate.x} ${map.gate.y})">
        <title>Giriş</title>
        <rect x="-9" y="-6" width="18" height="12" rx="3" fill="#f5f5f7"/>
        <path d="M-4 3 L0 -3 L4 3" stroke="#0b0b0c" stroke-width="1.6" fill="none"/>
        <text x="-14" y="4" fill="#f5f5f7" font-size="11.5" font-weight="600" text-anchor="end" font-family="${FONT}">Giriş</text>
      </g>
      <text x="24" y="${h - 12}" fill="#636366" font-size="10.5" font-family="${FONT}">İmrahor Caddesi ve Haliç tarafı</text>

      ${map.pins.map((p) => html`
        <g class="map-pin"${drag('pin', p.id)} transform="translate(${p.x} ${p.y})">
          <title>${pointName(p.id)}</title>
          <circle class="pin-pulse" r="14" fill="#be1824" opacity="0.3"/>
          <circle r="6" fill="#be1824" stroke="#fff" stroke-width="2"/>
          <text x="${p.lx}" y="${p.ly}" fill="#f5f5f7" font-size="11.5" font-weight="600" text-anchor="${p.anchor}" font-family="${FONT}">${p.label}</text>
        </g>`)}
    </svg>`;
}

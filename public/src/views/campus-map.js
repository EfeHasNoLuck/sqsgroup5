// Kampüs krokisini veriden (data/campus-map.js) SVG olarak çizer.
// Ana sayfa ve yerel kroki düzenleyicisi aynı çizimi kullanır; düzenleyicide
// her öğe data-drag ile işaretlenir ve sürüklenebilir.

import { html } from '../core/dom.js';
import { MEETING_POINTS } from '../domain/config.js';

const FONT = '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';
const LEAN = 0.25; // bina yüksekliğinin sağa eğimi (oblik çizim): sağ cephe de görünsün

const tagText = (x, y, text) =>
  html`<text x="${x}" y="${y}" fill="#a1a1a6" font-size="10.5" font-weight="700" letter-spacing="1.2" font-family="${FONT}">${text}</text>`;

const r2 = (n) => Math.round(n * 100) / 100;
const pathOf = (pts) => `M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join(' L')} Z`;

// Hex rengi beyaza (percent > 0) ya da siyaha (percent < 0) doğru karıştırır.
function shade(hex, percent) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 0xff, g = (n >> 8) & 0xff, b = n & 0xff;
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  const mix = (c) => Math.round((t - c) * p) + c;
  return `#${((1 << 24) + (mix(r) << 16) + (mix(g) << 8) + mix(b)).toString(16).slice(1)}`;
}

// "M x y L x y ... Z" biçimindeki düz çizgili path'ten köşe noktaları.
const parsePoints = (d) => [...d.matchAll(/(-?[\d.]+)\s+(-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);

// Ayak izini (verideki d) üç boyutlu binaya çevirir: çatı, ayak izinin sol-üst kısmına
// sıkıştırılır, cepheler aradaki boşluğu doldurur. Böylece bina verideki kutunun dışına
// taşmaz; pinler ve komşu binalar yerinde kalır. Çokgen saat yönünde varsayılır.
function buildingGeometry(points, height) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const lean = Math.round(height * LEAN);
  const sx = (x1 - x0 - lean) / (x1 - x0), sy = (y1 - y0 - height) / (y1 - y0);
  const roof = points.map(([x, y]) => [x0 + (x - x0) * sx, y0 + (y - y0) * sy]);

  const faces = [];
  roof.forEach(([ax, ay], i) => {
    const [bx, by] = roof[(i + 1) % roof.length];
    const ex = bx - ax, ey = by - ay;
    const nx = ey, ny = -ex; // dışa dönük normal
    if (nx * lean + ny * height <= 0) return; // arkada kalan kenar: cephesi görünmez
    faces.push({
      side: Math.abs(nx) >= Math.abs(ny), // sağa bakan yan cephe (daha koyu)
      len: Math.hypot(ex, ey),
      // Birim kareyi (u: kenar boyunca, v: yukarıdan aşağı) cepheye eşleyen matris.
      matrix: [ex, ey, lean, height, ax, ay].map(r2).join(' '),
      d: pathOf([[ax, ay], [bx, by], [bx + lean, by + height], [ax + lean, ay + height]]),
    });
  });
  return { roof, faces };
}

// Tek bir cephe: cam giydirme, kat döşemeleri, dikmeler, bronz paneller, gökyüzü yansıması.
// Birim karede çizilir; çizgiler ölçeklenmesin diye non-scaling-stroke kullanılır.
function facade(face, { floors }, sign) {
  const cols = Math.max(1, Math.round(face.len / 10));
  const line = (x1, y1, x2, y2, color, w = 1) =>
    html`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" vector-effect="non-scaling-stroke"/>`;
  const panels = [...Array(cols).keys()].filter((j) => j % 3 === 1);

  return html`
    <g transform="matrix(${face.matrix})">
      <rect width="1" height="1" fill="url(#glass)"/>
      ${panels.map((j) => html`<rect x="${r2(j / cols)}" width="${r2(1 / cols)}" height="1" fill="#4a3d33"/>`)}
      <polygon points="0.56,0 0.7,0 0.6,1 0.46,1" fill="#fff" opacity="0.1"/>
      ${[...Array(cols - 1).keys()].map((j) => line(r2((j + 1) / cols), 0, r2((j + 1) / cols), 1, 'rgba(10,12,16,0.55)', 0.6))}
      ${[...Array(floors - 1).keys()].map((i) => line(0, r2((i + 1) / floors), 1, r2((i + 1) / floors), '#0d1014', 1.2))}
      <rect width="1" height="0.08" fill="#b7b7bc"/>
      ${sign ? html`<rect x="0.42" y="0.12" width="0.46" height="0.07" fill="#e0242f"/>` : ''}
      ${face.side ? html`<rect width="1" height="1" fill="#000" opacity="0.35"/>` : ''}
    </g>
    <path d="${face.d}" fill="none" stroke="#0b0b0c" stroke-width="0.8" stroke-linejoin="round"/>`;
}

// Çatıyı her eksende ~3 birim içeri çeken korkuluk (parapet) içi.
function roofDeck(roof) {
  const xs = roof.map((p) => p[0]), ys = roof.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const kx = 1 - 6 / (Math.max(...xs) - Math.min(...xs)), ky = 1 - 6 / (Math.max(...ys) - Math.min(...ys));
  return roof.map(([x, y]) => [cx + (x - cx) * kx, cy + (y - cy) * ky]);
}

function shapeBody(s) {
  if (!s.building) {
    return html`<path class="map-shape__top" d="${s.d}" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.2" stroke-linejoin="round"/>`;
  }
  const { roof, faces } = buildingGeometry(parsePoints(s.d), s.building.height);
  const main = s.building.floors > 1 ? faces.filter((f) => !f.side).sort((a, b) => b.len - a.len)[0] : null;
  return html`
    ${faces.map((f) => facade(f, s.building, f === main))}
    <path class="map-shape__top" d="${pathOf(roof)}" fill="${shade(s.fill, 30)}" stroke="${s.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="${pathOf(roofDeck(roof))}" fill="${shade(s.fill, 16)}"/>`;
}

// Bahçe ağaçları: yere düşen gölge + küre gibi aydınlatılmış taç.
const trees = (list = []) => list.map(([x, y]) => html`
  <ellipse cx="${x + 2.5}" cy="${y + 4}" rx="6.5" ry="4" fill="#000" opacity="0.35"/>
  <circle cx="${x}" cy="${y}" r="6.5" fill="url(#tree)"/>`);

// Yaya yolları (kenarlı taş döşeme) ve merdiven kolları (yola dik basamak çizgileri, 3 birim arayla).
function walkways(map) {
  const pts = (line) => line.map(([x, y]) => `${x},${y}`).join(' ');
  const steps = (map.stairs ?? []).flatMap(([[ax, ay], [bx, by]]) => {
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
    return [...Array(Math.floor(len / 3) + 1).keys()].map((i) => {
      const cx = ax + ux * i * 3, cy = ay + uy * i * 3;
      return html`<line x1="${r2(cx - uy * 3)}" y1="${r2(cy + ux * 3)}" x2="${r2(cx + uy * 3)}" y2="${r2(cy - ux * 3)}"/>`;
    });
  });
  return html`
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${(map.walkways ?? []).map((w) => html`<polyline points="${pts(w)}" stroke="#6b655e" stroke-width="9"/>`)}
      ${(map.walkways ?? []).map((w) => html`<polyline points="${pts(w)}" stroke="#46413b" stroke-width="7"/>`)}
      <g stroke="#958f86" stroke-width="1">${steps}</g>
    </g>`;
}

export const roadPath = (gate, height) => `M${gate.x - 18} ${height - 10} L${gate.x} ${gate.y + 4}`;

export function campusMapSvg(map, { editable = false } = {}) {
  const [w, h] = map.viewBox;
  const drag = (kind, id, locked = false) => (editable && !locked ? html` data-drag="${kind}" data-id="${id}" tabindex="0"` : '');
  const pointName = (id) => MEETING_POINTS.find((p) => p.id === id)?.name ?? id;
  // Zemin (sınır, bahçeler) önce, yollar sonra, binalar en üstte: binalar yolu ve bahçeyi örter, tersi olmaz.
  const ground = map.shapes.filter((s) => !s.building);
  const buildings = map.shapes.filter((s) => s.building);
  const shapeGroup = (s) => html`
    <g class="map-shape"${drag('shape', s.id, s.locked)} transform="translate(${s.dx} ${s.dy})"${s.building ? html` filter="url(#building-shadow)"` : ''}>
      <title>${s.label}</title>
      ${shapeBody(s)}
      ${trees(s.trees)}
      ${s.tag ? tagText(s.tag.x, s.tag.y, s.tag.text) : ''}
    </g>`;

  return html`
    <svg class="campus-svg ${editable ? 'is-editable' : ''}" viewBox="0 0 ${w} ${h}" role="img"
      aria-label="İSTÜN Sütlüce Kampüsü temsili krokisi: üstte C ve B Blok, B ile A arasında Kafe, sağ altta A Blok ve A Bahçesi, alt ortada giriş">
      <defs>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#9db6cb"/>
          <stop offset="0.45" stop-color="#4d6378"/>
          <stop offset="1" stop-color="#1c2531"/>
        </linearGradient>
        <radialGradient id="tree" cx="0.38" cy="0.35" r="0.7">
          <stop offset="0" stop-color="#5fa874"/>
          <stop offset="0.55" stop-color="#2b6b40"/>
          <stop offset="1" stop-color="#173f26"/>
        </radialGradient>
        <filter id="building-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="3" dy="5" stdDeviation="3" flood-color="#000" flood-opacity="0.6"/>
        </filter>
      </defs>
      <rect width="${w}" height="${h}" rx="18" fill="#0b0b0c"/>
      ${tagText(24, 26, 'İSTÜN · SÜTLÜCE KAMPÜSÜ')}

      ${ground.map(shapeGroup)}
      ${walkways(map)}
      ${buildings.map(shapeGroup)}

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

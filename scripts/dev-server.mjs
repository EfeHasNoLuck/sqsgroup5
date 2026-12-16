// Bağımlılıksız yerel geliştirme sunucusu: public/ klasörünü sunar ve
// public/_headers dosyasındaki güvenlik başlıklarını Cloudflare Pages gibi uygular.
// Ayrıca yalnızca yerelde çalışan /__dev uç noktaları sunar (kroki düzenleyicisi):
//   POST /__dev/kroki        → public/src/data/campus-map.js dosyasını yeniden yazar
// Kullanım: npm run dev  (varsayılan port 5173, PORT ile değiştirilebilir)

import { createServer } from 'node:http';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../public', import.meta.url)));
const mapFile = join(root, 'src', 'data', 'campus-map.js');
const port = Number(process.env.PORT) || 5173;
const MAX_BODY = 200 * 1024;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
};

async function loadHeaders() {
  const rules = [];
  let current = null;
  const text = await readFile(join(root, '_headers'), 'utf8').catch(() => '');
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: {} };
      rules.push(current);
    } else if (current) {
      const i = line.indexOf(':');
      current.headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return rules;
}

const matches = (pattern, path) =>
  new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`).test(path);

const sendJson = (res, status, body) =>
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));

// Yazma istekleri yalnızca aynı yerel kökenden (tarayıcıdaki düzenleyiciden) kabul edilir.
const isLocalOrigin = (req) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.origin ?? '');

function readBody(req) {
  return new Promise((ok, fail) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { fail(new Error('İstek çok büyük.')); req.destroy(); } else chunks.push(c);
    });
    req.on('end', () => {
      try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { fail(new Error('Geçersiz JSON.')); }
    });
    req.on('error', fail);
  });
}

/* ---------- kroki verisi doğrulama ---------- */
const isNum = (n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 5000;
const isColor = (c) => typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c);
const isText = (t) => typeof t === 'string' && t.length > 0 && t.length <= 60;
const isPoint = (p) => Array.isArray(p) && p.length === 2 && p.every(isNum);
const isPointList = (l, min, max) => Array.isArray(l) && l.length >= min && l.length <= max && l.every(isPoint);
const points = (l) => l.map(([x, y]) => [x, y]);

function validateMap(m) {
  if (!m || !Array.isArray(m.viewBox) || m.viewBox.length !== 2 || !m.viewBox.every(isNum)) return 'viewBox geçersiz.';
  if (!Array.isArray(m.shapes) || !Array.isArray(m.pins) || !m.gate) return 'Eksik alan.';
  for (const s of m.shapes) {
    if (!isText(s.id) || !isText(s.label) || typeof s.d !== 'string' || !/^[MLZ0-9.\s-]+$/.test(s.d)) return `Şekil geçersiz: ${s.id}`;
    if (!isColor(s.fill) || !isColor(s.stroke) || !isNum(s.dx) || !isNum(s.dy)) return `Şekil geçersiz: ${s.id}`;
    if (s.tag && (!isText(s.tag.text) || !isNum(s.tag.x) || !isNum(s.tag.y))) return `Etiket geçersiz: ${s.id}`;
    if (s.building && (!isNum(s.building.height) || s.building.height <= 0
      || !Number.isInteger(s.building.floors) || s.building.floors < 1 || s.building.floors > 12)) return `Bina geçersiz: ${s.id}`;
    if (s.trees !== undefined && !isPointList(s.trees, 0, 40)) return `Ağaçlar geçersiz: ${s.id}`;
  }
  if (m.walkways !== undefined && !(Array.isArray(m.walkways) && m.walkways.length <= 10 && m.walkways.every((w) => isPointList(w, 2, 20)))) return 'Yollar geçersiz.';
  if (m.stairs !== undefined && !(Array.isArray(m.stairs) && m.stairs.length <= 10 && m.stairs.every((s) => isPointList(s, 2, 2)))) return 'Merdivenler geçersiz.';
  for (const p of m.pins) {
    if (!isText(p.id) || !isText(p.label) || ![p.x, p.y, p.lx, p.ly].every(isNum) || !['start', 'middle', 'end'].includes(p.anchor)) return `Pin geçersiz: ${p.id}`;
    if (p.attach !== undefined && !m.shapes.some((s) => s.id === p.attach)) return `Pin bağlantısı geçersiz: ${p.id}`;
  }
  if (!isNum(m.gate.x) || !isNum(m.gate.y)) return 'Giriş konumu geçersiz.';
  return null;
}

function mapToModule(m) {
  const line = (o) => `    ${JSON.stringify(o).replace(/,"/g, ', "').replace(/":/g, '": ').replace(/^\{/, '{ ').replace(/\}$/, ' }')}`;
  const clean = {
    viewBox: m.viewBox,
    shapes: m.shapes.map(({ id, label, d, fill, stroke, dx, dy, locked, tag, building, trees }) => ({
      id, label, d, fill, stroke, dx, dy, ...(locked ? { locked } : {}), ...(tag ? { tag } : {}),
      ...(building ? { building: { height: building.height, floors: building.floors } } : {}),
      ...(trees?.length ? { trees: points(trees) } : {}),
    })),
    pins: m.pins.map(({ id, x, y, label, lx, ly, anchor, attach }) => ({ id, x, y, label, lx, ly, anchor, ...(attach ? { attach } : {}) })),
    gate: { x: m.gate.x, y: m.gate.y },
    walkways: (m.walkways ?? []).map(points),
    stairs: (m.stairs ?? []).map(points),
  };
  return `// İSTÜN Sütlüce Kampüsü temsili krokisi (ölçekli değildir). Yerleşim ekip tarafından
// tarif edildi: C sol üst, B sağ üst, Kafe B ile A arasında ince şerit, A sağ alt, Giriş alt orta.
// Yerelde http://localhost:5173/#/kroki adresindeki düzenleyiciyle sürüklenip
// "Kaydet" denince bu dosya otomatik olarak yeniden yazılır.
// "building": şekli üç boyutlu bina olarak çizer (height: cephe yüksekliği, floors: kat sayısı); "trees": ağaçlar.
// "walkways": yaya yolları, "stairs": merdiven kolları (girişten B ve C Blok'a yokuş yukarı çıkılır).
export default {
  "viewBox": ${JSON.stringify(clean.viewBox)},
  "shapes": [
${clean.shapes.map(line).join(',\n')}
  ],
  "pins": [
${clean.pins.map(line).join(',\n')}
  ],
  "gate": ${JSON.stringify(clean.gate).replace(/,"/g, ', "').replace(/":/g, '": ').replace(/^\{/, '{ ').replace(/\}$/, ' }')},
  "walkways": ${JSON.stringify(clean.walkways)},
  "stairs": ${JSON.stringify(clean.stairs)}
};
`;
}

/* ---------- /__dev uç noktaları ---------- */
async function handleDev(req, res, path) {
  if (req.method === 'POST' && !isLocalOrigin(req)) return sendJson(res, 403, { error: 'Yalnızca yerel düzenleyiciden kaydedilebilir.' });

  if (req.method === 'POST' && path === '/__dev/kroki') {
    const data = await readBody(req);
    const error = validateMap(data);
    if (error) return sendJson(res, 400, { error });
    await writeFile(mapFile, mapToModule(data), 'utf8');
    console.log('[kroki] campus-map.js güncellendi');
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { error: 'Bilinmeyen uç nokta.' });
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let path = decodeURIComponent(url.pathname);

  if (path.startsWith('/__dev/')) {
    try { await handleDev(req, res, path); } catch (err) { sendJson(res, 400, { error: err.message }); }
    return;
  }

  if (path.endsWith('/')) path += 'index.html';
  const file = normalize(join(root, path));
  if (!file.startsWith(root) || path.includes('_headers')) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    if (!(await stat(file)).isFile()) throw new Error('not a file');
    const body = await readFile(file);
    const headers = { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' };
    for (const rule of await loadHeaders()) if (matches(rule.pattern, url.pathname)) Object.assign(headers, rule.headers);
    headers['Cache-Control'] = 'no-store';
    res.writeHead(200, headers).end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bulunamadı');
  }
}).listen(port, '127.0.0.1', () => console.log(`Kampüs Pazarı: http://localhost:${port}  ·  kroki düzenleyici: http://localhost:${port}/#/kroki`));

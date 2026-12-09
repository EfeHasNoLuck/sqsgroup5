// Canlı duman testi (docs/test/deploy.md): demo oturumlarıyla gerçek API'yi uçtan uca dener.
// Kullanım: node scripts/smoke-live.mjs [https://sqsgroup5.pages.dev]
// DİKKAT: canlı veritabanına geçici '[TEST]' ilanları, teklif, rapor ve bildirim yazar; ilan silinir, geri kalanı db:seed ile temizlenir.
const BASE = process.argv[2] || 'https://sqsgroup5.pages.dev';
const JPG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
const res = [];
const rec = (id, ok, note) => { res.push({ id, ok, note }); console.log(`${ok ? 'GECTI' : 'KALDI'} ${id}  ${note ?? ''}`); };
const client = () => ({ cookie: '' });
async function call(c, area, action, body = {}) {
  const r = await fetch(`${BASE}/api/${area}`, { method: 'POST', headers: { 'content-type': 'application/json', cookie: c.cookie }, body: JSON.stringify({ action, ...body }) });
  const sc = r.headers.getSetCookie?.() ?? [];
  if (sc.length) c.cookie = sc.map((s) => s.split(';')[0]).join('; ');
  let j = {}; try { j = await r.json(); } catch {}
  return { status: r.status, ...j };
}
async function state(c) {
  const r = await fetch(`${BASE}/api/state`, { headers: { cookie: c.cookie } });
  return (await r.json()).state;
}
const A = client(), B = client(), M = client();
const stamp = Date.now().toString().slice(-6);
let L1, L2;
try {
  // D0
  const s0 = await state(A); rec('0.1', !!s0, `ilan sayisi ${s0?.listings.length}`);
  // D1
  const bad1 = await call(client(), 'auth', 'login', { email: 'yok.boyle@istun.edu.tr', password: 'yanlis123' });
  const bad2 = await call(client(), 'auth', 'login', { email: 'mert.koc@istun.edu.tr', password: 'yanlis123' });
  rec('D1a', (await call(B, 'auth', 'demo-login', { userId: 'u1' })).ok === true, 'Ayse demo girisi');
  rec('D1b', bad1.error === bad2.error && !!bad1.error, `kayitsiz: "${bad1.error}" / kayitli: "${bad2.error}"`);
  const lg = await call(client(), 'auth', 'logout'); rec('D1c', lg.status < 500, `cikis ${lg.status}`);
  await call(A, 'auth', 'demo-login', { userId: 'u2' }); await call(M, 'auth', 'demo-login', { userId: 'mod' });
  // D2
  const c1 = await call(A, 'listings', 'create', { title: `[TEST] Duman testi ${stamp}`, description: 'Canli duman testi icin gecici ilan, silinecek.', price: 100, category: 'diger', condition: 'iyi', photo: { type: 'image/jpeg', size: 700, dataUrl: JPG } });
  L1 = c1.listing?.id; rec('D2', c1.ok === true && !!L1, `ilan ${L1 ?? c1.error}`);
  // D3
  const sB = await state(B); rec('D3', !!sB.listings.find((l) => l.id === L1), 'Ayse (ayri oturum) Deniz\'in ilanini goruyor');
  // D4
  const sr = await (await fetch(`${BASE}/api/listings?q=canta`, { headers: { cookie: B.cookie } })).json();
  const arr = sr.results ?? sr.listings ?? [];
  rec('D4', sr.ok !== false && arr.some((l) => /çanta/i.test(l.title)), `canta aramasi ${arr.length} sonuc`);
  const pr = await (await fetch(`${BASE}/api/listings?min=1000&max=2000`, { headers: { cookie: B.cookie } })).json();
  const parr = pr.results ?? pr.listings ?? [];
  rec('D4b', parr.length > 0 && parr.every((l) => l.price >= 1000 && l.price <= 2000), `fiyat araligi ${parr.length} sonuc`);
  // D5
  const of = await call(B, 'offers', 'create', { listingId: L1, amount: 80 });
  const offerId = of.offer?.id; rec('D5a', of.ok === true && !!offerId, `teklif ${offerId ?? of.error}`);
  const sA = await state(A); rec('D5b', !!sA.offers.find((o) => o.id === offerId), 'satici teklifi goruyor');
  const ac = await call(A, 'offers', 'accept', { offerId }); rec('D5c', ac.ok === true, `kabul ${ac.error ?? ''}`);
  const self = await call(A, 'offers', 'create', { listingId: L1, amount: 90 }); rec('D5d', self.ok !== true, `kendi ilanina teklif reddi: ${self.error}`);
  // D6
  const rp = await call(B, 'reports', 'create', { target: { type: 'listing', id: L1 }, reason: 'spam', note: 'duman testi' });
  const repId = rp.report?.id; rec('D6', rp.ok === true && !!repId, `rapor ${repId ?? rp.error}`);
  const unauth = await call(B, 'moderation', 'decide', { reportId: repId, decision: 'dismiss' }); rec('D7a', unauth.status === 403, `moderator olmayan ${unauth.status}`);
  // D7
  const dc = await call(M, 'moderation', 'decide', { reportId: repId, decision: 'remove_listing' }); rec('D7b', dc.ok === true, `karar ${dc.error ?? ''}`);
  const sA2 = await state(A); const gone = sA2.listings.find((l) => l.id === L1);
  rec('D7c', !gone || gone.status !== 'active', 'ilan yayindan kalkti');
  rec('D7d', sA2.notifications.some((n) => /kald|moderasyon/i.test(n.text)), 'sahibine bildirim');
  // D8
  const c2 = await call(A, 'listings', 'create', { title: `[TEST] Favori ${stamp}`, description: 'Fiyat dusus bildirimi icin gecici ilan.', price: 200, category: 'diger', condition: 'iyi', photo: { type: 'image/jpeg', size: 700, dataUrl: JPG } });
  L2 = c2.listing?.id;
  const fv = await call(B, 'favorites', 'add', { listingId: L2 }); rec('D8a', fv.ok === true, `favori ${fv.error ?? ''}`);
  const up = await call(A, 'listings', 'update', { id: L2, title: `[TEST] Favori ${stamp}`, description: 'Fiyat dusus bildirimi icin gecici ilan.', price: 150, category: 'diger', condition: 'iyi' });
  rec('D8b', up.ok === true, `fiyat guncelleme ${up.error ?? ''}`);
  const sB2 = await state(B); rec('D8c', sB2.notifications.some((n) => /fiyat/i.test(n.text) && n.text.includes('[TEST]')), 'Ayse fiyat dusus bildirimi aldi');
} catch (e) { rec('HATA', false, String(e)); }
finally {
  for (const id of [L1, L2]) if (id) { const r = await call(A, 'listings', 'remove', { id }); console.log('temizlik', id, r.ok ? 'silindi' : (r.error ?? r.status)); }
  const n = await call(B, 'notifications', 'read'); const n2 = await call(A, 'notifications', 'read');
  console.log(`\nOZET: ${res.filter((r) => r.ok).length}/${res.length} gecti`);
}

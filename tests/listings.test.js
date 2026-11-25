// UC2 – İlan doğrulama ve yetki, UC3 – Arama ve filtreleme
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateListing, validatePhoto, canModifyListing, filterListings, fold } from '../public/src/domain/listings.js';

const photo = { type: 'image/jpeg', size: 200_000 };
const valid = { title: 'Hesap makinesi', description: 'Az kullanılmış, kutulu.', category: 'elektronik', condition: 'iyi', price: '450', photo };

test('geçerli ilan kabul edilir ve normalize edilir', () => {
  const r = validateListing({ ...valid, title: '  Hesap makinesi  ' });
  assert.equal(r.valid, true);
  assert.equal(r.value.title, 'Hesap makinesi');
  assert.equal(r.value.price, 450);
});

test('eksik alanlar ve geçersiz fiyat hata verir', () => {
  const r = validateListing({ title: 'a', description: '', category: 'yok', condition: '', price: '-5' });
  assert.equal(r.valid, false);
  assert.deepEqual(Object.keys(r.errors).sort(), ['category', 'condition', 'description', 'photo', 'price', 'title']);
  assert.ok(validateListing({ ...valid, price: '12.5' }).errors.price, 'kuruşlu fiyat reddedilir');
  assert.ok(validateListing({ ...valid, price: '100001' }).errors.price, 'üst sınır');
});

test('fotoğraf tipi ve boyutu kontrol edilir', () => {
  assert.equal(validatePhoto(photo), null);
  assert.ok(validatePhoto({ type: 'image/gif', size: 10 }));
  assert.ok(validatePhoto({ type: 'application/pdf', size: 10 }));
  assert.ok(validatePhoto({ type: 'image/png', size: 6 * 1024 * 1024 }));
  assert.equal(validateListing({ ...valid, photo: null }, { requirePhoto: false }).valid, true, 'düzenlemede fotoğraf isteğe bağlı');
});

test('yalnızca sahibi aktif ilanı düzenleyebilir', () => {
  const listing = { sellerId: 'u1', status: 'active' };
  assert.equal(canModifyListing(listing, { id: 'u1' }), true);
  assert.equal(canModifyListing(listing, { id: 'u2' }), false);
  assert.equal(canModifyListing(listing, null), false);
  assert.equal(canModifyListing({ ...listing, status: 'sold' }, { id: 'u1' }), false);
});

const listings = [
  { id: 'a', title: 'Sırt Çantası', description: 'laptop bölmeli', category: 'giyim', condition: 'iyi', price: 550, status: 'active', createdAt: 3 },
  { id: 'b', title: 'Steteskop', description: 'çift başlıklı', category: 'saglik', condition: 'iyi', price: 1200, status: 'active', createdAt: 2 },
  { id: 'c', title: 'Kitap', description: 'anatomi', category: 'kitap', condition: 'yeni-gibi', price: 650, status: 'sold', createdAt: 1 },
  { id: 'd', title: 'Lamba', description: 'yurt odası', category: 'yurt', condition: 'orta', price: 300, status: 'deleted', createdAt: 4 },
];
const ids = (r) => r.results.map((l) => l.id);

test('satılmış ve silinmiş ilanlar listelenmez', () => {
  assert.deepEqual(ids(filterListings(listings)), ['a', 'b']);
});

test('arama Türkçe karakterlere duyarsız', () => {
  assert.deepEqual(ids(filterListings(listings, { q: 'canta' })), ['a']);
  assert.deepEqual(ids(filterListings(listings, { q: 'SIRT' })), ['a']);
  assert.deepEqual(ids(filterListings(listings, { q: 'cift baslik' })), ['b']);
  assert.equal(fold('İĞÜŞÖÇı'), 'igusoci');
});

test('kategori, durum ve fiyat aralığı filtreleri', () => {
  assert.deepEqual(ids(filterListings(listings, { category: 'saglik' })), ['b']);
  assert.deepEqual(ids(filterListings(listings, { min: '600' })), ['b']);
  assert.deepEqual(ids(filterListings(listings, { max: '600' })), ['a']);
  assert.deepEqual(ids(filterListings(listings, { condition: 'orta' })), []);
});

test('min > max ve negatif fiyat uyarıyla reddedilir', () => {
  const r = filterListings(listings, { min: '1000', max: '500' });
  assert.deepEqual(r.results, []);
  assert.match(r.error, /Minimum/);
  assert.ok(filterListings(listings, { min: '-1' }).error);
});

test('sıralama', () => {
  assert.deepEqual(ids(filterListings(listings, { sort: 'fiyat-artan' })), ['a', 'b']);
  assert.deepEqual(ids(filterListings(listings, { sort: 'fiyat-azalan' })), ['b', 'a']);
  assert.deepEqual(ids(filterListings(listings, { sort: 'yeni' })), ['a', 'b']);
});

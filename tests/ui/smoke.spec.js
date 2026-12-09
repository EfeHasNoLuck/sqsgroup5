// Arayüz duman testleri (#14): giriş, arama, ilan detayı, favori ekleme, teklif verme.
// Yerel demo veriyle (localStorage) çalışır; her testten önce sıfırlanır, bağımsızdır.
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('giriş: tek tıkla demo hesabıyla giriş yapılır', async ({ page }) => {
  await page.goto('/#/giris');
  await page.click('button[data-demo="u1"]');
  await expect(page).toHaveURL(/#\/hesabim$/);
  await expect(page.getByRole('heading', { name: 'Ayşe Yılmaz' })).toBeVisible();
});

test('arama: "canta" araması Türkçe duyarsız şekilde "Sırt Çantası"nı bulur', async ({ page }) => {
  await page.goto('/#/kesfet');
  await page.getByPlaceholder('Kitap, kulaklık, steteskop…').fill('canta');
  await expect(page.getByText('Sırt Çantası')).toBeVisible();
});

test('ilan detayı: keşfet listesinden bir ilana tıklanınca detay sayfası açılır', async ({ page }) => {
  await page.goto('/#/kesfet');
  await page.getByRole('link', { name: 'Sırt Çantası' }).click();
  await expect(page.getByRole('heading', { name: 'Sırt Çantası' })).toBeVisible();
  await expect(page.getByText('₺550')).toBeVisible();
});

test('favori ekleme: giriş yapmış kullanıcı başkasının ilanını favoriler', async ({ page }) => {
  await page.goto('/#/giris');
  await page.click('button[data-demo="u1"]');
  await page.goto('/#/ilan/l1');
  const favBtn = page.locator('[data-fav="l1"]');
  await expect(favBtn).toHaveText(/Favorilere ekle/);
  await favBtn.click();
  await expect(favBtn).toHaveText(/Favorilerde/);
  await expect(favBtn).toHaveAttribute('aria-pressed', 'true');
});

test('teklif verme: giriş yapmış alıcı bir ilana teklif verir', async ({ page }) => {
  await page.goto('/#/giris');
  await page.click('button[data-demo="u1"]');
  await page.goto('/#/ilan/l3');
  await page.fill('#offer-amount', '1000');
  await page.getByRole('button', { name: 'Teklif ver' }).click();
  await expect(page.getByText('Teklifin: ₺1.000')).toBeVisible();
  await expect(page.getByText('Satıcıda')).toBeVisible();
});

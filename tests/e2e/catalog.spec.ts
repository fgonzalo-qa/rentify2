// tests/e2e/catalog.spec.ts
import { test, expect } from '@playwright/test';
import { goToApp } from '../helpers';

test.describe('Catálogo de productos', () => {

  test.beforeEach(async ({ page }) => {
    await goToApp(page);
    await expect(page.locator('[data-testid^="product-card-"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('muestra productos aprobados al cargar', async ({ page }) => {
    const cards = page.locator('[data-testid^="product-card-"]');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('muestra el contador de productos', async ({ page }) => {
    const text = await page.locator('[data-testid="products-count"]').textContent();
    expect(text).toMatch(/\d+ productos/);
  });

  test('filtra por categoría tech', async ({ page }) => {
    await page.click('[data-testid="cat-tech"]');
    await page.waitForTimeout(500);
    const count = parseInt((await page.locator('[data-testid="products-count"]').textContent())?.match(/\d+/)?.[0] || '0');
    expect(count).toBeGreaterThan(0);
  });

  test('filtra por categoría tools', async ({ page }) => {
    await page.click('[data-testid="cat-tools"]');
    await page.waitForTimeout(500);
    const count = parseInt((await page.locator('[data-testid="products-count"]').textContent())?.match(/\d+/)?.[0] || '0');
    expect(count).toBeGreaterThan(0);
  });

  test('vuelve a todo al hacer clic en "Todo"', async ({ page }) => {
    await page.click('[data-testid="cat-tech"]');
    await page.waitForTimeout(400);
    const filtered = await page.locator('[data-testid^="product-card-"]').count();
    await page.click('[data-testid="cat-all"]');
    await page.waitForTimeout(400);
    const total = await page.locator('[data-testid^="product-card-"]').count();
    expect(total).toBeGreaterThanOrEqual(filtered);
  });

  test('búsqueda por texto funciona', async ({ page }) => {
    await page.fill('[data-testid="hero-search-input"]', 'drone');
    await page.waitForTimeout(600);
    const count = await page.locator('[data-testid^="product-card-"]').count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('búsqueda sin resultados muestra 0', async ({ page }) => {
    await page.fill('[data-testid="hero-search-input"]', 'xyzproductoinexistente999');
    await page.waitForTimeout(600);
    const text = await page.locator('[data-testid="products-count"]').textContent();
    expect(text).toContain('0');
  });

  test('navega al detalle al hacer clic en producto', async ({ page }) => {
    await page.click('[data-testid^="product-card-"]');
    await expect(page.locator('[data-testid="product-name"]')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-testid="product-description"]')).toBeVisible();
    await expect(page.locator('[data-testid="product-price"]')).toBeVisible();
  });

  test('seleccionar duración actualiza el total', async ({ page }) => {
    await page.click('[data-testid="product-card-1"]');
    await expect(page.locator('[data-testid="product-total"]')).toBeVisible({ timeout: 8000 });
    const before = await page.locator('[data-testid="product-total"]').textContent();
    await page.click('[data-testid="duration-7"]');
    const after = await page.locator('[data-testid="product-total"]').textContent();
    expect(before).not.toBe(after);
  });

  test('botón volver regresa al catálogo', async ({ page }) => {
    await page.click('[data-testid^="product-card-"]');
    await page.click('[data-testid="back-to-catalog"]');
    await expect(page.locator('[data-testid="products-grid"]')).toBeVisible();
  });

  test('cada tarjeta muestra el propietario', async ({ page }) => {
    const firstCard = page.locator('[data-testid^="product-card-"]').first();
    const catText = await firstCard.locator('.product-cat').textContent();
    expect(catText).toContain('·');
  });
});

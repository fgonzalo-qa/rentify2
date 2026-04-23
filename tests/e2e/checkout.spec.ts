// tests/e2e/checkout.spec.ts
import { test, expect } from '@playwright/test';
import { goToApp, loginAs, addFirstProductToCart, fillCheckoutForm } from '../helpers';

test.describe('Carrito de compras', () => {

  test.beforeEach(async ({ page }) => {
    await goToApp(page);
    await expect(page.locator('[data-testid^="product-card-"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('el carrito empieza vacío', async ({ page }) => {
    await expect(page.locator('[data-testid="cart-badge"]')).not.toBeVisible();
  });

  test('agregar producto actualiza el badge', async ({ page }) => {
    await addFirstProductToCart(page);
    await expect(page.locator('[data-testid="cart-badge"]')).toHaveText('1');
  });

  test('agregar múltiples productos actualiza el badge', async ({ page }) => {
    const btns = page.locator('[data-testid^="quick-add-"]');
    await btns.nth(0).click();
    await page.waitForTimeout(300);
    await btns.nth(1).click();
    await page.waitForTimeout(300);
    await expect(page.locator('[data-testid="cart-badge"]')).toHaveText('2');
  });

  test('el mismo producto no se duplica', async ({ page }) => {
    await addFirstProductToCart(page);
    await addFirstProductToCart(page);
    await expect(page.locator('[data-testid="cart-badge"]')).toHaveText('1');
  });

  test('el carrito muestra items y totales', async ({ page }) => {
    await addFirstProductToCart(page);
    await page.click('[data-testid="cart-icon"]');
    await expect(page.locator('[data-testid="cart-items"]')).toBeVisible();
    await expect(page.locator('[data-testid="cart-subtotal"]')).toBeVisible();
    await expect(page.locator('[data-testid="cart-total"]')).toBeVisible();
  });

  test('el carrito muestra el propietario del producto', async ({ page }) => {
    await addFirstProductToCart(page);
    await page.click('[data-testid="cart-icon"]');
    const itemSub = await page.locator('[data-testid^="cart-item-"]').first().locator('[class*="cart-item-sub"]').textContent();
    expect(itemSub).toContain('Por:');
  });

  test('eliminar producto del carrito', async ({ page }) => {
    await addFirstProductToCart(page);
    await page.click('[data-testid="cart-icon"]');
    await page.locator('[data-testid^="remove-cart-item-"]').first().click();
    await expect(page.locator('[data-testid="cart-empty"]')).toBeVisible({ timeout: 5000 });
  });

  test('carrito vacío muestra mensaje y botón', async ({ page }) => {
    await page.click('[data-testid="cart-icon"]');
    await expect(page.locator('[data-testid="cart-empty"]')).toBeVisible();
    await expect(page.locator('[data-testid="empty-cart-browse"]')).toBeVisible();
  });
});

test.describe('Checkout y pago', () => {

  test('sin login, redirige al login al intentar pagar', async ({ page }) => {
    await goToApp(page);
    await expect(page.locator('[data-testid^="product-card-"]').first()).toBeVisible({ timeout: 10000 });
    await addFirstProductToCart(page);
    await page.click('[data-testid="cart-icon"]');
    await page.click('[data-testid="proceed-checkout"]');
    await expect(page.locator('[data-testid="login-form"]')).toBeVisible({ timeout: 6000 });
  });

  test('con login, accede al checkout', async ({ page }) => {
    await loginAs(page, 'renter');
    await addFirstProductToCart(page);
    await page.click('[data-testid="cart-icon"]');
    await page.click('[data-testid="proceed-checkout"]');
    await expect(page.locator('[data-testid="checkout-title"]')).toBeVisible({ timeout: 6000 });
  });

  test('checkout muestra el resumen del pedido', async ({ page }) => {
    await loginAs(page, 'renter');
    await addFirstProductToCart(page);
    await page.click('[data-testid="cart-icon"]');
    await page.click('[data-testid="proceed-checkout"]');
    await expect(page.locator('[data-testid="order-summary"]')).toBeVisible({ timeout: 6000 });
    await expect(page.locator('[data-testid="order-subtotal"]')).toBeVisible();
    await expect(page.locator('[data-testid="order-deposit"]')).toBeVisible();
    await expect(page.locator('[data-testid="order-total"]')).toBeVisible();
  });

  test('flujo completo: login → producto → carrito → checkout → confirmación', async ({ page }) => {
    await loginAs(page, 'renter');
    await expect(page.locator('[data-testid^="product-card-"]').first()).toBeVisible({ timeout: 10000 });

    await page.click('[data-testid="product-card-1"]');
    await expect(page.locator('[data-testid="product-name"]')).toBeVisible({ timeout: 8000 });
    await page.click('[data-testid="duration-3"]');
    await page.click('[data-testid="add-to-cart-detail"]');
    await expect(page.locator('[data-testid="cart-badge"]')).toBeVisible({ timeout: 5000 });

    await page.click('[data-testid="cart-icon"]');
    await expect(page.locator('[data-testid="cart-items"]')).toBeVisible();
    await page.click('[data-testid="proceed-checkout"]');
    await expect(page.locator('[data-testid="checkout-title"]')).toBeVisible({ timeout: 6000 });

    await fillCheckoutForm(page);
    await page.click('[data-testid="pay-button"]');

    await expect(page.locator('[data-testid="success-page"]')).toBeVisible({ timeout: 15000 });
    const orderId = await page.locator('[data-testid="order-id"]').textContent();
    expect(orderId).toMatch(/^ORD-/);
  });

  test('después del pago el carrito queda vacío', async ({ page }) => {
    await loginAs(page, 'renter');
    await addFirstProductToCart(page);
    await page.click('[data-testid="cart-icon"]');
    await page.click('[data-testid="proceed-checkout"]');
    await fillCheckoutForm(page);
    await page.click('[data-testid="pay-button"]');
    await expect(page.locator('[data-testid="success-page"]')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('[data-testid="cart-badge"]')).not.toBeVisible();
  });
});

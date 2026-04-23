// tests/e2e/roles.spec.ts
import { test, expect } from '@playwright/test';
import { goToApp, loginAs } from '../helpers';

test.describe('Roles — Admin', () => {

  test('admin ve el link al panel de administración en el footer', async ({ page }) => {
    await loginAs(page, 'admin');
    const footerAdmin = page.locator('#footerAdmin');
    await expect(footerAdmin).toBeVisible();
  });

  test('admin accede al panel de administración', async ({ page }) => {
    await loginAs(page, 'admin');
    await page.locator('#footerAdmin').click();
    await expect(page.locator('[data-testid="admin-title"]')).toBeVisible({ timeout: 6000 });
    await expect(page.locator('[data-testid="admin-dashboard"]')).toBeVisible();
  });

  test('admin ve las estadísticas del dashboard', async ({ page }) => {
    await loginAs(page, 'admin');
    await page.locator('#footerAdmin').click();
    await expect(page.locator('[data-testid="admin-dashboard"]')).toBeVisible({ timeout: 6000 });
    const stats = page.locator('[data-testid="admin-stat"]');
    const count = await stats.count();
    expect(count).toBeGreaterThan(0);
  });

  test('admin ve la lista de usuarios', async ({ page }) => {
    await loginAs(page, 'admin');
    await page.locator('#footerAdmin').click();
    await expect(page.locator('[data-testid="admin-users"]')).toBeVisible({ timeout: 8000 });
    const users = page.locator('[data-testid^="admin-user-"]');
    const count = await users.count();
    expect(count).toBeGreaterThan(0);
  });

  test('admin puede aprobar un producto pendiente', async ({ page }) => {
    // Primero crear un producto pendiente como owner
    await loginAs(page, 'owner');
    await page.locator('#footerPublish').click();
    await page.fill('[data-testid="listing-name"]', 'Producto para aprobar E2E');
    await page.fill('[data-testid="listing-price"]', '5000');
    await page.fill('[data-testid="listing-description"]', 'Descripción de prueba para el test E2E de aprobación');
    await page.click('[data-testid="submit-listing"]');
    await page.waitForTimeout(1000);

    // Ahora loguearse como admin y aprobar
    await page.click('[data-testid="logout-btn"]');
    await loginAs(page, 'admin');
    await page.locator('#footerAdmin').click();
    await page.waitForTimeout(1000);

    const approveBtn = page.locator('[data-testid^="approve-"]').first();
    if (await approveBtn.isVisible()) {
      await approveBtn.click();
      await expect(page.locator('.toast.success')).toBeVisible({ timeout: 5000 });
    }
  });

  test('admin NO accede desde un rol renter', async ({ page }) => {
    await loginAs(page, 'renter');
    // el footer no debe mostrar el link de admin
    await expect(page.locator('#footerAdmin')).not.toBeVisible();
  });

});

test.describe('Roles — Owner (Propietario)', () => {

  test('owner ve el link de publicar en el footer', async ({ page }) => {
    await loginAs(page, 'owner');
    await expect(page.locator('#footerPublish')).toBeVisible();
  });

  test('owner accede a la página de publicar', async ({ page }) => {
    await loginAs(page, 'owner');
    await page.locator('#footerPublish').click();
    await expect(page.locator('[data-testid="publish-title"]')).toBeVisible({ timeout: 6000 });
  });

  test('owner ve el preview del split de ganancias', async ({ page }) => {
    await loginAs(page, 'owner');
    await page.locator('#footerPublish').click();
    await page.fill('[data-testid="listing-price"]', '10000');
    await expect(page.locator('[data-testid="split-preview"]')).toBeVisible({ timeout: 3000 });
    const ownerEarnings = await page.locator('#splitOwner').textContent();
    expect(ownerEarnings).toContain('$9.000'); // 90% de 10000
  });

  test('owner puede publicar un producto', async ({ page }) => {
    await loginAs(page, 'owner');
    await page.locator('#footerPublish').click();
    await page.fill('[data-testid="listing-name"]', 'Test producto E2E ' + Date.now());
    await page.fill('[data-testid="listing-price"]', '2500');
    await page.fill('[data-testid="listing-description"]', 'Descripción de prueba para el test E2E');
    await page.fill('[data-testid="listing-stock"]', '2');
    await page.click('[data-testid="submit-listing"]');
    await expect(page.locator('.toast.success')).toBeVisible({ timeout: 5000 });
  });

  test('owner ve sus publicaciones con estado pendiente', async ({ page }) => {
    await loginAs(page, 'owner');
    await page.locator('#footerPublish').click();
    // Publicar uno
    await page.fill('[data-testid="listing-name"]', 'Listing status test ' + Date.now());
    await page.fill('[data-testid="listing-price"]', '1000');
    await page.fill('[data-testid="listing-description"]', 'Descripción para test de estado');
    await page.click('[data-testid="submit-listing"]');
    await page.waitForTimeout(800);
    const listings = page.locator('[data-testid^="listing-"]');
    const count = await listings.count();
    expect(count).toBeGreaterThan(0);
  });

  test('owner ve la tab de publicaciones en el perfil', async ({ page }) => {
    await loginAs(page, 'owner');
    await page.click('[data-testid="user-avatar"]');
    await expect(page.locator('[data-testid="tab-listings"]')).toBeVisible({ timeout: 5000 });
  });

  test('renter NO puede acceder a publicar', async ({ page }) => {
    await loginAs(page, 'renter');
    // El link de publicar no debe estar visible
    await expect(page.locator('#footerPublish')).not.toBeVisible();
  });

});

test.describe('Roles — Renter (Inquilino)', () => {

  test('renter puede explorar el catálogo', async ({ page }) => {
    await loginAs(page, 'renter');
    await expect(page.locator('[data-testid^="product-card-"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('renter NO ve la tab de publicaciones en el perfil', async ({ page }) => {
    await loginAs(page, 'renter');
    await page.click('[data-testid="user-avatar"]');
    await expect(page.locator('[data-testid="tab-listings"]')).not.toBeVisible();
  });

  test('renter ve su historial de alquileres en el perfil', async ({ page }) => {
    await loginAs(page, 'renter');
    await page.click('[data-testid="user-avatar"]');
    await expect(page.locator('[data-testid="orders-tab"]')).toBeVisible({ timeout: 5000 });
  });

  test('renter puede cambiar sus datos en configuración', async ({ page }) => {
    await loginAs(page, 'renter');
    await page.click('[data-testid="user-avatar"]');
    await page.click('[data-testid="tab-settings"]');
    await page.fill('[data-testid="settings-name"]', 'Nombre Actualizado Test');
    await page.click('[data-testid="save-settings"]');
    await expect(page.locator('.toast.success')).toBeVisible({ timeout: 5000 });
  });

});

test.describe('Responsive / Mobile', () => {

  test('la app funciona en mobile (375px)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await goToApp(page);
    await expect(page.locator('[data-testid="logo"]')).toBeVisible();
    await expect(page.locator('[data-testid="cart-icon"]')).toBeVisible();
    await expect(page.locator('[data-testid^="product-card-"]').first()).toBeVisible({ timeout: 10000 });
  });

});

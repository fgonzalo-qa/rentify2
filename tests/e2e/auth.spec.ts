// tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';
import { goToApp, loginAs, USERS } from '../helpers';

test.describe('Autenticación', () => {

  test('login exitoso como renter', async ({ page }) => {
    await loginAs(page, 'renter');
    const badge = page.locator('[data-testid="user-role-badge"]');
    await expect(badge).toHaveText('renter');
  });

  test('login exitoso como owner', async ({ page }) => {
    await loginAs(page, 'owner');
    await expect(page.locator('[data-testid="user-role-badge"]')).toHaveText('owner');
  });

  test('login exitoso como admin', async ({ page }) => {
    await loginAs(page, 'admin');
    await expect(page.locator('[data-testid="user-role-badge"]')).toHaveText('admin');
  });

  test('falla con credenciales incorrectas', async ({ page }) => {
    await goToApp(page);
    await page.click('[data-testid="login-btn"]');
    await page.fill('[data-testid="login-email"]', 'mal@email.com');
    await page.fill('[data-testid="login-password"]', 'clavemal');
    await page.click('[data-testid="login-submit"]');
    await expect(page.locator('[data-testid="login-error"]')).toBeVisible({ timeout: 5000 });
  });

  test('registro como renter', async ({ page }) => {
    await goToApp(page);
    await page.click('[data-testid="register-btn"]');
    await page.click('[data-testid="role-renter-option"]');
    await page.fill('[data-testid="register-name"]', 'Nuevo Renter');
    await page.fill('[data-testid="register-email"]', `renter.${Date.now()}@test.com`);
    await page.fill('[data-testid="register-password"]', 'pass123');
    await page.fill('[data-testid="register-password-confirm"]', 'pass123');
    await page.click('[data-testid="register-submit"]');
    await expect(page.locator('[data-testid="user-avatar"]')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-testid="user-role-badge"]')).toHaveText('renter');
  });

  test('registro como owner', async ({ page }) => {
    await goToApp(page);
    await page.click('[data-testid="register-btn"]');
    await page.click('[data-testid="role-owner-option"]');
    await page.fill('[data-testid="register-name"]', 'Nuevo Owner');
    await page.fill('[data-testid="register-email"]', `owner.${Date.now()}@test.com`);
    await page.fill('[data-testid="register-password"]', 'pass123');
    await page.fill('[data-testid="register-password-confirm"]', 'pass123');
    await page.click('[data-testid="register-submit"]');
    await expect(page.locator('[data-testid="user-role-badge"]')).toHaveText('owner');
  });

  test('logout limpia la sesión', async ({ page }) => {
    await loginAs(page, 'renter');
    await page.click('[data-testid="logout-btn"]');
    await expect(page.locator('[data-testid="login-btn"]')).toBeVisible();
  });
});

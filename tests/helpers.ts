// tests/helpers.ts
import { Page, expect } from '@playwright/test';

export const API_BASE = process.env.API_BASE || 'http://localhost:3001/api';
export const APP_URL  = process.env.APP_URL  || 'http://localhost:3001';

export const USERS = {
  admin:  { email: 'admin@rentify.com',  password: '123456', role: 'admin'  },
  owner:  { email: 'owner@rentify.com',  password: '123456', role: 'owner'  },
  renter: { email: 'test@test.com',      password: '123456', role: 'renter' },
};

export const TEST_CARD = { number: '4242 4242 4242 4242', expiry: '12/27', cvc: '123' };

export const SHIPPING = {
  name: 'Ana', surname: 'García', email: 'ana@test.com',
  phone: '+54 11 1234-5678', street: 'Av. Corrientes 1234',
  city: 'Buenos Aires', zip: 'C1043',
};

export async function goToApp(page: Page) {
  await page.goto(APP_URL);
  await expect(page.locator('[data-testid="navbar"]')).toBeVisible();
}

export async function loginAs(page: Page, role: 'admin' | 'owner' | 'renter') {
  await goToApp(page);
  await page.click('[data-testid="login-btn"]');
  await page.fill('[data-testid="login-email"]',    USERS[role].email);
  await page.fill('[data-testid="login-password"]', USERS[role].password);
  await page.click('[data-testid="login-submit"]');
  await expect(page.locator('[data-testid="user-avatar"]')).toBeVisible({ timeout: 8000 });
}

export async function getAuthToken(role: 'admin' | 'owner' | 'renter' = 'renter'): Promise<string> {
  const u = USERS[role];
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: u.email, password: u.password }),
  });
  const data = await res.json();
  if (!data.success) throw new Error('Login fallido: ' + data.error);
  return data.data.token;
}

export async function apiCall(path: string, opts: RequestInit = {}, token?: string) {
  const headers: Record<string,string> = { 'Content-Type': 'application/json', ...(opts.headers as Record<string,string>||{}) };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
  const body = await res.json();
  return { status: res.status, body };
}

export async function addFirstProductToCart(page: Page) {
  await page.waitForSelector('[data-testid^="quick-add-"]');
  await page.locator('[data-testid^="quick-add-"]').first().click();
  await expect(page.locator('[data-testid="cart-badge"]')).toBeVisible({ timeout: 5000 });
}

export async function fillCheckoutForm(page: Page) {
  await page.fill('[data-testid="checkout-name"]',    SHIPPING.name);
  await page.fill('[data-testid="checkout-surname"]', SHIPPING.surname);
  await page.fill('[data-testid="checkout-email"]',   SHIPPING.email);
  await page.fill('[data-testid="checkout-phone"]',   SHIPPING.phone);
  await page.fill('[data-testid="checkout-address"]', SHIPPING.street);
  await page.fill('[data-testid="checkout-city"]',    SHIPPING.city);
  await page.fill('[data-testid="checkout-zip"]',     SHIPPING.zip);
  await page.fill('[data-testid="card-number"]',      TEST_CARD.number);
  await page.fill('[data-testid="card-expiry"]',      TEST_CARD.expiry);
  await page.fill('[data-testid="card-cvc"]',         TEST_CARD.cvc);
}

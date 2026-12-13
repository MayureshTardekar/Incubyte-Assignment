import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

const output = 'docs/screenshots';
mkdirSync(output, { recursive: true });

async function loginAsDemo(page: Page, role: 'admin' | 'member') {
  await page.goto('/login');
  await page.getByRole('button', { name: role === 'admin' ? /admin demo/i : /member demo/i }).click();
  await page.getByRole('button', { name: /^sign in$/i }).click();
  await expect(page.getByRole('heading', { name: /find your next/i })).toBeVisible();
  // Let the welcome toast clear so screenshots show the interface, not the toast.
  await page.waitForTimeout(4500);
}

test('capture the login screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: /the box office is open/i })).toBeVisible();
  await page.screenshot({ path: `${output}/01-login.png`, animations: 'disabled' });
});

test('capture the member dashboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await loginAsDemo(page, 'member');
  await expect(page.getByRole('heading', { name: /sunset rooftop sessions/i })).toBeVisible();
  await page.screenshot({ path: `${output}/02-dashboard.png`, fullPage: true, animations: 'disabled' });

  await page.getByRole('button', { name: 'Book tickets' }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.screenshot({ path: `${output}/03-booking-dialog.png`, animations: 'disabled' });
});

test('capture my bookings', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await loginAsDemo(page, 'member');
  await page.getByRole('link', { name: /my bookings/i }).click();
  await expect(page.getByRole('heading', { name: /my bookings/i })).toBeVisible();
  await page.screenshot({ path: `${output}/04-my-bookings.png`, fullPage: true, animations: 'disabled' });
});

test('capture the admin control room', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await loginAsDemo(page, 'admin');
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: /manage events/i }).click();
  await expect(page.getByRole('heading', { name: /event control room/i })).toBeVisible();
  await page.screenshot({ path: `${output}/05-admin-events.png`, fullPage: true, animations: 'disabled' });

  await page.getByRole('button', { name: /new event/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.screenshot({ path: `${output}/06-admin-event-form.png`, animations: 'disabled' });
});

test('capture the mobile dashboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginAsDemo(page, 'member');
  await page.screenshot({ path: `${output}/07-mobile-dashboard.png`, fullPage: true, animations: 'disabled' });
});

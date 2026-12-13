import { expect, test } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

const unique = Date.now().toString().slice(-7);

test('a member can register from the landing flow, book seats, and cancel', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /your seat at the best nights in town/i })).toBeVisible();
  await page.getByRole('link', { name: /find your next night out/i }).click();
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole('heading', { name: /the box office is open/i })).toBeVisible();

  await page.getByRole('link', { name: /create an account/i }).click();
  await expect(page.getByRole('heading', { name: /claim your box office pass/i })).toBeVisible();

  await page.getByLabel('Full name').fill('E2E Member');
  await page.getByLabel('Email').fill(`e2e-${unique}@encore.dev`);
  await page.getByLabel('Password', { exact: true }).fill('Passw0rd!');
  await page.getByLabel('Confirm password').fill('Passw0rd!');
  await page.getByRole('button', { name: /create account/i }).click();

  await expect(page).toHaveURL(/\/events/);
  await expect(page.getByRole('heading', { name: /find your next/i })).toBeVisible();

  await page.getByLabel('Search events').fill('Jazz');
  const jazzCard = page.locator('article', { hasText: 'The Midnight Jazz Quartet' });
  await expect(jazzCard).toBeVisible();
  await expect(page.locator('article')).toHaveCount(1);

  await jazzCard.getByRole('button', { name: 'Book tickets' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();

  await page.getByRole('button', { name: /add one ticket/i }).click();
  await expect(page.getByLabel('Tickets')).toHaveValue('2');
  await page.getByRole('button', { name: /confirm booking/i }).click();

  await expect(page.getByText(/2 tickets booked/i)).toBeVisible();

  await page.getByRole('link', { name: /my bookings/i }).click();
  await expect(page.getByRole('heading', { name: /my bookings/i })).toBeVisible();
  const bookingCard = page.locator('article', { hasText: 'The Midnight Jazz Quartet' }).first();
  await expect(bookingCard).toBeVisible();
  await expect(bookingCard.getByText('Confirmed')).toBeVisible();
  await expect(bookingCard.getByText('2 tickets')).toBeVisible();

  await bookingCard.getByRole('button', { name: /cancel booking/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel booking' }).click();

  await expect(page.getByText(/booking cancelled/i)).toBeVisible();
  await expect(bookingCard.getByText('Cancelled', { exact: true })).toBeVisible();
});

test('an admin can create, restock, and delete an event', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: /admin demo/i }).click();
  await page.getByRole('button', { name: /^sign in$/i }).click();

  await expect(page.getByRole('heading', { name: /find your next/i })).toBeVisible();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: /manage events/i }).click();
  await expect(page.getByRole('heading', { name: /event control room/i })).toBeVisible();

  const code = `E2E-${unique}`;
  await page.getByRole('button', { name: /new event/i }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  await dialog.getByLabel('Event code').fill(code);
  await dialog.getByLabel('Event name').fill('E2E Rooftop Sessions');
  await dialog.getByLabel('Venue').fill('E2E Terrace, Mumbai');
  await dialog.getByLabel('Category').fill('music');
  await dialog.getByLabel('Starts at').fill('2027-04-20T19:30');
  await dialog.getByLabel('Ticket price (₹)').fill('750');
  await dialog.getByLabel('Seats available').fill('25');
  await dialog.getByRole('button', { name: /publish event/i }).click();

  await expect(page.getByText(/rooftop sessions is live/i)).toBeVisible();
  const row = page.locator('article', { hasText: code });
  await expect(row).toBeVisible();
  await expect(row.getByText(/25 seats left/)).toBeVisible();

  await row.getByRole('button', { name: /seats/i }).click();
  await page.getByLabel(/how many seats/i).fill('5');
  await page.getByRole('button', { name: /add 5 seats/i }).click();
  await expect(page.getByText(/now has 30 seats available/i)).toBeVisible();
  await expect(row.getByText(/30 seats left/)).toBeVisible();

  await row.getByRole('button', { name: /delete/i }).click();
  await page.getByRole('dialog').getByRole('button', { name: /delete event/i }).click();
  await expect(page.getByText(/event deleted/i)).toBeVisible();
  await expect(page.locator('article', { hasText: code })).toHaveCount(0);
});

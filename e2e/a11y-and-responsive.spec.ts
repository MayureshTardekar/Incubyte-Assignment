import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function signInAs(page: Page, role: 'member' | 'admin') {
  await page.goto('/login');
  await page
    .getByRole('button', { name: role === 'admin' ? /admin demo/i : /member demo/i })
    .click();
  await page.getByRole('button', { name: /^sign in$/i }).click();
  await expect(page.getByRole('heading', { name: /find your next/i })).toBeVisible();
}

async function assertNoSeriousA11yIssues(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();

  const seriousOrCritical = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(
    seriousOrCritical,
    `Axe serious/critical issues on ${contextLabel}: ${JSON.stringify(seriousOrCritical, null, 2)}`,
  ).toEqual([]);
}

async function assertNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    overflow.scrollWidth,
    `Horizontal overflow on ${label}: ${overflow.scrollWidth} > ${overflow.innerWidth}`,
  ).toBeLessThanOrEqual(overflow.innerWidth);
}

test('passes WCAG AA axe checks, warm paper colors, and reduced-motion rules across all routes', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  // 1. Public Landing
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: /your seat at the best nights/i }),
  ).toBeVisible();

  const theme = await page.evaluate(() => ({
    bg: getComputedStyle(document.body).backgroundColor,
    color: getComputedStyle(document.body).color,
  }));
  expect(theme.bg).toBe('rgb(246, 240, 228)');
  expect(theme.color).toBe('rgb(23, 19, 14)');
  await assertNoSeriousA11yIssues(page, 'Landing /');

  // Verify prefers-reduced-motion disables marquee scroll animation
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const marqueeAnimation = await page.evaluate(() => {
    const el = document.querySelector('.animate-marquee');
    return el ? getComputedStyle(el).animationName : null;
  });
  expect(marqueeAnimation).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // 2. Login
  await page.goto('/login');
  await assertNoSeriousA11yIssues(page, '/login');

  // 3. Authenticated Member Dashboard + BookingDialog sheet
  await signInAs(page, 'member');
  await assertNoSeriousA11yIssues(page, '/events');

  await page.getByRole('button', { name: /book tickets/i }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await assertNoSeriousA11yIssues(page, '/events (BookingDialog)');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();

  // 4. My Bookings
  await page.getByRole('link', { name: /my bookings/i }).click();
  await expect(page.getByRole('heading', { level: 1, name: /my bookings/i })).toBeVisible();
  await assertNoSeriousA11yIssues(page, '/bookings');

  // 5. 404 NotFound
  await page.goto('/does-not-exist-404');
  await expect(page.getByRole('heading', { level: 1, name: /this curtain is drawn/i })).toBeVisible();
  await assertNoSeriousA11yIssues(page, '/404');

  // 6. Admin Control Room + Drawer
  await page.goto('/events');
  await page.getByRole('button', { name: /sign out/i }).click();
  await signInAs(page, 'admin');
  await page.getByRole('link', { name: /manage events/i }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: /event control room/i }),
  ).toBeVisible();
  await assertNoSeriousA11yIssues(page, '/admin/events');

  await page.getByRole('button', { name: /new event/i }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await assertNoSeriousA11yIssues(page, '/admin/events (EventFormDialog)');

  expect(consoleErrors, `Console errors observed: ${consoleErrors.join('; ')}`).toEqual([]);
  expect(pageErrors, `Uncaught page errors observed: ${pageErrors.join('; ')}`).toEqual([]);
});

test('has zero horizontal overflow across 320/360/390/768/1024/1440px viewports', async ({
  page,
}) => {
  const widths = [320, 360, 390, 768, 1024, 1440];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 820 });
    await page.goto('/');
    await assertNoHorizontalOverflow(page, `/ @ ${width}px`);

    await page.goto('/login');
    await assertNoHorizontalOverflow(page, `/login @ ${width}px`);
  }

  await page.setViewportSize({ width: 320, height: 640 });
  await signInAs(page, 'admin');
  await assertNoHorizontalOverflow(page, '/events @ 320px');

  await page.getByRole('button', { name: /book tickets/i }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await assertNoHorizontalOverflow(page, 'BookingDialog @ 320px');
  await page.keyboard.press('Escape');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/bookings');
  await assertNoHorizontalOverflow(page, '/bookings @ 390px');

  await page.goto('/admin/events');
  await assertNoHorizontalOverflow(page, '/admin/events @ 390px');
});

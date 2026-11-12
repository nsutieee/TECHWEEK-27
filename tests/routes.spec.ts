import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const dayRoutes = [
  ['/days/origin', 'Origin'],
  ['/days/nexus', 'Nexus'],
  ['/days/forge', 'Forge'],
  ['/days/aurora', 'Aurora'],
  ['/days/zenith', 'Zenith'],
] as const;

const skeletonRoutes = ['/schedule', '/hacknsut', ...dayRoutes.map(([path]) => path)];

test('each day has its own page with one heading, a pending date and links to the other days', async ({ page }) => {
  for (const [path, name] of dayRoutes) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page.locator('.fact-list')).toContainText('To be announced');
    await expect(page.getByRole('navigation', { name: 'Days', exact: true }).getByRole('link')).toHaveCount(5);
  }
});

test('the schedule reaches all five days without WebGL or JavaScript-only navigation', async ({ page }) => {
  await page.goto('/schedule');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Schedule');
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(5);
  await page.getByRole('link', { name: /Day 3\s+Forge/ }).first().click();
  await expect(page).toHaveURL(/\/days\/forge$/);
});

test('HackNSUT is informational with a non-clickable pending registration link (D1)', async ({ page }) => {
  await page.goto('/hacknsut');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('HackNSUT');
  await expect(page.getByText('A 24-hour hackathon, part of TechWeek ’27.')).toBeVisible();
  const pending = page.getByTestId('hacknsut-registration-pending');
  await expect(pending).toBeVisible();
  await expect(pending.locator('a')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /HackNSUT website/ })).toHaveCount(0);
  await expect(page.getByRole('textbox')).toHaveCount(0);
});

test('HackNSUT never enters the internal registration form', async ({ page }) => {
  await page.goto('/register/hacknsut');
  await expect(page).toHaveURL(/\/hacknsut$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('HackNSUT');
});

test('unknown days, events and registration slugs return 404', async ({ page }) => {
  for (const path of ['/days/sixth-day', '/events/not-a-real-event', '/register/not-a-real-event']) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
});

test('sitemap lists every day and robots keeps API and dev routes out of indexes', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const [path] of dayRoutes) expect(sitemap).toContain(path);
  expect(sitemap).toContain('/hacknsut');
  expect(sitemap).not.toContain('/register/');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /api/');
  expect(robots).toContain('Disallow: /dev/');
});

test('pages send the hardened security headers', async ({ request }) => {
  const response = await request.get('/schedule');
  expect(response.headers()['x-frame-options']).toBe('DENY');
  expect(response.headers()['cross-origin-opener-policy']).toBe('same-origin');
  expect(response.headers()['permissions-policy']).toContain('camera=()');
});

test('new routes have no automated WCAG AA violations', async ({ page }) => {
  for (const path of skeletonRoutes) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations, path).toEqual([]);
  }
});

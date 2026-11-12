import { expect, test } from '@playwright/test';

test('unknown routes show the original brand and a usable way home', async ({ page }) => {
  const response = await page.goto('/this-mission-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'A little off course.' })).toBeVisible();
  expect(await page.locator('.brand-mark').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await page.getByRole('link', { name: 'Return to TechWeek' }).click();
  await expect(page.locator('#hero-title')).toContainText('TechWeek');
});

test('social sharing metadata points to a real branded PNG', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /TechWeek/);
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toBeTruthy();
  const response = await request.get(image!);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/png');
  const body = await response.body();
  expect([...body.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  expect(body.readUInt32BE(16)).toBe(1200);
  expect(body.readUInt32BE(20)).toBe(630);
});

test('page responses disable MIME sniffing and limit cross-site referrers', async ({ request }) => {
  const response = await request.get('/');
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
  expect(response.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
});

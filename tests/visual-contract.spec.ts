import { expect, test } from '@playwright/test';

test('the first screen identifies TechWeek and keeps its primary action visible', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('#hero-title')).toContainText('TechWeek');
  for (const selector of ['#hero-title', '.hero-description', '.hero-actions .button']) {
    await expect(page.locator(selector)).toBeInViewport({ ratio: 1 });
  }
  expect(await page.locator('header .brand-mark').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
});

test('original event photography is accessible and can be viewed and closed', async ({ page }) => {
  await page.goto('/');
  await page.locator('#gallery').scrollIntoViewIfNeeded();
  await expect(page.locator('#gallery img')).toHaveCount(3);
  const opener = page.locator('#gallery .gallery-photo').first();
  await opener.click();
  await expect(page.getByRole('dialog', { name: 'Event photograph' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('the event identity and photographs remain available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#hero-title')).toContainText('TechWeek');
  await expect(page.getByRole('link', { name: /Explore the expedition/ })).toBeVisible();
  await expect(page.locator('#gallery')).toContainText('TechWeek');
  await context.close();
});

test('HackNSUT stays on one line on narrow screens', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const lineCount = await page.locator('#hack-heading').evaluate(heading => {
      const range = document.createRange();
      range.selectNodeContents(heading.firstChild!);
      return range.getClientRects().length;
    });
    expect(lineCount).toBe(1);
  }
});

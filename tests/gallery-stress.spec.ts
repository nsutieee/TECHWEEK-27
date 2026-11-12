import { expect, test } from '@playwright/test';

test('gallery fixture reserves image space and keeps long captions readable at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.route('**/_next/image?*', route => route.abort());
  await page.goto('/dev/ui-lab?surface=gallery&data=worst');
  await expect(page.getByRole('button', { name: 'Archive gallery', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const images = page.locator('#gallery img');
  await expect(images).toHaveCount(3);
  for (const image of await images.all()) {
    const box = await image.boundingBox();
    if (!box) throw new Error('Image space must be reserved even when loading fails.');
    expect(box.width).toBeGreaterThan(100);
    expect(box.height).toBeGreaterThan(100);
    expect(await image.getAttribute('alt')).toBeTruthy();
  }
  for (const caption of await page.locator('#gallery figcaption').all()) {
    expect(await caption.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Demo data', exact: true }).click();
  await expect(page).toHaveURL(/surface=gallery.*data=demo/);
  await page.getByRole('button', { name: 'Empty', exact: true }).click();
  await expect(page.locator('#gallery')).toContainText('Archive photographs will appear here when available.');
  await page.getByRole('button', { name: 'One', exact: true }).click();
  await expect(page.locator('#gallery figure')).toHaveCount(1);
});

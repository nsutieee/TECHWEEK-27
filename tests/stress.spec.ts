import { expect, test } from '@playwright/test';

test('worst-case flight plan wraps at 320px and supports large text, RTL, and all data states', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto('/dev/ui-lab?data=worst');
  await expect(page.getByRole('button', { name: 'Worst case', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.saved-list li')).toHaveCount(6);
  for (const scale of [1, 2]) {
    await page.addStyleTag({ content: `.saved-list li {font-size:${16 * scale}px} .saved-list button {font-size:${12 * scale}px}` });
    await page.locator('.lab-surface').evaluate(el => { el.setAttribute('dir', 'rtl'); });
    const bounds = await page.locator('.lab-surface').boundingBox();
    if (!bounds) throw new Error('Fixture must be visible');
    for (const control of await page.locator('.saved-list button').all()) {
      const box = await control.boundingBox();
      if (!box) throw new Error('Remove control must be visible');
      expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width);
      expect(box.x).toBeGreaterThanOrEqual(bounds.x);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.getByRole('button', { name: 'Empty', exact: true }).click();
  await expect(page.locator('.lab-surface')).toContainText('Your flight plan is clear');
  await page.getByRole('button', { name: 'One', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('1 mission selected');
  await page.getByRole('button', { name: 'Remove HackNSUT' }).click();
  await expect(page.locator('.lab-surface')).toContainText('Your flight plan is clear');
  await page.getByRole('button', { name: 'Demo data', exact: true }).click();
  await expect(page.locator('.saved-list li')).toHaveCount(3);
});

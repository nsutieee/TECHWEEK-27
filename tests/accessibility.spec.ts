import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('landing page and mission dialog have no automated WCAG AA violations', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const landing = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(landing.violations).toEqual([]);
  await page.getByRole('button', { name: /Preview launch sequence/ }).click();
  const modal = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(modal.violations).toEqual([]);
});

test('dialog mission navigation moves focus to the flight plan', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Get on board' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Explore missions' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('#missions')).toBeFocused();
  await expect(page.locator('#missions .section-heading')).toBeInViewport();
});

test('mobile menu supports Escape, focus restoration, and destination focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('navigation').getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Missions', exact: true }).click();
  await expect(page.locator('#missions')).toBeFocused();
});

test('dialog keeps background controls inert and restores its trigger on Escape', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Get on board' });
  await trigger.click();
  for (let index = 0; index < 5; index++) {
    await page.keyboard.press('Tab');
    // Native dialogs can yield focus to browser chrome between tab cycles.
    // In that case activeElement is body; no background control may receive it.
    expect(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement?.closest('dialog')))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('ambient radar can pause and stops when offscreen', async ({ page }) => {
  await page.goto('/');
  const animation = page.locator('.radar-sweep');
  await expect(animation).toHaveCSS('animation-play-state', 'paused');
  await page.locator('#hacknsut').scrollIntoViewIfNeeded();
  await expect(animation).toHaveCSS('animation-play-state', 'running');
  await page.getByRole('button', { name: 'Pause ambient motion' }).click();
  await expect(animation).toHaveCSS('animation-play-state', 'paused');
  await page.getByRole('button', { name: 'Resume ambient motion' }).click();
  await expect(animation).toHaveCSS('animation-play-state', 'running');
});

test('keyboard navigation reaches its destination without a scroll animation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Missions', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#missions')).toBeFocused();
  const position = await page.locator('#missions').evaluate(element => element.getBoundingClientRect().top);
  expect(position).toBeLessThanOrEqual(40);
  expect(position).toBeGreaterThanOrEqual(0);
});

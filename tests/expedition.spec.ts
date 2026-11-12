import { test, expect } from '@playwright/test';

test('destinations support keyboard navigation and flight plans survive a reload', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('tab', { name: /DAY 01/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /NOVA/ })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('The Discovery Lab');
  await page.getByRole('button', { name: /The Discovery Lab/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Save to my flight plan' }).click();
  await expect(page.getByRole('status')).toContainText('Saved on this device');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'My flight plan (1)' }).click();
  await expect(page.getByRole('dialog')).toContainText('The Discovery Lab');
  await page.getByRole('button', { name: 'Remove The Discovery Lab' }).click();
  await expect(page.getByRole('dialog')).toContainText('Your flight plan is clear');
  expect(errors).toEqual([]);
});

test('launch simulator counts down, pauses, and resets', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Preview launch sequence/ }).click();
  const timer = page.locator('.timer');
  await expect(timer).toContainText('24');
  await page.getByRole('button', { name: /Initiate sequence/ }).click();
  await expect(timer.locator('b').first()).toHaveText('23', { timeout: 5000 });
  await page.getByRole('button', { name: /Pause sequence/ }).click();
  const paused = await timer.innerText();
  await page.waitForTimeout(1200);
  expect(await timer.innerText()).toBe(paused);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(timer.locator('b').first()).toHaveText('24');
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('mobile navigation closes after selecting a destination', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Missions', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  await page.locator('summary').filter({ hasText: 'Are registrations open?' }).click();
  await expect(page.locator('details[open]')).toContainText('Not yet');
});

test('layout fits narrow phones, tablets, and desktop; respects reduced motion', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const actions = await page.locator('.hero-actions').boundingBox();
    const bottom = await page.locator('.hero-bottom').boundingBox();
    if (!actions || !bottom) throw new Error('Hero controls must be visible.');
    expect(actions.y + actions.height).toBeLessThan(bottom.y);
    const cta = await page.locator('.final-call .button').boundingBox();
    const section = await page.locator('.final-call').boundingBox();
    if (!cta || !section) throw new Error('The final call to action must be visible.');
    expect(cta.x).toBeGreaterThanOrEqual(section.x);
    expect(cta.x + cta.width).toBeLessThanOrEqual(section.x + section.width);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.locator('.radar-sweep').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});

test('stale and duplicated device data cannot create phantom missions', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('techweek-flight-plan', JSON.stringify(['HackNSUT', 'HackNSUT', null, 123, 'Old cancelled mission'])));
  await page.goto('/');
  await page.getByRole('button', { name: 'My flight plan (1)' }).click();
  await expect(page.locator('.saved-list li')).toHaveCount(1);
  await expect(page.locator('.saved-list')).toContainText('HackNSUT');
});

test('blocked device storage falls back to a working visit-only flight plan', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Storage unavailable', 'SecurityError'); } });
  });
  await page.goto('/');
  await page.getByRole('button', { name: /First Contact/ }).click();
  await page.getByRole('button', { name: 'Save to my flight plan' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved for this visit. Device storage is unavailable.');
  await page.getByRole('button', { name: 'Remove from flight plan' }).click();
  await expect(page.getByRole('button', { name: 'Save to my flight plan' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('malformed device data does not stop a new mission being saved', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('techweek-flight-plan', '{not valid json'));
  await page.goto('/');
  await page.getByRole('button', { name: /First Contact/ }).click();
  await page.getByRole('button', { name: 'Save to my flight plan' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved on this device.');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('techweek-flight-plan')!))).toEqual(['First Contact']);
});

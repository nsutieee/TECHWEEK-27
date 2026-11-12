import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('registration stays closed until the programme and services are configured', async ({ page, request }) => {
  await page.goto('/register');
  await expect(page.getByRole('heading', { name: 'Your next mission starts here.' })).toBeVisible();
  await expect(page.getByText('Registration is not open yet.', { exact: true })).toBeVisible();
  await expect(page.locator('input[type=email]')).toHaveCount(0);
  const response = await request.post('/api/v1/registrations', { data: {} });
  expect(response.status()).toBe(503);
  expect((await response.json()).error.code).toBe('closed');
  expect(response.headers()['cache-control']).toBe('no-store');
  expect((await request.post('/api/internal/deliveries')).status()).toBe(401);
});

test('registration fixture preserves input on failure and shows only a real receipt on success', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/dev/registration');
  await expect(page.getByRole('heading', { name: 'Registration fixture' })).toBeVisible();
  await page.getByLabel('Full name').fill('Asha Test');
  await page.getByLabel('Email address').fill('asha@example.test');
  await page.getByLabel('Institution (optional)').fill('InterstellarCommunicationProtocolDesignChallenge');
  await page.getByLabel('I agree').check();
  await page.getByRole('button', { name: 'Simulate verification' }).click();
  let calls = 0;
  const keys: string[] = [];
  let releaseFirst!: () => void;
  const firstPending = new Promise<void>(resolve => { releaseFirst = resolve; });
  await page.route('**/api/v1/registrations', async route => {
    keys.push(route.request().headers()['idempotency-key'] ?? '');
    calls++;
    if (calls === 1) { await firstPending; await route.fulfill({ status: 503, json: { error: { code: 'unavailable', message: 'Please try again shortly.' } } }); }
    else await route.fulfill({ status: 201, json: { data: { id: '3e87ac67-759c-47f8-bc34-5d14db878160' } } });
  });
  await page.getByRole('button', { name: 'Register for this event' }).click();
  await expect(page.getByRole('button', { name: 'Recording registration…' })).toBeDisabled();
  await expect(page.getByLabel('Full name')).toBeDisabled();
  await page.locator('form').evaluate(form => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  expect(calls).toBe(1);
  releaseFirst();
  await expect(page.locator('form').getByRole('alert')).toContainText('Please try again shortly.');
  await expect(page.getByLabel('Full name')).toHaveValue('Asha Test');
  await page.getByRole('button', { name: 'Simulate verification' }).click();
  await page.getByRole('button', { name: 'Register for this event' }).click();
  await expect(page.getByRole('heading', { name: 'Your registration is recorded.' })).toBeVisible();
  await expect(page.getByText('3e87ac67-759c-47f8-bc34-5d14db878160')).toBeVisible();
  expect(keys[0]).toBe(keys[1]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('registration fixture has labelled controls and no automated AA violations', async ({ page }) => {
  await page.goto('/dev/registration');
  await page.evaluate(() => document.fonts.ready);
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations).toEqual([]);
});

test('server validation focuses and describes the event and consent errors', async ({ page }) => {
  await page.goto('/dev/registration');
  await page.getByLabel('Full name').fill('Asha Test');
  await page.getByLabel('Email address').fill('asha@example.test');
  await page.getByLabel('I agree').check();
  await page.getByRole('button', { name: 'Simulate verification' }).click();
  await page.route('**/api/v1/registrations', route => route.fulfill({ status: 422, json: { error: { code: 'invalid_request', message: 'Please review these details.', fields: { eventId: 'This event is no longer available.', consent: 'Read the updated participation rules.' } } } }));
  await page.getByRole('button', { name: 'Register for this event' }).click();
  await expect(page.getByLabel('Event', { exact: true })).toBeFocused();
  await expect(page.getByLabel('Event', { exact: true })).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Event', { exact: true })).toHaveAccessibleDescription(/This event is no longer available/);
  await expect(page.getByLabel('I agree')).toHaveAccessibleDescription('Read the updated participation rules.');
});

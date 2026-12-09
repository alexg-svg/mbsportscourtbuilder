import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager|google\.com\/recaptcha|zippopotam|fonts\.g/, (r) => r.abort());
});

test('a sport landing page opens the builder with that sport chosen', async ({ page }) => {
  await page.goto('/pickleball-court-designer.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Design your pickleball court in 3D');
  await expect(page.getByRole('cell', { name: '44 × 20 ft' })).toBeVisible();

  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);

  await page.getByRole('link', { name: 'Start designing your pickleball court' }).click();
  await expect(page).toHaveURL(/\?sport=pickleball/);
  await page.getByText('Residential', { exact: true }).first().click();
  await expect(page.getByText('Which sport?')).toBeVisible();
  await expect(page.getByText('Pickleball court', { exact: false }).first()).toBeVisible();
  await expect(page.getByText(/44 × 20 ft|60 × 30 ft/).first()).toBeVisible();
});

test('the hub page links to every court type', async ({ page }) => {
  await page.goto('/court-designs.html');
  await expect(page.locator('.grid a.card')).toHaveCount(12);
});

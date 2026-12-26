import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager|google\.com\/recaptcha|zippopotam|fonts\.g/, (r) => r.abort());
});

test('a sport landing page opens the builder with that sport chosen', async ({ page }) => {
  // Pickleball, tennis, basketball and multi-sport landing pages live on the main site; volleyball stays here.
  await page.goto('/volleyball-court-designer.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Design your volleyball court in 3D');
  await expect(page.getByRole('cell', { name: '60 × 30 ft' })).toBeVisible();

  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);

  await page.getByRole('link', { name: 'Start designing your volleyball court' }).click();
  await expect(page).toHaveURL(/\?sport=volleyball/);
  await page.getByText('Residential', { exact: true }).first().click();
  await expect(page.getByText('Which sport?')).toBeVisible();
  await expect(page.getByText('Volleyball', { exact: false }).first()).toBeVisible();
  await expect(page.getByText(/60 × 30 ft|30 × 60 ft/).first()).toBeVisible();
});

test('the hub page links to every court type', async ({ page }) => {
  await page.goto('/court-designs.html');
  await expect(page.locator('.grid a.card')).toHaveCount(12);
  await expect(page.locator('.grid a.card[href="https://mbsportsbuilders.com/court-designer/pickleball/"]')).toHaveCount(1);
});

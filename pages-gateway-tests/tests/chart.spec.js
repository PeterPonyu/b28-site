import { test, expect } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(async ({ page }) => { await page.goto('./', { waitUntil: 'networkidle' }); });

test('the curve is computed from the formula', async ({ page }) => {
  const share = await page.evaluate(() => [[.3, 1, 1], [.8, 0, 1], [.5, 0, .4], [.9, -1, .5]].map(([x, a, b]) => window.chart.share(x, a, b)));
  /* 1 / (1 + exp(-(a + b * ln(x / (1 - x))))) */
  [0.538102, 0.8, 0.5, 0.524633].forEach((value, i) => expect(share[i]).toBeCloseTo(value, 5));
  await expect(page.locator('#msg')).toHaveText('Example: of 100 samples given 30 %, 54 are tumours');
});

test('one cohort is tested, five train, and the curve does not depend on the choice', async ({ page }) => {
  const curve = () => page.locator('#diagram').innerHTML(), first = await curve();
  for (const cohort of ['A', 'B', 'C', 'D', 'E', 'F']) {
    await page.locator('label', { has: page.getByRole('radio', { name: `Cohort ${cohort}` }) }).click();
    await expect(page.locator('#cohorts label', { hasText: 'tested' })).toHaveCount(1);
    await expect(page.locator('#cohorts label', { hasText: 'trains' })).toHaveCount(5);
    await expect(page.locator('#cohorts label', { hasText: 'tested' })).toContainText(cohort);
    expect(await curve()).toBe(first);
  }
});

test('the button goes back to a calibrated classifier', async ({ page }) => {
  await page.getByRole('button', { name: 'Reset to calibrated' }).click();
  await expect(page.locator('#msg')).toHaveText('Example: of 100 samples given 30 %, 30 are tumours');
  await expect(page.getByLabel('Level, a')).toHaveValue('0');
  await expect(page.getByLabel('Spread, b')).toHaveValue('1');
});

test('says that it is a drawing', async ({ page }) => {
  await expect(page.locator('.cap').first()).toContainText('Drawing, not data.');
});

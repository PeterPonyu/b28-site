import { test, expect } from '@playwright/test';
import { archive, base, forwards, links, repository, words } from '../../scripts/site.mjs';

const home = 'https://peterponyu.github.io/';

test('opens without errors and loads everything from its own host', async ({ page, baseURL }) => {
  const faults = [], own = new URL(baseURL).origin;
  page.on('pageerror', (e) => faults.push(e.message));
  page.on('request', (r) => { if (!r.url().startsWith(own) && !r.url().startsWith('data:')) faults.push(`asks ${r.url()}`); });
  page.on('response', (r) => { if (r.status() >= 400) faults.push(`${r.status()} ${r.url()}`); });
  const response = await page.goto('./', { waitUntil: 'networkidle' });
  expect(response.status()).toBe(200);
  expect(faults).toEqual([]);
});

test('shows no picture and announces no result', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('img')).toHaveCount(0);
  expect(await page.locator('body').innerText()).not.toMatch(words);
});

for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [320, 640]]) {
  test(`fits a window ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./', { waitUntil: 'networkidle' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  });
}

test('links only to known addresses', async ({ page }) => {
  await page.goto('./');
  const own = new URL('./', page.url()).href, found = await page.$$eval('a[href]', (all) => all.map((a) => a.href));
  expect(found.filter((to) => !to.startsWith(own) && !links.includes(to))).toEqual([]);
  for (const to of [home, repository, archive]) await expect(page.locator(`a[href="${to}"]`).first()).toBeVisible();
});

for (const [path, section] of Object.entries(forwards)) {
  test(`the old address ${path} leads to #${section}`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: 'commit' });
    expect(response.status()).toBe(200);
    await page.waitForURL(`**${base}#${section}`);
    await expect(page.locator(`#${section}`)).toBeInViewport();
  });
}

test('an unknown address gets the 404 page with a way back', async ({ page }) => {
  const response = await page.goto('no/such/page');
  expect(response.status()).toBe(404);
  await page.getByRole('main').getByRole('link').click();
  await expect(page.locator('h1')).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(base);
});

test('has ordered headings, named controls and described drawings', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveCount(1);
  const levels = await page.$$eval('h1, h2, h3, h4', (all) => all.map((h) => Number(h.tagName[1])));
  levels.forEach((level, i) => expect(level - (levels[i - 1] ?? 0), `heading ${i + 1}`).toBeLessThanOrEqual(1));
  for (const control of await page.locator('a[href], button, input, select, [tabindex="0"]').all()) await expect(control).toHaveAccessibleName(/\S/);
  for (const drawing of await page.locator('svg, canvas').all()) {
    if (await drawing.evaluate((e) => Boolean(e.closest('[aria-hidden="true"]')))) continue;
    await expect(drawing).toHaveAccessibleName(/\S/);
  }
});

test('the first stop of the tab key leads past the header', async ({ page }) => {
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\w+$/);
});

import { defineConfig } from '@playwright/test';
import { base } from '../scripts/site.mjs';

/** The tests run on ../docs, or on the published site if SITE_URL names it. PW_CHANNEL=chrome uses an installed Chrome. */
const { CI, SITE_URL, PW_CHANNEL, PORT = '4173' } = process.env;
const local = `http://127.0.0.1:${PORT}${base}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(CI),
  retries: CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: SITE_URL || local, channel: PW_CHANNEL || undefined, screenshot: 'only-on-failure', trace: 'on-first-retry' },
  webServer: SITE_URL ? undefined : { command: 'node serve.mjs', url: local, env: { PORT }, reuseExistingServer: !CI },
});

const { chromium, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

const state = path.resolve('playwright/.auth/user.json');
const baseURL = process.env.BASE_URL || 'https://www.makemytrip.com/';
const accountText = process.env.MMT_ACCOUNT_TEXT;
const email = process.env.GOOGLE_EMAIL;
const password = process.env.GOOGLE_PASSWORD;

async function main() {
  if (!accountText) throw new Error('Set MMT_ACCOUNT_TEXT to the exact signed-in account label.');
  if (!!email !== !!password) throw new Error('Set both Google credentials or neither.');
  const browser = await chromium.launch({ headless: false, args: ['--disable-http2'] });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    console.log('Opening MakeMyTrip...');
    const response = await page.goto(baseURL, { waitUntil: 'commit', timeout: 60000 });
    if (response && !response.ok()) throw new Error('MakeMyTrip navigation returned HTTP ' + response.status());
    console.log('Navigation committed. Waiting for login popup...');
    await expect(page.getByText('Personal Account', { exact: true })).toBeVisible({ timeout: 30000 });
    console.log('Login popup visible. Opening Google sign-in...');
    const button = page.frameLocator('iframe[src*="accounts.google.com"]').getByRole('button');
    const popupPromise = page.waitForEvent('popup', { timeout: 30000 });
    const [google] = await Promise.all([popupPromise, button.click({ timeout: 30000 })]);
    await google.waitForURL(url => url.origin === 'https://accounts.google.com', { timeout: 30000 });
    console.log('Google authentication window opened.');
    if (email && password) {
      console.log('Entering Google credentials...');
      await google.locator('input[type="email"]').fill(email);
      await google.getByRole('button', { name: 'Next', exact: true }).click();
      const field = google.locator('input[type="password"]:visible');
      await field.waitFor({ timeout: 30000 });
      if (new URL(google.url()).origin !== 'https://accounts.google.com') throw new Error('Unexpected sign-in origin');
      await field.fill(password);
      await google.getByRole('button', { name: 'Next', exact: true }).click();
    }
    console.log('Complete any remaining Google verification in the browser.');
    await expect(page.getByText(accountText, { exact: true })).toBeVisible({ timeout: 180000 });
    await expect(page.getByText('Login or Create Account', { exact: true })).toBeHidden();
    await fs.mkdir(path.dirname(state), { recursive: true });
    await context.storageState({ path: state, indexedDB: true });
    console.log('Authentication state saved locally.');
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  // Redact credentials before printing Playwright diagnostics.
  let details = String(error.stack || error);
  for (const secret of [email, password, accountText]) {
    if (secret && secret.length > 1) details = details.split(secret).join('[REDACTED]');
  }
  console.error('Authentication failed! Review diagnostics before sharing.');
  console.error(details);
  process.exitCode = 1;
});

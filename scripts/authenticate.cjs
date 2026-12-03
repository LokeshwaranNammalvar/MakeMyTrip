const { chromium, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

const statePath = path.resolve('playwright/.auth/user.json');
const baseURL = process.env.BASE_URL || 'https://www.makemytrip.com/';
const accountText = process.env.MMT_ACCOUNT_TEXT;

async function main() {
  if (!accountText) {
    throw new Error('MMT_ACCOUNT_TEXT is missing. Configure it in your local .env file.');
  }

  const browser = await chromium.launch({ headless: false });

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    console.log('Opening MakeMyTrip...');
    const response = await page.goto(baseURL, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    if (response && !response.ok()) {
      throw new Error(`MakeMyTrip navigation returned HTTP ${response.status()}`);
    }

    // Open the login dialog first. The previous implementation waited for
    // "Personal Account" before opening this dialog, which could time out.
    const loginTrigger = page.getByText('Login or Create Account', { exact: true });
    await expect(loginTrigger).toBeVisible({ timeout: 60000 });
    await loginTrigger.click();

    await expect(page.getByText('Personal Account', { exact: true }))
      .toBeVisible({ timeout: 30000 });

    console.log('Login dialog opened. Starting Google sign-in...');
    const googleFrame = page.frameLocator('iframe[src*="accounts.google.com"]');
    const googleButton = googleFrame.getByRole('button').first();

    const popupPromise = page.waitForEvent('popup', { timeout: 30000 });
    await googleButton.click({ timeout: 30000 });
    const googlePage = await popupPromise;

    await googlePage.waitForURL(
      url => url.origin === 'https://accounts.google.com',
      { timeout: 30000 }
    );

    console.log('Google sign-in opened.');
    console.log('Complete sign-in manually in the browser, including any verification.');
    console.log('Waiting for MakeMyTrip to show the expected signed-in account...');

    // Do not automate or store Google credentials. Complete authentication
    // interactively, then verify the resulting MakeMyTrip session.
    await expect(page.getByText(accountText, { exact: true }))
      .toBeVisible({ timeout: 180000 });
    await expect(loginTrigger).toBeHidden({ timeout: 30000 });

    await fs.mkdir(path.dirname(statePath), { recursive: true });
    await context.storageState({ path: statePath, indexedDB: true });

    console.log('Authentication verified and storage state saved locally.');
    console.log('Saved file: playwright/.auth/user.json');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error('Authentication setup failed.');
  console.error(error.stack || error);
  process.exitCode = 1;
});

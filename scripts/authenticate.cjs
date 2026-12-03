const { chromium, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

const authDir = path.resolve('playwright/.auth-profile');
const statePath = path.resolve('playwright/.auth/user.json');
const baseURL = process.env.BASE_URL || 'https://www.makemytrip.com/';
const accountText = process.env.MMT_ACCOUNT_TEXT;

async function main() {
  if (!accountText) {
    throw new Error('MMT_ACCOUNT_TEXT is missing. Copy .env.example to .env and set the exact account label shown after login.');
  }

  await fs.mkdir(path.dirname(statePath), { recursive: true });

  // Use the locally installed, branded Google Chrome instead of Playwright's
  // bundled "Chrome for Testing" browser. Google sign-in is completed manually.
  let context;
  try {
    context = await chromium.launchPersistentContext(authDir, {
      channel: 'chrome',
      headless: false,
      args: ['--disable-http2'],
      viewport: { width: 1440, height: 900 },
    });
  } catch (error) {
    throw new Error(
      'Could not launch installed Google Chrome. Install Google Chrome Stable and close other instances using this dedicated auth profile, then retry. Original error: ' + error.message
    );
  }

  try {
    const page = context.pages()[0] || await context.newPage();

    console.log('Opening MakeMyTrip in installed Google Chrome...');
    const response = await page.goto(baseURL, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    if (response && !response.ok()) {
      throw new Error('MakeMyTrip navigation returned HTTP ' + response.status());
    }

    const loginTrigger = page.getByText('Login or Create Account', { exact: true });
    const alreadySignedIn = await page.getByText(accountText, { exact: true }).isVisible().catch(() => false);

    if (!alreadySignedIn) {
      await expect(loginTrigger).toBeVisible({ timeout: 60000 });
      await loginTrigger.click();
      await expect(page.getByText('Personal Account', { exact: true }))
        .toBeVisible({ timeout: 30000 });

      console.log('Login dialog opened. Choose Continue with Google.');
      const googleFrame = page.frameLocator('iframe[src*="accounts.google.com"]');
      const googleButton = googleFrame.getByRole('button').first();

      const popupPromise = page.waitForEvent('popup', { timeout: 30000 });
      await googleButton.click({ timeout: 30000 });
      const googlePage = await popupPromise;

      await googlePage.waitForURL(
        url => url.origin === 'https://accounts.google.com',
        { timeout: 30000 }
      );

      console.log('Google sign-in opened in installed Chrome.');
      console.log('Complete Google sign-in manually. Do not share your password or verification codes.');
      console.log('If Google presents a security or verification prompt, follow its normal instructions.');
    } else {
      console.log('An existing signed-in MakeMyTrip session was found in the dedicated Chrome profile.');
    }

    console.log('Waiting for MakeMyTrip to display the expected account label...');
    await expect(page.getByText(accountText, { exact: true }))
      .toBeVisible({ timeout: 240000 });
    await expect(loginTrigger).toBeHidden({ timeout: 30000 });

    await context.storageState({ path: statePath, indexedDB: true });
    console.log('MakeMyTrip authentication verified.');
    console.log('Storage state saved locally to playwright/.auth/user.json');
    console.log('The dedicated Chrome profile remains in playwright/.auth-profile for future re-authentication.');
  } finally {
    await context.close();
  }
}

main().catch(error => {
  console.error('Authentication setup failed.');
  console.error(error.stack || error);
  process.exitCode = 1;
});

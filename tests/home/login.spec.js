import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const state = 'playwright/.auth/user.json';
test.use({ storageState: fs.existsSync(state) ? state : undefined });

test('Verify saved MakeMyTrip login', async ({ page }) => {
  test.skip(!fs.existsSync(state) || !process.env.MMT_ACCOUNT_TEXT, 'Run local authentication setup and set MMT_ACCOUNT_TEXT');
  test.skip(test.info().project.name !== 'chromium', 'Session reuse is currently scoped to Chromium');
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText(process.env.MMT_ACCOUNT_TEXT, { exact: true })).toBeVisible({ timeout: 30000 });
  await expect(page.getByText('Login or Create Account', { exact: true })).toBeHidden();
});

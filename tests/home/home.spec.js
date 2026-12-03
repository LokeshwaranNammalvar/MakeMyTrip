import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/home/HomePage.js';

test('HOME_004 - Dismiss optional login popup and access flight search as guest', async ({ page }) => {
  const home = new HomePage(page);
  await home.open();
  await home.dismissLoginPopup();
  await expect(home.loginPopup).toBeHidden();
  await expect(home.search).toBeVisible();
});

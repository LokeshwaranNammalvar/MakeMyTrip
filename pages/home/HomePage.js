import { expect } from '@playwright/test';

export class HomePage {
  constructor(page) {
    this.page = page;
    this.loginPopup = page.getByText('Personal Account', { exact: true });
    this.closePopup = page.locator('.commonModal__close');
    this.search = page.getByText('Search', { exact: true });
  }

  async open() {
    const response = await this.page.goto('/', { waitUntil: 'commit', timeout: 60000 });
    if (response && !response.ok()) throw new Error('Homepage HTTP ' + response.status());
    await expect(this.search).toBeVisible({ timeout: 30000 });
  }

  async dismissLoginPopup() {
    // The popup is optional; wait briefly for it to appear.
    try {
      await this.loginPopup.waitFor({ state: 'visible', timeout: 8000 });
    } catch (error) {
      if (error.name !== 'TimeoutError') throw error;
      return;
    }
    await this.closePopup.click({ timeout: 10000 });
    await expect(this.loginPopup).toBeHidden();
  }
}

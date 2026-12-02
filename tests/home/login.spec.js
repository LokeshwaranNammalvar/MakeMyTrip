import { test, expect } from '@playwright/test';

test('Login using mobile number', async ({ page }) => {
    const phone = process.env.MMT_MOBILE_NUMBER;
    test.skip(!phone, 'Set MMT_MOBILE_NUMBER to run the live login test');

    await page.goto('https://www.makemytrip.com/');

    const mobileNumber = page.getByPlaceholder('Enter Mobile Number');
    await expect(mobileNumber).toBeVisible();
    await mobileNumber.fill(phone);

    const continueButton = page.getByRole('button', {
        name: 'CONTINUE',
        exact: true
    });
    await expect(continueButton).toBeEnabled();
    await continueButton.click();

    // TODO: Verify the OTP screen after inspecting its DOM.
});

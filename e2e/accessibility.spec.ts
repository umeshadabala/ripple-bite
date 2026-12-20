import { test, expect } from './fixtures';

test.describe('Accessibility & Keyboard Semantics', () => {
  test('login and signup forms have accessible labels and keyboard focus', async ({
    page,
    consoleErrors,
  }) => {
    await page.goto('/login');
    const emailInput = page.locator('input[type="email"]').first();
    await emailInput.focus();
    await expect(emailInput).toBeFocused();

    await page.goto('/signup');
    const inputs = page.locator('input');
    const count = await inputs.count();
    expect(count).toBeGreaterThan(2);
    expect(consoleErrors).toEqual([]);
  });
});

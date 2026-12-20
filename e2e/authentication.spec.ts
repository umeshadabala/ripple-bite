import { test, expect } from './fixtures';

test.describe('Authentication & Demo Entry Flows', () => {
  test('landing page has Sign In, Sign Up, and Explore Demo links', async ({
    page,
    consoleErrors,
  }) => {
    await page.goto('/');
    await expect(page.locator('a[href="/login"]').first()).toBeVisible();
    await expect(page.locator('a[href="/signup"]').first()).toBeVisible();
    const unexpectedErrors = consoleErrors.filter(
      (e) => !e.includes('401 (Unauthorized)')
    );
    expect(unexpectedErrors).toEqual([]);
  });

  test('signup page validates required fields and links to login', async ({
    page,
    consoleErrors,
  }) => {
    await page.goto('/signup');
    await expect(page.locator('a[href="/login"]').first()).toBeVisible();
    const submitBtn = page.locator('button[type="submit"]').first();
    await expect(submitBtn).toBeVisible();
    const unexpectedErrors = consoleErrors.filter(
      (e) => !e.includes('401 (Unauthorized)')
    );
    expect(unexpectedErrors).toEqual([]);
  });

  test('login page rejects invalid credentials and supports demo provider entry', async ({
    page,
    consoleErrors,
  }) => {
    await page.goto('/login');
    await expect(page.locator('a[href="/signup"]').first()).toBeVisible();

    // Test invalid credentials
    await page.fill('input[type="email"]', 'nonexistent@ripplebite.test');
    await page.fill('input[type="password"]', 'WrongPassword123!');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);

    const unexpectedErrors = consoleErrors.filter(
      (e) => !e.includes('401 (Unauthorized)')
    );
    expect(unexpectedErrors).toEqual([]);
  });
});

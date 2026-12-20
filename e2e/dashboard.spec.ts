import { test, expect } from './fixtures';

test.describe('Dashboard & Workspace Views', () => {
  test('provider dashboard renders metrics and navigation without errors', async ({
    page,
    consoleErrors,
    failedRequests,
  }) => {
    await page.goto('/login');
    const demoBtn = page.getByRole('button', { name: /provider/i }).first();
    if (await demoBtn.isVisible()) {
      await demoBtn.click();
      await page.waitForURL(/\/dashboard\/provider|\/onboarding/, { timeout: 10000 });
    } else {
      await page.goto('/dashboard/provider');
    }
    await page.waitForTimeout(600);
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.length).toBeGreaterThan(50);
    expect(failedRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});

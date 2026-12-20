import { test, expect } from './fixtures';

test.describe('End-to-End User Workflows', () => {
  test('donations, matches, allocations, and collections pages load and persist', async ({
    page,
    consoleErrors,
    failedRequests,
  }) => {
    await page.goto('/login');
    const demoBtn = page.getByRole('button', { name: /provider/i }).first();
    if (await demoBtn.isVisible()) {
      await demoBtn.click();
      await page.waitForURL(/\/dashboard\/provider|\/onboarding/, { timeout: 10000 });
    }

    for (const path of ['/donations', '/matches', '/allocations', '/collections', '/impact']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(400);
      const text = await page.locator('body').innerText();
      expect(text.trim().length).toBeGreaterThan(30);
    }

    expect(failedRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});

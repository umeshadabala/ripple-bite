import { test, expect } from './fixtures';

const ALL_ROUTES = [
  '/',
  '/about',
  '/how-it-works',
  '/providers',
  '/ngos',
  '/volunteers',
  '/intelligence',
  '/impact',
  '/contact',
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/onboarding',
  '/dashboard/provider',
  '/dashboard/ngo',
  '/dashboard/volunteer',
  '/dashboard/admin',
  '/donations',
  '/matches',
  '/allocations',
  '/collections',
  '/profile',
  '/settings',
];

test.describe('Exhaustive Route Discovery & Rendering', () => {
  for (const route of ALL_ROUTES) {
    test(`renders ${route} without 500s or uncaught page errors`, async ({
      page,
      consoleErrors,
      failedRequests,
    }) => {
      const res = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBeLessThan(500);
      await page.waitForTimeout(400);
      const bodyText = await page.locator('body').innerText();
      expect(bodyText.trim().length).toBeGreaterThan(20);
      expect(failedRequests).toEqual([]);
      expect(consoleErrors).toEqual([]);
    });
  }
});

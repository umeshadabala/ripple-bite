import { test, expect } from './fixtures';

const VIEWPORTS = [
  { name: 'desktop-1920', width: 1920, height: 1080 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'tablet-1024', width: 1024, height: 768 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-320', width: 320, height: 700 },
];

test.describe('Responsive Layout & Overflow Checks', () => {
  for (const vp of VIEWPORTS) {
    test(`home and login have no horizontal overflow at ${vp.name}`, async ({
      page,
      consoleErrors,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ['/', '/login', '/signup']) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(300);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `Horizontal overflow on ${route} at ${vp.name}`).toBe(false);
      }
      if (vp.name === 'desktop-1440' || vp.name === 'mobile-390') {
        await page.goto('/', { waitUntil: 'domcontentloaded' });
        await page.screenshot({
          path: `e2e/screenshots/${vp.name}-home.png`,
          fullPage: false,
        });
      }
      expect(consoleErrors).toEqual([]);
    });
  }
});

import { test as base, expect } from '@playwright/test';

export const test = base.extend<{
  consoleErrors: string[];
  failedRequests: string[];
}>({
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });
    // eslint-disable-next-line react-hooks/rules-of-hooks
    await use(errors);
  },
  failedRequests: async ({ page }, use) => {
    const failures: string[] = [];
    page.on('response', (res) => {
      if (res.status() >= 500) {
        failures.push(`${res.status()} ${res.url()}`);
      }
    });
    // eslint-disable-next-line react-hooks/rules-of-hooks
    await use(failures);
  },
});

export { expect };

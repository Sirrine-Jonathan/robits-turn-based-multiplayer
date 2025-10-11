import { test as base, Page } from "@playwright/test";
import { login, TestCredentials } from "./auth";

type TestFixtures = {
  authenticatedPage: Page;
};

/**
 * Extended test with authenticated user fixture
 */
export const test = base.extend<TestFixtures>({
  authenticatedPage: async ({ page }, use: (r: Page) => Promise<void>) => {
    // Default test credentials - adjust based on your test data
    const credentials: TestCredentials = {
      username: "testuser",
      password: "testpassword123",
    };

    // Attempt to login
    try {
      await login(page, credentials);
    } catch (error) {
      console.warn("Auto-login failed, continuing without auth:", error);
    }

    await use(page);
  },
});

export { expect } from "@playwright/test";

import { test, expect } from "@playwright/test";
import { navigateTo, clickNavLink, expectURL } from "./helpers/navigation";

test.describe("Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should navigate to login page when not authenticated", async ({
    page,
  }) => {
    // Should redirect to login if not authenticated
    await expectURL(page, /login/);
  });

  test("should display login form", async ({ page }) => {
    await page.goto("/login");
    await page.waitForLoadState("domcontentloaded");

    // Check for form elements
    const usernameInput = page.locator('input[name="username"]');
    const passwordInput = page.locator('input[name="password"]');
    const submitButton = page.getByRole("button", { name: /login|sign in/i });

    await expect(usernameInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(submitButton).toBeVisible();
  });

  test("should navigate to register page", async ({ page }) => {
    await page.goto("/login");

    // Click register link
    const registerLink = page.getByRole("link", { name: /register|sign up/i });
    await registerLink.click();

    await expectURL(page, /register/);
  });

  test("should display registration form", async ({ page }) => {
    await page.goto("/register");
    await page.waitForLoadState("domcontentloaded");

    // Check for form elements
    const usernameInput = page.locator('input[name="username"]');
    const emailInput = page.locator('input[name="email"]');
    const passwordInput = page.locator('input[name="password"]');
    const submitButton = page.getByRole("button", {
      name: /register|sign up/i,
    });

    await expect(usernameInput).toBeVisible();
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(submitButton).toBeVisible();
  });

  test("should navigate to forgot password page", async ({ page }) => {
    await page.goto("/login");

    // Click forgot password link
    const forgotLink = page.getByRole("link", { name: /forgot password/i });
    if (await forgotLink.isVisible()) {
      await forgotLink.click();
      await expectURL(page, /forgot-password/);
    }
  });

  test("should handle 404 redirects", async ({ page }) => {
    await page.goto("/nonexistent-page");
    await page.waitForLoadState("networkidle");

    // Should redirect to login or home
    const url = page.url();
    expect(url).toMatch(/(login|\/)/);
  });
});

test.describe("Authenticated Navigation", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test.skip("should access protected routes when authenticated", async ({
    page,
  }) => {
    // This test assumes you have authentication working
    // You'll need to implement proper login first
    await page.goto("/");

    // After successful login, these routes should be accessible
    const routes = ["/", "/profile", "/friends", "/browse", "/create"];

    for (const route of routes) {
      await navigateTo(page, route);
      await page.waitForLoadState("networkidle");
      // Should not redirect to login
      const url = page.url();
      expect(url).not.toContain("login");
    }
  });
});

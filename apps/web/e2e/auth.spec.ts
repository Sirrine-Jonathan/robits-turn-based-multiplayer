import { test, expect } from "@playwright/test";
import {
  login,
  register,
  logout,
  isAuthenticated,
  isLoginPage,
} from "./helpers/auth";
import { deleteUsers } from "./helpers/cleanup";

test.describe("Authentication Flow", () => {
  // Cleanup before tests
  test.beforeAll(async () => {
    await deleteUsers([
      "auth_test_user@example.com",
      "auth_test_login@example.com",
    ]);
  });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test.afterEach(async () => {
    await deleteUsers([
      "auth_test_user@example.com",
      "auth_test_login@example.com",
    ]);
  });

  test("should navigate to login page", async ({ page }) => {
    await isLoginPage(page);
  });

  test("should show login form elements", async ({ page }) => {
    // Try to navigate to login page
    await page.goto("/login");

    await page.waitForLoadState("domcontentloaded");

    // Check for email input
    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toBeVisible();

    // Check for password input
    const passwordInput = page.locator('input[type="password"]');
    await expect(passwordInput).toBeVisible();

    // Check for submit button
    const submitButton = page.getByRole("button", { name: /login|sign in/i });
    await expect(submitButton).toBeVisible();
  });

  test("should handle invalid login attempt", async ({ page }) => {
    // Try to navigate to login page
    await page.goto("/login");

    await page.waitForLoadState("domcontentloaded");

    // Fill in invalid credentials
    await page.locator('input[type="email"]').fill("invalid@example.com");
    await page.locator('input[type="password"]').fill("wrongpassword");

    // Submit the form
    await page.getByRole("button", { name: /login|sign in/i }).click();

    // Wait for error message (if any)
    await page.waitForTimeout(1000);

    // should still be on login page
    await expect(page).toHaveURL(/login/i);
  });

  test("should successfully register and login with valid credentials", async ({
    page,
  }) => {
    // First register a test user
    const testUser = {
      username: "auth_test_user",
      displayName: "Auth User",
      email: "auth_test_user@example.com",
      password: "TestPassword123!",
      passwordConfirm: "TestPassword123!",
    };

    await register(page, testUser);

    // Should see some indication of being logged in (logout button visible)
    const logoutButton = page.getByRole("button", {
      name: /logout|sign out|log out/i,
    });
    await expect(logoutButton).toBeVisible({ timeout: 10000 });
    logoutButton.click();

    // Verify we're logged out (should be able to see login link)
    await page.waitForLoadState("networkidle");
    await isLoginPage(page);

    // Now login
    await login(page, {
      email: testUser.email,
      password: testUser.password,
    });

    // Should see some indication of being logged in (logout button visible)
    await isAuthenticated(page);
  });

  test("should maintain session after page refresh", async ({ page }) => {
    // Register and login
    const testUser = {
      username: "auth_test_user",
      displayName: "Auth User",
      email: "auth_test_user@example.com",
      password: "TestPassword123!",
      passwordConfirm: "TestPassword123!",
    };

    await register(page, testUser);

    // Should be logged in, now refresh the page
    await page.reload();
    await page.waitForLoadState("networkidle");

    // Should still be logged in after refresh (logout button still visible)
    await isAuthenticated(page);

    // Cleanup this user
    await deleteUsers(["auth_test_session@example.com"]);
  });

  test("should successfully logout", async ({ page }) => {
    // Register a user
    const testUser = {
      username: "auth_test_user",
      displayName: "Auth User",
      email: "auth_test_user@example.com",
      password: "TestPassword123!",
      passwordConfirm: "TestPassword123!",
    };

    await register(page, testUser);

    await isAuthenticated(page);

    // Logout
    await logout(page);

    // After logout, should see login link again
    isLoginPage(page);

    // Cleanup this user
    await deleteUsers(["auth_test_logout@example.com"]);
  });

  test("should prevent access to protected routes when not authenticated", async ({
    page,
  }) => {
    // Make sure we're logged out
    await page.goto("/");

    // Try to access a protected route (e.g., profile or create game)
    await page.goto("/profile");
    await page.waitForLoadState("networkidle");

    // Should be redirected to login or see an access denied message
    const isOnLogin = page.url().includes("/login");

    expect(isOnLogin).toBeTruthy();
  });
});

test.describe("Registration Flow", () => {
  test("should navigate to registration page", async ({ page }) => {
    await page.goto("/");

    // Look for a register/signup link or button
    const registerButton = page.getByRole("link", {
      name: /register|sign up/i,
    });

    if (await registerButton.isVisible()) {
      await registerButton.click();

      // Wait for navigation
      await page.waitForLoadState("networkidle");

      // Check that we're on a registration page
      await expect(page).toHaveURL(/register|signup/i);
    }
  });

  test("should show all required registration fields", async ({ page }) => {
    await page.goto("/register");
    await page.waitForLoadState("domcontentloaded");

    // Check for username input
    const usernameInput = page.locator('input[name="username"]');
    await expect(usernameInput).toBeVisible();

    // Check for email input
    const emailInput = page.locator('input[name="email"]');
    await expect(emailInput).toBeVisible();

    // Check for password input
    const passwordInput = page.locator('input[name="password"]');
    await expect(passwordInput).toBeVisible();

    // Check for submit button
    const submitButton = page.getByRole("button", {
      name: /create account|register|sign up/i,
    });
    await expect(submitButton).toBeVisible();
  });

  test("should validate registration form fields", async ({ page }) => {
    await page.goto("/register");
    await page.waitForLoadState("domcontentloaded");

    // Try to submit empty form
    const submitButton = page.getByRole("button", {
      name: /create account|register|sign up/i,
    });
    await submitButton.click();

    // Should not navigate away (still on register page)
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/register|signup/i);
  });
});

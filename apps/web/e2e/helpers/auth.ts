import { Page, expect } from "@playwright/test";

export interface TestCredentials {
  email: string;
  password: string;
}

export interface RegistrationInfo {
  email: string;
  username: string;
  displayName: string;
  password: string;
  passwordConfirm: string;
}

/**
 * Navigate to login page and perform login
 */
export async function login(page: Page, credentials: TestCredentials) {
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");

  // Fill in credentials - LoginPage uses email, not username
  const emailInput = page.locator('input[name="email"]');
  const passwordInput = page.locator('input[name="password"]');

  // Use email if provided, otherwise use username as email
  await emailInput.fill(credentials.email);
  await passwordInput.fill(credentials.password);

  // Submit form
  const submitButton = page.getByRole("button", { name: /login|sign in/i });
  await submitButton.click();

  // Wait for navigation to complete
  await page.waitForLoadState("networkidle");

  // Wait for authenticated UI to be visible (logout button indicates successful auth)
  const logoutButton = page.getByRole("button", {
    name: /logout|sign out|log out/i,
  });
  await expect(logoutButton).toBeVisible({ timeout: 10000 });
}

/**
 * Navigate to register page and create a new account
 */
export async function register(page: Page, registrationInfo: RegistrationInfo) {
  await page.goto("/register");
  await page.waitForLoadState("domcontentloaded");

  // Fill in registration form
  const emailInput = page.locator('input[name="email"]');
  const usernameInput = page.locator('input[name="username"]');
  const displayNameInput = page.locator('input[name="displayName"]');
  const passwordInput = page.locator('input[name="password"]');
  const confirmPasswordInput = page.locator('input[name="confirmPassword"]');

  await emailInput.fill(registrationInfo.email);
  await usernameInput.fill(registrationInfo.username);
  await displayNameInput.fill(registrationInfo.displayName);
  await passwordInput.fill(registrationInfo.password);
  await confirmPasswordInput.fill(registrationInfo.passwordConfirm);

  // Submit form
  const submitButton = page.getByRole("button", {
    name: /create account|register|sign up/i,
  });
  await submitButton.click();

  // Wait for navigation
  await page.waitForLoadState("networkidle");

  // Wait for authenticated UI to be visible (logout button indicates successful auth)
  const logoutButton = page.getByRole("button", {
    name: /logout|sign out|log out/i,
  });
  await expect(logoutButton).toBeVisible({ timeout: 10000 });
}

/**
 * Perform logout
 */
export async function logout(page: Page) {
  // Look for logout button or menu
  const logoutButton = page.getByRole("button", {
    name: /logout|sign out|log out/i,
  });

  if (await logoutButton.isVisible()) {
    await logoutButton.click();
    await page.waitForLoadState("networkidle");
  } else {
    // Might be in a menu, try to open it
    const menuButton = page.getByRole("button", { name: /menu|profile/i });
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await page.waitForTimeout(500);

      const logoutInMenu = page.getByRole("button", {
        name: /logout|sign out|log out/i,
      });
      await logoutInMenu.click();
      await page.waitForLoadState("networkidle");
    }
  }

  // Wait for user to be logged out (email and password input will show on login page)
  const emailInput = page.locator('input[name="email"]');
  const passwordInput = page.locator('input[name="password"]');
  await expect(emailInput).toBeVisible({ timeout: 10000 });
  await expect(passwordInput).toBeVisible({ timeout: 10000 });
}

/**
 * Check if user is authenticated by checking for protected elements
 */
export async function isAuthenticated(page: Page): Promise<boolean> {
  try {
    await page.waitForURL("/", { timeout: 3000 });
    const logoutButton = page.getByRole("button", {
      name: /logout|sign out|log out/i,
    });
    await expect(logoutButton).toBeVisible({ timeout: 10000 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if user is at the login page
 */
export async function isLoginPage(page: Page): Promise<boolean> {
  try {
    await page.waitForURL("/login", { timeout: 3000 });
    await expect(page).toHaveURL(/login/i);
    const emailInput = page.locator('input[name="email"]');
    const passwordInput = page.locator('input[name="password"]');
    await expect(emailInput).toBeVisible({ timeout: 10000 });
    await expect(passwordInput).toBeVisible({ timeout: 10000 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Delete all users with the given emails
 */
export async function deleteUsers(emails: string[]) {
  const response = await fetch("/api/users", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ emails }),
  });

  if (!response.ok) {
    throw new Error(`Failed to delete users: ${response.statusText}`);
  }
}

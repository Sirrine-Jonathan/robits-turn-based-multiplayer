import { Page, expect } from "@playwright/test";

/**
 * Navigate to a specific page and wait for it to load
 */
export async function navigateTo(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("domcontentloaded");
}

/**
 * Click a navigation link and wait for navigation
 */
export async function clickNavLink(page: Page, linkName: string | RegExp) {
  const link = page.getByRole("link", { name: linkName });
  await expect(link).toBeVisible();
  await link.click();
  await page.waitForLoadState("networkidle");
}

/**
 * Verify current URL matches expected pattern
 */
export async function expectURL(page: Page, pattern: string | RegExp) {
  await expect(page).toHaveURL(pattern);
}

/**
 * Wait for element to be visible
 */
export async function waitForElement(
  page: Page,
  selector: string,
  timeout: number = 5000
) {
  const element = page.locator(selector);
  await expect(element).toBeVisible({ timeout });
  return element;
}

/**
 * Check if an element exists on the page
 */
export async function elementExists(
  page: Page,
  selector: string
): Promise<boolean> {
  try {
    const element = page.locator(selector);
    await element.waitFor({ state: "attached", timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

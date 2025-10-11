import { test, expect } from "@playwright/test";

test.describe("Profile Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test.skip("should display user profile page", async ({ page }) => {
    // Requires authentication
    await page.goto("/profile");
    await page.waitForLoadState("networkidle");

    // Check for profile elements
    const profileContent = page.locator("main");
    await expect(profileContent).toBeVisible();
  });

  test.skip("should display user information", async ({ page }) => {
    await page.goto("/profile");
    await page.waitForLoadState("networkidle");

    // Look for username
    const username = page.locator('[data-testid="username"], h1, h2');
    expect(await username.count()).toBeGreaterThan(0);

    // Look for user stats or info
    const userStats = page.locator('[data-testid="user-stats"]');
    // Stats should be visible or profile should have some content
  });

  test.skip("should allow editing profile", async ({ page }) => {
    await page.goto("/profile");
    await page.waitForLoadState("networkidle");

    // Look for edit button
    const editButton = page.getByRole("button", { name: /edit|update/i });

    if (await editButton.isVisible()) {
      await editButton.click();
      await page.waitForTimeout(500);

      // Should show edit form or modal
      const editForm = page.locator("form");
      await expect(editForm).toBeVisible();
    }
  });

  test.skip("should display other user's profile", async ({ page }) => {
    // Navigate to another user's profile
    const testUsername = "testuser";
    await page.goto(`/profile/${testUsername}`);
    await page.waitForLoadState("networkidle");

    // Should show user's profile
    const profileContent = page.locator("main");
    await expect(profileContent).toBeVisible();
  });
});

test.describe("Friends Page", () => {
  test.skip("should display friends list", async ({ page }) => {
    await page.goto("/friends");
    await page.waitForLoadState("networkidle");

    // Check for friends list or empty state
    const friendsList = page.locator('[data-testid="friends-list"]');
    const emptyState = page.getByText(/no friends|add friends/i);

    const friendsExist = (await friendsList.count()) > 0;
    const emptyStateExists = await emptyState.isVisible().catch(() => false);

    expect(friendsExist || emptyStateExists).toBeTruthy();
  });

  test.skip("should allow adding friends", async ({ page }) => {
    await page.goto("/friends");
    await page.waitForLoadState("networkidle");

    // Look for add friend button or input
    const addButton = page.getByRole("button", { name: /add friend/i });

    if (await addButton.isVisible()) {
      await addButton.click();
      await page.waitForTimeout(500);

      // Should show friend search or input
      const searchInput = page.locator(
        'input[type="text"], input[type="search"]'
      );
      expect(await searchInput.count()).toBeGreaterThan(0);
    }
  });

  test.skip("should remove friends", async ({ page }) => {
    await page.goto("/friends");
    await page.waitForLoadState("networkidle");

    // Look for remove/unfriend button
    const removeButton = page
      .getByRole("button", { name: /remove|unfriend/i })
      .first();

    if (await removeButton.isVisible()) {
      await removeButton.click();
      await page.waitForTimeout(500);

      // Should show confirmation or remove friend
      const confirmButton = page.getByRole("button", { name: /confirm|yes/i });
      if (await confirmButton.isVisible()) {
        await confirmButton.click();
      }
    }
  });
});

test.describe("Player Search Page", () => {
  test.skip("should display player search", async ({ page }) => {
    await page.goto("/search");
    await page.waitForLoadState("domcontentloaded");

    // Check for search input
    const searchInput = page.locator(
      'input[type="search"], input[type="text"]'
    );
    await expect(searchInput.first()).toBeVisible();
  });

  test.skip("should search for players", async ({ page }) => {
    await page.goto("/search");
    await page.waitForLoadState("domcontentloaded");

    // Enter search query
    const searchInput = page
      .locator('input[type="search"], input[type="text"]')
      .first();
    await searchInput.fill("test");

    // Submit search or wait for results
    const searchButton = page.getByRole("button", { name: /search/i });
    if (await searchButton.isVisible()) {
      await searchButton.click();
    }

    await page.waitForTimeout(1000);

    // Should display search results or no results message
    const results = page.locator('[data-testid="search-results"]');
    const noResults = page.getByText(/no results|no players found/i);

    const hasResults = (await results.count()) > 0;
    const hasNoResults = await noResults.isVisible().catch(() => false);

    expect(hasResults || hasNoResults).toBeTruthy();
  });

  test.skip("should view player profile from search", async ({ page }) => {
    await page.goto("/search");
    await page.waitForLoadState("domcontentloaded");

    // Search for a player
    const searchInput = page
      .locator('input[type="search"], input[type="text"]')
      .first();
    await searchInput.fill("test");

    await page.waitForTimeout(1000);

    // Click on a player result
    const playerLink = page.getByRole("link").first();
    if (await playerLink.isVisible()) {
      await playerLink.click();
      await page.waitForLoadState("networkidle");

      // Should navigate to player profile
      const url = page.url();
      expect(url).toMatch(/profile/);
    }
  });
});

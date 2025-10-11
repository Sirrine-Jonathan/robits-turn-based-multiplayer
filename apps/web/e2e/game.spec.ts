import { test, expect } from "@playwright/test";

test.describe("Game Features", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test.describe("Browse Games Page", () => {
    test.skip("should display browse games page", async ({ page }) => {
      // This test requires authentication
      await page.goto("/browse");

      // Check for game list or empty state
      const pageContent = page.locator("main");
      await expect(pageContent).toBeVisible();
    });

    test.skip("should filter games", async ({ page }) => {
      await page.goto("/browse");
      await page.waitForLoadState("networkidle");

      // Look for filter controls
      const filterButton = page.getByRole("button", { name: /filter/i });
      if (await filterButton.isVisible()) {
        await filterButton.click();
        await page.waitForTimeout(500);

        // Check for filter options
        const filterOptions = page.locator('[role="menu"], [role="listbox"]');
        await expect(filterOptions).toBeVisible();
      }
    });

    test.skip("should join a game", async ({ page }) => {
      await page.goto("/browse");
      await page.waitForLoadState("networkidle");

      // Look for join button
      const joinButton = page
        .getByRole("button", { name: /join|enter/i })
        .first();

      if (await joinButton.isVisible()) {
        await joinButton.click();
        await page.waitForTimeout(1000);

        // Should navigate to game page or show join confirmation
        const url = page.url();
        expect(url).toMatch(/game|browse/);
      }
    });
  });

  test.describe("Create Game Page", () => {
    test.skip("should display create game form", async ({ page }) => {
      await page.goto("/create");
      await page.waitForLoadState("domcontentloaded");

      // Look for game creation form elements
      const form = page.locator("form");
      await expect(form).toBeVisible();

      // Check for common game settings
      const settingsInputs = page.locator("input, select, textarea");
      expect(await settingsInputs.count()).toBeGreaterThan(0);
    });

    test.skip("should create a new game", async ({ page }) => {
      await page.goto("/create");
      await page.waitForLoadState("domcontentloaded");

      // Fill in game details (adjust selectors based on your form)
      const nameInput = page.locator('input[name="name"]');
      if (await nameInput.isVisible()) {
        await nameInput.fill("Test Game");
      }

      // Submit form
      const submitButton = page.getByRole("button", {
        name: /create|start/i,
      });
      await submitButton.click();

      await page.waitForTimeout(2000);

      // Should redirect to game page or games list
      const url = page.url();
      expect(url).toMatch(/game|browse|\//);
    });
  });

  test.describe("Game Page", () => {
    test.skip("should display game board", async ({ page }) => {
      // This test requires a valid game ID
      // You'll need to create a game first or use a test game ID
      const testGameId = "test-game-id";
      await page.goto(`/game/${testGameId}`);

      await page.waitForLoadState("networkidle");

      // Check for game board elements
      const gameBoard = page.locator(
        '[data-testid="game-board"], canvas, .game-board'
      );

      // Game board might be a canvas element
      const canvas = page.locator("canvas");
      if ((await canvas.count()) > 0) {
        await expect(canvas.first()).toBeVisible();
      }
    });

    test.skip("should display player information", async ({ page }) => {
      const testGameId = "test-game-id";
      await page.goto(`/game/${testGameId}`);

      await page.waitForLoadState("networkidle");

      // Look for player list or player info
      const playerInfo = page.locator(
        '[data-testid="player-info"], .player-list'
      );
      // Player info should exist somewhere on the page
    });

    test.skip("should allow making moves", async ({ page }) => {
      const testGameId = "test-game-id";
      await page.goto(`/game/${testGameId}`);

      await page.waitForLoadState("networkidle");

      // Look for game controls or clickable game elements
      const gameCanvas = page.locator("canvas");
      if (await gameCanvas.isVisible()) {
        // Click on canvas to make a move
        await gameCanvas.click({ position: { x: 100, y: 100 } });
        await page.waitForTimeout(1000);

        // Check for move confirmation or game state update
      }
    });
  });

  test.describe("User Games List", () => {
    test.skip("should display user's active games", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      // Look for games list
      const gamesList = page.locator('[data-testid="games-list"], .games-list');

      // Should show either games or an empty state
      const emptyState = page.getByText(/no games|no active games/i);
      const gamesExist = (await gamesList.count()) > 0;
      const emptyStateExists = await emptyState.isVisible().catch(() => false);

      expect(gamesExist || emptyStateExists).toBeTruthy();
    });
  });
});

test.describe("Game Accessibility", () => {
  test("should have accessible game controls", async ({ page }) => {
    await page.goto("/");

    // Check for ARIA labels and roles
    const buttons = page.getByRole("button");
    const buttonsCount = await buttons.count();

    // All buttons should have accessible names
    for (let i = 0; i < buttonsCount; i++) {
      const button = buttons.nth(i);
      const accessibleName = await button.getAttribute("aria-label");
      const textContent = await button.textContent();

      // Button should have either text content or aria-label
      expect(accessibleName || textContent?.trim()).toBeTruthy();
    }
  });
});

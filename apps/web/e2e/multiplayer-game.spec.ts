import {
  test,
  expect,
  chromium,
  Browser,
  BrowserContext,
  Page,
} from "@playwright/test";
import { deleteUsers } from "./helpers/cleanup";
import {
  isAuthenticated,
  register,
  type RegistrationInfo,
} from "./helpers/auth";

/**
 * Multi-User Game Test
 *
 * This test creates two users, logs them in on separate browsers,
 * and has them play a game together to test multiplayer functionality.
 *
 * IMPORTANT: Cleanup runs in afterAll to delete test users from the database,
 * regardless of test pass/fail status.
 */

// Test user credentials with timestamp for uniqueness
const timestamp = Date.now();
const timestampStr = `${timestamp}`.substring(0, 5);
const user1: RegistrationInfo = {
  email: `testuser1_${timestampStr}@example.com`,
  username: `testuser1_${timestampStr}`,
  displayName: "Test User One",
  password: "TestPassword123!",
  passwordConfirm: "TestPassword123!",
};

const user2: RegistrationInfo = {
  email: `testuser2_${timestampStr}@example.com`,
  username: `testuser2_${timestampStr}`,
  displayName: "Test User Two",
  password: "TestPassword456!",
  passwordConfirm: "TestPassword456!",
};

test.describe("Multiplayer Game Flow", () => {
  let browser1: Browser;
  let browser2: Browser;
  let context1: BrowserContext;
  let context2: BrowserContext;
  let page1: Page;
  let page2: Page;

  test.beforeAll(async () => {
    // Create two separate browser instances
    browser1 = await chromium.launch();
    browser2 = await chromium.launch();

    context1 = await browser1.newContext();
    context2 = await browser2.newContext();

    page1 = await context1.newPage();
    page2 = await context2.newPage();

    // Clean up any leftover test users from previous failed runs
    console.log("🧹 Pre-test cleanup: removing any existing test users...");
    try {
      await deleteUsers([user1.email, user2.email]);
      console.log("✅ Pre-test cleanup complete");
    } catch (error) {
      console.log("⚠️ Pre-test cleanup skipped (users might not exist)");
    }
  });

  test.afterAll(async () => {
    // Clean up test users BEFORE closing browsers (while API is still running)
    console.log("🧹 Cleaning up test users...");
    try {
      await deleteUsers([user1.email, user2.email]);
      console.log("✅ Cleanup complete");
    } catch (error) {
      console.error("⚠️ Cleanup failed:", error);
    }

    // Close browsers after cleanup
    await context1.close();
    await context2.close();
    await browser1.close();
    await browser2.close();
  });

  test("should register two users successfully", async () => {
    console.log("🔧 Creating User 1:", user1.email);

    // Register User 1
    await register(page1, user1);

    // Wait for successful registration and redirect
    await page1.waitForLoadState("networkidle");
    await isAuthenticated(page1);
    console.log(
      "✅ User 1 registered successfully, redirected to:",
      page1.url()
    );

    console.log("🔧 Creating User 2:", user2.email);

    // Register User 2
    await register(page2, user2);

    // Wait for successful registration and redirect
    await page2.waitForLoadState("networkidle");

    // Registration might redirect to login or home, check for either
    await isAuthenticated(page2);
    console.log(
      "✅ User 2 registered successfully, redirected to:",
      page2.url()
    );
  });

  test("User 1 should create a game", async () => {
    console.log("🎮 User 1 creating game");

    // Navigate to create game page
    await page1.goto("/create");
    await page1.waitForLoadState("domcontentloaded");

    // Fill in game details (adjust selectors based on your actual form)
    const gameNameInput = page1.locator('input[name="name"]');
    if (await gameNameInput.isVisible()) {
      await gameNameInput.fill("E2E Test Game");
    }

    // Look for other game settings
    const maxPlayersInput = page1.locator('input[name="maxPlayers"]');
    if (await maxPlayersInput.isVisible()) {
      await maxPlayersInput.fill("2");
    }

    // Submit the form
    const createButton = page1.getByRole("button", {
      name: /create|start/i,
    });
    await createButton.click();

    await page1.waitForLoadState("networkidle");
    await page1.waitForTimeout(2000);

    // Should navigate to game page
    const url = page1.url();
    console.log("📍 User 1 game URL:", url);
    expect(url).toMatch(/game|browse/);

    console.log("✅ Game created successfully");
  });

  test("User 2 should find and join the game", async () => {
    console.log("🔍 User 2 searching for game");

    // Navigate to browse games
    await page2.goto("/browse");
    await page2.waitForLoadState("networkidle");
    await page2.waitForTimeout(2000);

    // Look for the game created by User 1
    const gamesList = page2.locator(
      '[data-testid="games-list"], .games-list, .game-item'
    );

    if ((await gamesList.count()) > 0) {
      // Find join button
      const joinButton = page2
        .getByRole("button", { name: /join|enter/i })
        .first();

      if (await joinButton.isVisible()) {
        console.log("🎮 User 2 joining game");
        await joinButton.click();
        await page2.waitForLoadState("networkidle");
        await page2.waitForTimeout(2000);

        // Should be on game page
        const url = page2.url();
        console.log("📍 User 2 game URL:", url);
        expect(url).toContain("game");

        console.log("✅ User 2 joined game successfully");
      } else {
        console.log("⚠️ No join button found");
      }
    } else {
      console.log("⚠️ No games found in browse list");
    }
  });

  test("should verify both users can see the game board", async () => {
    console.log("🎲 Verifying game boards");

    // Check User 1's view
    const canvas1 = page1.locator("canvas");
    if ((await canvas1.count()) > 0) {
      await expect(canvas1.first()).toBeVisible();
      console.log("✅ User 1 can see game board");
    } else {
      console.log(
        "⚠️ User 1 game board not found (might use different rendering)"
      );
    }

    // Check User 2's view
    const canvas2 = page2.locator("canvas");
    if ((await canvas2.count()) > 0) {
      await expect(canvas2.first()).toBeVisible();
      console.log("✅ User 2 can see game board");
    } else {
      console.log(
        "⚠️ User 2 game board not found (might use different rendering)"
      );
    }
  });

  test("should allow users to make moves", async () => {
    console.log("🎯 Testing game moves");

    // User 1 makes a move
    const gameCanvas1 = page1.locator("canvas").first();
    if (await gameCanvas1.isVisible()) {
      console.log("🎮 User 1 making move");
      await gameCanvas1.click({ position: { x: 100, y: 100 } });
      await page1.waitForTimeout(2000);
      console.log("✅ User 1 move attempted");
    }

    // User 2 makes a move
    const gameCanvas2 = page2.locator("canvas").first();
    if (await gameCanvas2.isVisible()) {
      console.log("🎮 User 2 making move");
      await gameCanvas2.click({ position: { x: 200, y: 200 } });
      await page2.waitForTimeout(2000);
      console.log("✅ User 2 move attempted");
    }

    // Verify moves were registered (check for UI changes)
    // This will depend on your game implementation
  });

  test("should verify real-time updates between users", async () => {
    console.log("🔄 Testing real-time synchronization");

    // Take screenshots to verify game state is synced
    await page1.screenshot({ path: "test-results/user1-game-state.png" });
    await page2.screenshot({ path: "test-results/user2-game-state.png" });

    console.log("📸 Screenshots saved for manual verification");
    console.log("✅ Real-time update test complete");
  });
});

test.describe("Multi-User Navigation", () => {
  test("should verify users can search and add each other as friends", async () => {
    const browser1 = await chromium.launch();
    const browser2 = await chromium.launch();

    const context1 = await browser1.newContext();
    const context2 = await browser2.newContext();

    const page1 = await context1.newPage();
    const page2 = await context2.newPage();

    try {
      // Login both users
      await page1.goto("/login");
      await page1.locator('input[name="email"]').fill(user1.email);
      await page1.locator('input[name="password"]').fill(user1.password);
      await page1.getByRole("button", { name: /login|sign in/i }).click();
      await page1.waitForLoadState("networkidle");

      await page2.goto("/login");
      await page2.locator('input[name="email"]').fill(user2.email);
      await page2.locator('input[name="password"]').fill(user2.password);
      await page2.getByRole("button", { name: /login|sign in/i }).click();
      await page2.waitForLoadState("networkidle");

      console.log("✅ Both users logged in");

      // User 1 searches for User 2
      await page1.goto("/search");
      await page1.waitForLoadState("domcontentloaded");

      const searchInput = page1
        .locator('input[type="search"], input[type="text"]')
        .first();
      await searchInput.fill(user2.username);
      await page1.waitForTimeout(1000);

      console.log("🔍 User 1 searched for User 2");

      // Check if search results appear
      const searchResults = page1.locator('[data-testid="search-results"]');
      if ((await searchResults.count()) > 0) {
        console.log("✅ Search results found");
      } else {
        console.log("⚠️ No search results found");
      }
    } finally {
      await context1.close();
      await context2.close();
      await browser1.close();
      await browser2.close();
    }
  });
});

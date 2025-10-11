# E2E Testing Quick Start Guide

This guide helps you get started with end-to-end testing for the Robits web application.

## Initial Setup

### 1. Install Playwright Browsers

```bash
cd apps/web
npx playwright install
```

This downloads Chromium, Firefox, and WebKit browsers needed for testing.

### 2. Verify Installation

Run the example tests to verify everything is working:

```bash
npm run test:e2e
```

## Running Tests

### Quick Commands

| Command                     | Description                          |
| --------------------------- | ------------------------------------ |
| `npm run test:e2e`          | Run all tests headless               |
| `npm run test:e2e:ui`       | Open Playwright UI (recommended)     |
| `npm run test:e2e:headed`   | Run with visible browser             |
| `npm run test:e2e:debug`    | Debug mode with Playwright Inspector |
| `npm run test:e2e:chromium` | Run only in Chromium                 |
| `npm run test:e2e:report`   | View test report                     |

### Recommended Workflow

For development, use UI mode:

```bash
npm run test:e2e:ui
```

This provides:

- Interactive test selection
- Watch mode
- Time travel debugging
- Visual test results

## Test Files Structure

```
apps/web/e2e/
├── helpers/                 # Reusable utilities
│   ├── auth.ts             # Login, logout, register
│   ├── navigation.ts       # Page navigation helpers
│   └── fixtures.ts         # Custom test fixtures
│
├── auth.spec.ts            # Authentication tests
├── example.spec.ts         # Basic smoke tests
├── game.spec.ts            # Game functionality tests
├── navigation.spec.ts      # Navigation flow tests
├── profile.spec.ts         # User profile & friends tests
├── multiplayer-game.spec.ts # Full multiplayer test (2 users, 2 browsers)
└── README.md               # Detailed documentation
```

## Understanding Test Status

### ✓ Passing Tests

These tests are working and validate core functionality:

- Home page loading
- Navigation elements
- Responsive design
- Accessibility checks

### ⊘ Skipped Tests

Many tests are marked with `test.skip()` because they require:

- Running backend API
- User authentication
- Database with test data

**To enable skipped tests:**

1. Start your API server
2. Update credentials in `helpers/fixtures.ts`
3. Remove `test.skip()` prefix
4. Run the tests

## Writing Your First Test

### 1. Create a New Test File

```typescript
// e2e/my-feature.spec.ts
import { test, expect } from "@playwright/test";

test.describe("My Feature", () => {
  test("should do something", async ({ page }) => {
    await page.goto("/");

    const button = page.getByRole("button", { name: "Click Me" });
    await button.click();

    await expect(page).toHaveURL("/success");
  });
});
```

### 2. Run Your Test

```bash
npm run test:e2e:ui
```

Select your test file and run it interactively.

### 3. Debug If Needed

```bash
npm run test:e2e:debug
```

## Common Patterns

### Navigating Pages

```typescript
await page.goto("/profile");
await page.waitForLoadState("networkidle");
```

### Finding Elements

```typescript
// ✅ Preferred: Semantic selectors
const button = page.getByRole("button", { name: /submit/i });
const input = page.getByLabel("Username");
const text = page.getByText("Welcome");

// ⚠️ Use sparingly: CSS selectors
const element = page.locator(".my-class");
```

### Assertions

```typescript
await expect(button).toBeVisible();
await expect(input).toHaveValue("test");
await expect(page).toHaveURL(/profile/);
await expect(page).toHaveTitle(/Robits/);
```

### Waiting for Elements

```typescript
// Wait for element to be visible
await page.waitForSelector("button");

// Wait for network to be idle
await page.waitForLoadState("networkidle");

// Wait for specific condition
await page.waitForFunction(() => document.title !== "Loading");
```

## Testing With Authentication

### Method 1: Using Auth Helpers

```typescript
import { login } from "./helpers/auth";

test("should access protected page", async ({ page }) => {
  await login(page, {
    username: "testuser",
    password: "password123",
  });

  await page.goto("/profile");
  // Now authenticated!
});
```

### Method 2: Using Fixtures

```typescript
import { test } from "./helpers/fixtures";

test("should access protected page", async ({ authenticatedPage }) => {
  await authenticatedPage.goto("/profile");
  // Already logged in!
});
```

## Debugging Tips

### 1. View Screenshots

Failed tests automatically save screenshots to `test-results/`:

```bash
open test-results/*/test-failed-*.png
```

### 2. Use Console Logs

```typescript
page.on("console", (msg) => console.log(msg.text()));
```

### 3. Pause Execution

```typescript
await page.pause(); // Opens Playwright Inspector
```

### 4. Take Screenshots Manually

```typescript
await page.screenshot({ path: "debug.png" });
```

## Best Practices

### ✅ Do

- Use semantic selectors (`getByRole`, `getByLabel`)
- Wait for elements to be stable
- Test user flows, not implementation details
- Keep tests independent
- Use meaningful test descriptions
- Group related tests with `describe()`

### ❌ Don't

- Use `page.waitForTimeout()` unless absolutely necessary
- Rely on brittle CSS selectors
- Make tests dependent on each other
- Test internal implementation
- Skip error handling
- Hard-code test data

## CI/CD Integration

Tests are ready for CI/CD. Example for GitHub Actions:

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright
        run: npx playwright install --with-deps

      - name: Run tests
        run: npm run test:e2e

      - name: Upload report
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

## Troubleshooting

### Tests Fail Immediately

**Problem:** Browser not installed

```bash
npx playwright install chromium
```

### Port Already in Use

**Problem:** Dev server port busy

```bash
lsof -ti:5173 | xargs kill -9
```

### Slow Tests

**Solution:** Run specific browser only

```bash
npm run test:e2e:chromium
```

### Need More Details

**Solution:** Enable verbose logging

```bash
DEBUG=pw:api npx playwright test
```

## Multiplayer Game Testing

The test suite includes a comprehensive multiplayer game test (`multiplayer-game.spec.ts`) that:

1. **Creates two test users** with unique credentials
2. **Registers both users** in the database
3. **Logs them in** on separate browser instances
4. **User 1 creates a game**
5. **User 2 joins the game**
6. **Both users play the game** together
7. **Verifies real-time synchronization**

### Running the Multiplayer Test

**Good news!** The Playwright configuration now automatically starts both the API and web servers for you.

Simply run:

```bash
cd apps/web
npx playwright test multiplayer-game.spec.ts --headed
```

Playwright will:

1. ✅ Start the API server (port 3001)
2. ✅ Start the web server (port 5173)
3. ✅ Wait for both to be ready
4. ✅ Run the tests
5. ✅ Clean up test users automatically

**Manual server startup (optional):**
If you prefer to run the servers yourself:

```bash
# Terminal 1: Start the API
cd apps/api
npm run dev

# Terminal 2: Start the web app & run tests
cd apps/web
npm run dev
# Then in another terminal:
npx playwright test multiplayer-game.spec.ts --headed
```

This test will:

- Create real users in your database
- Open two separate browser windows
- Simulate a full multiplayer game session
- Capture screenshots for verification

## Next Steps

1. **Enable skipped tests** - Set up authentication and enable protected route tests
2. **Run multiplayer test** - Test full game flow with 2 users in 2 browsers
3. **Add custom tests** - Write tests for your specific features
4. **Set up CI/CD** - Automate testing in your deployment pipeline
5. **Visual regression** - Add screenshot comparison tests
6. **Performance testing** - Measure and track page load times

## Resources

- [Full E2E Documentation](./e2e/README.md)
- [Playwright Docs](https://playwright.dev)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Test Examples](./e2e/)

## Getting Help

If you encounter issues:

1. Check the [detailed README](./e2e/README.md)
2. Review [Common Issues](./e2e/README.md#common-issues)
3. Run with `--debug` flag for more info
4. Check browser console logs in test output

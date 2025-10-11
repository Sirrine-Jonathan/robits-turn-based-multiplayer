# Playwright E2E Tests

This directory contains end-to-end tests for the Robits web application using Playwright.

## Setup

### Prerequisites

- Node.js 18+ installed
- Project dependencies installed (`npm install`)

### Install Playwright Browsers

First time setup requires installing Playwright browsers:

```bash
cd apps/web
npx playwright install
```

Or install specific browsers:

```bash
npx playwright install chromium
npx playwright install firefox
npx playwright install webkit
```

## Running Tests

### Run all tests

```bash
npm run test:e2e
```

### Run tests in UI mode (recommended for development)

```bash
npm run test:e2e:ui
```

### Run tests in headed mode (see browser)

```bash
npm run test:e2e:headed
```

### Run tests in debug mode

```bash
npm run test:e2e:debug
```

### Run tests in specific browser

```bash
npm run test:e2e:chromium
```

Or specify other projects:

```bash
npx playwright test --project=firefox
npx playwright test --project=webkit
npx playwright test --project="Mobile Chrome"
```

### View test report

```bash
npm run test:e2e:report
```

## Test Structure

```
e2e/
├── helpers/                 # Test utilities and helpers
│   ├── auth.ts              # Authentication helpers
│   ├── navigation.ts        # Navigation utilities
│   └── fixtures.ts          # Custom Playwright fixtures
├── auth.spec.ts             # Authentication flow tests
├── example.spec.ts          # Basic example tests
├── game.spec.ts             # Game feature tests
├── navigation.spec.ts       # Navigation tests
├── profile.spec.ts          # Profile and friends tests
├── multiplayer-game.spec.ts # Full multiplayer game test (2 users, 2 browsers)
└── README.md                # This file
```

## Test Helpers

### Authentication Helpers (`helpers/auth.ts`)

```typescript
import { login, logout, register } from "./helpers/auth";

// Login
await login(page, { username: "testuser", password: "password123" });

// Register
await register(page, {
  username: "newuser",
  email: "new@example.com",
  password: "password123",
});

// Logout
await logout(page);
```

### Navigation Helpers (`helpers/navigation.ts`)

```typescript
import { navigateTo, clickNavLink, expectURL } from "./helpers/navigation";

// Navigate to a page
await navigateTo(page, "/profile");

// Click a navigation link
await clickNavLink(page, "Profile");

// Verify URL
await expectURL(page, /profile/);
```

### Fixtures (`helpers/fixtures.ts`)

```typescript
import { test, expect } from "./helpers/fixtures";

// Use authenticated page fixture
test("should access protected page", async ({ authenticatedPage }) => {
  await authenticatedPage.goto("/profile");
  // User is already logged in
});
```

## Configuration

Tests are configured in `playwright.config.ts`. Key settings:

- **Base URL**: `http://localhost:5173` (Vite dev server)
- **Timeout**: 30 seconds per test
- **Retries**: 2 on CI, 0 locally
- **Browsers**: Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari
- **Automatic Server Startup**: 🎉 Automatically starts both API (port 3001) and web server (port 5173) before tests

## Writing Tests

### Basic Test Structure

```typescript
import { test, expect } from "@playwright/test";

test.describe("Feature Name", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should do something", async ({ page }) => {
    // Your test code here
    const button = page.getByRole("button", { name: /click me/i });
    await button.click();
    await expect(page).toHaveURL(/success/);
  });
});
```

### Best Practices

1. **Use semantic selectors**: Prefer `getByRole`, `getByLabel`, `getByText` over CSS selectors
2. **Wait for stability**: Use `waitForLoadState` and explicit waits
3. **Test user flows**: Test complete user journeys, not just individual actions
4. **Use test.skip**: Skip tests that require authentication or specific setup
5. **Organize tests**: Group related tests using `test.describe`
6. **Clean up**: Use `beforeEach` and `afterEach` for setup/teardown
7. **Assertions**: Always include meaningful assertions

### Authentication Tests

Many tests are marked with `test.skip()` because they require a running backend with authentication. To enable these tests:

1. Ensure your backend API is running
2. Update test credentials in `helpers/fixtures.ts`
3. Remove `test.skip()` from the tests
4. Run the tests

## Debugging

### Debug mode

```bash
npm run test:e2e:debug
```

This opens the Playwright Inspector where you can:

- Step through tests
- Pause execution
- See action logs
- Take screenshots

### Screenshots and Videos

Tests automatically capture:

- Screenshots on failure
- Videos on failure
- Traces on first retry

Find these in `test-results/` directory.

### Console logs

View browser console logs in test output:

```typescript
page.on("console", (msg) => console.log(msg.text()));
```

## CI/CD Integration

Tests are configured to run in CI with:

- Single worker (no parallel execution)
- 2 retry attempts
- Fail if `test.only` is found
- HTML report generation

Example GitHub Actions workflow:

```yaml
- name: Install dependencies
  run: npm ci

- name: Install Playwright browsers
  run: npx playwright install --with-deps

- name: Run E2E tests
  run: npm run test:e2e

- name: Upload test report
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: playwright-report/
```

## Common Issues

### Port already in use

If tests fail because port 5173 is in use:

```bash
# Kill the process using the port
lsof -ti:5173 | xargs kill -9
```

### Browser not installed

```bash
npx playwright install chromium
```

### Tests timeout

Increase timeout in `playwright.config.ts`:

```typescript
use: {
  actionTimeout: 30000, // 30 seconds
}
```

### Network issues

Tests require the dev server to be running. Check that:

- `npm run dev` works
- Port 5173 is accessible
- No firewall blocking localhost

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Selectors](https://playwright.dev/docs/selectors)
- [Assertions](https://playwright.dev/docs/test-assertions)

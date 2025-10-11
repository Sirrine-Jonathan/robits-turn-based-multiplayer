import { Page } from "@playwright/test";

/**
 * Cleanup utilities for test data
 */

interface CleanupOptions {
  apiUrl?: string;
}

/**
 * Delete a user from the database using the API
 * This is called in afterAll hooks to ensure test users are cleaned up
 */
export async function deleteUser(
  email: string,
  options: CleanupOptions = {}
): Promise<void> {
  const apiUrl =
    options.apiUrl || process.env.VITE_API_URL || "http://localhost:3005";

  try {
    const response = await fetch(`${apiUrl}/api/test/delete-user`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    if (response.ok) {
      console.log(`✅ Cleaned up test user: ${email}`);
    } else {
      console.warn(`⚠️ Failed to delete user ${email}: ${response.statusText}`);
    }
  } catch (error) {
    console.warn(`⚠️ Error deleting user ${email}:`, error);
  }
}

/**
 * Delete multiple users from the database
 */
export async function deleteUsers(
  emails: string[],
  options: CleanupOptions = {}
): Promise<void> {
  console.log(`🧹 Cleaning up ${emails.length} test user(s)...`);

  for (const email of emails) {
    await deleteUser(email, options);
  }

  console.log("✅ Cleanup complete");
}

/**
 * Delete user by making an authenticated API call
 * This requires admin privileges or the user's own token
 */
export async function deleteUserWithAuth(
  page: Page,
  email: string,
  token: string,
  options: CleanupOptions = {}
): Promise<void> {
  const apiUrl =
    options.apiUrl || process.env.VITE_API_URL || "http://localhost:3005";

  try {
    const response = await page.request.delete(
      `${apiUrl}/api/test/delete-user`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        data: { email },
      }
    );

    if (response.ok()) {
      console.log(`✅ Cleaned up test user: ${email}`);
    } else {
      console.warn(`⚠️ Failed to delete user ${email}`);
    }
  } catch (error) {
    console.warn(`⚠️ Error deleting user ${email}:`, error);
  }
}

/**
 * Clean up test data using direct database access (requires Prisma client)
 * This is a fallback when API cleanup isn't available
 */
export async function cleanupTestUsersDirectly(
  emails: string[]
): Promise<void> {
  try {
    // This would require importing Prisma client in the test environment
    // For now, we'll document this as an option
    console.log(
      "Direct database cleanup not implemented - use API cleanup instead"
    );
  } catch (error) {
    console.warn("Error in direct database cleanup:", error);
  }
}

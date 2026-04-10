import { test, expect } from '@playwright/test';

test.describe('Tactical Security: RBAC Verification', () => {
  // These tests assume the global setup logged in as an ADMIN.
  // To test a MEMBER's restriction, we would need a separate setup or local login.
  
  test('Admin should have full access to Team Sector', async ({ page }) => {
    await page.goto('/dashboard/team');
    
    // Check for "Tactical Operations: Personnel" header
    await expect(page.getByText('Tactical Operations: Personnel')).toBeVisible();
    await expect(page.url()).toContain('/dashboard/team');
  });

  test('Privacy Check: Direct link to unassigned dashboard should redirect if unauthorized', async ({ page, context }) => {
    // We can clear cookies to test unauthenticated redirect
    await context.clearCookies();
    await page.goto('/dashboard/team');
    
    // Should be pushed back to login
    await page.waitForURL('/login');
    await expect(page.url()).toContain('/login');
  });
});

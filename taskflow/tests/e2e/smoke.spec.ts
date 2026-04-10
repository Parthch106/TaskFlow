import { test, expect } from '@playwright/test';

const ROUTES = [
  { path: '/dashboard', label: 'Overview' },
  { path: '/dashboard/projects', label: 'Projects' },
  { path: '/dashboard/tasks', label: 'Tasks' },
  { path: '/dashboard/ai-assistant', label: 'AI Assistant' },
  { path: '/dashboard/feedback', label: 'Feedback' },
  { path: '/dashboard/monitoring', label: 'Monitoring' },
  { path: '/dashboard/settings', label: 'Settings' },
  { path: '/dashboard/team', label: 'Team' },
];

test.describe('Ultimate Resilient Smoke Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    
    // Check if we are already logged in
    if (page.url().includes('/dashboard')) return;

    // Wait for hydration (Reduces click failures in cold Next.js builds)
    await page.waitForTimeout(2000);

    await page.getByPlaceholder('name@company.com').fill('manager@taskflow.dev');
    await page.getByPlaceholder('••••••••').fill('TaskFlow2026!');
    
    // Trigger dispatch
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    // Polling URL check instead of specific event listener
    await page.waitForFunction(() => window.location.pathname.includes('/dashboard'), { timeout: 90000 });
  });

  for (const route of ROUTES) {
    test(`Verification: ${route.path}`, async ({ page }) => {
      // Small buffer for Turbopack rendering
      await page.waitForTimeout(1000);
      await page.goto(route.path);
      
      // Verify Dashboard Shell (Sidebar + Branding)
      await expect(page.getByText('TaskFlow').first()).toBeVisible({ timeout: 15000 });
      
      // Verify Route-specific Breadcrumb text (The last segment of the path)
      const segments = route.path.split('/').filter(Boolean);
      const lastSegment = segments[segments.length - 1];
      const breadcrumbText = lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1).replace(/-/g, ' ');
      
      await expect(page.getByRole('link', { name: breadcrumbText }).first()).toBeVisible({ timeout: 15000 });


      // Ensure system integrity
      const bodyText = await page.innerText('body');
      expect(bodyText).not.toContain('Auth Failure');
      expect(bodyText).not.toContain('500: Internal Server Error');
    });
  }
});

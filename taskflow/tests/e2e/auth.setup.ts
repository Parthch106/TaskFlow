import { test as setup, expect } from '@playwright/test';
import path from 'path';

const authFile = path.join(__dirname, '../../playwright/.auth/user.json');

setup('authenticate', async ({ page }) => {
  // Navigate to login
  await page.goto('/login');

  // Fill credentials
  await page.getByPlaceholder('name@company.com').fill('manager@taskflow.dev');
  await page.getByPlaceholder('••••••••').fill('TaskFlow2026!');

  
  // Submit
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Wait for dashboard redirect with resilient regex matching
  await page.waitForURL(/\/dashboard/, { timeout: 90000 });
  await expect(page.getByText(/Mission Overview/i)).toBeVisible();



  // Save storage state
  await page.context().storageState({ path: authFile });
});

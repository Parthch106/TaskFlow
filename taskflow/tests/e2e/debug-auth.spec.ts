import { test, expect } from '@playwright/test';

test('DEBUG: Authentication Screenshots', async ({ page }) => {
  await page.goto('/login');
  await page.screenshot({ path: 'test-results/debug-login-loaded.png' });

  await page.getByPlaceholder('name@company.com').fill('manager@taskflow.dev');
  await page.getByPlaceholder('••••••••').fill('TaskFlow2026!');
  await page.screenshot({ path: 'test-results/debug-login-filled.png' });
  
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Wait for 10 seconds and check state
  await page.waitForTimeout(10000);
  await page.screenshot({ path: 'test-results/debug-login-after-click.png' });
  
  // Check URL
  console.log('FINAL URL:', page.url());
  const bodyText = await page.innerText('body');
  console.log('BODY CONTAINS ERROR:', bodyText.includes('Auth Failure') || bodyText.includes('Error'));
});

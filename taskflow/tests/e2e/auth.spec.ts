import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('redirects to login when not authenticated', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/.*\/login/)
  })

  test('shows error for wrong credentials', async ({ page }) => {
    await page.goto('/login')
    await page.fill('[name=email]', 'wrong@example.com')
    await page.fill('[name=password]', 'wrongpass')
    await page.click('button[type=submit]')
    await expect(page.locator('text=Invalid login credentials')).toBeVisible()
  })
})

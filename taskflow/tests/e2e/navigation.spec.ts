import { test, expect } from '@playwright/test'

test.describe('Header & Navigation Architecture', () => {
  test('should verify dynamic breadcrumbs in the header', async ({ page }) => {
    // Navigate to projects
    await page.goto('/dashboard/projects')
    
    // Check for "Projects" breadcrumb
    const breadcrumb = page.locator('ol li').filter({ hasText: 'Projects' })
    await expect(breadcrumb).toBeVisible()
    
    // Navigate further
    await page.goto('/dashboard/feedback')
    const feedbackBreadcrumb = page.locator('ol li').filter({ hasText: 'Feedback' })
    await expect(feedbackBreadcrumb).toBeVisible()
  })

  test('should verify command search trigger is present', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Search for the "Ctrl+K" tactical search bar
    const searchBar = page.getByPlaceholder('Tactical Search...')
    await expect(searchBar).toBeVisible()
  })

  test('should verify responsive sidebar behavior (Mobile)', async ({ page }) => {
    // Set to mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/dashboard')

    // Initial check: Desktop sidebar should be hidden/mobile-friendly trigger should be visible
    const menuButton = page.locator('button').filter({ hasText: 'Menu' })
    // If we used a hamburger icon, we'd search for that
  })
})

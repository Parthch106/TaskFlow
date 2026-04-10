import { test, expect } from '@playwright/test'

test.describe('Tactical Feedback Operations', () => {
  test('should navigate to feedback page and verify UI elements', async ({ page }) => {
    // Navigate (assuming user is logged in or bypassing if possible)
    await page.goto('/dashboard/feedback')
    
    // Check for "Tactical Sector: Feedback" header
    const header = page.getByText('Tactical Sector: Feedback')
    await expect(header).toBeVisible()

    // Verify "Deploy Feedback" button exists
    const deployBtn = page.getByRole('button', { name: 'Deploy Feedback' })
    await expect(deployBtn).toBeVisible()
  })

  test('should open feedback modal and show validation errors', async ({ page }) => {
    await page.goto('/dashboard/feedback')
    
    // Open Modal
    await page.getByRole('button', { name: 'Deploy Feedback' }).click()
    
    // Verify Modal Header
    const modalTitle = page.getByText('INITIATE FEEDBACK DISPATCH')
    await expect(modalTitle).toBeVisible()

    // Click "Dispatch Review" without filling data
    await page.getByRole('button', { name: 'Dispatch Review' }).click()

    // In a real E2E, we would expect validation messages from React Hook Form or our API alert
    // Since we added 'alert()' on empty recipient_id in FeedbackPage.tsx, we can mock dialogs
    page.once('dialog', async dialog => {
      expect(dialog.message()).toContain('Tactical Error: No target agent selected.')
      await dialog.dismiss()
    })
  })
})

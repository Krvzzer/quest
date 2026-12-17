
import { test, expect } from '@playwright/test'

test('Nippon Quest carga correctamente', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('body')).toBeVisible()
  await expect(page.locator('#root')).toBeVisible()
})

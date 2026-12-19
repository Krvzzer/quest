import { expect, test } from '@playwright/test'

test('dashboard opens and the learning flow can start and end a session', async ({ page, isMobile }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: '¡Bienvenido de nuevo!' })).toBeVisible()

  if (isMobile) {
    await page.getByRole('button', { name: 'Abrir menú de navegación' }).click()
    await page.getByRole('button', { name: 'Aprender' }).click()
  } else {
    await page.getByRole('button', { name: 'Aprender' }).click()
  }

  await expect(page.getByRole('heading', { name: 'Aprender' })).toBeVisible()
  await page.getByRole('button', { name: 'Practicar mundo' }).first().click()
  await expect(page.getByRole('heading', { name: 'Práctica japonesa' })).toBeVisible()

  await page.getByRole('button', { name: 'Terminar' }).click()
  await expect(page.getByRole('heading', { name: 'Sesión terminada' })).toBeVisible()
  await page.getByRole('button', { name: 'Volver al inicio' }).click()
  await expect(page.getByRole('heading', { name: '¡Bienvenido de nuevo!' })).toBeVisible()
})

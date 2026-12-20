import { expect, test } from '@playwright/test'

async function openSection(page: import('@playwright/test').Page, isMobile: boolean, label: string) {
  if (isMobile) {
    await page.getByRole('button', { name: 'Abrir menú de navegación' }).click()
  }
  await page.getByRole('button', { name: label, exact: true }).click()
}

test('dashboard navigation, world activity selection, library search, and progress page work', async ({ page, isMobile }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '¡Bienvenido de nuevo!' })).toBeVisible()

  await openSection(page, isMobile, 'Aprender')
  await expect(page.getByRole('heading', { name: 'Aprender' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Practicar mundo' }).first()).toBeEnabled()
  await expect(page.getByRole('region', { name: 'Mundos disponibles' })).toBeVisible()
  await expect(page.getByText('Disponible', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Bloqueado', { exact: true })).toHaveCount(0)

  await page.getByRole('button', { name: 'Practicar mundo' }).first().click()
  await expect(page.getByRole('region', { name: 'Seleccionar actividad' }).getByRole('heading', { name: 'Hiragana' })).toBeVisible()
  await expect(page.getByText('Elegí cómo querés practicar.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Construcción/ })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Mundos disponibles' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Práctica japonesa' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Volver a mundos' }).click()
  await expect(page.getByRole('region', { name: 'Mundos disponibles' })).toBeVisible()

  await openSection(page, isMobile, 'Biblioteca')
  await expect(page.getByRole('heading', { name: 'Biblioteca' })).toBeVisible()
  const search = page.getByRole('textbox', { name: 'Buscar en la biblioteca' })
  await search.fill('nq-e2e-no-match-48291')
  await expect(page.getByText('No encontré coincidencias.')).toBeVisible()
  await search.fill('')

  await openSection(page, isMobile, 'Progreso')
  await expect(page.getByRole('heading', { name: 'Progreso' })).toBeVisible()
  await expect(page.getByText('Datos guardados por el motor de Nippon Quest.')).toBeVisible()
})

test('selected activity starts a world-specific session and answered controls are disabled', async ({ page, isMobile }) => {
  await page.goto('/')
  await openSection(page, isMobile, 'Aprender')
  await page.getByRole('button', { name: 'Practicar mundo' }).first().click()
  await page.getByRole('button', { name: /Construcción/ }).click()

  await expect(page.getByRole('heading', { name: 'Práctica japonesa' })).toBeVisible()
  await expect(page.getByText('Construcción', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Borrar', exact: true })).toBeVisible()
  await page.locator('article').last().getByRole('button').first().click()
  await page.getByRole('button', { name: 'Comprobar', exact: true }).click()

  await expect(page.getByText(/¡Correcto!|No exactamente\./)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Borrar', exact: true })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Comprobar', exact: true })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Continuar', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Continuar', exact: true }).click()

  await page.getByRole('button', { name: 'Terminar', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Sesión terminada' })).toBeVisible()
  await page.getByRole('button', { name: 'Volver al inicio' }).click()
  await expect(page.getByRole('heading', { name: '¡Bienvenido de nuevo!' })).toBeVisible()
})

test('Library shows natural kanji with hiragana readings and switches register per card', async ({ page, isMobile }) => {
  await page.goto('/')
  await openSection(page, isMobile, 'Biblioteca')

  const search = page.getByRole('textbox', { name: 'Buscar en la biblioteca' })
  await search.fill('げんき')

  const register = page.getByRole('group', { name: 'Registro de 元気ですか？' })
  await expect(register).toBeVisible()
  await expect(register.getByRole('button', { name: 'Amable' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('元気ですか？', { exact: true })).toBeVisible()
  await expect(page.getByText('げんきですか？', { exact: true })).toBeVisible()
  const flipTrack = page.locator('[class*="perspective"]').locator('div[class*="transform-style"]')
  await expect(flipTrack).toHaveClass(/rotateY\(180deg\)/)

  await register.getByRole('button', { name: 'Cotidiano' }).click()
  await expect(flipTrack).not.toHaveClass(/rotateY\(180deg\)/)
  await expect(register.getByRole('button', { name: 'Cotidiano' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('元気？', { exact: true })).toBeVisible()
  await expect(page.getByText('げんき？', { exact: true })).toBeVisible()

  await register.getByRole('button', { name: 'Amable' }).click()
  await expect(page.getByText('元気ですか？', { exact: true })).toBeVisible()

  await search.fill('ます')
  const thanksRegister = page.getByRole('group', { name: 'Registro de ありがとうございます。' })
  const morningRegister = page.getByRole('group', { name: 'Registro de おはようございます。' })
  await expect(thanksRegister).toBeVisible()
  await expect(morningRegister).toBeVisible()
  await thanksRegister.getByRole('button', { name: 'Cotidiano' }).click()
  await expect(thanksRegister.getByRole('button', { name: 'Cotidiano' })).toHaveAttribute('aria-pressed', 'true')
  await expect(morningRegister.getByRole('button', { name: 'Amable' })).toHaveAttribute('aria-pressed', 'true')

  await search.fill('みず')
  await expect(page.getByText('水', { exact: true })).toBeVisible()
  await expect(page.getByText('みず', { exact: true })).toBeVisible()
  await expect(page.getByRole('group', { name: /Registro de/ })).toHaveCount(0)

  await search.fill('nihon')
  await expect(page.getByText('日本', { exact: true })).toBeVisible()
  await expect(page.getByText('にほん', { exact: true })).toBeVisible()
})

test('Library browsing is available without search and loads the next page progressively', async ({ page, isMobile }) => {
  await page.goto('/')
  await openSection(page, isMobile, 'Biblioteca')

  const search = page.getByRole('textbox', { name: 'Buscar en la biblioteca' })
  await expect(search).toHaveValue('')
  await expect(page.getByText(/entradas · 48 visibles/)).toBeVisible()
  await expect(page.locator('section[aria-label="Kana"] article').first()).toBeVisible()
  await expect(page.locator('section[aria-label="Vocabulario y otros contenidos"] article').first()).toBeVisible()

  const loadMore = page.getByRole('button', { name: /Cargar 48 más/ })
  await expect(loadMore).toBeVisible()
  await loadMore.click()
  await expect(page.getByText(/entradas · 96 visibles/)).toBeVisible()

  await search.fill('みず')
  await expect(page.getByText('水', { exact: true })).toBeVisible()
  await expect(page.getByRole('group', { name: /Registro de/ })).toHaveCount(0)
})


test('Library kana are grouped into the four script families', async ({ page, isMobile }) => {
  await page.goto('/')
  await openSection(page, isMobile, 'Biblioteca')

  for (let pageNumber = 0; pageNumber < 4; pageNumber += 1) {
    const loadMore = page.getByRole('button', { name: /Cargar 48 más/ })
    if (await loadMore.count()) await loadMore.click()
  }

  for (const family of ['Hiragana', 'Dakuten', 'Combinaciones', 'Katakana']) {
    await expect(page.getByRole('heading', { name: family, exact: true })).toBeVisible()
    await expect(page.getByRole('region', { name: family }).locator('article').first()).toBeVisible()
  }
})


test('Survival timer ends the session when real session time expires', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: /Supervivencia/ }).click()
  await expect(page.getByRole('timer')).toContainText('1:00')
  await page.clock.fastForward(59_000)
  await expect(page.getByRole('timer')).toContainText('0:01')
  await page.clock.fastForward(1_200)
  await expect(page.getByRole('heading', { name: 'Sesión terminada' })).toBeVisible()
})

test('legacy answer streak migrates without loss and exports as v3', async ({ page }) => {
  await page.addInitScript(() => {
    const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000)
    localStorage.setItem('nippon:v1', JSON.stringify({
      v: 2, open: { 2: 1 }, hist: [today - 2, today - 1, today].map(d => ({ d, m: 'quick', n: 10, ok: 8 })),
      xp: 240, tot: 30, ok: 24, streak: 9, best: 12, items: { 'あ': { s: 4, ok: 8, ko: 1 } },
      conf: {}, ach: {}, day: {}, exams: 0, bestExam: 0, seeded: true, migrated: true
    }))
  })
  await page.goto('/')
  const result = await page.evaluate(async () => {
    const saved = JSON.parse(localStorage.getItem('nippon:v1') || '{}')
    const store = await import('/js/store.js')
    const exported = JSON.parse(store.exportData())
    return { saved, exported }
  })
  expect(result.saved.v).toBe(3)
  expect(result.saved.streak).toBe(9)
  expect(result.saved.best).toBe(12)
  expect(result.saved.dailyStreak).toBe(3)
  expect(result.saved.items['あ'].s).toBe(4)
  expect(result.exported.v).toBe(3)
  expect(result.exported.data.streak).toBe(9)
  expect(result.exported.data.dailyStreak).toBe(3)
})

test('progress distinguishes active-day streak from answer streak on compact mobile cards', async ({ page, isMobile }) => {
  await page.goto('/')
  await openSection(page, isMobile, 'Progreso')
  await expect(page.getByText('Días activos consecutivos')).toBeVisible()
  await expect(page.getByText('Racha de aciertos actual')).toBeVisible()
  if (isMobile) {
    const progress = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Progreso' }) }).first()
    await expect(progress.locator('article').nth(1)).toBeVisible()
  }
})

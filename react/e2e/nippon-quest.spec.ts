import { expect, test } from '@playwright/test'
import { WORLDS } from '../../js/data.js'

async function openSection(page: import('@playwright/test').Page, isMobile: boolean, label: string) {
  if (isMobile) {
    await page.getByRole('button', { name: 'Abrir menú de navegación' }).click()
  }
  await page.getByRole('button', { name: label, exact: true }).click()
}

test('dashboard navigation, world activity selection, library search, and progress page work', async ({ page, isMobile }) => {
  const buildAssets: Array<{ path: string; status: number }> = [];
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/quest/assets/') && /\.(?:js|css)$/.test(url.pathname)) {
      buildAssets.push({ path: url.pathname, status: response.status() });
    }
  });
  await page.goto('./')
  expect(new URL(page.url()).pathname).toBe('/quest/')
  const entryAssets = await page.locator('script[src], link[rel="stylesheet"][href]').evaluateAll(elements =>
    elements.map(element => {
      const raw = element instanceof HTMLScriptElement ? element.src : (element as HTMLLinkElement).href;
      return new URL(raw, document.baseURI).pathname;
    }),
  );
  expect(entryAssets.length).toBeGreaterThan(0);
  expect(entryAssets.every(path => path.startsWith('/quest/assets/'))).toBeTruthy();
  expect(buildAssets.length).toBeGreaterThanOrEqual(2);
  expect(buildAssets.every(asset => asset.status === 200)).toBeTruthy();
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
  await page.goto('./')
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
  await page.goto('./')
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
  await page.goto('./')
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
  await page.goto('./')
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


test('Survival uses a progressive per-question window and ends the session when time expires', async ({ page }) => {
  await page.clock.install()
  await page.goto('./')
  await page.getByRole('button', { name: /Supervivencia/ }).click()
  const timer = page.getByRole('timer')
  await expect(timer).toContainText('0:12')
  await expect(timer).toHaveAttribute('data-window-ms', '12000')
  await page.clock.fastForward(12_100)
  await expect(page.getByRole('heading', { name: 'Sesión terminada' })).toBeVisible()
})

test('legacy answer streak migrates without losing saved progress', async ({ page }) => {
  await page.addInitScript(() => {
    const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000)
    localStorage.setItem('nippon:v1', JSON.stringify({
      v: 2, open: { 2: 1 }, hist: [today - 2, today - 1, today].map(d => ({ d, m: 'quick', n: 10, ok: 8 })),
      xp: 240, tot: 30, ok: 24, streak: 9, best: 12, items: { 'あ': { s: 4, ok: 8, ko: 1 } },
      conf: {}, ach: {}, day: {}, exams: 0, bestExam: 0, seeded: true, migrated: true
    }))
  })
  await page.goto('./')
  const result = await page.evaluate(() => JSON.parse(localStorage.getItem('nippon:v1') || '{}'))
  expect(result.v).toBe(3)
  expect(result.streak).toBe(9)
  expect(result.dailyStreak).toBe(3)
  expect(result.items['あ'].s).toBe(4)
  await page.getByRole('button', { name: /Entrenar/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Práctica japonesa' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('nippon:v1') || '{}').streak)).toBe(0)
})

test('progress distinguishes active-day streak from answer streak on compact mobile cards', async ({ page, isMobile }) => {
  await page.goto('./')
  await openSection(page, isMobile, 'Progreso')
  await expect(page.getByText('Días activos consecutivos')).toBeVisible()
  await expect(page.getByText('Racha de aciertos actual')).toBeVisible()
  if (isMobile) {
    const progress = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Progreso' }) }).first()
    await expect(progress.locator('article').nth(1)).toBeVisible()
  }
})


const avatarSvg = (fill: string) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="${fill}"/><circle cx="48" cy="48" r="24" fill="#F5ECDA"/></svg>`
)

async function openProfile(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: /^Perfil de/ }).click()
}

async function chooseAvatarImage(page: import('@playwright/test').Page, name: string, fill: string) {
  await openProfile(page)
  await page.getByRole('button', { name: 'Elegir imagen del dispositivo' }).click()
  await page.locator('input[aria-label="Elegir imagen de perfil"]').setInputFiles({
    name,
    mimeType: 'image/svg+xml',
    buffer: avatarSvg(fill),
  })
  return page.getByRole('dialog', { name: 'Ajustar imagen' })
}

test('avatar accepts device images, crops, persists, replaces, and restores initials without touching progress', async ({ page }) => {
  await page.goto('./')
  await expect.poll(() => page.evaluate(() => localStorage.getItem('nippon:v1'))).not.toBeNull()
  const progressBefore = await page.evaluate(() => localStorage.getItem('nippon:v1'))

  const firstDialog = await chooseAvatarImage(page, 'ilustracion-descargada.svg', '#C87996')
  await expect(firstDialog.getByRole('img', { name: 'Vista previa del recorte circular' })).toBeVisible()
  const cropControls = firstDialog.locator('input[type="range"]')
  for (const index of [0, 1, 2]) {
    const control = cropControls.nth(index)
    await control.focus()
    await control.press('ArrowRight')
  }
  await firstDialog.getByRole('button', { name: 'Guardar avatar' }).click()

  await expect.poll(() => page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toContain('data:image/jpeg')
  const firstImage = await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))
  await expect(page.getByRole('button', { name: /^Perfil de/ }).locator('img')).toBeVisible()

  await page.reload()
  await expect(page.getByRole('button', { name: /^Perfil de/ }).locator('img')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toBe(firstImage)

  const secondDialog = await chooseAvatarImage(page, 'captura-de-pantalla.svg', '#95BE72')
  await expect(secondDialog.getByRole('img', { name: 'Vista previa del recorte circular' })).toBeVisible()
  await secondDialog.getByRole('button', { name: 'Guardar avatar' }).click()
  await expect.poll(() => page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).not.toBe(firstImage)
  const secondImage = await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))
  expect(secondImage).toContain('data:image/jpeg')

  await page.reload()
  await expect(page.getByRole('button', { name: /^Perfil de/ }).locator('img')).toBeVisible()
  await openProfile(page)
  await page.getByRole('button', { name: 'Restaurar iniciales' }).click()
  await expect(page.getByRole('button', { name: /^Perfil de/ }).locator('img')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Perfil de/ })).toContainText('E')
  expect(await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toBeNull()
  expect(await page.evaluate(() => localStorage.getItem('nippon:v1'))).toBe(progressBefore)
})

test('avatar cancellation, invalid files, and storage failures preserve the previous image', async ({ page }) => {
  await page.goto('./')
  const firstDialog = await chooseAvatarImage(page, 'avatar-original.svg', '#8298C4')
  await firstDialog.getByRole('button', { name: 'Guardar avatar' }).click()
  await expect.poll(() => page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toContain('data:image/jpeg')
  const original = await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))

  const canceledDialog = await chooseAvatarImage(page, 'seleccion-cancelada.svg', '#D98DAF')
  await canceledDialog.getByRole('button', { name: 'Cancelar', exact: true }).last().click()
  expect(await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toBe(original)

  await openProfile(page)
  await page.locator('input[aria-label="Elegir imagen de perfil"]').evaluate((input) => {
    input.dispatchEvent(new Event('cancel'))
  })
  expect(await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toBe(original)

  await page.getByRole('button', { name: 'Elegir imagen del dispositivo' }).click()
  await page.locator('input[aria-label="Elegir imagen de perfil"]').setInputFiles({
    name: 'no-es-imagen.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('contenido no válido'),
  })
  await expect(page.getByRole('status')).toContainText('Elige un archivo de imagen.')
  expect(await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toBe(original)

  await page.locator('input[aria-label="Elegir imagen de perfil"]').setInputFiles({
    name: 'imagen-corrupta.png',
    mimeType: 'image/png',
    buffer: Buffer.from('esto no es un PNG'),
  })
  await expect(page.getByRole('status')).toContainText('No se pudo abrir esta imagen')
  expect(await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toBe(original)

  await page.evaluate(() => {
    FileReader.prototype.readAsDataURL = function () {
      queueMicrotask(() => this.dispatchEvent(new ProgressEvent('error')))
    }
  })
  await page.getByRole('button', { name: 'Elegir imagen del dispositivo' }).click()
  await page.locator('input[aria-label="Elegir imagen de perfil"]').setInputFiles({
    name: 'lectura-fallida.png',
    mimeType: 'image/png',
    buffer: Buffer.from('archivo de prueba'),
  })
  await expect(page.getByRole('status')).toContainText('No se pudo abrir la imagen')
  expect(await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toBe(original)
  await page.reload()
  await openProfile(page)

  await page.getByRole('button', { name: 'Elegir imagen del dispositivo' }).click()
  await page.locator('input[aria-label="Elegir imagen de perfil"]').setInputFiles({
    name: 'avatar-nuevo.svg',
    mimeType: 'image/svg+xml',
    buffer: avatarSvg('#D6BD8A'),
  })
  const replacementDialog = page.getByRole('dialog', { name: 'Ajustar imagen' })
  await expect(replacementDialog).toBeVisible()
  await page.evaluate(() => {
    const originalSetItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'nippon-quest-profile-image-v1') {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      }
      return originalSetItem.call(this, key, value)
    }
  })
  await replacementDialog.getByRole('button', { name: 'Guardar avatar' }).click()
  await expect(replacementDialog.getByRole('status')).toContainText('Tu avatar anterior sigue intacto')
  expect(await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toBe(original)

  await page.reload()
  await expect(page.getByRole('button', { name: /^Perfil de/ }).locator('img')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('nippon-quest-profile-image-v1'))).toBe(original)
})


// Survival helpers use only the visible question and the shared curriculum.
// They never inspect React state or call engine methods to manufacture answers.
const curriculumItems = WORLDS.flatMap((world) => world.items);

async function answerSurvivalQuestion(
  page: import("@playwright/test").Page,
  correct = true,
) {
  const card = page.locator("article").last();
  const prompt = (await card.locator("div.my-6").innerText()).trim();
  const instruction = (await card.locator("p").first().innerText()).trim();

  if (instruction.startsWith("Ordená las sílabas")) {
    const item = curriculumItems.find(
      (candidate) => candidate.kind === "word" &&
        candidate.es === prompt &&
        instruction.includes(candidate.r[0]),
    );
    expect(item, "build question must resolve to a real curriculum word").toBeTruthy();
    const syllables = correct ? item!.syl : [...item!.syl].reverse();
    for (const syllable of syllables) {
      await card.getByRole("button", { name: syllable, exact: true }).first().click();
    }
    await card.getByRole("button", { name: "Comprobar", exact: true }).click();
  } else if (instruction === "Escribí la lectura en romaji") {
    const syllables = Array.from(prompt);
    const answer = syllables.map((character) =>
      curriculumItems.find((candidate) => candidate.kind === "kana" && candidate.jp === character)?.r[0] ?? "",
    ).join("");
    expect(answer, "reading question must resolve through real kana curriculum entries").not.toBe("");
    await card.getByRole("textbox").fill(correct ? answer : "nq-e2e-invalid");
    await card.getByRole("button", { name: "Comprobar", exact: true }).click();
  } else {
    let expectedLabel: string;
    if (instruction === "¿Cuál de estos es?") {
      const item = curriculumItems.find((candidate) => candidate.r?.[0] === prompt);
      expect(item, "combat question must resolve to a real curriculum entry").toBeTruthy();
      expectedLabel = item!.jp;
    } else {
      const item = curriculumItems.find((candidate) => candidate.jp === prompt);
      expect(item, "choice question must resolve to a real curriculum entry").toBeTruthy();
      expectedLabel = instruction === "¿Qué significa?" ? item!.es : item!.r[0];
    }

    const optionButtons = card.getByRole("button");
    const labels = (await optionButtons.allTextContents()).map((label) => label.trim());
    const selectedLabel = correct
      ? expectedLabel
      : labels.find((label) => label && label !== expectedLabel);
    expect(selectedLabel, "question must expose a distinct answer option").toBeTruthy();
    await card.getByRole("button", { name: selectedLabel!, exact: true }).click();
  }

  await expect(card.getByText(correct ? /¡Correcto!/ : /No exactamente\./)).toBeVisible();
}

async function continueSurvival(page: import("@playwright/test").Page, finishing = false) {
  await page.getByRole("button", {
    name: finishing ? "Ver resultados" : "Continuar",
    exact: true,
  }).click();
}

async function startSurvival(page: import("@playwright/test").Page) {
  await page.clock.install();
  await page.goto('./');
  await page.getByRole("button", { name: /Supervivencia/ }).click();
  const timer = page.getByRole("timer");
  await expect(timer).toHaveAttribute("data-window-ms", "12000");
  return timer;
}

test("Survival shortens its window every three correct curriculum answers and never drops below six seconds", async ({ page }) => {
  test.setTimeout(60_000);
  const timer = await startSurvival(page);

  for (let correctCount = 1; correctCount <= 39; correctCount += 1) {
    await answerSurvivalQuestion(page, true);
    await continueSurvival(page);
    const expectedWindow = Math.max(6_000, 12_000 - Math.floor(correctCount / 3) * 500);
    await expect(timer).toHaveAttribute("data-window-ms", String(expectedWindow));
  }
});

test("Survival pauses during feedback and starts a full new window after Continue", async ({ page }) => {
  const timer = await startSurvival(page);

  await answerSurvivalQuestion(page, true);
  const pausedDisplay = await timer.locator("strong").innerText();
  await page.clock.fastForward(5_000);
  await expect(timer.locator("strong")).toHaveText(pausedDisplay);
  await continueSurvival(page);
  await expect(timer).toContainText("0:12");

  await answerSurvivalQuestion(page, true);
  await continueSurvival(page);
  await page.clock.fastForward(4_000);
  await expect(timer).toContainText("0:08");

  await answerSurvivalQuestion(page, true);
  await continueSurvival(page);
  await expect(timer).toHaveAttribute("data-window-ms", "11500");
  await expect(timer).toContainText("0:11");
  await page.clock.fastForward(11_600);
  await expect(page.getByRole("heading", { name: "Sesión terminada" })).toBeVisible();
});

test("a wrong Survival answer ends after its explanation and is not counted as correct", async ({ page }) => {
  await startSurvival(page);
  await answerSurvivalQuestion(page, false);
  await expect(page.getByText("No exactamente.", { exact: false })).toBeVisible();
  await continueSurvival(page, true);
  await expect(page.getByRole("heading", { name: "Sesión terminada" })).toBeVisible();
  await expect(page.getByText("0 de 1 respuestas correctas")).toBeVisible();
});

test("Survival counters and history record only this isolated test session", async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto('./');
  await page.waitForFunction(() => localStorage.getItem("nippon:v1") !== null);
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem("nippon:v1") || "{}"));

  await page.getByRole("button", { name: /Supervivencia/ }).click();
  await answerSurvivalQuestion(page, true);
  await continueSurvival(page);
  await answerSurvivalQuestion(page, true);
  await continueSurvival(page);
  await answerSurvivalQuestion(page, false);
  await continueSurvival(page, true);

  await expect(page.getByRole("heading", { name: "Sesión terminada" })).toBeVisible();
  await expect(page.getByText("2 de 3 respuestas correctas")).toBeVisible();

  await page.waitForFunction(() => {
    const state = JSON.parse(localStorage.getItem("nippon:v1") || "{}");
    return state.hist?.some((entry: { m?: string; n?: number; ok?: number }) => entry.m === "survival" && entry.n === 3 && entry.ok === 2);
  });
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem("nippon:v1") || "{}"));
  expect(after.tot - before.tot).toBe(3);
  expect(after.ok - before.ok).toBe(2);
  expect(after.hist.length - before.hist.length).toBe(1);
  expect(after.hist.at(-1)).toMatchObject({ m: "survival", n: 3, ok: 2 });
});

test("leaving Survival does not leak its timer into the existing mixed-training flow", async ({ page }) => {
  await startSurvival(page);
  await answerSurvivalQuestion(page, false);
  await continueSurvival(page, true);
  await page.getByRole("button", { name: "Volver al inicio" }).click();

  await page.getByRole("button", { name: "Entrenar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Práctica japonesa" })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
  await page.clock.fastForward(15_000);
  await expect(page.getByRole("heading", { name: "Práctica japonesa" })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
});


// A3 storage recovery tests: synthetic fixtures and faults are installed before app scripts.
const recoveryFixture = (seeded = true) => {
  const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000)
  return {
    v: 2, open: { 2: 1 }, hist: [today - 1, today].map(d => ({ d, m: 'quick', n: 10, ok: 8 })),
    xp: 845, tot: 20, ok: 17, streak: 4, best: 9,
    items: { 'あ': { s: 4, ok: 8, ko: 1 } }, conf: {}, ach: {}, day: {},
    exams: 0, bestExam: 0, seeded, migrated: seeded,
    customSentinel: { source: 'a3-synthetic', exact: true },
  }
}

test('A3: v2 to v3 migration preserves exact raw backup and progress', async ({ page }) => {
  const raw = JSON.stringify(recoveryFixture(true))
  await page.addInitScript(({ original }) => {
    Storage.prototype.setItem.call(localStorage, 'nippon:v1', original)
  }, { original: raw })

  await page.goto('./')
  await expect(page.getByRole('heading', { name: '¡Bienvenido de nuevo!' })).toBeVisible()
  const result = await page.evaluate(({ original }) => ({
    current: localStorage.getItem('nippon:v1'),
    backup: localStorage.getItem('nippon:v1:v2backup'),
    parsed: JSON.parse(localStorage.getItem('nippon:v1') || 'null'),
    originalParsed: JSON.parse(original),
  }), { original: raw })
  expect(result.backup).toBe(raw)
  expect(JSON.parse(result.backup!)).toEqual(result.originalParsed)
  expect(result.parsed.v).toBe(3)
  expect(result.parsed.xp).toBe(845)
  expect(result.parsed.tot).toBe(20)
  expect(result.parsed.items['あ']).toEqual({ s: 4, ok: 8, ko: 1 })
  expect(result.parsed.customSentinel).toEqual({ source: 'a3-synthetic', exact: true })
})

test('A3: backup write failure blocks migration and normal app startup', async ({ page }) => {
  const raw = JSON.stringify(recoveryFixture(true))
  await page.addInitScript(({ original }) => {
    const nativeSet = Storage.prototype.setItem
    nativeSet.call(localStorage, 'nippon:v1', original)
    ;(window as any).__nqBackupWriteAttempts = 0
    Storage.prototype.setItem = function (key, value) {
      if (key === 'nippon:v1:v2backup') {
        ;(window as any).__nqBackupWriteAttempts += 1
        throw new DOMException('Injected backup failure', 'QuotaExceededError')
      }
      return nativeSet.call(this, key, value)
    }
  }, { original: raw })

  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'No pudimos abrir tu progreso' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '¡Bienvenido de nuevo!' })).toHaveCount(0)
  const state = await page.evaluate(() => ({
    raw: localStorage.getItem('nippon:v1'),
    backup: localStorage.getItem('nippon:v1:v2backup'),
    attempts: (window as any).__nqBackupWriteAttempts,
  }))
  expect(state.raw).toBe(raw)
  expect(state.backup).toBeNull()
  expect(state.attempts).toBeGreaterThan(0)
  await expect(page.getByText('No se encontró ninguna copia de respaldo disponible.')).toHaveCount(1)
})

test('A3: read failure is fail-closed, retry reads again, and recovery itself never writes defaults', async ({ page }) => {
  const raw = JSON.stringify(recoveryFixture(false))
  const backup = raw
  await page.addInitScript(({ original, backupRaw }) => {
    const nativeGet = Storage.prototype.getItem
    const nativeSet = Storage.prototype.setItem
    nativeSet.call(localStorage, 'nippon:v1', original)
    nativeSet.call(localStorage, 'nippon:v1:v2backup', backupRaw)
    ;(window as any).__nqFailMainRead = true
    ;(window as any).__nqMainReadAttempts = 0
    ;(window as any).__nqWrites = []
    ;(window as any).__nqNativeGet = nativeGet
    Storage.prototype.getItem = function (key) {
      if (key === 'nippon:v1') {
        ;(window as any).__nqMainReadAttempts += 1
        if ((window as any).__nqFailMainRead) throw new DOMException('Injected read failure', 'SecurityError')
      }
      return nativeGet.call(this, key)
    }
    Storage.prototype.setItem = function (key, value) {
      if (key === 'nippon:v1' || key.startsWith('nippon:v1:')) {
        ;(window as any).__nqWrites.push([key, value])
      }
      return nativeSet.call(this, key, value)
    }
  }, { original: raw, backupRaw: backup })

  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'No pudimos abrir tu progreso' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '¡Bienvenido de nuevo!' })).toHaveCount(0)
  await expect(page.getByText('Copia disponible:')).toBeVisible()
  await expect(page.getByText('nippon:v1:v2backup')).toBeVisible()
  await page.waitForTimeout(450)
  const beforeRetry = await page.evaluate(() => ({
    attempts: (window as any).__nqMainReadAttempts,
    writes: (window as any).__nqWrites,
    raw: (window as any).__nqNativeGet.call(localStorage, 'nippon:v1'),
  }))
  expect(beforeRetry.writes).toEqual([])
  expect(beforeRetry.raw).toBe(raw)

  await page.getByRole('button', { name: 'Reintentar lectura' }).click()
  const afterRetry = await page.evaluate(() => (window as any).__nqMainReadAttempts)
  expect(afterRetry).toBeGreaterThan(beforeRetry.attempts)
  await expect(page.getByRole('heading', { name: 'No pudimos abrir tu progreso' })).toBeVisible()

  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (value: string) => Promise.resolve((window as any).__nqCopied = value) },
    })
  })
  await page.getByRole('button', { name: 'Copiar respaldo original' }).click()
  await expect(page.getByRole('status')).toHaveText('Copia original copiada sin modificar el contenido.')
  expect(await page.evaluate(() => (window as any).__nqCopied)).toBe(backup)

  await page.evaluate(() => { (window as any).__nqFailMainRead = false })
  await page.getByRole('button', { name: 'Reintentar lectura' }).click()
  await expect(page.getByRole('heading', { name: '¡Bienvenido de nuevo!' })).toBeVisible()
})


test('mobile navigation manages focus, traps keyboard navigation, and restores the trigger', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile drawer keyboard behavior is specific to the mobile layout.');
  const trigger = page.getByRole('button', { name: 'Abrir menú de navegación' });
  await page.goto('./')
  await trigger.click()

  const panel = page.getByRole('dialog', { name: 'Menú de navegación' })
  const close = panel.getByRole('button', { name: 'Cerrar menú' })
  await expect(panel).toBeVisible()
  await expect(panel).toHaveAttribute('aria-modal', 'true')
  await expect(close).toBeFocused()

  const first = panel.locator('a[href]').first()
  const last = panel.getByRole('button', { name: 'Progreso', exact: true })
  await last.focus()
  await page.keyboard.press('Tab')
  await expect(first).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(last).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(trigger).toBeFocused()
})


test('review with no overdue items shows an empty state without recording a session', async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto('./');
  await page.waitForFunction(() => localStorage.getItem('nippon:v1') !== null);
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('nippon:v1') || '{}');
    const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
    Object.values(state.items ?? {}).forEach((item: { d?: number }) => { item.d = today + 1; });
    localStorage.setItem('nippon:v1', JSON.stringify(state));
  });
  await page.reload();
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('nippon:v1') || '{}'));
  await page.getByRole('button', { name: 'Repasar ahora', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'No hay elementos pendientes de repaso' })).toBeVisible();
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('nippon:v1') || '{}'));
  expect(after.hist).toEqual(before.hist);
  expect(after.day.sessions ?? 0).toBe(before.day.sessions ?? 0);
});

test('review asks a due curriculum item and records one completed review session', async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto('./');
  await page.waitForFunction(() => localStorage.getItem('nippon:v1') !== null);
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('nippon:v1') || '{}');
    const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
    Object.values(state.items ?? {}).forEach((item: { d?: number }) => { item.d = today + 1; });
    state.items['あ'] = { s: 4, ok: 5, ko: 0, d: today - 1 };
    localStorage.setItem('nippon:v1', JSON.stringify(state));
  });
  await page.reload();
  await page.getByRole('button', { name: 'Repasar ahora', exact: true }).click();
  const card = page.locator('article').last();
  await expect(card.getByText('あ', { exact: true })).toBeVisible();
  await expect(card.getByText('¿Cómo se lee?', { exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'a', exact: true }).click();
  await expect(card.getByText(/¡Correcto!/)).toBeVisible();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sesión terminada' })).toBeVisible();
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('nippon:v1') || '{}'));
  expect(state.hist.at(-1)).toMatchObject({ m: 'review', n: 1, ok: 1 });
  expect(state.items['あ'].s).toBe(5);
});

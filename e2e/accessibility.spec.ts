import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { fakeSupabase } from './fakeSupabase'

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target.join(' ')) })),
  ).toEqual([])
}

test.beforeEach(async ({ page }) => {
  await fakeSupabase(page)
})

test('las páginas cumplen las reglas de accesibilidad de axe', async ({ page }) => {
  await page.goto('/tickets')
  await expect(page.getByRole('heading', { name: 'Entrar al gremio' })).toBeVisible()
  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page.getByText('Escribe un correo válido.')).toBeVisible()
  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Entrar como supervisor demo' }).click()
  await expect(page.getByText('Mostrando 1–10 de 40 incidencias')).toBeVisible()
  await expectNoViolations(page)

  await page.getByRole('link', { name: 'Dragón suelto en la plaza del mercado' }).click()
  await expect(page.getByRole('heading', { name: 'Gestionar' })).toBeVisible()
  await page.getByLabel('Estado').selectOption('en_progreso')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(page.getByText('Cambios guardados.')).toBeVisible()
  await expectNoViolations(page)

  await page.getByRole('link', { name: 'Editar' }).click()
  await expect(page.getByLabel('Título')).toBeVisible()
  await expectNoViolations(page)

  await page.goto('/no-existe')
  await expect(page.getByText('Esta página no existe.')).toBeVisible()
  await expectNoViolations(page)
})

test('se puede saltar al contenido con el teclado y el foco sigue a la navegación', async ({ page }) => {
  await page.goto('/tickets')
  await page.getByRole('button', { name: 'Entrar como agente demo' }).click()
  await expect(page.getByText('Mostrando 1–10 de 40 incidencias')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Mostrando 1–10 de 40 incidencias')).toBeVisible()

  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Nueva incidencia' })).toBeFocused()
  await page.keyboard.press('Enter')

  await expect(page).toHaveTitle('Nueva incidencia · HelpDesk')
  await expect(page.getByRole('main')).toBeFocused()
})

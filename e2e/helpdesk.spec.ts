import { expect, test } from '@playwright/test'
import { fakeSupabase } from './fakeSupabase'

test.beforeEach(async ({ page }) => {
  await fakeSupabase(page)
})

test('un agente entra, crea una incidencia y la comenta', async ({ page }) => {
  await page.goto('/tickets')
  await page.getByRole('button', { name: 'Entrar como agente demo' }).click()
  await expect(page.getByText('Mostrando 1–10 de 40 incidencias')).toBeVisible()

  await page.getByRole('link', { name: 'Nueva incidencia' }).click()
  await page.getByLabel('Título').fill('Fantasma en la biblioteca')
  await page.getByLabel('Aventurero').fill('Leto Tintanegra')
  await page.getByLabel('Prioridad').selectOption('alta')
  await page.getByLabel('Descripción').fill('Ordena los libros por orden de aburrimiento.')
  await page.getByRole('button', { name: 'Crear incidencia' }).click()

  await expect(page.getByRole('heading', { name: 'Fantasma en la biblioteca' })).toBeVisible()
  await expect(page.getByText('Incidencia #41 creada.')).toBeVisible()
  await expect(page.getByText(/Solo puede gestionarla su agente asignado/)).toBeVisible()

  await page.getByLabel('Nuevo comentario').fill('Hablaré con él esta noche.')
  await page.getByRole('button', { name: 'Publicar comentario' }).click()
  await expect(page.getByRole('listitem').getByText('Hablaré con él esta noche.')).toBeVisible()
})

test('un supervisor asigna una incidencia y queda en el historial', async ({ page }) => {
  await page.goto('/tickets/1')
  await page.getByRole('button', { name: 'Entrar como supervisor demo' }).click()
  await expect(page.getByRole('heading', { name: 'El grifo mensajero no ha llegado' })).toBeVisible()

  await page.getByLabel('Asignada a').selectOption({ label: 'Brisa la Escriba (Agente)' })
  await page.getByLabel('Estado').selectOption('en_progreso')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()

  await expect(page.getByText('Cambios guardados.')).toBeVisible()
  const history = page.getByRole('region', { name: 'Historial' })
  await expect(history.getByText(/asignó la incidencia a Brisa la Escriba/)).toBeVisible()
  await expect(history.getByText(/cambió el estado de Abierta a En progreso/)).toBeVisible()

  await page.getByRole('button', { name: 'Salir' }).click()
  await expect(page.getByRole('heading', { name: 'Entrar al gremio' })).toBeVisible()
})

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getTickets } from '../api/tickets'
import { mockTickets } from '../data/mockTickets'
import { TicketsPage } from './TicketsPage'

vi.mock('../api/tickets')

beforeEach(() => {
  vi.mocked(getTickets).mockResolvedValue(mockTickets)
})

function renderPage(initialUrl = '/tickets') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialUrl]}>
        <TicketsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const bodyRows = () => screen.getAllByRole('row').slice(1)

describe('TicketsPage', () => {
  it('muestra la primera página con las incidencias más recientes', async () => {
    renderPage()
    expect(screen.getByText(/cargando incidencias/i)).toBeInTheDocument()
    expect(await screen.findByText('Dragón suelto en la plaza del mercado')).toBeInTheDocument()
    expect(screen.getByText('Mostrando 1–10 de 40 incidencias')).toBeInTheDocument()
    expect(bodyRows()).toHaveLength(10)
    expect(screen.queryByText('No recuerda la contraseña de su cámara del tesoro')).not.toBeInTheDocument()
  })

  it('filtra al escribir en el buscador', async () => {
    renderPage()
    await screen.findByText('Dragón suelto en la plaza del mercado')
    await userEvent.type(screen.getByLabelText(/buscar/i), 'devolución')
    expect(screen.getByText('Devolución de una espada maldita')).toBeInTheDocument()
    expect(screen.getByText('Mostrando 1–1 de 1 incidencias')).toBeInTheDocument()
  })

  it('aplica los filtros que vienen en la URL', async () => {
    renderPage('/tickets?estado=cerrada')
    expect(await screen.findByText('No recuerda la contraseña de su cámara del tesoro')).toBeInTheDocument()
    expect(screen.queryByText('El grifo mensajero no ha llegado')).not.toBeInTheDocument()
  })

  it('avisa cuando ningún resultado coincide', async () => {
    renderPage('/tickets?q=zzzz')
    expect(await screen.findByText(/no hay incidencias que coincidan/i)).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('muestra un error si falla la carga', async () => {
    vi.mocked(getTickets).mockRejectedValue(new Error('Sin conexión'))
    renderPage()
    expect(await screen.findByText('Error: Sin conexión')).toBeInTheDocument()
  })

  it('cambia de página', async () => {
    renderPage()
    await screen.findByText('Dragón suelto en la plaza del mercado')
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(screen.getByText('Página 2 de 4')).toBeInTheDocument()
    expect(screen.getByText('Mostrando 11–20 de 40 incidencias')).toBeInTheDocument()
    expect(screen.queryByText('Dragón suelto en la plaza del mercado')).not.toBeInTheDocument()
  })

  it('ordena al pulsar la cabecera de una columna', async () => {
    renderPage()
    await screen.findByText('Dragón suelto en la plaza del mercado')
    const priorityHeader = screen.getByRole('columnheader', { name: /prioridad/i })

    await userEvent.click(within(priorityHeader).getByRole('button'))
    expect(priorityHeader).toHaveAttribute('aria-sort', 'descending')
    expect(within(bodyRows()[0]).getByText('Urgente')).toBeInTheDocument()

    await userEvent.click(within(priorityHeader).getByRole('button'))
    expect(priorityHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(within(bodyRows()[0]).getByText('Baja')).toBeInTheDocument()
  })

  it('vuelve a la primera página al cambiar un filtro', async () => {
    renderPage('/tickets?pagina=3')
    expect(await screen.findByText('Página 3 de 4')).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Estado'), 'abierta')
    expect(screen.getByText(/^Mostrando 1–10 de/)).toBeInTheDocument()
  })

  it('limpia los filtros', async () => {
    renderPage('/tickets?estado=cerrada&q=contraseña')
    await screen.findByText('No recuerda la contraseña de su cámara del tesoro')
    const clearButton = screen.getByRole('button', { name: 'Limpiar filtros' })

    await userEvent.click(clearButton)

    expect(screen.getByText('Mostrando 1–10 de 40 incidencias')).toBeInTheDocument()
    expect(screen.getByLabelText(/buscar/i)).toHaveValue('')
    expect(clearButton).toBeDisabled()
  })
})

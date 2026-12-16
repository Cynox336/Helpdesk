import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { TicketsPage } from './TicketsPage'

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

describe('TicketsPage', () => {
  it('muestra la lista de incidencias tras cargar', async () => {
    renderPage()
    expect(screen.getByText(/cargando incidencias/i)).toBeInTheDocument()
    expect(await screen.findByText('Cobro duplicado en la factura')).toBeInTheDocument()
  })

  it('filtra al escribir en el buscador', async () => {
    renderPage()
    await screen.findByText('Cobro duplicado en la factura')
    await userEvent.type(screen.getByLabelText(/buscar/i), 'devolución')
    expect(screen.getByText('Solicitud de devolución')).toBeInTheDocument()
    expect(screen.queryByText('Cobro duplicado en la factura')).not.toBeInTheDocument()
  })

  it('aplica los filtros que vienen en la URL', async () => {
    renderPage('/tickets?estado=cerrada')
    expect(await screen.findByText('No puede acceder a su cuenta')).toBeInTheDocument()
    expect(screen.queryByText('El pedido no ha llegado')).not.toBeInTheDocument()
  })
})

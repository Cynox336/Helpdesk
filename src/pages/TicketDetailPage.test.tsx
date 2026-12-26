import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { getTicket } from '../api/tickets'
import { mockTickets } from '../data/mockTickets'
import { TicketDetailPage } from './TicketDetailPage'

vi.mock('../api/tickets')

function renderPage(url: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="tickets/:id" element={<TicketDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('TicketDetailPage', () => {
  it('muestra los datos de la incidencia', async () => {
    vi.mocked(getTicket).mockResolvedValue(mockTickets[0])
    renderPage('/tickets/1')
    expect(await screen.findByRole('heading', { name: 'El grifo mensajero no ha llegado' })).toBeInTheDocument()
    expect(screen.getByText('Sin asignar')).toBeInTheDocument()
    expect(getTicket).toHaveBeenCalledWith(1)
  })

  it('avisa si la incidencia no existe', async () => {
    vi.mocked(getTicket).mockResolvedValue(null)
    renderPage('/tickets/999')
    expect(await screen.findByText('Esta incidencia no existe.')).toBeInTheDocument()
  })
})

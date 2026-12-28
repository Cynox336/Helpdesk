import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addComment, getComments, getEvents } from '../api/activity'
import { getTeam } from '../api/auth'
import { createTicket, getTicket, updateTicket } from '../api/tickets'
import { AuthContext } from '../auth/authContext'
import { mockTickets } from '../data/mockTickets'
import { NoticeProvider } from '../notices/NoticeProvider'
import type { Profile } from '../types/profile'
import type { Ticket } from '../types/ticket'
import { EditTicketPage } from './EditTicketPage'
import { NewTicketPage } from './NewTicketPage'
import { TicketDetailPage } from './TicketDetailPage'

vi.mock('../api/tickets')
vi.mock('../api/activity')
vi.mock('../api/auth')

const agent: Profile = { id: 'brisa', fullName: 'Brisa la Escriba', role: 'agente' }
const supervisor: Profile = { id: 'jefe', fullName: 'Maestre Aldous', role: 'supervisor' }
const unassigned = mockTickets[0]
const ownedByAgent = mockTickets[1]

let stored: Ticket | null

function renderPage(url: string, profile: Profile) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <NoticeProvider>
        <AuthContext value={{ status: 'signedIn', profile }}>
          <MemoryRouter initialEntries={[url]}>
            <Routes>
              <Route path="tickets/nueva" element={<NewTicketPage />} />
              <Route path="tickets/:id" element={<TicketDetailPage />} />
              <Route path="tickets/:id/editar" element={<EditTicketPage />} />
            </Routes>
          </MemoryRouter>
        </AuthContext>
      </NoticeProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.resetAllMocks()
  stored = unassigned
  vi.mocked(getTicket).mockImplementation(async () => stored)
  vi.mocked(updateTicket).mockImplementation(async (_id, changes) => {
    stored = { ...stored!, ...changes }
    return stored
  })
  vi.mocked(createTicket).mockImplementation(async (draft) => {
    stored = { ...unassigned, ...draft, id: 41 }
    return stored
  })
  vi.mocked(getComments).mockResolvedValue([])
  vi.mocked(getEvents).mockResolvedValue([])
  vi.mocked(getTeam).mockResolvedValue([agent, supervisor])
})

describe('detalle', () => {
  it('muestra los datos de la incidencia', async () => {
    renderPage('/tickets/1', agent)
    expect(await screen.findByRole('heading', { name: unassigned.title })).toBeInTheDocument()
    expect(screen.getByText('Sin asignar')).toBeInTheDocument()
    expect(getTicket).toHaveBeenCalledWith(1)
  })

  it('avisa si la incidencia no existe', async () => {
    stored = null
    renderPage('/tickets/999', agent)
    expect(await screen.findByText('Esta incidencia no existe.')).toBeInTheDocument()
  })

  it('muestra el historial', async () => {
    vi.mocked(getEvents).mockResolvedValue([
      {
        id: 1,
        actorName: 'Maestre Aldous',
        field: 'status',
        oldValue: 'abierta',
        newValue: 'en_progreso',
        createdAt: '2026-12-01T10:00:00Z',
      },
    ])
    renderPage('/tickets/1', agent)
    expect(await screen.findByText(/cambió el estado de Abierta a En progreso/)).toBeInTheDocument()
  })
})

describe('permisos', () => {
  it('el agente no gestiona incidencias que no tiene asignadas', async () => {
    renderPage('/tickets/1', agent)
    expect(await screen.findByText(/Solo puede gestionarla su agente asignado/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Editar' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Estado')).not.toBeInTheDocument()
  })

  it('el agente gestiona las suyas, pero no las asigna', async () => {
    stored = ownedByAgent
    renderPage('/tickets/2', agent)
    await userEvent.selectOptions(await screen.findByLabelText('Estado'), 'resuelta')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    expect(updateTicket).toHaveBeenCalledWith(2, { status: 'resuelta' })
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeDisabled()
    expect(screen.queryByLabelText('Asignada a')).not.toBeInTheDocument()
    expect(getTeam).not.toHaveBeenCalled()
  })

  it('el supervisor asigna y quita la asignación', async () => {
    renderPage('/tickets/1', supervisor)
    const save = await screen.findByRole('button', { name: 'Guardar cambios' })
    await userEvent.selectOptions(await screen.findByLabelText('Asignada a'), 'brisa')
    await userEvent.click(save)
    await screen.findByText('Cambios guardados.')
    expect(updateTicket).toHaveBeenLastCalledWith(1, { assigneeId: 'brisa' })

    await userEvent.selectOptions(screen.getByLabelText('Asignada a'), '')
    await userEvent.click(save)
    expect(updateTicket).toHaveBeenLastCalledWith(1, { assigneeId: null })
  })

  it('el agente no puede abrir el formulario de edición de otra', async () => {
    renderPage('/tickets/1/editar', agent)
    expect(await screen.findByText(/Solo puede editarla su agente asignado/)).toBeInTheDocument()
    expect(screen.queryByLabelText('Título')).not.toBeInTheDocument()
  })

  it('avisa si el servidor rechaza el cambio y conserva lo elegido', async () => {
    vi.mocked(updateTicket).mockRejectedValue(new Error('No tienes permiso para hacer este cambio.'))
    stored = ownedByAgent
    renderPage('/tickets/2', agent)
    await userEvent.selectOptions(await screen.findByLabelText('Prioridad'), 'baja')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('No tienes permiso para hacer este cambio.')).toBeInTheDocument()
    expect(screen.getByLabelText('Prioridad')).toHaveValue('baja')
  })
})

describe('comentarios', () => {
  it('publica un comentario y vacía el campo', async () => {
    renderPage('/tickets/1', agent)
    const field = await screen.findByLabelText('Nuevo comentario')
    vi.mocked(getComments).mockResolvedValue([
      { id: 1, authorName: 'Brisa la Escriba', body: 'Grifo localizado', createdAt: '2026-12-01T10:00:00Z' },
    ])
    await userEvent.type(field, '  Grifo localizado ')
    await userEvent.click(screen.getByRole('button', { name: 'Publicar comentario' }))

    const panel = screen.getByRole('region', { name: 'Comentarios' })
    expect(await within(panel).findByText('Grifo localizado')).toBeInTheDocument()
    expect(addComment).toHaveBeenCalledWith(1, 'Grifo localizado')
    expect(field).toHaveValue('')
  })

  it('no publica comentarios vacíos', async () => {
    renderPage('/tickets/1', agent)
    await userEvent.type(await screen.findByLabelText('Nuevo comentario'), '   ')
    await userEvent.click(screen.getByRole('button', { name: 'Publicar comentario' }))
    expect(await screen.findByText('Escribe un comentario.')).toBeInTheDocument()
    expect(addComment).not.toHaveBeenCalled()
  })
})

describe('formulario', () => {
  it('crea una incidencia y abre su detalle', async () => {
    renderPage('/tickets/nueva', agent)
    await userEvent.type(screen.getByLabelText('Título'), 'Mimético en la despensa')
    await userEvent.type(screen.getByLabelText('Aventurero'), 'Ada')
    await userEvent.selectOptions(screen.getByLabelText('Prioridad'), 'alta')
    await userEvent.type(screen.getByLabelText('Descripción'), 'Se ha comido el queso.')
    await userEvent.click(screen.getByRole('button', { name: 'Crear incidencia' }))

    expect(await screen.findByRole('heading', { name: 'Mimético en la despensa' })).toBeInTheDocument()
    expect(screen.getByText('Incidencia #41 creada.')).toBeInTheDocument()
    expect(vi.mocked(createTicket).mock.calls[0][0]).toEqual({
      title: 'Mimético en la despensa',
      customer: 'Ada',
      priority: 'alta',
      description: 'Se ha comido el queso.',
    })
  })

  it('valida los campos obligatorios', async () => {
    renderPage('/tickets/nueva', agent)
    await userEvent.type(screen.getByLabelText('Aventurero'), 'Ada')
    await userEvent.click(screen.getByRole('button', { name: 'Crear incidencia' }))
    expect(await screen.findByText('Escribe un título.')).toBeInTheDocument()
    expect(screen.getByText('Describe lo que ha pasado.')).toBeInTheDocument()
    expect(createTicket).not.toHaveBeenCalled()
  })

  it('al editar solo envía lo que ha cambiado', async () => {
    renderPage('/tickets/1/editar', supervisor)
    const title = await screen.findByLabelText('Título')
    await userEvent.clear(title)
    await userEvent.type(title, 'El grifo ha vuelto')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByRole('heading', { name: 'El grifo ha vuelto' })).toBeInTheDocument()
    expect(updateTicket).toHaveBeenCalledWith(1, { title: 'El grifo ha vuelto' })
  })
})

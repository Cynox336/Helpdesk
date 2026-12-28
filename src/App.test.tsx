import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { getComments, getEvents } from './api/activity'
import { getProfile, onUserChange, signIn, signInDemo, signOut } from './api/auth'
import { getTicket, getTickets } from './api/tickets'
import App from './App'
import { mockTickets } from './data/mockTickets'

vi.mock('./api/activity')
vi.mock('./api/auth')
vi.mock('./api/tickets')

let changeUser: (userId: string | null) => void

function renderApp(url: string, userId: string | null) {
  vi.mocked(onUserChange).mockImplementation((callback) => {
    changeUser = callback
    callback(userId)
    return () => {}
  })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeAll(async () => {
  await Promise.all([import('./pages/LoginPage'), import('./pages/TicketDetailPage')])
}, 30_000)

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getTickets).mockResolvedValue(mockTickets)
  vi.mocked(getTicket).mockResolvedValue(mockTickets[2])
  vi.mocked(getComments).mockResolvedValue([])
  vi.mocked(getEvents).mockResolvedValue([])
  vi.mocked(getProfile).mockImplementation(async (id) =>
    id === 'jefe'
      ? { id, fullName: 'Maestre Aldous', role: 'supervisor' }
      : { id, fullName: 'Brisa la Escriba', role: 'agente' },
  )
  vi.mocked(signIn).mockImplementation(async () => act(() => changeUser('brisa')))
  vi.mocked(signInDemo).mockImplementation(async (role) =>
    act(() => changeUser(role === 'supervisor' ? 'jefe' : 'brisa')),
  )
  vi.mocked(signOut).mockImplementation(async () => act(() => changeUser(null)))
})

describe('sesión', () => {
  it('pide entrar y no carga incidencias sin sesión', async () => {
    renderApp('/tickets', null)
    expect(await screen.findByRole('heading', { name: 'Entrar al gremio' })).toBeInTheDocument()
    expect(getTickets).not.toHaveBeenCalled()
  })

  it('vuelve a la página pedida después de entrar', async () => {
    renderApp('/tickets/3', null)
    await userEvent.type(await screen.findByLabelText('Correo'), 'brisa@gremio.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secreta')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('heading', { name: mockTickets[2].title })).toBeInTheDocument()
    expect(signIn).toHaveBeenCalledWith('brisa@gremio.com', 'secreta')
  })

  it.each([
    ['agente', 'Brisa la Escriba', 'Agente'],
    ['supervisor', 'Maestre Aldous', 'Supervisor'],
  ])('entra con la cuenta demo de %s', async (role, name, label) => {
    renderApp('/login', null)
    await userEvent.click(await screen.findByRole('button', { name: `Entrar como ${role} demo` }))

    expect(await screen.findByText(name)).toBeInTheDocument()
    expect(screen.getByText(label)).toBeInTheDocument()
    expect(signInDemo).toHaveBeenCalledWith(role)
  })

  it('valida el formulario antes de enviarlo', async () => {
    renderApp('/login', null)
    await userEvent.type(await screen.findByLabelText('Correo'), 'brisa')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Escribe un correo válido.')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu contraseña.')).toBeInTheDocument()
    expect(signIn).not.toHaveBeenCalled()
  })

  it('muestra el error si los datos no son correctos', async () => {
    vi.mocked(signIn).mockRejectedValue(new Error('Correo o contraseña incorrectos.'))
    renderApp('/login', null)
    await userEvent.type(await screen.findByLabelText('Correo'), 'brisa@gremio.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'mal')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.')
  })

  it('vuelve al login al salir', async () => {
    renderApp('/tickets', 'brisa')
    await screen.findByText('Brisa la Escriba')
    await userEvent.click(screen.getByRole('button', { name: 'Salir' }))

    expect(await screen.findByRole('heading', { name: 'Entrar al gremio' })).toBeInTheDocument()
    expect(screen.queryByText('Brisa la Escriba')).not.toBeInTheDocument()
  })

  it('no deja pasar si falta el perfil', async () => {
    vi.mocked(getProfile).mockResolvedValue(null)
    renderApp('/tickets', 'brisa')
    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido cargar tu perfil')
    expect(screen.getByRole('button', { name: 'Salir' })).toBeInTheDocument()
    expect(getTickets).not.toHaveBeenCalled()
  })
})

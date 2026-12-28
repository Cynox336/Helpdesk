import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider'
import { RequireAuth } from './auth/RequireAuth'
import { Layout } from './components/Layout'
import { NoticeProvider } from './notices/NoticeProvider'
import { NotFoundPage } from './pages/NotFoundPage'
import { TicketsPage } from './pages/TicketsPage'

const EditTicketPage = lazy(() =>
  import('./pages/EditTicketPage').then((module) => ({ default: module.EditTicketPage })),
)
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })),
)
const NewTicketPage = lazy(() =>
  import('./pages/NewTicketPage').then((module) => ({ default: module.NewTicketPage })),
)
const TicketDetailPage = lazy(() =>
  import('./pages/TicketDetailPage').then((module) => ({ default: module.TicketDetailPage })),
)

export default function App() {
  return (
    <NoticeProvider>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Navigate to="/tickets" replace />} />
            <Route path="login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
              <Route path="tickets" element={<TicketsPage />} />
              <Route path="tickets/nueva" element={<NewTicketPage />} />
              <Route path="tickets/:id" element={<TicketDetailPage />} />
              <Route path="tickets/:id/editar" element={<EditTicketPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </NoticeProvider>
  )
}

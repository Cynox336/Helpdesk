import { createContext, useContext } from 'react'
import type { Profile } from '../types/profile'

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'error' }
  | { status: 'signedIn'; profile: Profile }

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return auth
}

export function useProfile(): Profile {
  const auth = useAuth()
  if (auth.status !== 'signedIn') throw new Error('useProfile necesita una sesión iniciada')
  return auth.profile
}

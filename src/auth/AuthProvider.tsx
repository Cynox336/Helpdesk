import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getProfile, onUserChange } from '../api/auth'
import { AuthContext, type AuthState } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [userId, setUserId] = useState<string | null>()
  const previousUserId = useRef<string | null>(null)

  useEffect(
    () =>
      onUserChange((nextUserId) => {
        if (previousUserId.current && previousUserId.current !== nextUserId) queryClient.clear()
        previousUserId.current = nextUserId
        setUserId(nextUserId)
      }),
    [queryClient],
  )

  const { data: profile, isPending } = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => getProfile(userId!),
    enabled: Boolean(userId),
  })

  let state: AuthState
  if (userId === undefined) state = { status: 'loading' }
  else if (userId === null) state = { status: 'signedOut' }
  else if (profile) state = { status: 'signedIn', profile }
  else state = { status: isPending ? 'loading' : 'error' }

  return <AuthContext value={state}>{children}</AuthContext>
}

import { supabase } from '../lib/supabase'
import type { Profile, Role } from '../types/profile'

const DEMO_EMAILS: Record<Role, string> = {
  agente: 'agente@helpdesk.demo',
  supervisor: 'supervisor@helpdesk.demo',
}

export function onUserChange(callback: (userId: string | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user.id ?? null)
  })
  return () => data.subscription.unsubscribe()
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error?.code === 'invalid_credentials') throw new Error('Correo o contraseña incorrectos.')
  if (error) throw new Error('No se ha podido entrar. Inténtalo de nuevo.')
}

export function signInDemo(role: Role): Promise<void> {
  return signIn(DEMO_EMAILS[role], import.meta.env.VITE_DEMO_PASSWORD)
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) throw error
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, fullName:full_name, role')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function getTeam(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, fullName:full_name, role')
    .order('full_name')
  if (error) throw error
  return data
}

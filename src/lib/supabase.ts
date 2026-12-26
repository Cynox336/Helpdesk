import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey) {
  throw new Error('Faltan las variables de Supabase. Copia .env.example a .env.local y rellénalo.')
}

export const supabase = createClient(url, publishableKey)

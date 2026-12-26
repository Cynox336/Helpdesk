import { supabase } from '../lib/supabase'
import type { Ticket } from '../types/ticket'

const TICKET_COLUMNS =
  'id, title, description, customer, status, priority, assignee, createdAt:created_at, updatedAt:updated_at'

export async function getTickets(): Promise<Ticket[]> {
  const { data, error } = await supabase.from('tickets').select(TICKET_COLUMNS)
  if (error) throw error
  return data
}

export async function getTicket(id: number): Promise<Ticket | null> {
  if (!Number.isSafeInteger(id)) return null
  const { data, error } = await supabase
    .from('tickets')
    .select(TICKET_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

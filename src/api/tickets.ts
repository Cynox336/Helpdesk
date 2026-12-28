import { supabase } from '../lib/supabase'
import type { Ticket, TicketChanges, TicketDraft } from '../types/ticket'
import { toWriteError } from './errors'

const TICKET_COLUMNS =
  'id, title, description, customer, status, priority, assignee, assigneeId:assignee_id, createdAt:created_at, updatedAt:updated_at'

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

export async function createTicket(draft: TicketDraft): Promise<Ticket> {
  const { data, error } = await supabase.from('tickets').insert(draft).select(TICKET_COLUMNS).single()
  if (error) throw toWriteError(error, 'No se ha podido crear la incidencia. Inténtalo de nuevo.')
  return data
}

export async function updateTicket(id: number, changes: TicketChanges): Promise<Ticket> {
  const { assigneeId, ...columns } = changes
  const { data, error } = await supabase
    .from('tickets')
    .update(assigneeId === undefined ? columns : { ...columns, assignee_id: assigneeId })
    .eq('id', id)
    .select(TICKET_COLUMNS)
    .maybeSingle()
  if (error) throw toWriteError(error, 'No se han podido guardar los cambios. Inténtalo de nuevo.')
  if (!data) throw new Error('No tienes permiso para hacer este cambio.')
  return data
}

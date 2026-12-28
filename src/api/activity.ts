import { supabase } from '../lib/supabase'
import type { TicketComment, TicketEvent } from '../types/activity'
import { toWriteError } from './errors'

export async function getComments(ticketId: number): Promise<TicketComment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('id, authorName:author_name, body, createdAt:created_at')
    .eq('ticket_id', ticketId)
    .order('id')
  if (error) throw error
  return data
}

export async function addComment(ticketId: number, body: string): Promise<void> {
  const { error } = await supabase.from('comments').insert({ ticket_id: ticketId, body })
  if (error) throw toWriteError(error, 'No se ha podido publicar el comentario. Inténtalo de nuevo.')
}

export async function getEvents(ticketId: number): Promise<TicketEvent[]> {
  const { data, error } = await supabase
    .from('ticket_events')
    .select(
      'id, actorName:actor_name, field, oldValue:old_value, newValue:new_value, createdAt:created_at',
    )
    .eq('ticket_id', ticketId)
    .order('id', { ascending: false })
  if (error) throw error
  return data
}

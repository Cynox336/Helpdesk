export interface TicketComment {
  id: number
  authorName: string
  body: string
  createdAt: string
}

export type TicketEventField =
  | 'created'
  | 'title'
  | 'description'
  | 'customer'
  | 'status'
  | 'priority'
  | 'assignee'

export interface TicketEvent {
  id: number
  actorName: string
  field: TicketEventField
  oldValue: string | null
  newValue: string | null
  createdAt: string
}

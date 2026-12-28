import type { Profile } from '../types/profile'
import type { Ticket } from '../types/ticket'

export const canAssignTickets = (profile: Profile) => profile.role === 'supervisor'

export const canManageTicket = (profile: Profile, ticket: Ticket) =>
  profile.role === 'supervisor' || ticket.assigneeId === profile.id

import type { TicketEvent } from '../types/activity'
import type { TicketPriority, TicketStatus } from '../types/ticket'
import { priorityLabel, statusLabel } from './labels'

export function describeEvent({ field, oldValue, newValue }: TicketEvent): string {
  switch (field) {
    case 'created':
      return 'creó la incidencia'
    case 'description':
      return 'editó la descripción'
    case 'title':
      return `cambió el título de «${oldValue}» a «${newValue}»`
    case 'customer':
      return `cambió el aventurero de ${oldValue} a ${newValue}`
    case 'status':
      return `cambió el estado de ${statusLabel(oldValue as TicketStatus)} a ${statusLabel(newValue as TicketStatus)}`
    case 'priority':
      return `cambió la prioridad de ${priorityLabel(oldValue as TicketPriority)} a ${priorityLabel(newValue as TicketPriority)}`
    case 'assignee':
      return newValue ? `asignó la incidencia a ${newValue}` : `quitó la asignación a ${oldValue}`
  }
}

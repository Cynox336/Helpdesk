import type { TicketPriority, TicketStatus } from '../types/ticket'
import type { SortField } from './sortTickets'

export const statusStyles: Record<TicketStatus, { label: string; className: string }> = {
  abierta: { label: 'Abierta', className: 'bg-blue-100 text-blue-800' },
  en_progreso: { label: 'En progreso', className: 'bg-amber-100 text-amber-800' },
  resuelta: { label: 'Resuelta', className: 'bg-green-100 text-green-800' },
  cerrada: { label: 'Cerrada', className: 'bg-slate-200 text-slate-700' },
}

export const priorityStyles: Record<TicketPriority, { label: string; className: string }> = {
  baja: { label: 'Baja', className: 'bg-slate-100 text-slate-700' },
  media: { label: 'Media', className: 'bg-sky-100 text-sky-800' },
  alta: { label: 'Alta', className: 'bg-orange-100 text-orange-800' },
  urgente: { label: 'Urgente', className: 'bg-red-100 text-red-800' },
}

export const sortFieldLabels: Record<SortField, string> = {
  id: 'Nº',
  title: 'Título',
  customer: 'Cliente',
  status: 'Estado',
  priority: 'Prioridad',
  updatedAt: 'Actualizada',
}

export const statusLabel =(status: TicketStatus) => statusStyles[status].label
export const priorityLabel = (priority: TicketPriority) => priorityStyles[priority].label

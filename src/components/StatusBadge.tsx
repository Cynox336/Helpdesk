import { priorityStyles, statusStyles } from '../lib/labels'
import type { TicketPriority, TicketStatus } from '../types/ticket'

const base = 'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium'

export function StatusBadge({ status }: { status: TicketStatus }) {
  const { label, className } = statusStyles[status]
  return <span className={`${base} ${className}`}>{label}</span>
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const { label, className } = priorityStyles[priority]
  return <span className={`${base} ${className}`}>{label}</span>
}

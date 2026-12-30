import { priorityStyles, statusStyles } from '../lib/labels'
import type { TicketPriority, TicketStatus } from '../types/ticket'

export function StatusBadge({ status }: { status: TicketStatus }) {
  const { label, className, icon } = statusStyles[status]
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden="true" className={className}>{icon}</span>
      <span>{label}</span>
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const { label, className } = priorityStyles[priority]
  return (
    <span className={`inline-flex rounded border px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}

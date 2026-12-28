import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { getTeam } from '../api/auth'
import { useProfile } from '../auth/authContext'
import { dirtyValues } from '../lib/dirtyValues'
import { priorityLabel, roleLabels, statusLabel } from '../lib/labels'
import { canAssignTickets } from '../lib/permissions'
import { fieldClass, panelClass, panelTitleClass, primaryButtonClass } from '../lib/styles'
import { useUpdateTicket } from '../lib/useUpdateTicket'
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
} from '../types/ticket'
import { FormField } from './FormField'

interface ManageValues {
  status: TicketStatus
  priority: TicketPriority
  assigneeId: string
}

const toValues = (ticket: Ticket): ManageValues => ({
  status: ticket.status,
  priority: ticket.priority,
  assigneeId: ticket.assigneeId ?? '',
})

export function ManageTicketPanel({ ticket }: { ticket: Ticket }) {
  const canAssign = canAssignTickets(useProfile())
  const update = useUpdateTicket(ticket.id)
  const team = useQuery({ queryKey: ['team'], queryFn: getTeam, enabled: canAssign })
  const {
    register,
    handleSubmit,
    reset,
    formState: { dirtyFields, isDirty },
  } = useForm<ManageValues>({
    values: toValues(ticket),
    resetOptions: { keepDirtyValues: true },
  })

  const save = handleSubmit((values) => {
    const { assigneeId, ...changes } = dirtyValues(values, dirtyFields)
    update.mutate(assigneeId === undefined ? changes : { ...changes, assigneeId: assigneeId || null }, {
      onSuccess: (saved) => reset(toValues(saved)),
    })
  })

  return (
    <section aria-labelledby="gestion" className={panelClass}>
      <h2 id="gestion" className={panelTitleClass}>
        Gestionar
      </h2>
      <form onSubmit={save} className="flex flex-col gap-4">
        <FormField id="status" label="Estado">
          <select id="status" className={fieldClass} {...register('status')}>
            {TICKET_STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status)}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="priority" label="Prioridad">
          <select id="priority" className={fieldClass} {...register('priority')}>
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priorityLabel(priority)}
              </option>
            ))}
          </select>
        </FormField>
        {canAssign && team.data && (
          <FormField id="assigneeId" label="Asignada a">
            <select id="assigneeId" className={fieldClass} {...register('assigneeId')}>
              <option value="">Sin asignar</option>
              {team.data.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.fullName} ({roleLabels[member.role]})
                </option>
              ))}
            </select>
          </FormField>
        )}
        {canAssign && team.isError && (
          <p className="text-sm text-red-400">No se ha podido cargar el equipo.</p>
        )}
        <button type="submit" disabled={!isDirty || update.isPending} className={primaryButtonClass}>
          {update.isPending ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>
    </section>
  )
}

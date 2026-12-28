import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { dirtyValues } from '../lib/dirtyValues'
import { priorityLabel } from '../lib/labels'
import { fieldClass, panelClass, primaryButtonClass, secondaryButtonClass } from '../lib/styles'
import { TICKET_PRIORITIES, type TicketDraft } from '../types/ticket'
import { FormField } from './FormField'

const ticketSchema = z.object({
  title: z.string().trim().min(1, 'Escribe un título.').max(120, 'Usa 120 caracteres como máximo.'),
  customer: z
    .string()
    .trim()
    .min(1, 'Escribe el nombre del aventurero.')
    .max(80, 'Usa 80 caracteres como máximo.'),
  priority: z.enum(TICKET_PRIORITIES),
  description: z
    .string()
    .trim()
    .min(1, 'Describe lo que ha pasado.')
    .max(2000, 'Usa 2000 caracteres como máximo.'),
})

interface TicketFormProps {
  initialValues: TicketDraft
  submitLabel: string
  cancelTo: string
  isSaving: boolean
  onSubmit: (values: TicketDraft, changes: Partial<TicketDraft>) => void
}

export function TicketForm({ initialValues, submitLabel, cancelTo, isSaving, onSubmit }: TicketFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, dirtyFields, isDirty },
  } = useForm<TicketDraft>({
    resolver: zodResolver(ticketSchema),
    defaultValues: initialValues,
  })

  const fieldProps = (name: keyof TicketDraft) => ({
    id: name,
    className: fieldClass,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] && `${name}-error`,
    ...register(name),
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => onSubmit(values, dirtyValues(values, dirtyFields)))}
      className={`flex flex-col gap-4 ${panelClass}`}
    >
      <FormField id="title" label="Título" error={errors.title?.message}>
        <input type="text" {...fieldProps('title')} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="customer" label="Aventurero" error={errors.customer?.message}>
          <input type="text" {...fieldProps('customer')} />
        </FormField>
        <FormField id="priority" label="Prioridad" error={errors.priority?.message}>
          <select {...fieldProps('priority')}>
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priorityLabel(priority)}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <FormField id="description" label="Descripción" error={errors.description?.message}>
        <textarea rows={6} {...fieldProps('description')} />
      </FormField>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSaving || !isDirty} className={primaryButtonClass}>
          {isSaving ? 'Guardando…' : submitLabel}
        </button>
        <Link to={cancelTo} className={secondaryButtonClass}>
          Cancelar
        </Link>
      </div>
    </form>
  )
}

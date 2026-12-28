import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { createTicket } from '../api/tickets'
import { TicketForm } from '../components/TicketForm'
import { usePageTitle } from '../lib/usePageTitle'
import { useNotify } from '../notices/noticeContext'
import type { TicketDraft } from '../types/ticket'

const EMPTY_DRAFT: TicketDraft = { title: '', customer: '', priority: 'media', description: '' }

export function NewTicketPage() {
  usePageTitle('Nueva incidencia')
  const navigate = useNavigate()
  const notify = useNotify()
  const queryClient = useQueryClient()
  const create = useMutation({
    mutationFn: createTicket,
    onSuccess: (ticket) => {
      queryClient.setQueryData(['tickets', ticket.id], ticket)
      void queryClient.invalidateQueries({ queryKey: ['tickets'] })
      notify('success', `Incidencia #${ticket.id} creada.`)
      navigate(`/tickets/${ticket.id}`)
    },
    onError: (error) => notify('error', error.message),
  })

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="mb-4 font-display text-3xl font-bold text-amber-300">Nueva incidencia</h1>
      <TicketForm
        initialValues={EMPTY_DRAFT}
        submitLabel="Crear incidencia"
        cancelTo="/tickets"
        isSaving={create.isPending}
        onSubmit={(values) => create.mutate(values)}
      />
    </section>
  )
}

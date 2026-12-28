import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateTicket } from '../api/tickets'
import { useNotify } from '../notices/noticeContext'
import type { TicketChanges } from '../types/ticket'

export function useUpdateTicket(id: number) {
  const notify = useNotify()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (changes: TicketChanges) => updateTicket(id, changes),
    onSuccess: (ticket) => {
      queryClient.setQueryData(['tickets', id], ticket)
      notify('success', 'Cambios guardados.')
    },
    onError: (error) => notify('error', error.message),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
}

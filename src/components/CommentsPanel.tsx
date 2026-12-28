import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { addComment, getComments } from '../api/activity'
import { formatDate } from '../lib/dates'
import { fieldClass, panelClass, panelTitleClass, primaryButtonClass } from '../lib/styles'
import { useNotify } from '../notices/noticeContext'
import { FormField } from './FormField'

const commentSchema = z.object({
  body: z.string().trim().min(1, 'Escribe un comentario.').max(1000, 'Usa 1000 caracteres como máximo.'),
})

type CommentValues = z.infer<typeof commentSchema>

export function CommentsPanel({ ticketId }: { ticketId: number }) {
  const notify = useNotify()
  const queryClient = useQueryClient()
  const queryKey = ['tickets', ticketId, 'comments']
  const { data: comments, isPending, isError } = useQuery({
    queryKey,
    queryFn: () => getComments(ticketId),
  })
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { body: '' },
  })
  const publish = useMutation({
    mutationFn: ({ body }: CommentValues) => addComment(ticketId, body),
    onSuccess: () => {
      reset()
      notify('success', 'Comentario publicado.')
      return queryClient.invalidateQueries({ queryKey })
    },
    onError: (error) => notify('error', error.message),
  })

  return (
    <section aria-labelledby="comentarios" className={panelClass}>
      <h2 id="comentarios" className={panelTitleClass}>
        Comentarios
      </h2>

      {isPending && <p className="text-sm text-stone-400">Cargando comentarios…</p>}
      {isError && <p className="text-sm text-red-400">No se han podido cargar los comentarios.</p>}
      {comments?.length === 0 && <p className="text-sm text-stone-400">Todavía no hay comentarios.</p>}
      {comments && comments.length > 0 && (
        <ul className="flex flex-col gap-4">
          {comments.map((comment) => (
            <li key={comment.id} className="border-l-2 border-amber-800 pl-4 text-sm">
              <p className="mb-1">
                <span className="font-medium text-amber-200">{comment.authorName}</span>{' '}
                <time dateTime={comment.createdAt} className="text-xs text-stone-400">
                  {formatDate(comment.createdAt)}
                </time>
              </p>
              <p className="break-words whitespace-pre-wrap">{comment.body}</p>
            </li>
          ))}
        </ul>
      )}

      <form
        noValidate
        onSubmit={handleSubmit((values) => publish.mutate(values))}
        className="mt-6 flex flex-col items-start gap-3"
      >
        <div className="w-full">
          <FormField id="body" label="Nuevo comentario" error={errors.body?.message}>
            <textarea
              id="body"
              rows={3}
              aria-invalid={Boolean(errors.body)}
              aria-describedby={errors.body && 'body-error'}
              className={fieldClass}
              {...register('body')}
            />
          </FormField>
        </div>
        <button type="submit" disabled={publish.isPending} className={primaryButtonClass}>
          {publish.isPending ? 'Publicando…' : 'Publicar comentario'}
        </button>
      </form>
    </section>
  )
}

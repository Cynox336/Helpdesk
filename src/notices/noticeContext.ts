import { createContext, useContext } from 'react'

export type NoticeKind = 'success' | 'error'
export type Notify = (kind: NoticeKind, message: string) => void

export const NoticeContext = createContext<Notify | null>(null)

export function useNotify(): Notify {
  const notify = useContext(NoticeContext)
  if (!notify) throw new Error('useNotify debe usarse dentro de NoticeProvider')
  return notify
}

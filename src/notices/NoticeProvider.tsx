import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { NoticeContext, type NoticeKind } from './noticeContext'

const NOTICE_DURATION_MS = 6000

const kindClass: Record<NoticeKind, string> = {
  success: 'border-emerald-500 bg-emerald-950 text-emerald-100',
  error: 'border-red-500 bg-red-950 text-red-100',
}

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ kind: NoticeKind; message: string } | null>(null)

  const notify = useCallback(
    (kind: NoticeKind, message: string) => setNotice({ kind, message }),
    [],
  )

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), NOTICE_DURATION_MS)
    return () => clearTimeout(timer)
  }, [notice])

  return (
    <NoticeContext value={notify}>
      {children}
      <div role="status" className="fixed inset-x-4 bottom-4 z-10 mx-auto max-w-md">
        {notice && (
          <div
            className={`flex items-start justify-between gap-4 rounded-md border px-4 py-3 text-sm shadow-lg shadow-black/50 ${kindClass[notice.kind]}`}
          >
            <p>{notice.message}</p>
            <button type="button" onClick={() => setNotice(null)} className="underline">
              Cerrar
            </button>
          </div>
        )}
      </div>
    </NoticeContext>
  )
}

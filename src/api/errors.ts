export const PERMISSION_DENIED_CODE = '42501'

export function toWriteError(error: { code?: string }, fallback: string): Error {
  return new Error(
    error.code === PERMISSION_DENIED_CODE ? 'No tienes permiso para hacer este cambio.' : fallback,
  )
}

const dateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'short', timeStyle: 'short' })

export const formatDate = (iso: string) => dateFormat.format(new Date(iso))

export interface Page<T> {
  items: T[]
  page: number
  totalPages: number
  total: number
  from: number
  to: number
}

export function paginate<T>(items: T[], page: number, pageSize: number): Page<T> {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), totalPages)
  const start = (current - 1) * pageSize
  const pageItems = items.slice(start, start + pageSize)

  return {
    items: pageItems,
    page: current,
    totalPages,
    total,
    from: total === 0 ? 0 : start + 1,
    to: start + pageItems.length,
  }
}

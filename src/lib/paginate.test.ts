import { describe, expect, it } from 'vitest'
import { paginate } from './paginate'

const items = Array.from({ length: 25 }, (_, i) => i + 1)

describe('paginate', () => {
  it('devuelve la primera página', () => {
    const result = paginate(items, 1, 10)
    expect(result.items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(result).toMatchObject({ page: 1, totalPages: 3, total: 25, from: 1, to: 10 })
  })

  it('devuelve una última página incompleta', () => {
    const result = paginate(items, 3, 10)
    expect(result.items).toEqual([21, 22, 23, 24, 25])
    expect(result).toMatchObject({ from: 21, to: 25 })
  })

  it('ajusta una página fuera de rango a la última', () => {
    expect(paginate(items, 99, 10).page).toBe(3)
  })

  it('ajusta una página no válida a la primera', () => {
    expect(paginate(items, 0, 10).page).toBe(1)
    expect(paginate(items, Number.NaN, 10).page).toBe(1)
  })

  it('funciona con una lista vacía', () => {
    expect(paginate([], 1, 10)).toMatchObject({ items: [], page: 1, totalPages: 1, total: 0, from: 0, to: 0 })
  })
})

import { describe, expect, it } from 'vitest'
import { hasActiveFilters, parseTicketQuery } from './ticketQuery'

const parse = (query: string) => parseTicketQuery(new URLSearchParams(query))

describe('parseTicketQuery', () => {
  it('usa valores por defecto sin parámetros', () => {
    expect(parse('')).toEqual({
      filters: { search: '', status: '', priority: '' },
      sort: { field: 'updatedAt', direction: 'desc' },
      page: 1,
    })
  })

  it('lee filtros, orden y página válidos', () => {
    expect(parse('q=pedido&estado=abierta&prioridad=alta&orden=title&dir=asc&pagina=2')).toEqual({
      filters: { search: 'pedido', status: 'abierta', priority: 'alta' },
      sort: { field: 'title', direction: 'asc' },
      page: 2,
    })
  })

  it('ignora valores no válidos', () => {
    expect(parse('estado=inventado&prioridad=x&orden=hack&dir=arriba&pagina=-3')).toEqual({
      filters: { search: '', status: '', priority: '' },
      sort: { field: 'updatedAt', direction: 'desc' },
      page: 1,
    })
  })

  it('usa la dirección por defecto del campo si falta', () => {
    expect(parse('orden=priority').sort).toEqual({ field: 'priority', direction: 'desc' })
    expect(parse('orden=customer').sort).toEqual({ field: 'customer', direction: 'asc' })
  })
})

describe('hasActiveFilters', () => {
  it('detecta si hay algún filtro', () => {
    expect(hasActiveFilters({ search: '', status: '', priority: '' })).toBe(false)
    expect(hasActiveFilters({ search: '', status: 'cerrada', priority: '' })).toBe(true)
  })
})

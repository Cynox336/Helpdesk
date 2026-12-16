import { describe, expect, it } from 'vitest'
import { mockTickets } from '../data/mockTickets'
import { filterTickets } from './filterTickets'

const noFilters = { search: '', status: '', priority: '' } as const

describe('filterTickets', () => {
  it('devuelve todas las incidencias sin filtros', () => {
    expect(filterTickets(mockTickets, noFilters)).toHaveLength(mockTickets.length)
  })

  it('filtra por estado', () => {
    const result = filterTickets(mockTickets, { ...noFilters, status: 'abierta' })
    expect(result.every((t) => t.status === 'abierta')).toBe(true)
    expect(result.length).toBeGreaterThan(0)
  })

  it('busca sin distinguir mayúsculas ni tildes', () => {
    const result = filterTickets(mockTickets, { ...noFilters, search: 'DIRECCION' })
    expect(result.map((t) => t.id)).toEqual([3])
  })

  it('busca por número de incidencia', () => {
    const result = filterTickets(mockTickets, { ...noFilters, search: '2' })
    expect(result.map((t) => t.id)).toEqual([2])
  })
})

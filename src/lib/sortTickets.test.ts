import { describe, expect, it } from 'vitest'
import { mockTickets } from '../data/mockTickets'
import { sortTickets } from './sortTickets'

describe('sortTickets', () => {
  it('ordena por fecha de actualización, más reciente primero', () => {
    const result = sortTickets(mockTickets, { field: 'updatedAt', direction: 'desc' })
    const dates = result.map((t) => Date.parse(t.updatedAt))
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })

  it('ordena la prioridad por gravedad y no alfabéticamente', () => {
    const result = sortTickets(mockTickets, { field: 'priority', direction: 'desc' })
    expect(result[0].priority).toBe('urgente')
    expect(result.at(-1)?.priority).toBe('baja')
  })

  it('ordena el estado según el flujo de trabajo', () => {
    const result = sortTickets(mockTickets, { field: 'status', direction: 'asc' })
    expect(result[0].status).toBe('abierta')
    expect(result.at(-1)?.status).toBe('cerrada')
  })

  it('ordena por cliente teniendo en cuenta las tildes', () => {
    const result = sortTickets(mockTickets, { field: 'customer', direction: 'asc' })
    expect(result[0].customer).toBe('Adra Pielroble')
    expect(result[1].customer).toBe('Aelis Vientoclaro')
    expect(result[2].customer).toBe('Áldric Forjanegra')
  })

  it('desempata por número para que el orden sea estable', () => {
    const result = sortTickets(mockTickets, { field: 'priority', direction: 'desc' })
    const urgentIds = result.filter((t) => t.priority === 'urgente').map((t) => t.id)
    expect(urgentIds).toEqual([...urgentIds].sort((a, b) => a - b))
  })

  it('no modifica la lista original', () => {
    const copy = [...mockTickets]
    sortTickets(mockTickets, { field: 'title', direction: 'asc' })
    expect(mockTickets).toEqual(copy)
  })
})

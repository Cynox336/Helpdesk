import { describe, expect, it } from 'vitest'
import type { TicketEventField } from '../types/activity'
import { describeEvent } from './describeEvent'

const event = (field: TicketEventField, oldValue: string | null, newValue: string | null) => ({
  id: 1,
  actorName: 'Brisa',
  field,
  oldValue,
  newValue,
  createdAt: '2026-12-01T10:00:00Z',
})

describe('describeEvent', () => {
  it.each([
    [event('created', null, null), 'creó la incidencia'],
    [event('priority', 'baja', 'urgente'), 'cambió la prioridad de Baja a Urgente'],
    [event('assignee', null, 'Aldous'), 'asignó la incidencia a Aldous'],
    [event('assignee', 'Aldous', null), 'quitó la asignación a Aldous'],
    [event('description', null, null), 'editó la descripción'],
  ])('describe el cambio %#', (input, expected) => {
    expect(describeEvent(input)).toBe(expected)
  })
})

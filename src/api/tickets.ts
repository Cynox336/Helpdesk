import { mockTickets } from '../data/mockTickets'
import type { Ticket } from '../types/ticket'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getTickets(): Promise<Ticket[]> {
  await delay(300)
  return mockTickets
}

export async function getTicket(id: number): Promise<Ticket> {
  await delay(200)
  const ticket = mockTickets.find((t) => t.id === id)
  if (!ticket) throw new Error(`No existe la incidencia #${id}`)
  return ticket
}

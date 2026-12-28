import type { Page, Route } from '@playwright/test'
import { mockTickets } from '../src/data/mockTickets'
import type { TicketComment, TicketEvent, TicketEventField } from '../src/types/activity'
import type { Profile } from '../src/types/profile'
import type { Ticket } from '../src/types/ticket'

const profiles: Profile[] = [
  { id: 'brisa', fullName: 'Brisa la Escriba', role: 'agente' },
  { id: 'jefe', fullName: 'Maestre Aldous', role: 'supervisor' },
]

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')

const corsHeaders = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': '*',
}

export async function fakeSupabase(page: Page) {
  const tickets: Ticket[] = mockTickets.map((ticket) => ({ ...ticket }))
  const comments: (TicketComment & { ticketId: number })[] = []
  const events: (TicketEvent & { ticketId: number })[] = []
  let current = profiles[0]

  const log = (
    ticketId: number,
    field: TicketEventField,
    oldValue: string | null = null,
    newValue: string | null = null,
  ) =>
    events.unshift({
      id: events.length + 1,
      ticketId,
      actorName: current.fullName,
      field,
      oldValue,
      newValue,
      createdAt: new Date().toISOString(),
    })

  const sendRows = (route: Route, rows: object[], status = 200) => {
    const single = route.request().headers().accept?.includes('vnd.pgrst.object')
    if (single && rows.length !== 1) {
      return route.fulfill({
        status: 406,
        headers: corsHeaders,
        json: { code: 'PGRST116', details: `The result contains ${rows.length} rows` },
      })
    }
    return route.fulfill({ status, headers: corsHeaders, json: single ? rows[0] : rows })
  }

  await page.route('http://supabase.test/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    const equals = (column: string) => url.searchParams.get(column)?.replace('eq.', '')

    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: corsHeaders })

    if (url.pathname === '/auth/v1/token') {
      const { email } = request.postDataJSON()
      current = email.startsWith('supervisor') ? profiles[1] : profiles[0]
      const expiresAt = Math.floor(Date.now() / 1000) + 3600
      return route.fulfill({
        headers: corsHeaders,
        json: {
          access_token: `${encode({ alg: 'HS256' })}.${encode({ sub: current.id, exp: expiresAt })}.firma`,
          refresh_token: 'refresco',
          token_type: 'bearer',
          expires_in: 3600,
          expires_at: expiresAt,
          user: { id: current.id, email, aud: 'authenticated', app_metadata: {}, user_metadata: {} },
        },
      })
    }
    if (url.pathname === '/auth/v1/logout') return route.fulfill({ status: 204, headers: corsHeaders })

    if (url.pathname === '/rest/v1/profiles') {
      const id = equals('id')
      return sendRows(route, id ? profiles.filter((profile) => profile.id === id) : profiles)
    }

    if (url.pathname === '/rest/v1/tickets') {
      const now = new Date().toISOString()
      if (method === 'POST') {
        const ticket: Ticket = {
          ...request.postDataJSON(),
          id: tickets.length + 1,
          status: 'abierta',
          assignee: null,
          assigneeId: null,
          createdAt: now,
          updatedAt: now,
        }
        tickets.push(ticket)
        log(ticket.id, 'created')
        return sendRows(route, [ticket], 201)
      }
      const id = equals('id')
      const found = id ? tickets.filter((ticket) => ticket.id === Number(id)) : tickets
      if (method === 'PATCH') {
        const { assignee_id: assigneeId, ...changes } = request.postDataJSON()
        for (const ticket of found) {
          if (changes.status) log(ticket.id, 'status', ticket.status, changes.status)
          Object.assign(ticket, changes, { updatedAt: now })
          if (assigneeId !== undefined) {
            const assignee = profiles.find((profile) => profile.id === assigneeId)?.fullName ?? null
            log(ticket.id, 'assignee', ticket.assignee, assignee)
            Object.assign(ticket, { assigneeId, assignee })
          }
        }
      }
      return sendRows(route, found)
    }

    const ticketId = Number(equals('ticket_id'))
    if (url.pathname === '/rest/v1/comments') {
      if (method === 'POST') {
        const { ticket_id, body } = request.postDataJSON()
        comments.push({
          id: comments.length + 1,
          ticketId: ticket_id,
          authorName: current.fullName,
          body,
          createdAt: new Date().toISOString(),
        })
        return route.fulfill({ status: 201, headers: corsHeaders })
      }
      return sendRows(route, comments.filter((comment) => comment.ticketId === ticketId))
    }
    if (url.pathname === '/rest/v1/ticket_events') {
      return sendRows(route, events.filter((event) => event.ticketId === ticketId))
    }

    return route.fulfill({ status: 404, headers: corsHeaders, json: { message: url.pathname } })
  })
}

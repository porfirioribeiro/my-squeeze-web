import type { H3Event } from 'h3'
import type { D1Database } from './d1'

export function useDB(event: H3Event): D1Database {
  const db = event.context.cloudflare?.env?.DB
  if (!db) {
    throw createError({ statusCode: 500, statusMessage: 'Database binding not available' })
  }
  return db as unknown as D1Database
}

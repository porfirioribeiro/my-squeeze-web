import type { H3Event } from 'h3'
import type { D1Database } from './d1'

const ITERATIONS = 100_000
const KEY_LENGTH = 32
const SESSION_COOKIE = 'squeeze_session'
const SESSION_DAYS = 30

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await pbkdf2(password, salt)
  return `pbkdf2:${toHex(salt)}:${toHex(key)}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, keyHex] = stored.split(':')
  if (scheme !== 'pbkdf2' || !saltHex || !keyHex) return false
  const key = await pbkdf2(password, fromHex(saltHex))
  return timingSafeEqual(toHex(key), keyHex)
}

async function pbkdf2(password: string, salt: Uint8Array): Promise<ArrayBuffer> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  return crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: salt as unknown as BufferSource,
      iterations: ITERATIONS,
    },
    material,
    KEY_LENGTH * 8,
  )
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

function toHex(bytes: ArrayBuffer | Uint8Array): string {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function fromHex(hex: string): Uint8Array {
  return new Uint8Array(hex.match(/.{2}/g)!.map((h) => Number.parseInt(h, 16)))
}

export async function createSession(db: D1Database, userId: string): Promise<string> {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)))
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString()
  await db
    .prepare('INSERT INTO auth_sessions (token, user_id, expires_at) VALUES (?, ?, ?)')
    .bind(token, userId, expires)
    .run()
  return token
}

export async function setSessionCookie(event: H3Event, token: string) {
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  })
}

export async function clearSessionCookie(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE, { httpOnly: true, secure: true, sameSite: 'lax', path: '/' })
}

export async function getSessionUser(db: D1Database, event: H3Event) {
  const token = getCookie(event, SESSION_COOKIE)
  if (!token) return null
  const row = await db
    .prepare(
      `SELECT u.id, u.email, u.name
       FROM auth_sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?`,
    )
    .bind(token, new Date().toISOString())
    .first<{ id: string; email: string; name: string }>()
  return row ?? null
}

export async function requireUser(db: D1Database, event: H3Event) {
  const user = await getSessionUser(db, event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Not authenticated' })
  }
  return user
}

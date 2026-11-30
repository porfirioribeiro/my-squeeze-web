export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: string; name?: string; password?: string }>(event)
  const email = body.email?.trim().toLowerCase()
  const name = body.name?.trim()
  const password = body.password ?? ''

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Valid email is required' })
  }
  if (!name) {
    throw createError({ statusCode: 400, statusMessage: 'Name is required' })
  }
  if (password.length < 8) {
    throw createError({ statusCode: 400, statusMessage: 'Password must be at least 8 characters' })
  }

  const db = useDB(event)
  const existing = await db.prepare('SELECT id FROM users WHERE email = ?').bind(email).first()
  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: 'An account with this email already exists',
    })
  }

  const passwordHash = await hashPassword(password)
  const id = crypto.randomUUID()
  await db
    .prepare('INSERT INTO users (id, email, name, password_hash) VALUES (?, ?, ?, ?)')
    .bind(id, email, name, passwordHash)
    .run()
  await db.prepare('INSERT INTO schedules (user_id) VALUES (?)').bind(id).run()

  const token = await createSession(db, id)
  await setSessionCookie(event, token)
  return { user: { id, email, name } }
})

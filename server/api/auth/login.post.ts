export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: string, password?: string }>(event)
  const email = body.email?.trim().toLowerCase()
  const password = body.password ?? ''

  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Email and password are required' })
  }

  const db = useDB(event)
  const user = await db
    .prepare('SELECT id, email, name, password_hash FROM users WHERE email = ?')
    .bind(email)
    .first<{ id: string, email: string, name: string, password_hash: string }>()

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid email or password' })
  }

  const token = await createSession(db, user.id)
  await setSessionCookie(event, token)
  return { user: { id: user.id, email: user.email, name: user.name } }
})

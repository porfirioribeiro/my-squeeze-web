export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const token = getCookie(event, 'squeeze_session')
  if (token) {
    await db.prepare('DELETE FROM auth_sessions WHERE token = ?').bind(token).run()
  }
  await clearSessionCookie(event)
  return { ok: true }
})

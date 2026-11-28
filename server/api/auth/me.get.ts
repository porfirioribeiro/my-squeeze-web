export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const user = await getSessionUser(db, event)
  return { user }
})

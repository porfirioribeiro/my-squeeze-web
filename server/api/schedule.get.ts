export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const user = await requireUser(db, event)

  const row = await db
    .prepare(
      `SELECT times, squeeze_seconds, relax_seconds, reps, sets, rest_seconds
       FROM schedules WHERE user_id = ?`,
    )
    .bind(user.id)
    .first<{
      times: string
      squeeze_seconds: number
      relax_seconds: number
      reps: number
      sets: number
      rest_seconds: number
    }>()

  if (!row) {
    await db.prepare('INSERT INTO schedules (user_id) VALUES (?)').bind(user.id).run()
    return defaultSchedule()
  }

  return {
    times: JSON.parse(row.times) as string[],
    squeezeSeconds: row.squeeze_seconds,
    relaxSeconds: row.relax_seconds,
    reps: row.reps,
    sets: row.sets,
    restSeconds: row.rest_seconds,
  }
})

function defaultSchedule() {
  return {
    times: ['08:00', '14:00', '20:00'],
    squeezeSeconds: 5,
    relaxSeconds: 5,
    reps: 10,
    sets: 3,
    restSeconds: 30,
  }
}

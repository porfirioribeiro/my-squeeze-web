export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const user = await requireUser(db, event)

  const row = await db
    .prepare(
      `SELECT times, long_squeeze_seconds, long_relax_seconds, long_reps, long_sets, long_rest_seconds, short_reps
       FROM schedules WHERE user_id = ?`,
    )
    .bind(user.id)
    .first<{
      times: string
      long_squeeze_seconds: number
      long_relax_seconds: number
      long_reps: number
      long_sets: number
      long_rest_seconds: number
      short_reps: number
    }>()

  if (!row) {
    await db.prepare('INSERT INTO schedules (user_id) VALUES (?)').bind(user.id).run()
    return defaultSchedule()
  }

  return {
    times: JSON.parse(row.times) as string[],
    long: {
      squeezeSeconds: row.long_squeeze_seconds,
      relaxSeconds: row.long_relax_seconds,
      reps: row.long_reps,
      sets: row.long_sets,
      restSeconds: row.long_rest_seconds,
    },
    short: {
      reps: row.short_reps,
    },
  }
})

function defaultSchedule() {
  return {
    times: ['08:00', '14:00', '20:00'],
    long: {
      squeezeSeconds: 10,
      relaxSeconds: 4,
      reps: 10,
      sets: 3,
      restSeconds: 30,
    },
    short: {
      reps: 10,
    },
  }
}

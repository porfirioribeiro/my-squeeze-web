export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const user = await requireUser(db, event)
  const body = await readBody<{
    times?: string[]
    squeezeSeconds?: number
    relaxSeconds?: number
    reps?: number
    sets?: number
    restSeconds?: number
  }>(event)

  const times = (body.times ?? [])
    .filter((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))
    .slice(0, 12)
    .sort()
  const clamp = (v: number | undefined, min: number, max: number, dflt: number) =>
    Math.min(max, Math.max(min, Number.isFinite(v) ? Math.round(v as number) : dflt))

  const schedule = {
    times,
    squeezeSeconds: clamp(body.squeezeSeconds, 2, 60, 5),
    relaxSeconds: clamp(body.relaxSeconds, 2, 60, 5),
    reps: clamp(body.reps, 1, 50, 10),
    sets: clamp(body.sets, 1, 10, 3),
    restSeconds: clamp(body.restSeconds, 5, 300, 30),
  }

  await db
    .prepare(
      `INSERT INTO schedules (user_id, times, squeeze_seconds, relax_seconds, reps, sets, rest_seconds, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
         times = excluded.times,
         squeeze_seconds = excluded.squeeze_seconds,
         relax_seconds = excluded.relax_seconds,
         reps = excluded.reps,
         sets = excluded.sets,
         rest_seconds = excluded.rest_seconds,
         updated_at = excluded.updated_at`,
    )
    .bind(
      user.id,
      JSON.stringify(schedule.times),
      schedule.squeezeSeconds,
      schedule.relaxSeconds,
      schedule.reps,
      schedule.sets,
      schedule.restSeconds,
    )
    .run()

  return schedule
})

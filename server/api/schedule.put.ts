export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const user = await requireUser(db, event)
  const body = await readBody<{
    times?: string[]
    long?: {
      squeezeSeconds?: number
      relaxSeconds?: number
      reps?: number
      sets?: number
      restSeconds?: number
    }
    short?: {
      reps?: number
    }
  }>(event)

  const times = (body.times ?? [])
    .filter((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))
    .slice(0, 12)
    .sort()
  const clamp = (v: number | undefined, min: number, max: number, dflt: number) =>
    Math.min(max, Math.max(min, Number.isFinite(v) ? Math.round(v as number) : dflt))

  const schedule = {
    times,
    long: {
      squeezeSeconds: clamp(body.long?.squeezeSeconds, 2, 60, 10),
      relaxSeconds: clamp(body.long?.relaxSeconds, 2, 60, 4),
      reps: clamp(body.long?.reps, 1, 50, 10),
      sets: clamp(body.long?.sets, 1, 10, 3),
      restSeconds: clamp(body.long?.restSeconds, 5, 300, 30),
    },
    short: {
      reps: clamp(body.short?.reps, 1, 50, 10),
    },
  }

  await db
    .prepare(
      `INSERT INTO schedules (user_id, times, long_squeeze_seconds, long_relax_seconds, long_reps, long_sets, long_rest_seconds, short_reps, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
         times = excluded.times,
         long_squeeze_seconds = excluded.long_squeeze_seconds,
         long_relax_seconds = excluded.long_relax_seconds,
         long_reps = excluded.long_reps,
         long_sets = excluded.long_sets,
         long_rest_seconds = excluded.long_rest_seconds,
         short_reps = excluded.short_reps,
         updated_at = excluded.updated_at`,
    )
    .bind(
      user.id,
      JSON.stringify(schedule.times),
      schedule.long.squeezeSeconds,
      schedule.long.relaxSeconds,
      schedule.long.reps,
      schedule.long.sets,
      schedule.long.restSeconds,
      schedule.short.reps,
    )
    .run()

  return schedule
})

export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const user = await requireUser(db, event)

  const rows = await db
    .prepare(
      `SELECT id, started_at, duration_seconds, reps_done, sets_done, squeeze_seconds, relax_seconds
       FROM exercise_logs
       WHERE user_id = ?
       ORDER BY started_at DESC
       LIMIT 100`,
    )
    .bind(user.id)
    .all<{
      id: number
      started_at: string
      duration_seconds: number
      reps_done: number
      sets_done: number
      squeeze_seconds: number
      relax_seconds: number
    }>()

  return {
    logs: (rows.results ?? []).map((r) => ({
      id: r.id,
      startedAt: r.started_at,
      durationSeconds: r.duration_seconds,
      repsDone: r.reps_done,
      setsDone: r.sets_done,
      squeezeSeconds: r.squeeze_seconds,
      relaxSeconds: r.relax_seconds,
    })),
  }
})

export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const user = await requireUser(db, event)
  const body = await readBody<{
    durationSeconds?: number
    repsDone?: number
    setsDone?: number
    squeezeSeconds?: number
    relaxSeconds?: number
  }>(event)

  const clamp = (v: number | undefined, min: number, max: number) =>
    Math.min(max, Math.max(min, Math.round(v ?? 0)))

  await db
    .prepare(
      `INSERT INTO exercise_logs (user_id, duration_seconds, reps_done, sets_done, squeeze_seconds, relax_seconds)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      user.id,
      clamp(body.durationSeconds, 0, 3600),
      clamp(body.repsDone, 0, 500),
      clamp(body.setsDone, 0, 50),
      clamp(body.squeezeSeconds, 0, 60),
      clamp(body.relaxSeconds, 0, 60),
    )
    .run()

  return { ok: true }
})

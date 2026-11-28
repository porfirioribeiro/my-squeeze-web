export interface Schedule {
  times: string[]
  squeezeSeconds: number
  relaxSeconds: number
  reps: number
  sets: number
  restSeconds: number
}

export interface ExerciseLog {
  id: number
  startedAt: string
  durationSeconds: number
  repsDone: number
  setsDone: number
  squeezeSeconds: number
  relaxSeconds: number
}

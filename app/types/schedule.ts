export interface LongExercise {
  reps: number
  squeezeSeconds: number
  relaxSeconds: number
  sets: number
  restSeconds: number
}

export interface ShortExercise {
  reps: number
}

export interface Schedule {
  times: string[]
  long: LongExercise
  short: ShortExercise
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

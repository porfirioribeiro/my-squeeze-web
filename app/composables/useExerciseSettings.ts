export interface ExerciseSettings {
  haptics: boolean
  sound: boolean
}

const DEFAULT_SETTINGS: ExerciseSettings = { haptics: true, sound: true }
const STORAGE_KEY = 'squeeze:settings'

export function useExerciseSettings() {
  const settings = useState<ExerciseSettings>('exercise:settings', () => ({ ...DEFAULT_SETTINGS }))
  const loaded = useState<boolean>('exercise:settings:loaded', () => false)

  if (import.meta.client && !loaded.value) {
    loaded.value = true
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ExerciseSettings>
        settings.value = { ...DEFAULT_SETTINGS, ...parsed }
      }
    } catch {
      settings.value = { ...DEFAULT_SETTINGS }
    }
  }

  function update(patch: Partial<ExerciseSettings>) {
    settings.value = { ...settings.value, ...patch }
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings.value))
    }
  }

  return { settings, update }
}

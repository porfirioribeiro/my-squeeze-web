export function useExerciseFeedback() {
  const { settings } = useExerciseSettings()
  let audioCtx: AudioContext | null = null

  function vibrate(pattern: number | number[]) {
    if (!settings.value.haptics) return
    if (import.meta.client && 'vibrate' in navigator) {
      navigator.vibrate(pattern)
    }
  }

  function beep(frequency: number, duration = 0.15) {
    if (!settings.value.sound || !import.meta.client) return
    try {
      audioCtx ??= new AudioContext()
      if (audioCtx.state === 'suspended') {
        audioCtx.resume()
      }
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'sine'
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.3, audioCtx.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration)
      osc.connect(gain).connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + duration)
    } catch {
      // audio unavailable: silently ignore
    }
  }

  function started() {
    vibrate(80)
    beep(880)
  }

  function stopped() {
    vibrate([60, 60, 60])
    beep(440, 0.2)
  }

  function squeeze() {
    vibrate(40)
    beep(880)
  }

  function relax() {
    beep(520)
  }

  function rest() {
    vibrate([40, 60, 40])
    beep(400, 0.25)
  }

  function done() {
    vibrate([80, 60, 80, 60, 160])
    beep(660, 0.15)
    setTimeout(() => beep(880, 0.2), 150)
  }

  return { started, stopped, squeeze, relax, rest, done }
}

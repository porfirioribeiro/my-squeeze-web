<script setup lang="ts">
import type { Schedule } from '~/types/schedule'

definePageMeta({ layout: 'app', middleware: 'auth' })

const { data: schedule } = await useFetch<Schedule>('/api/schedule')
const feedback = useExerciseFeedback()

type Phase = 'idle' | 'squeeze' | 'relax' | 'rest' | 'done'
type Kind = 'long' | 'short'
const phase = ref<Phase>('idle')
const kind = ref<Kind>('long')
const remaining = ref(0)
const rep = ref(0)
const set = ref(1)
const totalRepsDone = ref(0)
const startedAt = ref<number | null>(null)
const saving = ref(false)
const savedMessage = ref('')

const cfg = computed(
  () =>
    schedule.value ?? {
      times: [],
      long: {
        squeezeSeconds: 10,
        relaxSeconds: 4,
        reps: 10,
        sets: 3,
        restSeconds: 30,
      },
      short: { reps: 10 },
    },
)

const current = computed(() =>
  kind.value === 'long'
    ? cfg.value.long
    : { reps: cfg.value.short.reps, squeezeSeconds: 1, relaxSeconds: 1, sets: 1, restSeconds: 0 },
)

let timer: ReturnType<typeof setInterval> | null = null

const phaseLabel: Record<Phase, string> = {
  idle: 'Ready?',
  squeeze: 'Squeeze!',
  relax: 'Relax',
  rest: 'Rest',
  done: 'Session complete 🎉',
}

const phaseColor: Record<Phase, string> = {
  idle: 'text-base-content',
  squeeze: 'text-success',
  relax: 'text-info',
  rest: 'text-warning',
  done: 'text-primary',
}

function tick() {
  remaining.value--
  if (remaining.value > 0) return
  if (phase.value === 'squeeze') {
    totalRepsDone.value++
    const c = current.value
    if (rep.value >= c.reps) {
      if (kind.value === 'long' && set.value >= c.sets) {
        kind.value = 'short'
        rep.value = 1
        phase.value = 'squeeze'
        remaining.value = current.value.squeezeSeconds
        feedback.squeeze()
        return
      }
      if (kind.value === 'long') {
        set.value++
        rep.value = 1
        phase.value = 'rest'
        remaining.value = c.restSeconds
        feedback.rest()
        return
      }
      stopTimer()
      phase.value = 'done'
      feedback.done()
      saveLog()
      return
    }
    rep.value++
    phase.value = 'relax'
    remaining.value = c.relaxSeconds
    feedback.relax()
  } else if (phase.value === 'relax') {
    phase.value = 'squeeze'
    remaining.value = current.value.squeezeSeconds
    feedback.squeeze()
  } else if (phase.value === 'rest') {
    phase.value = 'squeeze'
    remaining.value = current.value.squeezeSeconds
    feedback.squeeze()
  }
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function start() {
  feedback.started()
  phase.value = 'squeeze'
  kind.value = 'long'
  rep.value = 1
  set.value = 1
  totalRepsDone.value = 0
  startedAt.value = Date.now()
  remaining.value = cfg.value.long.squeezeSeconds
  savedMessage.value = ''
  stopTimer()
  timer = setInterval(tick, 1000)
}

function abort() {
  stopTimer()
  feedback.stopped()
  if (startedAt.value && totalRepsDone.value > 0) {
    phase.value = 'done'
    saveLog()
  } else {
    reset()
  }
}

function reset() {
  phase.value = 'idle'
  kind.value = 'long'
  rep.value = 0
  set.value = 1
  totalRepsDone.value = 0
  startedAt.value = null
  savedMessage.value = ''
}

async function saveLog() {
  saving.value = true
  try {
    await $fetch('/api/exercise-logs', {
      method: 'POST',
      body: {
        durationSeconds: startedAt.value ? Math.round((Date.now() - startedAt.value) / 1000) : 0,
        repsDone: totalRepsDone.value,
        setsDone: set.value,
        squeezeSeconds: cfg.value.long.squeezeSeconds,
        relaxSeconds: cfg.value.long.relaxSeconds,
      },
    })
    savedMessage.value = 'Saved to your history!'
  } catch {
    savedMessage.value = 'Could not save the session, sorry.'
  } finally {
    saving.value = false
  }
}

onUnmounted(stopTimer)

const progress = computed(() => {
  if (phase.value === 'idle') return 0
  const total = cfg.value.long.reps * cfg.value.long.sets + cfg.value.short.reps
  return Math.round((totalRepsDone.value / total) * 100)
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="card bg-base-100 shadow-sm">
      <div class="card-body items-center text-center">
        <div
          class="radial-progress text-primary"
          :style="{ '--value': progress }"
          role="progressbar"
        >
          <span class="text-5xl font-bold tabular-nums" :class="phaseColor[phase]">
            {{ remaining > 0 ? remaining : '' }}
          </span>
        </div>
        <h2 class="text-2xl font-bold" :class="phaseColor[phase]">{{ phaseLabel[phase] }}</h2>

        <p v-if="phase === 'idle'" class="text-base-content/70">
          {{ cfg.long.reps }} × {{ cfg.long.squeezeSeconds }}s long squeezes in
          {{ cfg.long.sets }} sets ({{ cfg.long.relaxSeconds }}s relax between reps), then
          {{ cfg.short.reps }} quick squeezes.
        </p>
        <p v-else-if="phase === 'done'" class="text-base-content/70">
          {{ totalRepsDone }} reps done. {{ savedMessage }}
        </p>
        <p v-else class="text-base-content/70">
          <template v-if="kind === 'long'">
            Long · Rep {{ rep }} of {{ cfg.long.reps }} · Set {{ set }} of {{ cfg.long.sets }}
          </template>
          <template v-else> Quick · {{ rep }} of {{ cfg.short.reps }} </template>
        </p>

        <div class="mt-4 flex w-full gap-3">
          <button
            v-if="phase === 'idle' || phase === 'done'"
            class="btn btn-primary btn-lg flex-1"
            @click="start()"
          >
            {{ phase === 'done' ? 'Go again' : 'Start' }}
          </button>
          <button v-else class="btn btn-error btn-lg flex-1" @click="abort()">Stop</button>
        </div>
      </div>
    </div>

    <div class="card bg-base-100 shadow-sm">
      <div class="card-body p-4">
        <h3 class="font-semibold">How to</h3>
        <ul class="list-inside list-disc text-sm text-base-content/70">
          <li>Tighten your pelvic floor muscles when the timer says squeeze.</li>
          <li>Hold for the full squeeze time on long exercises, quick pulses on short ones.</li>
          <li>Keep breathing normally, don't hold your breath.</li>
          <li>Fully relax between squeezes — the rest is part of the exercise.</li>
        </ul>
      </div>
    </div>
  </div>
</template>

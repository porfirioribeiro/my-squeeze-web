<script setup lang="ts">
import type { Schedule } from '~/types/schedule'

definePageMeta({ layout: 'app', middleware: 'auth' })

const { data: schedule } = await useFetch<Schedule>('/api/schedule')

type Phase = 'idle' | 'squeeze' | 'relax' | 'rest' | 'done'
const phase = ref<Phase>('idle')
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
      squeezeSeconds: 5,
      relaxSeconds: 5,
      reps: 10,
      sets: 3,
      restSeconds: 30,
    },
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
    if (rep.value >= cfg.value.reps) {
      if (set.value >= cfg.value.sets) {
        stopTimer()
        phase.value = 'done'
        saveLog()
        return
      }
      set.value++
      rep.value = 1
      phase.value = 'rest'
      remaining.value = cfg.value.restSeconds
    } else {
      rep.value++
      phase.value = 'relax'
      remaining.value = cfg.value.relaxSeconds
    }
  } else if (phase.value === 'relax') {
    phase.value = 'squeeze'
    remaining.value = cfg.value.squeezeSeconds
  } else if (phase.value === 'rest') {
    phase.value = 'squeeze'
    remaining.value = cfg.value.squeezeSeconds
  }
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function start() {
  phase.value = 'squeeze'
  rep.value = 1
  set.value = 1
  totalRepsDone.value = 0
  startedAt.value = Date.now()
  remaining.value = cfg.value.squeezeSeconds
  savedMessage.value = ''
  stopTimer()
  timer = setInterval(tick, 1000)
}

function abort() {
  stopTimer()
  if (startedAt.value && totalRepsDone.value > 0) {
    phase.value = 'done'
    saveLog()
  } else {
    reset()
  }
}

function reset() {
  phase.value = 'idle'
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
        squeezeSeconds: cfg.value.squeezeSeconds,
        relaxSeconds: cfg.value.relaxSeconds,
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
  const total = cfg.value.reps * cfg.value.sets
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
          {{ cfg.reps }} squeezes × {{ cfg.squeezeSeconds }}s, {{ cfg.sets }} sets,
          {{ cfg.relaxSeconds }}s relax between reps.
        </p>
        <p v-else-if="phase === 'done'" class="text-base-content/70">
          {{ totalRepsDone }} reps across {{ set }} sets. {{ savedMessage }}
        </p>
        <p v-else class="text-base-content/70">
          Rep {{ rep }} of {{ cfg.reps }} · Set {{ set }} of {{ cfg.sets }}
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
          <li>Keep breathing normally, don't hold your breath.</li>
          <li>Fully relax between squeezes — the rest is part of the exercise.</li>
        </ul>
      </div>
    </div>
  </div>
</template>

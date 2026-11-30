<script setup lang="ts">
import type { Schedule } from '~/types/schedule'

definePageMeta({ layout: 'app', middleware: 'auth' })

const { data: initial } = await useFetch<Schedule>('/api/schedule')

const times = ref<string[]>([...(initial.value?.times ?? [])])
const longSqueezeSeconds = ref(initial.value?.long.squeezeSeconds ?? 10)
const longRelaxSeconds = ref(initial.value?.long.relaxSeconds ?? 4)
const longReps = ref(initial.value?.long.reps ?? 10)
const longSets = ref(initial.value?.long.sets ?? 3)
const longRestSeconds = ref(initial.value?.long.restSeconds ?? 30)
const shortReps = ref(initial.value?.short.reps ?? 10)

const saving = ref(false)
const saved = ref(false)
const error = ref('')

function addTime() {
  if (times.value.length >= 12) return
  const last = times.value[times.value.length - 1]
  const [h = 8, m = 0] = (last ?? '08:00').split(':').map(Number)
  times.value.push(`${String((h + 3) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
}

function removeTime(index: number) {
  times.value.splice(index, 1)
}

async function save() {
  saving.value = true
  saved.value = false
  error.value = ''
  try {
    const updated = await $fetch<Schedule>('/api/schedule', {
      method: 'PUT',
      body: {
        times: times.value,
        long: {
          squeezeSeconds: longSqueezeSeconds.value,
          relaxSeconds: longRelaxSeconds.value,
          reps: longReps.value,
          sets: longSets.value,
          restSeconds: longRestSeconds.value,
        },
        short: {
          reps: shortReps.value,
        },
      },
    })
    times.value = updated.times
    saved.value = true
  } catch (e: any) {
    error.value = e?.statusMessage || 'Could not save schedule'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="card bg-base-100 shadow-sm">
      <div class="card-body gap-4">
        <h2 class="card-title">Exercise plan</h2>

        <div class="flex flex-col gap-2">
          <span class="text-sm font-medium">Session times</span>
          <div v-for="(time, i) in times" :key="i" class="flex items-center gap-2">
            <input
              :model-value="time"
              type="time"
              class="input flex-1"
              @update:model-value="times[i] = $event"
            />
            <button class="btn btn-ghost btn-sm text-error" @click="removeTime(i)">✕</button>
          </div>
          <button class="btn btn-outline btn-sm" :disabled="times.length >= 12" @click="addTime()">
            + Add time
          </button>
        </div>

        <div class="divider my-1">Long (slow) exercises</div>

        <fieldset class="fieldset">
          <legend class="fieldset-legend">Squeeze: {{ longSqueezeSeconds }}s</legend>
          <input
            v-model.number="longSqueezeSeconds"
            type="range"
            min="2"
            max="60"
            class="range range-primary"
          />
        </fieldset>
        <fieldset class="fieldset">
          <legend class="fieldset-legend">Relax between reps: {{ longRelaxSeconds }}s</legend>
          <input
            v-model.number="longRelaxSeconds"
            type="range"
            min="2"
            max="60"
            class="range range-primary"
          />
        </fieldset>
        <fieldset class="fieldset">
          <legend class="fieldset-legend">Reps per set: {{ longReps }}</legend>
          <input
            v-model.number="longReps"
            type="range"
            min="1"
            max="50"
            class="range range-primary"
          />
        </fieldset>
        <fieldset class="fieldset">
          <legend class="fieldset-legend">Sets: {{ longSets }}</legend>
          <input
            v-model.number="longSets"
            type="range"
            min="1"
            max="10"
            class="range range-primary"
          />
        </fieldset>
        <fieldset class="fieldset">
          <legend class="fieldset-legend">Rest between sets: {{ longRestSeconds }}s</legend>
          <input
            v-model.number="longRestSeconds"
            type="range"
            min="5"
            max="300"
            class="range range-primary"
          />
        </fieldset>

        <div class="divider my-1">Short (quick) exercises</div>

        <fieldset class="fieldset">
          <legend class="fieldset-legend">Quick squeezes: {{ shortReps }}</legend>
          <input
            v-model.number="shortReps"
            type="range"
            min="1"
            max="50"
            class="range range-primary"
          />
        </fieldset>

        <div v-if="saved" class="alert alert-success text-sm">Plan saved!</div>
        <div v-if="error" class="alert alert-error text-sm">{{ error }}</div>

        <button class="btn btn-primary btn-lg" :disabled="saving" @click="save()">
          <span v-if="saving" class="loading loading-spinner" />
          Save plan
        </button>
      </div>
    </div>
  </div>
</template>

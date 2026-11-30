<script setup lang="ts">
import type { Schedule } from '~/types/schedule'

definePageMeta({ layout: 'app', middleware: 'auth' })

const { data: initial } = await useFetch<Schedule>('/api/schedule')

const times = ref<string[]>([...(initial.value?.times ?? [])])
const squeezeSeconds = ref(initial.value?.squeezeSeconds ?? 5)
const relaxSeconds = ref(initial.value?.relaxSeconds ?? 5)
const reps = ref(initial.value?.reps ?? 10)
const sets = ref(initial.value?.sets ?? 3)
const restSeconds = ref(initial.value?.restSeconds ?? 30)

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
        squeezeSeconds: squeezeSeconds.value,
        relaxSeconds: relaxSeconds.value,
        reps: reps.value,
        sets: sets.value,
        restSeconds: restSeconds.value,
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
        <h2 class="card-title">Daily schedule</h2>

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

        <div class="divider my-1">Exercise</div>

        <fieldset class="fieldset">
          <legend class="fieldset-legend">Squeeze: {{ squeezeSeconds }}s</legend>
          <input
            v-model.number="squeezeSeconds"
            type="range"
            min="2"
            max="60"
            class="range range-primary"
          />
        </fieldset>
        <fieldset class="fieldset">
          <legend class="fieldset-legend">Relax between reps: {{ relaxSeconds }}s</legend>
          <input
            v-model.number="relaxSeconds"
            type="range"
            min="2"
            max="60"
            class="range range-primary"
          />
        </fieldset>
        <fieldset class="fieldset">
          <legend class="fieldset-legend">Reps per set: {{ reps }}</legend>
          <input v-model.number="reps" type="range" min="1" max="50" class="range range-primary" />
        </fieldset>
        <fieldset class="fieldset">
          <legend class="fieldset-legend">Sets: {{ sets }}</legend>
          <input v-model.number="sets" type="range" min="1" max="10" class="range range-primary" />
        </fieldset>
        <fieldset class="fieldset">
          <legend class="fieldset-legend">Rest between sets: {{ restSeconds }}s</legend>
          <input
            v-model.number="restSeconds"
            type="range"
            min="5"
            max="300"
            class="range range-primary"
          />
        </fieldset>

        <div v-if="saved" class="alert alert-success text-sm">Schedule saved!</div>
        <div v-if="error" class="alert alert-error text-sm">{{ error }}</div>

        <button class="btn btn-primary btn-lg" :disabled="saving" @click="save()">
          <span v-if="saving" class="loading loading-spinner" />
          Save schedule
        </button>
      </div>
    </div>
  </div>
</template>

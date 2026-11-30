<script setup lang="ts">
import type { ExerciseLog } from '~/types/schedule'

definePageMeta({ layout: 'app', middleware: 'auth' })

const { data } = await useFetch<{ logs: ExerciseLog[] }>('/api/exercise-logs')

const logs = computed(() => data.value?.logs ?? [])
const totalReps = computed(() => logs.value.reduce((sum, l) => sum + l.repsDone, 0))
const streak = computed(() => {
  const days = new Set(logs.value.map((l) => l.startedAt.slice(0, 10)))
  let count = 0
  const d = new Date()
  while (days.has(d.toISOString().slice(0, 10))) {
    count++
    d.setDate(d.getDate() - 1)
  }
  return count
})

function fmtDuration(s: number): string {
  const m = Math.floor(s / 60)
  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="stats stats-vertical bg-base-100 shadow-sm">
      <div class="stat">
        <div class="stat-title">Sessions logged</div>
        <div class="stat-value text-primary">{{ logs.length }}</div>
      </div>
      <div class="stat">
        <div class="stat-title">Total reps</div>
        <div class="stat-value text-secondary">{{ totalReps }}</div>
      </div>
      <div class="stat">
        <div class="stat-title">Day streak</div>
        <div class="stat-value text-accent">{{ streak }}</div>
      </div>
    </div>

    <div class="card bg-base-100 shadow-sm">
      <div class="card-body gap-2 p-4">
        <h3 class="font-semibold">Recent sessions</h3>
        <div v-if="!logs.length" class="text-sm text-base-content/70">
          Nothing here yet — do your first session!
        </div>
        <div
          v-for="log in logs"
          :key="log.id"
          class="flex items-center justify-between rounded-lg bg-base-200 px-4 py-3 text-sm"
        >
          <div>
            <div class="font-medium">
              {{ log.startedAt.slice(0, 10) }} {{ log.startedAt.slice(11, 16) }}
            </div>
            <div class="text-base-content/70">
              {{ log.repsDone }} reps · {{ log.setsDone }} sets · {{ log.squeezeSeconds }}s squeezes
            </div>
          </div>
          <div class="font-medium">{{ fmtDuration(log.durationSeconds) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

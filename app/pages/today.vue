<script setup lang="ts">
import type { Schedule, ExerciseLog } from '~/types/schedule'

definePageMeta({ layout: 'app', middleware: 'auth' })

const { data: schedule } = await useFetch<Schedule>('/api/schedule')
const { data: logsData, refresh } = await useFetch<{ logs: ExerciseLog[] }>('/api/exercise-logs')

const todayLogs = computed(() =>
  (logsData.value?.logs ?? []).filter(l => l.startedAt.slice(0, 10) === new Date().toISOString().slice(0, 10)),
)

function doneForTime(time: string): boolean {
  return todayLogs.value.some((l) => {
    const logHour = Number(l.startedAt.slice(11, 13))
    const schedHour = Number(time.slice(0, 2))
    return Math.abs(logHour - schedHour) < 2
  })
}

const doneCount = computed(() => todayLogs.value.length)
const goal = computed(() => schedule.value?.times.length ?? 0)

function fmtDuration(s: number): string {
  const m = Math.floor(s / 60)
  return m > 0 ? `${m}m` : `${s}s`
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="card bg-base-100 shadow-sm">
      <div class="card-body items-center text-center">
        <h2 class="card-title">Today</h2>
        <progress class="progress progress-primary w-full" :value="doneCount" :max="goal || 1" />
        <p class="text-base-content/70">
          {{ doneCount }} of {{ goal }} sessions done
        </p>
        <NuxtLink to="/exercise" class="btn btn-primary btn-lg btn-block mt-2">
          💪 Start session
        </NuxtLink>
      </div>
    </div>

    <div class="card bg-base-100 shadow-sm">
      <div class="card-body gap-3 p-4">
        <h3 class="font-semibold">Your plan</h3>
        <div
          v-for="time in schedule?.times ?? []"
          :key="time"
          class="flex items-center justify-between rounded-lg bg-base-200 px-4 py-3"
        >
          <span class="text-lg font-medium">{{ time }}</span>
          <span v-if="doneForTime(time)" class="badge badge-success badge-lg">Done</span>
          <NuxtLink v-else to="/exercise" class="btn btn-primary btn-sm">Go</NuxtLink>
        </div>
        <p v-if="!schedule?.times.length" class="text-sm text-base-content/70">
          No schedule yet — set one up in the Schedule tab.
        </p>
      </div>
    </div>

    <div v-if="todayLogs.length" class="card bg-base-100 shadow-sm">
      <div class="card-body gap-2 p-4">
        <h3 class="font-semibold">Today's sessions</h3>
        <div v-for="log in todayLogs" :key="log.id" class="text-sm text-base-content/70">
          {{ log.startedAt.slice(11, 16) }} · {{ log.repsDone }} reps · {{ log.setsDone }} sets ·
          {{ fmtDuration(log.durationSeconds) }}
        </div>
      </div>
    </div>
  </div>
</template>

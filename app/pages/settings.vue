<script setup lang="ts">
definePageMeta({ layout: 'app', middleware: 'auth' })

const { settings, update } = useExerciseSettings()
</script>

<template>
  <div class="flex flex-col gap-6">
    <h1 class="text-2xl font-bold">Settings</h1>

    <div class="card bg-base-100 shadow-sm">
      <div class="card-body gap-2 p-4">
        <h2 class="mb-2 font-semibold">Exercise feedback</h2>

        <div class="flex items-center justify-between gap-4 py-2">
          <div>
            <div class="font-medium">Haptic feedback</div>
            <div class="text-sm text-base-content/70">
              Vibrate when the exercise starts, stops and changes phase.
            </div>
          </div>
          <input
            type="checkbox"
            class="toggle toggle-primary"
            :checked="settings.haptics"
            @change="update({ haptics: ($event.target as HTMLInputElement).checked })"
          />
        </div>

        <div class="flex items-center justify-between gap-4 py-2">
          <div>
            <div class="font-medium">Sound</div>
            <div class="text-sm text-base-content/70">
              Play a tone when the exercise starts, stops and changes phase.
            </div>
          </div>
          <input
            type="checkbox"
            class="toggle toggle-primary"
            :checked="settings.sound"
            @change="update({ sound: ($event.target as HTMLInputElement).checked })"
          />
        </div>
      </div>
    </div>

    <div class="text-sm text-base-content/70">Preferences are stored on this device.</div>
  </div>
</template>

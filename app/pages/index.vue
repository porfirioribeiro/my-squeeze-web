<script setup lang="ts">
definePageMeta({ middleware: 'guest' })
</script>

<template>
  <div class="flex min-h-dvh flex-col justify-center gap-8 p-8">
    <div class="text-center">
      <div class="text-6xl">💪</div>
      <h1 class="mt-4 text-4xl font-bold">Squeeze</h1>
      <p class="mt-2 text-base-content/70">
        Guided Kegel exercises with a daily schedule that fits in your pocket.
      </p>
    </div>

    <div class="flex flex-col gap-3">
      <NuxtLink to="/register" class="btn btn-primary btn-lg">Get started</NuxtLink>
      <NuxtLink to="/login" class="btn btn-outline btn-lg">Log in</NuxtLink>
    </div>
  </div>
</template>

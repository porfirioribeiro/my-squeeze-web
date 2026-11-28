<script setup lang="ts">
definePageMeta({ middleware: 'guest' })

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    await navigateTo('/today', { replace: true })
  }
  catch (e: any) {
    error.value = e?.statusMessage || e?.data?.statusMessage || 'Login failed'
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-dvh flex-col justify-center gap-6 p-8">
    <h1 class="text-3xl font-bold">Welcome back</h1>

    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <label class="form-control">
        <span class="label-text mb-1">Email</span>
        <input
          v-model="email"
          type="email"
          autocomplete="email"
          required
          class="input input-bordered"
          placeholder="you@example.com"
        >
      </label>
      <label class="form-control">
        <span class="label-text mb-1">Password</span>
        <input
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          class="input input-bordered"
          placeholder="••••••••"
        >
      </label>

      <div v-if="error" class="alert alert-error text-sm">{{ error }}</div>

      <button type="submit" class="btn btn-primary btn-lg" :disabled="loading">
        <span v-if="loading" class="loading loading-spinner" />
        Log in
      </button>
    </form>

    <p class="text-center text-sm text-base-content/70">
      No account yet?
      <NuxtLink to="/register" class="link link-primary">Sign up</NuxtLink>
    </p>
  </div>
</template>

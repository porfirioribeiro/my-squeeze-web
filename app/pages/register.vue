<script setup lang="ts">
definePageMeta({ middleware: 'guest' })

const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: { name: name.value, email: email.value, password: password.value },
    })
    await navigateTo('/today', { replace: true })
  } catch (e: any) {
    error.value = e?.statusMessage || e?.data?.statusMessage || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-dvh flex-col justify-center gap-6 p-8">
    <h1 class="text-3xl font-bold">Create your account</h1>

    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <fieldset class="fieldset">
        <legend class="fieldset-legend">Name</legend>
        <input
          v-model="name"
          type="text"
          autocomplete="name"
          required
          class="input"
          placeholder="Your name"
        />
      </fieldset>
      <fieldset class="fieldset">
        <legend class="fieldset-legend">Email</legend>
        <input
          v-model="email"
          type="email"
          autocomplete="email"
          required
          class="input"
          placeholder="you@example.com"
        />
      </fieldset>
      <fieldset class="fieldset">
        <legend class="fieldset-legend">Password</legend>
        <input
          v-model="password"
          type="password"
          autocomplete="new-password"
          required
          minlength="8"
          class="input"
          placeholder="At least 8 characters"
        />
      </fieldset>

      <div v-if="error" class="alert alert-error text-sm">{{ error }}</div>

      <button type="submit" class="btn btn-primary btn-lg" :disabled="loading">
        <span v-if="loading" class="loading loading-spinner" />
        Sign up
      </button>
    </form>

    <p class="text-center text-sm text-base-content/70">
      Already have an account?
      <NuxtLink to="/login" class="link link-primary">Log in</NuxtLink>
    </p>
  </div>
</template>

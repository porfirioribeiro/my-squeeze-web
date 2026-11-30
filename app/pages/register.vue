<script setup lang="ts">
definePageMeta({ middleware: 'guest' })

const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const { register } = useAuth()

async function submit() {
  loading.value = true
  error.value = ''
  try {
    await register(name.value, email.value, password.value)
    await navigateTo('/today', { replace: true })
  } catch (e: any) {
    error.value = e?.statusMessage || e?.data?.statusMessage || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-dvh flex-col justify-center p-6">
    <div class="mx-auto w-full max-w-sm">
      <div class="mb-8 text-center">
        <div class="mb-2 text-5xl">💪</div>
        <h1 class="text-3xl font-bold">Create your account</h1>
        <p class="mt-1 text-sm text-base-content/70">A few minutes a day is all it takes</p>
      </div>

      <div class="card bg-base-100 shadow-sm">
        <div class="card-body gap-4">
          <form class="flex flex-col gap-4" @submit.prevent="submit">
            <label class="form-control w-full">
              <div class="label pb-1">
                <span class="label-text font-medium">Name</span>
              </div>
              <input
                v-model="name"
                type="text"
                autocomplete="name"
                required
                class="input input-bordered w-full"
                placeholder="Your name"
              />
            </label>
            <label class="form-control w-full">
              <div class="label pb-1">
                <span class="label-text font-medium">Email</span>
              </div>
              <input
                v-model="email"
                type="email"
                autocomplete="email"
                required
                class="input input-bordered w-full"
                placeholder="you@example.com"
              />
            </label>
            <label class="form-control w-full">
              <div class="label pb-1">
                <span class="label-text font-medium">Password</span>
              </div>
              <input
                v-model="password"
                type="password"
                autocomplete="new-password"
                required
                minlength="8"
                class="input input-bordered w-full"
                placeholder="Password (at least 8 characters)"
              />
            </label>

            <div v-if="error" role="alert" class="alert alert-error text-sm">{{ error }}</div>

            <button type="submit" class="btn btn-primary btn-lg mt-2 w-full" :disabled="loading">
              <span v-if="loading" class="loading loading-spinner" />
              Sign up
            </button>
          </form>

          <p class="text-center text-sm text-base-content/70">
            Already have an account?
            <NuxtLink to="/login" class="link link-primary">Log in</NuxtLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'guest' })

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const { login } = useAuth()
const route = useRoute()

const redirectTarget = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') ? target : '/today'
})

async function submit() {
  loading.value = true
  error.value = ''
  try {
    await login(email.value, password.value)
    await navigateTo(redirectTarget.value, { replace: true })
  } catch (e: any) {
    error.value = e?.statusMessage || e?.data?.statusMessage || 'Login failed'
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
        <h1 class="text-3xl font-bold">Welcome back</h1>
        <p class="mt-1 text-sm text-base-content/70">Log in to keep your streak going</p>
      </div>

      <div class="card bg-base-100 shadow-sm">
        <div class="card-body gap-4">
          <form class="flex flex-col gap-4" @submit.prevent="submit">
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
                autocomplete="current-password"
                required
                class="input input-bordered w-full"
                placeholder="Password"
              />
            </label>

            <div v-if="error" role="alert" class="alert alert-error text-sm">{{ error }}</div>

            <button type="submit" class="btn btn-primary btn-lg mt-2 w-full" :disabled="loading">
              <span v-if="loading" class="loading loading-spinner" />
              Log in
            </button>
          </form>

          <p class="text-center text-sm text-base-content/70">
            No account yet?
            <NuxtLink to="/register" class="link link-primary">Sign up</NuxtLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

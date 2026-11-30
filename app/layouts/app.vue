<script setup lang="ts">
const { user, fetched, fetchUser, logout } = useAuth()
if (!fetched.value) {
  await fetchUser()
}

const route = useRoute()
const navItems = computed(() => [
  { to: '/today', label: 'Today', icon: '🏠' },
  { to: '/exercise', label: 'Exercise', icon: '💪' },
  { to: '/schedule', label: 'Schedule', icon: '📅' },
  { to: '/history', label: 'History', icon: '📊' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
])
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-base-200">
    <header
      class="navbar bg-base-100 px-4 pt-[env(safe-area-inset-top)] text-base-content shadow-sm"
    >
      <div class="flex-1 font-bold">Squeeze</div>
      <div class="flex-none gap-2">
        <span class="text-sm opacity-70">{{ user?.name }}</span>
        <button class="btn btn-ghost btn-sm" @click="logout()">Log out</button>
      </div>
    </header>

    <main class="mx-auto w-full max-w-md flex-1 p-4 pb-24">
      <slot />
    </main>

    <nav class="dock dock-md">
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="text-xs"
        :class="{ 'dock-active text-primary': route.path === item.to }"
      >
        <span class="text-lg">{{ item.icon }}</span>
        <span class="dock-label">{{ item.label }}</span>
      </NuxtLink>
    </nav>
  </div>
</template>

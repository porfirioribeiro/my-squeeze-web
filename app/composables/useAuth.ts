export interface AuthUser {
  id: string
  email: string
  name: string
}

export function useAuth() {
  const user = useState<AuthUser | null>('auth:user', () => null)
  const fetched = useState<boolean>('auth:fetched', () => false)

  async function fetchUser() {
    const { data } = await useFetch<{ user: AuthUser | null }>('/api/auth/me', { key: 'auth:me' })
    user.value = data.value?.user ?? null
    fetched.value = true
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  return { user, fetched, fetchUser, logout }
}

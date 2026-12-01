export interface AuthUser {
  id: string
  email: string
  name: string
}

export function useAuth() {
  const user = useState<AuthUser | null>('auth:user', () => null)
  const fetched = useState<boolean>('auth:fetched', () => false)

  async function fetchUser() {
    try {
      const { user: me } = await $fetch<{ user: AuthUser | null }>('/api/auth/me')
      user.value = me
    } catch {
      user.value = null
    } finally {
      fetched.value = true
    }
  }

  async function login(email: string, password: string) {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    await fetchUser()
  }

  async function register(name: string, email: string, password: string) {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: { name, email, password },
    })
    await fetchUser()
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  return { user, fetched, fetchUser, login, register, logout }
}

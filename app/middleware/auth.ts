export default defineNuxtRouteMiddleware(async () => {
  const { user, fetched, fetchUser } = useAuth()
  if (!fetched.value) {
    await fetchUser()
  }
  if (!user.value) {
    return navigateTo('/login')
  }
})

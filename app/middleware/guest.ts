export default defineNuxtRouteMiddleware(async (to) => {
  const { user, fetched, fetchUser } = useAuth()
  if (!fetched.value) {
    await fetchUser()
  }
  if (user.value) {
    const target = to.query.redirect
    const path = typeof target === 'string' && target.startsWith('/') ? target : '/today'
    return navigateTo(path, { replace: true })
  }
})

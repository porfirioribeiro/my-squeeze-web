export default defineNuxtRouteMiddleware(async (to) => {
  const { user, fetched, fetchUser } = useAuth()
  if (!fetched.value) {
    await fetchUser()
  }
  if (!user.value) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } }, { replace: true })
  }
})

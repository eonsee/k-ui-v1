export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  let viewTransition: ViewTransition | null = null
  let cleanupTimer: ReturnType<typeof setTimeout> | undefined

  const cleanup = () => {
    if (cleanupTimer) {
      clearTimeout(cleanupTimer)
      cleanupTimer = undefined
    }
    document.documentElement.classList.remove('route-transition', 'route-morph')
  }

  router.beforeEach((to, from) => {
    if (to.path === from.path) return

    cleanup()
    viewTransition = null

    const root = document.documentElement
    root.classList.add('route-transition')
    if (window.scrollY === 0 && (from.path === '/' || to.path === '/')) {
      root.classList.add('route-morph')
    }

    cleanupTimer = setTimeout(cleanup, 2000)
  })

  nuxtApp.hook('page:view-transition:start', (transition) => {
    viewTransition = transition
    transition.finished.catch(() => {}).finally(cleanup)
  })

  router.afterEach(() => {
    if (!viewTransition) cleanup()
  })

  router.onError(cleanup)
})

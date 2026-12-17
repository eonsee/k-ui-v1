export default defineNuxtPlugin(() => {
  const colorMode = useColorMode()

  watchEffect(() => {
    if (import.meta.server) return
    const root = document.documentElement
    root.setAttribute('data-theme', colorMode.value === 'dark' ? 'dark' : 'light')
    root.setAttribute('data-season', 'summer')
  })
})

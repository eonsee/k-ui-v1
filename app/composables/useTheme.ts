export function useTheme() {
  const colorMode = useColorMode()
  const isDark = computed(() => colorMode.value === 'dark')

  const commit = (dark: boolean) => {
    colorMode.preference = dark ? 'dark' : 'light'
    if (import.meta.client) {
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
      try {
        localStorage.setItem('theme', dark ? 'dark' : 'light')
      } catch {
        // 隐私模式等场景下存储不可用
      }
    }
  }

  // 主题切换：参考 chendahuang.com，用 View Transitions 从点击位置圆形扩散
  const toggleTheme = (event?: MouseEvent) => {
    const next = !isDark.value

    const reduceMotion =
      import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!import.meta.client || !event || !document.startViewTransition || reduceMotion) {
      commit(next)
      return
    }

    const x = event.clientX
    const y = event.clientY
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )

    document.documentElement.classList.add('theme-switching')

    const transition = document.startViewTransition(async () => {
      commit(next)
      await nextTick()
    })

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 500,
            easing: 'cubic-bezier(.76,.32,.29,.99)',
            pseudoElement: '::view-transition-new(root)',
          },
        )
      })
      .catch(() => {})

    transition.finished
      .catch(() => {})
      .finally(() => {
        document.documentElement.classList.remove('theme-switching')
      })
  }

  return { isDark, toggleTheme }
}

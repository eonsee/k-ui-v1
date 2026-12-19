// 绳子绕顶部摆动，字沿绳轴独立扭转。两种运动不共用旋转中心。
export function useBlessingWind(getNav: () => HTMLElement | null) {
  const reduced = useMediaQueryForWind('(prefers-reduced-motion: reduce)')
  const narrow = useMediaQueryForWind('(max-width: 768px)')
  const visible = ref(false)
  const random = (min: number, max: number) => min + Math.random() * (max - min)
  let untilTwist = 1

  onMounted(() => {
    const sync = () => { visible.value = !document.hidden }
    sync()
    document.addEventListener('visibilitychange', sync)
    onScopeDispose(() => document.removeEventListener('visibilitychange', sync))
  })

  watchEffect(onCleanup => {
    const nav = getNav()
    if (!visible.value || reduced.value || !nav) return
    if (narrow.value && nav.classList.contains('nav-menu')) return
    const cords = Array.from(nav.querySelectorAll<HTMLElement>('.blessing-pendant'))
    if (!cords.length) return

    let timer: number
    // 微风用独立的 rotate 属性，与阵风的 transform 叠加，挂点保持不动。
    const breeze = cords.map((cord, index) => {
      const amplitude = random(2.5, 4.5)
      return cord.animate(
        [{ rotate: -amplitude + 'deg' }, { rotate: amplitude + 'deg' }],
        {
          duration: random(1700, 2600),
          delay: -index * 710,
          direction: 'alternate',
          easing: 'ease-in-out',
          iterations: Infinity,
        },
      )
    })
    const animations: Animation[] = []
    const gust = () => {
      animations.length = 0
      const direction = Math.random() < 0.5 ? -1 : 1
      const twistIndex = --untilTwist === 0 ? Math.floor(random(0, cords.length)) : -1
      if (twistIndex >= 0) untilTwist = Math.floor(random(2, 4))
      const strength = twistIndex >= 0 ? random(8, 12) : random(4, 8)
      const interval = random(160, 260)
      const duration = random(6100, 7400)

      cords.forEach((cord, index) => {
        const delay = interval * (direction < 0 ? index : cords.length - 1 - index)
        const period = duration * random(0.94, 1.04)
        const angle = direction * strength * random(0.82, 1.12)
        // 风过后每次回摆都比上次小，直到自然停下。
        const swing = [0, angle, -angle * 0.48, angle * 0.21, -angle * 0.08, 0]
        animations.push(cord.animate(swing.map(deg => ({
          transform: 'rotate(' + deg + 'deg)', easing: 'ease-in-out',
        })), { delay, duration: period }))

        const letter = cord.querySelector<HTMLElement>('.blessing-letter')!
        const braid = cord.querySelector<SVGElement>('.blessing-cord')!
        // 扭力逐渐积累，松开时沿原路转回，只留一点反向余量。
        const peak = direction * (index === twistIndex ? random(50, 66) : random(8, 21))
        const frames = [
          { offset: 0, amount: 0 },
          { offset: 0.32, amount: 1 },
          { offset: 0.39, amount: 0.98 },
          { offset: 0.77, amount: -0.09 },
          { offset: 0.91, amount: 0.025 },
          { offset: 1, amount: 0 },
        ]
        const timing = { delay: delay + 180, duration: period }
        for (const element of [letter, braid]) {
          const keyframes = frames.map(({ offset, amount }) => {
            const turn = peak * amount
            const tension = Math.abs(turn) / 66
            const transform = element === letter
              ? `translateY(${-1.2 * tension}px) perspective(160px) rotateY(${turn}deg)`
              : `scaleY(${1 - 0.07 * tension}) rotateY(${turn * 0.55}deg)`
            return { offset, transform, easing: 'ease-in-out' }
          })
          animations.push(element.animate(keyframes, timing))
        }
      })
      timer = window.setTimeout(gust, duration + random(1450, 3500))
    }

    timer = window.setTimeout(gust, 350)
    onCleanup(() => {
      window.clearTimeout(timer)
      breeze.forEach(animation => animation.cancel())
      animations.forEach(animation => animation.cancel())
    })
  }, { flush: 'post' })
}

function useMediaQueryForWind(query: string) {
  const matches = ref(false)
  onMounted(() => {
    const media = window.matchMedia(query)
    const sync = () => { matches.value = media.matches }
    sync()
    media.addEventListener('change', sync)
    onScopeDispose(() => media.removeEventListener('change', sync))
  })
  return matches
}

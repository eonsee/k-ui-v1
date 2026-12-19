import { holidayBlessing, nextBeijingMidnight } from '~/utils/holiday'

export function useHolidayBlessing() {
  const blessing = useState('nav:holiday', () => holidayBlessing(Date.now()))
  let timer: number | undefined
  function sync() {
    window.clearTimeout(timer)
    const now = Date.now()
    blessing.value = holidayBlessing(now)
    timer = window.setTimeout(sync, nextBeijingMidnight(now) - now)
  }
  onMounted(() => {
    sync()
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pageshow', sync)
  })
  onUnmounted(() => {
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', sync)
    window.removeEventListener('pageshow', sync)
  })
  return blessing
}

const HOUR = 3600000
const DAY = 24 * HOUR
const BEIJING_OFFSET = 8 * HOUR

export function nextBeijingMidnight(now: number) {
  return now + DAY - ((now + BEIJING_OFFSET) % DAY)
}

function lunarDate(now: number, local: Date) {
  // 部分 ICU 版本将 2027 年正月初一错算为 2 月 7 日。
  // https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2027e.pdf
  if (local.getUTCFullYear() === 2027 && local.getUTCMonth() === 1 && local.getUTCDate() >= 6) {
    return [1, local.getUTCDate() - 5]
  }
  const calendar = new Intl.DateTimeFormat('en-u-ca-chinese', {
    timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric',
  })
  if (calendar.resolvedOptions().calendar !== 'chinese') return []
  const parts = calendar.formatToParts(now)
  return ['month', 'day'].map(type => Number(parts.find(part => part.type === type)?.value))
}

export function holidayBlessing(now: number) {
  const local = new Date(now + BEIJING_OFFSET)
  const month = local.getUTCMonth() + 1
  const day = local.getUTCDate()
  if (month === 12 && day >= 15 && day <= 25) return '圣诞快乐'
  if (month === 1 && day <= 3) return '元旦快乐'

  const [lunarMonth, lunarDay] = lunarDate(now, local)
  if (lunarMonth === 1 && lunarDay && lunarDay <= 7) return '新年快乐'
  if (lunarMonth === 1 && lunarDay === 15) return '元宵快乐'
  if (lunarMonth === 5 && lunarDay === 5) return '端午安康'
  if (lunarMonth === 8 && lunarDay === 15) return '中秋快乐'
  if (month === 10 && day <= 7) return '国庆快乐'
  return ''
}

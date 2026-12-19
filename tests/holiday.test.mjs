import { test } from 'node:test'
import assert from 'node:assert/strict'
import { holidayBlessing, nextBeijingMidnight } from '../app/utils/holiday.ts'

test('北京时间跨日和节日边界', () => {
  const now = Date.parse('2026-12-31T15:59:59.999Z')
  assert.equal(nextBeijingMidnight(now), now + 1)
  assert.equal(holidayBlessing(now), '')
  assert.equal(holidayBlessing(now + 1), '元旦快乐')
  assert.equal(nextBeijingMidnight(now + 1), now + 1 + 86400000)
})

test('节日自动显示与结束', () => {
  for (const [date, expected] of Object.entries({
    '2026-12-14': '', '2026-12-15': '圣诞快乐', '2026-12-25': '圣诞快乐', '2026-12-26': '',
    '2027-01-03': '元旦快乐', '2027-01-04': '',
    '2027-02-05': '', '2027-02-06': '新年快乐', '2027-02-12': '新年快乐',
    '2027-02-13': '', '2027-02-20': '元宵快乐', '2028-01-26': '新年快乐',
    '2026-06-19': '端午安康', '2026-09-25': '中秋快乐', '2026-10-01': '国庆快乐',
  })) {
    assert.equal(holidayBlessing(Date.parse(date + 'T00:00:00+08:00')), expected, date)
  }
})

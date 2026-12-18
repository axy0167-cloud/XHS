import { it, expect } from 'vitest'
import { daysUntil, wordCount, clock } from '../countdown'
it('counts local calendar days independently of time of day', () => {
  const now = new Date(2026, 11, 31, 23, 59, 59)
  expect(daysUntil('2027-01-01', now)).toBe(1)
  expect(daysUntil('2026-12-31', now)).toBe(0)
  expect(daysUntil('2026-12-30', now)).toBe(-1)
  expect(clock(300)).toBe('05:00')
})
it('counts Han characters including supplementary ideographs separately from all code points', () => {
  expect(wordCount('中证𠀀A 1。')).toEqual({ chinese: 3, total: 7 })
  expect(wordCount('')).toEqual({ chinese: 0, total: 0 })
})

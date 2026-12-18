import { it, expect } from 'vitest'
import { isDue, review, previewInterval } from '../sm2'
import type { CardState } from '@/types/study'
const start = new Date('2026-12-31T15:59:59.999Z')
it('new and exact due instants include midnight and year boundaries', () => {
  expect(isDue(undefined, start)).toBe(true)
  const card = review(undefined, 'mastered', start)
  expect(card.nextReviewAt).toBe('2027-01-01T15:59:59.999Z')
  expect(isDue(card, new Date(start.getTime() + 86400000 - 1))).toBe(false)
  expect(isDue(card, new Date(card.nextReviewAt))).toBe(true)
  expect(isDue(card, new Date('2027-01-02'))).toBe(true)
})
it('mastered uses 1, 6 and previous ease then increments', () => {
  const first = review(undefined, 'mastered', start),
    second = review(first, 'mastered', start)
  expect([first.intervalDays, second.intervalDays, previewInterval(second, 'mastered')]).toEqual([
    1, 6, 16,
  ])
  expect(review(second, 'mastered', start)).toMatchObject({
    intervalDays: 16,
    repetitions: 3,
    easeFactor: 2.8,
  })
  expect(second.easeFactor).toBe(2.7)
})
it('fuzzy uses discounted intervals and floors ease', () => {
  let state: CardState | undefined
  for (const days of [1, 3, 6]) {
    state = review(state, 'fuzzy', start)
    expect(state.intervalDays).toBe(days)
  }
  expect(state?.easeFactor).toBe(2.08)
  for (let n = 0; n < 15; n++) state = review(state, 'fuzzy', start)
  expect(state?.easeFactor).toBe(1.3)
})
it('keeps long free-review streaks serializable', () => {
  let card = review(undefined, 'mastered', start)
  for (let i = 0; i < 400; i++) card = review(card, 'mastered', start)
  expect(Number.isSafeInteger(card.intervalDays)).toBe(true)
  expect(card.intervalDays).toBeGreaterThan(0)
  expect(Number.isFinite(Date.parse(card.nextReviewAt))).toBe(true)
})
it('forgot resets repetitions and never drops below 1.3', () => {
  let card = review(review(undefined, 'mastered', start), 'forgot', start)
  expect(card).toMatchObject({ repetitions: 0, intervalDays: 1, easeFactor: 2.4 })
  for (let i = 0; i < 50; i++) {
    card = review(card, 'forgot', start)
    expect(card.intervalDays).toBe(1)
    expect(card.easeFactor).toBeGreaterThanOrEqual(1.3)
  }
  expect(card.easeFactor).toBe(1.3)
  expect(previewInterval(card, 'mastered')).toBe(1)
})

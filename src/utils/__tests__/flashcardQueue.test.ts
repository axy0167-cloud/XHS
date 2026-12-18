import { expect, it } from 'vitest'
import { advanceRound, emptyRound, roundQueue } from '../flashcardQueue'
import { isDue, review } from '../sm2'

it('keeps a forgotten target behind other due cards while SM-2 schedules tomorrow', () => {
  const now = new Date('2026-12-31T15:59:30Z')
  const card = review(undefined, 'forgot', now)
  expect(card).toMatchObject({ repetitions: 0, intervalDays: 1, easeFactor: 2.3 })
  expect(isDue(card, new Date('2027-01-01T15:59:00Z'))).toBe(false)
  expect(isDue(card, new Date('2027-01-01T16:00:00Z'))).toBe(true)

  const ids = ['a', 'b', 'c']
  expect(roundQueue(ids, emptyRound, 'b')).toEqual(['b', 'a', 'c'])
  const round = advanceRound(emptyRound, 'b', 'forgot')
  const due = ids.filter((id) => id !== 'b' || isDue(card, now))
  expect(roundQueue(due, round, 'b')).toEqual(['a', 'c', 'b'])
  expect(roundQueue(ids, round, 'b')).toEqual(['a', 'c', 'b'])
})

it('rotates retries without duplicates and finishes after fuzzy and mastered', () => {
  let round = advanceRound(emptyRound, 'a', 'forgot')
  round = advanceRound(round, 'b', 'forgot')
  expect(roundQueue([], round)).toEqual(['a', 'b'])
  round = advanceRound(round, 'a', 'forgot')
  expect(roundQueue([], round)).toEqual(['b', 'a'])
  round = advanceRound(round, 'b', 'fuzzy')
  expect(roundQueue([], round)).toEqual(['a'])
  round = advanceRound(round, 'a', 'mastered')
  expect(roundQueue([], round)).toEqual([])
})

it('allows skipping the last retry in free browsing without adding it again', () => {
  const round = advanceRound(emptyRound, 'a', 'forgot')
  const retry = advanceRound(round, 'a', 'forgot')
  expect(roundQueue(['a'], retry)).toEqual(['a'])
  expect(roundQueue(['a'], advanceRound(retry, 'a'))).toEqual([])
})

import { it, expect } from 'vitest'
import { loadStudy, initialState, saveStudy, serialize, parseBackup, storageKey } from '../storage'
import { questions, flashcards } from '@/data/corpus'
import { review } from '../sm2'
const state = initialState()
state.theme = 'dark'
state.cards[flashcards[0].id] = review(undefined, 'fuzzy')
state.questions[questions[0].id] = { status: 'weak', favorite: true, note: '批注' }
it('round trips progress and accepts legacy bare records only from storage', () => {
  const map = new Map<string, string>()
  const store = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v)
    },
  }
  expect(loadStudy(store)).toEqual(initialState())
  expect(saveStudy(state, store)).toBe(true)
  expect(loadStudy(store)).toEqual(state)
  map.set(storageKey, JSON.stringify(state))
  expect(loadStudy(store)).toEqual(state)
  expect(() => parseBackup(JSON.stringify(state))).toThrow(/版本/)
})
it('recovers from malformed JSON, blocked storage and quota exhaustion', () => {
  for (const v of ['{', 'null', '', '{}', '[]'])
    expect(loadStudy({ getItem: () => v })).toEqual(initialState())
  const fail = () => {
    throw new Error()
  }
  expect(loadStudy({ getItem: fail })).toEqual(initialState())
  expect(saveStudy(state, { setItem: fail })).toBe(false)
})
it('rejects invalid envelopes and nested state without mutating progress', () => {
  const original = serialize(state)
  expect(() => parseBackup('{')).toThrow(/JSON/)
  expect(() => parseBackup('{}')).toThrow(/版本/)
  expect(() => parseBackup('{"version":99}')).toThrow(/版本/)
  for (const patch of [
    { theme: 'other' },
    { examDate: '2026-02-29' },
    { cards: { [flashcards[0].id]: { ...state.cards[flashcards[0].id], easeFactor: 1 } } },
    { questions: { unknown: state.questions[questions[0].id] } },
    { submissions: [{}] },
    { interviews: [{}] },
    { drafts: { bad: {} } },
    { extra: 1 },
  ])
    expect(() =>
      parseBackup(JSON.stringify({ ...JSON.parse(original), state: { ...state, ...patch } })),
    ).toThrow(/字段/)
  expect(parseBackup(original)).toEqual(state)
})

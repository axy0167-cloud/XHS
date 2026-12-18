import type { Grade, CardState } from '@/types/study'
export const isDue = (state: CardState | undefined, now = new Date()) =>
  !state || Date.parse(state.nextReviewAt) <= now.getTime()
export function previewInterval(state: CardState | undefined, grade: Grade) {
  if (grade === 'forgot' || !state?.repetitions) return 1
  if (state.repetitions === 1) return grade === 'fuzzy' ? 3 : 6
  // Free browsing can repeat grades long past the range of safe integer arithmetic.
  const days = Math.round(state.intervalDays * state.easeFactor * (grade === 'fuzzy' ? 0.85 : 1))
  return Math.min(Number.MAX_SAFE_INTEGER, Math.max(1, days))
}
export function review(state: CardState | undefined, grade: Grade, now = new Date()): CardState {
  const intervalDays = previewInterval(state, grade)
  const delta = { forgot: -0.2, fuzzy: -0.14, mastered: 0.1 }
  const next = Math.min(8640000000000000, now.getTime() + intervalDays * 86400000)
  return {
    grade,
    intervalDays,
    nextReviewAt: new Date(next).toISOString(),
    easeFactor: Math.max(1.3, Number(((state?.easeFactor ?? 2.5) + delta[grade]).toFixed(10))),
    repetitions: grade === 'forgot' ? 0 : (state?.repetitions ?? 0) + 1,
  }
}

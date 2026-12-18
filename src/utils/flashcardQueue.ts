import type { Grade } from '@/types/study'

type Round = { seen: ReadonlySet<string>; retries: string[] }
export const emptyRound: Round = { seen: new Set(), retries: [] }

// A retry stays in this round even after SM-2 moves its due date to tomorrow.
export function roundQueue(eligible: string[], round: Round, first?: string) {
  const pending = eligible.filter((id) => !round.seen.has(id))
  if (first && pending.includes(first)) {
    return [first, ...pending.filter((id) => id !== first), ...round.retries]
  }
  return [...pending, ...round.retries]
}

export function advanceRound(round: Round, id: string, grade?: Grade): Round {
  const retries = round.retries.filter((item) => item !== id)
  if (grade === 'forgot') retries.push(id)
  return { seen: new Set(round.seen).add(id), retries }
}

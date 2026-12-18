import { it, expect } from 'vitest'
import {
  questions,
  flashcards,
  templates,
  mockConfig,
  writingTasks,
  examOverview as exam,
  decks,
} from '@/data/corpus'
it('loads all six static collections and keeps identifiers unique', () => {
  expect(questions).toHaveLength(36)
  expect(flashcards).toHaveLength(52)
  expect(writingTasks).toHaveLength(6)
  expect(templates).toHaveLength(6)
  expect(mockConfig.sets).toHaveLength(3)
  expect(exam.sprintPlan14Days).toHaveLength(14)
  expect(exam.examStructure).toHaveLength(4)
  expect(exam.mediaComparison).toHaveLength(6)
  const all = [...questions, ...flashcards, ...templates, ...writingTasks, ...mockConfig.sets]
  expect(new Set(all.map((i) => i.id)).size).toBe(all.length)
  expect(decks.map(([id]) => flashcards.filter((c) => c.deckId === id).length)).toEqual([12, 12, 16, 12])
})
it('links every supplied source to HTTP(S) and retains analysis and rubric data', () => {
  for (const item of [
    ...questions,
    ...flashcards,
    ...templates,
    ...writingTasks,
    ...exam.mediaComparison,
    ...exam.examStructure,
    ...exam.timelineHistory,
  ]) {
    expect(item.sourceUrl).toMatch(/^https?:\/\//)
    expect(new URL(item.sourceUrl).hostname).toBeTruthy()
  }
  for (const q of questions) {
    for (const field of Object.values(q.analysis)) expect(field.length).toBeGreaterThan(0)
  }
  for (const w of writingTasks) expect(w.rubricChecklist).toHaveLength(5)
})
it('resolves every mock round to an interview question', () => {
  expect(mockConfig.rubricDimensions).toHaveLength(4)
  for (const s of mockConfig.sets) {
    expect(s.questionItems).toHaveLength(5)
    for (const r of s.questionItems)
      expect(questions.find((q) => q.id === r.questionId)?.mode).toBe('interview')
  }
})

import { z } from 'zod'
import { questions, flashcards, examOverview, writingTasks } from '@/data/corpus'
import type { StudyState } from '@/types/study'
export const storageKey = 'csj-prep'
export function initialState(): StudyState {
  return {
    theme: 'light',
    examDate: examOverview.defaultExamDate,
    tasks: {},
    questions: {},
    cards: {},
    drafts: {},
    submissions: [],
    interviews: [],
  }
}
const text = z.string(),
  flag = z.boolean(),
  count = z.number().int().nonnegative().safe()
const stamp = text.refine((v) => Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v)
const score = z.number().int().min(1).max(5)
const known = (items: { id: string }[]) => text.refine((id) => items.some((i) => i.id === id))
const taskKeys = examOverview.sprintPlan14Days.flatMap((d) => d.tasks.map((_, i) => d.day + '-' + i))
const draft = z.object({ headline: text, lead: text, body: text }).strict()
const review = {
  note: text,
  scores: z
    .object({
      politicalStanding: score,
      financeExpertise: score,
      logicExpression: score,
      roleFit: score,
    })
    .strict(),
}
const stateSchema = z
  .object({
    theme: z.enum(['light', 'dark']),
    examDate: text.date().refine((v) => !v.startsWith('0000')),
    tasks: z.record(
      text.refine((k) => taskKeys.includes(k)),
      flag,
    ),
    questions: z.record(
      known(questions),
      z.object({ status: z.enum(['new', 'weak', 'mastered']), favorite: flag, note: text }).strict(),
    ),
    cards: z.record(
      known(flashcards),
      z
        .object({
          grade: z.enum(['forgot', 'fuzzy', 'mastered']),
          intervalDays: count.min(1),
          repetitions: count,
          easeFactor: z.number().finite().min(1.3).max(1e6),
          nextReviewAt: stamp,
        })
        .strict(),
    ),
    drafts: z.record(known(writingTasks), draft),
    submissions: z.array(
      z
        .object({
          taskId: known(writingTasks),
          at: stamp,
          draft,
          checks: z.array(z.object({ passed: flag, score: score }).strict()).length(5),
        })
        .strict(),
    ),
    interviews: z.array(
      z
        .object({
          ...review,
          at: stamp,
          title: text.min(1),
          answers: z
            .array(
              z
                .object({
                  ...review,
                  questionId: known(questions.filter((q) => q.mode === 'interview')),
                  seconds: count,
                  recorded: flag,
                })
                .strict(),
            )
            .min(1)
            .max(5),
        })
        .strict(),
    ),
  })
  .strict()
const backup = z.object({ version: z.literal(1), exportedAt: stamp, state: stateSchema }).strict()
export function serialize(state: StudyState, now = new Date()) {
  return JSON.stringify({ version: 1, exportedAt: now.toISOString(), state })
}
export function parseBackup(raw: string): StudyState {
  let input: unknown
  try {
    input = JSON.parse(raw)
  } catch {
    throw new Error('JSON 格式无效，请检查备份文件。')
  }
  if (!input || typeof input !== 'object' || !('version' in input)) throw new Error('备份缺少版本号。')
  if (input.version !== 1) throw new Error('不支持此备份版本。')
  const parsed = backup.safeParse(input)
  if (!parsed.success) throw new Error('备份字段无效，请检查 ' + parsed.error.issues[0].path.join('.'))
  return parsed.data.state
}
export function loadStudy(store?: Pick<Storage, 'getItem'>): StudyState {
  try {
    const raw = (store ?? localStorage).getItem(storageKey)
    if (!raw) return initialState()
    const candidate: unknown = JSON.parse(raw)
    // Only migrate complete, unwrapped local records. Imports always require a version.
    if (candidate && typeof candidate === 'object' && !('version' in candidate))
      return stateSchema.parse(candidate)
    return parseBackup(raw)
  } catch {
    return initialState()
  }
}
export function saveStudy(state: StudyState, store?: Pick<Storage, 'setItem'>) {
  try {
    ;(store ?? localStorage).setItem(storageKey, serialize(state))
    return true
  } catch {
    return false
  }
}

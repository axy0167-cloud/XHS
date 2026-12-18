import { questions, flashcards, writingTasks, templates, layers } from '@/data/corpus'
import type { Page, QuestionItem } from '@/types/study'
export const modes = { written: '笔试实操', interview: '面试高频' }
export const questionFields = (q: QuestionItem) => [
  q.title,
  ...q.tags,
  q.category,
  q.sourceUnit,
  q.sourceType,
  q.year,
  q.sourceLayer,
  layers[q.sourceLayer],
  modes[q.mode],
  q.difficulty,
  q.prompt,
  q.sourceNote,
]
function entry(page: Page, id: string, title: string, fields: string[]) {
  return { page, id, title, fields }
}
const corpus = [
  ...questions.map((q) =>
    entry('questions', q.id, q.title, [
      ...questionFields(q).slice(1),
      ...q.analysis.keyPoints,
      ...q.analysis.framework,
      q.analysis.sampleAnswer,
      ...q.analysis.pitfalls,
    ]),
  ),
  ...flashcards.map((c) =>
    entry('cards', c.id, c.front, [
      c.deckName,
      c.layer,
      layers[c.layer],
      c.sourceType,
      c.back,
      c.memoryTip,
    ]),
  ),
  ...writingTasks.map((w) =>
    entry('writing', w.id, w.title, [
      w.taskType,
      w.sourceUnit,
      w.sourceType,
      w.sourceLayer,
      w.year,
      w.sourceNote,
      w.prompt,
      ...w.materials.map((m) => m.content),
      w.modelHeadline,
      w.modelLead,
      w.modelArticle,
      ...w.rubricChecklist.map((r) => r.criterion),
    ]),
  ),
  ...templates.map((t) =>
    entry('templates', t.id, t.title, [
      t.category,
      t.applicableTo,
      t.summary,
      t.sourceNote,
      ...t.structure.flatMap((s) => [s.formula, s.step, s.example ?? '']),
      ...t.pitfalls,
    ]),
  ),
]
export function search(query: string) {
  const key = query.trim().toLowerCase()
  return corpus
    .flatMap(({ page, id, title, fields }) => {
      const i = [title, ...fields].findIndex((f) => f.toLowerCase().includes(key))
      if (i < 0) return []
      const field = fields[Math.max(i - 1, 0)],
        start = Math.max(0, field.toLowerCase().indexOf(key) - 15)
      return [
        {
          page,
          id,
          title,
          excerpt: field.slice(start, start + 60 + key.length),
          score: !key ? 0 : title.toLowerCase() === key ? 100 : i === 0 ? 50 : i <= 4 ? 20 : 10,
        },
      ]
    })
    .sort((a, b) => b.score - a.score)
}

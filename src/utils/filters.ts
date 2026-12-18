import type { QuestionItem, StudyState, QuestionState } from '@/types/study'
import { questionFields } from './search'
export const initialQuestion: QuestionState = { status: 'new', favorite: false, note: '' }
export const emptyFilters = {
  mode: '',
  sourceLayer: '',
  sourceType: '',
  category: '',
  status: '',
  query: '',
}
export function filterQuestions(
  items: QuestionItem[],
  filters: Partial<typeof emptyFilters>,
  records: StudyState['questions'],
) {
  const { status, query } = filters
  return items.filter((q) => {
    const record = records[q.id] ?? initialQuestion
    return (
      (['sourceLayer', 'mode', 'sourceType', 'category'] as const).every(
        (k) => !filters[k] || q[k] === filters[k],
      ) &&
      (!status ||
        (status === 'favorite'
          ? record.favorite
          : status === 'note'
            ? record.note.trim()
            : status === record.status)) &&
      (!query || questionFields(q).some((s) => s.toLowerCase().includes(query.trim().toLowerCase())))
    )
  })
}
export function questionStats(items: QuestionItem[], records: StudyState['questions']) {
  const stats = { new: 0, weak: 0, mastered: 0, favorite: 0, note: 0 }
  for (const q of items) {
    const r = records[q.id] ?? initialQuestion
    stats[r.status]++
    if (r.favorite) stats.favorite++
    if (r.note.trim()) stats.note++
  }
  return stats
}

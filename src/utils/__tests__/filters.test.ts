import { it, expect } from 'vitest'
import { filterQuestions, questionStats, initialQuestion } from '../filters'
import { questions } from '@/data/corpus'
const q = questions[0],
  records = {
    [q.id]: { ...initialQuestion, status: 'weak' as const, favorite: true, note: '复核' },
    [questions[1].id]: { ...initialQuestion, status: 'mastered' as const, note: ' ' },
  }
it('counts layers and question modes', () => {
  expect(
    ['L1', 'L2', 'L3'].map((sourceLayer) => filterQuestions(questions, { sourceLayer }, {}).length),
  ).toEqual([14, 10, 12])
  expect(
    ['written', 'interview'].map((mode) => filterQuestions(questions, { mode }, {}).length),
  ).toEqual([14, 22])
})
it('combines source, category, keyword, status and annotation filters', () => {
  for (const status of ['favorite', 'weak', 'note'])
    expect(
      filterQuestions(
        questions,
        {
          sourceLayer: q.sourceLayer,
          mode: q.mode,
          category: q.category,
          sourceType: q.sourceType,
          query: q.tags[0],
          status,
        },
        records,
      ),
    ).toEqual([q])
  expect(filterQuestions(questions, { sourceLayer: 'L2', status: 'weak' }, records)).toEqual([])
  expect(questionStats(questions, records)).toEqual({
    new: 34,
    weak: 1,
    mastered: 1,
    favorite: 1,
    note: 1,
  })
})

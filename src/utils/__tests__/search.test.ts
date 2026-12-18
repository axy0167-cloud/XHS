import { it, expect } from 'vitest'
import { search } from '../search'
import { questions, flashcards, writingTasks, templates } from '@/data/corpus'
it('empty query includes all assets in stable order', () => {
  expect(search('   ')).toHaveLength(100)
  expect(search('')).toEqual(search('   '))
  expect(search('no-such-term-987654')).toEqual([])
})
it('ranks exact titles first and covers all views', () => {
  for (const item of [questions[0], flashcards[0], writingTasks[0], templates[0]])
    expect(search('title' in item ? item.title : item.front)[0].id).toBe(item.id)
  expect(new Set(search('财经').map((h) => h.page)).size).toBe(4)
})
it('matches tags, types, units and Latin keywords case insensitively', () => {
  expect(search(' ai ')).toEqual(search('AI'))
  expect(search('AI').length).toBeGreaterThan(0)
  for (const term of [questions[0].tags[0], questions[0].sourceUnit, '笔试实操'])
    expect(search(term).some((h) => h.id === questions[0].id)).toBe(true)
})

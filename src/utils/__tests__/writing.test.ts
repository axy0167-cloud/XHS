import { expect, it } from 'vitest'
import { hasDraftContent } from '../writing'

const empty = { headline: '', lead: '', body: '' }

it('treats missing, cleared and whitespace-only drafts as empty', () => {
  expect(hasDraftContent(undefined)).toBe(false)
  expect(hasDraftContent(empty)).toBe(false)
  expect(hasDraftContent({ headline: '  ', lead: '\t\n', body: '　' })).toBe(false)
})

it.each(['headline', 'lead', 'body'])('detects content in %s alone', (field) => {
  expect(hasDraftContent({ ...empty, [field]: '  文稿\n' })).toBe(true)
})

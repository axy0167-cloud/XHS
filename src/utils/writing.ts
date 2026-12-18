import type { Draft } from '@/types/study'

export function hasDraftContent(draft?: Draft) {
  return !!draft && [draft.headline, draft.lead, draft.body].some((field) => field.trim().length > 0)
}

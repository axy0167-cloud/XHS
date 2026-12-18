import { createContext, useContext, useState, useEffect } from 'react'
import { loadStudy, saveStudy } from '@/utils/storage'
import type { StudyState, Navigate } from '@/types/study'
export function useStudyStore() {
  const [state, set] = useState(() => loadStudy())
  const [saved, setSaved] = useState(true)
  const [now, tick] = useState(() => new Date())
  useEffect(() => {
    setSaved(saveStudy(state))
  }, [state])
  useEffect(() => {
    const id = setInterval(() => {
      const current = new Date()
      tick((prev) =>
        Math.floor(prev.getTime() / 60000) === Math.floor(current.getTime() / 60000) ? prev : current,
      )
    }, 60000)
    return () => clearInterval(id)
  }, [])
  return { state, set, saved, now }
}
export const StudyContext = createContext<
  | (ReturnType<typeof useStudyStore> & {
      go: Navigate
      target: string
      focus: boolean
      toggleFocus: () => void
      openBackup: () => void
      replace: (state: StudyState) => void
    })
  | null
>(null)
export function useStudy() {
  return useContext(StudyContext)!
}

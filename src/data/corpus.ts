import rawExam from '@data/exam-overview.json'
import rawQuestions from '@data/questions.json'
import rawCards from '@data/flashcards.json'
import rawWriting from '@data/writing-tasks.json'
import rawTemplates from '@data/templates.json'
import rawMocks from '@data/mock-sets.json'
import type {
  ExamOverview,
  QuestionItem,
  FlashcardItem,
  WritingTask,
  TemplateItem,
  MockInterviewConfig,
} from '@/types/study'
export const examOverview = rawExam as ExamOverview
export const questions = rawQuestions as QuestionItem[]
export const flashcards = rawCards as FlashcardItem[]
export const writingTasks = rawWriting as WritingTask[]
export const templates: TemplateItem[] = rawTemplates
export const mockConfig = rawMocks as MockInterviewConfig
export const layers = { L1: '中国证券报', L2: '同源财经', L3: '新华社与热点' }
export const decks = [...new Map(flashcards.map((c) => [c.deckId, c.deckName]))]

export type Layer = 'L1' | 'L2' | 'L3'
type SourceType = '官方信息' | '考生回忆' | '实战模拟'
type Source = { sourceType: SourceType; sourceUrl: string }
type Reliable = Source & { confidence: '高' | '中' }
export type Provenance = Reliable & {
  sourceUnit: string
  year: string
  sourceNote: string
  sourceLayer: Layer
}
export interface ExamOverview {
  targetUnit: string
  targetRole: string
  updatedAt: string
  defaultExamDate: string
  defaultSprintDays: number
  headlineInsight: string
  timelineHistory: (Reliable & { cycle: string; stages: string; ratios: string; weights: string })[]
  examStructure: (Source & {
    module: string
    durationHint: string
    focus: string
    evidenceNote: string
  })[]
  mediaComparison: {
    unit: string
    affiliation: string
    corePositioning: string
    flagshipProducts: string
    examTraits: string
    sourceUrl: string
  }[]
  sprintPlan14Days: {
    day: number
    phase: string
    title: string
    tasks: string[]
    targetMinutes: number
  }[]
}
export interface QuestionItem extends Provenance {
  id: string
  mode: 'written' | 'interview'
  category: string
  difficulty: '基础' | '进阶' | '高压'
  tags: string[]
  timeLimitMin: number
  title: string
  prompt: string
  analysis: { keyPoints: string[]; framework: string[]; sampleAnswer: string; pitfalls: string[] }
}
export interface FlashcardItem {
  id: string
  deckId: 'csj-profile' | 'xinhua-politics' | 'finance-terms' | 'policy-hotspots'
  deckName: string
  layer: Layer
  front: string
  back: string
  memoryTip: string
  sourceType: SourceType | '官方报道'
  sourceUrl: string
}
export interface WritingTask extends Provenance {
  id: string
  title: string
  taskType: string
  timeLimitMinutes: number
  wordCountRange: { min: number; max: number }
  prompt: string
  materials: { label: string; content: string }[]
  modelHeadline: string
  modelLead: string
  modelArticle: string
  rubricChecklist: { dimension: string; criterion: string }[]
}
export interface TemplateItem {
  id: string
  category: string
  title: string
  applicableTo: string
  summary: string
  structure: { step: string; formula: string; example?: string }[]
  pitfalls: string[]
  sourceNote: string
  sourceUrl: string
}
export type Dimension = 'politicalStanding' | 'financeExpertise' | 'logicExpression' | 'roleFit'
export type Round = { questionId: string; prepSeconds: number; answerSeconds: number }
export interface MockInterviewConfig {
  rubricDimensions: {
    id: Dimension
    label: string
    description: string
    anchors: Record<'1' | '2' | '3' | '4' | '5', string>
  }[]
  sets: {
    id: string
    title: string
    subtitle: string
    estimatedMinutes: number
    difficulty: string
    questionItems: Round[]
  }[]
}
export type Grade = 'forgot' | 'fuzzy' | 'mastered'
export interface CardState {
  repetitions: number
  intervalDays: number
  easeFactor: number
  nextReviewAt: string
  grade: Grade
}
export interface QuestionState {
  status: 'new' | 'weak' | 'mastered'
  favorite: boolean
  note: string
}
export type Draft = { headline: string; lead: string; body: string }
export interface Submission {
  taskId: string
  at: string
  draft: Draft
  checks: { passed: boolean; score: number }[]
}
export type Review = { scores: Record<Dimension, number>; note: string }
export type Interview = Review & {
  at: string
  title: string
  answers: (Review & { questionId: string; seconds: number; recorded: boolean })[]
}
export interface StudyState {
  theme: 'light' | 'dark'
  examDate: string
  tasks: Record<string, boolean>
  questions: Record<string, QuestionState>
  cards: Record<string, CardState>
  drafts: Record<string, Draft>
  submissions: Submission[]
  interviews: Interview[]
}
export type Page = 'dashboard' | 'briefing' | 'templates' | 'questions' | 'cards' | 'writing' | 'mock'
export type Navigate = (page: Page, target?: string) => void

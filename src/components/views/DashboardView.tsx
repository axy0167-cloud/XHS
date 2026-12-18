import { useState } from 'react'
import {
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clock3,
  Layers3,
  LibraryBig,
  Mic,
  PenLine,
  Megaphone,
} from 'lucide-react'
import {
  examOverview as exam,
  flashcards,
  questions,
  writingTasks,
  mockConfig,
  decks,
} from '@/data/corpus'
import { useStudy } from '@/hooks/useStudyStore'
import { daysUntil } from '@/utils/countdown'
import { questionStats } from '@/utils/filters'
import { isDue } from '@/utils/sm2'
import type { Page } from '@/types/study'
import { Source, ProvenanceBadge } from '../common/ProvenanceBadge'
import { Skyline } from './Skyline'
const plan = exam.sprintPlan14Days
const phases = [...new Set(plan.map((d) => d.phase))]
const pct = (n: number, total: number) => Math.round((n * 100) / total) + '%'
function training(day: number, line: string): [Page, string?] {
  if (line.includes('模板')) return ['templates']
  if (line.includes('闪卡')) return ['cards', decks[day - 1]?.[0]]
  if (line.includes('生疏')) return ['questions', 'weak']
  if (!line.includes('写作') && /题库|精刷|批注/.test(line)) return ['questions']
  if (/面试舱|随机抽取/.test(line)) return ['mock', mockConfig.sets[day - 10]?.id]
  if (/写作|任务\d|重写|限时/.test(line))
    return ['writing', writingTasks[Number(line.match(/任务(\d)/)?.[1] ?? day - 4) - 1]?.id]
  return [day === 1 ? 'briefing' : day <= 4 || day === 14 ? 'cards' : day <= 8 ? 'writing' : 'questions']
}
export function DashboardView({ date }: { date: () => void }) {
  const { now, state, set, go, openBackup } = useStudy()
  const days = daysUntil(state.examDate, now),
    today = Math.min(plan.length, Math.max(1, plan.length - days + 1))
  const current = plan[today - 1],
    stats = questionStats(questions, state.questions)
  const due = flashcards
    .filter((c) => isDue(state.cards[c.id], now))
    .sort(
      (a, b) =>
        (Date.parse(state.cards[a.id]?.nextReviewAt) || Infinity) -
        (Date.parse(state.cards[b.id]?.nextReviewAt) || Infinity),
    )
  const weak = (id: string) => Number(state.questions[id]?.status === 'weak')
  const suggested = questions
    .filter((q) => q.sourceLayer === 'L1' && state.questions[q.id]?.status !== 'mastered')
    .sort((a, b) => weak(b.id) - weak(a.id))
  const learned = Object.values(state.cards).filter((c) => c.grade === 'mastered').length
  const written = new Set(state.submissions.map((s) => s.taskId)).size
  const last = state.interviews[0]
  const metrics = [
    {
      label: '题库掌握度',
      Icon: LibraryBig,
      n: stats.mastered,
      unit: '/ ' + questions.length,
      sub: '生疏题本 · ' + stats.weak + ' 题',
      click: () => go('questions'),
      action: () => go('questions', 'weak'),
    },
    {
      label: '今日待复习',
      Icon: Layers3,
      n: due.length,
      unit: '张',
      sub: '闪卡已掌握 ' + pct(learned, flashcards.length),
      click: () => go('cards'),
    },
    {
      label: '写作实战',
      Icon: PenLine,
      n: written,
      unit: '/ ' + writingTasks.length,
      sub: '进入写作工作台',
      click: () => go('writing'),
    },
    {
      label: '模拟面试',
      Icon: Mic,
      n: state.interviews.length,
      unit: '场',
      sub: last
        ? '最近均分 ' + (Object.values(last.scores).reduce((a, b) => a + b) / 4).toFixed(2) + ' / 5'
        : '开始模拟面试',
      click: () => go('mock'),
    },
  ]
  const done = (d: typeof current) => d.tasks.filter((_, i) => state.tasks[d.day + '-' + i]).length
  const overall = pct(
    plan.reduce((n, d) => n + done(d), 0),
    plan.flatMap((d) => d.tasks).length,
  )
  const [selected, choose] = useState(''),
    phase = selected || current.phase
  const cycle = exam.timelineHistory[0]
  return (
    <>
      <div className="sectionHead">
        <h1>备考冲刺看板</h1>
        <span>{now.toLocaleDateString('zh-CN', { dateStyle: 'full' })}</span>
      </div>
      <section className="hero">
        <Skyline />
        <div className="relative">
          <div className="eyebrow">
            <i /> {exam.targetUnit.split('（')[0]}　·　{exam.targetRole}
          </div>
          <div className="counter">
            {days > 0 ? (
              <>
                距离复试还有 <b>{String(days).padStart(2, '0')}</b> 天
              </>
            ) : days === 0 ? (
              '今天复试'
            ) : (
              '已过设定日期，可调整目标日期'
            )}
          </div>
          <button onClick={date}>
            <CalendarDays />
            {state.examDate} <span>修改日期</span>
          </button>
        </div>
      </section>
      <div className="notice">
        <Megaphone />
        <strong>{cycle.cycle.slice(0, 5)}考情</strong>
        <span>{exam.headlineInsight.split('，').slice(1).join('，').split('。')[0]}</span>
        <Source url={cycle.sourceUrl} />
      </div>
      <div className="metrics">
        {metrics.map(({ Icon, label, n, unit, sub, click, action }) => (
          <section className="panel" key={label}>
            <button onClick={click}>
              <div className="row">
                <Icon />
                {label}
              </div>
              <div>
                <b>{n}</b>　{unit}
              </div>
            </button>
            <button onClick={action ?? click}>
              {sub}
              <ArrowUpRight size={15} />
            </button>
          </section>
        ))}
      </div>
      <div className="dashboardGrid">
        <section className="panel pad stack">
          <div className="row justify-between">
            <h2>{exam.defaultSprintDays} 天冲刺计划</h2>
            <small>
              {days <= 0 || days > plan.length ? '第 ' + today + ' 天' : '今日'}{' '}
              {pct(done(current), current.tasks.length)}　·　总进度 <b className="red">{overall}</b>
            </small>
          </div>
          <div className="track">
            <div style={{ width: overall }} />
          </div>
          <div className="phases">
            {phases.map((p, i) => (
              <button
                key={p}
                title={p}
                className={phase === p ? 'active' : ''}
                onClick={() => choose(p)}
              >
                <small>0{i + 1}</small>
                {p.split('（')[0].split('与')[0]}
              </button>
            ))}
          </div>
          <div key={phase + today}>
            <small>{phase}</small>
            {plan
              .filter((d) => d.phase === phase)
              .map((d) => (
                <details
                  className="day"
                  key={d.day}
                  open={
                    d.day === today ||
                    (!phase.includes(current.phase) && d === plan.find((x) => x.phase === phase))
                  }
                >
                  <summary>
                    <b>DAY {String(d.day).padStart(2, '0')}</b>
                    <strong>
                      {d.title}
                      {d.day === today && days > 0 && days <= 14 && <em>今日</em>}
                    </strong>
                    <small>
                      <Clock3 size={14} />
                      {d.targetMinutes} 分　{done(d)}/{d.tasks.length}
                    </small>
                    <ChevronDown />
                  </summary>
                  {d.tasks.map((line, i) => {
                    const id = d.day + '-' + i
                    return (
                      <div className="task" key={id}>
                        <label>
                          <input
                            type="checkbox"
                            checked={!!state.tasks[id]}
                            onChange={() =>
                              set({ ...state, tasks: { ...state.tasks, [id]: !state.tasks[id] } })
                            }
                          />
                          <span>{line}</span>
                        </label>
                        <button
                          title="前往相关训练"
                          onClick={() =>
                            line.includes('JSON') ? openBackup() : go(...training(d.day, line))
                          }
                        >
                          <ChevronRight />
                        </button>
                      </div>
                    )
                  })}
                </details>
              ))}
          </div>
        </section>
        <section className="panel pad stack">
          <div className="row justify-between">
            <h2>今日速览</h2>
            <span className="kicker">DAILY BRIEF</span>
          </div>
          <h3 className="row">
            <Layers3 /> 到期闪卡
          </h3>
          {due.slice(0, 3).map((c, i) => (
            <button className="story" key={c.id} onClick={() => go('cards', c.id)}>
              <b>0{i + 1}</b>
              {c.front}
              <ChevronRight />
            </button>
          ))}
          {!due.length && <p>今日闪卡已全部复习。</p>}
          <h3 className="row">
            <LibraryBig /> L1 高频题
          </h3>
          {suggested.slice(0, 3).map((q) => (
            <div key={q.id}>
              <button className="story" onClick={() => go('questions', q.id)}>
                {q.title}
              </button>
              <ProvenanceBadge item={q} />
            </div>
          ))}
          {!suggested.length && <p>L1 题目已全部熟练。</p>}
        </section>
      </div>
    </>
  )
}

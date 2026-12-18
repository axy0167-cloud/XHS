import { useState, useEffect, useCallback, useRef } from 'react'
import { Star, CheckCircle, Bookmark, ArrowLeft } from 'lucide-react'
import { layers, questions } from '@/data/corpus'
import { useStudy } from '@/hooks/useStudyStore'
import { emptyFilters, filterQuestions, initialQuestion, questionStats } from '@/utils/filters'
import { modes } from '@/utils/search'
import { Analysis, ProvenanceBadge, typing } from '../common/ProvenanceBadge'
import type { QuestionItem, QuestionState } from '@/types/study'
function QuestionMeta({ q, record }: { q: QuestionItem; record?: QuestionState }) {
  return (
    <div className="row meta">
      <span className={'badge ' + q.sourceLayer}>{q.sourceLayer}</span>
      <span>{q.year}</span>
      <span className="pill">{q.sourceType}</span>
      {record?.status === 'mastered' && <span className="badge green">已熟练</span>}
      {record?.status === 'weak' && <span className="badge red">生疏</span>}
      {record?.note.trim() && <span className="badge noted">有批注</span>}
    </div>
  )
}
type DetailProps = {
  q: QuestionItem
  previous?: string
  next?: string
  open: (id: string) => void
}
function Detail({ q, previous, next, open }: DetailProps) {
  const { state, set } = useStudy()
  const article = useRef<HTMLElement>(null)
  const record = state.questions[q.id] ?? initialQuestion
  const [expanded, show] = useState(false)
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (typing(e) || e.metaKey || e.altKey || e.ctrlKey || e.repeat || !article.current?.offsetWidth)
        return
      const key = e.key.toLowerCase()
      if (key === 'a') show((x) => !x)
      if (key === 'j' && next) open(next)
      if (key === 'k' && previous) open(previous)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [previous, next, open])
  function update(p: Partial<QuestionState>) {
    set({ ...state, questions: { ...state.questions, [q.id]: { ...record, ...p } } })
  }
  const favorite = () => update({ favorite: !record.favorite })
  return (
    <article ref={article} className="panel pad stack detail">
      <ProvenanceBadge item={q} />
      <div className="row">
        <small className="grow">
          {q.category}　·　{q.difficulty}　·　{q.timeLimitMin} 分钟
        </small>
        <button title="收藏题目" onClick={favorite}>
          <Star fill={record.favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <h2>{q.title}</h2>
      <small>{q.tags.map((t) => '#' + t).join('　')}</small>
      <p className="reading">{q.prompt}</p>
      <button className="primary" aria-expanded={expanded} onClick={() => show(!expanded)}>
        {expanded ? '收起' : '展开'}深度解析 <kbd>A</kbd>
      </button>
      {expanded && <Analysis item={q} />}
      <label>
        个人采编批注 / 答题草稿
        <textarea
          rows={5}
          value={record.note}
          placeholder="写下答题思路，自动保存到本机…"
          onChange={(e) => update({ note: e.target.value })}
        />
      </label>
      <div className="row dock">
        <button
          className={record.status === 'weak' ? 'active' : ''}
          onClick={() => update({ status: record.status === 'weak' ? 'new' : 'weak' })}
        >
          <Bookmark />
          标为生疏
        </button>
        <button
          className={record.status === 'mastered' ? 'success' : ''}
          onClick={() => update({ status: record.status === 'mastered' ? 'new' : 'mastered' })}
        >
          <CheckCircle />
          标为已熟练
        </button>
        <button onClick={favorite}>
          <Star />
          {record.favorite ? '已收藏' : '收藏'}
        </button>
        <button disabled={!previous} onClick={() => previous && open(previous)}>
          上一题 <kbd>K</kbd>
        </button>
        <button disabled={!next} onClick={() => next && open(next)}>
          下一题 <kbd>J</kbd>
        </button>
      </div>
    </article>
  )
}
export function QuestionBankView() {
  const { target, state } = useStudy()
  const [filters, filter] = useState({ ...emptyFilters, status: target === 'weak' ? 'weak' : '' })
  const [id, select] = useState(target)
  const list = filterQuestions(questions, filters, state.questions)
  const selectedIndex = list.findIndex((x) => x.id === id)
  const index = Math.max(0, selectedIndex)
  const q = list[index]
  const open = useCallback((id: string) => {
    select(id)
    window.scrollTo(0, 0)
  }, [])
  const selected = useRef<HTMLElement>(null)
  useEffect(() => {
    const item = selected.current
    const container = item?.parentElement
    if (!item || !container || container.scrollHeight <= container.clientHeight) return
    const top = item.offsetTop
    const bottom = top + item.offsetHeight
    if (top < container.scrollTop) container.scrollTop = top
    else if (bottom > container.scrollTop + container.clientHeight)
      container.scrollTop = bottom - container.clientHeight
  }, [q])
  const stats = questionStats(questions, state.questions)
  const count = (k: 'mode' | 'sourceLayer', v: string) => questions.filter((x) => x[k] === v).length
  const options = [
    ['mode', '全部题型', Object.entries(modes).map(([k, v]) => [k, v + ' (' + count('mode', k) + ')'])],
    [
      'sourceLayer',
      '全部层级',
      Object.entries(layers).map(([k, v]) => [k, k + ' ' + v + ' (' + count('sourceLayer', k) + ')']),
    ],
    ['sourceType', '全部来源', [...new Set(questions.map((q) => q.sourceType))].map((x) => [x, x])],
    ['category', '全部类别', [...new Set(questions.map((q) => q.category))].map((x) => [x, x])],
    [
      'status',
      '全部状态',
      Object.entries({
        new: '未学',
        weak: '生疏',
        mastered: '熟练',
        favorite: '仅看收藏',
        note: '仅看有批注',
      }).map(([k, v]) => [k, v + ' (' + stats[k as keyof typeof stats] + ')']),
    ],
  ] as const
  const opened = selectedIndex >= 0
  return (
    <div className={'stack bank ' + (opened ? 'opened' : '')}>
      <div className="row filters">
        {options.map(([field, label, opts]) => (
          <select
            key={field}
            aria-label={label}
            value={filters[field]}
            onChange={(e) => {
              filter({ ...filters, [field]: e.target.value })
              select('')
            }}
          >
            <option value="">{label}</option>
            {opts.map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        ))}
        <input
          placeholder="搜索关键词或标签"
          value={filters.query}
          onChange={(e) => {
            filter({ ...filters, query: e.target.value })
            select('')
          }}
        />
        <button
          onClick={() => {
            filter(emptyFilters)
            select('')
          }}
        >
          重置
        </button>
      </div>
      {!q ? (
        <div className="panel pad">没有符合条件的题目，请调整筛选。</div>
      ) : (
        <div className="split">
          <div className="questionList">
            <small>共 {list.length} 题</small>
            {list.map((item) => (
              <section
                key={item.id}
                ref={q === item ? selected : null}
                className={'panel ' + (q === item ? 'selected' : '')}
              >
                <QuestionMeta q={item} record={state.questions[item.id]} />
                <button onClick={() => open(item.id)}>
                  {state.questions[item.id]?.favorite ? '★ ' : ''}
                  {item.title}
                </button>
                <small>
                  {item.difficulty} · {item.timeLimitMin} 分钟
                </small>
              </section>
            ))}
          </div>
          <div className="questionDetail">
            <button className="mobile" onClick={() => select('')}>
              <ArrowLeft />
              返回题单
            </button>
            <Detail
              key={q.id}
              q={q}
              previous={list[index - 1]?.id}
              next={list[index + 1]?.id}
              open={open}
            />
          </div>
        </div>
      )}
    </div>
  )
}

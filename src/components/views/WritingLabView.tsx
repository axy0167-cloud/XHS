import { useState } from 'react'
import { CopyButton, Focus, ProvenanceBadge } from '../common/ProvenanceBadge'
import { writingTasks } from '@/data/corpus'
import { useStudy } from '@/hooks/useStudyStore'
import { useTimer } from '@/hooks/useTimer'
import { clock, wordCount } from '@/utils/countdown'
import { hasDraftContent } from '@/utils/writing'
import type { Draft, Submission, WritingTask } from '@/types/study'
const blank: Draft = { headline: '', lead: '', body: '' }
const total = (s: Submission) => s.checks.reduce((sum, c) => sum + c.score, 0)
function Materials({ task }: { task: WritingTask }) {
  const [large, enlarge] = useState(false)
  const [marks, mark] = useState<string[]>([])
  return (
    <div className={'stack reading ' + (large ? 'large' : '')}>
      <div className="row">
        <h3 className="grow">原始素材与要求</h3>
        <button onClick={() => enlarge(!large)}>{large ? '标准' : '放大'}字号</button>
        <button onClick={() => mark([])}>清除高亮</button>
      </div>
      <p>{task.prompt}</p>
      <ProvenanceBadge item={task} />
      <small>{task.sourceNote}</small>
      <small>选中下方素材中的文字即可高亮。</small>
      {task.materials.map((m, i) => (
        <section key={i}>
          <h3>{m.label}</h3>
          <p
            onPointerUp={(e) => {
              const el = e.currentTarget
              requestAnimationFrame(() => {
                const s = window.getSelection()
                if (!s || !el.contains(s.anchorNode) || !el.contains(s.focusNode)) return
                const value = s.toString().trim()
                if (value) mark((prev) => [...new Set([...prev, value])])
              })
            }}
          >
            {marks.reduce<(string | JSX.Element)[]>(
              (parts, key, n) =>
                parts.flatMap((part, index) =>
                  typeof part !== 'string'
                    ? [part]
                    : part
                        .split(key)
                        .flatMap((s, j) =>
                          j ? [<mark key={[n, index, j].join('-')}>{key}</mark>, s] : [s],
                        ),
                ),
              [m.content],
            )}
          </p>
        </section>
      ))}
    </div>
  )
}
function Editor({ task }: { task: WritingTask }) {
  const { state, set, saved } = useStudy()
  const [pane, show] = useState('material'),
    [at, select] = useState('')
  const timer = useTimer(task.timeLimitMinutes * 60)
  const draft = state.drafts[task.id] ?? blank
  const history = state.submissions.filter((s) => s.taskId === task.id)
  const current = history.find((s) => s.at === at)
  const { min, max } = task.wordCountRange,
    { chinese, total: chars } = wordCount(draft.headline + draft.lead + draft.body)
  function save(value: Draft) {
    set({ ...state, drafts: { ...state.drafts, [task.id]: value } })
  }
  function submit() {
    const entry = {
      at: new Date().toISOString(),
      taskId: task.id,
      draft,
      checks: task.rubricChecklist.map(() => ({ passed: false, score: 3 })),
    }
    set({ ...state, submissions: [entry, ...state.submissions] })
    select(entry.at)
    window.scrollTo(0, 0)
    if (timer.running) timer.toggle()
  }
  function update(index: number, change: Partial<Submission['checks'][number]>) {
    set({
      ...state,
      submissions: state.submissions.map((s) =>
        s !== current
          ? s
          : { ...s, checks: s.checks.map((c, i) => (i === index ? { ...c, ...change } : c)) },
      ),
    })
  }
  function rewrite() {
    if (!current) return
    if (
      hasDraftContent(draft) &&
      (Object.keys(blank) as (keyof Draft)[]).some((k) => draft[k] !== current.draft[k]) &&
      !window.confirm('用此版本替换当前草稿？')
    )
      return
    save({ ...current.draft })
    timer.reset()
    select('')
    show('editor')
  }
  return (
    <>
      <div className="row">
        <b>
          {task.taskType} · {task.timeLimitMinutes} 分钟 · {min}–{max} 字
        </b>
        {history.length > 0 && (
          <select
            className="grow"
            aria-label="历史提交记录"
            value={at}
            onChange={(e) => {
              select(e.target.value)
              if (timer.running) timer.toggle()
            }}
          >
            <option value="">当前草稿 · 历史提交 {history.length} 次</option>
            {history.map((s, i) => (
              <option key={s.at} value={s.at}>
                第 {history.length - i} 版 · {new Date(s.at).toLocaleString()} · {total(s)} / 25
              </option>
            ))}
          </select>
        )}
      </div>
      {current ? (
        <section className="stack">
          <div className="row">
            <h2 className="grow">编辑部审稿对照</h2>
            <button onClick={() => select('')}>返回草稿</button>
            <button className="primary" onClick={rewrite}>
              再写一版
            </button>
          </div>
          <ProvenanceBadge item={task} />
          <div className="two">
            {[
              current.draft,
              { headline: task.modelHeadline, lead: task.modelLead, body: task.modelArticle },
            ].map((s, i) => (
              <article className="panel pad stack reading" key={i}>
                <div className="row">
                  <h2 className="grow">{i ? '标准参考范例' : '我的作答'}</h2>
                  <CopyButton
                    label={i ? '复制范例' : '复制我的作答'}
                    value={[s.headline, s.lead, s.body].join('\n\n')}
                  />
                </div>
                <h3>{s.headline}</h3>
                <p>{s.lead}</p>
                <p>{s.body}</p>
              </article>
            ))}
          </div>
          <div className="panel pad stack">
            <h2>采编自检 · {total(current)} / 25</h2>
            <small>请对照范例逐项勾选通过并调整 1–5 分</small>
            {task.rubricChecklist.map((r, i) => (
              <section key={i} className="stack">
                <h3>{r.dimension}</h3>
                <p>{r.criterion}</p>
                <div className="row">
                  <label className="row">
                    <input
                      type="checkbox"
                      checked={current.checks[i].passed}
                      onChange={(e) => update(i, { passed: e.target.checked })}
                    />
                    {current.checks[i].passed ? '通过' : '待改'}
                  </label>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      className={current.checks[i].score === n ? 'active' : ''}
                      onClick={() => update(i, { score: n })}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="mobile row">
            <button className={pane === 'material' ? 'active' : ''} onClick={() => show('material')}>
              素材与要求
            </button>
            <button className={pane === 'editor' ? 'active' : ''} onClick={() => show('editor')}>
              采编编辑器 · {clock(timer.seconds)}
            </button>
          </div>
          <div className={'two lab ' + pane}>
            <article className="panel pad">
              <Materials task={task} />
            </article>
            <section className="panel pad">
              <div className="stack">
                <div className="row timerBar">
                  <strong
                    className={
                      'timer grow ' + (!timer.seconds ? 'red' : timer.seconds <= 300 ? 'gold' : '')
                    }
                  >
                    {timer.seconds ? clock(timer.seconds) : '00:00 已超时'}
                  </strong>
                  <button disabled={!timer.seconds} onClick={timer.toggle}>
                    {timer.running ? '暂停' : '启动 / 继续'}
                  </button>
                  <button onClick={() => timer.reset()}>重置</button>
                </div>
                <div className="row">
                  <b>中文 {chinese} 字</b>共 {chars} 字符{' '}
                  <strong className={chinese < min ? 'gold' : chinese > max ? 'red' : 'green'}>
                    {chinese < min
                      ? '还差 ' + (min - chinese) + ' 字'
                      : chinese > max
                        ? '超出 ' + (chinese - max) + ' 字'
                        : '字数达标'}
                  </strong>
                </div>
                {(['headline', 'lead', 'body'] as const).map((k, i) => (
                  <label key={k}>
                    {['主 / 副标题', '核心导语', '新闻稿 / 策论正文'][i]}
                    <textarea
                      rows={[2, 3, 11][i]}
                      value={draft[k]}
                      onChange={(e) => save({ ...draft, [k]: e.target.value })}
                    />
                  </label>
                ))}
                <small>{saved ? '草稿已自动保存' : '未保存，请导出备份'}</small>
                <button className="primary" disabled={!hasDraftContent(draft)} onClick={submit}>
                  提交答卷 & 展开编辑部审稿对照
                </button>
              </div>
            </section>
          </div>
        </>
      )}
    </>
  )
}
export function WritingLabView() {
  const { state, target } = useStudy()
  const [id, choose] = useState(target),
    task = writingTasks.find((t) => t.id === id)
  return (
    <>
      <div className="row">
        <h2 className="grow">{task?.title ?? '选择实战任务'}</h2>
        {task && <button onClick={() => choose('')}>切换任务</button>}
        <Focus />
      </div>
      {task ? (
        <Editor key={task.id} task={task} />
      ) : (
        <div className="two">
          {writingTasks.map((t, i) => {
            const count = state.submissions.filter((s) => s.taskId === t.id).length
            return (
              <section key={t.id} className="panel pad stack">
                <small>
                  0{i + 1}　{t.taskType}　·　{count ? '已完成' : '未完成'} · 提交 {count} 次
                </small>
                <h2>{t.title}</h2>
                <ProvenanceBadge item={t} />
                <button onClick={() => choose(t.id)}>
                  {hasDraftContent(state.drafts[t.id]) ? '继续写作' : '进入实战'} · {t.timeLimitMinutes} 分钟 ·{' '}
                  {t.wordCountRange.min}–{t.wordCountRange.max} 字
                </button>
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}

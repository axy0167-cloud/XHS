import { useState, useEffect } from 'react'
import { Mic } from 'lucide-react'
import { Analysis, ProvenanceBadge, Focus } from '../common/ProvenanceBadge'
import { questions, mockConfig, layers } from '@/data/corpus'
import { useStudy } from '@/hooks/useStudyStore'
import { useAudioRecorder, type Recording } from '@/hooks/useAudioRecorder'
import { useTimer } from '@/hooks/useTimer'
import type { Round, Review, Interview } from '@/types/study'
import { clock } from '@/utils/countdown'
const pool = questions.filter((q) => q.mode === 'interview')
type Session = { title: string; questionItems: Round[] }
const blank: Review = {
  note: '',
  scores: { politicalStanding: 3, financeExpertise: 3, logicExpression: 3, roleFit: 3 },
}
const average = (v: Review) => (Object.values(v.scores).reduce((a, b) => a + b) / 4).toFixed(2)
const question = (id: string) => pool.find((q) => q.id === id)!
function Rubric({ value, update }: { value: Review; update: (v: Review) => void }) {
  return (
    <div className="panel pad stack">
      <h2>四维自评 · {average(value)} / 5</h2>
      <div className="two">
        {mockConfig.rubricDimensions.map((r) => (
          <section className="stack" key={r.id}>
            <h3>{r.label}</h3>
            <small>{r.description}</small>
            <div className="anchors">
              {Object.entries(r.anchors).map(([n, text]) => (
                <button
                  key={n}
                  className={value.scores[r.id] === Number(n) ? 'selected' : ''}
                  onClick={() => update({ ...value, scores: { ...value.scores, [r.id]: Number(n) } })}
                >
                  <b>{n}</b>
                  {text}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <label>
        自评复盘笔记
        <textarea
          rows={4}
          value={value.note}
          onChange={(e) => update({ ...value, note: e.target.value })}
        />
      </label>
    </div>
  )
}
function Playback({ audio, id }: { audio?: Recording; id: string }) {
  return audio ? (
    <div className="row">
      <audio controls src={audio.url} />
      <a href={audio.url} download={id + audio.extension}>
        下载 {audio.extension || '录音'}
      </a>
    </div>
  ) : null
}
function Run({ session, exit }: { session: Session; exit: () => void }) {
  const { set } = useStudy()
  const [index, move] = useState(0),
    [stage, phase] = useState<'prep' | 'answer' | 'review' | 'summary' | 'saved'>('prep')
  const [answers, add] = useState<Interview['answers']>([]),
    [value, update] = useState(blank)
  const round = session.questionItems[index],
    q = question(round.questionId),
    timer = useTimer(round.prepSeconds, true)
  const mic = useAudioRecorder()
  const prep = stage === 'prep',
    answer = stage === 'answer',
    reviewing = stage === 'review'
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [index, stage])
  function begin() {
    phase('answer')
    timer.reset(round.answerSeconds, true)
  }
  function finish() {
    mic.stop()
    phase('review')
    if (timer.running) timer.toggle()
  }
  useEffect(() => {
    if (!timer.seconds) {
      if (prep) begin()
      if (answer) finish()
    }
  }, [timer.seconds, stage])
  function next() {
    add([
      ...answers,
      {
        ...value,
        questionId: q.id,
        seconds: round.answerSeconds - timer.seconds,
        recorded: !!mic.audio[q.id],
      },
    ])
    update(blank)
    const next = session.questionItems[index + 1]
    if (next) {
      move(index + 1)
      phase('prep')
      timer.reset(next.prepSeconds, true)
    } else phase('summary')
  }
  function save() {
    const record = { ...value, title: session.title, at: new Date().toISOString(), answers }
    set((s) => ({ ...s, interviews: [record, ...s.interviews] }))
    phase('saved')
  }
  function leave() {
    if (stage === 'saved') {
      if (Object.keys(mic.audio).length && !window.confirm('复盘已保存，退出后临时音频将清除，确定离开？'))
        return
    } else if (!window.confirm('退出后未保存的复盘与本场音频将丢失，确定退出？')) return
    exit()
  }
  const micLabel = {
    idle: mic.audio[q.id] ? '重新录音' : '开始录音',
    waiting: '取消授权等待',
    recording: '停止录音',
    paused: '录音已暂停',
    saving: '正在保存录音',
  }
  return (
    <>
      <div className="row">
        <h2 className="grow">{session.title}</h2>
        <button onClick={leave}>退出本场</button>
        <Focus />
      </div>
      <small>历史仅保存文字、时长、录音状态及评分。音频仅限本场，请在离开前下载。</small>
      {mic.failed && <p className="warning">录音不可用，请检查麦克风权限和浏览器支持。可继续计时与文字复盘。</p>}
      {stage === 'saved' || stage === 'summary' ? (
        <>
          <h2>{stage === 'saved' ? '整场复盘已保存' : '整场复盘'}</h2>
          {answers.map((a) => (
            <div className="panel pad stack" key={a.questionId}>
              <h3>{question(a.questionId).title}</h3>
              <ProvenanceBadge item={question(a.questionId)} />
              <small>作答 {clock(a.seconds)}</small>
              <ReviewText value={a} />
              <Playback audio={mic.audio[a.questionId]} id={a.questionId} />
            </div>
          ))}
          {stage === 'saved' ? (
            <button onClick={leave}>返回面试历史</button>
          ) : (
            <>
              <Rubric value={value} update={update} />
              <button className="primary" onClick={save}>
                保存整场复盘
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <article className="panel pad stack reading" key={q.id}>
            <div className="row">
              <strong className="grow">
                第 {index + 1} / {session.questionItems.length} 题　
                {prep ? '准备阶段' : answer ? '作答阶段' : '单题复盘'}
              </strong>
              <b className="timer red">
                {clock(reviewing ? round.answerSeconds - timer.seconds : timer.seconds)}
              </b>
            </div>
            <ProvenanceBadge item={q} />
            <h2>{q.title}</h2>
            <p>{q.prompt}</p>
            {!reviewing && (
              <div className="row">
                <button
                  disabled={mic.status === 'waiting'}
                  onClick={() => {
                    mic.pause(timer.running)
                    timer.toggle()
                  }}
                >
                  {timer.running ? '暂停' : '继续'}
                </button>
                {prep ? (
                  <button className="primary" onClick={begin}>
                    跳过准备 · 开始作答
                  </button>
                ) : (
                  <>
                    {!mic.failed && (
                      <button
                        disabled={mic.status === 'saving' || !timer.running}
                        onClick={() => (mic.status === 'idle' ? mic.start(q.id) : mic.stop())}
                      >
                        <Mic />
                        {micLabel[mic.status]}
                      </button>
                    )}
                    <button className="primary" onClick={finish}>
                      结束作答 · 复盘
                    </button>
                  </>
                )}
              </div>
            )}
            <Playback audio={mic.audio[q.id]} id={q.id} />
            {reviewing && (
              <details>
                <summary>展开参考思路与范例</summary>
                <Analysis item={q} />
              </details>
            )}
          </article>
          {reviewing && (
            <>
              <Rubric value={value} update={update} />
              <button disabled={mic.status === 'saving'} className="primary" onClick={next}>
                {index + 1 === session.questionItems.length ? '进入整场复盘' : '下一题'}
              </button>
            </>
          )}
        </>
      )}
    </>
  )
}
function ReviewText({ value }: { value: Review }) {
  return (
    <div>
      <small>
        {mockConfig.rubricDimensions.map((r) => r.label + ' ' + value.scores[r.id]).join('　')}　·　均分{' '}
        {average(value)}
      </small>
      <p>{value.note}</p>
    </div>
  )
}
export function MockInterviewView() {
  const { state, target } = useStudy()
  const [session, start] = useState<Session>(),
    [layer, choose] = useState(''),
    [cat, filter] = useState(''),
    [count, size] = useState(1)
  const eligible = pool.filter(
    (q) => (!layer || q.sourceLayer === layer) && (!cat || cat === q.category),
  )
  function random() {
    const choices = [...eligible]
    const questionItems = Array.from({ length: count }, () => {
      const [q] = choices.splice(Math.floor(Math.random() * choices.length), 1)
      return {
        questionId: q.id,
        prepSeconds: mockConfig.sets[0].questionItems[0].prepSeconds,
        answerSeconds: q.timeLimitMin * 60,
      }
    })
    start({ title: '随机抽题 · ' + count + ' 题', questionItems })
  }
  if (session) return <Run session={session} exit={() => start(undefined)} />
  return (
    <>
      <div className="row">
        <h2 className="grow">五题全真模拟套卷</h2>
        <Focus />
      </div>
      <div className="mockSets">
        {mockConfig.sets.map((s) => (
          <section key={s.id} className={'panel pad stack ' + (target === s.id ? 'selected' : '')}>
            <small>
              {s.difficulty} · 约 {s.estimatedMinutes} 分钟
            </small>
            <h3>{s.title}</h3>
            <p className="grow">{s.subtitle}</p>
            <button className="primary" onClick={() => start(s)}>
              开始模拟
            </button>
          </section>
        ))}
      </div>
      <div className="panel pad stack">
        <h2>自定义随机抽题</h2>
        <div className="row">
          <select aria-label="面试层级" value={layer} onChange={(e) => choose(e.target.value)}>
            <option value="">全部层级</option>
            {Object.entries(layers).map(([k, v]) => (
              <option value={k} key={k}>
                {k} {v}
              </option>
            ))}
          </select>
          <select aria-label="面试类别" value={cat} onChange={(e) => filter(e.target.value)}>
            <option value="">全部类别</option>
            {[...new Set(pool.map((q) => q.category))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          {[1, 3, 5].map((n) => (
            <button className={n === count ? 'active' : ''} key={n} onClick={() => size(n)}>
              {n} 题
            </button>
          ))}
          <button disabled={count > eligible.length} onClick={random}>
            随机开考
          </button>
          <small>
            可选 {eligible.length} 题 {count > eligible.length && '· 请放宽条件或减少题数'}
          </small>
        </div>
      </div>
      <h2>面试历史与均分趋势</h2>
      {!state.interviews.length && <small>完成整场复盘后即可在此回看。</small>}
      {state.interviews.map((s) => (
        <details className="panel pad" key={s.at}>
          <summary>
            {new Date(s.at).toLocaleString()}　{s.title} · {average(s)} / 5
            <div className="track">
              <div style={{ width: Number(average(s)) * 20 + '%' }} />
            </div>
          </summary>
          <ReviewText value={s} />
          {s.answers.map((a) => (
            <section className="inset" key={a.questionId}>
              <h3>{question(a.questionId).title}</h3>
              <ProvenanceBadge item={question(a.questionId)} />
              <small>
                作答 {clock(a.seconds)} · {a.recorded ? '本场曾录音' : '未录音'}
              </small>
              <ReviewText value={a} />
            </section>
          ))}
        </details>
      ))}
    </>
  )
}

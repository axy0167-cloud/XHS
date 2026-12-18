import { useState, useEffect, useMemo } from 'react'
import { questions, writingTasks } from '@/data/corpus'
import { Modal, ProvenanceBadge } from './ProvenanceBadge'
import { nav } from '../layout/Sidebar'
import { search } from '@/utils/search'
import { useStudy } from '@/hooks/useStudyStore'
const sources = new Map([...questions, ...writingTasks].map((item) => [item.id, item]))
function Highlight({ text, term }: { text: string; term: string }) {
  const key = term.trim(),
    i = text.toLowerCase().indexOf(key.toLowerCase())
  return i < 0 || !key ? (
    <>{text}</>
  ) : (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + key.length)}</mark>
      {text.slice(i + key.length)}
    </>
  )
}
export function CommandPaletteModal({ close }: { close: () => void }) {
  const { go } = useStudy(),
    [term, set] = useState(''),
    [index, select] = useState(0)
  const hits = useMemo(() => search(term), [term])
  useEffect(() => {
    document.getElementById('hit-' + index)?.scrollIntoView({ block: 'nearest' })
  }, [index, term])
  return (
    <Modal title="全站检索" close={close}>
      <input
        autoFocus
        placeholder="搜索题目、标签、单位、卡片或模板…"
        value={term}
        onChange={(e) => {
          set(e.target.value)
          select(0)
        }}
        onKeyDown={(e) => {
          if (!hits.length || e.nativeEvent.isComposing) return
          if (e.key === 'Enter') {
            e.preventDefault()
            go(hits[index].page, hits[index].id)
          }
          if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault()
            select((index + (e.key === 'ArrowUp' ? -1 : 1) + hits.length) % hits.length)
          }
        }}
      />
      <small>
        {hits.length
          ? hits.length + ' 条结果　↑ ↓ 选择　Enter 打开　Esc 关闭'
          : '没有匹配项，请尝试其他关键词'}
      </small>
      <div className="results">
        {hits.map((h, i) => {
          const source = sources.get(h.id)
          return (
            <section id={'hit-' + i} key={h.id} className={i === index ? 'selected' : ''}>
              <button onClick={() => go(h.page, h.id)}>
                <small>{nav[h.page][0]}</small>
                <strong>
                  <Highlight text={h.title} term={term} />
                </strong>
                <small>
                  <Highlight text={h.excerpt} term={term} />
                </small>
              </button>
              {source && <ProvenanceBadge item={source} />}
            </section>
          )
        })}
      </div>
    </Modal>
  )
}

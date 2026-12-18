import { ExternalLink, Copy, Maximize, Minimize, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Provenance, QuestionItem } from '@/types/study'
import { layers } from '@/data/corpus'
import { useStudy } from '@/hooks/useStudyStore'
export function Source({ url }: { url: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      出处 <ExternalLink size={13} />
    </a>
  )
}
export function ProvenanceBadge({ item: q }: { item: Provenance }) {
  return (
    <div className="row meta">
      <span className={'badge ' + q.sourceLayer}>
        {q.sourceLayer} {layers[q.sourceLayer]}
      </span>
      <span>{q.sourceUnit}</span>
      <span>{q.year}</span>
      <span className="pill">{q.sourceType}</span>置信度{q.confidence}
      <Source url={q.sourceUrl} />
    </div>
  )
}
export function CopyButton({ value, label = '复制' }: { value: string; label?: string }) {
  const [message, set] = useState('')
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          set('已复制')
        } catch {
          set('请手动复制')
        }
        setTimeout(() => set(''), 2000)
      }}
    >
      <Copy size={15} />
      {message || label}
    </button>
  )
}
export function Points({ items }: { items: string[] }) {
  return (
    <ol>
      {items.map((v, i) => (
        <li key={i}>{v}</li>
      ))}
    </ol>
  )
}
export function Analysis({ item: q }: { item: QuestionItem }) {
  const [large, set] = useState(false)
  const a = q.analysis
  return (
    <div className="stack reading">
      <section>
        <h3>01　审题抓手</h3>
        <Points items={a.keyPoints} />
      </section>
      <section>
        <h3>02　答题框架</h3>
        <Points items={a.framework} />
      </section>
      <section>
        <div className="row">
          <h3 className="grow">03　高分参考范例</h3>
          <CopyButton value={a.sampleAnswer} />
          <button onClick={() => set(!large)}>{large ? '标准' : '放大'}字号</button>
        </div>
        <p className={large ? 'large' : ''}>{a.sampleAnswer}</p>
      </section>
      <section className="warning">
        <h3>04　踩坑提醒</h3>
        <Points items={a.pitfalls} />
      </section>
      <section>
        <h3>05　真实出处与溯源</h3>
        <p>{q.sourceNote}</p>
        <ProvenanceBadge item={q} />
      </section>
    </div>
  )
}
export function Focus() {
  const { focus, toggleFocus } = useStudy()
  return (
    <button onClick={toggleFocus}>
      {focus ? <Minimize /> : <Maximize />}
      {focus ? '退出沉浸' : '考场沉浸模式'}
    </button>
  )
}
export function Modal({
  close,
  title,
  children,
}: {
  close: () => void
  title: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    el.querySelector<HTMLInputElement>('input:not([type="file"])')?.focus()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="stack pad">
        <div className="row justify-between">
          <h2>{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function typing(e: KeyboardEvent) {
  return (
    e.isComposing ||
    !!document.querySelector('dialog[open]') ||
    (e.target instanceof HTMLElement && !!e.target.closest('input,textarea,select,[contenteditable]'))
  )
}

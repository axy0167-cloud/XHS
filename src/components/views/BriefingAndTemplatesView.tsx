import { useState } from 'react'
import { examOverview as exam, templates } from '@/data/corpus'
import { useStudy } from '@/hooks/useStudyStore'
import { Source, CopyButton, Points } from '../common/ProvenanceBadge'
export function BriefingAndTemplatesView({ templatesTab = false }: { templatesTab?: boolean }) {
  const { go, target } = useStudy()
  const [id, select] = useState(target || templates[0].id)
  const t = templates.find((t) => t.id === id)!
  return (
    <>
      <div className="row">
        <button className={!templatesTab ? 'active' : ''} onClick={() => go('briefing')}>
          考情全景与媒体对比
        </button>
        <button className={templatesTab ? 'active' : ''} onClick={() => go('templates')}>
          高分答题模板与终审清单
        </button>
      </div>
      {templatesTab ? (
        <div className="split">
          <div className="choices">
            {templates.map((v) => (
              <button className={v.id === id ? 'selected' : ''} key={v.id} onClick={() => select(v.id)}>
                <small>{v.category}</small>
                <strong>{v.title}</strong>
              </button>
            ))}
          </div>
          <article key={id} className="panel pad stack reading">
            <h2>{t.title}</h2>
            <small>适用范围　{t.applicableTo}</small>
            <p>{t.summary}</p>
            <CopyButton
              label="复制模板骨架"
              value={t.structure.map((v) => v.step + '\n' + v.formula).join('\n\n')}
            />
            {t.structure.map((s) => (
              <section key={s.step}>
                <h3>{s.step}</h3>
                <p>{s.formula}</p>
                {s.example && (
                  <details className="inset">
                    <summary>查看范例</summary>
                    <p>{s.example}</p>
                  </details>
                )}
              </section>
            ))}
            <section className="warning">
              <h3>踩坑提醒</h3>
              <Points items={t.pitfalls} />
            </section>
            <small>
              {t.sourceNote}　<Source url={t.sourceUrl} />
            </small>
          </article>
        </div>
      ) : (
        <>
          <article className="panel pad reading">
            <h2>
              {exam.targetUnit} · {exam.targetRole}
            </h2>
            <p>{exam.headlineInsight}</p>
            <small>资料更新于 {exam.updatedAt}</small>
          </article>
          <h2>招考流程时间线（2025–2027 届新华社统考 &amp; 中证报独立公招）</h2>
          <small>注：2025 届起新华社官方公告正式拆分线上初试与线下专业复试，以下均据官方公告原文整理</small>
          <table>
            <thead>
              <tr>
                {['届次与来源', '招考流程', '入围比例', '成绩权重'].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {exam.timelineHistory.map((c) => (
                <tr key={c.cycle}>
                  <th>
                    {c.cycle}
                    <br />
                    <small>
                      {c.sourceType} · 置信度{c.confidence}
                    </small>
                    <br />
                    <Source url={c.sourceUrl} />
                  </th>
                  <td data-label="招考流程">{c.stages}</td>
                  <td data-label="入围比例">{c.ratios}</td>
                  <td data-label="成绩权重">{c.weights}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2>复试考查模块</h2>
          <div className="two">
            {exam.examStructure.map((m) => (
              <article key={m.module} className="panel pad stack">
                <h3>{m.module}</h3>
                <b className="red">{m.durationHint}</b>
                <p>{m.focus}</p>
                <small>
                  {m.evidenceNote}　{m.sourceType} <Source url={m.sourceUrl} />
                </small>
              </article>
            ))}
          </div>
          <h2>六类媒体对比</h2>
          <table>
            <thead>
              <tr>
                {['单位', '隶属关系', '核心定位', '品牌产品', '考查特点'].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {exam.mediaComparison.map((m) => (
                <tr key={m.unit}>
                  <th>
                    {m.unit}
                    <br />
                    <Source url={m.sourceUrl} />
                  </th>
                  <td data-label="隶属关系">{m.affiliation}</td>
                  <td data-label="核心定位">{m.corePositioning}</td>
                  <td data-label="品牌产品">{m.flagshipProducts}</td>
                  <td data-label="考查特点">{m.examTraits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  )
}

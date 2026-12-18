import { useState, useEffect, useCallback } from 'react'
import { RotateCw } from 'lucide-react'
import { flashcards, decks, layers } from '@/data/corpus'
import { useStudy } from '@/hooks/useStudyStore'
import { isDue, previewInterval, review } from '@/utils/sm2'
import { advanceRound, emptyRound, roundQueue } from '@/utils/flashcardQueue'
import type { Grade } from '@/types/study'
import { Source, typing } from '../common/ProvenanceBadge'
const grades = [
  ['forgot', '忘记'],
  ['fuzzy', '模糊'],
  ['mastered', '熟练'],
] as const
const groups = [['', '全部卡组'], ...decks]
export function FlashcardsView() {
  const { state, set, target, now } = useStudy()
  const found = flashcards.find((c) => c.id === target)
  const [deck, choose] = useState<string>(
    found?.deckId ?? decks.find(([id]) => id === target)?.[0] ?? '',
  )
  const [free, browse] = useState(!!found && !isDue(state.cards[target], now))
  const [first, start] = useState(found?.id)
  const [round, advance] = useState(emptyRound)
  const [back, flip] = useState(false)
  const pool = (id: string) => flashcards.filter((c) => !id || c.deckId === id)
  const due = (c: (typeof flashcards)[number]) => isDue(state.cards[c.id], now)
  const items = pool(deck).filter((c) => free || due(c))
  const queue = roundQueue(items.map((c) => c.id), round, first)
  const card = flashcards.find((c) => c.id === queue[0])
  function reset(id: string, all: boolean) {
    choose(id)
    browse(all)
    start(undefined)
    advance(emptyRound)
    flip(false)
  }
  const next = useCallback(
    (grade?: Grade) => {
      if (!card) return
      if (grade) {
        const at = new Date()
        set((s) => ({ ...s, cards: { ...s.cards, [card.id]: review(s.cards[card.id], grade, at) } }))
      }
      advance((prev) => advanceRound(prev, card.id, grade))
      flip(false)
    },
    [card, set],
  )
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (!card || typing(e) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      if (e.code === 'Space') {
        e.preventDefault()
        flip(!back)
      }
      if (back && ['1', '2', '3'].includes(e.key)) next(grades[Number(e.key) - 1][0])
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [card, back, next])
  const nextDeck = groups[(groups.findIndex((g) => g[0] === deck) % (groups.length - 1)) + 1][0]
  return (
    <>
      <div className="decks">
        {groups.map(([id, name]) => {
          const cards = pool(id)
          return (
            <button key={id} className={deck === id ? 'selected' : ''} onClick={() => reset(id, free)}>
              <strong>{name}</strong>
              <small>
                待复习 {cards.filter(due).length} · 新卡 {cards.filter((c) => !state.cards[c.id]).length}{' '}
                · 已掌握 {cards.filter((c) => state.cards[c.id]?.grade === 'mastered').length}
              </small>
            </button>
          )
        })}
      </div>
      <div className="row">
        <button className={!free ? 'active' : ''} onClick={() => reset(deck, false)}>
          仅复习到期
        </button>
        <button className={free ? 'active' : ''} onClick={() => reset(deck, true)}>
          自由浏览全卡组
        </button>
        <small>本轮剩余 {queue.length} 张</small>
      </div>
      {card ? (
        <div className="stack flash">
          <div className="panel pad stack">
            <div className="row">
              <span className={'badge ' + card.layer}>
                {card.layer} {layers[card.layer]}
              </span>
              <small>{card.deckName}</small>
              {round.retries.includes(card.id) && <span className="badge red">本轮重练</span>}
            </div>
            <button className="face" onClick={() => flip(!back)}>
              <h2>{card.front}</h2>
              {back && (
                <>
                  <p className="reading">{card.back}</p>
                  <div className="inset">速记口诀　{card.memoryTip}</div>
                </>
              )}
              <small className="row">
                <RotateCw />
                点击或按空格翻转
              </small>
            </button>
            {back && (
              <div className="row">
                <small>{card.sourceType}</small>
                <Source url={card.sourceUrl} />
              </div>
            )}
          </div>
          {back && (
            <div className="grades">
              {grades.map(([g, label], i) => (
                <button key={g} onClick={() => next(g)}>
                  <kbd>{i + 1}</kbd>
                  {label} · {previewInterval(state.cards[card.id], g)} 天后
                  {g === 'forgot' && ' / 本轮重练'}
                </button>
              ))}
            </div>
          )}
          {free && <button onClick={() => next()}>下一张 · 不改变复习计划</button>}
        </div>
      ) : (
        <section className="panel pad stack">
          <h2>{free ? '本轮浏览完成' : '到期卡片已全部复习'}</h2>
          <div className="row">
            <button onClick={() => reset(nextDeck, false)}>下一卡组</button>
            <button onClick={() => reset(deck, true)}>自由巩固</button>
          </div>
        </section>
      )}
    </>
  )
}

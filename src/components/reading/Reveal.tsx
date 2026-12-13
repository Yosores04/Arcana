import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../lib/preferences'
import { changeScene, motion } from '../../lib/motion'
import type { Edition, Interpretation } from '../../types/tarot'
import { TarotCard } from '../cards/TarotCard'
import { Astrolabe, Symbol } from '../ornaments/Symbols'

export function Reveal({ reading, revealed, edition, onReveal, onInspect }: {
  reading: Interpretation[]
  revealed: number
  edition: Edition
  onReveal: () => void
  onInspect: () => void
}) {
  const [index, setIndex] = useState(0)
  const [turning, setTurning] = useState(false)
  const [readyCard, setReadyCard] = useState('')
  const lock = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const description = useRef<HTMLDivElement>(null)
  const closedHeight = useRef<number | null>(null)
  const reduced = useReducedMotion()
  const item = reading[index]
  const artworkKey = item.card.id + edition
  const faceDown = index >= revealed
  const preparing = faceDown && readyCard !== artworkKey
  const next = reading[index + 1]
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function reveal() {
    if (lock.current) return
    if (!reduced) closedHeight.current = description.current?.offsetHeight ?? null
    onReveal()
    if (reduced) return
    lock.current = true
    setTurning(true)
    timer.current = window.setTimeout(() => {
      lock.current = false
      setTurning(false)
    }, motion.reveal)
  }

  useLayoutEffect(() => {
    const panel = description.current
    const from = closedHeight.current
    closedHeight.current = null
    if (faceDown || reduced || !panel || from === null || panel.offsetHeight === from) return
    const animation = panel.animate(
      [{ height: from + 'px' }, { height: panel.offsetHeight + 'px' }],
      { duration: motion.reveal - 110, easing: 'cubic-bezier(.2, .78, .24, 1)' },
    )
    return () => animation.cancel()
  }, [faceDown, reduced])
  useEffect(() => {
    if (!reduced || !lock.current) return
    window.clearTimeout(timer.current)
    lock.current = false
    setTurning(false)
  }, [reduced])

  return <div className={'reveal folio-frame' + (faceDown ? '' : ' is-open')} style={{ '--card-turn-time': motion.reveal + 'ms' } as React.CSSProperties}>
    <div className="reveal-image">
      <Astrolabe/>
      <div className={'reveal-portrait featured-card' + (faceDown ? '' : ' revealed')} key={item.card.id}>
        <TarotCard card={item.card} edition={edition} orientation={item.draw.orientation} faceDown={faceDown} size="detailed" eager onReady={() => setReadyCard(artworkKey)}/>
      </div>
    </div>
    <div className="reveal-copy">
      <p className="eyebrow">Card {index + 1} of {reading.length} · {item.position.name}</p>
      <div className="reveal-description" ref={description} aria-live="polite">{faceDown ? <h2>Turn the card</h2> : <div className="reveal-caption">
        <h2>{item.card.name}</h2><p className="card-meta">{item.card.rank} · {item.draw.orientation}</p>
        <p>{item.takeaway}</p>
      </div>}</div>
      <button type="button" className="button primary" aria-disabled={turning || preparing || undefined} onClick={() => {
        if (lock.current || preparing) return
        if (faceDown) reveal()
        else if (next) changeScene('reveal', () => setIndex(index + 1))
        else onInspect()
      }}>{faceDown ? 'Reveal Card' : next ? 'Next Card' : 'Read the Spread'} <Symbol name="arrow" size={17}/></button>
    </div>
    {next && <div className="preparing-card" aria-hidden="true"><TarotCard card={next.card} edition={edition} size="detailed" faceDown eager/></div>}
    <span className="folio-corners" aria-hidden="true"/>
  </div>
}

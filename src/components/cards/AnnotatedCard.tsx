import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cardDetails } from '../../data/card-details'
import type { Edition, Orientation, TarotCard as TarotCardData } from '../../types/tarot'
import { TarotCard } from './TarotCard'
import '../../styles/annotated-card.css'

export function AnnotatedCard({ card, edition, orientation, className = '', featured = false, context }: {
  card: TarotCardData
  edition: Edition
  orientation: Orientation
  className?: string
  featured?: boolean
  context?: ReactNode
}) {
  const [active, setActive] = useState<number | null>(null)
  const description = useId()
  const note = useRef<HTMLDivElement>(null)
  const markers = cardDetails[card.id]?.artwork ?? []
  const detail = active === null ? undefined : markers[active]
  const reversed = orientation === 'reversed'

  useEffect(() => {
    const box = note.current
    if (active === null || !box || !matchMedia('(max-width: 760px)').matches) return
    if (box.getBoundingClientRect().top + 36 > window.innerHeight) {
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
      box.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'instant' : 'smooth' })
    }
  }, [active])

  return <div className={'annotated-plate ' + className}>
    <div className={'annotated-art' + (featured ? ' featured-card' : '')}>
      <TarotCard card={card} orientation={orientation} edition={edition} size="detailed" eager/>
      {markers.map(({ name, x, y }, index) => <button
        className="artwork-marker" type="button" key={name}
        aria-label={'Look closer: ' + name} aria-pressed={index === active} aria-controls={description}
        style={{ left: (reversed ? 100 - x : x) + '%', top: (reversed ? 100 - y : y) + '%' }}
        onClick={() => setActive((current) => current === index ? null : index)}
      ><span>{index + 1}</span></button>)}
    </div>
    {markers.length > 0 && <div id={description} ref={note} className="artwork-note" aria-live="polite">
      {detail ? <><h3>{detail.name}</h3><p>{detail.explanation}</p>{context}</>
        : <p className="muted">Select a number on the card to look closer.</p>}
    </div>}
  </div>
}

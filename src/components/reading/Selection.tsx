import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from '../../lib/preferences'
import { motion } from '../../lib/motion'
import type { ReadingSession, Spread } from '../../types/tarot'
import { TarotCard } from '../cards/TarotCard'
import { Symbol } from '../ornaments/Symbols'

const leafCount = 13

export function Selection({ session, spread, onToggle, onConfirm }: {
  session: ReadingSession
  spread: Spread
  onToggle: (index: number) => void
  onConfirm: () => void
}) {
  const [page, setPage] = useState(0)
  const [direction, setDirection] = useState(0)
  const fan = useRef<HTMLDivElement>(null)
  const picked = useRef(new Map<number, DOMRect>())
  const spreadArea = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { selected, deck } = session
  const remaining = spread.positions.length - selected.length
  const offset = page * leafCount
  const pages = Math.ceil(deck.length / leafCount)

  useLayoutEffect(() => {
    for (const [index, origin] of picked.current) {
      const slot = spreadArea.current?.querySelector<HTMLElement>('[data-picked="' + index + '"]')
      if (!slot || reduced) continue
      const destination = slot.getBoundingClientRect()
      const x = origin.left - destination.left
      const y = origin.top - destination.top
      gsap.fromTo(slot, { x, y, scale: origin.width / destination.width, rotation: Math.sign(x) * 8 }, {
        x: 0, y: 0, scale: 1, rotation: 0, duration: motion.placeCard,
        ease: 'power3.out', overwrite: true, clearProps: 'transform',
      })
    }
    picked.current.clear()
  }, [selected, reduced])

  function turnPage(target: number) {
    setDirection(Math.sign(target - page))
    setPage(target)
    fan.current?.scrollTo({ left: 0 })
  }
  return <div className="selection">
    <div className="selection-toolbar">
      <p aria-live="polite">{remaining === 0 ? 'Your spread is ready.' : remaining + (remaining === 1 ? ' card' : ' cards') + ' left to draw.'}</p>
      <div className="card-pagination fan-pagination">
        <button type="button" className="icon-button previous" onClick={() => turnPage(page - 1)} disabled={page === 0} aria-label="Previous group of cards"><Symbol name="arrow" size={17}/></button>
        <span aria-live="polite">{offset + 1}–{Math.min(offset + leafCount, deck.length)} of {deck.length}</span>
        <button type="button" className="icon-button" onClick={() => turnPage(page + 1)} disabled={page === pages - 1} aria-label="Next group of cards"><Symbol name="arrow" size={17}/></button>
      </div>
    </div>
    <div className={'card-fan' + (direction ? ' dealing' : '')} ref={fan} role="group" aria-label="Face-down deck">
      {deck.slice(offset, offset + leafCount).map((_, slot) => {
        const index = offset + slot
        const chosen = selected.includes(index)
        return <div className="fan-leaf" key={index} style={{ '--angle': (slot - 6) * 2 + 'deg', '--drop': Math.abs(slot - 6) ** 2 * .65 + 'px', '--arrival': direction * 13 + 'px', '--delay': Math.min(slot, 7) * 12 + 'ms' } as React.CSSProperties}>
          <TarotCard faceDown selected={chosen} className={chosen ? 'picked' : ''} disabled={remaining === 0 && !chosen}
            label={(chosen ? 'Return card ' : 'Draw card ') + (index + 1)}
            onClick={() => {
              const element = fan.current?.querySelectorAll('button')[slot]
              if (!chosen && element) picked.current.set(index, element.getBoundingClientRect())
              onToggle(index)
            }}/>
        </div>
      })}
    </div>
    <div className="spread-positions" ref={spreadArea} aria-label="Spread positions">
      {spread.positions.map(({ name }, position) => {
        const index = selected[position]
        return <div className="position-slot" key={name}>
          <div className="slot-art" data-picked={index}>
            {index === undefined ? <span className="slot-empty"><Symbol name="diamond" size={19}/></span>
              : <TarotCard faceDown label={'Undo ' + name} onClick={() => onToggle(index)}/>}
          </div>
          <span>{name}</span>
        </div>
      })}
    </div>
    {selected.length > 0 && <p className="undo-hint">Select a placed card to return it to the deck.</p>}
    <button type="button" className="button primary" onClick={onConfirm} disabled={remaining !== 0}>Confirm the Spread <Symbol name="arrow" size={18}/></button>
  </div>
}

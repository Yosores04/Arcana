import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { cardIndex, randomizedDeck } from '../../engine/deck'
import type { DrawnCard } from '../../types/tarot'
import { useReducedMotion } from '../../lib/preferences'
import { motion } from '../../lib/motion'
import { TarotCard } from '../cards/TarotCard'
import { Astrolabe, Symbol } from '../ornaments/Symbols'

const stack = Array.from({ length: 10 }, (_, index) => index)

export function Shuffle({ onShuffled }: { onShuffled: (deck: DrawnCard[]) => void }) {
  const table = useRef<HTMLDivElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const running = useRef(false)
  const [busy, setBusy] = useState(false)
  const reduced = useReducedMotion()
  useEffect(() => () => { timeline.current?.kill() }, [])
  useEffect(() => {
    if (reduced) timeline.current?.progress(1)
  }, [reduced])

  function begin() {
    if (running.current) return
    const deck = randomizedDeck()
    if (reduced || !table.current) { onShuffled(deck); return }
    running.current = true
    setBusy(true)
    const cards = Array.from(table.current.querySelectorAll<HTMLElement>('.shuffle-leaf'))
    const visible = deck.slice(0, stack.length)
    const original = [...visible].sort((a, b) => (cardIndex.get(a.cardId)?.id ?? '').localeCompare(cardIndex.get(b.cardId)?.id ?? ''))
    const width = Math.min(54, table.current.clientWidth / 8)
    const { out, settle, interval } = motion.shuffle
    const cut = out + (cards.length - 1) * interval + .02
    timeline.current = gsap.timeline({ onComplete: () => onShuffled(deck) })
    cards.forEach((card, index) => {
      const destination = visible.indexOf(original[index])
      const direction = destination % 2 === 0 ? -1 : 1
      timeline.current?.to(card, {
        x: direction * width * (1.2 + (destination % 5) / 3), y: (index - 4.5) * 8,
        rotation: direction * (12 + destination * 2), rotationY: direction * 24,
        duration: out, ease: 'power2.inOut',
      }, index * interval)
        .to(card, {
          x: (destination - 4.5) * 1.5, y: -destination * 2, rotation: 0, rotationY: 0, zIndex: destination,
          duration: settle, ease: 'power3.out',
        }, cut + destination * interval)
    })
  }
  return <div className="shuffle-section">
    <div className="shuffle-table" ref={table} aria-hidden="true">
      <Astrolabe/>
      {stack.map((index) => <div className="shuffle-leaf" key={index} style={{ translate: (index - 4.5) * 1.5 + 'px ' + index * -2 + 'px' }}><TarotCard faceDown/></div>)}
    </div>
    <button type="button" className="button primary" onClick={begin} disabled={busy}>{busy ? 'Shuffling…' : 'Shuffle the Deck'} <Symbol name="arrow" size={18}/></button>
  </div>
}

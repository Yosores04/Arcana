import { useId, useState } from 'react'
import { Astrolabe, Symbol } from '../ornaments/Symbols'
import { TarotCard } from '../cards/TarotCard'
import { cardDetails } from '../../data/card-details'
import { changeScene } from '../../lib/motion'
import type { Edition, Interpretation } from '../../types/tarot'

function CardDetails({ item }: { item: Interpretation }) {
  const { draw, card, position, meaning, takeaway, context, positionNote, keywords, question } = item
  return <>
    <p className="eyebrow">{position.name} · {draw.orientation}</p>
    <h2 className="card-title">{card.name}</h2>
    <p className="card-meta">{card.rank} <span>◇</span> {card.arcana} Arcana{card.suit ? ' · ' + card.suit : ''}</p>
    <p className="card-meaning">{takeaway}</p>
    <div className="card-deep-reading">
      <details>
        <summary>Why this card here?</summary>
        {meaning !== takeaway && <p>{meaning}</p>}
        <p>{positionNote} {context}</p>
        <blockquote>{question}</blockquote>
      </details>
      <details>
        <summary>Explore the illustration</summary>
        <p>{card.description}</p><p>{card.symbolism}</p>
        <div className="keyword-strip" aria-label="Keywords">{keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}</div>
        <a className="text-button" href={'#/deck/' + card.id}>View this card in The Deck</a>
      </details>
    </div>
  </>
}

function IllustratedCard({ item, edition }: { item: Interpretation; edition: Edition }) {
  const [active, setActive] = useState<number | null>(null)
  const description = useId()
  const markers = cardDetails[item.card.id]?.artwork ?? []
  const detail = active === null ? undefined : markers[active]
  const reversed = item.draw.orientation === 'reversed'
  return <div className="inspection-plate">
    <div className="inspection-art featured-card">
      <TarotCard card={item.card} orientation={item.draw.orientation} edition={edition} size="detailed" eager/>
      {markers.map(({ name, x, y }, index) => <button
        className="artwork-marker" type="button" key={name}
        aria-label={'Look closer: ' + name} aria-pressed={index === active} aria-controls={description}
        style={{ left: (reversed ? 100 - x : x) + '%', top: (reversed ? 100 - y : y) + '%' }}
        onClick={() => setActive((current) => current === index ? null : index)}
      ><span>{index + 1}</span></button>)}
    </div>
    {markers.length > 0 && <div id={description} className="artwork-note" aria-live="polite">
      {detail ? <>
        <h3>{detail.name}</h3>
        <p>{detail.explanation}</p>
        <p className="artwork-context"><strong>{item.position.name} · {item.draw.orientation}</strong> {item.positionNote} {item.meaning}</p>
      </> : <p className="muted">Select a number on the card to look closer.</p>}
    </div>}
  </div>
}

export function ReadingDetails({ reading, active, edition, onNavigate }: {
  reading: Interpretation[]
  active: number
  edition: Edition
  onNavigate: (index: number) => void
}) {
  const current = reading[active]
  function inspect(index: number) {
    if (index !== active) changeScene('card', () => onNavigate(index))
  }
  return <div className="inspection folio-frame">
    <nav className="spread-navigator" aria-label="Cards in this spread">
      {reading.map(({ card, draw, position }, index) => <button type="button" className="spread-thumb" key={card.id} onClick={() => inspect(index)} aria-current={index === active ? 'true' : undefined}>
        <TarotCard card={card} edition={edition} orientation={draw.orientation} size="thumbnail"/>
        <span><small>{position.name}</small><strong>{card.name}</strong></span>
      </button>)}
    </nav>
    <IllustratedCard item={current} edition={edition} key={current.card.id}/>
    <div className="inspection-symbol"><Astrolabe/></div>
    <div className="inspection-copy">
      {reading.length > 1 && <div className="card-pagination">
        <button type="button" className="icon-button previous" disabled={active === 0} aria-label="Previous card" onClick={() => inspect(active - 1)}><Symbol name="arrow" size={17}/></button>
        <span>{active + 1} / {reading.length}</span>
        <button type="button" className="icon-button" disabled={active === reading.length - 1} aria-label="Next card" onClick={() => inspect(active + 1)}><Symbol name="arrow" size={17}/></button>
      </div>}
      <div aria-live="polite"><div className="interpretation-leaf" key={current.card.id}><CardDetails item={current}/></div></div>
    </div>
    <span className="folio-corners" aria-hidden="true"/>
  </div>
}

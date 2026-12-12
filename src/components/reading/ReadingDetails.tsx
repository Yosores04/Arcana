import { Astrolabe, Divider, Symbol } from '../ornaments/Symbols'
import { TarotCard } from '../cards/TarotCard'
import { changeScene } from '../../lib/motion'
import type { Edition, Interpretation } from '../../types/tarot'

export function CardDetails({ item }: { item: Interpretation }) {
  const { draw, card, position, meaning, context, keywords, question } = item
  return <>
    <p className="eyebrow">{position.name} · {draw.orientation}</p>
    <h2 className="card-title">{card.name}</h2>
    <p className="card-meta">{card.rank} <span>◇</span> {card.arcana} Arcana{card.suit ? ' · ' + card.suit : ''}</p>
    <div className="keyword-strip" aria-label="Keywords">{keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}</div>
    <p className="card-meaning">{meaning}</p>
    <h3>In this position</h3><p>{context}</p>
    <h3>Symbolism</h3><p>{card.symbolism}</p>
    <Divider/>
    <blockquote>{question}</blockquote>
  </>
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
    <div className="inspection-art featured-card" key={current.card.id}>
      <TarotCard card={current.card} orientation={current.draw.orientation} edition={edition} size="detailed" eager/>
    </div>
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

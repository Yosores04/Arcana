import { useState } from 'react'
import { AnnotatedCard } from '../components/cards/AnnotatedCard'
import { TarotCard } from '../components/cards/TarotCard'
import { Astrolabe, Divider, Symbol } from '../components/ornaments/Symbols'
import { cardIndex, cards } from '../engine/deck'
import type { Edition, Orientation, Suit, TarotCard as Card } from '../types/tarot'
import '../styles/archive.css'

const sections = [
  { id: 'major', numeral: 'I', title: 'Major Arcana', element: 'Archetypes' },
  { id: 'wands', numeral: 'II', title: 'Wands', element: 'Fire' },
  { id: 'cups', numeral: 'III', title: 'Cups', element: 'Water' },
  { id: 'swords', numeral: 'IV', title: 'Swords', element: 'Air' },
  { id: 'pentacles', numeral: 'V', title: 'Pentacles', element: 'Earth' },
]
const inspectUrl = (card: Card) => '#/deck/' + card.id
const isSuit = (value: string): value is Suit => sections.slice(1).some(({ id }) => id === value)

function CardInspection({ card, edition }: { card: Card; edition: Edition }) {
  const [orientation, setOrientation] = useState<Orientation>('upright')
  const offset = cards.indexOf(card)
  const previous = cards[offset - 1]
  const next = cards[offset + 1]
  return <section className="deck-detail">
    <div className="deck-detail-nav">
      <a href="#/deck" className="text-button">← Back to the deck</a>
      <div className="card-pagination">
        {previous && <a className="icon-button previous" aria-label={'Previous card, ' + previous.name} href={inspectUrl(previous)}><Symbol name="arrow" size={17}/></a>}
        <span>{offset + 1} / {cards.length}</span>
        {next && <a className="icon-button" aria-label={'Next card, ' + next.name} href={inspectUrl(next)}><Symbol name="arrow" size={17}/></a>}
      </div>
    </div>
    <div className="deck-plate folio-frame">
      <div className="detail-art"><Astrolabe/><AnnotatedCard card={card} edition={edition} orientation={orientation}/></div>
      <div className="deck-plate-text">
        <p className="eyebrow">{card.arcana} Arcana{card.suit ? ' · ' + card.suit : ''} · {card.rank}</p>
        <h1>{card.name}</h1><p>{card.description}</p>
        <div className="orientation-toggle" role="group" aria-label="Card orientation">
          {(['upright', 'reversed'] as const).map((option) => <button type="button" className="button secondary" key={option} aria-pressed={option === orientation} onClick={() => setOrientation(option)}>{option}</button>)}
        </div>
        <div aria-live="polite">
          <div className="keyword-strip">{(orientation === 'upright' ? card.uprightKeywords : card.reversedKeywords).map((keyword) => <span key={keyword}>{keyword}</span>)}</div>
          <p>{card[orientation]}</p>
        </div>
        <h2>Symbolism</h2><p>{card.symbolism}</p>
        <Divider/><blockquote>{card.reflection[orientation === 'upright' ? 0 : 1]}</blockquote>
      </div>
      <span className="folio-corners" aria-hidden="true"/>
    </div>
  </section>
}

export default function Deck({ edition, cardId }: { edition: Edition; cardId?: string }) {
  const [search, setSearch] = useState('')
  const [arcana, setArcana] = useState('all')
  const [suit, setSuit] = useState('all')
  const detail = cardId && cardIndex.get(cardId)
  if (detail) return <CardInspection key={detail.id} card={detail} edition={edition}/>

  const query = search.trim().toLowerCase()
  const visible = cards.filter((card) => card.name.toLowerCase().includes(query)
    && (arcana === 'all' || arcana === card.arcana) && (suit === 'all' || suit === card.suit))
  return <section className="deck-archive">
    <div className="page-heading archive-heading"><p className="eyebrow">78 Rider–Waite–Smith cards</p><h1>The Deck</h1><p>Explore Pamela Colman Smith’s illustrations, from the archetypes of the Major Arcana to the four suits.</p></div>
    {cardId && <p role="status" className="panel">That card is missing from the index. Browse the deck below.</p>}
    <div className="deck-archive-layout">
      <aside className="deck-index" aria-label="Deck filters">
        <div className="field"><label htmlFor="deck-search">Search by name</label><input id="deck-search" type="search" placeholder="e.g. The Star" value={search} onChange={(event) => setSearch(event.currentTarget.value)}/></div>
        <div className="field"><label htmlFor="deck-arcana">Arcana</label><select id="deck-arcana" value={arcana} onChange={(event) => {
          setArcana(event.currentTarget.value)
          if (event.currentTarget.value === 'major') setSuit('all')
        }}><option value="all">All arcana</option><option value="major">Major Arcana</option><option value="minor">Minor Arcana</option></select></div>
        <div className="field"><label htmlFor="deck-suit">Suit</label><select id="deck-suit" value={suit} onChange={(event) => {
          const value = event.currentTarget.value
          setSuit(value)
          if (isSuit(value)) setArcana('minor')
        }}><option value="all">All suits</option>{sections.slice(1).map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</select></div>
        <p className="eyebrow" role="status">{visible.length} {visible.length === 1 ? 'card' : 'cards'}</p>
        {(search || arcana !== 'all' || suit !== 'all') && <button type="button" className="text-button" onClick={() => { setSearch(''); setArcana('all'); setSuit('all') }}>Clear filters</button>}
      </aside>
      <div className="deck-folios">
        {visible.length === 0 && <p className="panel">No cards match your search.</p>}
        {sections.map(({ id, numeral, title, element }) => {
          const group = visible.filter((card) => id === 'major' ? card.arcana === 'major' : card.suit === id)
          if (!group.length) return null
          return <section className="archive-chapter" key={id}>
            <div className="archive-chapter-title"><span aria-hidden="true">{numeral}</span><h2>{title}</h2><span>{element}</span></div>
            <ul className="archive-plates">
              {group.map((card) => <li key={card.id}><a href={inspectUrl(card)} className="archive-plate" aria-label={card.name}>
                <TarotCard card={card} edition={edition} size="thumbnail"/>
                <span>{card.name}</span>
              </a></li>)}
            </ul>
          </section>
        })}
      </div>
    </div>
  </section>
}

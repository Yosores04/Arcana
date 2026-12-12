import { useRef } from 'react'
import type { PointerEvent } from 'react'
import { Astrolabe, Symbol } from '../components/ornaments/Symbols'
import type { SymbolName } from '../components/ornaments/Symbols'
import { TarotCard } from '../components/cards/TarotCard'
import type { Edition } from '../types/tarot'
import { useReducedMotion } from '../lib/preferences'

const plates = [
  { id: '17-the-star', name: 'The Star', illustration: '17-the-star.webp' },
  { id: '19-the-sun', name: 'The Sun', illustration: '19-the-sun.webp' },
  { id: '18-the-moon', name: 'The Moon', illustration: '18-the-moon.webp' },
]
const chapters: { to: string; name: string; caption: string; icon: SymbolName }[] = [
  { to: 'reading', name: 'The Reading', caption: 'Six spreads for reflection', icon: 'eye' },
  { to: 'deck', name: 'The Deck', caption: '78 illustrated cards', icon: 'cards' },
  { to: 'journal', name: 'The Journal', caption: 'Your private archive', icon: 'book' },
]

export default function Home({ edition }: { edition: Edition }) {
  const artwork = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  function move(event: PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType !== 'mouse' || !artwork.current) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    artwork.current.style.setProperty('--pointer-x', x * 16 + 'px')
    artwork.current.style.setProperty('--pointer-y', y * 13 + 'px')
  }
  return <>
    <section className="hero folio-frame" onPointerMove={move} onPointerLeave={() => {
      artwork.current?.style.setProperty('--pointer-x', '0px')
      artwork.current?.style.setProperty('--pointer-y', '0px')
    }}>
      <div className="hero-copy">
        <p className="eyebrow hero-kicker"><Symbol name="star" size={15}/> A Digital Tarot Atlas</p>
        <h1>ARCANA</h1>
        <p className="hero-subtitle">The art of looking within.</p>
        <p className="hero-description">Every card holds a story. Every reading reveals a perspective. Discover the symbolism, possibilities, and reflections hidden within the deck.</p>
        <div className="hero-actions">
          <a className="button primary" href="#/reading">Begin Your Reading <Symbol name="arrow" size={18}/></a>
          <a className="button secondary" href="#/deck">Explore the Deck <Symbol name="arrow" size={16}/></a>
        </div>
      </div>
      <div className="hero-plate" ref={artwork}>
        <Astrolabe variant="hero"/>
        <div className="hero-fan" aria-hidden="true">
          {plates.map((card, index) => <div className={'hero-leaf leaf-' + index} key={card.id}><TarotCard card={card} edition={edition} imageSizes="(max-width: 440px) 90px, (max-width: 760px) 125px, (max-width: 1030px) 145px, 182px" priority={index === 2} eager/></div>)}
        </div>
        <a className="plate-caption" href="#/deck/18-the-moon"><span>XVIII</span><span>The Moon</span><Symbol name="arrow" size={13}/></a>
      </div>
      <span className="folio-corners" aria-hidden="true"/>
    </section>
    <nav className="chapter-index" aria-label="Explore ARCANA">
      {chapters.map(({ to, name, caption, icon }) => <a href={'#/' + to} key={to}>
        <span className="chapter-symbol"><Symbol name={icon} size={25}/></span>
        <span className="chapter-copy"><strong>{name}</strong><small>{caption}</small></span>
        <Symbol name="arrow" size={18}/>
      </a>)}
    </nav>
  </>
}

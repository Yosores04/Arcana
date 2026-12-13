import { useState } from 'react'
import { backPath, illustrationPath } from '../../lib/assets'
import { defaultEdition } from '../../lib/preferences'
import type { Edition, Orientation, TarotCard as TarotCardData } from '../../types/tarot'
import { Symbol } from '../ornaments/Symbols'

type Card = Pick<TarotCardData, 'id' | 'name' | 'illustration'>

interface ArtworkProps {
  card: Card
  edition: Edition
  size: 'thumbnail' | 'standard' | 'detailed'
  eager?: boolean
  onReady?: () => void
  imageSizes?: string
  priority?: boolean
}

function Artwork({ card, edition, size, eager, onReady, imageSizes, priority }: ArtworkProps) {
  const [failed, setFailed] = useState(false)
  const thumb = illustrationPath(card.illustration, edition, 'thumbnails')
  const standard = illustrationPath(card.illustration, edition, 'standard')
  const detailed = illustrationPath(card.illustration, edition, 'detailed')
  const src = size === 'thumbnail' ? thumb : standard
  const sources = size === 'thumbnail' ? undefined : thumb + ' 160w, ' + standard + ' 400w, ' + detailed + ' 800w'
  if (failed) return <span className="artwork-fallback" role="img" aria-label={card.name + ' illustration unavailable'}><Symbol name="diamond" size={25}/><span>{card.name}</span></span>
  return <img src={src} srcSet={sources} sizes={imageSizes ?? (size === 'detailed' ? '(max-width: 700px) 260px, 345px' : '230px')} loading={eager ? 'eager' : 'lazy'}
    decoding="async" fetchPriority={priority ? 'high' : undefined} alt={card.name + ' illustrated by Pamela Colman Smith'} draggable={false}
    onLoad={onReady} onError={() => { setFailed(true); onReady?.() }}/>
}

interface CardProps {
  card?: Card
  edition?: Edition
  orientation?: Orientation
  faceDown?: boolean
  size?: ArtworkProps['size']
  eager?: boolean
  onReady?: () => void
  imageSizes?: string
  priority?: boolean
  selected?: boolean
  label?: string
  onClick?: () => void
  disabled?: boolean
  className?: string
}

export function TarotCard({ card, edition = defaultEdition, orientation = 'upright', faceDown = false, size = 'standard', eager, onReady, imageSizes, priority, selected, label, onClick, disabled, className = '' }: CardProps) {
  const classes = 'tarot-card ' + className + (faceDown ? ' is-face-down' : '') + (selected ? ' is-selected' : '') + (!card ? ' back-only' : '')
  const content = <span className="card-turn">
    <span className="card-back" aria-hidden="true"><img src={backPath} alt="" draggable={false}/></span>
    {card && <span className={'card-front ' + orientation} aria-hidden={faceDown}>
      <Artwork key={card.id + edition} card={card} edition={edition} size={size} eager={eager} onReady={onReady} imageSizes={imageSizes} priority={priority}/>
    </span>}
  </span>
  return onClick
    ? <button type="button" className={classes} onClick={onClick} disabled={disabled} aria-label={label ?? card?.name} title={label} aria-pressed={selected}>{content}</button>
    : <span className={classes}>{content}</span>
}

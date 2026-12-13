export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles'
export type Category = 'general' | 'relationships' | 'career' | 'growth'
export type Orientation = 'upright' | 'reversed'
export type Edition = 'noir' | 'classic'
export type ReadingFocus = 'open' | 'decision' | 'feeling' | 'pattern' | 'readiness' | 'action' | 'uncertainty'

export interface ReadingLens {
  category: Category
  intention: string
  focus: ReadingFocus
}

export interface TarotCard {
  id: string
  name: string
  rank: string
  order: number
  arcana: 'major' | 'minor'
  suit: Suit | null
  illustration: string
  uprightKeywords: string[]
  reversedKeywords: string[]
  description: string
  upright: string
  reversed: string
  relationships: string
  career: string
  growth: string
  symbolism: string
  reflection: string[]
}

export interface SpreadPosition {
  name: string
  prompt: string
}

export interface Spread {
  id: string
  name: string
  description: string
  category: Category
  emblem: string
  positions: SpreadPosition[]
}

export interface DrawnCard {
  cardId: string
  orientation: Orientation
}

export interface ReadingSession extends ReadingLens {
  id: string
  spreadId: string
  stage: 'intention' | 'shuffle' | 'select' | 'reveal' | 'interpret' | 'reflection'
  deck: DrawnCard[]
  selected: number[]
  revealed: number
  active: number
  startedAt: string
}

export interface Interpretation {
  draw: DrawnCard
  card: TarotCard
  position: SpreadPosition
  keywords: string[]
  meaning: string
  takeaway: string
  context: string
  positionNote: string
  question: string
}

export interface JournalEntry {
  id: string
  date: string
  spreadId: string
  category: Category
  intention: string
  focus?: ReadingFocus
  cards: DrawnCard[]
  reflection: string
}

import { categories, findSpread } from '../data/spreads'
import type { Category, DrawnCard, JournalEntry, ReadingFocus, ReadingSession, Spread } from '../types/tarot'
import { cards, validDraw } from './deck'
import { suggestFocus, validFocus } from './focus'

export const intentionLimit = 280
export const reflectionLimit = 4000
export const validCategory = (value: unknown): value is Category => typeof value === 'string' && Object.hasOwn(categories, value)

export type ReadingAction =
  | { type: 'begin'; spread: Spread; id: string; date: string }
  | { type: 'intention'; intention: string; category: Category; focus?: ReadingFocus }
  | { type: 'shuffled'; deck: DrawnCard[] }
  | { type: 'toggle'; index: number }
  | { type: 'confirm' }
  | { type: 'reveal' }
  | { type: 'inspect' }
  | { type: 'navigate'; index: number }
  | { type: 'reflect' }
  | { type: 'reset' }

export function readingReducer(state: ReadingSession | null, action: ReadingAction): ReadingSession | null {
  if (action.type === 'reset') return null
  if (action.type === 'begin') {
    const spread = findSpread(action.spread.id)
    if (state || !spread || !action.id || Number.isNaN(Date.parse(action.date))) return state
    return {
      id: action.id, startedAt: action.date, spreadId: spread.id, category: spread.category,
      stage: 'intention', intention: '', focus: 'open', deck: [], selected: [], revealed: 0, active: 0,
    }
  }
  if (!state) return state
  const spread = findSpread(state.spreadId)
  if (!spread) return state
  const count = spread.positions.length
  switch (action.type) {
    case 'intention': {
      if (state.stage !== 'intention' || !validCategory(action.category) || typeof action.intention !== 'string'
        || (action.focus !== undefined && !validFocus(action.focus))) return state
      const intention = action.intention.trim().slice(0, intentionLimit)
      return { ...state, stage: 'shuffle', intention, category: action.category, focus: action.focus ?? suggestFocus(intention) }
    }
    case 'shuffled':
      return state.stage === 'shuffle' && action.deck.length === cards.length && action.deck.every(validDraw)
        && new Set(action.deck.map(({ cardId }) => cardId)).size === cards.length
        ? { ...state, stage: 'select', deck: action.deck } : state
    case 'toggle':
      if (state.stage !== 'select' || !Number.isInteger(action.index) || !state.deck[action.index]) return state
      if (state.selected.includes(action.index)) return { ...state, selected: state.selected.filter((index) => index !== action.index) }
      return state.selected.length < count ? { ...state, selected: [...state.selected, action.index] } : state
    case 'confirm':
      return state.stage === 'select' && state.selected.length === count ? { ...state, stage: 'reveal' } : state
    case 'reveal':
      return state.stage === 'reveal' && state.revealed < count ? { ...state, revealed: state.revealed + 1 } : state
    case 'inspect':
      if (state.stage === 'reveal' && state.revealed === count) {
        return { ...state, stage: 'interpret', active: state.revealed - 1 }
      }
      return state.stage === 'reflection' ? { ...state, stage: 'interpret' } : state
    case 'navigate':
      return state.stage === 'interpret' && Number.isInteger(action.index) && action.index >= 0 && action.index < count
        ? { ...state, active: action.index } : state
    case 'reflect':
      return state.stage === 'interpret' ? { ...state, stage: 'reflection' } : state
  }
}

export function drawnCards(session: ReadingSession) {
  return session.selected.map((index) => session.deck[index])
}

export function createEntry(session: ReadingSession, reflection: string, date = new Date().toISOString()): JournalEntry | null {
  if (session.stage !== 'reflection') return null
  return {
    id: session.id, date, spreadId: session.spreadId, category: session.category,
    intention: session.intention, focus: session.focus, cards: drawnCards(session), reflection: reflection.trim().slice(0, reflectionLimit),
  }
}

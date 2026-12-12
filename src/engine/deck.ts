import source from '../data/tarot-cards.json'
import type { DrawnCard, TarotCard } from '../types/tarot'

export const cards = source as TarotCard[]
export const cardIndex = new Map(cards.map((card) => [card.id, card]))

export function randomIndex(bound: number) {
  if (!Number.isInteger(bound) || bound <= 0 || bound > 0x100000000) throw new RangeError('Invalid random bound')
  const ceiling = 0x100000000 - (0x100000000 % bound)
  const sample = new Uint32Array(1)
  do { crypto.getRandomValues(sample) } while (sample[0] >= ceiling)
  return sample[0] % bound
}

export function shuffle<T>(items: readonly T[], pick = randomIndex): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index--) {
    const other = pick(index + 1)
    if (!Number.isInteger(other) || other < 0 || other > index) throw new RangeError('Invalid shuffle index')
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

export function randomizedDeck(pick = randomIndex): DrawnCard[] {
  return shuffle(cards, pick).map(({ id }) => ({ cardId: id, orientation: pick(2) === 0 ? 'upright' : 'reversed' }))
}

export function validDraw(value: unknown): value is DrawnCard {
  if (!value || typeof value !== 'object' || !('cardId' in value) || !('orientation' in value)) return false
  return typeof value.cardId === 'string' && cardIndex.has(value.cardId)
    && (value.orientation === 'upright' || value.orientation === 'reversed')
}

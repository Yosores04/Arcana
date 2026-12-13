import { describe, expect, it } from 'vitest'
import { cardDetails } from '../data/card-details'
import { spreads } from '../data/spreads'
import { decodeJournal } from '../lib/journal'
import type { ReadingSession } from '../types/tarot'
import { cardIndex, cards, randomizedDeck, shuffle } from './deck'
import { suggestFocus } from './focus'
import { interpret, synthesize } from './interpretation'
import { createEntry, drawnCards, intentionLimit, readingReducer } from './reading'

const date = '2026-12-13T00:00:00.000Z'
const start = (spread = spreads[0]) => readingReducer(null, { type: 'begin', spread, id: 'test', date })!
const sampleDeck = () => randomizedDeck((bound) => bound - 1)
const intended = (session = start()) => readingReducer(session, { type: 'intention', intention: 'What can I learn?', category: session.category })!
const shuffled = (session = intended()) => readingReducer(session, { type: 'shuffled', deck: sampleDeck() })!

function select(session: ReadingSession, count: number) {
  for (let index = 0; index < count; index++) session = readingReducer(session, { type: 'toggle', index })!
  return session
}

function complete(spread = spreads[0]) {
  let session = select(shuffled(intended(start(spread))), spread.positions.length)
  session = readingReducer(session, { type: 'confirm' })!
  for (let index = 0; index < spread.positions.length; index++) session = readingReducer(session, { type: 'reveal' })!
  session = readingReducer(session, { type: 'inspect' })!
  return readingReducer(session, { type: 'reflect' })!
}

describe('the Rider–Waite–Smith deck', () => {
  it('contains all 78 unique cards with complete meaning data', () => {
    expect(cards).toHaveLength(78)
    expect(cardIndex.size).toBe(78)
    expect(cards.filter((card) => card.arcana === 'major')).toHaveLength(22)
    for (const suit of ['wands', 'cups', 'swords', 'pentacles']) {
      expect(cards.filter((card) => card.suit === suit)).toHaveLength(14)
    }
    for (const card of cards) {
      expect(card).toMatchObject({
        description: expect.any(String), upright: expect.any(String), reversed: expect.any(String),
        relationships: expect.any(String), career: expect.any(String), growth: expect.any(String), symbolism: expect.any(String),
      })
      expect(card.uprightKeywords.length).toBeGreaterThan(0)
      expect(card.reversedKeywords.length).toBeGreaterThan(0)
      expect(card.reflection).toHaveLength(2)
    }
  })

  it('generates all six three-card permutations from the six possible Fisher–Yates draws', () => {
    const items = ['a', 'b', 'c']
    const permutations = new Set<string>()
    for (const first of [0, 1, 2]) {
      for (const second of [0, 1]) permutations.add(shuffle(items, (bound) => bound === 3 ? first : second).join(''))
    }
    expect(permutations.size).toBe(6)
    expect(items).toEqual(['a', 'b', 'c'])
  })

  it('has a readable artwork annotation within the card frame for every illustrated card', () => {
    expect(Object.keys(cardDetails).sort()).toEqual([...cardIndex.keys()].sort())
    for (const card of cards) {
      const notes = cardDetails[card.id]?.artwork ?? []
      expect(notes.length).toBeGreaterThan(0)
      for (const { x, y, name, explanation } of notes) {
        expect(name.trim().length).toBeGreaterThan(0)
        expect(explanation.trim().length).toBeGreaterThan(20)
        expect(x).toBeGreaterThanOrEqual(10)
        expect(x).toBeLessThanOrEqual(90)
        expect(y).toBeGreaterThanOrEqual(8)
        expect(y).toBeLessThanOrEqual(92)
      }
    }
  })

  it('shuffles the full deck and gives each resulting card an orientation', () => {
    const deck = randomizedDeck()
    expect(new Set(deck.map(({ cardId }) => cardId))).toEqual(new Set(cardIndex.keys()))
    expect(deck.every(({ orientation }) => orientation === 'upright' || orientation === 'reversed')).toBe(true)
    expect(new Set(sampleDeck().map(({ orientation }) => orientation))).toEqual(new Set(['reversed']))
    expect(new Set(randomizedDeck(() => 0).map(({ orientation }) => orientation))).toEqual(new Set(['upright']))
  })
})

describe('reading state', () => {
  it.each(spreads)('completes $name with the exact spread and no repeats', (spread) => {
    const session = complete(spread)
    const result = drawnCards(session)
    expect(session.stage).toBe('reflection')
    expect(result).toHaveLength(spread.positions.length)
    expect(new Set(result.map(({ cardId }) => cardId)).size).toBe(result.length)
    expect(interpret(result, spread, session).map(({ position }) => position)).toEqual(spread.positions)
  })

  it('rejects impossible stages and shuffles with cards missing or repeated', () => {
    const session = start()
    expect(readingReducer(session, { type: 'confirm' })).toBe(session)
    expect(readingReducer(session, { type: 'begin', spread: spreads[1], id: 'new', date })).toBe(session)
    const next = intended(session)
    expect(readingReducer(next, { type: 'shuffled', deck: sampleDeck().slice(1) })).toBe(next)
    const repeated = sampleDeck()
    repeated[1] = repeated[0]
    expect(readingReducer(next, { type: 'shuffled', deck: repeated })).toBe(next)
    expect(createEntry(next, 'Unfinished', date)).toBeNull()
  })

  it('trims intentions, supports undo, and guards repeat actions', () => {
    const initial = start()
    const ready = readingReducer(initial, { type: 'intention', intention: ' x'.repeat(400), category: 'career' })!
    expect(ready.intention).toHaveLength(intentionLimit)
    expect(ready.category).toBe('career')
    const empty = shuffled(ready)
    expect(readingReducer(empty, { type: 'toggle', index: -1 })).toBe(empty)
    expect(readingReducer(empty, { type: 'toggle', index: 1.5 })).toBe(empty)
    expect(readingReducer(empty, { type: 'confirm' })).toBe(empty)
    const selected = select(empty, 1)
    expect(readingReducer(selected, { type: 'toggle', index: 1 })).toBe(selected)
    expect(readingReducer(selected, { type: 'toggle', index: 0 })?.selected).toEqual([])
    const reveal = readingReducer(selected, { type: 'confirm' })!
    expect(readingReducer(reveal, { type: 'inspect' })).toBe(reveal)
    const visible = readingReducer(reveal, { type: 'reveal' })!
    expect(readingReducer(visible, { type: 'reveal' })).toBe(visible)
    const inspected = readingReducer(visible, { type: 'inspect' })!
    expect(readingReducer(inspected, { type: 'navigate', index: 1 })).toBe(inspected)
  })
})

describe('interpretations and journal validation', () => {
  it.each([
    ['Why am I afraid to move?', 'feeling'],
    ['How do I know if I’m ready to move?', 'readiness'],
    ['Why am I hesitating to change jobs?', 'decision'],
    ['How can I get better at my current job?', 'action'],
    ['Why do I keep choosing the same kind of work?', 'pattern'],
    ['Will my ex come back?', 'uncertainty'],
    ['Will my ex come back? Should I move?', 'open'],
    ['There are pictures on my desk', 'open'],
    ['', 'open'],
  ])('suggests %s → %s', (question, focus) => {
    expect(suggestFocus(question)).toBe(focus)
  })

  it('honors the card orientation, spread position, and category', () => {
    const draw = { cardId: '18-the-moon', orientation: 'reversed' } as const
    const card = cardIndex.get(draw.cardId)!
    const lens = { intention: 'Why am I hesitating to change jobs?', focus: 'decision', category: 'career' } as const
    const reading = interpret([draw, { cardId: '19-the-sun', orientation: 'upright' }], spreads[1], lens)
    expect(reading[0].meaning).toEqual(card.reversed)
    expect(reading[0].keywords).toEqual(card.reversedKeywords)
    expect(reading[0].positionNote).toContain('earlier influence')
    expect(reading[0].positionNote).toContain(card.reversedKeywords[0])
    expect(reading[0].context).toContain(card.career)
    expect(reading[0].question).toEqual(card.reflection[1])
    expect(reading[1].meaning).toEqual(cardIndex.get('19-the-sun')?.upright)
    expect(synthesize(reading, lens)?.nextStep).toContain('next role')
  })

  it('gives the same draw a different takeaway and next step for different questions', () => {
    const draw = [{ cardId: '18-the-moon', orientation: 'upright' }] as const
    const read = (intention: string) => {
      const lens = { intention, focus: suggestFocus(intention), category: 'general' } as const
      return synthesize(interpret([...draw], spreads[0], lens), lens)!
    }
    const fear = read('Why am I afraid to move?')
    const ready = read('How do I know if I’m ready to move?')
    expect(fear.insight).toContain('feeling')
    expect(ready.insight).toContain('readiness')
    expect(fear.nextStep).toContain('fear losing in the move')
    expect(ready.nextStep).toContain('unknown about the move')
    expect(fear).not.toEqual(ready)
  })

  it('preserves manual focus choices and accepts saved readings from the prior version', () => {
    const initial = start()
    const framed = readingReducer(initial, { type: 'intention', intention: 'Will my ex come back?', category: 'relationships', focus: 'feeling' })
    expect(framed?.focus).toBe('feeling')
    const { focus, ...legacy } = createEntry(complete(), '', date)!
    expect(focus).toBeDefined()
    expect(decodeJournal(JSON.stringify([legacy])).entries).toEqual([legacy])
    expect(decodeJournal(JSON.stringify([{ ...legacy, focus: 'invalid' }])).issue).toBe('damaged')
  })

  it('saves completed entry data and filters damaged history without losing valid entries', () => {
    const entry = createEntry(complete(), '  A reflection.  ', date)!
    expect(entry.reflection).toBe('A reflection.')
    expect(decodeJournal(JSON.stringify([entry]))).toEqual({ entries: [entry], issue: '' })
    expect(decodeJournal(JSON.stringify([entry, entry, { ...entry, id: 'invalid', cards: [] }])))
      .toEqual({ entries: [entry], issue: 'damaged' })
    expect(decodeJournal('unreadable')).toEqual({ entries: [], issue: 'damaged' })
  })
})

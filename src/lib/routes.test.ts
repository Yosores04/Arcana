import { describe, expect, it } from 'vitest'
import { parseRoute } from './routes'

describe('parseRoute', () => {
  it.each(['', '#', '#/'])('opens home for %j', (hash) => {
    expect(parseRoute(hash)).toEqual({ page: 'home' })
  })

  it.each([
    ['#/reading', 'reading'], ['#journal', 'journal'], ['#/about/', 'about'], ['#/deck', 'deck'],
  ])('opens %s', (hash, page) => {
    expect(parseRoute(hash)).toEqual({ page })
  })

  it('preserves a card deep link', () => {
    expect(parseRoute('#/deck/18-the-moon')).toEqual({ page: 'deck', cardId: '18-the-moon' })
  })

  it.each(['#/unknown', '#/reading/extra', '#/deck/18-the-moon/extra', '#/deck/%', '#/deck//'])('rejects %j', (hash) => {
    expect(parseRoute(hash)).toEqual({ page: 'not-found' })
  })
})

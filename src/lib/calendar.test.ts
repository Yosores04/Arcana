import { describe, expect, it } from 'vitest'
import { calendarWeeks, dateFromKey, localDateKey, shiftMonths } from './calendar'

describe('journal calendar', () => {
  it('clamps month and year navigation to the last available day', () => {
    expect(localDateKey(shiftMonths(dateFromKey('2024-01-31'), 1))).toBe('2024-02-29')
    expect(localDateKey(shiftMonths(dateFromKey('2024-02-29'), 12))).toBe('2025-02-28')
    expect(localDateKey(shiftMonths(dateFromKey('2026-01-04'), -1))).toBe('2025-12-04')
  })

  it('shows the full month across complete Sunday-to-Saturday rows', () => {
    const weeks = calendarWeeks(dateFromKey('2026-12-13'))
    expect(weeks.map((week) => week.length)).toEqual([7, 7, 7, 7, 7, 7])
    expect(localDateKey(weeks[0][0])).toBe('2026-11-29')
    expect(localDateKey(weeks[5][6])).toBe('2027-01-09')
    expect(new Set(weeks.flat().map(localDateKey)).size).toBe(42)
  })
})

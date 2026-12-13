export function localDateKey(date: Date) {
  return [
    String(date.getFullYear()).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function calendarDate(year: number, month: number, day: number) {
  const result = new Date(0)
  result.setFullYear(year, month, day)
  result.setHours(12, 0, 0, 0)
  return result
}

export function dateFromKey(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return calendarDate(year, month - 1, day)
}

export function shiftDays(date: Date, days: number) {
  return calendarDate(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function shiftMonths(date: Date, months: number) {
  const year = date.getFullYear()
  const month = date.getMonth() + months
  const lastDay = calendarDate(year, month + 1, 0).getDate()
  return calendarDate(year, month, Math.min(date.getDate(), lastDay))
}

export function calendarWeeks(date: Date) {
  const first = calendarDate(date.getFullYear(), date.getMonth(), 1)
  const start = shiftDays(first, -first.getDay())
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => shiftDays(start, week * 7 + day)))
}

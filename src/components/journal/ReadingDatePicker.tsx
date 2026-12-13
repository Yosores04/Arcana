import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { calendarWeeks, dateFromKey, localDateKey, shiftDays, shiftMonths } from '../../lib/calendar'
import { Symbol } from '../ornaments/Symbols'
import '../../styles/reading-calendar.css'

const monthLabel = new Intl.DateTimeFormat(undefined, { calendar: 'gregory', month: 'long', year: 'numeric' })
const dateLabel = new Intl.DateTimeFormat(undefined, { calendar: 'gregory', dateStyle: 'medium' })
const fullDateLabel = new Intl.DateTimeFormat(undefined, { calendar: 'gregory', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
const weekdays = [
  ['Su', 'Sunday'], ['Mo', 'Monday'], ['Tu', 'Tuesday'], ['We', 'Wednesday'],
  ['Th', 'Thursday'], ['Fr', 'Friday'], ['Sa', 'Saturday'],
]

export function ReadingDatePicker({ value, readingDates, onChange }: {
  value: string
  readingDates: ReadonlySet<string>
  onChange: (date: string) => void
}) {
  const id = useId()
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const dayButton = useRef<HTMLButtonElement>(null)
  const focusDay = useRef(false)
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(() => value ? dateFromKey(value) : new Date())
  const cursorKey = localDateKey(cursor)
  const today = localDateKey(new Date())

  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  useEffect(() => {
    if (open && focusDay.current) {
      dayButton.current?.focus()
      focusDay.current = false
    }
  }, [open, cursor])

  function closeAndFocus() {
    setOpen(false)
    trigger.current?.focus()
  }

  function select(date: string) {
    onChange(date)
    closeAndFocus()
  }

  function moveFocus(event: KeyboardEvent<HTMLTableElement>) {
    let date: Date
    switch (event.key) {
      case 'ArrowLeft': date = shiftDays(cursor, -1); break
      case 'ArrowRight': date = shiftDays(cursor, 1); break
      case 'ArrowUp': date = shiftDays(cursor, -7); break
      case 'ArrowDown': date = shiftDays(cursor, 7); break
      case 'Home': date = shiftDays(cursor, -cursor.getDay()); break
      case 'End': date = shiftDays(cursor, 6 - cursor.getDay()); break
      case 'PageUp': date = shiftMonths(cursor, event.shiftKey ? -12 : -1); break
      case 'PageDown': date = shiftMonths(cursor, event.shiftKey ? 12 : 1); break
      default: return
    }
    event.preventDefault()
    focusDay.current = true
    setCursor(date)
  }

  return <div className="field journal-filter-control" ref={container}
    onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}
    onKeyDown={(event) => {
      if (open && event.key === 'Escape') {
        event.preventDefault()
        closeAndFocus()
      }
    }}>
    <label id={id + '-label'} htmlFor={id + '-trigger'}>Reading date</label>
    <button className="journal-filter-trigger" id={id + '-trigger'} type="button" ref={trigger}
      aria-labelledby={id + '-label ' + id + '-value'} aria-haspopup="dialog" aria-expanded={open}
      aria-controls={open ? id + '-popover' : undefined}
      onClick={() => {
        if (open) { closeAndFocus(); return }
        focusDay.current = true
        setCursor(dateFromKey(value || today))
        setOpen(true)
      }}>
      <span id={id + '-value'} className={value ? undefined : 'reading-date-placeholder'}>
        {value ? dateLabel.format(dateFromKey(value)) : 'Any date'}
      </span>
      <Symbol name="calendar" size={19}/>
    </button>
    {open && <div className="journal-filter-popover reading-calendar-popover" id={id + '-popover'} role="dialog" aria-label="Choose reading date">
      <div className="reading-calendar-header">
        <h2 id={id + '-month'} aria-live="polite">{monthLabel.format(cursor)}</h2>
        <div className="reading-calendar-arrows">
          <button type="button" className="reading-calendar-previous" aria-label="Previous month" onClick={() => setCursor((day) => shiftMonths(day, -1))}><Symbol name="arrow" size={15}/></button>
          <button type="button" aria-label="Next month" onClick={() => setCursor((day) => shiftMonths(day, 1))}><Symbol name="arrow" size={15}/></button>
        </div>
      </div>
      <table role="grid" className="reading-calendar-grid" aria-labelledby={id + '-month'} onKeyDown={moveFocus}>
        <thead><tr>{weekdays.map(([short, long]) => <th key={long} scope="col" abbr={long}>{short}</th>)}</tr></thead>
        <tbody>{calendarWeeks(cursor).map((week) => <tr key={localDateKey(week[0])}>
          {week.map((day) => {
            const key = localDateKey(day)
            const hasReading = readingDates.has(key)
            return <td key={key} role="gridcell" aria-selected={key === value}>
              <button className="reading-calendar-day" type="button"
                ref={key === cursorKey ? dayButton : undefined} tabIndex={key === cursorKey ? 0 : -1}
                aria-label={fullDateLabel.format(day) + (hasReading ? ', saved reading' : '')}
                aria-current={key === today ? 'date' : undefined}
                data-outside-month={day.getMonth() !== cursor.getMonth()}
                data-has-reading={hasReading} onClick={() => select(key)}>{day.getDate()}</button>
            </td>
          })}
        </tr>)}</tbody>
      </table>
      <div className="reading-calendar-footer">
        <button type="button" disabled={!value} onClick={() => select('')}>Clear date</button>
        <button type="button" onClick={() => select(today)}>Today</button>
      </div>
      {readingDates.size > 0 && <p className="reading-calendar-legend"><span aria-hidden="true"/> Saved readings</p>}
    </div>}
  </div>
}

import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Symbol } from '../ornaments/Symbols'

export function JournalSelect({ label, value, options, onChange }: {
  label: string
  value: string
  options: readonly (readonly [value: string, label: string])[]
  onChange: (value: string) => void
}) {
  const id = useId()
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const search = useRef({ text: '', at: 0 })
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const selected = Math.max(0, options.findIndex(([key]) => key === value))

  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function show() {
    search.current = { text: '', at: 0 }
    setActive(selected)
    setOpen(true)
  }

  function select(index: number) {
    onChange(options[index][0])
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
      return
    }
    if (open && (event.key === 'Enter' || event.key === ' ' || event.key === 'Tab')) {
      if (event.key !== 'Tab') event.preventDefault()
      select(active)
      return
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      if (!open) show()
      const origin = open ? active : selected
      const last = options.length - 1
      if (event.key === 'Home') setActive(0)
      else if (event.key === 'End') setActive(last)
      else setActive(Math.max(0, Math.min(last, origin + (event.key === 'ArrowDown' ? 1 : -1))))
      return
    }
    if (event.key.length === 1 && event.key !== ' ' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      if (!open) show()
      const now = Date.now()
      const letter = event.key.toLocaleLowerCase()
      const query = (now - search.current.at < 650 ? search.current.text : '') + letter
      const match = options.findIndex(([, text]) => text.toLocaleLowerCase().startsWith(query))
      search.current = { text: query, at: now }
      if (match !== -1) setActive(match)
    }
  }

  return <div className="field journal-filter-control" ref={container}
    onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
    <label htmlFor={id + '-trigger'} id={id + '-label'}>{label}</label>
    <button type="button" id={id + '-trigger'} className="journal-filter-trigger" ref={trigger}
      role="combobox" aria-labelledby={id + '-label ' + id + '-value'} aria-haspopup="listbox" aria-expanded={open}
      aria-controls={open ? id + '-list' : undefined} aria-activedescendant={open ? id + '-option-' + active : undefined}
      onKeyDown={navigate} onClick={() => open ? setOpen(false) : show()}>
      <span id={id + '-value'}>{options[selected][1]}</span><Symbol name="chevron" size={15}/>
    </button>
    {open && <ul id={id + '-list'} className="journal-filter-popover journal-select-list" role="listbox" aria-labelledby={id + '-label'}>
      {options.map(([key, name], index) => <li key={key} role="presentation">
        <button type="button" id={id + '-option-' + index} role="option" tabIndex={-1}
          aria-selected={key === value} data-active={index === active} onClick={() => select(index)}>
          <span>{name}</span>{key === value && <Symbol name="diamond" size={12}/>}
        </button>
      </li>)}
    </ul>}
  </div>
}

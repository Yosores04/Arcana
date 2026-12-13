import { useRef, useState } from 'react'
import { ReadingDetails } from '../components/reading/ReadingDetails'
import { ReadingSummary } from '../components/reading/ReadingSummary'
import { Symbol } from '../components/ornaments/Symbols'
import { categories, findSpread } from '../data/spreads'
import { suggestFocus } from '../engine/focus'
import { interpret } from '../engine/interpretation'
import { reflectionLimit } from '../engine/reading'
import { useJournal } from '../lib/journal'
import type { Edition, JournalEntry } from '../types/tarot'
import '../styles/archive.css'
import '../styles/reading.css'

const formattedDate = (date: string) => new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(date))
const localDate = (date: string) => {
  const value = new Date(date)
  return [value.getFullYear(), String(value.getMonth() + 1).padStart(2, '0'), String(value.getDate()).padStart(2, '0')].join('-')
}

function exportJournal(entries: JournalEntry[]) {
  const blob = new Blob([JSON.stringify({ version: 1, readings: entries }, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'arcana-journal-' + localDate(new Date().toISOString()) + '.json'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Entry({ entry, edition, onSave, onDelete }: {
  entry: JournalEntry
  edition: Edition
  onSave: (entry: JournalEntry) => boolean
  onDelete: () => boolean
}) {
  const [active, setActive] = useState(0)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(entry.reflection)
  const [status, setStatus] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const spread = findSpread(entry.spreadId)
  if (!spread) return null
  const lens = { intention: entry.intention, category: entry.category, focus: entry.focus ?? suggestFocus(entry.intention) }
  const reading = interpret(entry.cards, spread, lens)
  return <section className="journal-entry">
    <div className="entry-heading">
      <div><p className="eyebrow">{formattedDate(entry.date)} · {categories[entry.category]}</p><h2>{spread.name}</h2></div>
      <button className="text-button" type="button" onClick={() => dialog.current?.showModal()}>Delete reading</button>
    </div>
    <ReadingSummary reading={reading} lens={lens}/>
    <ReadingDetails reading={reading} active={active} edition={edition} onNavigate={setActive}/>
    <div className="entry-reflection panel">
      <h3>Journal entry</h3>
      {editing ? <form onSubmit={(event) => {
        event.preventDefault()
        if (onSave({ ...entry, reflection: note.trim() })) { setEditing(false); setStatus('Journal entry saved.') }
        else setStatus('Browser storage is unavailable. Your draft is still here.')
      }}>
        <label className="field"><span className="sr-only">Edit journal entry</span><textarea value={note} onChange={(event) => setNote(event.currentTarget.value)} maxLength={reflectionLimit} autoFocus/></label>
        <div className="button-row"><button className="button primary" type="submit">Save Entry</button><button className="button secondary" type="button" onClick={() => setEditing(false)}>Cancel</button></div>
      </form> : <>
        <p className="entry-note">{entry.reflection || 'You haven’t added a reflection to this reading.'}</p>
        <button className="text-button" type="button" onClick={() => { setNote(entry.reflection); setEditing(true); setStatus('') }}>Edit journal entry</button>
      </>}
      <p role="status">{status}</p>
    </div>
    <dialog className="delete-dialog" ref={dialog} aria-labelledby="delete-heading">
      <h2 id="delete-heading">Delete this reading?</h2><p>The reading and its journal entry will be removed from this browser.</p>
      <form method="dialog" className="button-row"><button className="button secondary" autoFocus>Keep Reading</button>
        <button className="button primary" onClick={() => { if (!onDelete()) setStatus('The reading could not be deleted because browser storage is unavailable.') }}>Delete Reading</button></form>
    </dialog>
  </section>
}

export default function Journal({ edition }: { edition: Edition }) {
  const { entries, issue, change } = useJournal()
  const [category, setCategory] = useState('all')
  const [date, setDate] = useState('')
  const [sort, setSort] = useState('newest')
  const [chosen, setChosen] = useState('')
  const matching = entries.filter((entry) => (category === 'all' || entry.category === category) && (!date || localDate(entry.date) === date))
    .sort((a, b) => (Date.parse(b.date) - Date.parse(a.date)) * (sort === 'newest' ? 1 : -1))
  const current = matching.find(({ id }) => id === chosen) ?? matching[0]
  return <section className="journal">
    <div className="page-heading archive-heading"><p className="eyebrow">Saved readings</p><h1>The Journal</h1><p>Your readings and reflections are stored locally in this browser.</p>
      {entries.length > 0 && <button type="button" className="button secondary" onClick={() => exportJournal(entries)}>Export History <Symbol name="download" size={16}/></button>}
    </div>
    {issue && <p className="panel" role="status">{issue === 'unavailable' ? 'Browser storage is unavailable. Existing readings may be hidden, and changes cannot be saved.' : 'Some journal records could not be read. Your valid readings are shown below.'}</p>}
    {entries.length === 0 ? <div className="journal-empty folio-frame">
      <Symbol name="book" size={39}/><h2>No saved readings</h2><p>When you save a reading, its cards and your reflection will appear here.</p>
      <a href="#/reading" className="button primary">Begin Your Reading <Symbol name="arrow" size={17}/></a><span className="folio-corners" aria-hidden="true"/>
    </div> : <div className="journal-layout">
      <aside className="journal-index">
        <div className="field"><label htmlFor="journal-category">Category</label><select id="journal-category" value={category} onChange={(event) => setCategory(event.currentTarget.value)}><option value="all">All categories</option>{Object.entries(categories).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></div>
        <div className="field"><label htmlFor="journal-date">Reading date</label><input id="journal-date" type="date" value={date} onChange={(event) => setDate(event.currentTarget.value)}/></div>
        <div className="field"><label htmlFor="journal-order">Order</label><select id="journal-order" value={sort} onChange={(event) => setSort(event.currentTarget.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>
        <nav aria-label="Saved readings">{matching.map((entry) => <button key={entry.id} className="journal-link" type="button" aria-current={entry.id === current?.id ? 'true' : undefined} onClick={() => setChosen(entry.id)}>
          <span className="eyebrow">{formattedDate(entry.date)}</span>
          <strong>{findSpread(entry.spreadId)?.name}</strong>
          <small>{categories[entry.category]}</small>
        </button>)}</nav>
      </aside>
      {current ? <Entry key={current.id} entry={current} edition={edition} onDelete={() => change((items) => items.filter(({ id }) => id !== current.id))}
        onSave={(entry) => change((items) => items.map((item) => item.id === entry.id ? entry : item))}/> : <p className="panel" role="status">No readings match these filters.</p>}
    </div>}
  </section>
}

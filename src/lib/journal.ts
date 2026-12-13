import { useEffect, useState } from 'react'
import { findSpread } from '../data/spreads'
import { validDraw } from '../engine/deck'
import { validFocus } from '../engine/focus'
import { intentionLimit, reflectionLimit, validCategory } from '../engine/reading'
import type { JournalEntry } from '../types/tarot'

export const journalKey = 'arcana.journal.v1'
interface JournalSnapshot { entries: JournalEntry[]; issue: '' | 'damaged' | 'unavailable' }

export function validJournalEntry(value: unknown): value is JournalEntry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Partial<JournalEntry>
  const spread = typeof entry.spreadId === 'string' && findSpread(entry.spreadId)
  return Boolean(spread && Array.isArray(entry.cards) && entry.cards.length === spread.positions.length
    && entry.cards.every(validDraw) && new Set(entry.cards.map(({ cardId }) => cardId)).size === entry.cards.length
    && typeof entry.id === 'string' && entry.id.length > 0 && entry.id.length < 100
    && typeof entry.date === 'string' && !Number.isNaN(Date.parse(entry.date))
    && validCategory(entry.category)
    && (entry.focus === undefined || validFocus(entry.focus))
    && typeof entry.intention === 'string' && entry.intention.length <= intentionLimit
    && typeof entry.reflection === 'string' && entry.reflection.length <= reflectionLimit)
}

export function decodeJournal(raw: string | null): JournalSnapshot {
  if (raw === null) return { entries: [], issue: '' }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { entries: [], issue: 'damaged' }
    const ids = new Set<string>()
    const entries = parsed.filter((item) => {
      if (!validJournalEntry(item) || ids.has(item.id)) return false
      ids.add(item.id)
      return true
    }) as JournalEntry[]
    return { entries, issue: entries.length === parsed.length ? '' : 'damaged' }
  } catch { return { entries: [], issue: 'damaged' } }
}

function readJournal(): JournalSnapshot {
  try { return decodeJournal(localStorage.getItem(journalKey)) }
  catch { return { entries: [], issue: 'unavailable' } }
}

export function saveEntry(entry: JournalEntry) {
  const snapshot = readJournal()
  if (!validJournalEntry(entry) || snapshot.issue === 'unavailable') return false
  const previous = snapshot.entries.find(({ id }) => id === entry.id)
  const saved = previous ? { ...entry, date: previous.date } : entry
  return writeJournal([saved, ...snapshot.entries.filter(({ id }) => id !== entry.id)])
}

function writeJournal(entries: JournalEntry[]) {
  try {
    localStorage.setItem(journalKey, JSON.stringify(entries))
    return true
  } catch { return false }
}

export function useJournal() {
  const [snapshot, setSnapshot] = useState(readJournal)
  useEffect(() => {
    function refresh(event: StorageEvent) {
      if (event.key === journalKey || event.key === null) setSnapshot(readJournal())
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])
  function change(update: (entries: JournalEntry[]) => JournalEntry[]) {
    const current = readJournal()
    const saved = current.issue !== 'unavailable' && writeJournal(update(current.entries))
    setSnapshot(saved ? readJournal() : { ...current, issue: 'unavailable' })
    return saved
  }
  return { ...snapshot, change }
}

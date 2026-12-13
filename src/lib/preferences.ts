import { useEffect, useState } from 'react'
import type { Edition } from '../types/tarot'

const editionKey = 'arcana.edition.v1'
export const defaultEdition: Edition = 'classic'

export function useEdition() {
  const [edition, setEdition] = useState<Edition>(() => {
    try { return localStorage.getItem(editionKey) === 'noir' ? 'noir' : defaultEdition }
    catch { return defaultEdition }
  })
  function chooseEdition(next: Edition) {
    setEdition(next)
    try { localStorage.setItem(editionKey, next) }
    catch { /* The current appearance still works for this visit. */ }
  }
  return [edition, chooseEdition] as const
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    function update() { setReduced(query.matches) }
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

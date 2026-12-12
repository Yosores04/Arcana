import { useEffect, useState } from 'react'
import type { Edition } from '../types/tarot'

const editionKey = 'arcana.edition.v1'

export function useEdition() {
  const [edition, setEdition] = useState<Edition>(() => {
    try { return localStorage.getItem(editionKey) === 'classic' ? 'classic' : 'noir' }
    catch { return 'noir' }
  })
  useEffect(() => {
    try { localStorage.setItem(editionKey, edition) }
    catch { /* The current appearance still works for this visit. */ }
  }, [edition])
  return [edition, setEdition] as const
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

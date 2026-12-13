export type Route =
  | { page: 'home' | 'reading' | 'journal' | 'about' | 'not-found' }
  | { page: 'deck'; cardId?: string }

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '')
  if (!path) return { page: 'home' }
  if (path === 'reading' || path === 'journal' || path === 'about') return { page: path }
  if (path === 'deck') return { page: 'deck' }
  const card = /^deck\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path)
  if (card) return { page: 'deck', cardId: card[1] }
  return { page: 'not-found' }
}

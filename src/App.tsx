import { useEffect, useRef, useState } from 'react'
import { Header } from './components/layout/Header'
import { Symbol } from './components/ornaments/Symbols'
import { changeScene } from './lib/motion'
import { useEdition } from './lib/preferences'
import Home from './pages/Home'
import type { InstallPrompt } from './pages/About'

const titles = {
  home: 'The art of looking within',
  reading: 'The Reading',
  deck: 'The Deck',
  journal: 'The Journal',
  about: 'About',
}

type Page = keyof typeof titles
type ReadingPage = typeof import('./pages/Reading').default
type Screen =
  | { page: 'home' }
  | { page: 'reading'; Component: ReadingPage }
  | { page: 'deck'; Component: typeof import('./pages/Deck').default; cardId?: string }
  | { page: 'journal'; Component: typeof import('./pages/Journal').default }
  | { page: 'about'; Component: typeof import('./pages/About').default }

function getRoute() {
  const [page, detail] = location.hash.replace(/^#\/?/, '').split('/')
  return { page: (Object.hasOwn(titles, page) ? page : 'home') as Page, detail }
}

async function loadScreen({ page, detail }: ReturnType<typeof getRoute>): Promise<Screen> {
  switch (page) {
    case 'reading': return { page, Component: (await import('./pages/Reading')).default }
    case 'deck': return { page, Component: (await import('./pages/Deck')).default, cardId: detail }
    case 'journal': return { page, Component: (await import('./pages/Journal')).default }
    case 'about': return { page, Component: (await import('./pages/About')).default }
    default: return { page: 'home' }
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen | null>(() => getRoute().page === 'home' ? { page: 'home' } : null)
  const [Reading, setReading] = useState<ReadingPage | null>(null)
  const [routeError, setRouteError] = useState(false)
  const [edition, setEdition] = useEdition()
  const [install, setInstall] = useState<InstallPrompt | null>(null)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    let request = 0
    async function openRoute(animate: boolean) {
      const requested = ++request
      const route = getRoute()
      try {
        const next = await loadScreen(route)
        if (request !== requested) return
        const update = () => {
          if (request !== requested) return
          setScreen(next)
          setRouteError(false)
          if (next.page === 'reading') setReading(() => next.Component)
          document.title = 'ARCANA — ' + titles[next.page]
          if (animate) {
            window.scrollTo(0, 0)
            main.current?.focus({ preventScroll: true })
          }
        }
        if (animate) changeScene('route', update)
        else update()
      } catch {
        if (request === requested) setRouteError(true)
      }
    }
    function onRoute() { void openRoute(true) }
    function onVisibility() {
      document.documentElement.classList.toggle('page-paused', document.hidden)
    }
    function onInstallPrompt(event: Event) {
      event.preventDefault()
      setInstall(event as InstallPrompt)
    }
    function onInstalled() { setInstall(null) }
    if (getRoute().page !== 'home') void openRoute(false)
    window.addEventListener('hashchange', onRoute)
    window.addEventListener('beforeinstallprompt', onInstallPrompt)
    window.addEventListener('appinstalled', onInstalled)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      request++
      window.removeEventListener('hashchange', onRoute)
      window.removeEventListener('beforeinstallprompt', onInstallPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <div className="site-shell">
    <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <Header route={screen?.page ?? getRoute().page} edition={edition} onEdition={setEdition}/>
    <main id="main" ref={main} tabIndex={-1}>
      {routeError && <div className="panel" role="alert"><p>This page could not open.</p><button className="text-button" type="button" onClick={() => location.reload()}>Try again</button></div>}
      {!screen && !routeError && <p className="route-loading" role="status">Opening the folio…</p>}
      {screen?.page === 'home' && <Home edition={edition}/>}
      {Reading && <div hidden={screen?.page !== 'reading'}><Reading edition={edition}/></div>}
      {screen?.page === 'deck' && <screen.Component edition={edition} cardId={screen.cardId}/>}
      {screen?.page === 'journal' && <screen.Component edition={edition}/>}
      {screen?.page === 'about' && <screen.Component install={install} onInstall={() => {
        if (install) void install.prompt().catch(() => undefined).finally(() => setInstall(null))
      }}/>}
    </main>
    <footer className="site-footer"><span><Symbol name="diamond" size={14}/> ARCANA</span><span>A practice in symbolic reflection</span><a href="#/about">About &amp; Artwork Credits</a></footer>
  </div>
}

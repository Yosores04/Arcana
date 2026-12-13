import { useEffect, useRef, useState } from 'react'
import { Header } from './components/layout/Header'
import { Recovery } from './components/layout/Recovery'
import { Symbol } from './components/ornaments/Symbols'
import { changeScene } from './lib/motion'
import { useEdition } from './lib/preferences'
import { parseRoute } from './lib/routes'
import type { Route } from './lib/routes'
import Home from './pages/Home'
import type { InstallPrompt } from './pages/About'

const titles = {
  home: 'The art of looking within',
  reading: 'The Reading',
  deck: 'The Deck',
  journal: 'The Journal',
  about: 'About',
  'not-found': 'Page not found',
}

type ReadingPage = typeof import('./pages/Reading').default
type Screen =
  | { page: 'home' | 'not-found' }
  | { page: 'reading'; Component: ReadingPage }
  | { page: 'deck'; Component: typeof import('./pages/Deck').default; cardId?: string }
  | { page: 'journal'; Component: typeof import('./pages/Journal').default }
  | { page: 'about'; Component: typeof import('./pages/About').default }

async function loadScreen(route: Route): Promise<Screen> {
  switch (route.page) {
    case 'reading': return { page: route.page, Component: (await import('./pages/Reading')).default }
    case 'deck': return { ...route, Component: (await import('./pages/Deck')).default }
    case 'journal': return { page: route.page, Component: (await import('./pages/Journal')).default }
    case 'about': return { page: route.page, Component: (await import('./pages/About')).default }
    default: return { page: route.page }
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen | null>(() => parseRoute(location.hash).page === 'home' ? { page: 'home' } : null)
  const [Reading, setReading] = useState<ReadingPage | null>(null)
  const [routeError, setRouteError] = useState(false)
  const [edition, setEdition] = useEdition()
  const [install, setInstall] = useState<InstallPrompt | null>(null)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    let request = 0
    async function openRoute(animate: boolean) {
      const requested = ++request
      const route = parseRoute(location.hash)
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
        if (request === requested) {
          setRouteError(true)
          document.title = 'ARCANA — Page unavailable'
          window.scrollTo(0, 0)
          main.current?.focus({ preventScroll: true })
        }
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
    if (parseRoute(location.hash).page !== 'home') void openRoute(false)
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
    <Header route={screen?.page ?? parseRoute(location.hash).page} edition={edition} onEdition={setEdition}/>
    <main id="main" ref={main} tabIndex={-1}>
      {routeError ? <Recovery kind="load-failed" reload/> : <>
        {!screen && <p className="route-loading" role="status">Opening the folio…</p>}
        {screen?.page === 'home' && <Home edition={edition}/>}
        {screen?.page === 'not-found' && <Recovery kind="not-found"/>}
        {screen?.page === 'deck' && <screen.Component edition={edition} cardId={screen.cardId}/>}
        {screen?.page === 'journal' && <screen.Component edition={edition}/>}
        {screen?.page === 'about' && <screen.Component install={install} onInstall={() => {
          if (install) void install.prompt().catch(() => undefined).finally(() => setInstall(null))
        }}/>}
      </>}
      {Reading && <div hidden={routeError || screen?.page !== 'reading'}><Reading edition={edition}/></div>}
    </main>
    <footer className="site-footer"><span><Symbol name="diamond" size={14}/> ARCANA</span><span>A practice in symbolic reflection</span><a href="#/about">About &amp; Artwork Credits</a></footer>
  </div>
}

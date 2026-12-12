import { useRef } from 'react'
import { Header } from './components/layout/Header'
import { Symbol } from './components/ornaments/Symbols'
import { useEdition } from './lib/preferences'
import Home from './pages/Home'

export default function App() {
  const [edition, setEdition] = useEdition()
  const main = useRef<HTMLElement>(null)

  return <div className="site-shell">
    <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <Header route="home" edition={edition} onEdition={setEdition}/>
    <main id="main" ref={main} tabIndex={-1}><Home edition={edition}/></main>
    <footer className="site-footer"><span><Symbol name="diamond" size={14}/> ARCANA</span><span>A practice in symbolic reflection</span><a href="#/about">About &amp; Artwork Credits</a></footer>
  </div>
}

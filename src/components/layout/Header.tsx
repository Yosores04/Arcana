import { useState } from 'react'
import type { Edition } from '../../types/tarot'
import { Symbol } from '../ornaments/Symbols'

const links = [['home', 'Home'], ['reading', 'The Reading'], ['deck', 'The Deck'], ['journal', 'The Journal'], ['about', 'About']]

export function Header({ route, edition, onEdition }: { route: string; edition: Edition; onEdition: (edition: Edition) => void }) {
  const [open, setOpen] = useState(false)
  return <header className="site-header">
    <a href="#/" className="wordmark" aria-label="ARCANA home" onClick={() => setOpen(false)}>
      <span className="brand-seal"><Symbol name="eye" size={19}/></span><span>ARCANA</span>
    </a>
    <button type="button" className="mobile-menu icon-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-navigation" aria-label={open ? 'Close navigation' : 'Open navigation'}>
      <Symbol name={open ? 'close' : 'menu'}/>
    </button>
    <nav id="site-navigation" className={open ? 'is-open' : ''} aria-label="Main navigation">
      {links.map(([id, label]) => <a key={id} href={id === 'home' ? '#/' : '#/' + id} onClick={() => setOpen(false)} aria-current={route === id ? 'page' : undefined}>{label}</a>)}
    </nav>
    <details className="edition-menu">
      <summary aria-label={'Deck edition, ' + edition}><Symbol name={edition === 'classic' ? 'sun' : 'moon'} size={15}/><span>{edition}</span><Symbol name="chevron" size={12}/></summary>
      <fieldset>
        <legend>Deck edition</legend>
        {(['classic', 'noir'] as const).map((option) => <label key={option}><input type="radio" name="edition" checked={edition === option} onChange={(event) => {
          onEdition(option)
          const menu = event.currentTarget.closest('details')
          if (menu) {
            menu.open = false
            menu.querySelector('summary')?.focus()
          }
        }}/>{option === 'noir' ? 'Noir · Monochrome' : 'Classic · Original color'}</label>)}
      </fieldset>
    </details>
  </header>
}

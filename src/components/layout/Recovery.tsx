import { Component } from 'react'
import type { ReactNode } from 'react'
import { localAsset } from '../../lib/assets'

const messages = {
  'not-found': { code: 'ARCANA · 404', title: 'Page not found', detail: 'This link doesn’t lead to a page in ARCANA.' },
  'card-not-found': { code: 'ARCANA · 404', title: 'Card not found', detail: 'This link doesn’t match a card in the deck.' },
  'load-failed': { code: 'ARCANA · Page unavailable', title: 'This page couldn’t open', detail: 'Reload the page to try again.' },
}

export function Recovery({ kind, reload = false }: { kind: keyof typeof messages; reload?: boolean }) {
  const { code, title, detail } = messages[kind]
  return <section className="fallback-scene" aria-labelledby="recovery-heading">
    <img src={localAsset('seal.svg')} width="48" height="48" alt=""/>
    <p className="fallback-code">{code}</p>
    <h1 id="recovery-heading">{title}</h1>
    <p>{detail}</p>
    <div className="fallback-actions">
      {reload && <button type="button" onClick={() => location.reload()}>Reload page</button>}
      <a href={reload ? './' : '#/'}>Return home</a>
      {!reload && <a href="#/deck">Explore the deck</a>}
    </div>
  </section>
}

export class RecoveryBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed
      ? <main className="fallback-document"><Recovery kind="load-failed" reload/></main>
      : this.props.children
  }
}

import { flushSync } from 'react-dom'

export const motion = {
  reveal: 620,
  placeCard: 0.48,
  shuffle: { out: 0.44, settle: 0.47, interval: 0.023 },
}

type Scene = 'route' | 'ceremony' | 'reveal' | 'card'

let active: { animation: ViewTransition; commit: () => void } | undefined

export function changeScene(scene: Scene, update: () => void) {
  if (active) {
    const previous = active
    active = undefined
    previous.animation.skipTransition()
    previous.commit()
    delete document.documentElement.dataset.sceneTransition
  }

  if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }

  let committed = false
  const commit = () => {
    if (committed) return
    committed = true
    flushSync(update)
  }

  const root = document.documentElement
  root.dataset.sceneTransition = scene
  const animation = document.startViewTransition(commit)
  active = { animation, commit }
  // A skipped snapshot can reject ready even though its DOM update succeeded.
  void animation.ready.catch(() => undefined)
  const cleanup = () => {
    if (active?.animation !== animation) return
    active = undefined
    delete root.dataset.sceneTransition
  }
  void animation.finished.then(cleanup, cleanup)
}

import { useId } from 'react'
import { focusLabels } from '../../engine/focus'
import { synthesize } from '../../engine/interpretation'
import type { Interpretation, ReadingLens } from '../../types/tarot'
import { Symbol } from '../ornaments/Symbols'

export function ReadingSummary({ reading, lens }: { reading: Interpretation[]; lens: ReadingLens }) {
  const title = useId()
  const summary = synthesize(reading, lens)
  if (!summary) return null
  return <section className="reading-summary" aria-labelledby={title}>
    <div className="summary-question">
      <p className="eyebrow">{focusLabels[lens.focus]}</p>
      <h2 id={title}>{lens.intention ? '“' + lens.intention + '”' : 'What the cards suggest'}</h2>
    </div>
    <div className="summary-response">
      <div className="summary-step"><Symbol name="diamond" size={15}/><h3>One thing to try</h3></div>
      <p>{summary.nextStep}</p>
      <details className="summary-reasoning">
        <summary>{reading.length === 1 ? 'How the card points here' : 'How the cards connect'}</summary>
        <p>{summary.insight}</p>
      </details>
    </div>
  </section>
}

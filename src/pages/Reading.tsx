import { useEffect, useReducer, useRef, useState } from 'react'
import { TarotCard } from '../components/cards/TarotCard'
import { Astrolabe, Symbol } from '../components/ornaments/Symbols'
import { ReadingDetails } from '../components/reading/ReadingDetails'
import { ReadingSummary } from '../components/reading/ReadingSummary'
import { Reveal } from '../components/reading/Reveal'
import { Selection } from '../components/reading/Selection'
import { Shuffle } from '../components/reading/Shuffle'
import { categories, findSpread, spreads } from '../data/spreads'
import { cardIndex } from '../engine/deck'
import { focusLabels, suggestFocus, validFocus } from '../engine/focus'
import { interpret } from '../engine/interpretation'
import { createEntry, drawnCards, intentionLimit, readingReducer, reflectionLimit, validCategory } from '../engine/reading'
import { saveEntry } from '../lib/journal'
import { changeScene } from '../lib/motion'
import type { Category, Edition, ReadingFocus, ReadingSession, Spread } from '../types/tarot'
import '../styles/reading.css'

const stages: Record<ReadingSession['stage'], { title: string; step: string; guidance: string }> = {
  intention: { title: 'Set your intention', step: 'Intention', guidance: 'What would you like to reflect upon?' },
  shuffle: { title: 'Shuffle the deck', step: 'Shuffle', guidance: 'Keep your intention in mind as the cards change places.' },
  select: { title: 'Draw your cards', step: 'Select', guidance: 'Choose any cards from the deck. Your choices fill the spread in order.' },
  reveal: { title: 'Reveal the spread', step: 'Reveal', guidance: 'Turn each card in the order you drew it.' },
  interpret: { title: 'Read the spread', step: 'Interpret', guidance: '' },
  reflection: { title: 'Reflect on the reading', step: 'Reflect', guidance: '' },
}

function ChooseSpread({ edition, onBegin }: { edition: Edition; onBegin: (spread: Spread) => void }) {
  const [selected, setSelected] = useState(spreads[0].id)
  const spread = findSpread(selected) ?? spreads[0]
  return <section className="parchment reading-overview folio-frame">
    <div className="page-heading"><p className="eyebrow">The Reading</p><h1>Choose a spread</h1><p>Choose the arrangement that fits what you want to explore.</p></div>
    <fieldset className="spread-options">
      <legend className="sr-only">Reading spread</legend>
      {spreads.map((option) => <label className={'spread-option' + (option.id === selected ? ' option-chosen' : '')} key={option.id}>
        <input className="sr-only" type="radio" name="spread" value={option.id} checked={option.id === selected} onChange={() => setSelected(option.id)}/>
        <span className="spread-option-art"><TarotCard card={cardIndex.get(option.emblem)} edition={edition} size="thumbnail"/></span>
        <span className="spread-option-caption"><strong>{option.name}</strong><small>{option.positions.length} {option.positions.length === 1 ? 'card' : 'cards'}</small></span>
        {option.id === selected && <span className="option-marker" title="Selected"><Symbol name="diamond" size={16}/></span>}
      </label>)}
    </fieldset>
    <div className="spread-note" aria-live="polite"><div><h2>{spread.name}</h2><p>{spread.description}</p><p className="spread-order">{spread.positions.map(({ name }) => name).join(' · ')}</p></div>
      <button type="button" className="button primary" onClick={() => onBegin(spread)}>Begin This Spread <Symbol name="arrow" size={17}/></button>
    </div>
    <span className="folio-corners" aria-hidden="true"/>
  </section>
}

export default function Reading({ edition }: { edition: Edition }) {
  const [session, dispatch] = useReducer(readingReducer, null)
  const [intention, setIntention] = useState('')
  const [category, setCategory] = useState<Category>('general')
  const [chosenFocus, setChosenFocus] = useState<ReadingFocus | null>(null)
  const [reflection, setReflection] = useState('')
  const [saveStatus, setSaveStatus] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const stage = session?.stage ?? 'spread'
  useEffect(() => {
    if (stage !== 'spread') heading.current?.focus({ preventScroll: true })
  }, [stage])

  function advance(action: Parameters<typeof readingReducer>[1]) {
    if (heading.current?.closest('[hidden]')) {
      dispatch(action)
      return
    }
    changeScene('ceremony', () => {
      dispatch(action)
      window.scrollTo(0, 0)
    })
  }

  const spread = session && findSpread(session.spreadId)
  if (!session || !spread) return <ChooseSpread edition={edition} onBegin={(selection) => {
    setIntention('')
    setCategory(selection.category)
    setChosenFocus(null)
    setReflection('')
    setSaveStatus('')
    advance({ type: 'begin', spread: selection, id: crypto.randomUUID(), date: new Date().toISOString() })
  }}/>

  const current = stages[session.stage]
  const result = interpret(drawnCards(session), spread, session)
  const suggested = session.stage === 'intention' ? suggestFocus(intention) : 'open'
  const light = session.stage === 'select' || session.stage === 'intention'
  const stageNames = Object.keys(stages)
  return <section className={'ceremony ' + (light ? 'parchment ' : '') + 'stage-' + session.stage}>
    <div className="ceremony-progress" aria-label="Reading progress">
      <ol>{Object.entries(stages).map(([key, part], index) => <li key={key} aria-current={key === session.stage ? 'step' : undefined} className={index < stageNames.indexOf(session.stage) ? 'complete' : undefined}><span>{String(index + 1).padStart(2, '0')}</span> {part.step}</li>)}</ol>
      <button className="text-button" type="button" onClick={() => advance({ type: 'reset' })}>Change spread</button>
    </div>
    <div className="page-heading ceremony-heading" key={'heading-' + stage}>
      <p className="eyebrow">{spread.name}</p><h1 ref={heading} tabIndex={-1}>{current.title}</h1>
      {current.guidance && <p>{current.guidance}</p>}
      {session.stage === 'reflection' && session.intention && <p className="reading-intention">“{session.intention}”</p>}
    </div>
    <div className="ceremony-content" key={'content-' + stage}>
    {session.stage === 'intention' && <div className="intention-layout">
      <form className="intention-form" onSubmit={(event) => {
        event.preventDefault()
        advance({ type: 'intention', intention, category, focus: chosenFocus ?? suggested })
      }}>
        <label className="field"><span>Your intention (optional)</span><textarea placeholder="A question, a concern, or something on your mind…" value={intention} maxLength={intentionLimit} onChange={(event) => setIntention(event.currentTarget.value)}/></label>
        <div className="intention-fields">
          <div className="field"><label htmlFor="reading-category">Topic</label><select id="reading-category" value={category} onChange={(event) => {
            if (validCategory(event.currentTarget.value)) setCategory(event.currentTarget.value)
          }}>{Object.entries(categories).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></div>
          <div className="field"><label htmlFor="reading-focus">How to approach it</label>
            <select id="reading-focus" value={chosenFocus ?? 'auto'} onChange={(event) => {
              const value = event.currentTarget.value
              setChosenFocus(validFocus(value) ? value : null)
            }}>
              <option value="auto">{intention.trim() ? 'Suggested · ' : 'Default · '}{focusLabels[suggested]}</option>
              {Object.entries(focusLabels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
        </div>
        <button className="button primary" type="submit">Continue to Shuffle <Symbol name="arrow" size={17}/></button>
      </form>
      <div className="intention-art"><Astrolabe/><TarotCard faceDown/></div>
    </div>}
    {session.stage === 'shuffle' && <Shuffle onShuffled={(deck) => advance({ type: 'shuffled', deck })}/>}
    {session.stage === 'select' && <Selection session={session} spread={spread} onToggle={(index) => dispatch({ type: 'toggle', index })} onConfirm={() => advance({ type: 'confirm' })}/>}
    {session.stage === 'reveal' && <Reveal reading={result} revealed={session.revealed} edition={edition} onReveal={() => dispatch({ type: 'reveal' })} onInspect={() => advance({ type: 'inspect' })}/>}
    {session.stage === 'interpret' && <>
      <ReadingSummary reading={result} lens={session}/>
      <ReadingDetails reading={result} active={session.active} edition={edition} onNavigate={(index) => dispatch({ type: 'navigate', index })}/>
      <div className="reading-actions"><button type="button" className="button primary" onClick={() => advance({ type: 'reflect' })}>Continue to Reflection <Symbol name="arrow" size={17}/></button></div>
    </>}
    {session.stage === 'reflection' && <div className="reflection-layout">
      <div className="panel reflection-copy"><h2>Revisit the cards</h2>
        <div className="reflection-cards">{result.map(({ card, draw, position, takeaway, question }) => <details key={card.id}>
          <summary>{position.name} · {card.name} <small>{draw.orientation}</small></summary>
          <p>{takeaway}</p><blockquote>{question}</blockquote>
        </details>)}</div>
        <button className="text-button" type="button" onClick={() => advance({ type: 'inspect' })}>Return to card interpretations</button>
      </div>
      <div className="panel reflection-note"><h2>Write a reflection</h2><p>Saved readings and notes stay in this browser.</p>
        <label className="field"><span>Journal entry (optional)</span><textarea value={reflection} maxLength={reflectionLimit} onChange={(event) => { setReflection(event.currentTarget.value); setSaveStatus('') }}/></label>
        <div className="button-row">
          <button type="button" className="button primary" onClick={() => {
            const entry = createEntry(session, reflection)
            if (entry) setSaveStatus(saveEntry(entry) ? 'Reading saved to your journal.' : 'Browser storage is unavailable. Your reflection is still in the field above.')
          }}>Save Reading <Symbol name="book" size={17}/></button>
          <button type="button" className="button secondary" onClick={() => advance({ type: 'reset' })}>Start Another Reading</button>
        </div>
        <p role="status">{saveStatus}</p>
        {saveStatus.startsWith('Reading saved') && <a href="#/journal">Open The Journal <span aria-hidden="true">→</span></a>}
      </div>
    </div>}
    </div>
    <p className="reading-disclaimer">Tarot offers a symbolic prompt for reflection and entertainment.</p>
  </section>
}

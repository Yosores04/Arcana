import { cardDetails } from '../data/card-details'
import { cardIndex } from './deck'
import { specificNextStep } from './focus'
import type { DrawnCard, Interpretation, ReadingFocus, ReadingLens, Spread } from '../types/tarot'

export function interpret(draws: DrawnCard[], spread: Spread, lens: ReadingLens): Interpretation[] {
  return draws.map((draw, index) => {
    const card = cardIndex.get(draw.cardId)
    const position = spread.positions[index]
    if (!card || !position) throw new RangeError('Card and spread positions must match')
    const reversed = draw.orientation === 'reversed'
    const meaning = card[draw.orientation]
    const keywords = reversed ? card.reversedKeywords : card.uprightKeywords
    return {
      card, draw, position, meaning, keywords,
      takeaway: cardDetails[card.id]?.[draw.orientation] ?? meaning,
      context: lens.category === 'general' ? '' : card[lens.category],
      positionNote: position.prompt.replace(/this (?:theme|pattern)/, keywords[0]),
      question: card.reflection[reversed ? 1 : 0] ?? card.reflection[0],
    }
  })
}

interface FocusGuide {
  one: (theme: string) => string
  spread: (opening: string, middle: string, closing: string) => string
  step: (theme: string) => string
}

const guides: Record<ReadingFocus, FocusGuide> = {
  open: {
    one: (theme) => 'Give some attention to where ' + theme + ' shows up in your situation.',
    spread: (opening, middle, closing) => 'The spread moves from ' + opening + ' toward ' + closing + '. Consider what changes when you account for ' + middle + ' between them.',
    step: (theme) => 'Recall one recent moment when ' + theme + ' showed up. What did you notice about how you responded?',
  },
  decision: {
    one: (theme) => 'To get clearer about the choice, examine where ' + theme + ' is influencing the options you see.',
    spread: (opening, middle, closing) => 'Look back at your experience with ' + opening + '. If the middle card’s theme of ' + middle + ' narrows the options you can see, ask what changes when you give some weight to ' + closing + '.',
    step: (theme) => 'Pick two options you could realistically take. What fact about ' + theme + ' would change how you compare them?',
  },
  feeling: {
    one: (theme) => 'Look at how ' + theme + ' relates to the feeling you’re trying to understand.',
    spread: (opening, middle, closing) => 'Start by asking how ' + opening + ' and ' + middle + ' might each shape what you’re feeling. The closing theme of ' + closing + ' offers another angle on what you might need now.',
    step: (theme) => 'Think of a moment when ' + theme + ' felt especially present. What happened just before it, and what did you need then?',
  },
  pattern: {
    one: (theme) => 'Look for a moment when ' + theme + ' became part of a familiar sequence.',
    spread: (opening, middle, closing) => 'Look for a familiar sequence that starts around ' + opening + ' and gathers force around ' + middle + '. The theme of ' + closing + ' can help you spot a point where you could respond differently.',
    step: (theme) => 'Recall two times ' + theme + ' showed up. Write down one early signal you could notice sooner next time.',
  },
  readiness: {
    one: (theme) => 'To think about readiness, look at the part of the situation where ' + theme + ' matters most.',
    spread: (opening, middle, closing) => 'Think back to what you’ve learned about ' + opening + '. What can you tell about ' + middle + ' right now, and what could you find out about ' + closing + ' before deciding?',
    step: (theme) => 'Name one condition involving ' + theme + ' that would make you feel more prepared. How could you check it on a small scale?',
  },
  action: {
    one: (theme) => 'Use ' + theme + ' to locate one part of the situation where you can try something small.',
    spread: (opening, middle, closing) => 'Start with what you’ve learned about ' + opening + '. Pick a step that accounts for ' + middle + ' and could teach you something about ' + closing + '.',
    step: (theme) => 'Pick one small action involving ' + theme + ' you can finish this week. Decide in advance what it could teach you.',
  },
  uncertainty: {
    one: (theme) => 'While the outcome is uncertain, consider what ' + theme + ' brings into view about the choices available to you.',
    spread: (opening, middle, closing) => 'As you wait for more clarity, consider how ' + opening + ' and ' + middle + ' influence what you’re hoping for. Use the theme of ' + closing + ' to consider how you could respond if circumstances shift.',
    step: (theme) => 'Name what you can influence about ' + theme + ' and choose one step that would help across more than one possible outcome.',
  },
}

export function synthesize(reading: Interpretation[], lens: ReadingLens) {
  const first = reading[0]
  if (!first) return null
  const last = reading[reading.length - 1]
  const hinge = reading.find(({ position }) => /obstacle|crossing|overlooked|dynamic|present/i.test(position.name)) ?? reading[1]
  const guide = guides[lens.focus]
  const theme = (item: Interpretation) => item.keywords[0]
  const insight = reading.length === 1
    ? lens.focus === 'open' ? first.takeaway : guide.one(theme(first)) + ' ' + first.meaning
    : reading.length === 2 ? guide.one(theme(first)) + ' ' + last.meaning : guide.spread(theme(first), theme(hinge), theme(last))

  return {
    insight,
    nextStep: specificNextStep(lens.intention, lens.focus) ?? (lens.focus === 'open' ? last.question : guide.step(theme(last))),
  }
}

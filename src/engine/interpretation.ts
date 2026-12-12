import { cardIndex } from './deck'
import type { Category, DrawnCard, Interpretation, Spread } from '../types/tarot'

export function interpret(draws: DrawnCard[], spread: Spread, category: Category): Interpretation[] {
  return draws.map((draw, index) => {
    const card = cardIndex.get(draw.cardId)
    const position = spread.positions[index]
    if (!card || !position) throw new RangeError('Card and spread positions must match')
    const reversed = draw.orientation === 'reversed'
    const meaning = reversed ? card.reversed : card.upright
    const keywords = reversed ? card.reversedKeywords : card.uprightKeywords
    const lens = category === 'general' ? '' : card[category]
    const orientationLens = reversed && lens ? 'Read this alongside the reversed themes of ' + keywords.join(' and ') + '. ' : ''
    return {
      card, draw, position, meaning, keywords,
      context: [position.prompt, orientationLens + lens].filter(Boolean).join(' '),
      question: card.reflection[reversed ? 1 : 0] ?? card.reflection[0],
    }
  })
}

export function combine(reading: Interpretation[], category: Category) {
  if (reading.length === 0) return []
  const first = reading[0]
  if (reading.length === 1) return [first.meaning + ' ' + first.context]
  const last = reading[reading.length - 1]
  const theme = (item: Interpretation) => item.keywords[0] + ' in ' + item.position.name.toLowerCase()
  const close: Record<Category, string> = {
    general: 'Which of these positions feels most immediate, and what small choice could you make in response?',
    relationships: 'Where could a conversation clarify the tension between these parts of the connection?',
    career: 'Which of these themes can you test with a concrete step in your work this week?',
    growth: 'Which theme feels familiar, and which would change how you understand yourself?',
  }
  const bridge = reading.slice(1, -1)
  let middle = ''
  if (bridge.length === 1) middle = ' The middle card, ' + bridge[0].card.name + ', asks you to consider ' + theme(bridge[0]) + ' as you move between them.'
  if (bridge.length > 1) middle = ' Within that movement, consider how ' + theme(bridge[0]) + ' relates to ' + theme(bridge[bridge.length - 1]) + '.'
  return [
    first.card.name + ' opens the spread with ' + theme(first) + '. It closes with ' + theme(last) + ' through ' + last.card.name + '.' + middle,
    close[category],
  ]
}

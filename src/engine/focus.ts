import type { ReadingFocus } from '../types/tarot'

export const focusLabels: Record<ReadingFocus, string> = {
  open: 'Reflect openly',
  decision: 'Explore a decision',
  feeling: 'Understand a feeling',
  pattern: 'Notice a recurring pattern',
  readiness: 'Check what would help me feel ready',
  action: 'Find a next step',
  uncertainty: 'Reflect on an uncertain outcome',
}

export const validFocus = (value: unknown): value is ReadingFocus =>
  typeof value === 'string' && Object.hasOwn(focusLabels, value)

const focusRules: [ReadingFocus, RegExp][] = [
  ['uncertainty', /^(?:(?:when|what|where|how long)\s+)?will\b|^(?:is|are|am)\b.{0,85}\bgoing to\b|^(?:does|do)\b.{0,65}\b(?:love me|miss me|want me|come back)\b/],
  ['readiness', /\b(?:ready|readiness|prepared)\b|\bhow (?:can|do) i know if\b/],
  ['feeling', /\b(?:afraid|anxious|scared|worried|sad|lonely|overwhelmed|grieving)\b|^why (?:do|did) i feel\b/],
  ['pattern', /\b(?:pattern|keep (?:doing|choosing|feeling|making|falling|ending|attracting)|same .{0,45} again)\b/],
  ['decision', /\b(?:should i|should we|whether|hesitat\w*|choos\w*|decid\w*|decision|trade-?offs?)\b|^which\b/],
  ['action', /^(?:how|what|where) (?:can|could|do) (?:i|we)\b|^what (?:should|can) (?:i|we) do\b|\bnext step\b/],
]

export function suggestFocus(question: string): ReadingFocus {
  const clauses = question.toLowerCase().replace(/[’‘]/g, "'").split(/[?!.;\n]+/)
  const matches = new Set(clauses.map((clause) => focusRules.find(([, rule]) => rule.test(clause.trim()))?.[0]).filter(validFocus))
  return matches.size === 1 ? [...matches][0] : 'open'
}

const questionTopics: { words: RegExp; prompts: Partial<Record<ReadingFocus, string>> }[] = [
  {
    words: /\b(?:chang(?:e|ing) (?:my |our )?jobs?|quit(?:ting)? (?:my )?job|new (?:job|role)|leave (?:my )?(?:job|role))\b/i,
    prompts: {
      decision: 'Write down what you need from the next role, then find one fact about your options that could change your mind.',
      readiness: 'Name one condition that would help you feel ready to change jobs, then check where you stand on it.',
      feeling: 'Name what feels hardest to leave behind at work and what you would want to preserve in another role.',
      action: 'Pick one thing you want to learn about the next role and find a way to check it this week.',
    },
  },
  {
    words: /\b(?:improv\w*|get(?:ting)? better|learn\w*)\b[^?.;]{0,45}\b(?:job|work|skill|role)\b/i,
    prompts: {
      action: 'Pick one recurring task at work, try a different approach once, and ask for feedback on what changed.',
      readiness: 'Try the skill on a small task and note where you still need practice or support.',
    },
  },
  {
    words: /\b(?:relocat\w*|(?:move|moving)(?!\s+(?:on|forward|past|through)\b))\b/i,
    prompts: {
      decision: 'Compare what staying and moving would each protect, then identify one fact about the new place you can check.',
      feeling: 'Name one thing you fear losing in the move and one way you could stay connected to it.',
      readiness: 'Pick one unknown about the move you can investigate this week, such as the commute or the support available to you.',
      action: 'Choose one small preparation for the move that would give you useful information even if your plans change.',
    },
  },
  {
    words: /\b(?:my ex|breakup|reconcil\w*|reconnect\w*)\b/i,
    prompts: {
      uncertainty: 'Consider what you need while the other person’s choice is uncertain, and name what would have to change for reconnection to feel healthy.',
      decision: 'Think through what you would need to hear or see before you would feel comfortable reconnecting.',
      pattern: 'Recall one repeated experience in the connection and identify when you first noticed it.',
      feeling: 'Name one part of the connection you miss and one need you could care for today.',
    },
  },
]

// Specific suggestions are limited to topics named in the question.
// Mixed topics fall back to the reader's selected focus.
export function specificNextStep(question: string, focus: ReadingFocus) {
  const matching = questionTopics.filter(({ words }) => words.test(question))
  return matching.length === 1 ? matching[0].prompts[focus] : undefined
}

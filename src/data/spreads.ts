import type { Category, Spread, SpreadPosition } from '../types/tarot'

export const categories: Record<Category, string> = {
  general: 'General reflection', relationships: 'Relationships', career: 'Career', growth: 'Personal growth',
}

const position = (name: string, prompt: string): SpreadPosition => ({ name, prompt })

export const spreads: Spread[] = [
  {
    id: 'daily', name: 'Daily Reflection', category: 'general', emblem: '19-the-sun',
    description: 'A single image to carry into the day. Draw a card to see what might deserve a little more attention.',
    positions: [position('Today’s focus', 'Consider how this theme appears in the ordinary choices of your day.')],
  },
  {
    id: 'timeline', name: 'Past, Present, Future', category: 'general', emblem: '10-wheel-of-fortune',
    description: 'Follow a thread from what has shaped you, through where you stand, toward a direction you might take.',
    positions: [
      position('Past', 'Trace this theme to an earlier influence or choice that still shapes the situation.'),
      position('Present', 'Notice where this theme is most visible in your circumstances now.'),
      position('Future', 'Imagine one direction this theme could take if your current choices continue.'),
    ],
  },
  {
    id: 'love', name: 'Love and Relationships', category: 'relationships', emblem: '06-the-lovers',
    description: 'Reflect on what you bring to a connection, what moves between you, and what the relationship needs.',
    positions: [
      position('What you bring', 'Notice how this theme shapes the way you show up in this connection.'),
      position('The dynamic', 'Consider what this theme reveals about the patterns you share.'),
      position('What needs care', 'Look for a way to give this area of the relationship more attention.'),
    ],
  },
  {
    id: 'career', name: 'Career and Purpose', category: 'career', emblem: '01-the-magician',
    description: 'Look at where your working life stands, what resists movement, and which step is yours to choose.',
    positions: [
      position('Where you stand', 'Use this theme to describe the part of your working life that feels most immediate.'),
      position('The obstacle', 'Ask where this pattern creates friction or limits your options.'),
      position('The next step', 'Choose a practical action this theme brings into focus.')],
  },
  {
    id: 'self', name: 'Self-Discovery', category: 'growth', emblem: '09-the-hermit',
    description: 'Bring a familiar part of yourself into focus, give the overlooked part a hearing, and explore how they fit together.',
    positions: [
      position('The known self', 'Recognize how this theme already appears in the story you tell about yourself.'),
      position('The overlooked self', 'Consider what aspect of this theme you rarely give yourself permission to notice.'),
      position('Integration', 'Find one way this theme can become part of your everyday choices.'),
    ],
  },
  {
    id: 'celtic', name: 'Celtic Cross', category: 'general', emblem: '21-the-world',
    description: 'Ten cards map the inner and outer contours of a complex question, from its roots to a possible outcome.',
    positions: [
      position('The situation', 'Look at how this theme names the central issue.'),
      position('The crossing', 'Consider what challenge or competing demand this theme brings to the surface.'),
      position('The foundation', 'Explore the assumptions or habits beneath the situation.'),
      position('The recent past', 'Recall where this pattern was visible in an event that led here.'),
      position('The aspiration', 'Consider how this theme informs the outcome you consciously want.'),
      position('The near future', 'Notice an approaching choice where this theme could affect what you do.'),
      position('Your stance', 'Use this theme to examine the attitude you bring to the situation.'),
      position('The environment', 'Consider how other people and circumstances make this theme more visible.'),
      position('Hopes and fears', 'Name what you long for or resist when this theme comes up.'),
      position('Possible outcome', 'Imagine what this direction could look like if the current pattern continues.'),
    ],
  },
]

export const findSpread = (id: string) => spreads.find((spread) => spread.id === id)

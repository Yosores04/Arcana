export const majorNames = [
  'The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor',
  'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit',
  'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance',
  'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World',
]
export const suits = ['wands', 'cups', 'swords', 'pentacles']
const rankNames = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King']
const pad = (number) => String(number).padStart(2, '0')
const slug = (name) => name.toLowerCase().replaceAll(' ', '-')
const suffix = ' (Rider-Waite Smith tarot deck).png'

export const catalog = [
  ...majorNames.map((name, index) => ({
    id: pad(index) + '-' + slug(name),
    name,
    primary: name + suffix,
    alternate: new RegExp('^RWS Tarot ' + pad(index) + ' .+\\.jpg$', 'i'),
  })),
  ...suits.flatMap((suit) => rankNames.map((rank, index) => {
    const properSuit = suit[0].toUpperCase() + suit.slice(1)
    const name = rank + ' of ' + properSuit
    const primary = index === 0 && ['pentacles', 'swords'].includes(suit) ? 'One of ' + properSuit : name
    return {
      id: suit + '-' + (index > 0 && index < 10 ? pad(index + 1) : slug(rank)),
      name,
      primary: primary + suffix,
      alternate: new RegExp('^' + (suit === 'pentacles' ? 'Pents' : properSuit) + pad(index + 1) + '\\.jpg$', 'i'),
    }
  })),
]
export const editions = ['classic', 'noir']
export const sizes = { thumbnails: 160, standard: 400, detailed: 800 }
export const artist = 'Pamela Colman Smith'
export const collections = ['Geldard', 'TaionWC'].map((name) => 'Category:Rider-Waite-Smith tarot deck (' + name + ')')
export const categoryURL = (category) => 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(category.replaceAll(' ', '_'))

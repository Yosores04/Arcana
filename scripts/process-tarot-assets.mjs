import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { catalog, editions, sizes, collections, categoryURL } from './tarot-art-config.mjs'

const root = new URL('../', import.meta.url)
const manifest = JSON.parse(await readFile(new URL('.artwork/manifest.json', root), 'utf8'))
const dataFolder = new URL('src/data/', root)
await mkdir(dataFolder, { recursive: true })

for (const edition of editions) {
  for (const size of Object.keys(sizes)) {
    await mkdir(new URL('public/cards/' + edition + '/' + size + '/', root), { recursive: true })
  }
}

const assets = {}
for (const { id } of catalog) {
  const record = manifest[id]
  if (!record) throw new Error('Missing acquisition record for ' + id)
  const input = await readFile(new URL('.artwork/' + id + '.image', root))
  const clean = await sharp(input).flatten({ background: '#e5ddcc' }).toColourspace('srgb').toBuffer()
  const monochrome = await sharp(clean).greyscale().normalise({ lower: 2, upper: 98 }).toColourspace('srgb').toBuffer()
  const noir = await sharp(monochrome).linear([0.94, 0.91, 0.85], [10, 9, 7]).toBuffer()
  const variants = {}
  for (const [edition, buffer] of [['classic', clean], ['noir', noir]]) {
    variants[edition] = {}
    for (const [size, width] of Object.entries(sizes)) {
      const path = 'cards/' + edition + '/' + size + '/' + id + '.webp'
      const { data, info } = await sharp(buffer).resize({ width })
        .webp({ quality: width === 800 ? 84 : 83, effort: 5 }).toBuffer({ resolveWithObject: true })
      await writeFile(new URL('public/' + path, root), data)
      variants[edition][size] = { path, width: info.width, height: info.height, bytes: data.length }
    }
  }
  assets[id] = { ...record, variants }
}
await writeFile(new URL('tarot-assets.json', dataFolder), JSON.stringify(assets, null, 2) + '\n')

const credits = catalog.map(({ id }) => {
  const { name, source, license, credit, collection } = assets[id]
  const scan = collection === categoryURL(collections[0]) ? 'Geldard' : 'TaionWC'
  return '| ' + id + ' | [' + name + '](' + source + ') | ' + scan + (credit && credit !== 'Wikimedia Commons' ? ' · ' + credit.replaceAll('|', '/') : '') + ' | ' + license + ' |'
})
await writeFile(new URL('ATTRIBUTION.md', root), [
  '# Artwork attribution', '',
  'Pamela Colman Smith illustrated the Rider–Waite–Smith tarot deck, first published in 1909. Wikimedia Commons identifies the 78 individual source files below as public-domain artwork. The collections contain later scans of the historical cards.',
  '', ...collections.map((name) => '- [' + name.split(' (')[1].slice(0, -1) + ' scan collection](' + categoryURL(name) + ')'),
  '- [The Pictorial Key to the Tarot](https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot)',
  '', 'ARCANA resizes the source scans without cropping their artwork and encodes them as WebP. Classic retains the traditional colors. Noir applies grayscale conversion, tonal normalization, and a restrained ivory tint. Both editions add presentation framing in CSS.',
  '', 'The ARCANA interface, SVG card back, and source code are original project work. The public-domain designation above applies to the historical illustrations.',
  '', '| Card ID | Wikimedia file and license record | Scan collection | Status |', '| --- | --- | --- | --- |',
  ...credits, '',
].join('\n'))
console.log('Processed ' + catalog.length + ' cards into ' + catalog.length * editions.length * Object.keys(sizes).length + ' WebP files')

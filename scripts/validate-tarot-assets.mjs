import { readFile, readdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { catalog, editions, sizes, artist } from './tarot-art-config.mjs'

const root = new URL('../', import.meta.url)
const cards = JSON.parse(await readFile(new URL('src/data/tarot-cards.json', root), 'utf8'))
const assets = JSON.parse(await readFile(new URL('src/data/tarot-assets.json', root), 'utf8'))
const credits = await readFile(new URL('ATTRIBUTION.md', root), 'utf8')

assert.equal(cards.length, 78)
assert.equal(Object.keys(assets).length, 78)
assert.equal(new Set(cards.map(({ id }) => id)).size, 78)
assert.equal(new Set(Object.values(assets).map(({ source }) => source)).size, 78)
assert.equal(new Set(Object.values(assets).map(({ sha256 }) => sha256)).size, 78)

for (const [index, { id, name }] of catalog.entries()) {
  const card = cards[index]
  const asset = assets[id]
  assert.equal(card.id, id)
  assert.equal(card.name, name)
  assert.equal(asset.name, name)
  assert.equal(card.illustration, id + '.webp')
  assert.equal(asset.artist, artist)
  assert.equal(asset.license, 'Public domain')
  assert.match(asset.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
  assert(credits.includes(asset.source))
}

for (const edition of editions) {
  for (const [size, expectedWidth] of Object.entries(sizes)) {
    const hashes = new Set()
    const folder = new URL('public/cards/' + edition + '/' + size + '/', root)
    assert.deepEqual((await readdir(folder)).sort(), catalog.map(({ id }) => id + '.webp').sort())
    for (const card of cards) {
      const { path, width, height, bytes } = assets[card.id].variants[edition][size]
      assert.equal(path, 'cards/' + edition + '/' + size + '/' + card.illustration)
      const file = await readFile(new URL(card.illustration, folder))
      assert.equal(file.length, bytes)
      const sha = createHash('sha256').update(file).digest('hex')
      assert(!hashes.has(sha), 'Duplicate image for ' + card.id)
      hashes.add(sha)
      const image = sharp(file)
      const metadata = await image.metadata()
      assert.equal(metadata.format, 'webp')
      assert.equal(metadata.width, expectedWidth)
      assert.equal(width, expectedWidth)
      assert.equal(metadata.height, height)
      assert(height / width > 1.61 && height / width < 1.82, 'Unexpected proportions for ' + card.id)
      await image.resize(8).raw().toBuffer()
    }
  }
}
console.log('Validated 78 individually attributed cards and 468 responsive WebP assets')

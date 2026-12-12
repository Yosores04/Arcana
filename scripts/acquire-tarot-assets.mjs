import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import sharp from 'sharp'
import { artist, catalog, collections, categoryURL } from './tarot-art-config.mjs'

const cache = new URL('../.artwork/', import.meta.url)
const agent = 'ArcanaTarot/1.0 (local historical artwork catalog; Pamela Colman Smith)'
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const strip = (value = '') => value.replace(/<[^>]*>/g, '').replaceAll('&nbsp;', ' ').trim()

async function request(url, parse) {
  for (let attempt = 0; ; attempt++) {
    let wait = 700 * 2 ** attempt
    try {
      const response = await fetch(url, { headers: { 'User-Agent': agent }, signal: AbortSignal.timeout(45_000) })
      if (response.ok) return await parse(response)
      if (response.status !== 429 && response.status < 500) throw new Error('HTTP ' + response.status + ' ' + url, { cause: 'permanent' })
      const retry = response.headers.get('retry-after')
      if (retry) wait = Math.max(wait, Number(retry) * 1000 || Date.parse(retry) - Date.now() || 0)
      throw new Error('HTTP ' + response.status + ' ' + url)
    } catch (error) {
      if (attempt === 4 || error.cause === 'permanent') throw error
      await delay(wait)
    }
  }
}

async function collectionFiles(category) {
  const api = new URL('https://commons.wikimedia.org/w/api.php')
  const query = {
    action: 'query', generator: 'categorymembers', gcmtitle: category, gcmtype: 'file',
    gcmlimit: '40', prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime',
    iiurlwidth: '960', format: 'json', formatversion: '2',
  }
  const pages = []
  let continuation
  do {
    api.search = new URLSearchParams({ ...query, ...continuation })
    const result = await request(api, (response) => response.json())
    if (result.error) throw new Error(result.error.info)
    pages.push(...(result.query?.pages ?? []))
    continuation = result.continue
  } while (continuation)
  return pages
}

async function validateImage(bytes) {
  const metadata = await sharp(bytes).metadata()
  if (metadata.width < 800 || metadata.height <= metadata.width) throw new Error('Invalid card dimensions')
  await sharp(bytes).resize(32).raw().toBuffer()
}

function verifiedSource(card, page, category) {
  const info = page?.imageinfo?.[0]
  const metadata = info?.extmetadata
  if (!info || metadata?.LicenseShortName?.value !== 'Public domain' || metadata.License?.value !== 'pd'
    || metadata.Copyrighted?.value.toLowerCase() !== 'false' || !strip(metadata.Artist?.value).includes(artist)) return null
  const download = new URL(info.thumburl || info.url)
  download.search = ''
  return {
    id: card.id, name: card.name, artist, originalPublication: 1909, license: 'Public domain',
    attribution: strip(metadata.Artist.value), credit: strip(metadata.Credit?.value),
    source: info.descriptionurl, original: info.url, download: download.href, collection: categoryURL(category),
  }
}

await mkdir(cache, { recursive: true })
const manifestPath = new URL('manifest.json', cache)
const existing = await readFile(manifestPath, 'utf8').then(JSON.parse).catch(() => ({}))
const primary = await collectionFiles(collections[0])
let alternate
const manifest = {}
const pending = []
for (const card of catalog) {
  const page = primary.find(({ title }) => title === 'File:' + card.primary)
  let source = verifiedSource(card, page, collections[0])
  if (!source) {
    alternate ??= await collectionFiles(collections[1])
    const fallback = alternate.find(({ title }) => card.alternate.test(title.slice(5)))
    source = verifiedSource(card, fallback, collections[1])
  }
  if (!source) throw new Error('Missing verified public-domain artwork for ' + card.name)
  pending.push(source)
}
if (new Set(pending.map(({ source }) => source)).size !== catalog.length) throw new Error('Duplicate artwork sources')

// Save progress after each small batch so interrupted runs can reuse verified files.
for (let offset = 0; offset < pending.length; offset += 4) {
  await Promise.all(pending.slice(offset, offset + 4).map(async (source) => {
    const target = new URL(source.id + '.image', cache)
    let bytes = await readFile(target).catch(() => null)
    if (!bytes || existing[source.id]?.download !== source.download || existing[source.id]?.sha256 !== hash(bytes)) {
      bytes = await request(source.download, async (response) => Buffer.from(await response.arrayBuffer()))
      await validateImage(bytes)
      const temporary = new URL(source.id + '.part', cache)
      await writeFile(temporary, bytes)
      await rename(temporary, target)
    } else {
      await validateImage(bytes)
    }
    manifest[source.id] = { ...source, sha256: hash(bytes) }
  }))
  const temporary = new URL('manifest.part', cache)
  await writeFile(temporary, JSON.stringify({ ...existing, ...manifest }, null, 2) + '\n')
  await rename(temporary, manifestPath)
  console.log('Verified ' + Math.min(offset + 4, pending.length) + '/' + pending.length)
  await delay(350)
}
if (new Set(Object.values(manifest).map(({ sha256 }) => sha256)).size !== catalog.length) throw new Error('Duplicate source images')
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n')

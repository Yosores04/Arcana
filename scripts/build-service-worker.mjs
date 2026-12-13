import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const dist = new URL('../dist/', import.meta.url)
const built = await readdir(new URL('assets/', dist))
const artwork = await readFile(new URL('../src/data/tarot-assets.json', import.meta.url))
const cardFiles = Object.keys(JSON.parse(artwork)).map((id) => id + '.webp')
const shell = [
  './', './offline.html', './fallback.css', './manifest.webmanifest', './seal.svg', './cards/backs/arcana-back.svg',
  './icons/arcana-192.png', './icons/arcana-512.png',
  './textures/paper-grain.webp', './textures/parchment-grain.webp',
  ...built.filter((name) => /\.(js|css)$/.test(name) || /-latin-.*\.woff2$/.test(name)).map((name) => './assets/' + name),
]
const digest = createHash('sha256')
digest.update(await readFile(new URL(import.meta.url)))
digest.update(await readFile(new URL('_headers', dist)))
for (const path of shell) digest.update(await readFile(new URL(path === './' ? 'index.html' : path, dist)))
const version = digest.digest('hex').slice(0, 12)
const artVersion = createHash('sha256').update(artwork).digest('hex').slice(0, 12)
await writeFile(new URL('sw.js', dist), `
const scope = new URL(self.registration.scope)
const prefix = 'arcana-' + scope.pathname + '-'
const shellName = prefix + '${version}'
const imageName = prefix + 'art-${artVersion}'
const shellFiles = new Set(${JSON.stringify(shell)}.map((path) => new URL(path, scope).href))
const cardFiles = new Set(${JSON.stringify(cardFiles)})
const cardDirectory = new URL('cards/', scope).pathname

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellName)
    await Promise.all(Array.from(shellFiles, async (url) => {
      const response = await fetch(url, { cache: 'reload' })
      if (!response.ok || new URL(response.url).origin !== scope.origin) {
        throw new Error('Could not install the ARCANA app shell')
      }
      await cache.put(url, response)
    }))
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([
    self.clients.claim(),
    caches.keys().then((keys) => Promise.all(keys.filter((key) =>
      key.startsWith(prefix) && key !== shellName && key !== imageName
    ).map((key) => caches.delete(key)))),
  ]))
})

async function navigate(request, url) {
  const home = url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html'
  try {
    const response = await fetch(request)
    if (!home || response.status < 500) return response
  } catch {
    // The cached home page remains usable during a connection loss.
  }

  const cache = await caches.open(shellName)
  const saved = home && await cache.match(scope.href, { ignoreVary: true })
  if (saved) return saved
  const offline = await cache.match(new URL('offline.html', scope).href, { ignoreVary: true })
  const headers = new Headers(offline?.headers)
  headers.delete('Content-Encoding')
  headers.delete('Content-Length')
  headers.set('Cache-Control', 'no-store')
  return new Response(offline?.body ?? 'ARCANA is unavailable. Reconnect and try again.', { status: 503, headers })
}

function isArtwork(url) {
  if (url.search || !url.pathname.startsWith(cardDirectory)) return false
  const parts = url.pathname.slice(cardDirectory.length).split('/')
  const [edition, size, file] = parts
  return parts.length === 3 && (edition === 'classic' || edition === 'noir')
    && ['thumbnails', 'standard', 'detailed'].includes(size) && cardFiles.has(file)
}

async function loadArtwork(request) {
  const cache = await caches.open(imageName)
  const cached = await cache.match(request.url, { ignoreVary: true })
  try {
    const response = await fetch(request)
    if (response.status >= 500 && cached) return cached
    if (response.status === 200 && !response.redirected && response.headers.get('Content-Type')?.split(';')[0] === 'image/webp') {
      try {
        await cache.put(request.url, response.clone())
        const keys = await cache.keys()
        await Promise.all(keys.slice(0, Math.max(0, keys.length - 144)).map((key) => cache.delete(key)))
      } catch {
        // Storage limits should not prevent a valid illustration from loading.
      }
    }
    return response
  } catch (error) {
    if (cached) return cached
    throw error
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return
  if (request.mode === 'navigate') {
    event.respondWith(navigate(request, url))
  } else if (request.destination === 'image' && isArtwork(url)) {
    event.respondWith(loadArtwork(request))
  } else if (shellFiles.has(url.href)) {
    event.respondWith(caches.open(shellName).then(async (cache) =>
      (await cache.match(url.href, { ignoreVary: true })) || fetch(request)))
  }
})
`)
console.log('Generated installable app shell ' + version)

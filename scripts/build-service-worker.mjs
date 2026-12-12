import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const dist = new URL('../dist/', import.meta.url)
const built = await readdir(new URL('assets/', dist))
const shell = [
  './index.html', './manifest.webmanifest', './seal.svg', './cards/backs/arcana-back.svg',
  './icons/arcana-192.png', './icons/arcana-512.png',
  './textures/paper-grain.webp', './textures/parchment-grain.webp',
  ...built.filter((name) => /\.(js|css)$/.test(name) || /-latin-.*\.woff2$/.test(name)).map((name) => './assets/' + name),
]
const digest = createHash('sha256')
for (const path of shell) digest.update(await readFile(new URL(path, dist)))
const version = digest.digest('hex').slice(0, 12)
await writeFile(new URL('sw.js', dist), `
const scope = self.registration.scope
const prefix = 'arcana-' + new URL(scope).pathname + '-'
const shellName = prefix + '${version}'
const imageName = prefix + 'art-v1'
const files = ${JSON.stringify(shell)}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(shellName).then((cache) => cache.addAll(files)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([
    self.clients.claim(),
    caches.keys().then((keys) => Promise.all(keys.filter((key) =>
      key.startsWith(prefix) && key !== shellName && key !== imageName
    ).map((key) => caches.delete(key)))),
  ]))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.open(shellName).then((cache) => cache.match(new URL('index.html', scope)))))
    return
  }
  if (request.destination === 'image' && request.url.endsWith('.webp') && request.url.startsWith(scope + 'cards/')) {
    event.respondWith((async () => {
      const cache = await caches.open(imageName)
      const cached = await cache.match(request)
      try {
        const response = await fetch(request)
        if (!response.ok) return cached || response
        try {
          await cache.put(request, response.clone())
          const keys = await cache.keys()
          if (keys.length > 144) await cache.delete(keys[0])
        } catch {
          // Retain the network response if the device has filled its cache quota.
        }
        return response
      } catch (error) {
        if (!cached) throw error
        return cached
      }
    })())
    return
  }
  // Built assets are identical for same-origin module requests and install-time fetches.
  event.respondWith(caches.open(shellName).then(async (cache) => (await cache.match(request.url, { ignoreVary: true })) || fetch(request)))
})
`)
console.log('Generated installable app shell ' + version)

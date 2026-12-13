import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function pagesPreview(): Plugin {
  return {
    name: 'arcana-pages-preview',
    configurePreviewServer(server) {
      const dist = resolve(server.config.root, server.config.build.outDir)
      const notFound = readFileSync(resolve(dist, '404.html'))
      const rules = readFileSync(resolve(dist, '_headers'), 'utf8').trim().split(/\r?\n(?=\/)/).map((block) => {
        const [path, ...lines] = block.split(/\r?\n/)
        const headers = lines.map((line) => {
          const colon = line.indexOf(':')
          return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()] as const
        })
        return { path, headers }
      })

      server.middlewares.use((request, response, next) => {
        const path = request.url?.split('?')[0]
        for (const rule of rules) {
          if (rule.path !== '/*' && rule.path !== path) continue
          for (const [name, value] of rule.headers) response.setHeader(name, value)
        }
        next()
      })

      return () => server.middlewares.use((request, response, next) => {
        const path = request.url?.split('?')[0]
        const document = request.headers.accept?.includes('text/html') || request.headers['sec-fetch-mode'] === 'navigate'
        if (path === '/' || path === '/index.html' || !document || !['GET', 'HEAD'].includes(request.method ?? '')) {
          next()
          return
        }
        response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
        response.end(request.method === 'HEAD' ? undefined : notFound)
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), pagesPreview()],
  appType: 'mpa',
  base: './',
  server: { cors: false },
  preview: { cors: false },
})

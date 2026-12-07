import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const host = process.env.LOCAL_PREVIEW_HOST || '127.0.0.1'
const port = Number(process.env.LOCAL_PREVIEW_PORT || '18772')
const mime = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.xml': 'application/xml; charset=utf-8' }

function requestedFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0])
  const normalized = decoded === '/' ? '/index.html' : decoded
  const extension = path.extname(normalized)
  const candidate = extension ? normalized : `${normalized}.html`
  const resolved = path.resolve(root, `.${candidate}`)
  if (!resolved.startsWith(`${root}${path.sep}`) && resolved !== root) return null
  return resolved
}

http.createServer((request, response) => {
  const file = requestedFile(request.url || '/')
  if (!file) { response.writeHead(400); response.end('Bad request'); return }
  fs.readFile(file, (error, data) => {
    if (error) { response.writeHead(error.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' }); response.end(error.code === 'ENOENT' ? 'Not found' : 'Server error'); return }
    response.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' })
    response.end(data)
  })
}).listen(port, host, () => console.log(`LOCAL_PREVIEW_SERVER=http://${host}:${port}`))

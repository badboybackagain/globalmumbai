import { execSync } from 'node:child_process'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleLeadsApi } from './leads.mjs'

// Production server: serves the built site from dist/ plus the /api/leads endpoint.
// dist/ is located relative to this file, so it works whatever directory the host starts us from.
const DIST = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const ROOT = resolve(DIST, '..')
const PORT = Number(process.env.PORT) || 5001

// Some hosts only run `npm install` before starting the entry file, so build the site if it is missing.
// Run the tools through the current Node binary so this works even when `npm` is not on PATH.
function buildSite() {
  const node = process.execPath
  const bin = (pkg, file) => join(ROOT, 'node_modules', pkg, file)
  for (const [label, cmd] of [
    ['typecheck', `"${node}" "${bin('typescript', 'bin/tsc')}" -b`],
    ['vite build', `"${node}" "${bin('vite', 'bin/vite.js')}" build`],
  ]) {
    console.log(`[build] ${label}`)
    execSync(cmd, { cwd: ROOT, stdio: 'inherit' })
  }
}

if (!existsSync(join(DIST, 'index.html'))) {
  console.log(`[build] dist/ not found at ${DIST}, building...`)
  try {
    buildSite()
  } catch (err) {
    console.error('[build] FAILED:', err.message)
  }
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.otf': 'font/otf',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
}

function serveFile(res, file) {
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' })
  createReadStream(file)
    .on('error', () => res.destroy())
    .pipe(res)
}

const server = createServer(async (req, res) => {
  try {
    const path = (req.url || '/').split('?')[0]
    console.log(`${req.method} ${path}`)

    if (path === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ ok: true, dist: existsSync(join(DIST, 'index.html')) }))
      return
    }

    if (await handleLeadsApi(req, res)) return

    const file = normalize(join(DIST, decodeURIComponent(path)))
    if (file !== DIST && !file.startsWith(DIST + sep)) {
      res.writeHead(403).end('Forbidden')
      return
    }

    const isFile = existsSync(file) && statSync(file).isFile()
    // Real files are served as-is; every other path is a page of the single-page app.
    const target = isFile ? file : join(DIST, 'index.html')
    if (!existsSync(target)) {
      res.writeHead(500, { 'Content-Type': 'text/plain' }).end('Site build not found: run "npm run build" first.')
      return
    }
    serveFile(res, target)
  } catch (err) {
    console.error(err)
    if (!res.headersSent) res.writeHead(500)
    res.end()
  }
})

server.listen(PORT, () => {
  console.log(`Global Navi Mumbai running on port ${PORT}; serving ${DIST} (index.html: ${existsSync(join(DIST, 'index.html'))})`)
})

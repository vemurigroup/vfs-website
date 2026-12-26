import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

// Local stand-in for public/api/partner-hub.php (Vite's dev/preview servers
// don't run PHP), plus the same "no direct access" rule Apache applies to
// public/partner-data/ via its .htaccess. Keep the logic in sync with the PHP.
function partnerHubApi() {
  const dataDir = path.resolve('public/partner-data')

  const handler = (req, res, next) => {
    const url = (req.url || '').split('?')[0]
    if (url.startsWith('/partner-data/')) {
      res.statusCode = 403
      res.end('Forbidden')
      return
    }
    if (url !== '/api/partner-hub.php') return next()

    const send = (status, body) => {
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(typeof body === 'string' ? body : JSON.stringify(body))
    }
    if (req.method !== 'POST') return send(405, { error: 'Method not allowed' })

    let body = ''
    req.on('data', (chunk) => { body += chunk; if (body.length > 2048) req.destroy() })
    req.on('end', () => {
      let input = {}
      try { input = JSON.parse(body) } catch { /* treated as empty */ }
      const username = typeof input.username === 'string' ? input.username.trim().toLowerCase() : ''
      const password = typeof input.password === 'string' ? input.password : ''

      let cred
      try { cred = JSON.parse(fs.readFileSync(path.join(dataDir, 'credentials.json'), 'utf8')) } catch {
        return send(500, { error: 'Partner Hub login is not configured' })
      }
      const calc = crypto.pbkdf2Sync(password, Buffer.from(cred.salt, 'base64'), cred.iterations, 32, 'sha256')
      const stored = Buffer.from(cred.hash, 'base64')
      const userOk = username === cred.username
      const passOk = stored.length === calc.length && crypto.timingSafeEqual(stored, calc)
      if (!(userOk && passOk)) return setTimeout(() => send(401, { error: 'Invalid username or password' }), 800)
      send(200, fs.readFileSync(path.join(dataDir, 'partners.json'), 'utf8'))
    })
  }

  return {
    name: 'partner-hub-api',
    configureServer(server) { server.middlewares.use(handler) },
    configurePreviewServer(server) { server.middlewares.use(handler) },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), partnerHubApi()],
})

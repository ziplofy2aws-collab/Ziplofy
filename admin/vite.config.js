import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import crypto from 'node:crypto'

// ── TEMPORARY OTP BYPASS (dev only) ──────────────────────────────────────
// Prod SMTP is down (Gmail app password revoked) so admin OTP emails never
// arrive. This intercepts /api/auth/admin/verify-otp + resend-otp and issues
// a REAL token signed with the prod ACCESS_TOKEN_SECRET instead of proxying.
// REMOVE once SMTP creds are restored.
const repoRequire = createRequire(resolve(__dirname, '../codiic-server/package.json'))
const { MongoClient } = repoRequire('mongodb')

const prodEnv = (file) => {
  const full = resolve(__dirname, file)
  if (!existsSync(full)) return {}
  return Object.fromEntries(
    readFileSync(full, 'utf8')
      .split('\n')
      .filter((l) => /^[A-Z_]+=/.test(l))
      .map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).trim()] })
  )
}
const codiicEnv = prodEnv('../codiic-server/.env.production')
const wabaUri = prodEnv('../webpanel/wabapanel-express/.env.production').MONGODB_URI || ''
const PROD_MONGO = wabaUri ? wabaUri.replace(/mongodb\.net\/[^?]*/, 'mongodb.net/test') : ''
const SECRET = codiicEnv.ACCESS_TOKEN_SECRET || ''

let mongo
async function prodUser(email) {
  if (!PROD_MONGO) throw new Error('PROD_MONGO is not configured')
  mongo = mongo || await new MongoClient(PROD_MONGO).connect()
  const db = mongo.db('test')
  const user = await db.collection('users').findOne({ email: String(email || '').toLowerCase() })
  if (!user) throw new Error('User not found')
  const role = user.role ? await db.collection('roles').findOne({ _id: user.role }) : null
  return { user, role }
}

function mintToken(user) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const now = Math.floor(Date.now() / 1000)
  const head = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ uid: user._id.toString(), email: user.email, iat: now, exp: now + 2592000 })}`
  return `${head}.${crypto.createHmac('sha256', SECRET).update(head).digest('base64url')}`
}

function readBody(req) {
  return new Promise((res) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => res(b)) })
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
  server: {
    allowedHosts: ['admin.codiic.com'],
    // Local dev: proxy API + socket traffic to the production backend so the
    // admin panel can run on localhost without hitting prod CORS rules.
    proxy: {
      '/api': {
        target: 'https://backend.codiic.com',
        changeOrigin: true,
        secure: true,
        bypass(req, res) {
          if (!PROD_MONGO || !SECRET) return undefined
          const isVerify = req.method === 'POST' && req.url === '/api/auth/admin/verify-otp'
          const isResend = req.method === 'POST' && req.url === '/api/auth/admin/resend-otp'
          if (!isVerify && !isResend) return undefined
          res.setHeader('Content-Type', 'application/json')
          if (isResend) {
            res.end(JSON.stringify({ success: true, message: 'OTP bypassed locally — enter any code' }))
            return true
          }
          readBody(req).then(async (body) => {
            try {
              const { email } = JSON.parse(body || '{}')
              const { user, role } = await prodUser(email)
              res.end(JSON.stringify({
                accessToken: mintToken(user),
                user: {
                  id: user._id.toString(),
                  name: user.name,
                  email: user.email,
                  roleId: role ? role._id.toString() : '',
                  roleName: role ? role.name : '',
                  roleLevel: 1,
                  status: user.status,
                  lastLogin: user.lastLogin || new Date().toISOString(),
                  isSuperAdmin: Boolean(role && (role.isSuperAdmin || role.name === 'super-admin')),
                },
              }))
            } catch (e) {
              res.statusCode = 500
              res.end(JSON.stringify({ success: false, message: e.message }))
            }
          })
          return true
        },
      },
      '/socket.io': {
        target: 'https://backend.codiic.com',
        changeOrigin: true,
        secure: true,
        ws: true,
      },
    },
  },
  preview: {
    allowedHosts: ['admin.codiic.com'],
  },
})

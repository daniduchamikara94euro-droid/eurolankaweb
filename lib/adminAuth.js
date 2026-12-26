// Server-only helpers for the /admin PIN login.
//
// The PIN lives in the ADMIN_PIN environment variable (set in Vercel), never in
// code. A correct PIN gets an httpOnly cookie holding "<expiry>.<signature>",
// signed with HMAC-SHA256. The signing key mixes ADMIN_SESSION_SECRET with the
// PIN, so changing either one logs every existing session out.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'

export const COOKIE_NAME = 'elw_admin'
const SESSION_SECONDS = 12 * 60 * 60 // 12 hours

function signingKey() {
  const pin = process.env.ADMIN_PIN
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!pin || !secret) return null
  return `${secret}:${pin}`
}

export function isConfigured() {
  return signingKey() !== null
}

function sign(payload, key) {
  return createHmac('sha256', key).update(payload).digest('base64url')
}

function safeEqual(a, b) {
  const ab = Buffer.from(String(a))
  const bb = Buffer.from(String(b))
  return ab.length === bb.length && timingSafeEqual(ab, bb)
}

export function checkPin(pin) {
  const expected = process.env.ADMIN_PIN
  if (!expected || typeof pin !== 'string') return false
  return safeEqual(pin, expected)
}

export function createSessionToken() {
  const key = signingKey()
  if (!key) throw new Error('Admin login is not configured')
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS)
  return `${exp}.${sign(exp, key)}`
}

export function isValidSessionToken(token) {
  const key = signingKey()
  if (!key || typeof token !== 'string') return false
  const [exp, sig] = token.split('.')
  if (!exp || !sig || !/^\d+$/.test(exp)) return false
  if (Number(exp) < Date.now() / 1000) return false
  return safeEqual(sig, sign(exp, key))
}

export function isAdminRequest(request) {
  return isValidSessionToken(request.cookies.get(COOKIE_NAME)?.value)
}

// Returns a 401 response if the request has no valid admin session, else null.
// Usage in a route: `const denied = requireAdmin(request); if (denied) return denied`
export function requireAdmin(request) {
  if (isAdminRequest(request)) return null
  return NextResponse.json({ error: 'Not logged in' }, { status: 401 })
}

export function sessionCookie(token) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_SECONDS,
  }
}

export function clearedCookie() {
  return { ...sessionCookie(''), maxAge: 0 }
}

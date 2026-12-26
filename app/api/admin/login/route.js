import { NextResponse } from 'next/server'
import { checkPin, createSessionToken, isConfigured, sessionCookie } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

// Brute-force guard: at most MAX_ATTEMPTS wrong PINs per IP per window.
// Counts live in the same Upstash Redis the site already uses, so they hold
// across serverless instances. Without Redis (local dev) there is no limit.
const MAX_ATTEMPTS = 10
const WINDOW_SECONDS = 15 * 60

function getRedis() {
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  if (!url || !token) return null
  const { Redis } = require('@upstash/redis')
  return new Redis({ url, token })
}

function clientIp(request) {
  const fwd = request.headers.get('x-forwarded-for')
  return (fwd ? fwd.split(',')[0] : request.headers.get('x-real-ip') || 'unknown').trim()
}

export async function POST(request) {
  if (!isConfigured()) {
    return NextResponse.json({ error: 'Admin login is not set up on the server' }, { status: 503 })
  }

  const redis = getRedis()
  const limitKey = `elw_admin_login_fail:${clientIp(request)}`

  if (redis) {
    try {
      const fails = Number(await redis.get(limitKey)) || 0
      if (fails >= MAX_ATTEMPTS) {
        return NextResponse.json(
          { error: 'Too many wrong attempts. Try again in 15 minutes.' },
          { status: 429 }
        )
      }
    } catch (e) {
      console.error('Login rate-limit read error:', e)
    }
  }

  let pin
  try {
    ;({ pin } = await request.json())
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  }

  if (!checkPin(pin)) {
    if (redis) {
      try {
        const n = await redis.incr(limitKey)
        if (n === 1) await redis.expire(limitKey, WINDOW_SECONDS)
      } catch (e) {
        console.error('Login rate-limit write error:', e)
      }
    }
    return NextResponse.json({ error: 'Incorrect PIN' }, { status: 401 })
  }

  if (redis) {
    try { await redis.del(limitKey) } catch {}
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set(sessionCookie(createSessionToken()))
  return res
}

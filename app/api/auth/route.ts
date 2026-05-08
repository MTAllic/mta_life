import { NextRequest, NextResponse } from 'next/server'
import { signToken, COOKIE_NAME, COOKIE_MAX_AGE } from '@/lib/auth'

// In-memory rate limiter (per serverless instance)
const attempts = new Map<string, { count: number; lockedUntil: number }>()

const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000 // 15 minutes

function getIP(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

export async function POST(req: NextRequest) {
  const ip = getIP(req)
  const now = Date.now()

  // Check rate limit
  const record = attempts.get(ip)
  if (record) {
    if (record.lockedUntil > now) {
      const remaining = Math.ceil((record.lockedUntil - now) / 60000)
      return NextResponse.json(
        { error: `Too many attempts. Try again in ${remaining} minute${remaining > 1 ? 's' : ''}.` },
        { status: 429 }
      )
    }
    if (record.lockedUntil < now) {
      attempts.delete(ip)
    }
  }

  const { passphrase } = await req.json()
  const correct = process.env.APP_PASSPHRASE

  if (!passphrase || passphrase !== correct) {
    const current = attempts.get(ip) || { count: 0, lockedUntil: 0 }
    current.count += 1
    if (current.count >= MAX_ATTEMPTS) {
      current.lockedUntil = now + LOCKOUT_MS
    }
    attempts.set(ip, current)

    const left = MAX_ATTEMPTS - current.count
    return NextResponse.json(
      { error: left > 0 ? `Wrong passphrase. ${left} attempt${left > 1 ? 's' : ''} left.` : 'Too many attempts. Locked for 15 minutes.' },
      { status: 401 }
    )
  }

  // Correct — clear attempts and set cookie
  attempts.delete(ip)
  const token = await signToken('authenticated')
  const res = NextResponse.json({ ok: true })
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.delete(COOKIE_NAME)
  return res
}

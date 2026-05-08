const SESSION_KEY = process.env.SESSION_SECRET!
const COOKIE_NAME = 'glowboard_session'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

export async function signToken(value: string): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(SESSION_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(value))
  const b64 = Buffer.from(sig).toString('base64url')
  return `${value}.${b64}`
}

export async function verifyToken(token: string): Promise<boolean> {
  const parts = token.split('.')
  if (parts.length < 2) return false
  const value = parts.slice(0, -1).join('.')
  const expected = await signToken(value)
  return timingSafeEqual(token, expected)
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export { COOKIE_NAME, COOKIE_MAX_AGE }

import crypto from 'crypto'

export const VERIFIED_EMAIL_COOKIE_NAME = 'barberos_verified_email'
export const VERIFIED_EMAIL_TTL_SECONDS = 90 * 24 * 60 * 60 // 90 days
export const OTP_TTL_MS = 10 * 60 * 1000 // 10 minutes
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000 // 60 seconds
export const OTP_MAX_ATTEMPTS = 5

interface OtpRecord {
  codeHash: string
  expiresAt: number
  attempts: number
  lastSentAt: number
}

interface RateLimitBucket {
  count: number
  resetAt: number
}

declare global {
  var __barberosOtpStore: Map<string, OtpRecord> | undefined
  var __barberosRateLimitStore: Map<string, RateLimitBucket> | undefined
}

function getOtpStore(): Map<string, OtpRecord> {
  if (!globalThis.__barberosOtpStore) {
    globalThis.__barberosOtpStore = new Map()
  }
  return globalThis.__barberosOtpStore
}

function getRateLimitStore(): Map<string, RateLimitBucket> {
  if (!globalThis.__barberosRateLimitStore) {
    globalThis.__barberosRateLimitStore = new Map()
  }
  return globalThis.__barberosRateLimitStore
}

function getSigningSecret(): string {
  return process.env.PAYLOAD_SECRET || 'dev-only-booking-auth-secret-change-in-prod'
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function hmacHex(payload: string): string {
  return crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex')
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

/**
 * Create a signed cookie value binding this device to a verified email address.
 */
export function createVerifiedEmailCookieValue(email: string, nowMs: number = Date.now()): string {
  const normalized = normalizeEmail(email)
  const payload = Buffer.from(
    JSON.stringify({
      email: normalized,
      exp: nowMs + VERIFIED_EMAIL_TTL_SECONDS * 1000,
    }),
    'utf8',
  ).toString('base64url')

  const signature = hmacHex(`verified-email:${payload}`)
  return `${payload}.${signature}`
}

/**
 * Verify a signed verified-email cookie value and return the normalized email if valid.
 */
export function verifyEmailCookieValue(
  cookieValue?: string | null,
  nowMs: number = Date.now(),
): string | null {
  if (!cookieValue || typeof cookieValue !== 'string') return null

  const parts = cookieValue.split('.')
  if (parts.length !== 2) return null

  const [payload, signature] = parts
  if (!payload || !signature) return null

  const expectedSig = hmacHex(`verified-email:${payload}`)
  if (!safeEqualHex(signature, expectedSig)) return null

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: unknown
      exp?: unknown
    }
    if (typeof parsed.email !== 'string' || typeof parsed.exp !== 'number') return null
    if (parsed.exp <= nowMs) return null
    return normalizeEmail(parsed.email)
  } catch {
    return null
  }
}

/**
 * Standard secure cookie options for the verified-device token.
 */
export function getVerifiedEmailCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: VERIFIED_EMAIL_TTL_SECONDS,
  }
}

/**
 * Generate and store a 6-digit single-use OTP for the given email with resend cooldown protection.
 */
export function issueBookingOtp(
  email: string,
  nowMs: number = Date.now(),
):
  | { ok: true; code: string; expiresInSeconds: number; cooldownSeconds: number }
  | { ok: false; retryAfterSeconds: number } {
  const store = getOtpStore()
  const key = normalizeEmail(email)

  // Opportunistic cleanup of expired OTP entries
  for (const [entryKey, record] of store.entries()) {
    if (record.expiresAt <= nowMs) {
      store.delete(entryKey)
    }
  }

  const existing = store.get(key)
  if (existing && nowMs - existing.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil(
      (OTP_RESEND_COOLDOWN_MS - (nowMs - existing.lastSentAt)) / 1000,
    )
    return { ok: false, retryAfterSeconds }
  }

  const code = String(crypto.randomInt(100000, 1000000))
  const codeHash = hmacHex(`otp:${key}:${code}`)

  store.set(key, {
    codeHash,
    expiresAt: nowMs + OTP_TTL_MS,
    attempts: 0,
    lastSentAt: nowMs,
  })

  return {
    ok: true,
    code,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    cooldownSeconds: Math.floor(OTP_RESEND_COOLDOWN_MS / 1000),
  }
}

/**
 * Verify a 6-digit OTP code for the given email. Single-use with attempt lockout.
 */
export function verifyBookingOtp(
  email: string,
  code: string,
  nowMs: number = Date.now(),
): { ok: true } | { ok: false; reason: 'expired' | 'invalid' | 'locked' } {
  const store = getOtpStore()
  const key = normalizeEmail(email)
  const record = store.get(key)

  if (!record || record.expiresAt <= nowMs) {
    store.delete(key)
    return { ok: false, reason: 'expired' }
  }

  const cleanCode = code.trim()
  if (!/^\d{6}$/.test(cleanCode)) {
    return { ok: false, reason: 'invalid' }
  }

  const candidateHash = hmacHex(`otp:${key}:${cleanCode}`)
  if (safeEqualHex(record.codeHash, candidateHash)) {
    // Single-use: invalidate immediately on success
    store.delete(key)
    return { ok: true }
  }

  record.attempts += 1
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    store.delete(key)
    return { ok: false, reason: 'locked' }
  }

  store.set(key, record)
  return { ok: false, reason: 'invalid' }
}

/**
 * Simple in-memory fixed-window rate limiter keyed by route + client IP.
 */
export function checkRateLimit(params: {
  key: string
  limit: number
  windowMs: number
  nowMs?: number
}): { allowed: boolean; retryAfterSeconds: number } {
  const { key, limit, windowMs, nowMs = Date.now() } = params
  const store = getRateLimitStore()

  // Opportunistic cleanup when store grows
  if (store.size > 1000) {
    for (const [k, bucket] of store.entries()) {
      if (bucket.resetAt <= nowMs) {
        store.delete(k)
      }
    }
  }

  const existing = store.get(key)
  if (!existing || existing.resetAt <= nowMs) {
    store.set(key, { count: 1, resetAt: nowMs + windowMs })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - nowMs) / 1000)),
    }
  }

  existing.count += 1
  store.set(key, existing)
  return { allowed: true, retryAfterSeconds: 0 }
}

/**
 * Extract best-effort client IP from reverse-proxy headers.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  const realIp = headers.get('x-real-ip')?.trim()
  if (realIp) return realIp
  return 'unknown'
}

/**
 * Test-only helper to clear in-memory OTP and rate-limit stores.
 */
export function resetBookingAuthStores(): void {
  getOtpStore().clear()
  getRateLimitStore().clear()
}

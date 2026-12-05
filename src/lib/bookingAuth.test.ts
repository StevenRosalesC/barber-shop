import { describe, it, expect, beforeEach } from 'vitest'
import {
  checkRateLimit,
  createVerifiedEmailCookieValue,
  issueBookingOtp,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_TTL_MS,
  resetBookingAuthStores,
  VERIFIED_EMAIL_TTL_SECONDS,
  verifyBookingOtp,
  verifyEmailCookieValue,
} from './bookingAuth'
import { buildBookingOtpEmailHtml } from './email'

describe('Booking OTP, signed verified-device cookie, and rate limiting', () => {
  beforeEach(() => {
    resetBookingAuthStores()
  })

  it('signs and verifies a trusted-device email cookie and rejects tampering or expiry', () => {
    const now = 1_700_000_000_000
    const token = createVerifiedEmailCookieValue('  Carlos@Example.COM ', now)

    expect(verifyEmailCookieValue(token, now + 1000)).toBe('carlos@example.com')

    // Tampered payload or signature must fail
    const [payload, sig] = token.split('.')
    expect(verifyEmailCookieValue(`${payload}.0000${sig.slice(4)}`, now + 1000)).toBeNull()
    expect(verifyEmailCookieValue('malformed-cookie', now + 1000)).toBeNull()

    // Expired cookie must fail
    expect(
      verifyEmailCookieValue(token, now + VERIFIED_EMAIL_TTL_SECONDS * 1000 + 1),
    ).toBeNull()
  })

  it('issues a 6-digit single-use OTP with cooldown, expiry, and attempt lockout', () => {
    const t0 = 1_700_000_000_000
    const issued = issueBookingOtp('cliente@example.com', t0)
    expect(issued.ok).toBe(true)
    if (!issued.ok) return
    expect(issued.code).toMatch(/^\d{6}$/)

    // Resending inside cooldown is blocked
    const resendTooEarly = issueBookingOtp('cliente@example.com', t0 + 10_000)
    expect(resendTooEarly.ok).toBe(false)
    if (!resendTooEarly.ok) {
      expect(resendTooEarly.retryAfterSeconds).toBe(50)
    }

    // Wrong code fails, valid code succeeds once, and cannot be replayed
    expect(verifyBookingOtp('cliente@example.com', '000000', t0 + 5_000)).toEqual({
      ok: false,
      reason: 'invalid',
    })
    expect(verifyBookingOtp('cliente@example.com', issued.code, t0 + 6_000)).toEqual({ ok: true })
    expect(verifyBookingOtp('cliente@example.com', issued.code, t0 + 7_000)).toEqual({
      ok: false,
      reason: 'expired',
    })

    // Lockout after max attempts
    const t1 = t0 + OTP_RESEND_COOLDOWN_MS + 1000
    const issued2 = issueBookingOtp('cliente2@example.com', t1)
    expect(issued2.ok).toBe(true)
    if (!issued2.ok) return
    const wrongCode = issued2.code === '123456' ? '654321' : '123456'
    for (let i = 0; i < OTP_MAX_ATTEMPTS - 1; i++) {
      expect(verifyBookingOtp('cliente2@example.com', wrongCode, t1 + 1000)).toEqual({
        ok: false,
        reason: 'invalid',
      })
    }
    expect(verifyBookingOtp('cliente2@example.com', wrongCode, t1 + 2000)).toEqual({
      ok: false,
      reason: 'locked',
    })

    // Expiry check
    const issued3 = issueBookingOtp('cliente3@example.com', t1)
    expect(issued3.ok).toBe(true)
    if (!issued3.ok) return
    expect(verifyBookingOtp('cliente3@example.com', issued3.code, t1 + OTP_TTL_MS + 1)).toEqual({
      ok: false,
      reason: 'expired',
    })
  })

  it('enforces fixed-window rate limits per key', () => {
    const t0 = 1_700_000_000_000
    expect(checkRateLimit({ key: 'ip:1.2.3.4', limit: 2, windowMs: 60_000, nowMs: t0 }).allowed).toBe(true)
    expect(checkRateLimit({ key: 'ip:1.2.3.4', limit: 2, windowMs: 60_000, nowMs: t0 + 1000 }).allowed).toBe(true)
    const blocked = checkRateLimit({ key: 'ip:1.2.3.4', limit: 2, windowMs: 60_000, nowMs: t0 + 2000 })
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBe(58)

    // Resets after window
    expect(
      checkRateLimit({ key: 'ip:1.2.3.4', limit: 2, windowMs: 60_000, nowMs: t0 + 61_000 }).allowed,
    ).toBe(true)
  })

  it('renders OTP email HTML containing code and privacy policy link', () => {
    const html = buildBookingOtpEmailHtml({
      brandName: 'Limber Barbershop',
      code: '482910',
      expiresInMinutes: 10,
    })

    expect(html).toContain('482910')
    expect(html).toContain('Limber Barbershop')
    expect(html).toContain('/privacidad')
  })
})

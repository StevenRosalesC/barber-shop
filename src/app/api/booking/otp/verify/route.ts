import { NextRequest, NextResponse } from 'next/server'
import {
  checkRateLimit,
  createVerifiedEmailCookieValue,
  getClientIp,
  getVerifiedEmailCookieOptions,
  normalizeEmail,
  VERIFIED_EMAIL_COOKIE_NAME,
  verifyBookingOtp,
} from '@/lib/bookingAuth'

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers)
    const rate = checkRateLimit({
      key: `otp-verify:${ip}`,
      limit: 20,
      windowMs: 15 * 60 * 1000,
    })

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Demasiados intentos de verificación. Espera ${rate.retryAfterSeconds} segundos.`,
        },
        { status: 429, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const body = await req.json()
    const email = normalizeEmail(typeof body?.email === 'string' ? body.email : '')
    const code = typeof body?.code === 'string' ? body.code.trim() : ''

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Correo electrónico inválido.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const result = verifyBookingOtp(email, code)
    if (!result.ok) {
      const errorMessage =
        result.reason === 'expired'
          ? 'El código ha expirado. Solicita uno nuevo.'
          : result.reason === 'locked'
          ? 'Superaste el máximo de intentos. Solicita un nuevo código.'
          : 'Código incorrecto. Revisa tu correo e intenta nuevamente.'

      return NextResponse.json(
        { error: errorMessage, reason: result.reason },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const res = NextResponse.json(
      {
        success: true,
        verifiedEmail: email,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )

    res.cookies.set(
      VERIFIED_EMAIL_COOKIE_NAME,
      createVerifiedEmailCookieValue(email),
      getVerifiedEmailCookieOptions(),
    )

    return res
  } catch (err) {
    console.error('Error verifying booking OTP:', err)
    return NextResponse.json(
      { error: 'No se pudo verificar el código.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'
import {
  checkRateLimit,
  getClientIp,
  issueBookingOtp,
  normalizeEmail,
  VERIFIED_EMAIL_COOKIE_NAME,
  verifyEmailCookieValue,
} from '@/lib/bookingAuth'
import { sendBookingOtpEmail } from '@/lib/email'
import { isDemoMode } from '@/lib/demo'

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers)
    const rate = checkRateLimit({
      key: `otp-request:${ip}`,
      limit: 8,
      windowMs: 15 * 60 * 1000,
    })

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Demasiados intentos. Por favor espera ${rate.retryAfterSeconds} segundos antes de solicitar otro código.`,
          retryAfterSeconds: rate.retryAfterSeconds,
        },
        { status: 429, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const body = await req.json()
    const rawEmail = typeof body?.email === 'string' ? body.email : ''
    const email = normalizeEmail(rawEmail)

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Ingresa un correo electrónico válido.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    // If this device already holds a valid signed cookie for the same email, skip OTP
    const cookieVal = req.cookies.get(VERIFIED_EMAIL_COOKIE_NAME)?.value
    const verifiedEmail = verifyEmailCookieValue(cookieVal)
    if (verifiedEmail && verifiedEmail === email) {
      return NextResponse.json(
        {
          success: true,
          alreadyVerified: true,
          verifiedEmail,
        },
        { headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const issued = issueBookingOtp(email)
    if (!issued.ok) {
      return NextResponse.json(
        {
          error: `Ya enviamos un código recientemente. Espera ${issued.retryAfterSeconds} segundos para reenviar.`,
          retryAfterSeconds: issued.retryAfterSeconds,
        },
        { status: 429, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const payloadConfig = await config
    const payload = await getPayload({ config: payloadConfig })

    const businessInfo = await payload
      .findGlobal({
        slug: 'business-info',
        depth: 0,
      })
      .catch(() => null)

    await sendBookingOtpEmail({
      payload,
      brandName: businessInfo?.brandName || undefined,
      clientEmail: email,
      code: issued.code,
      expiresInMinutes: Math.round(issued.expiresInSeconds / 60),
    })

    const demoMode = isDemoMode()

    return NextResponse.json(
      {
        success: true,
        alreadyVerified: false,
        expiresInSeconds: issued.expiresInSeconds,
        cooldownSeconds: issued.cooldownSeconds,
        ...(demoMode ? { demoCode: issued.code } : {}),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (err) {
    console.error('Error requesting booking OTP:', err)
    return NextResponse.json(
      { error: 'No se pudo enviar el código de verificación. Intenta nuevamente.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}

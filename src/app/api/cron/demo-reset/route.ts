import crypto from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { isDemoMode } from '@/lib/demo'
import { resetAndSeedDemo } from '@/lib/demoSeed'
import { getRuntimeEnv } from '@/lib/payloadOrigins'

export const dynamic = 'force-dynamic'

let resetInProgress = false

function isAuthorizedCronRequest(authHeader: string | null): boolean {
  const cronSecret = getRuntimeEnv('CRON_SECRET')
  const isProd = getRuntimeEnv('NODE_ENV') === 'production'

  // Fail closed in production if CRON_SECRET is missing
  if (!cronSecret) {
    return !isProd
  }

  if (!authHeader) return false
  const expected = `Bearer ${cronSecret}`
  const providedBuf = Buffer.from(authHeader)
  const expectedBuf = Buffer.from(expected)

  if (providedBuf.length !== expectedBuf.length) {
    return false
  }

  return crypto.timingSafeEqual(providedBuf, expectedBuf)
}

export async function POST(req: NextRequest) {
  if (!isDemoMode()) {
    return NextResponse.json(
      { error: 'Not found' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  if (!isAuthorizedCronRequest(req.headers.get('authorization'))) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  if (resetInProgress) {
    return NextResponse.json(
      { error: 'Demo reset already in progress' },
      { status: 409, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  resetInProgress = true
  try {
    const payloadConfig = await config
    const payload = await getPayload({ config: payloadConfig })
    const summary = await resetAndSeedDemo(payload)

    return NextResponse.json(
      {
        ok: true,
        ...summary,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (err) {
    console.error('Demo reset cron error:', err)
    return NextResponse.json(
      { error: 'Failed to reset demo environment' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    )
  } finally {
    resetInProgress = false
  }
}
